import { checkSize } from "./size.mjs";
import { resolve } from "node:path";
import { existsSync } from "node:fs";
import { build } from "esbuild";
import { readFileSync as read, writeFileSync as write } from "node:fs";
let js = (
  await build({
    entryPoints: ["src/app.js"],
    bundle: true,
    alias: {
      "atlas-rankings": resolve(
        existsSync("src/rankings.json")
          ? "src/rankings.json"
          : "src/no-rankings.json",
      ),
    },
    write: false,
    minify: true,
    legalComments: "inline",
  })
).outputFiles[0].text;
const font = (n) =>
  "data:font/woff2;base64," +
  read(
    "node_modules/@fontsource-variable/" +
      n +
      "/files/" +
      n +
      "-latin-wght-normal.woff2",
  ).toString("base64");
const css = read("src/style.css", "utf8")
  .replace("DMFILE", font("dm-sans"))
  .replace("MANFILE", font("manrope"));
const output = read("src/base.html", "utf8")
  .replace("/*css*/", () => css)
  .replace("/*js*/", () => js.replace(/<\/script/gi, "<\\/script"));
const notices = read("THIRD_PARTY_NOTICES.md", "utf8").replaceAll("--", "—");
const standalone = output + "\n<!--\n" + notices + "\n-->\n";
checkSize(Math.ceil(Buffer.byteLength(standalone) / 4096) * 4096);
write("Capital Atlas.html", standalone);
