-- Candidate follow-up to 202612130001. Not applied to any hosted database.
-- Verified only on PGlite (PostgreSQL 19 in WASM) with stub auth/storage
-- schemas by tests/postgres.test.mjs. Re-test on a disposable Supabase stack.
--
-- Model: browsers and anon/authenticated keys can only SELECT through RLS.
-- Every write goes through the trusted server, which calls the functions in
-- runbit_private with the verified actor id. Only service_role may execute
-- them. Functions re-check membership, suspension, ownership and limits, so a
-- bug in a route cannot skip them.
begin;

alter table public.rb_posts
  add column details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(details) = 'object' and length(details::text) <= 20000);

create table runbit_private.members(
  id uuid primary key references public.rb_profiles on delete cascade,
  role text not null default 'member' check (role in ('member','moderator','admin')),
  suspended timestamptz
);

create table runbit_private.rate_events(
  key text not null,
  at timestamptz not null default now()
);
create index rate_events_key on runbit_private.rate_events(key, at);

-- Durable, per-key sliding window. Returns false when the caller must back off.
create function runbit_private.hit(k text, max_hits int, win interval)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from runbit_private.rate_events where key = k and at < now() - win;
  select count(*) into n from runbit_private.rate_events where key = k;
  if n >= max_hits then return false; end if;
  insert into runbit_private.rate_events(key) values (k);
  return true;
end $$;

create function runbit_private.actor(a uuid, need_role text default 'member')
returns runbit_private.members language plpgsql security definer set search_path = '' as $$
declare m runbit_private.members;
begin
  select * into m from runbit_private.members where id = a;
  if m.id is null then raise exception 'unknown member' using errcode = '28000'; end if;
  if m.suspended is not null then raise exception 'suspended' using errcode = '28000'; end if;
  if need_role = 'moderator' and m.role not in ('moderator','admin') then
    raise exception 'moderator required' using errcode = '42501'; end if;
  if need_role = 'admin' and m.role <> 'admin' then
    raise exception 'admin required' using errcode = '42501'; end if;
  return m;
end $$;

