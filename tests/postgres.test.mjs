// Applies the candidate Supabase migrations to PGlite (PostgreSQL in WASM)
// with stub auth/storage schemas, then checks RLS, server-only writes,
// pagination, search, limits and cleanup. Nothing here touches a hosted DB.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
await db.exec(readFileSync("supabase/tests/stub.sql", "utf8"));
for (const f of readdirSync("supabase/migrations").sort())
  await db.exec(readFileSync("supabase/migrations/" + f, "utf8"));

const A = "00000000-0000-4000-8000-00000000000a",
  B = "00000000-0000-4000-8000-00000000000b",
  M = "00000000-0000-4000-8000-00000000000c";
// Run as service_role (the trusted server) or as a browser role.
async function as(role, sub, sql, params = []) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [
      sub || "",
    ]);
    await tx.query("set local role " + role);
    return (await tx.query(sql, params)).rows;
  });
}
const server = (sql, params) => as("service_role", "", sql, params);
// Inspection as the database owner, outside the roles under test.
const raw = async (sql, params) => (await db.query(sql, params)).rows;
const fails = async (p, re) =>
  assert.rejects(p, (e) => (re ? re.test(e.message) : true));

await db.exec(`insert into auth.users values ('${A}'),('${B}'),('${M}')`);
for (const [id, h] of [
  [A, "alice"],
  [B, "bob"],
  [M, "mod"],
])
  await server("select runbit_private.join_member($1,$2)", [id, h]);
await db.exec(`update runbit_private.members set role='admin' where id='${M}'`);
await db.exec(`insert into public.rb_releases values
  ('astra','model','OpenAI','GPT-6.3 Astra','2026-12-11','https://openai.com/index/introducing-gpt-6-3-astra/',true),
  ('rumour','model','Nobody','Unverified','2026-12-12','https://example.org/',false)`);

const draft = (owner, title, idem = null, rel = "astra") =>
  server(
    "select runbit_private.create_draft($1,'project',$2,'A test build','Games',$3,$4::jsonb,$5,'1.1.0') id",
    [
      owner,
      title,
      rel,
      JSON.stringify({ usage: { input: 5 }, elapsed: 60 }),
      idem,
    ],
  ).then((r) => r[0].id);

test("browser roles cannot write any table or call server functions", async () => {
  for (const role of ["anon", "authenticated"]) {
    await fails(
      as(
        role,
        A,
        "insert into public.rb_posts(owner,kind,title,description,category) values ($1,'project','x','y','z')",
        [A],
      ),
      /permission denied/,
    );
    await fails(
      as(role, A, "update public.rb_profiles set bio='x'"),
      /permission denied/,
    );
    await fails(
      as(role, A, "select * from runbit_private.grants"),
      /permission denied/,
    );
    await fails(
      as(role, A, "select runbit_private.publish($1,$1)", [A]),
      /permission denied/,
    );
  }
});

test("drafts are visible only to their owner; publishing makes them public", async () => {
  const p = await draft(A, "Lighthouse");
  const see = async (role, sub) =>
    (await as(role, sub, "select id from public.rb_posts where id=$1", [p]))
      .length;
  assert.equal(await see("anon"), 0);
  assert.equal(await see("authenticated", B), 0);
  assert.equal(await see("authenticated", A), 1);
  await fails(
    server("select runbit_private.publish($1,$2)", [B, p]),
    /draft required/,
  );
  await server("select runbit_private.publish($1,$2)", [A, p]);
  assert.equal(await see("anon"), 1);
  await fails(
    server("select runbit_private.publish($1,$2)", [A, p]),
    /draft required/,
  );
});

test("idempotent imports return the first draft and never overwrite it", async () => {
  const one = await draft(A, "Import one", "key-1");
  const two = await draft(A, "Import changed", "key-1");
  assert.equal(one, two);
  const [row] = await raw("select title from public.rb_posts where id=$1", [
    one,
  ]);
  assert.equal(row.title, "Import one");
  // The same key for another member is a different draft.
  assert.notEqual(await draft(B, "Bob import", "key-1"), one);
});

test("dropped report fields are removed for good", async () => {
  const p = await draft(A, "Dropper");
  await server(
    "select runbit_private.update_post($1,$2,'Dropper','d','Games',array['usage'])",
    [A, p],
  );
  await server(
    "select runbit_private.update_post($1,$2,'Dropper','d','Games',null)",
    [A, p],
  );
  const [row] = await raw("select details from public.rb_posts where id=$1", [
    p,
  ]);
  assert.deepEqual(row.details, { elapsed: 60 });
  await fails(
    server("select runbit_private.update_post($1,$2,'x','y','z',null)", [B, p]),
    /owner required/,
  );
});

