import { randomBytes, createHash } from "node:crypto";
const pending = new Map(),
  random = () => randomBytes(32).toString("base64url");
export const githubEnabled = Boolean(
  process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET,
);
export function authorize(base, client_id = process.env.GITHUB_CLIENT_ID) {
  const state = random(),
    verifier = random(),
    cookie = random();
  for (const [key, item] of pending)
    if (item.expires < Date.now()) pending.delete(key);
  pending.set(state, { cookie, verifier, expires: Date.now() + 300000 });
  const query = new URLSearchParams({
    client_id,
    redirect_uri: base + "/auth/callback",
    state,
    scope: "",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  });
  return { url: "https://github.com/login/oauth/authorize?" + query, cookie };
}
export async function exchange(base, params, cookie, request = fetch) {
  const state = params.get("state"),
    entry = pending.get(state),
    code = params.get("code");
  if (!entry || !code || entry.cookie !== cookie || entry.expires < Date.now())
    throw Error("Expired authorization");
  pending.delete(state);
  const response = await request(
    "https://github.com/login/oauth/access_token",
    {
      method: "POST",
      headers: { Accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      body: new URLSearchParams({
        code,
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        redirect_uri: base + "/auth/callback",
        code_verifier: entry.verifier,
      }),
    },
  );
  if (!response.ok) throw Error("Exchange failed");
  const token = await response.json();
  if (!token.access_token || token.scope)
    throw Error("Unexpected authorization scope");
  const who = await request("https://api.github.com/user", {
    headers: {
      Authorization: "Bearer " + token.access_token,
      Accept: "application/vnd.github+json",
      "User-Agent": "Runbit",
    },
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  const user = await who.json();
  if (
    !who.ok ||
    !Number.isSafeInteger(user.id) ||
    !/^[a-zA-Z0-9-]+$/.test(user.login)
  )
    throw Error("Invalid profile");
  return { name: "gh_" + user.id, login: user.login };
}
