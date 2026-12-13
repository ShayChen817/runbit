-- Proposed clean Supabase target. No credentials, fixtures or real sessions.
-- Test on a disposable Supabase instance before any live migration.
begin;
create schema if not exists runbit_private;
revoke all on schema runbit_private from public, anon, authenticated;
create table public.rb_profiles(
 id uuid primary key references auth.users on delete cascade,
 handle text unique not null check(handle ~ '^[a-z0-9_]{3,24}$'),
 bio text not null default '' check(length(bio)<=300)
);
create table public.rb_releases(
 id text primary key, kind text not null check(kind in ('model','agent')),
 provider text not null, name text not null, released date not null, source text not null check(source like 'https://%'),
 verified boolean not null default false, unique(kind,provider,name)
);
create table public.rb_posts(
 id uuid primary key default gen_random_uuid(), owner uuid not null references public.rb_profiles on delete cascade,
 kind text not null check(kind in ('project','discussion')),
 status text not null default 'draft' check(status in ('draft','public','removed')),
 title text not null check(length(title) between 1 and 90), description text not null check(length(description) between 1 and 4000),
 category text not null, demo text check(demo like 'https://%'), repo text check(repo like 'https://github.com/%'),
 featured boolean not null default false, created timestamptz not null default now(), published timestamptz,
 search tsvector generated always as (to_tsvector('simple',title||' '||description)) stored,
 check(status <> 'public' or published is not null)
);
create index rb_posts_feed on public.rb_posts(published desc,id desc) where status='public';
create index rb_posts_author on public.rb_posts(owner,created desc);
create index rb_search on public.rb_posts using gin(search);
create table public.rb_attributions(
 post uuid references public.rb_posts on delete cascade,
 release text references public.rb_releases,primary key(post,release)
);
create index rb_by_release on public.rb_attributions(release,post);
create table public.rb_prompts(
 post uuid references public.rb_posts on delete cascade, seq smallint check(seq between 0 and 19),
 body text not null check(length(body) between 1 and 5000),form text not null check(form in ('original','edited','summary')),
 primary key(post,seq)
);
create table public.rb_comments(
 id uuid primary key default gen_random_uuid(),post uuid not null references public.rb_posts on delete cascade,
 author uuid references public.rb_profiles on delete set null,parent uuid,body text not null check(length(body) between 1 and 3000),
 created timestamptz not null default now(), unique(post,id),foreign key(post,parent) references public.rb_comments(post,id) on delete cascade
);
create index rb_thread on public.rb_comments(post,parent,created);
create table public.rb_votes(
 voter uuid not null references public.rb_profiles on delete cascade,
 post uuid references public.rb_posts on delete cascade,comment uuid references public.rb_comments on delete cascade,
 value smallint not null check(value in (-1,1)),check(num_nonnulls(post,comment)=1),unique(voter,post),unique(voter,comment)
);
create table public.rb_saves(
 owner uuid references public.rb_profiles on delete cascade,post uuid references public.rb_posts on delete cascade,primary key(owner,post)
);
create table public.rb_media(
 post uuid references public.rb_posts on delete cascade,slot smallint check(slot between 1 and 5),
 object_key text unique not null,primary key(post,slot)
);
create table public.rb_notifications(id bigint generated always as identity primary key,
 recipient uuid not null references public.rb_profiles on delete cascade,post uuid not null references public.rb_posts on delete cascade,created timestamptz not null default now());
create table runbit_private.reports(
 owner uuid references public.rb_profiles on delete cascade,idem text,post uuid not null references public.rb_posts on delete cascade,
 version text not null,approved jsonb not null,primary key(owner,idem));
create table runbit_private.grants(
 digest bytea primary key,owner uuid references public.rb_profiles on delete cascade,expires timestamptz not null, revoked timestamptz);
create table runbit_private.flags(
 id bigint generated always as identity primary key,reporter uuid references public.rb_profiles on delete set null,
 target uuid not null,reason text not null check(length(reason)<=400),created timestamptz not null default now());
create table runbit_private.audit(
 id bigint generated always as identity primary key,actor uuid,action text not null,target text not null,created timestamptz not null default now());
-- Only server-validated writes. No anonymous or authenticated mutation policies.
do $$
declare t text;
begin
 foreach t in array array['rb_profiles','rb_releases','rb_posts','rb_attributions','rb_prompts','rb_comments','rb_votes','rb_saves','rb_media','rb_notifications']
 loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public, anon, authenticated',t);
 execute format('grant select on public.%I to anon, authenticated',t);
 end loop;
end $$;
create policy profiles_read on public.rb_profiles for select using(true);
create policy releases_read on public.rb_releases for select using(verified);
create policy posts_read on public.rb_posts for select using(status='public' or (status='draft' and owner=(select auth.uid())));
create policy saved_read on public.rb_saves for select using(owner=(select auth.uid()));
create policy notifications_read on public.rb_notifications for select using(recipient=(select auth.uid()));
create policy votes_self on public.rb_votes for select using(voter=(select auth.uid()));
create policy media_read on public.rb_media for select using(exists(select 1 from public.rb_posts p where p.id=post));
create policy prompts_read on public.rb_prompts for select using(exists(select 1 from public.rb_posts p where p.id=post));
create policy attribution_read on public.rb_attributions for select using(exists(select 1 from public.rb_posts p where p.id=post));
create policy comments_read on public.rb_comments for select using(exists(select 1 from public.rb_posts p where p.id=post and p.status='public'));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('runbit-media','runbit-media',false,1048576,array['image/webp']);
create policy rb_storage_read on storage.objects for select using(
 bucket_id='runbit-media' and exists(select 1 from public.rb_media m where m.object_key=storage.objects.name));
commit;
