import { browser, p, errors, snap, ranked } from "./check.mjs";
import assert from "node:assert/strict";
p.setDefaultTimeout(3800);
const click = (a) =>
  p
    .locator('[data-do="' + a + '"]:visible')
    .first()
    .click();
const has = async (s) =>
  assert.ok(
    (await p.innerText("#panel")).includes(s),
    await p.innerText("#panel"),
  );
const search = async (term) => {
  await click("search");
  await p.fill("#query", term);
  await p.press("#query", "Enter");
};
try {
  if (!ranked) {
    await click("layer:metro");
    await has("Metropolitan GDP");
    await click("layer:firms");
    await has("SEC company revenue");
    await click("layers");
    assert.equal(
      await p
        .locator('[data-do="layer:index"],[data-do="layer:public"]')
        .count(),
      0,
    );
    assert.deepEqual(errors, []);
    console.log("Public city and company layers passed");
  } else {
    await click("layer:index");
    await has("1,000 cities");
    await snap("newindex");
    await click("econ:1");
    await has("Los Angeles");
    await click("econ:0");
    await click("all");
    assert.equal(await p.locator("#results button").count(), 1000);
    await p.fill("#query", "Warsaw");
    await p.press("#query", "Enter");
    await has("Economics rank");
    await snap("newdetail");
    await click("near:u61");
    await has("3 companies");
    await click("back");
    await click("metro:PL001MC");
    await has("Metro GDP");
    await click("layer:public");
    await has("1,000 companies");
    await snap("newcompanies");
    await click("by:2");
    await snap("newrank");
    await click("all");
    assert.equal(await p.locator("#results button").count(), 1000);
    await p.fill("#query", "Palo Alto Networks");
    await p.press("#query", "Enter");
    await has("#719");
    await click("prev");
    await has("2025 edition");
    await snap("newfirm");
    await click("back");
    await click("by:0");
    await click("group:Technology");
    await click("group:Software");
    await click("group:Cybersecurity");
    await has("Network security");
    await click("group:Network security");
    await has("Palo Alto Networks");
    await search("New York");
    await has("Economics rank");
    await click("near:u1");
    await has("35 companies");
    await p.setViewportSize({ width: 390, height: 844 });
    await click("layer:index");
    await snap("newmobile");
    await click("index:u1");
    await has("New York");
    await click("layer:public");
    await click("by:2");
    await has("Forbes rank");
    assert.equal(errors.length, 0);
    console.log("Ranked city, company, history and mobile tests passed");
  }
} finally {
  await browser.close();
}
