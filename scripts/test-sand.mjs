import { browser, p, errors, snap } from "./check.mjs";
import { stream, paintSand, routeSeed } from "../src/sand.js";
import assert from "node:assert/strict";
try {
  for (const industry of [false, true])
    for (const compact of [false, true]) {
      let count = 0,
        width = 0;
      for (const billions of [1, 10, 50, 100, 200, 400, 1000, 2500]) {
        const amount = billions * 1e9;
        const make = (v) =>
          stream(
            [
              [0, 0],
              [150, 0],
              [300, 0],
            ],
            v,
            routeSeed("A>B"),
            industry,
            compact,
          );
        const flow = make(amount);
        const draw = (s, t) => {
          const dots = [];
          paintSand(
            { fillRect: (x, y, r) => dots.push([x + r / 2, y + r / 2]) },
            s,
            t,
            "#fff",
            1,
          );
          return dots;
        };
        const grains = draw(flow, 3);
        const spread = Math.max(...grains.map((g) => Math.abs(g[1])));
        assert.ok(grains.length > count && spread > width);
        assert.deepEqual(grains, draw(make(-amount), 3));
        assert.notDeepEqual(grains, draw(flow, 3.1));
        count = grains.length;
        width = spread;
      }
    }
  const flow = stream([[0, 0], [100, 0], null, [300, 0], [400, 0]], 4e11, 0.35);
  assert.equal(flow.length, 200);
  paintSand(
    { fillRect: (x, y, r) => assert(x + r / 2 <= 100 || x + r / 2 >= 300) },
    flow,
    1,
    "#fff",
    1,
  );
  await p.fill("#range", "2004");
  await snap("sand-trade");
  await p.fill("#range", "2007");
  await snap("sand-2007");
  await p.fill("#range", "2025");
  await snap("sand-globe");
  const click = (a) =>
    p
      .locator('[data-do="' + a + '"]:visible')
      .first()
      .click();
  await click("pause");
  const snapshot = (id) => p.locator("#" + id).evaluate((c) => c.toDataURL());
  const paused = async (id) => {
    await p.waitForTimeout(140);
    const first = await snapshot(id);
    await p.waitForTimeout(150);
    assert.ok(first === (await snapshot(id)));
  };
  await paused("sand");
  await click("layer:network");
  await click("io:tier-0");
  await snap("sand-sectors");
  await click("io:particles");
  await paused("threads");
  assert.deepEqual(errors, []);
  console.log(
    "Sand width, grain count, motion, occlusion and pause checks passed.",
  );
} finally {
  await browser.close();
}
