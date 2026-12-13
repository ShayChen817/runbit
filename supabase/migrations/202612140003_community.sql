-- Standalone hosted Runbit backend. No dependency on the Node adapter.
begin;
create schema rb_live;
revoke all on schema rb_live from public, anon, authenticated;
create table rb_live.members (
 uid uuid primary key references auth.users on delete cascade,
 name text unique not null, bio text not null default '', suspended boolean not null default false,
 window_start timestamptz not null default now(), writes int not null default 0
);
create table rb_live.posts (
 id text primary key, owner text references rb_live.members(name) on delete cascade,
 state text not null check(state in ('public','draft','removed')), created bigint not null,
 data jsonb not null, check ((owner is null) = (data = '{}'::jsonb))
);
create table rb_live.comments (
 id text primary key, post text not null references rb_live.posts on delete cascade,
 owner text not null references rb_live.members(name) on delete cascade,
 parent text references rb_live.comments on delete cascade, body text not null,
 created bigint not null, depth int not null check(depth between 1 and 12)
);
create table rb_live.actions (
 owner text references rb_live.members(name) on delete cascade,
 post text not null references rb_live.posts on delete cascade,
 target text not null, vote smallint not null default 0 check(vote between -1 and 1),
 saved boolean not null default false, reason text,
 primary key(owner,target)
);
create table rb_live.photos (
 id text primary key default gen_random_uuid()::text,
 post text not null references rb_live.posts on delete cascade, webp text not null,
 added timestamptz not null default now()
);
create index on rb_live.photos(post);
create index on rb_live.comments(post);
create index on rb_live.actions(post);
alter table rb_live.members enable row level security;
alter table rb_live.posts enable row level security;
alter table rb_live.photos enable row level security;
alter table rb_live.comments enable row level security;
alter table rb_live.actions enable row level security;
revoke all on all tables in schema rb_live from public,anon,authenticated;

