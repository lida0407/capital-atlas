import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";
const polish = process.argv.includes("--pl");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const p = await browser.newPage({
  viewport: { width: 1440, height: 1040 },
  deviceScaleFactor: 2,
  reducedMotion: "reduce",
});
await p.goto(pathToFileURL("Capital Atlas.html").href + "#globe");
p.setDefaultTimeout(5000);
const act = async (key) =>
  p
    .locator('[data-do="' + key + '"]:visible')
    .first()
    .click();
const snap = async (name, film = polish ? "poland" : "cities") => {
  await p.waitForTimeout(140);
  await p.mouse.move(2, 2);
  const pane = p.locator("#panel");
  console.log(name, (await pane.innerText()).slice(0, 320));
  await p.screenshot({ path: "Films/" + film + "/assets/" + name + ".png" });
};
try {
  await p.evaluate(() => document.fonts.ready);
  const svg = await p.locator("#mark").evaluate((e) => e.outerHTML);
  for (const film of ["investments", "industries", "cities", "poland"])
    writeFileSync(
      "Films/" + film + "/assets/atlas.svg",
      svg
        .replace(
          "<svg",
          '<svg xmlns="http://www.w3.org/2000/svg" color="' +
            (film === "industries" ? "#ad351e" : "#ffce87") +
            '"',
        )
        .replace('width="38"', 'width="160"')
        .replace('height="38"', 'height="160"'),
    );
  if (polish) await p.selectOption("#lang", "pl");
  await act("layer:index");
  if (!polish) await snap("cities");
  await act("search");
  await p.fill("#query", polish ? "Warsaw" : "Seoul");
  await p.press("#query", "Enter");
  await snap("city");
  await act(polish ? "near:u61" : "near:u38");
  await act("by:2");
  await snap("hq");
  await act(polish ? "firm:f3410" : "firm:f3722");
  await snap("company");
} finally {
  await browser.close();
}