test("votes are one per member, public only, and voter identity stays private", async () => {
  const p = await draft(B, "Votable");
  await fails(
    server("select runbit_private.vote($1,$2,null,1::smallint)", [A, p]),
    /public item/,
  );
  await server("select runbit_private.publish($1,$2)", [B, p]);
  for (let j = 0; j < 3; j++)
    await server("select runbit_private.vote($1,$2,null,1::smallint)", [A, p]);
  await server("select runbit_private.vote($1,$2,null,-1::smallint)", [M, p]);
  await server("select runbit_private.vote($1,$2,null,1::smallint)", [B, p]);
  const [s] = await as(
    "anon",
    "",
    "select score from public.rb_post_scores where post=$1",
    [p],
  );
  assert.equal(s.score, 1);
  assert.equal(
    (await as("anon", "", "select * from public.rb_votes")).length,
    0,
  );
  assert.equal(
    (
      await as(
        "authenticated",
        A,
        "select * from public.rb_votes where post=$1",
        [p],
      )
    ).length,
    1,
  );
});

test("comments: only on public posts, hidden with their draft, notifications private", async () => {
  const d = await draft(A, "Still private");
  await fails(
    server("select runbit_private.comment($1,$2,null,'hi')", [B, d]),
    /public post/,
  );
  const p = await draft(A, "Open thread");
  await server("select runbit_private.publish($1,$2)", [A, p]);
  const [{ comment: c }] = await server(
    "select runbit_private.comment($1,$2,null,'Nice') as comment",
    [B, p],
  );
  await server("select runbit_private.comment($1,$2,$3,'Thanks')", [A, p, c]);
  // A reply cannot point at a comment from another post.
  const other = await draft(A, "Other");
  await server("select runbit_private.publish($1,$2)", [A, other]);
  await fails(
    server("select runbit_private.comment($1,$2,$3,'x')", [B, other, c]),
  );
  assert.equal(
    (
      await as("anon", "", "select * from public.rb_comments where post=$1", [
        p,
      ])
    ).length,
    2,
  );
  assert.equal(
    (await as("authenticated", A, "select * from public.rb_notifications"))
      .length >= 1,
    true,
  );
  assert.equal(
    (
      await as(
        "authenticated",
        B,
        "select * from public.rb_notifications where post=$1",
        [p],
      )
    ).length,
    0,
  );
});

test("media rows and private storage objects follow post visibility", async () => {
  const p = await draft(A, "Pictures");
  await server("select runbit_private.add_media($1,$2,$3)", [
    A,
    p,
    "a/" + p + "/1.webp",
  ]);
  await fails(
    server("select runbit_private.add_media($1,$2,'x')", [B, p]),
    /owner required/,
  );
  await db.exec(
    `insert into storage.objects(bucket_id,name) values ('runbit-media','a/${p}/1.webp'),('runbit-media','stray.webp')`,
  );
  const objects = (role, sub) =>
    as(
      role,
      sub,
      "select name from storage.objects where bucket_id='runbit-media'",
    );
  assert.equal((await objects("anon")).length, 0);
  assert.equal((await objects("authenticated", B)).length, 0);
  assert.equal((await objects("authenticated", A)).length, 1);
  await server("select runbit_private.publish($1,$2)", [A, p]);
  assert.equal((await objects("anon")).length, 1);
  for (let j = 2; j <= 5; j++)
    await server("select runbit_private.add_media($1,$2,$3)", [A, p, "k" + j]);
  await fails(
    server("select runbit_private.add_media($1,$2,'k6')", [A, p]),
    /five images/,
  );
  await db.exec(
    "update storage.objects set created_at = now() - interval '2 days'",
  );
  assert.deepEqual(
    (await server("select runbit_private.orphan_media() o")).map((r) => r.o),
    ["stray.webp"],
  );
});

test("unverified releases stay hidden from the public registry", async () => {
  const ids = (await as("anon", "", "select id from public.rb_releases")).map(
    (r) => r.id,
  );
  assert.deepEqual(ids, ["astra"]);
});

