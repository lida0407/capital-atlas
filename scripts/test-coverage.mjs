import { browser, p, errors, snap } from "./check.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const source = JSON.parse(readFileSync("src/fdi.json"));
const C = JSON.parse(readFileSync("src/data.json")).C;
const click = (a) =>
  p
    .locator('[data-do="' + a + '"]:visible')
    .first()
    .click();
p.setDefaultTimeout(4000);
try {
  await click("currency");
  await click("original");
  for (let direction of ["in", "out"]) {
    await click(direction === "in" ? "dir:0" : "dir:1");
    for (const [year, table] of Object.entries(source[direction])) {
      await p.fill("#range", year);
      await click("all");
      const actual = await p
        .locator("#results .entry")
        .evaluateAll((nodes) =>
          nodes.map((el) => [
            el.dataset.do,
            el.querySelector(".ordinal").textContent,
            el.querySelector(".rowtext>span:not(.flag)").textContent,
            el.querySelector("b").textContent,
          ]),
        );
      assert.equal(actual.length, 100);
      table.values.slice(0, 100).forEach(([id, v], i) => {
        const div =
          v >= 1e12
            ? 1e12
            : v >= 1e9
              ? 1e9
              : v >= 1e6
                ? 1e6
                : v >= 1e4
                  ? 1e3
                  : 1;
        const amount =
          "$" +
          (v / div).toLocaleString("en-US", {
            maximumFractionDigits: div === 1 ? 0 : 1,
          }) +
          {
            1: "",
            1000: "K",
            1000000: "M",
            1000000000: "B",
            1000000000000: "T",
          }[div];
        assert.deepEqual(
          actual[i],
          [
            "country:" + id,
            "#" + (table.values.findIndex((r) => r[1] === v) + 1),
            C[id][0],
            amount,
          ],
          direction + year + " rank " + (i + 1),
        );
      });
      await click("close");
    }
  }
  console.log(
    "4,200 rendered country IDs, ranks, names and dollar amounts matched.",
  );
  await p.fill("#range", "2007");
  await click("dir:0");
  await snap("fdi2007");
  await click("country:USA");
  assert.match(await p.innerText("#panel"), /215.95B/);
  assert.match(await p.innerText("#panel"), /No inbound/);
  await click("back");
  await click("currency");
  await click("real");
  for (const [code, country, title, vehicle] of [
    ["de", "Vereinigte Staaten", "Branchenkarte", "Fahrzeuge"],
    ["ja", "アメリカ", "産業マップ", "車両"],
    ["zh", "美国", "产业地图", "车辆"],
    ["pl", "Stany Zjednoczone", "Mapa branż", "Pojazdy"],
    ["en", "United States", "Industry map", "Vehicles"],
  ]) {
    await p.selectOption("#lang", code);
    assert.ok(
      (await p.innerText("#panel")).includes(country),
      await p.innerText("#panel"),
    );
    await snap("fdi-" + code);
    await click("all");
    await p.fill("#query", country);
    assert.equal(
      await p.locator("#results .entry").first().getAttribute("data-do"),
      "country:USA",
    );
    await click("close");
    await click("layer:network");
    assert.equal(await p.innerText("#industryPanel h1"), title);
    assert.equal(await p.innerText('[data-id="g4-1"]'), vehicle);
    await snap("map-" + code);
    await click("search");
    await p.fill("#query", vehicle);
    await p.press("#query", "Enter");
    assert.equal(await p.innerText("#industryPanel h1"), vehicle);
    await click("io:tier-1");
    for (const width of [390, 800, 1024, 1280]) {
      await p.setViewportSize({ width, height: 820 });
      assert.ok(
        await p.evaluate(
          () => document.querySelector("header").scrollWidth <= innerWidth,
        ),
        code + width,
      );
    }
    await p.setViewportSize({ width: 1440, height: 900 });
    await click("layer:world");
  }
  assert.deepEqual(errors, []);
  console.log(
    "Language switching, localized search and viewport checks passed.",
  );
} finally {
  await browser.close();
}
