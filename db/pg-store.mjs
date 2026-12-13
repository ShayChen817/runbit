// PostgreSQL data access for hosted deployments. Thin, dependency-free: pass
// any executor `(sql, params) => Promise<rows>` (node-postgres, PGlite or a
// pooled serverless driver) that runs as the trusted server role. All writes
// go through runbit_private functions, which re-check membership, suspension,
// ownership and limits inside the database.
//
// The local SQLite path in server.mjs stays the default. This adapter is the
// seam for the hosted route handlers; it is covered by tests/postgres.test.mjs
// on PGlite, not yet by a hosted Supabase project.
import { createHash } from "node:crypto";
const one = async (q, sql, params) => (await q(sql, params))[0];
export function pgStore(q) {
  return {
    // Cursor is an opaque "published|id" pair from the previous page.
    async feed({
      search = null,
      release = null,
      cursor = null,
      limit = 24,
    } = {}) {
      const [published = null, id = null] = cursor ? cursor.split("|") : [];
      const rows = await q(
        "select * from public.rb_feed($1,$2,$3::timestamptz,$4::uuid,$5)",
        [search || null, release, published, id, limit],
      );
      const last = rows.at(-1);
      return {
        items: rows,
        next:
          rows.length === Math.min(Math.max(limit, 1), 50) && last
            ? new Date(last.published).toISOString() + "|" + last.id
            : null,
      };
    },
    join: (actor, handle) =>
      q("select runbit_private.join_member($1,$2)", [actor, handle]),
    async createDraft(actor, post, idem = null, version = "1.1.0") {
      const row = await one(
        q,
        "select runbit_private.create_draft($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9) id",
        [
          actor,
          post.kind,
          post.title,
          post.description,
          post.category,
          post.release || null,
          JSON.stringify(post.details || {}),
          idem,
          version,
        ],
      );
      return row.id;
    },
    update: (actor, id, post, drop = []) =>
      q("select runbit_private.update_post($1,$2,$3,$4,$5,$6)", [
        actor,
        id,
        post.title,
        post.description,
        post.category,
        drop,
      ]),
    publish: (actor, id) =>
      q("select runbit_private.publish($1,$2)", [actor, id]),
    remove: (actor, id) =>
      q("select runbit_private.delete_post($1,$2)", [actor, id]),
    vote: (actor, { post = null, comment = null }, value) =>
      q("select runbit_private.vote($1,$2,$3,$4::smallint)", [
        actor,
        post,
        comment,
        value,
      ]),
    async comment(actor, post, parent, body) {
      return (
        await one(q, "select runbit_private.comment($1,$2,$3,$4) id", [
          actor,
          post,
          parent,
          body,
        ])
      ).id;
    },
    moderate: (actor, task, target) =>
      q("select runbit_private.moderate($1,$2,$3)", [actor, task, target]),
    async grantOwner(rawToken) {
      const digest = createHash("sha256").update(rawToken).digest();
      return (await one(q, "select runbit_private.grant_owner($1) o", [digest]))
        .o;
    },
    async allow(key, max, seconds) {
      return (
        await one(
          q,
          "select runbit_private.hit($1,$2,make_interval(secs => $3)) ok",
          [key, max, seconds],
        )
      ).ok;
    },
  };
}
