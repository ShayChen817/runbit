export const e = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const paths = {
  home: "M2 9h2V7h2V5h2V3h4v2h2v2h2v2h2v9h-6v-6H8v6H2z",
  box: "M2 5h16v13H2z M5 2h10v3H5z M7 9h6v2H7z",
  game: "M3 4h14v3h1v9h-3v-2h-2v-2H7v2H5v2H2V7h1z M5 8h4M7 6v5m5-2h2m1-2h1",
  chat: "M2 3h16v12h-8v2H7v2H5v-4H2z M5 8h2m2 0h2m2 0h2",
  code: "M6 4v2H4v2H2v4h2v2h2v2m8-12v2h2v2h2v4h-2v2h-2v2M11 3L9 17",
  grid: "M3 3h5v5H3z M12 3h5v5h-5z M3 12h5v5H3z M12 12h5v5h-5z",
  list: "M2 4h3m2 0h11M2 10h3m2 0h11M2 16h3m2 0h11",
  star: "M8 2h4v4h6v4h-2v2h-2v5h-2v-2H8v2H6v-5H4v-2H2V6h6z",
  play: "M4 2h3v2h3v2h3v2h3v4h-3v2h-3v2H7v2H4z",
  up: "M3 10h2V8h2V6h2V4h2v2h2v2h2v2h2M10 5v13",
  down: "M3 10h2v2h2v2h2v2h2v-2h2v-2h2v-2h2M10 15V2",
  save: "M4 2h12v16h-2v-2h-2v-2H8v2H6v2H4z",
  search: "M5 2h6v2h2v2h1v5h-2v2H5v-2H3V5h2zM12 12h2v2h2v2h2v2",
  moon: "M8 2H6v2H4v2H2v8h2v2h2v2h8v-2h2v-2h2v-3h-3v2h-5v-2H8V9H6V5h2z",
  plus: "M10 2v16M2 10h16",
  close: "M3 3l14 14m0-14L3 17",
  filter: "M2 5h5m4 0h7M7 3h4v4H7zM2 15h9m4 0h3m-7-2h4v4h-4z",
  right: "M6 3h2v2h2v2h2v2h2v2h-2v2h-2v2H8v2H6",
  left: "M14 3h-2v2h-2v2H8v2H6v2h2v2h2v2h2v2h2",
  hot: "M9 2h2v2h2v3h2v2h2v6h-2v2h-3v-4H9v4H5v-2H3V9h2V7h2v3h2z",
  bolt: "M11 1H9v3H7v3H5v3H3v2h6v6h2v-3h2v-3h2V9h2V7h-6z",
  user: "M7 2h6v7H7z M3 18v-5h3v-1h8v1h3v5z",
  copy: "M7 6h10v12H7zM4 14H3V2h10v1",
  sun: "M6 6h8v8H6z M10 0v3m0 14v3M0 10h3m14 0h3M3 3l1 1m12 12 1 1M3 17l1-1M16 4l1-1",
  chip: "M4 4h12v12H4z M8 8h4v4H8z M7 1v3m6-3v3M7 16v3m6-3v3M1 7h3m-3 6h3m12-6h3m-3 6h3",
};
export function icon(name) {
  return (
    '<svg class="ico" aria-hidden="true" viewBox="0 0 20 20" fill="' +
    (["star", "play", "hot", "bolt"].includes(name) ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-width="1.8"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
const glyphs = {
  A: [14, 27, 27, 31, 27, 27, 27],
  B: [30, 27, 27, 30, 27, 27, 30],
  C: [15, 24, 24, 24, 24, 24, 15],
  D: [30, 27, 27, 27, 27, 27, 30],
  E: [31, 24, 24, 30, 24, 24, 31],
  F: [31, 24, 24, 30, 24, 24, 24],
  G: [15, 24, 24, 27, 27, 27, 15],
  H: [27, 27, 27, 31, 27, 27, 27],
  I: [15, 6, 6, 6, 6, 6, 15],
  J: [7, 3, 3, 3, 3, 27, 14],
  K: [27, 27, 30, 28, 30, 27, 27],
  L: [24, 24, 24, 24, 24, 24, 31],
  M: [17, 27, 31, 21, 17, 17, 17],
  N: [17, 25, 29, 31, 23, 19, 17],
  O: [14, 27, 27, 27, 27, 27, 14],
  P: [30, 27, 27, 30, 24, 24, 24],
  Q: [14, 27, 27, 27, 27, 30, 15],
  R: [30, 27, 27, 30, 28, 30, 27],
  S: [15, 24, 24, 14, 3, 3, 30],
  T: [31, 12, 12, 12, 12, 12, 12],
  U: [27, 27, 27, 27, 27, 27, 14],
  V: [27, 27, 27, 27, 27, 14, 4],
  W: [27, 27, 27, 31, 31, 31, 27],
  X: [27, 27, 14, 4, 14, 27, 27],
  Y: [27, 27, 27, 14, 4, 4, 4],
  Z: [31, 3, 6, 12, 24, 24, 31],
  0: [14, 17, 19, 21, 25, 17, 14],
  1: [4, 12, 4, 4, 4, 4, 14],
  2: [14, 17, 1, 2, 4, 8, 31],
  3: [30, 1, 1, 14, 1, 1, 30],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 30, 1, 1, 17, 14],
  6: [6, 8, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 2, 12],
  ".": [0, 0, 0, 0, 0, 0, 16],
};
export function pixel(s) {
  let d = "",
    x = 0;
  for (let k of s.toUpperCase()) {
    let a = glyphs[k];
    if (!a) {
      x += 3;
      continue;
    }
    a.forEach((v, y) => {
      for (let j = 0; j < 5; j++)
        if (v & (16 >> j)) d += "M" + (x + j) + " " + y + "h1v1h-1z";
    });
    x += k === "." ? 2 : 6;
  }
  return (
    '<svg role="img" aria-label="' +
    e(s) +
    '" class="pixel" viewBox="0 0 ' +
    (x - 1) +
    ' 7" fill="currentColor" shape-rendering="crispEdges"><path d="' +
    d +
    '"/></svg>'
  );
}
export function avatar(name) {
  let n = 0;
  for (let k of name) n = (n * 31 + k.charCodeAt(0)) >>> 0;
  let col = ["#c69bff", "#ff9973", "#6ddafa", "#ffc768", "#a1ea70", "#f794c3"][
      n % 6
    ],
    d = "";
  for (let j = 0; j < 24; j++)
    if ((n >> j) & 1)
      for (let x of [j % 4, 7 - (j % 4)])
        d += "M" + x + " " + (1 + Math.floor(j / 4)) + "h1v1h-1z";
  return (
    '<svg class="avatar" viewBox="0 0 8 8" aria-hidden="true"><rect width="8" height="8" fill="' +
    col +
    '"/><path fill="#252036" d="' +
    d +
    'M1 3h6v3H1z"/><path fill="#fff" d="M2 4h1v1H2zM5 4h1v1H5z"/></svg>'
  );
}
export function markdown(s) {
  return e(s)
    .split("```")
    .map((x, j) =>
      j % 2
        ? "<pre>" + x + "</pre>"
        : x
            .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
            .replace(/`([^`]+)`/g, "<code>$1</code>")
            .replace(
              /https:\/\/playrunbit\.pages\.dev\/airtime\/(?=\s|$)/g,
              '<a class="on" data-external href="https://playrunbit.pages.dev/airtime/">Play the six Airtime games ↗</a>',
            )
            .replace(/@(\w+)/g, '<a href="/u/$1">@$1</a>'),
    )
    .join("");
}
