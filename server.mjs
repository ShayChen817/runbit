import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import {
  randomBytes,
  createHash,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { seed } from "./db/seed.mjs";
import { authorize, exchange, githubEnabled } from "./github.mjs";
import { preview } from "./db/github-preview.mjs";
import { validate, sensitive, link } from "./skills/runbit-share/contract.mjs";
if (process.env.NODE_ENV === "production")
  throw Error("Local runtime only. See docs/DEPLOYMENT.md");
mkdirSync(".local", { recursive: true });
const db = new DatabaseSync(process.env.RUNBIT_DB || ".local/runbit.sqlite");
db.exec(readFileSync("db/001.sql", "utf8"));
seed(db);
if (process.argv.includes("--seed")) process.exit();
const all = (s, ...a) => db.prepare(s).all(...a),
  one = (s, ...a) => db.prepare(s).get(...a),
  run = (s, ...a) => db.prepare(s).run(...a);
const uid = (n = 12) => randomBytes(n).toString("hex"),
  hash = (x) => createHash("sha256").update(x).digest("hex");
const need = (ok, msg = "Invalid input", status = 400) => {
  if (!ok) throw Object.assign(Error(msg), { status });
};
const str = (v, n) => {
  need(typeof v === "string" && v.trim().length && v.length <= n);
  return v.trim();
};
const port = Number(process.env.PORT || 4173),
  base = "http://127.0.0.1:" + port,
  limits = new Map();
function limit(key, max) {
  let time = Date.now(),
    l = (limits.get(key) || []).filter((t) => t > time - 60000);
  need(l.length < max, "Slow down and retry in a minute", 429);
  limits.set(key, [...l, time]);
}
const parsed = ({ data, ...row }) => ({ ...JSON.parse(data), ...row });
const published = (id) =>
  one("select * from posts where state='public' and id=?", id);
const post = (id) => one("select * from posts where id=?", id);
const DROPPABLE = [
  "usage",
  "elapsed",
  "provenance",
  "sources",
  "models",
  "cost",
  "agentVersion",
  "effort",
  "active",
  "reportedModel",
  "agent",
];
const mod = (u) => need(u?.admin, "Admin required", 403);
function data(u) {
  const name = u?.name || "";
  const votes = all(
    "select target,sum(value) score,max(case when owner=? then value end) mine from votes group by target",
    name,
  );
  const v = new Map(votes.map((x) => [x.target, x]));
  const score = (p) => ({
    ...p,
    score: v.get(p.id)?.score || 0,
    mine: v.get(p.id)?.mine || 0,
  });
  return {
    user: u || null,
    githubEnabled,
    models: all("select * from models order by day desc"),
    posts: all(
      "select * from posts where state='public' or (owner=? and state='draft') order by created desc",
      name,
    )
      .map(parsed)
      .map(score),
    comments: all(
      "select c.* from comments c join posts p on c.post=p.id where p.state='public' order by c.created",
    ).map(score),
    profiles: all("select name,bio from users where suspended=0"),
    saved: all("select post from saves where owner=?", name).map((x) => x.post),
    notices: all(
      "select n.* from notices n join posts p on p.id=n.post where recipient=? and p.state='public' order by n.id desc limit 30",
      name,
    ),
    flags: u?.admin ? all("select * from flags") : [],
    audit: u?.admin ? all("select * from audit order by id desc limit 30") : [],
  };
}
function action(path, b, u, session, req, res) {
  const me = u?.name,
    now = Date.now(),
    id = typeof b.id === "string" ? b.id : "",
    a = path.slice(8);
  if (a === "register" || a === "login") {
    limit("login", 120);
    const name = str(b.name, 24).toLowerCase(),
      pw = str(b.password, 128);
    need(
      /^[a-z0-9_]{3,24}$/.test(name) && pw.length >= 8,
      "Use 3–24 letters, numbers or underscores and a password of 8+ characters.",
    );
    limit("login:" + name, 10);
    let row = one("select * from users where name=?", name);
    if (a === "register") {
      need(!name.startsWith("gh_"), "Reserved account prefix");
      need(!row, "Username already taken", 409);
      let salt = uid(16);
      run(
        "insert into users(name,pass,admin) values(?,?,?)",
        name,
        salt + ":" + scryptSync(pw, salt, 64).toString("hex"),
        one("select 1 from users where admin=1") ? 0 : 1,
      );
    } else {
      need(row?.pass && !row.suspended, "Sign-in failed", 401);
      let [salt, digest] = row.pass.split(":");
      need(
        timingSafeEqual(scryptSync(pw, salt, 64), Buffer.from(digest, "hex")),
        "Sign-in failed",
        401,
      );
    }
    const token = uid(32);
    run("delete from sessions where expires<? or hash=?", now, session);
    run(
      "insert into sessions values(?,?,?)",
      hash(token),
      name,
      now + 604800000,
    );
    res.setHeader(
      "Set-Cookie",
      "rb=" + token + "; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800",
    );
    return { name };
  }
  if (a === "device") {
    limit("create-device", 30);
    const secret = uid(32),
      code = uid(6);
    run("delete from devices where expires<?", now);
    run(
      "insert into devices values(?,?,null,?)",
      hash(secret),
      code,
      now + 300000,
    );
    return { secret, code, url: base + "/authorize?code=" + code };
  }
  if (a === "exchange") {
    const key = hash(str(b.secret, 64));
    limit("poll", 600);
    limit("poll:" + key, 40);
    const d = one("select * from devices where hash=? and expires>?", key, now);
    need(d, "Code expired", 403);
    if (!d.owner) return { pending: true };
    run("delete from devices where hash=?", key);
    run("delete from grants where expires<?", now);
    // Keep at most three live draft grants per account. Older ones are revoked.
    run(
      "delete from grants where owner=? and hash not in (select hash from grants where owner=? order by expires desc limit 2)",
      d.owner,
      d.owner,
    );
    const token = uid(32);
    run("insert into grants values(?,?,?)", hash(token), d.owner, now + 900000);
    return { token };
  }
  if (a === "reports") {
    const token = hash(
        str(req.headers.authorization, 80).replace(/^Bearer /, ""),
      ),
      g = one(
        "select g.owner from grants g join users u on u.name=g.owner where hash=? and expires>? and suspended=0",
        token,
        now,
      );
    need(g, "Draft grant required", 401);
    limit("reports" + g.owner, 15);
    const p = validate(b),
      key = str(req.headers["idempotency-key"], 80);
    const existing = one(
      "select id,data from posts where owner=? and idem=?",
      g.owner,
      key,
    );
    if (existing)
      need(
        JSON.parse(existing.data).reportId === p.reportId,
        "Key conflict",
        409,
      );
    const slug = existing?.id || uid();
    if (!existing)
      run(
        "insert into posts values(?,?,'project',?,?,'draft',?,0,?)",
        slug,
        g.owner,
        one(
          "select id from models where name=? collate nocase",
          p.reportedModel,
        )?.id || null,
        now,
        JSON.stringify(p),
        key,
      );
    return { id: slug, url: base + "/drafts/" + slug };
  }
  need(me, "Sign in first", 401);
  limit(me + ":write", 60);
  if (a === "logout") {
    run("delete from grants where owner=?", me);
    run("delete from devices where owner=?", me);
    run("delete from sessions where hash=?", session);
    res.setHeader(
      "Set-Cookie",
      "rb=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0",
    );
    return {};
  }
  if (a === "approve") {
    need(
      run(
        "update devices set owner=? where code=? and expires>? and owner is null",
        me,
        str(b.code, 12),
        now,
      ).changes,
      "Request expired or already used",
    );
    return {};
  }
  if (a === "revoke") {
    run("delete from grants where owner=?", me);
    run("delete from devices where owner=?", me);
    return {};
  }
  if (a === "profile") {
    run("update users set bio=? where name=?", str(b.bio, 300), me);
    return {};
  }
  if (a === "delete-account") {
    need(b.confirm === me);
    run("update comments set body=? where owner=?", "[deleted]", me);
    run("delete from users where name=?", me);
    return {};
  }
  if (a === "save") {
    let old = id ? post(id) : null;
    if (id)
      need(old?.owner === me && old.state !== "removed", "Owner required", 403);
    const kind = b.kind === "discussion" ? "discussion" : "project";
    const p = {
      ...(old && JSON.parse(old.data)),
      title: str(b.title, 90),
      description: str(b.description, 4000),
      category: str(b.category, 50),
      prompt: b.prompt ? str(b.prompt, 100000) : "",
      demo: link(b.demo),
      repo: link(b.repo, true),
      agent: b.agent ? str(b.agent, 90) : "",
      reportedModel: b.reportedModel ? str(b.reportedModel, 90) : "",
    };
    if (b.report && !old)
      Object.assign(p, validate(b.report), {
        title: p.title,
        description: p.description,
        prompt: p.prompt,
        repo: p.repo,
        demo: p.demo,
        agent: p.agent,
        category: p.category,
      });
    // Report-derived fields the creator removed in the preview are deleted and
    // can never be restored by a later save of the same draft.
    if (Array.isArray(b.drop))
      for (const k of b.drop) if (DROPPABLE.includes(k)) delete p[k];
    need(
      !sensitive(
        [
          p.title,
          p.description,
          p.prompt,
          p.agent,
          p.reportedModel,
          p.demo,
          p.repo,
        ].join(" "),
      ),
      "Remove private paths, contact details or credentials.",
    );
    const m = b.model ? str(b.model, 80) : null;
    need(!m || one("select 1 from models where id=?", m), "Unknown release");
    const slug = id || uid();
    if (id)
      run(
        "update posts set data=?,model=? where id=?",
        JSON.stringify(p),
        m,
        id,
      );
    else
      run(
        "insert into posts values(?,?,?,?,?,'draft',?,0,null)",
        slug,
        me,
        kind,
        m,
        now,
        JSON.stringify(p),
      );
    return { id: slug };
  }
  if (["publish", "delete", "upload", "unimage"].includes(a)) {
    const p = post(id);
    need(p?.owner === me && p.state !== "removed", "Owner required", 403);
    if (a === "publish") {
      need(p.state === "draft", "Already published");
      run("update posts set state='public',created=? where id=?", now, id);
    }
    if (a === "delete") run("delete from posts where id=?", id);
    if (a === "upload" || a === "unimage") {
      let item = parsed(p),
        images = item.images || [];
      if (a === "upload") {
        need(images.length < 5, "Five images maximum");
        let bytes = Buffer.from(str(b.webp, 1400000), "base64");
        need(
          bytes.length >= 30 &&
            bytes.length <= 1048576 &&
            bytes.toString("latin1", 0, 4) === "RIFF" &&
            bytes.readUInt32LE(4) === bytes.length - 8 &&
            bytes.toString("latin1", 8, 12) === "WEBP",
          "Use a compressed WebP image up to 1 MB",
        );
        let frame;
        for (let offset = 12; offset + 8 <= bytes.length; ) {
          const tag = bytes.toString("latin1", offset, offset + 4),
            size = bytes.readUInt32LE(offset + 4),
            end = offset + 8 + size + (size % 2);
          need(
            end <= bytes.length && ["VP8X", "ICCP", "VP8 "].includes(tag),
            "Unsupported WebP data",
          );
          if (tag === "VP8 ") {
            need(!frame && size >= 10);
            frame = bytes.subarray(offset, end);
          }
          offset = end;
        }
        need(
          frame &&
            frame.toString("hex", 11, 14) === "9d012a" &&
            frame.readUInt16LE(14) <= 1920 &&
            frame.readUInt16LE(16) <= 1920,
          "Invalid WebP dimensions",
        );
        bytes = Buffer.concat([bytes.subarray(0, 12), frame]);
        bytes.writeUInt32LE(bytes.length - 8, 4);
        const k = uid();
        run("insert into media values(?,?,?)", k, id, bytes);
        images.push(k);
      } else {
        run("delete from media where id=? and post=?", str(b.key, 24), id);
        images = images.filter((k) => k !== b.key);
      }
      run(
        "update posts set data=? where id=?",
        JSON.stringify({ ...JSON.parse(p.data), images }),
        id,
      );
    }
    return { id };
  }

  if (a === "moderate" || a === "release") {
    mod(u);
    let task = b.task;
    if (a === "release") {
      const provider = str(b.provider, 40),
        name = str(b.name, 70),
        day = str(b.day, 10),
        url = link(b.url);
      need(
        b.checked === true &&
          url &&
          /^\d{4}-\d\d-\d\d$/.test(day) &&
          Date.parse(day) <= now,
        "Verify source and release date",
      );
      run(
        "insert into models values(?,?,?,?,?,1)",
        uid(6),
        name,
        provider,
        day,
        url,
      );
      task = "add release";
      run("insert into audit values(null,?,?,?,?)", me, task, name, now);
      return {};
    }
    need(["remove", "feature", "dismiss", "suspend"].includes(task));
    if (task === "feature")
      need(
        run(
          "update posts set featured=1-featured where id=? and state='public' and kind='project'",
          id,
        ).changes,
      );
    if (task === "remove") {
      run("update posts set state='removed' where id=?", id);
      run("update comments set body='[removed]' where id=?", id);
    }
    if (task === "suspend") {
      need(
        run("update users set suspended=1 where name=? and admin=0", id)
          .changes,
      );
      // Suspension ends every live session, device request and draft grant.
      run("delete from sessions where owner=?", id);
      run("delete from grants where owner=?", id);
      run("delete from devices where owner=?", id);
    }
    run("delete from flags where target=?", id);
    run("insert into audit values(null,?,?,?,?)", me, task, id, now);
    return {};
  }
  const comment = one("select * from comments where id=?", id),
    p = published(comment?.post || id);
  need(p, "Public item required", 404);
  if (a === "vote") {
    need([-1, 0, 1].includes(b.value));
    if (!b.value) run("delete from votes where target=? and owner=?", id, me);
    else run("insert or replace into votes values(?,?,?)", me, id, b.value);
  } else if (a === "flag")
    run(
      "insert or replace into flags(owner,target,reason) values(?,?,?)",
      me,
      id,
      str(b.reason, 400),
    );
  else if (a === "bookmark" && !comment) {
    if (!run("delete from saves where owner=? and post=?", me, id).changes)
      run("insert into saves values(?,?)", me, id);
  } else if (a === "comment") {
    limit(me + ":comment", 15);
    const body = str(b.body, 3000);
    run(
      "insert into comments values(?,?,?,?,?,?)",
      uid(),
      p.id,
      me,
      comment?.id || null,
      body,
      now,
    );
    const recipients = new Set([
      comment?.owner || p.owner,
      ...Array.from(body.matchAll(/@(\w+)/g), (m) => m[1]).slice(0, 5),
    ]);
    for (let n of recipients)
      if (n !== me && one("select 1 from users where name=?", n))
        run(
          "insert into notices values(null,?,?,?)",
          n,
          p.id,
          me + " commented on " + JSON.parse(p.data).title,
        );
  } else need(false, "Not found", 404);
  return {};
}
const files = {
  "/app.js": "text/javascript",
  "/art.js": "text/javascript",
  "/play.js": "text/javascript",
  "/ui.js": "text/javascript",
  "/briefs.js": "text/javascript",
  "/founders.js": "text/javascript",
  "/community.js": "text/javascript",
  "/logos.js": "text/javascript",
  "/style.css": "text/css",
  "/icon.svg": "image/svg+xml",
  "/contract.mjs": "text/javascript",
};
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
export const app = createServer(async (req, res) => {
  function send(body, type = "application/json", status = 200) {
    res.writeHead(status, { "Content-Type": type + "; charset=utf-8" });
    res.end(type === "application/json" ? JSON.stringify(body) : body);
  }
  try {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; img-src 'self' blob: data: https:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'; frame-src 'none'",
    );
    need(req.headers.host === base.slice(7), "Loopback only", 403);
    const path = new URL(req.url, base).pathname,
      session = hash(
        req.headers.cookie?.match(/(?:^|; )rb=([a-f0-9]{64})/)?.[1] || "",
      );
    const u = one(
      "select name,admin,bio from users join sessions on owner=name where hash=? and expires>? and suspended=0",
      session,
      Date.now(),
    );
    if (req.method === "POST") {
      need(
        path.startsWith("/api/v1/") &&
          req.headers["content-type"] === "application/json" &&
          (req.headers.origin === base ||
            (!req.headers.origin &&
              ["device", "exchange", "reports"].includes(path.slice(8)))),
        "Invalid request origin or content type",
        403,
      );
      let chunks = [],
        size = 0;
      for await (let c of req) {
        size += c.length;
        need(size < 1450000, "Too large", 413);
        chunks.push(c);
      }
      let b;
      try {
        b = JSON.parse(Buffer.concat(chunks).toString());
      } catch {
        need(false);
      }
      need(b && typeof b === "object" && !Array.isArray(b));
      if (path === "/api/v1/github-preview") {
        // Signed-in members only, rate-limited; reads public GitHub data.
        need(u?.name, "Sign in first", 401);
        limit("ghpreview:" + u.name, 20);
        limit("ghpreview", 300);
        const r = await preview(
          b.url,
          all("select id,name from models"),
          globalThis.RUNBIT_GITHUB_FETCH || fetch,
        ).catch(() => ({
          error: "GitHub could not be reached. Fill the form by hand.",
        }));
        need(!r.error, r.error);
        return send(r);
      }
      db.exec("begin immediate");
      let out;
      try {
        out = action(path, b, u, session, req, res);
        db.exec("commit");
      } catch (e) {
        db.exec("rollback");
        throw e;
      }
      return send(out);
    }
    need(req.method === "GET", "GET only", 405);
    if (path === "/auth/github" && githubEnabled) {
      limit("oauth", 15);
      const { url, cookie } = authorize(base);
      res.writeHead(302, {
        Location: url,
        "Set-Cookie":
          "flow=" +
          cookie +
          "; HttpOnly; SameSite=Lax; Path=/auth; Max-Age=300",
      });
      return res.end();
    }
    if (path === "/auth/callback" && githubEnabled) {
      const who = await exchange(
        base,
        new URL(req.url, base).searchParams,
        req.headers.cookie?.match(/(?:^|; )flow=([a-zA-Z0-9_-]+)/)?.[1],
      ).catch(() => null);
      need(who, "GitHub sign-in failed or expired. Please start again.", 403);
      run(
        "insert or ignore into users(name,bio,admin) values(?,?,?)",
        who.name,
        "GitHub @" + who.login,
        one("select 1 from users where admin=1") ? 0 : 1,
      );
      need(
        !one("select suspended from users where name=?", who.name).suspended,
        "Account unavailable",
        403,
      );
      const token = uid(32);
      run(
        "insert into sessions values(?,?,?)",
        hash(token),
        who.name,
        Date.now() + 604800000,
      );
      res.writeHead(303, {
        Location: "/",
        "Set-Cookie": [
          "flow=; Path=/auth; HttpOnly; SameSite=Lax; Max-Age=0",
          "rb=" + token + "; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800",
        ],
      });
      return res.end();
    }
    if (path === "/api/v1/feed") return send(data(u));
    if (path.startsWith("/media/")) {
      const row = one(
        "select bytes from media join posts on posts.id=media.post where media.id=? and (state='public' or (owner=? and state='draft'))",
        path.slice(7),
        u?.name || "",
      );
      need(row, "Not found", 404);
      res.writeHead(200, { "Content-Type": "image/webp" });
      return res.end(row.bytes);
    }
    if (Object.hasOwn(files, path))
      return send(
        readFileSync(
          path === "/contract.mjs"
            ? "skills/runbit-share/contract.mjs"
            : "public" + path,
        ),
        files[path],
      );
    if (path === "/robots.txt")
      return send("User-agent: *\nDisallow: /", "text/plain");
    if (["/sitemap.xml", "/feed.xml"].includes(path)) {
      const entries = all("select * from posts where state='public'")
        .map(parsed)
        .map((p) => [p.title, base + "/" + p.kind + "s/" + p.id])
        .concat(
          all("select * from models").map((m) => [
            m.name,
            base +
              "/models/" +
              m.provider.toLowerCase().replace(/[^a-z0-9]/g, "") +
              "/" +
              m.id,
          ]),
        );
      return send(
        path === "/feed.xml"
          ? '<rss version="2.0"><channel><title>Runbit</title><link>' +
              base +
              "</link><description>Model drops and creations</description>" +
              entries
                .map(
                  ([n, url]) =>
                    "<item><title>" +
                    esc(n) +
                    "</title><link>" +
                    url +
                    "</link></item>",
                )
                .join("") +
              "</channel></rss>"
          : '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
              entries
                .map(([, url]) => "<url><loc>" + url + "</loc></url>")
                .join("") +
              "</urlset>",
        "application/xml",
      );
    }
    const p =
      /^\/(projects|discussions)\/[a-z0-9]+$/.test(path) &&
      published(path.split("/")[2]);
    const title = p
      ? esc(parsed(p).title) + " · Runbit"
      : "Runbit · New models. New creations.";
    send(
      readFileSync("public/index.html", "utf8").replaceAll(
        "@@TITLE@@",
        () => title,
      ),
      "text/html",
    );
  } catch (e) {
    if (!e.status) console.error(e.name, e.code);
    send(
      { error: e.status ? e.message : "Request could not be completed" },
      "application/json",
      e.status || 500,
    );
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Runbit local arcade • " + base),
);
