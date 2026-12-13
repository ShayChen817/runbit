import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
test("Hosted RPC isolates drafts, validates authors and supports discussions", async () => {
  const db = new PGlite();
  try {
    await db.exec(read("supabase/tests/stub.sql", "utf8"));
    await db.exec(
      read("supabase/migrations/202612140003_community.sql", "utf8"),
    );
    const A = "00000000-0000-4000-8000-000000000001",
      B = "00000000-0000-4000-8000-000000000002";
    await db.exec(`create table auth.identities(user_id uuid,provider text,provider_id text,identity_data jsonb);
insert into auth.users values ('${A}'),('${B}');
insert into auth.identities values ('${A}','github','1','{"user_name":"Ada"}'),('${B}','github','2','{"user_name":"Ben"}');
insert into rb_live.posts values ('earthtojake25d',null,'public',0,'{}');`);
    const rpc = (uid, action = "feed", body = {}) =>
      db.transaction(async (tx) => {
        await tx.query("select set_config('request.jwt.claim.sub',$1,true)", [
          uid || "",
        ]);
        await tx.exec("set local role " + (uid ? "authenticated" : "anon"));
        return (
          await tx.query("select public.runbit($1,$2) as res", [
            action,
            JSON.stringify(body),
          ])
        ).rows[0].res;
      });
    const draft = {
      title: "New post",
      description: "Made with code",
      kind: "project",
      model: "astra",
      category: "Games",
      demo: "https://example.com/",
      owner: "Ben",
      external: true,
    };
    await assert.rejects(rpc(null, "save", draft), /Sign in/);
    await assert.rejects(
      rpc(A, "save", { ...draft, demo: "javascript:alert(1)" }),
      /HTTPS/,
    );
    const { id } = await rpc(A, "save", draft);
    assert.equal((await rpc(A)).posts[0].owner, "Ada");
    assert.equal((await rpc(A)).posts[0].external, undefined);
    assert.equal((await rpc(B)).posts.length, 0);
    assert.equal((await rpc(null)).profiles.length, 0);
    for (const action of [
      "delete",
      "publish",
      "save",
      "comment",
      "upload",
      "bookmark",
    ])
      await assert.rejects(rpc(B, action, { ...draft, id }));
    await assert.rejects(rpc(A, "upload", { id, webp: "YmFk" }));
    await rpc(A, "publish", { id });
    assert.equal((await rpc(null)).posts.length, 1);
    await rpc(B, "comment", { id, body: "How?" });
    const c = (await rpc(null)).comments[0];
    await rpc(A, "comment", { id: c.id, body: "Like this" });
    assert.equal((await rpc(null)).comments[1].parent, c.id);
    await rpc(A, "profile", { bio: "Making stuff" });
    await rpc(B, "flag", { id, reason: "test" });
    await rpc(B, "vote", { id, value: 1 });
    await rpc(B, "bookmark", { id: "earthtojake25d" });
    assert.equal((await rpc(B)).votes[id].mine, 1);
    assert.equal((await rpc(A)).votes[id].mine, 0);
    assert.equal((await rpc(B)).saved.length, 1);
    assert.equal((await rpc(A)).saved.length, 0);
    await rpc(A, "delete", { id });
    assert.equal((await rpc(null)).comments.length, 0);
  } finally {
    await db.close();
  }
});
