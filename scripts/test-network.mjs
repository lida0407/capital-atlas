import { browser, p, errors, snap, ranked } from "./check.mjs";
import assert from "node:assert/strict";
p.setDefaultTimeout(4500);
const click = (a) =>
  p
    .locator('[data-do="' + a + '"]:visible')
    .first()
    .click();
const io = (a) => click("io:" + a);
const node = (id) => p.locator('.industryNode[data-id="' + id + '"]');
const count = async (n) =>
  assert.equal(await p.locator(".industryNode").count(), n);
const pos = (id) => node(id).evaluate((el) => [el.style.left, el.style.top]);
const dbl = (id) => node(id).dblclick({ delay: 40 });
const header = () => p.innerText("#industryPanel h1");
const bounds = async () =>
  p.evaluate(() => {
    const g = document.querySelector("#graph").getBoundingClientRect();
    const rects = [...document.querySelectorAll(".industryNode span")]
      .map((e) => [e.textContent, e.getBoundingClientRect()])
      .filter((a) => a[1].width);
    return rects.flatMap(([n, r], i) => [
      ...(r.left < g.left || r.right > g.right || r.bottom > g.bottom
        ? [n]
        : []),
      ...rects
        .slice(i + 1)
        .filter(
          ([b, s]) =>
            Math.min(s.right, r.right) - Math.max(s.left, r.left) > 3 &&
            Math.min(s.bottom, r.bottom) - Math.max(s.top, r.top) > 3,
        )
        .map(([m]) => n + " clashes with " + m),
    ]);
  });
try {
  await count(24);
  await snap("net");
  assert.deepEqual(await bounds(), []);
  const firstPosition = await pos("g4-1");
  const firstAmount = await p.innerText("#industryPanel .value");
  for (const theme of ["silk", "print", "night", "ink"]) {
    await p.selectOption("#drawing", theme);
    await p.mouse.move(1, 1);
    await snap("theme-" + theme);
    assert.equal(await p.innerText("#industryPanel .value"), firstAmount);
    assert.deepEqual(await pos("g4-1"), firstPosition);
  }
  await dbl("g4-1");
  await count(26);
  await dbl("g7-0");
  await count(28);
  await p.mouse.move(2, 2);
  await snap("mixed");
  const before = await pos("i19");
  await p.fill("#iyear", "2008");
  await p.waitForTimeout(100);
  assert.deepEqual(await pos("i19"), before);
  assert.equal(await p.innerText("#ioTransport .year"), "2008");
  await node("i19").click();
  assert.equal(await header(), "Motor vehicles");
  await io("sell");
  await p.locator("#industryPanel .flowRow").first().click();
  assert.match(await header(), /→ Motor vehicles/);
  await snap("pair");
  const download = p.waitForEvent("download");
  await io("csv");
  assert.equal(
    (await download).suggestedFilename(),
    "industry-purchases-2008.csv",
  );
  await io("back");
  await io("collapse");
  assert.equal(await header(), "Vehicles");
  await io("tier-0");
  await count(9);
  await dbl("s4");
  await count(11);
  await dbl("g4-1");
  await count(13);
  await io("tier-2");
  await count(56);
  await p.mouse.move(1, 1);
  await snap("detail");
  console.log("Labels", await bounds());
  await click("search");
  await p.fill("#query", "J62_J63");
  await p.press("#query", "Enter");
  assert.equal(await header(), "IT services");
  await io("drill");
  await io("all");
  assert.ok((await p.locator("#results .flowRow").count()) > 30);
  await click("close");
  await click("currency");
  await io("nominal");
  assert.match(await p.innerText("#industryPanel"), /Current USD/);
  await io("tier-1");
  await io("d-1");
  assert.match(await p.innerText("#ioSummary"), /24 flows/);
  await io("play");
  await p.waitForFunction(
    () => document.querySelector("#iyear").value === "2009",
  );
  await io("play");
  await click(ranked ? "layer:public" : "layer:firms");
  assert.match(
    await p.innerText("#panel"),
    ranked ? /1,000 companies/ : /SEC company revenue/,
  );
  await click("layer:network");
  await click("layer:world");
  assert.equal(await p.innerText("#nav .on"), "Globe");
  await click("layer:network");
  await io("d-2");
  await io("y-2014");
  await click("currency");
  await io("real");
  await p.setViewportSize({ width: 1280, height: 800 });
  await snap("laptop");
  console.log("Laptop labels", await bounds());
  await io("tier-2");
  await snap("small-detail");
  console.log("Laptop detail labels", await bounds());
  await io("tier-1");
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("net-mobile");
  assert.deepEqual(await bounds(), []);
  await dbl("g4-1");
  await count(26);
  assert.deepEqual(errors, []);
  console.log(
    "Industry drill-down, timeline, selection, search, CSV and switching views passed.",
  );
} finally {
  await browser.close();
}
