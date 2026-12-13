import { createEpisode } from "./ai.js";
import { makeGlobe } from "../../src/globe.js";
import { stream, paintSand, routeSeed } from "../../src/sand.js";
import { sectors, registry, visible, sum, all } from "../../src/sectors.js";
import { themes, paper, landscape, stamp } from "../../src/painting.js";
const {
  id,
  len,
  C,
  top,
  pair,
  rank,
  cpi,
  imports,
  exports: outgoing,
  U,
  city,
  firm,
  hq,
  sales,
} = MOVIE;
const pl = id === "poland",
  ink = id === "industries",
  money = id === "investments";
const $ = (q) => document.getElementById(q),
  g = $("screen").getContext("2d", { alpha: false });
const white = ink ? "#1f2726" : "#f5f8fe",
  accent = ink ? "#a23222" : "#ffce87",
  muted = ink ? "#494f4b" : "#b4c6d9",
  dark = "#060d17",
  verm = "#ff9787";
const W = 1920,
  H = 1080,
  pi = Math.PI;
const clamp = (x) => Math.min(1, Math.max(0, x)),
  mix = (a, b, u) => a + (b - a) * u;
const curve = (u) => {
  u = clamp(u);
  return u * u * (3 - 2 * u);
};
const ease = (t, a, b) => curve((t - a) / (b - a)),
  rise = (t, a, d = 0.78) => 1 - (1 - clamp((t - a) / d)) ** 4;
const directions = (t, start, end) =>
  ease(t, start, start + 0.38) * (1 - ease(t, end - 0.29, end));
const imgs = {};
function load(key, url) {
  const im = (imgs[key] = new Image());
  im.src = url;
  return im.decode();
}
const paint = (alpha, fn) => {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;
  fn();
  g.restore();
};
function tx(
  s,
  x,
  y,
  size,
  color = white,
  weight = 600,
  align = "left",
  face = "DM",
  spacing = -0.035,
) {
  g.save();
  g.font = weight + " " + size + "px " + face + ",Georgia,serif";
  g.textAlign = align;
  g.fillStyle = color;
  g.letterSpacing = size * spacing + "px";
  g.fillText(s, x, y);
  g.restore();
}
function bg(col) {
  g.fillStyle = col;
  g.fillRect(0, 0, W, H);
}
function shade(x, y, stops) {
  const grad = g.createLinearGradient(x, 0, y, 0);
  for (const [k, v] of stops) grad.addColorStop(k, v);
  bg(grad);
}
function rule(x, y, u, v, col, w = 1) {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(u, v);
  g.stroke();
}
function circle(x, y, r, col, w = 0) {
  g.beginPath();
  g.arc(x, y, r, 0, pi * 2);
  if (w) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.stroke();
  } else {
    g.fillStyle = col;
    g.fill();
  }
}
function logo(t, x, y, size) {
  g.save();
  g.translate(x, y);
  g.rotate(t * 0.115);
  g.drawImage(imgs.mark, -size / 2, -size / 2, size, size);
  g.restore();
}
function brand(t) {
  logo(t, 164, 111, 66);
  tx("Capital Atlas", 212, 124, 39, white, 740, "left", "Manrope", -0.05);
}
function line(s, y, t, a, sz = 91, color = white, x = 146, serif = false) {
  const r = rise(t, a, 0.74);
  g.save();
  g.beginPath();
  g.rect(x - 15, y - sz * 1.16, 1560, sz * 1.43);
  g.clip();
  tx(
    s,
    x,
    y + (1 - r) * sz * 1.24,
    sz,
    color,
    serif ? 500 : 665,
    "left",
    serif ? "Georgia" : "DM",
    -0.05,
  );
  g.restore();
}
function tag(s, x, y) {
  tx(s.toUpperCase(), x, y, 25, accent, 680, "left", "DM", 0.113);
}
function source(s) {
  tx(s, 148, 979, 25, muted, 470, "left", "DM", 0.005);
}
function end(t, title) {
  const progress = ease(t, len - 3.5, len - 2.67);
  paint(progress, () => {
    bg(ink ? "#f7f3e8ff" : "#050c17d9");
    if (ink) g.drawImage($("hills"), 0, 0, W, H);
    const size = 140 + 30 * rise(t, len - 3.28);
    logo(t * 1.6, 960, 373, size);
    tx(
      "Capital Atlas",
      960,
      606 + (1 - progress) * 47,
      126,
      white,
      740,
      "center",
      "Manrope",
      -0.065,
    );
    paint(rise(t, len - 2.9), () =>
      tx(title, 960, 698, 44, accent, 480, "center", "DM", -0.015),
    );
  });
}
const camera = ink ? null : makeGlobe(C, () => {});
function earth(t, lon, lat, zoom, scene, center = 1325) {
  bg(dark);
  const pins = camera(t, lon, lat, zoom, scene, center, false);
  g.drawImage($("earth"), 0, 0, W, H);
  g.drawImage($("sand"), 0, 0, W, H);
  return pins;
}
const loc = (code) => C[code].slice(1, 3);
function globeData(rows) {
  const names = new Set(rows.flatMap((r) => r.slice(0, 2)));
  return {
    nodes: Array.from(names, (key) => ({ key, ll: loc(key), v: 1 })),
    links: rows.map(([a, b, v]) => ({
      a: loc(a),
      b: loc(b),
      v,
      dollars: (v * cpi[2024]) / cpi[2025],
      seed: routeSeed(a + ">" + b),
    })),
  };
}
const globalScene = globeData(top),
  single = globeData([pair]),
  two = globeData([pair]);
