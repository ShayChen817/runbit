import test from "node:test";
import assert from "node:assert/strict";
import { parseRepo, detectModel, preview } from "../db/github-preview.mjs";
const models = [
  { id: "fable", name: "Claude Fable 5.2" },
  { id: "fable5", name: "Claude Fable 5" },
  { id: "astra", name: "GPT-6.3 Astra" },
];
test("only plain github.com repository links are accepted", () => {
  assert.equal(parseRepo("https://github.com/a-b/c.d_e"), "a-b/c.d_e");
  assert.equal(parseRepo("https://github.com/a/b/"), "a/b");
  assert.equal(parseRepo("https://github.com/a/b.git"), "a/b");
  for (const bad of [
    "http://github.com/a/b",
    "https://github.com.evil.test/a/b",
    "https://evil.test/github.com/a/b",
    "https://github.com/a/b/c",
    "https://github.com/a/..",
    "https://github.com/a/b?x=1",
    "https://user@github.com/a/b",
    "javascript:alert(1)",
    42,
  ])
    assert.equal(parseRepo(bad), null, String(bad));
});
test("model detection prefers the most specific name and only suggests", () => {
  assert.equal(
    detectModel("Built with Claude Fable 5.2 in a day", models),
    "fable",
  );
  assert.equal(detectModel("made with claude fable 5", models), "fable5");
  assert.equal(detectModel("no model here", models), "");
});
test("preview reads public metadata from api.github.com only", async () => {
  const seen = [];
  const fake = async (url, init) => {
    seen.push(url);
    assert.equal(init.redirect, "error");
    if (url.endsWith("/readme"))
      return Response.json({
        content: Buffer.from("A tiny game. Built with GPT-6.3 Astra.").toString(
          "base64",
        ),
      });
    return Response.json({
      name: "storm-run",
      description: "Sail through a storm",
      html_url: "https://github.com/me/storm-run",
      homepage: "javascript:alert(1)",
      has_pages: true,
      owner: { login: "Me" },
      license: { spdx_id: "MIT" },
      private: false,
      stargazers_count: 3,
    });
  };
  const r = await preview("https://github.com/me/storm-run", models, fake);
  assert.deepEqual(seen, [
    "https://api.github.com/repos/me/storm-run",
    "https://api.github.com/repos/me/storm-run/readme",
  ]);
  assert.equal(r.title, "Storm Run");
  assert.equal(r.model, "astra");
  assert.equal(r.category, "Games");
  assert.equal(r.license, "MIT");
  // An unsafe homepage is ignored; GitHub Pages is used instead.
  assert.equal(r.demo, "https://me.github.io/storm-run/");
  const none = await preview("https://github.com/me/x", models, async () =>
    Response.json({ message: "Not Found" }, { status: 404 }),
  );
  assert.match(none.error, /not public/);
  const bad = await preview("https://example.test/a/b", models, fake);
  assert.match(bad.error, /Paste a link/);
});
