// Append only after a maintainer checks the GitHub identity and a real public contribution.
// For a withdrawal keep the numbered slot with a null handle. Never reassign it.
export const founders = [];
export function validateFounders(list, previous = []) {
  if (
    !Array.isArray(list) ||
    list.length > 100 ||
    list.length < previous.length
  )
    throw Error("Founding slots must be append-only, up to 100");
  const names = new Set(),
    issues = new Set();
  list.forEach((f, i) => {
    const prev = previous[i];
    if (
      f.number !== i + 1 ||
      !Number.isSafeInteger(f.issue) ||
      f.issue < 1 ||
      issues.has(f.issue)
    )
      throw Error("Invalid slot or application");
    issues.add(f.issue);
    if (
      prev &&
      (prev.issue !== f.issue ||
        (prev.handle !== f.handle && f.handle !== null))
    )
      throw Error("Never reuse a slot");
    if (f.handle === null) return;
    if (
      typeof f.handle !== "string" ||
      !/^[a-z0-9][a-z0-9-]{0,38}$/i.test(f.handle) ||
      names.has(f.handle.toLowerCase())
    )
      throw Error("Invalid or duplicate creator");
    names.add(f.handle.toLowerCase());
  });
  return list;
}
export function founderFor(handle) {
  return founders.find(
    (x) => x.handle && x.handle.toLowerCase() === handle?.toLowerCase(),
  );
}
export function badgeSvg(number) {
  const founding = Number.isInteger(number) && number > 0 && number <= 100;
  const label = founding
    ? "FOUNDER #" + String(number).padStart(3, "0")
    : "VIEW PROJECT";
  const color = founding ? "#ffcd59" : "#bbf665";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="206" height="32" viewBox="0 0 206 32" role="img" aria-label="Runbit · ${label}"><title>Runbit · ${label}</title><g shape-rendering="crispEdges"><path fill="#161925" d="M4 0h198v4h4v24h-4v4H4v-4H0V4h4z"/><path fill="${color}" d="M91 2h109v4h4v20h-4v4H91z"/><path fill="${color}" d="M10 8h5v2h8V8h5v4h2v12h-4v-2h-4v-3h-6v3h-4v2H8V12h2z"/><path fill="#161925" d="M13 12h2v2h2v2h-2v2h-2v-2h-2v-2h2zm11 0h2v2h-2zm-3 3h2v2h-2z"/></g><g font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle"><text x="60" y="21" fill="white">RUNBIT</text><text x="146" y="21" fill="#141620">${label}</text></g></svg>`;
}