create function runbit_private.join_member(a uuid, h text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.rb_profiles(id, handle) values (a, h) on conflict (id) do nothing;
  insert into runbit_private.members(id) values (a) on conflict (id) do nothing;
end $$;

-- Drafts are private until publish. Retrying with the same idempotency key
-- returns the existing draft and never overwrites it.
create function runbit_private.create_draft(
  a uuid, k text, t text, d text, cat text, rel text, det jsonb, idem text, ver text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare existing uuid; p uuid;
begin
  perform runbit_private.actor(a);
  if not runbit_private.hit('draft:' || a, 15, interval '1 minute') then
    raise exception 'rate limited' using errcode = '53400'; end if;
  if idem is not null then
    select post into existing from runbit_private.reports where owner = a and reports.idem = create_draft.idem;
    if existing is not null then return existing; end if;
  end if;
  insert into public.rb_posts(owner, kind, title, description, category, details)
    values (a, k, t, d, cat, coalesce(det, '{}'::jsonb)) returning id into p;
  if rel is not null then
    insert into public.rb_attributions(post, release) values (p, rel);
  end if;
  if idem is not null then
    insert into runbit_private.reports(owner, idem, post, version, approved)
      values (a, idem, p, ver, coalesce(det, '{}'::jsonb));
  end if;
  return p;
end $$;

-- Owner edit. Keys listed in drop are removed from details for good.
create function runbit_private.update_post(a uuid, p uuid, t text, d text, cat text, drop_keys text[])
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform runbit_private.actor(a);
  update public.rb_posts set title = t, description = d, category = cat,
    details = details - coalesce(drop_keys, '{}')
  where id = p and owner = a and status <> 'removed';
  if not found then raise exception 'owner required' using errcode = '42501'; end if;
end $$;

create function runbit_private.publish(a uuid, p uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform runbit_private.actor(a);
  update public.rb_posts set status = 'public', published = now()
  where id = p and owner = a and status = 'draft';
  if not found then raise exception 'draft required' using errcode = '42501'; end if;
end $$;

create function runbit_private.delete_post(a uuid, p uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform runbit_private.actor(a);
  delete from public.rb_posts where id = p and owner = a;
  if not found then raise exception 'owner required' using errcode = '42501'; end if;
end $$;

-- One vote per member per item, enforced by unique constraints. 0 clears.
create function runbit_private.vote(a uuid, target_post uuid, target_comment uuid, v smallint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform runbit_private.actor(a);
  if num_nonnulls(target_post, target_comment) <> 1 or v not in (-1, 0, 1) then
    raise exception 'invalid vote' using errcode = '22023'; end if;
  if target_post is not null and not exists(select 1 from public.rb_posts where id = target_post and status = 'public')
     or target_comment is not null and not exists(
       select 1 from public.rb_comments c join public.rb_posts p on p.id = c.post
       where c.id = target_comment and p.status = 'public') then
    raise exception 'public item required' using errcode = '42501'; end if;
  delete from public.rb_votes where voter = a
    and (post = target_post or comment = target_comment);
  if v <> 0 then
    insert into public.rb_votes(voter, post, comment, value) values (a, target_post, target_comment, v);
  end if;
end $$;

create function runbit_private.comment(a uuid, p uuid, parent_id uuid, b text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare c uuid; owner_id uuid;
begin
  perform runbit_private.actor(a);
  if not runbit_private.hit('comment:' || a, 15, interval '1 minute') then
    raise exception 'rate limited' using errcode = '53400'; end if;
  select owner into owner_id from public.rb_posts where id = p and status = 'public';
  if owner_id is null then raise exception 'public post required' using errcode = '42501'; end if;
  insert into public.rb_comments(post, author, parent, body) values (p, a, parent_id, b) returning id into c;
  if owner_id <> a then
    insert into public.rb_notifications(recipient, post) values (owner_id, p);
  end if;
  return c;
end $$;

create function runbit_private.flag(a uuid, target uuid, why text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform runbit_private.actor(a);
  if not runbit_private.hit('flag:' || a, 20, interval '1 hour') then
    raise exception 'rate limited' using errcode = '53400'; end if;
  insert into runbit_private.flags(reporter, target, reason) values (a, target, why);
end $$;

-- Moderation is audited. Suspension revokes every skill grant immediately.
create function runbit_private.moderate(a uuid, task text, target uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform runbit_private.actor(a, 'moderator');
  if task = 'remove' then
    update public.rb_posts set status = 'removed' where id = target;
    update public.rb_comments set body = '[removed]' where id = target;
  elsif task = 'feature' then
    update public.rb_posts set featured = not featured where id = target and status = 'public' and kind = 'project';
  elsif task = 'suspend' then
    if target = a then raise exception 'cannot suspend self' using errcode = '42501'; end if;
    update runbit_private.members set suspended = now() where id = target and role = 'member';
    if not found then raise exception 'member required' using errcode = '42501'; end if;
    update runbit_private.grants set revoked = now() where owner = target and revoked is null;
  elsif task = 'dismiss' then
    null;
  else
    raise exception 'unknown task' using errcode = '22023';
  end if;
  delete from runbit_private.flags where flags.target = moderate.target;
  insert into runbit_private.audit(actor, action, target) values (a, task, target::text);
end $$;

-- Skill grants: only a digest is stored. Expired or revoked grants never match.
create function runbit_private.grant_owner(dig bytea)
returns uuid language sql stable security definer set search_path = '' as $$
  select g.owner from runbit_private.grants g
  join runbit_private.members m on m.id = g.owner
  where g.digest = dig and g.revoked is null and g.expires > now() and m.suspended is null
$$;

-- Media rows pair with private Storage objects. Five per post.
create function runbit_private.add_media(a uuid, p uuid, key text)
returns smallint language plpgsql security definer set search_path = '' as $$
declare s smallint;
begin
  perform runbit_private.actor(a);
  if not exists(select 1 from public.rb_posts where id = p and owner = a and status <> 'removed') then
    raise exception 'owner required' using errcode = '42501'; end if;
  select coalesce(max(slot), 0) + 1 into s from public.rb_media where post = p;
  if s > 5 then raise exception 'five images maximum' using errcode = '54000'; end if;
  insert into public.rb_media(post, slot, object_key) values (p, s, key);
  return s;
end $$;

-- Objects in the bucket with no media row, older than a grace period.
-- A scheduled job (or a manual run) deletes them through the Storage API.
create function runbit_private.orphan_media(grace interval default interval '1 day')
returns setof text language sql stable security definer set search_path = '' as $$
  select o.name from storage.objects o
  where o.bucket_id = 'runbit-media' and o.created_at < now() - grace
    and not exists(select 1 from public.rb_media m where m.object_key = o.name)
$$;

revoke all on all functions in schema runbit_private from public, anon, authenticated;
grant usage on schema runbit_private to service_role;
grant execute on all functions in schema runbit_private to service_role;

-- Public scores without exposing who voted. Only public items are counted.
create view public.rb_post_scores with (security_invoker = false) as
  select p.id as post,
    coalesce((select sum(v.value) from public.rb_votes v where v.post = p.id), 0)::int as score,
    (select count(*) from public.rb_comments c where c.post = p.id)::int as comments
  from public.rb_posts p where p.status = 'public';
create view public.rb_comment_scores with (security_invoker = false) as
  select c.id as comment, coalesce(sum(v.value), 0)::int as score
  from public.rb_comments c
  join public.rb_posts p on p.id = c.post and p.status = 'public'
  left join public.rb_votes v on v.comment = c.id
  group by c.id;
revoke all on public.rb_post_scores, public.rb_comment_scores from public;
grant select on public.rb_post_scores, public.rb_comment_scores to anon, authenticated;

-- Keyset-paginated public feed with optional full-text search and release.
-- Runs with the caller's rights, so RLS still applies.
create function public.rb_feed(
  q text default null, rel text default null,
  before_published timestamptz default null, before_id uuid default null,
  lim int default 24)
returns table(id uuid, kind text, title text, description text, category text,
  published timestamptz, score int, comments int)
language sql stable security invoker set search_path = '' as $$
  select p.id, p.kind, p.title, p.description, p.category, p.published, s.score, s.comments
  from public.rb_posts p
  join public.rb_post_scores s on s.post = p.id
  where p.status = 'public'
    and (q is null or p.search @@ websearch_to_tsquery('simple', q))
    and (rel is null or exists(select 1 from public.rb_attributions a where a.post = p.id and a.release = rel))
    and (before_published is null or (p.published, p.id) < (before_published, before_id))
  order by p.published desc, p.id desc
  limit least(greatest(lim, 1), 50)
$$;
grant execute on function public.rb_feed to anon, authenticated;
commit;
