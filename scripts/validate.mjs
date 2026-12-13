import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
const read = (n) => JSON.parse(readFileSync("src/" + n + ".json"));
const { C, F, M, data } = read("data");
const { cpi, eur, gbp } = read("prices");
for (const [mode, series] of Object.entries(data)) {
  for (const [year, rows] of Object.entries(series)) {
    const seen = new Set();
    assert(cpi[year] > 0);
    if (mode === "metro") assert(eur[year] > 0);
    if (mode === "trade") assert(gbp[year] > 0);
    for (const [a, b, v] of rows) {
      assert((mode === "metro" ? M : mode === "firms" ? F : C)[a]);
      assert(!b || C[b]);
      assert(Number.isFinite(v));
      assert(!seen.has(a + "-" + b), [mode, year, a, b].join(" "));
      seen.add(a + "-" + b);
    }
  }
}
for (let y = 1800; y <= 2026; y++)
  assert(
    data[y < 1827 ? "pc" : y < 2005 ? "trade" : y <= 2025 ? "fdi" : "firms"][y]
      .length,
  );
assert.equal(
  data.fdi[2025].find(([a, b]) => a === "JPN" && b === "USA")[2],
  43784000000,
);
assert(data.fdi[2025].some((r) => r[2] < 0));
assert.equal(Object.keys(F).length, 41);
assert.equal(Object.keys(M).length, 241);
console.log("Verified source keys, rates, signs and coverage");
import { checkSize } from "./size.mjs";
if (existsSync("src/rankings.json")) {
  const { U, P, annual } = read("rankings");
  assert.equal(Object.keys(U).length, 1000);
  assert.equal(Object.keys(P).length, 1000);
  for (const field of [4, 5])
    assert.deepEqual(
      Object.values(U)
        .map((u) => u[field])
        .sort((a, b) => a - b),
      Array.from({ length: 1000 }, (_, i) => i + 1),
    );
  for (const [, country, lat, lon, , , metro] of Object.values(U)) {
    assert(C[country] && Math.abs(lat) <= 90 && Math.abs(lon) <= 180);
    if (metro) assert.equal(M[metro][1], country);
  }
  for (const [, country, city, lat, lon, path, rank, , near] of Object.values(
    P,
  )) {
    assert(
      C[country] &&
        city &&
        Math.abs(lat) <= 90 &&
        Math.abs(lon) <= 180 &&
        path.length >= 2 &&
        rank > 0 &&
        rank <= 1000,
    );
    if (near) assert.equal(U[near][1], country);
  }
  for (let year = 2011; year <= 2026; year++) {
    const seen = new Set();
    for (const [id, c, v] of annual[year]) {
      assert(!seen.has(id) && P[id][1] === c && Number.isFinite(v));
      seen.add(id);
    }
    assert(year === 2026 ? seen.size === 1000 : seen.size > 0);
  }
  assert.equal(Object.values(annual).flat().length, 14308);
}
checkSize();

import {
  all,
  dates,
  registry,
  sectors,
  visible,
  sum,
  economies,
} from "../src/sectors.js";
assert.equal(new Set(economies).size, 43);
assert.deepEqual(
  dates,
  Array.from({ length: 15 }, (_, i) => 2000 + i),
);
assert.deepEqual(
  [...all].sort((a, b) => a - b),
  Array.from({ length: 56 }, (_, i) => i),
);
const groups = sectors.flatMap((n) => n.children);
const leaves = groups.flatMap((n) => n.children);
assert.deepEqual([sectors.length, groups.length, leaves.length], [9, 24, 56]);
assert.equal(new Set(leaves.map((n) => n.code)).size, 56);
const mixed = visible(new Set([...sectors.map((n) => n.id), "g4-1", "g7-0"]));
assert.equal(mixed.length, 28);
for (const y of dates) {
  const grand = sum(all, all, y);
  for (const tier of [sectors, groups, leaves, mixed]) {
    let combined = 0;
    for (const a of tier)
      for (const b of tier) {
        let v = sum(a.leaves, b.leaves, y);
        assert(Number.isSafeInteger(v) && v >= 0);
        combined += v;
        if (a.children.length) {
          assert.equal(
            a.children.reduce((t, c) => t + sum(c.leaves, b.leaves, y), 0),
            v,
          );
          assert.equal(
            a.children.reduce((t, c) => t + sum(b.leaves, c.leaves, y), 0),
            sum(b.leaves, a.leaves, y),
          );
        }
      }
    assert.equal(combined, grand);
  }
}
assert.equal(registry.get("i19").code, "C29");
assert.equal(Math.round(sum(all, all, 2014) / 1e6), 70628258);
assert.equal(Math.round(sum(all, all, 2000) / 1e6), 26632677);
console.log(
  "WIOD buyer and supplier totals reconcile across every year and level.",
);
const fdi = read("fdi");
for (const d of ["in", "out"]) {
  assert.equal(Object.keys(fdi[d]).length, 21);
  for (let y = 2005; y <= 2025; y++) {
    const { world, values } = fdi[d][y];
    assert(world > 0 && values.length >= 100 && values[99][1] > 0);
    assert.equal(new Set(values.map((r) => r[0])).size, values.length);
    values.forEach(([code, v, line], i) => {
      assert(C[code] && Number.isFinite(v) && line > 4);
      if (i) assert(values[i - 1][1] >= v);
    });
  }
}
assert.deepEqual(
  fdi.in[2007].values.slice(0, 10).map((r) => r[0]),
  ["USA", "GBR", "CAN", "NLD", "BEL", "CHN", "DEU", "ESP", "FRA", "HKG"],
);
assert.equal(fdi.in[2007].values[0][1], 215952000000);
assert.equal(
  data.fdi[2007].some((r) => r[1] === "USA"),
  false,
);
console.log("UNCTAD rankings are independent of bilateral OECD coverage.");
