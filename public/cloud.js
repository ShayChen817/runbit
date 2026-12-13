// Only bundled for the dedicated Cloudflare Pages origin.
const cloud = (() => {
  const origin = "https://vreovipajzyfnojhnusb.supabase.co";
  const apikey = "sb_publishable_3PMFkOCFguhHwtb5EZJ-Tg_dWj6Br1H";
  const session = sessionStorage;
  const encode = (b) =>
    btoa(String.fromCharCode(...new Uint8Array(b)))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "");
  const photos = new Map();
  function clear() {
    session.removeItem("rbToken");
    session.removeItem("rbExpiry");
    photos.clear();
  }
  async function request(path, data, auth = true) {
    const headers = { apikey, "Content-Type": "application/json" };
    if (auth && session.rbToken)
      headers.Authorization = "Bearer " + session.rbToken;
    const res = await fetch(origin + path, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
      credentials: "omit",
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (res.status === 204) return {};
    const json = await res.json();
    if (!res.ok) {
      if (res.status === 401 && auth) clear();
      throw Error(
        json.code === "P0001"
          ? json.message
          : res.status === 401
            ? "Sign in again to continue."
            : "Community request failed. Please retry.",
      );
    }
    return json;
  }
  async function signIn() {
    const verifier = encode(crypto.getRandomValues(new Uint8Array(48)));
    session.rbVerifier = verifier;
    session.rbReturn = location.hash;
    const code_challenge = encode(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)),
    );
    location.assign(
      origin +
        "/auth/v1/authorize?" +
        new URLSearchParams({
          provider: "github",
          redirect_to: location.origin + "/",
          code_challenge,
          code_challenge_method: "s256",
        }),
    );
  }
  async function init() {
    const q = new URLSearchParams(location.search);
    if (Number(session.rbExpiry || 0) <= Date.now()) clear();
    if (
      !q.has("code") &&
      !q.has("error") &&
      !location.hash.startsWith("#error")
    )
      return;
    const code_verifier = session.rbVerifier;
    const auth_code = q.get("code");
    const target = session.rbReturn || "#/";
    session.removeItem("rbReturn");
    session.removeItem("rbVerifier");
    history.replaceState(null, "", "/" + target);
    if (!code_verifier || !auth_code)
      throw Error("Sign-in was not completed. Try again in this tab.");
    const result = await request(
      "/auth/v1/token?grant_type=pkce",
      { auth_code, code_verifier },
      false,
    );
    if (!result.access_token) throw Error("Sign in again to continue.");
    session.rbToken = result.access_token;
    session.rbExpiry = Date.now() + (result.expires_in - 10) * 1000;
  }
  async function github(url) {
    const repo = link(url, true).replace(/\/$/, "");
    if (!/^https:\/\/github\.com\/[\w-]+\/[\w.-]+$/.test(repo))
      throw Error("Enter a public GitHub project URL.");
    const endpoint = "https://api.github.com/repos/" + repo.slice(19);
    const res = await fetch(endpoint, {
      credentials: "omit",
      redirect: "error",
    });
    if (!res.ok)
      throw Error("Public repository unavailable. Enter details manually.");
    const meta = await res.json();
    let demo = "",
      model = "";
    try {
      demo = link(meta.homepage || "");
    } catch {}
    try {
      const readme = await fetch(endpoint + "/readme", {
        headers: { Accept: "application/vnd.github.raw+json" },
        credentials: "omit",
        redirect: "error",
      });
      if (readme.ok) {
        const body = (await readme.text()).slice(0, 80000).toLowerCase();
        model = fixtures.models.find((m) =>
          body.includes(m.name.toLowerCase()),
        )?.id;
      }
    } catch {}
    return {
      repo,
      title: meta.name,
      description: meta.description || "",
      demo,
      model,
    };
  }
  async function call(action, payload = {}) {
    if (action === "github-preview") return github(payload.url);
    if (action === "logout") {
      try {
        await request("/auth/v1/logout?scope=local", {});
      } catch {
      } finally {
        clear();
      }
      return {};
    }
    if (action === "upload") {
      // Chrome may include an ICC profile. Send a single VP8 frame without metadata.
      const bytes = Uint8Array.from(atob(payload.webp), (c) => c.charCodeAt(0));
      const view = new DataView(bytes.buffer);
      let frame;
      for (let i = 12; i + 8 <= bytes.length; ) {
        const size = view.getUint32(i + 4, true);
        const end = i + 8 + size + (size % 2);
        if (end > bytes.length) break;
        if (view.getUint32(i, false) === 0x56503820)
          frame = bytes.slice(i, end);
        i = end;
      }
      if (!frame || frame.length > 1048564)
        throw Error(
          "Choose a smaller screenshot (1 MB maximum after compression).",
        );
      const out = new Uint8Array(frame.length + 12);
      out.set(bytes.slice(0, 12));
      out.set(frame, 12);
      new DataView(out.buffer).setUint32(4, out.length - 8, true);
      let raw = "";
      for (let i = 0; i < out.length; i += 16384)
        raw += String.fromCharCode(...out.subarray(i, i + 16384));
      payload = { id: payload.id, webp: btoa(raw) };
    }
    if (action === "save") {
      const { report, drop, ...form } = payload;
      if (sensitive(Object.values(form).join(" ")))
        throw Error("Remove private paths, contact details or credentials.");
      payload = { ...form, repo: link(form.repo, true), demo: link(form.demo) };
    }
    if (
      action !== "feed" &&
      action !== "photo" &&
      Number(session.rbExpiry || 0) <= Date.now()
    )
      throw Error("Session expired. Reload and sign in again.");
    return request("/rest/v1/rpc/runbit", { action, payload });
  }
  async function feed(base) {
    let x;
    try {
      x = await call("feed");
    } catch (err) {
      if (!session.rbToken && err.message.startsWith("Sign in again"))
        x = await call("feed");
      else throw err;
    }
    const score = (p) => ({ ...p, score: 0, mine: 0, ...x.votes[p.id] });
    return {
      ...base,
      user: x.user,
      profiles: [...x.profiles, ...base.profiles],
      saved: x.saved,
      posts: [...x.posts, ...base.posts].map(score),
      comments: x.comments.map(score),
    };
  }
  function photo(id) {
    if (!photos.has(id)) {
      if (photos.size >= 32) photos.delete(photos.keys().next().value);
      photos.set(
        id,
        call("photo", { id })
          .then((webp) => "data:image/webp;base64," + webp)
          .catch((err) => {
            photos.delete(id);
            throw err;
          }),
      );
    }
    return photos.get(id);
  }
  function hydrate(root) {
    for (const image of root.querySelectorAll("img[data-photo]")) {
      photo(image.dataset.photo)
        .then((url) => {
          image.src = url;
        })
        .catch(() => {
          image.alt = "Screenshot unavailable";
        });
    }
  }

  function submission(d) {
    const keys = [
      "title",
      "description",
      "repo",
      "demo",
      "category",
      "agent",
      "model",
      "prompt",
      "run",
    ];
    if (
      Object.keys(d).some(
        (k) =>
          k !== "screenshots" &&
          (!keys.includes(k) || typeof d[k] !== "string"),
      ) ||
      !Array.isArray(d.screenshots) ||
      d.screenshots.length > 5 ||
      !d.title?.trim() ||
      !d.description?.trim() ||
      (!d.repo && !d.demo)
    )
      throw Error("Paste the reviewed submission.json from Runbit Share.");
    const shots = d.screenshots.map((u) => link(u));
    const description = [
      d.description,
      d.run && "How to run\n" + d.run,
      shots.length ? "Screenshots\n" + shots.join("\n") : "",
    ]
      .filter(Boolean)
      .join("\n\n");
    if (
      sensitive([...keys.map((k) => d[k]), ...shots].join(" ")) ||
      description.length > 4000 ||
      d.title.length > 90 ||
      (d.model || "").length > 100
    )
      throw Error("Remove private information or shorten your submission.");
    return {
      title: d.title,
      description,
      repo: link(d.repo, true),
      demo: link(d.demo),
      reportedModel: d.model,
      agent: d.agent,
      prompt: d.prompt,
      category: kinds.includes(d.category)
        ? d.category
        : "Experimental Projects",
    };
  }
  return { init, signIn, call, feed, photo, hydrate, submission };
})();