two.links = [];
function label(pin, name, t, col = accent, dy = 60) {
  if (!pin) return;
  const { x, y } = pin;
  const pulse = (t * 0.63) % 1;
  paint(1 - pulse, () => circle(x, y, 12 + pulse * 36, col, 3));
  circle(x, y, 6, col);
  circle(x, y, 13, col, 1.8);
  g.save();
  g.shadowColor = "#030812";
  g.shadowBlur = 8;
  tx(name, x, y + dy, 30, "#ffffff", 670, "center");
  g.restore();
}
function investment(t) {
  const intro = ease(t, 2.4, 4.55),
    cut = ease(t, 8.7, 10.6),
    again = ease(t, 13.2, 14.7),
    finish = ease(t, 20.2, 22);
  const bearing =
    mix(mix(58 + 6 * t, 183, intro), 306 + (t - 10) * 5, cut) * (1 - again) +
    again * (177 + (t - 14) * 1.3);
  const cameraZoom =
    1.17 -
    0.16 * intro +
    0.01 * Math.sin(t * 0.66) +
    0.24 * cut -
    0.26 * again -
    0.13 * finish;
  const focus = t >= 4.37 && t < 9.36;
  const showTrade = t >= 14.37 && t < 20.68;
  const pins = earth(
    t,
    bearing,
    38 + 14 * intro - 12 * cut + 11 * again,
    cameraZoom,
    focus ? single : showTrade ? two : globalScene,
    1340 - 330 * finish,
  );
  const a = pins.find((n) => n.key === "CHN"),
    b = pins.find((n) => n.key === "USA");
  if (focus || showTrade) {
    paint(directions(t, focus ? 4.37 : 14.37, focus ? 9.35 : 20.61), () => {
      label(a, "China", t, focus ? verm : accent, 60);
      label(b, "United States", t, accent, 60);
    });
  }
  shade(0, 1020, [
    [0, "#060d17"],
    [0.58, "#060d17fc"],
    [1, "#060d1700"],
  ]);
  paint(1 - ease(t, 20.32, 20.85), () => brand(t));
  paint(1 - ease(t, 4.04, 4.4), () => {
    tag("Foreign direct investment   /   2025", 150, 318);
    line("Where’s the line", 472, t, -0.65, 95);
    line("from China", 583, t, -0.35, 95);
    line("to the US?", 694, t, 0.1, 95, accent);
    source("OECD   /   Largest reported investment routes");
  });
  paint(directions(t, 4.35, 9.43), () => {
    tag("Mainland China   →   United States", 150, 317);
    line("−$" + Math.abs(pair[2]) / 1e6 + " million", 497, t, 4.38, 112, verm);
    line("in net direct investment", 581, t, 4.6, 55);
    paint(rise(t, 5.5), () => {
      tx("In 2025, withdrawals exceeded", 150, 700, 39, muted, 440);
      tx("new investment.", 150, 754, 39, muted, 440);
    });
    source("OECD   /   US-reported net inflows   /   Current USD");
  });
  paint(directions(t, 9.44, 14.35), () => {
    tag("The global view", 150, 307);
    line("Only " + top.length + " routes", 455, t, 9.45, 89);
    line("make the map.", 555, t, 9.6, 89);
    paint(rise(t, 10.25), () => {
      tx("China to the US ranks", 150, 688, 47, muted, 480);
      tx(rank + "th by size.", 150, 767, 72, accent, 650);
    });
    source("OECD   /   2025 routes ranked by absolute net FDI");
  });
  paint(directions(t, 14.35, 20.81), () => {
    tag("US trade in goods   /   2025", 150, 280);
    line("Trade is a", 401, t, 14.35, 85);
    line("different measure.", 494, t, 14.5, 85);
    [
      [imports, "Imports from China"],
      [outgoing, "Exports to China"],
    ].forEach(([v, s], i) => {
      const y = 635 + i * 141,
        u = rise(t, 15.08 + i * 0.6, 1.2);
      paint(u, () => {
        tx(s, 150, y, 38, white, 490);
        tx("$" + (v / 1000).toFixed(1) + "B", 843, y, 48, accent, 635, "right");
      });
      rule(150, y + 39, 843, y + 39, "#304358", 12);
      rule(150, y + 39, 150 + (693 * u * v) / imports, y + 39, accent, 12);
    });
    source("US Census Bureau   /   Merchandise trade   /   Current USD");
  });
  end(t, "Explore the numbers behind each route.");
}
const groups = visible(new Set(sectors.map((s) => s.id)));
const motor = registry.get("i19"),
  metals = registry.get("g3-1");