create function public.runbit(action text, payload jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $rb$
declare
 u uuid := auth.uid();
 me text; handle text; key_id text := nullif(payload->>'id','');
 root_id text; t bigint := floor(extract(epoch from clock_timestamp())*1000);
 reply rb_live.comments; item rb_live.posts; doc jsonb; val text; field text;
 bytes bytea; counter int; pic text;
begin
 if jsonb_typeof(payload) is distinct from 'object' or octet_length(payload::text) >
    (case when action='upload' then 1400200 else 30000 end) then
   raise exception 'Invalid request size'; end if;
 if u is not null then
   select coalesce(nullif(identity_data->>'user_name',''), 'gh_'||provider_id)
     into handle from auth.identities where user_id=u and provider='github';
   if handle is null or handle !~ '^[A-Za-z0-9_-]{1,48}$' then raise exception 'GitHub sign-in required'; end if;
   select name into me from rb_live.members where uid=u and not suspended;
   if me is null then
     insert into rb_live.members(uid,name) values(u,handle) on conflict do nothing;
     select name into me from rb_live.members where uid=u and not suspended;
     if me is null then raise exception 'Account unavailable'; end if;
   end if;
 end if;
 if action='feed' then
   return jsonb_build_object(
     'user',(select jsonb_build_object('name',name,'bio',bio) from rb_live.members where uid=u),
     'profiles',coalesce((select jsonb_agg(jsonb_build_object('name',name,'bio',bio)) from rb_live.members where not suspended and (name=me or exists(select from rb_live.posts where owner=name and state='public') or exists(select from rb_live.comments where owner=name))), '[]'),
     'posts',coalesce((select jsonb_agg(p.data||jsonb_build_object('id',p.id,'state',p.state,'created',p.created,
       'owner',p.owner,'images',coalesce((select jsonb_agg(i.id order by i.added) from rb_live.photos i where i.post=p.id),'[]')) order by p.created desc)
       from rb_live.posts p where p.owner is not null and (p.state='public' or (p.owner=me and p.state='draft'))),'[]'),
     'comments',coalesce((select jsonb_agg(to_jsonb(c) order by c.created) from rb_live.comments c join rb_live.posts p on c.post=p.id where p.state='public'),'[]'),
     'votes',coalesce((select jsonb_object_agg(v.target,jsonb_build_object('score',v.score,'mine',v.mine)) from
       (select a.target,sum(a.vote) score,coalesce(max(a.vote) filter(where a.owner=me),0) as mine
        from rb_live.actions a join rb_live.posts p on a.post=p.id where p.state='public' and a.vote<>0 group by a.target) v),'{}'),
     'saved',coalesce((select jsonb_agg(a.target) from rb_live.actions a join rb_live.posts p on a.post=p.id where p.state='public' and a.owner=me and a.saved),'[]')
   );
 end if;
 if action='photo' then
   select i.webp into pic from rb_live.photos i join rb_live.posts p on p.id=i.post where i.id=key_id and
     (p.state='public' or (p.state='draft' and p.owner=me));
   if pic is null then raise exception 'Image unavailable'; end if;
   return to_jsonb(pic);
 end if;
 if me is null then raise exception 'Sign in with GitHub first'; end if;
 update rb_live.members set writes=case when window_start<now()-interval '1 minute' then 1 else writes+1 end,
  window_start=case when window_start<now()-interval '1 minute' then now() else window_start end
  where uid=u returning writes into counter;
 if counter>35 then raise exception 'Please wait a minute'; end if;
 if action='profile' then
   val:=btrim(payload->>'bio');
   if coalesce(length(val),0) not between 1 and 500 then raise exception 'Bio must be 1–500 characters'; end if;
   update rb_live.members set bio=val where uid=u;
 elsif action in ('save','publish','delete','upload','unimage') then
   if key_id is not null then
     select * into item from rb_live.posts where id=key_id and owner=me and state<>'removed' for update;
     if not found then raise exception 'Post unavailable'; end if;
   elsif action<>'save' then raise exception 'Post unavailable'; end if;
   if action='save' then
     doc:='{}';
     foreach field in array array['kind','category','model','reportedModel','title','description','demo','repo','prompt','agent'] loop
       val:=btrim(coalesce(payload->>field,''));
       if length(val)> (case field when 'title' then 90 when 'description' then 4000 when 'prompt' then 12000
         when 'demo' then 600 when 'repo' then 600 else 100 end) then raise exception 'Shorten the % field',field; end if;
       doc:=doc||jsonb_build_object(field,val);
     end loop;
     if doc->>'kind' not in ('project','discussion') or doc->>'title'='' or doc->>'description'='' or
       doc->>'kind'<>item.data->>'kind' or doc->>'model' not in ('','gpt62','argon','sonnet55','opus55','gpt6','fable5','astra','neon','fable','opus','gpt55')
       then raise exception 'Check title, description, type and model'; end if;
     if (doc->>'repo'<>'' and doc->>'repo' !~ '^https://github\.com/[a-zA-Z0-9-]+/[a-zA-Z0-9_.-]+/?$') or
        (doc->>'demo'<>'' and doc->>'demo' !~ '^https://[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}([/?#][^[:space:]\\]*)?$')
       then raise exception 'Use a public GitHub repository and HTTPS demo'; end if;
     if doc::text ~* '(gh[pousr]_|github_pat_|sk-|sb_secret_|xox[baprs]-)[a-zA-Z0-9_-]{12,}|BEGIN .*PRIVATE KEY|Bearer [a-z0-9_.-]{10,}'
       then raise exception 'Remove credentials before sharing'; end if;
     if key_id is null then
       if (select count(*) from rb_live.posts where owner=me and created>t-86400000)>=30 then raise exception 'Daily post limit reached'; end if;
       key_id:=gen_random_uuid()::text;
       insert into rb_live.posts values(key_id,me,'draft',t,doc);
     else update rb_live.posts set data=doc where id=key_id; end if;
   elsif action='publish' then
     if item.state<>'draft' then raise exception 'Already published'; end if;
     update rb_live.posts set state='public',created=t where id=key_id;
   elsif action='delete' then delete from rb_live.posts where id=key_id;
   elsif action='unimage' then delete from rb_live.photos where post=key_id and id=payload->>'key';
   else
     if (select count(*) from rb_live.photos where post=key_id)>=5 or
      (select count(*) from rb_live.photos i join rb_live.posts p on p.id=i.post where p.owner=me)>=50 then
       raise exception 'Screenshot limit reached'; end if;
     pic:=payload->>'webp'; bytes:=decode(pic,'base64');
     if coalesce(length(bytes),0) not between 30 and 1048576 or substring(bytes from 1 for 4) <> 'RIFF'::bytea
       or substring(bytes from 9 for 8) <> 'WEBPVP8 '::bytea or substring(bytes from 24 for 3)<>decode('9d012a','hex')
       or get_byte(bytes,4)+256*get_byte(bytes,5)+65536*get_byte(bytes,6)+16777216::bigint*get_byte(bytes,7)<>length(bytes)-8
       or get_byte(bytes,26)+256*get_byte(bytes,27) not between 1 and 1600
       or get_byte(bytes,28)+256*get_byte(bytes,29) not between 1 and 1600
       then raise exception 'Use a compressed WebP under 1 MB'; end if;
     insert into rb_live.photos(post,webp) values(key_id,pic);
   end if;
 elsif action in ('vote','bookmark','comment','flag') then
   select * into reply from rb_live.comments where id=key_id;
   root_id:=coalesce(reply.post,key_id);
   perform 1 from rb_live.posts where id=root_id and state='public' for share;
   if not found then raise exception 'Public post required'; end if;
   if action='comment' then
     val:=btrim(payload->>'body');
     if coalesce(length(val),0) not between 1 and 3000 or reply.depth>=12 then raise exception 'Invalid comment or thread too deep'; end if;
     insert into rb_live.comments values(gen_random_uuid()::text,root_id,me,reply.id,val,t,coalesce(reply.depth,0)+1);
   else
     insert into rb_live.actions(owner,post,target) values(me,root_id,key_id) on conflict do nothing;
     if action='vote' then update rb_live.actions set vote=(payload->>'value')::smallint where owner=me and target=key_id;
     elsif action='bookmark' and reply.id is null then update rb_live.actions set saved=not saved where owner=me and target=key_id;
     elsif action='flag' and length(payload->>'reason') between 1 and 400 then update rb_live.actions set reason=payload->>'reason' where owner=me and target=key_id;
     else raise exception 'Invalid action'; end if;
   end if;
 else raise exception 'Unknown request'; end if;
 return jsonb_build_object('id',key_id);
end
$rb$;
revoke all on function public.runbit(text,jsonb) from public,anon,authenticated;
grant execute on function public.runbit(text,jsonb) to anon,authenticated;
notify pgrst,'reload schema';
commit;
