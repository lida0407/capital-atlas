import { mkdirSync, existsSync } from "node:fs";
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
mkdirSync("raw", { recursive: true });
export const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
});
export const p = await browser.newPage({
  viewport: { width: 1440, height: 900 },
});
export const ranked = existsSync("src/rankings.json");
export const errors = [];
p.on("pageerror", (e) => {
  errors.push(e);
  console.log(e);
});
await p.goto(
  pathToFileURL("Capital Atlas.html").href +
    (process.argv[1].endsWith("test-network.mjs") ? "" : "#globe"),
);
await p.waitForTimeout(500);
export const snap = async (name) => {
  await p.waitForTimeout(300);
  await p.screenshot({ path: "raw/" + name + ".png" });
};
if (process.argv[1].endsWith("check.mjs")) {
  await snap("main");
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("mob");
  await browser.close();
}