const purchases = Array.from(
  { length: 15 },
  (_, j) =>
    (sum(motor.leaves, metals.leaves, 2000 + j) * cpi[2024]) /
    cpi[2000 + j] /
    1e9,
);
function brush(n, x, y, r, text, sz = 31) {
  g.drawImage(imgs[n.id], x - r, y - r, 2 * r, 2 * r);
  g.save();
  g.shadowBlur = 6;
  g.shadowColor = "#faf5ec";
  tx(
    text || n.name,
    x,
    y + r * 0.82 + 24,
    sz,
    white,
    600,
    "center",
    "Georgia",
    -0.028,
  );
  g.restore();
}
function thread(a, b, amount, t, key, bend = 0.19, alpha = 1) {
  const pts = [];
  g.beginPath();
  for (let j = 0; j <= 96; j++) {
    const u = j / 96,
      k = bend * 2 * u * (1 - u),
      dx = b[0] - a[0],
      dy = b[1] - a[1];
    const x = a[0] + u * dx - k * dy,
      y = a[1] + u * dy + k * dx + Math.sin(j * 0.14) * 0.9;
    pts.push([x, y]);
    g.lineTo(x, y);
  }
  g.strokeStyle = "#48362588";
  g.lineWidth = 1.15;
  g.stroke();
  const flow = stream(pts, amount * 1e9, routeSeed(key), true, false);
  if (!flow) return;
  // A fourfold close-up of the same stream brings out its individual grains.
  flow.width *= 3.7;
  flow.count = Math.min(7500, Math.floor(flow.count * 2.7));
  paintSand(g, flow, t * 2.6, accent, alpha, true);
  g.globalAlpha = 1;
}
function inkFilm(t) {
  bg("#faf7ed");
  g.fillStyle = g.createPattern(imgs.paper, "repeat");
  g.fillRect(0, 0, W, H);
  g.drawImage($("hills"), 0, 0, W, H);
  paint(1 - ease(t, 18.55, 19.1), () => brand(t));
  const parent = motor.parent,
    center = [1310, 466];
  const open = ease(t, 3.98, 5.25),
    close = ease(t, 7.47, 8.52),
    start = ease(t, 10.94, 12.25);
  const original = [
    parent,
    metals,
    registry.get("g1-2"),
    registry.get("g4-0"),
    registry.get("g3-0"),
    registry.get("g7-2"),
  ];
  const pos = [
    [1310, 466],
    [1588, 234],
    [976, 310],
    [1655, 578],
    [1470, 818],
    [1018, 707],
  ];
  const singles = parent.children;
  const dest = [
    [1140, 487],
    [1470, 415],
    [1346, 637],
  ];
  const current =
      2000 + Math.min(14, Math.floor(clamp((t - 11.82) / 4.91) * 15)),
    value = purchases[current - 2000];
  const buyer = [
    mix(mix(center[0], 1140, open), 935, close),
    mix(466, 487, open) - close * (45 + 95 * start),
  ];
  const seller = [mix(1588, 1600, close), mix(234, 442, close) - 95 * start];
  const flow0 = pos.map(
    (p, i) =>
      (sum(parent.leaves, original[i].leaves, 2014) * cpi[2024]) /
      cpi[2014] /
      1e9,
  );
  if (close < 1) {
    for (let i = 1; i < pos.length; i++) {
      paint(1 - close, () => {
        thread(
          center,
          pos[i],
          t < 4 ? flow0[i] : 0,
          t,
          original[i].id,
          0.2,
          (1 - open) * 0.77,
        );
      });
      if (i !== 1)
        paint(1 - close, () =>
          brush(original[i], ...pos[i], 53, undefined, 27),
        );
    }
    paint(1 - open, () => {
      const s = 1 + Math.sin(t * 2.6) * 0.045;
      circle(...center, 98 * s, "#ab4327a8", 2);
      brush(parent, ...center, 85, "Vehicles", 39);
    });
    for (let i = 1; i < singles.length; i++) {
      const k = singles[i],
        a = dest[i];
      paint(open * (1 - close), () => {
        const x = mix(center[0], a[0], open),
          y = mix(center[1], a[1], open);
        brush(k, x, y, 49, undefined, 27);
      });
    }
  }
  if (open > 0)
    paint(open, () => {
      thread(
        buyer,
        seller,
        mix(purchases.at(-1), value, close),
        t,
        "car-metal",
        -0.24,
        open,
      );
      brush(motor, ...buyer, 62 + close * 15, "Motor vehicles", 31 + close * 5);
    });
  brush(
    metals,
    ...seller,
    57 + close * 20,
    "Metals & minerals",
    30 + close * 6,
  );
  paint(1 - ease(t, 3.7, 4.05), () => {
    tag("Industry map", 149, 327);
    line("What do", 470, t, -0.7, 104, white, 146, true);
    line("carmakers", 581, t, -0.3, 104, white, 146, true);
    line("buy?", 692, t, 0.05, 104, accent, 146, true);
  });
  paint(directions(t, 4, 8), () => {
    tag("Manufacturing", 148, 326);
    line("Open Vehicles.", 469, t, 4, 83, white, 146, true);
    line("Select Motor", 577, t, 4.35, 83, accent, 146, true);
    line("vehicles.", 672, t, 4.48, 83, accent, 146, true);
  });
  paint(directions(t, 8, 11.8), () => {
    tag("Follow the buyer", 148, 320);
    line("The grains move", 458, t, 8, 78, white, 146, true);
    line("toward the", 548, t, 8.2, 78, white, 146, true);
    line("supplier.", 638, t, 8.35, 78, accent, 146, true);
    tx("Estimated purchases across", 150, 739, 37, muted, 470);
    tx("43 economies", 150, 792, 37, muted, 470);
  });
  paint(directions(t, 11.76, 19.04), () => {
    tag("Metals & minerals", 152, 316);
    tx(String(current), 146, 458, 119, white, 500, "left", "Georgia");
    tx("$" + value.toFixed(1) + "B", 143, 601, 119, accent, 655);
    tx("in purchases by carmakers", 151, 667, 38, white, 460);
    const ymax = Math.max(...purchases);
    purchases.forEach((v, j) => {
      const x = 805 + 62 * j,
        y = 850,
        h = (275 * v) / ymax;
      const selected = j === current - 2000;
      g.fillStyle = selected
        ? accent
        : j > current - 2000
          ? "#34483c1e"
          : "#425951ba";
      g.fillRect(x, y - h, 42, h);
      if ([0, 7, 14].includes(j))
        tx(String(2000 + j), x + 21, 896, 28, white, 550, "center");
    });
  });
  paint(1 - ease(t, 18.6, 19), () =>
    source("WIOD   /   43 economies   /   Constant 2024 USD"),
  );
  end(t, "Trace an industry back to its suppliers.");
}
const cityScene = {
  nodes: Object.entries(U).map(([key, u]) => ({
    ll: u.slice(2, 4),
    v: (1001 - u[4]) ** 6,
    key,
  })),
  links: [],
};
function panelView(name, t, begin, end, sy, target, spot, hit) {
  const u = ease(t, begin, end);
  const image = imgs[name],
    left = 1040,
    up = 133,
    w = 700,
    h = 812;
  const factor = 3.98 + 0.11 * u,
    top = mix(sy, target, u);
  g.save();
  g.shadowColor = "#000000a0";
  g.shadowBlur = 54;
  g.beginPath();
  g.roundRect(left, up, w, h, 22);
  g.fillStyle = dark;
  g.fill();
  g.shadowBlur = 0;
  g.clip();
  g.drawImage(
    image,
    left,
    up - top * factor,
    (image.width * factor) / 4,
    (image.height * factor) / 4,
  );
  const shade = g.createLinearGradient(0, up, 0, up + h);
  shade.addColorStop(0, dark);
  shade.addColorStop(0.055, "#060d1700");
  shade.addColorStop(0.937, "#060d1700");
  shade.addColorStop(1, dark);
  g.fillStyle = shade;
  g.fillRect(left, up, w, h);
  if (spot) {
    const progress = rise(t, hit - 1, 0.88);
    const x = left + (spot[0] + (1 - progress) * 31) * factor,
      y = up + (spot[1] - top - (1 - progress) * 28) * factor;
    const p = ease(t, hit - 0.3, hit + 0.18);
    paint(ease(t, hit - 1, hit - 0.7), () => {
      circle(x, y, 11, "#ffca7b");
      circle(x, y, 16, "#080e16", 2.2);
      paint(1 - p, () => circle(x, y, 22 + 47 * p, accent, 3.5));
    });
  }
  g.restore();
  g.beginPath();
  g.roundRect(left, up, w, h, 22);
  g.strokeStyle = "#48596c";
  g.lineWidth = 1.5;
  g.stroke();
}
function cityFilm(t) {
  const endAt = len - 3;
  const zoom = ease(t, 2.4, 4.9),
    out = ease(t, endAt - 1, endAt + 0.94);
  const town = U[city];
  const lat = mix(30, town[2], zoom) - 15 * out,
    lon = mix(pl ? -38 : -69, town[3], ease(t, -0.6, 4.4)) + out * 38;
  let pins = earth(
    t,
    lon,
    lat,
    1.12 + zoom * 1.52 - 1.6 * out,
    cityScene,
    1330 - out * 320,
  );
  shade(0, 1130, [
    [0, "#060d17"],
    [0.53, "#060d17fa"],
    [1, "#060d1700"],
  ]);
  paint(1 - ease(t, 3.4, 4.1), () => {
    if (pl) {
      tag("Indeks miast   /   2026", 148, 324);
      line("Warszawa", 482, t, -0.62, 110);
      line("z bliska", 602, t, -0.24, 110, accent);
      tx("Od miasta do wyników spółki", 150, 697, 44, muted, 460);
    } else {
      tag("Global Cities Index   /   2026", 148, 325);
      line("1,000 cities.", 486, t, -0.56, 111);
      line("Where would", 608, t, -0.25, 101);
      line("you start?", 724, t, 0.04, 101, accent);
    }
    source("Oxford Economics   /   Global Cities Index 2026");
  });
  if (t > 3.1 && t < 4.8)
    paint(directions(t, 3.1, 4.78), () =>
      label(
        pins.find((n) => n.key === city),
        pl ? "Warszawa" : "Seoul",
        t,
      ),
    );
  paint(directions(t, 3.92, pl ? 15.6 : 16.05), () => {
    shade(0, 1920, [
      [0, "#060d17ee"],
      [0.55, "#060d17ca"],
      [1, "#060d174f"],
    ]);
  });
  const detail = pl ? 15.5 : 16;
  paint(directions(t, 3.97, 8.82), () => {
    panelView(
      "city",
      t,
      4,
      8.6,
      47,
      pl ? 56 : 51,
      [pl ? 95 : 108, pl ? 232 : 239],
      8.63,
    );
    tag(pl ? "Polska   /   Warszawa" : "South Korea   /   Seoul", 150, 306);
    line(pl ? "61. miejsce" : "Seoul ranks", 451, t, 4, 91);
    line(pl ? "na świecie" : "38th overall.", 553, t, 4.2, 91, accent);
    paint(rise(t, 5.13), () => {
      tx(
        pl
          ? "Otwórz listę pobliskich siedzib."
          : "Open the nearby headquarters list.",
        150,
        705,
        42,
        muted,
        445,
      );
    });
    source("Oxford Economics   /   Global Cities Index 2026");
  });
  paint(directions(t, 8.76, 12.81), () => {
    panelView(
      "hq",
      t,
      8.8,
      12.4,
      pl ? 193 : 194,
      pl ? 198 : 201,
      [pl ? 116 : 118, pl ? 295 : 302],
      12.64,
    );
    tag(pl ? "Firmy z listy Forbes" : "Forbes companies", 150, 302);
    line(
      pl ? hq + " siedziby" : hq + " headquarters",
      445,
      t,
      8.81,
      pl ? 103 : 82,
    );
    line(
      pl ? "w promieniu 35 km" : "within 35 km",
      550,
      t,
      9.0,
      pl ? 77 : 87,
      accent,
    );
    paint(rise(t, 9.66), () => {
      tx(
        pl ? "Wybierz PKO Bank Polski." : "Select Samsung Electronics.",
        150,
        695,
        44,
        muted,
        465,
      );
      if (!pl) tx("Its headquarters are in Suwon.", 150, 756, 40, muted, 465);
    });
    source(
      pl
        ? "Forbes Global 2000   /   Pierwsze 1 000 firm, 2026"
        : "Forbes Global 2000   /   Top 1,000 companies, 2026",
    );
  });
  paint(directions(t, 12.74, detail + 0.03), () => {
    panelView("company", t, 12.8, detail, pl ? 44 : 49, pl ? 50 : 46);
    tag(pl ? "Ranking Forbes   /   2026" : "Forbes rank   /   2026", 150, 309);
    line(pl ? "PKO Bank Polski" : "Samsung", 460, t, 12.77, pl ? 86 : 100);
    if (!pl) line("Electronics", 561, t, 12.91, 94);
    line("#" + firm[6], pl ? 640 : 722, t, 13.07, 146, accent);
    source("Forbes   /   Global 2000   /   2026");
  });
  paint(directions(t, detail - 0.08, endAt), () => {
    bg("#060d17ed");
    tag(
      pl
        ? "Przychody   /   PKO Bank Polski"
        : "Global sales   /   Samsung Electronics",
      150,
      274,
    );
    const u = ease(t, detail + 0.08, endAt - 0.74),
      n = Math.min(15, Math.floor(u * 16));
    const v = sales[n][1].toFixed(2);
    tx(
      pl ? v.replace(".", ",") + " mld USD" : "$" + v + "B",
      140,
      477,
      pl ? 121 : 144,
      white,
      630,
    );
    tx((pl ? "Edycja " : "Forbes ") + sales[n][0], 149, 563, 50, accent);
    const cap = pl ? 12 : 300;
    const pos = (i) => [161 + i * 104, 897 - (sales[i][1] / cap) * 298];
    sales.forEach(([y, v], i) => {
      const [x, b] = pos(i);
      rule(x, 899, x, b, "#233c51", 3);
      if (i % 5 === 0) tx(String(y), x, 941, 28, muted, 540, "center");
      if (i < n) {
        const [x2, y2] = pos(i + 1);
        rule(x, b, x2, y2, accent, 5);
      }
      circle(x, b, i === n ? 11 : 5, i <= n ? accent : "#435873");
    });
    const [x, b] = pos(n);
    circle(x, b, 21, "#ffd28966", 3);
    tx(
      pl
        ? "Forbes 2011–2026   /   Ceny stałe z 2024 r.   /   CPI za 2026 r. szacunkowy"
        : "Forbes editions 2011–2026   /   Constant 2024 USD   /   Estimated 2026 CPI",
      148,
      1002,
      25,
      muted,
      450,
    );
  });
  paint(1 - ease(t, endAt - 0.36, endAt), () => brand(t));
  end(
    t,
    pl ? "Od miasta do wyników spółki." : "See which companies are nearby.",
  );
}
let episode;
function render(t) {
  g.save();
  g.imageSmoothingQuality = "high";
  if (episode) episode(t);
  else if (ink) inkFilm(t);
  else if (money) investment(t);
  else cityFilm(t);
  g.restore();
}
async function initialize() {
  const ready = [
    load("mark", "assets/atlas.svg"),
    document.fonts.load("600 44px DM"),
    document.fonts.load("740 50px Manrope"),
  ];
  if (ink) {
    landscape($("hills"), "ink");
    ready.push(load("paper", paper().slice(4, -1)));
    for (const n of [...groups, ...motor.parent.children]) {
      const sector = n.depth === 1 ? n.parent : n.parent.parent;
      ready.push(
        load(
          n.id,
          stamp(n.leaves[0], themes.ink[sectors.indexOf(sector)], "ink").slice(
            4,
            -1,
          ),
        ),
      );
    }
  } else if (!money && id !== "ai")
    for (const key of ["city", "hq", "company"])
      ready.push(load(key, "assets/" + key + ".png"));
  await Promise.all(ready);
  if (id === "ai")
    episode = createEpisode({
      g,
      tx,
      bg,
      shade,
      rule,
      circle,
      brand,
      line,
      tag,
      source,
      end,
      paint,
      earth,
      loc,
      label,
      white,
      accent,
      muted,
      dark,
      ease,
      clamp,
      mix,
      rise,
      directions,
      C,
      ai: MOVIE.ai,
    });
  const state = { time: 0 };
  const tl = window.gsap.timeline({ paused: true }).to(
    state,
    {
      time: len,
      ease: "none",
      duration: len,
      onUpdate: () => render(state.time),
    },
    0,
  );
  window.registerFilm(tl);
  window.addEventListener("hf-seek", (e) => render(e.detail.time));
  window.seekAtlas = render;
  render(0);
}
window.__hf = window.__hf || {};
window.__hf.buildReady = initialize();