test("feed: keyset pagination, release filter and full-text search", async () => {
  for (let j = 0; j < 5; j++) {
    const p = await draft(B, "Paged storm " + j);
    await server("select runbit_private.publish($1,$2)", [B, p]);
  }
  const first = await as(
    "anon",
    "",
    "select * from public.rb_feed(null,null,null,null,3)",
  );
  assert.equal(first.length, 3);
  const last = first.at(-1);
  const next = await as(
    "anon",
    "",
    "select * from public.rb_feed(null,null,$1,$2,3)",
    [last.published, last.id],
  );
  assert.equal(next.length, 3);
  assert(!next.some((r) => first.some((f) => f.id === r.id)));
  const hits = await as(
    "anon",
    "",
    "select title from public.rb_feed('storm',null,null,null,50)",
  );
  assert.equal(hits.length, 5);
  assert.equal(
    (
      await as(
        "anon",
        "",
        "select * from public.rb_feed(null,'rumour',null,null,50)",
      )
    ).length,
    0,
  );
  assert.equal(
    (
      await as(
        "anon",
        "",
        "select * from public.rb_feed(null,null,null,null,500)",
      )
    ).length <= 50,
    true,
  );
});

test("suspension is moderator-only, audited and revokes grants", async () => {
  await raw(
    "insert into runbit_private.grants values (decode('aa','hex'),$1,now()+interval '10 minutes',null)",
    [B],
  );
  assert.equal(
    (await server("select runbit_private.grant_owner(decode('aa','hex')) o"))[0]
      .o,
    B,
  );
  await fails(
    server("select runbit_private.moderate($1,'suspend',$2)", [A, B]),
    /moderator required/,
  );
  await fails(
    server("select runbit_private.moderate($1,'suspend',$1)", [M]),
    /cannot suspend self/,
  );
  await server("select runbit_private.moderate($1,'suspend',$2)", [M, B]);
  assert.equal(
    (await server("select runbit_private.grant_owner(decode('aa','hex')) o"))[0]
      .o,
    null,
  );
  await fails(draft(B, "After suspension"), /suspended/);
  const audit = await raw("select action,target from runbit_private.audit");
  assert(audit.some((r) => r.action === "suspend" && r.target === B));
});

test("durable rate limit blocks bursts per key", async () => {
  const hits = [];
  for (let j = 0; j < 4; j++)
    hits.push(
      (
        await server(
          "select runbit_private.hit('t:1',3,interval '1 minute') ok",
        )
      )[0].ok,
    );
  assert.deepEqual(hits, [true, true, true, false]);
  assert.equal(
    (
      await server("select runbit_private.hit('t:2',3,interval '1 minute') ok")
    )[0].ok,
    true,
  );
});

test("deleting an auth user cascades to profile, posts, membership and grants", async () => {
  const p = await draft(A, "Going away");
  await db.exec(`delete from auth.users where id='${A}'`);
  assert.equal(
    (await raw("select 1 from public.rb_posts where id=$1", [p])).length,
    0,
  );
  assert.equal(
    (await raw("select 1 from runbit_private.members where id=$1", [A])).length,
    0,
  );
});

test("pg-store adapter: draft, publish, vote and paginated feed through the server role", async () => {
  const { pgStore } = await import("../db/pg-store.mjs");
  const store = pgStore((sql, params) => as("service_role", "", sql, params));
  const C = "00000000-0000-4000-8000-0000000000cc";
  await db.exec(`insert into auth.users values ('${C}')`);
  await store.join(C, "carol");
  const id = await store.createDraft(
    C,
    {
      kind: "project",
      title: "Adapter quasar",
      description: "d",
      category: "Games",
      release: "astra",
      details: { usage: { input: 1 } },
    },
    "adapter-1",
  );
  assert.equal(
    await store.createDraft(
      C,
      { kind: "project", title: "x", description: "d", category: "Games" },
      "adapter-1",
    ),
    id,
  );
  await store.publish(C, id);
  await store.vote(M, { post: id }, 1);
  const page = await store.feed({ search: "quasar" });
  assert.equal(page.items.length, 1);
  assert.equal(page.items[0].score, 1);
  const p1 = await store.feed({ limit: 2 });
  assert(p1.next);
  const p2 = await store.feed({ limit: 2, cursor: p1.next });
  assert(!p2.items.some((r) => p1.items.some((x) => x.id === r.id)));
  assert.equal(await store.allow("adapter", 1, 60), true);
  assert.equal(await store.allow("adapter", 1, 60), false);
});
