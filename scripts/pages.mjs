// Builds the static, read-only GitHub Pages preview from the offline bundle.
// No accounts, writes or server: samples stay labeled, real projects link out.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
let html = readFileSync("artifacts/Runbit.html", "utf8")
  .replaceAll("Offline preview", "Read-only preview")
  // Samples are illustrative, so keep the preview out of search results
  // until real community content exists.
  .replace("<head>", '<head><meta name="robots" content="noindex">');
mkdirSync("_site", { recursive: true });
writeFileSync("_site/index.html", html);
writeFileSync("_site/.nojekyll", "");
writeFileSync("_site/robots.txt", "User-agent: *\nDisallow: /\n");
console.log("Pages preview written to _site/");
