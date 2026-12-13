import { build } from "esbuild";
import {
  existsSync,
  mkdirSync,
  readFileSync as read,
  writeFileSync as write,
  copyFileSync as copy,
} from "node:fs";
const json = (p) => JSON.parse(read("src/" + p + ".json"));
const { C, data } = json("data"),
  { U, P, annual } = json(
    existsSync("src/rankings.json") ? "rankings" : "no-rankings",
  ),
  { cpi } = json("prices");
const routes = data.fdi[2025]
  .filter((x) => x[2])
  .sort((a, b) => Math.abs(b[2]) - Math.abs(a[2]));
const rank = 1 + routes.findIndex(([a, b]) => a === "CHN" && b === "USA");
if (rank !== 675 || routes[rank - 1][2] !== -89000000)
  throw Error("Check source vintage");
const common = {
  C,
  top: routes.slice(0, 78),
  pair: routes[rank - 1],
  rank,
  cpi,
  imports: 308651.9,
  exports: 105977.8,
};
for (const [id, title, len] of [
  ["ai", "EP00 · From Punch Cards to AI", 134],
  ["investments", "The missing line", 24],
  ["industries", "What carmakers buy", 22],
  ["cities", "From cities to companies", 24],
  ["poland", "Warszawa w Capital Atlas", 22],
]) {
  if (process.argv[2] && process.argv[2] !== id) continue;
  if ((id === "cities" || id === "poland") && !Object.keys(U).length) {
    if (process.argv[2])
      throw Error(
        "This walkthrough requires the optional local ranking data and panel captures.",
      );
    continue;
  }
  const city = id === "poland" ? "u61" : "u38",
    firm = id === "poland" ? "f3410" : "f3722";
  const sales = Object.entries(annual).map(([y, r]) => [
    +y,
    (r.find((s) => s[0] === firm)[2] * cpi[2024]) / cpi[y] / 1e9,
  ]);
  const info = {
    ai: id === "ai" ? JSON.parse(read("scripts/films/ai.json")) : null,
    ...common,
    id,
    len,
    U,
    city,
    firm: P[firm],
    hq: Object.values(P).filter((p) => p[8] === city).length,
    sales,
  };
  const base = "Films/" + id + "/";
  mkdirSync(base + "assets", { recursive: true });
  copy(
    "scripts/films/atlas" + (id === "industries" ? "-ink" : "") + ".svg",
    base + "assets/atlas.svg",
  );
  copy(
    existsSync("scripts/films/gsap.min.js")
      ? "scripts/films/gsap.min.js"
      : "node_modules/gsap/dist/gsap.min.js",
    base + "assets/gsap.min.js",
  );
  for (const f of ["dm-sans", "manrope"])
    copy(
      "node_modules/@fontsource-variable/" +
        f +
        "/files/" +
        f +
        "-latin-wght-normal.woff2",
      base + "assets/" + f + ".woff2",
    );
  await build({
    entryPoints: ["scripts/films/film.js"],
    outfile: base + "assets/film.js",
    bundle: true,
    format: "iife",
    define: { MOVIE: JSON.stringify(info) },
    plugins: [
      {
        name: "atlas-camera",
        setup(b) {
          b.onLoad({ filter: /src\/globe\.js$/ }, (args) => {
            const s = read(args.path, "utf8");
            // Only the film bundle gets a seekable camera. Interactive scripts are unchanged.
            return {
              contents:
                s.slice(0, s.indexOf("  function loop(now)")) +
                `
 return function seek(time,longitude,latitude,z,frame,center,showLabels){
   if(w!==base.clientWidth||h!==base.clientHeight)resize()
   scene=frame;cx=center;cy=540;lon=longitude;lat=latitude;scale=z;labels=showLabels;t=time
   draw();paint();return pins
 }
}`,
              loader: "js",
            };
          });
        },
      },
    ],
  });
  write(
    base + "index.html",
    `<!doctype html>
<html lang="${id === "poland" ? "pl" : "en"}"><head>
<meta charset="utf-8"><title>Capital Atlas · ${title}</title>
<style>@font-face{font-family:DM;src:url('assets/dm-sans.woff2');font-weight:100 900}@font-face{font-family:Manrope;src:url('assets/manrope.woff2');font-weight:200 800}
html,body{margin:0;background:#060d17}#${id}{width:1920px;height:1080px;position:relative;overflow:hidden}canvas{position:absolute;inset:0;width:1920px;height:1080px}#buffers{position:absolute;opacity:0;pointer-events:none;inset:0}</style></head>
<body><main id="${id}" data-composition-id="${id}" data-start="0" data-fps="30" data-width="1920" data-height="1080" data-duration="${len}">
<div id="buffers" aria-hidden="true"><canvas id="earth"></canvas><canvas id="sand"></canvas><canvas id="hills"></canvas><div id="tooltip"></div></div>
<canvas id="screen" class="clip" data-start="0" data-track-index="0" data-duration="${len}" data-track-kind="graphics" width="1920" height="1080"></canvas>
<audio id="score" class="clip" data-start="0" data-track-index="1" data-duration="${len}" src="assets/score.wav"></audio></main>
<script src="assets/gsap.min.js"></script><script>window.__timelines = window.__timelines || {};
window.registerFilm = (tl) => { window.__timelines["${id}"] = tl; };</script><script src="assets/film.js"></script></body></html>`,
  );
}
