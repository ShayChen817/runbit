import { mkdirSync, writeFileSync as write } from "node:fs";
import { e } from "../public/ui.js";
const site = "https://playrunbit.pages.dev/";
const canonical = site + "airtime/";
function metadata(url, title, description, game) {
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${e(title)}</title><meta name="description" content="${e(description)}"><link rel="canonical" href="${url}">
 <meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Runbit"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}">
 <meta property="og:image" content="${e(game.image)}"><meta property="og:image:alt" content="${e(game.title + " by " + game.creator)}">
 <meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${e(game.image)}">`;
}
export function buildAirtime(root, posts, models) {
  const games = posts
    .filter((p) => p.airtime && p.demo && p.image)
    .sort((a, b) => a.airtime - b.airtime);
  if (games.length !== 6) throw Error("Missing Airtime game");
  const files = [];
  function emit(name, html) {
    const file = name + "/index.html";
    mkdirSync(root + name, { recursive: true });
    write(root + file, html);
    files.push(file);
  }
  for (const game of games) {
    const dest = site + "#/projects/" + game.id;
    const name = "p/" + game.id;
    emit(
      name,
      `<!doctype html><html lang="en"><head>${metadata(site + name + "/", game.title + " · Runbit", game.description, game)}<meta http-equiv="refresh" content="0;url=${dest}"></head><body><a href="${dest}">View ${e(game.title)} on Runbit</a></body></html>`,
    );
  }
  const cards = games
    .map((p) => {
      const credit =
        models.find((m) => m.id === p.model)?.name ||
        p.agent + " · version unstated";
      return `<article class="${p.input.includes("Touch") ? "touch" : "desktop"}">
 <a class="image" href="${e(p.demo)}" target="_blank" rel="noopener noreferrer" aria-label="Play ${e(p.title)} in a new tab"><img src="${e(p.image)}" alt="" width="580" height="326" ${p.airtime > 3 ? 'loading="lazy"' : ""}><b>0${p.airtime} / ${e(p.move)}</b></a>
 <section><small>${e(p.input)}</small><h2>${e(p.title)}</h2><p class="by">by <a href="${e(p.repo)}" target="_blank" rel="noopener noreferrer">${e(p.creator)}</a> · ${e(credit)}</p>
 <p>${e(p.tip)}</p><div class="row"><a class="play" href="${e(p.demo)}" target="_blank" rel="noopener noreferrer" aria-label="Play ${e(p.title)}">▶ Play ↗</a><a href="${site}#/projects/${p.id}">Details &amp; source →</a></div></section></article>`;
    })
    .join("");
  emit(
    "airtime",
    `<!doctype html><html lang="en"><head>${metadata(canonical, "Airtime · Six browser games worth a second jump", "Swing over Brooklyn, glide off an island or drift into the air. Try two games, then pick the move you want to do again.", games[0])}
<style>
*{box-sizing:border-box}body{margin:0;background:#101117;color:#faf9ff;font:16px/1.5 system-ui,sans-serif}
main{width:min(1140px,92%);margin:auto}nav,.row,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
a{color:inherit;text-underline-offset:4px}a:hover{color:#bbf665}a:focus-visible,input:focus-visible{outline:3px solid #ffca66;outline-offset:3px}
nav{padding:18px 0;border-bottom:1px solid #353645;font-size:14px}.logo,h1,b,small,header span,.play{font-family:ui-monospace,monospace;font-weight:900;text-transform:uppercase}
.logo{letter-spacing:2px;color:#bbf665;font-size:22px;text-decoration:none}
header{margin:28px 0 18px}header span,small{color:#ffca66;letter-spacing:1.6px;font-size:12px}
h1{font-size:clamp(54px,8vw,106px);line-height:1;margin:8px 0 16px;letter-spacing:-.07em;text-shadow:4px 5px #6141ba}
h1:after{content:"";display:inline-block;width:.16em;height:.16em;background:#bbf665;box-shadow:.16em -.16em #bbf665,.32em -.32em #bbf665;margin-left:.22em}
header p{font-size:clamp(16px,2vw,21px);margin:4px 0}label{display:inline-flex;align-items:center;gap:8px;cursor:pointer;min-height:44px;font-weight:650}input{width:20px;height:20px;accent-color:#bbf665}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;margin-top:12px}
main:has(input:checked) .desktop{display:none}
article{border:1px solid #383b4c;background:#1a1c26;box-shadow:4px 5px #07080c;display:flex;flex-direction:column;overflow:hidden;border-radius:10px}
.image{display:block;position:relative;background:linear-gradient(140deg,#563894,#202135)}
img{display:block;object-fit:cover;width:100%;height:auto;aspect-ratio:16/9}
b{position:absolute;top:12px;left:12px;background:#101117;color:#bbf665;padding:4px 9px;font-size:13px}
section{padding:17px;display:flex;flex-direction:column;flex:1}
h2{font-size:22px;margin:6px 0 0;letter-spacing:-.04em}.by,footer,aside{color:#c4c6d6;font-size:14px}.by{margin:2px 0 0;overflow-wrap:anywhere}
.row{margin-top:auto;font-size:14px}.play,.play:hover{background:#bbf665;color:#12170c;text-decoration:none;box-shadow:0 3px #769b42;padding:10px 18px;border-radius:5px;font-size:16px}
footer{padding:30px 0 46px}footer a{color:#bbf665;font-size:18px;font-weight:bold}
@media(max-width:940px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:620px){.grid{grid-template-columns:1fr}header{margin-top:20px}.touch{order:-1}nav{padding:12px 0}}
</style></head>
<body><main><nav><a class="logo" href="/">▟ Runbit</a><a href="/#/discussions">Discussions →</a></nav>
<header><span>Play set 01 / Six creators</span><h1>Airtime</h1><p>Try two games. Which move would you go back and do again?</p>
<aside>No Runbit login needed. Play opens the creator’s site in a new tab.</aside></header>
<label><input type="checkbox">Touch controls only</label>
<div class="grid">${cards}</div><footer><a href="/#/discussions">Tell us which move you replayed →</a><a href="/#/explore">Explore Runbit</a></footer>
</main></body></html>`,
  );
  return files;
}
