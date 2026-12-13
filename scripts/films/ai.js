import { makeIT } from "./it.js";
export function createEpisode(ctx) {
  const {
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
    ai,
  } = ctx;
  const years = Object.entries(ai.global),
    countries = Object.entries(ai.countries2025);
  const world = years.at(-1)[1],
    us = countries[0][1];
  const tau = Math.PI * 2,
    blue = "#84c5ed";
  const chartSource = "Stanford AI Index 2026   /   Quid   /   Current USD";
  const money = (v) => "$" + v.toFixed(2) + "B";
  const pinData = {
    links: [],
    nodes: countries.map(([key, v]) => ({ key, v, ll: loc(key) })),
  };
  let seed = 547;
  const rnd = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const dust = Array.from({ length: 1700 }, () => [
    rnd() * 1920,
    rnd() * 1080,
    rnd(),
    rnd(),
  ]);
  // Sample the Atlas display font into a volume with a shallow depth of field.
  const mask = document.createElement("canvas");
  mask.width = 800;
  mask.height = 560;
  const pen = mask.getContext("2d");
  pen.font = "850 550px Manrope";
  pen.textAlign = "center";
  pen.fillText("AI", 400, 478);
  const pixels = pen.getImageData(0, 0, 800, 560).data,
    grains = [];
  for (let y = 0; y < 560; y += 3)
    for (let x = 0; x < 800; x += 3) {
      if (pixels[(y * 800 + x) * 4 + 3] < 120) continue;
      grains.push([
        x + rnd() * 3 - 400,
        y + rnd() * 3 - 280,
        76 * (rnd() - 0.5),
        rnd(),
        rnd() * tau,
      ]);
    }
  function stars(t) {
    bg(dark);
    for (const [x, y, a, v] of dust) {
      g.fillStyle = v > 0.75 ? "#a0d8ff6a" : "#5b93c039";
      g.fillRect((x + 4 * t * v) % 1920, y, 2 * a, 2 * a);
    }
  }
  function title(t) {
    stars(t);
    const cloud = g.createRadialGradient(1310, 530, 15, 1310, 530, 630);
    cloud.addColorStop(0, "#2c5069");
    cloud.addColorStop(1, "#0a1a2a00");
    bg(cloud);
    const turn = -0.36 + 0.14 * t,
      c = Math.cos(turn),
      s = Math.sin(turn);
    for (const [x, y, z, v, ph] of grains) {
      let u =
        (1 - rise(t, 0.04 + v * 0.53, 1.34)) * 0.72 +
        ease(t, 3.18 + v * 0.31, 4.2);
      let a = ph + t * 0.8,
        r = 260 + 110 * v + z * 2;
      const depth = z * c - s * x;
      const scale = 1260 / (1230 - depth);
      const px =
        1330 +
        scale * mix(x * c + z * s, Math.sin(a) * r, u) +
        Math.sin(a * 4) * 1.6;
      const py =
        533 + scale * mix(y, Math.cos(a) * r, u) + Math.sin(ph * 3 + t * 4) * 2;
      const sz = (1 + v * 2) * scale;
      g.fillStyle =
        v < 0.18
          ? "#f8f5e4"
          : v < 0.55
            ? "#ffcb74"
            : v < 0.77
              ? "#ffe3a5bd"
              : "#d69d4c77";
      g.fillRect(px, py, sz, sz);
    }
    for (let i = 0; i < 1100; i++) {
      let ang = i * 3.43 + t * (0.22 + (i % 5) * 0.024);
      const r = 424 + 13 * Math.cos(i * 13.7) + 18 * Math.sin(t + i * 0.02);
      g.fillStyle = i % 4 ? "#6cadd950" : "#ffce87b0";
      g.fillRect(
        1325 + r * Math.cos(ang),
        538 + r * Math.sin(ang),
        (i % 3) + 1,
        2,
      );
    }
    tag("Information technology", 193, 331);
    line("From punch cards", 481, t, -0.85, 87, white, 187);
    line("to AI", 636, t, 0.08, 144, accent, 187);
    line("How computing became an industry", 756, t, 0.35, 44, muted, 192);
    tx("1890   —   2026", 195, 881, 36, muted, 510);
  }
  function language(t) {
    stars(t);
    const q = ease(t, 15.65, 16.56);
    const y = 540 - 131 * q;
    tag("Example", 993, 251);
    const words = ["The", "box", "fell.", "It", "broke."];
    const xx = [1037, 1178, 1303, 1415, 1565];
    for (let j = 0; j < words.length; j++) {
      const on = j === 1 || j === 3;
      tx(words[j], xx[j], y, 57, on ? accent : white, 620, "center");
      rule(
        xx[j] - [45, 44, 40, 18, 74][j],
        y + 22,
        xx[j] + [45, 44, 40, 18, 74][j],
        y + 22,
        on ? accent : "#314c65",
        3,
      );
    }
    paint(1 - q, () => {
      for (let j of [0, 2, 4, 1]) {
        let x = xx[3],
          right = xx[j],
          h = j === 1 ? 258 : 125;
        const u = rise(t, 12.18 + 0.08 * j, 1.2);
        const xy = (s) => [mix(x, right, s), y - 75 - h * 4 * s * (1 - s)];
        g.beginPath();
        for (let i = 0; i <= 100; i++) g.lineTo(...xy((i / 100) * u));
        g.lineWidth = j === 1 ? 3.5 : 1.9;
        g.strokeStyle = j === 1 ? "#ffcb79aa" : "#6aa8ca66";
        g.stroke();
        for (let i = 0; i < (j === 1 ? 110 : 22); i++) {
          const [a, b] = xy(((i * 0.618 + t * 0.44) % 1) * u);
          g.fillStyle = j === 1 ? accent : blue;
          g.fillRect(a + Math.sin(i) * 4, b + Math.cos(i * 6) * 4, 3.2, 3.2);
        }
      }
      line("“It” refers to the box.", 721, t, 12.84, 50, muted, 990);
    });
    paint(q, () => {
      line("What broke?", 535, t, 16.08, 53, blue, 990);
      line("The box.", 638, t, 16.82, 61, accent, 990);
      line("What happened first?", 764, t, 17.53, 53, blue, 990);
      line("It fell.", 865, t, 18.41, 61, accent, 990);
    });
  }
  function chart(t) {
    stars(t);
    tag("Global private investment in AI", 193, 277);
    const k = Math.min(8, Math.floor(clamp((t - 20.63) / 5.38) * 9));
    const [year, v] = years[k];
    tx(year, 183, 479, 143, white, 640);
    tx(money(v), 185, 632, 119, accent, 670);
    paint(rise(t, 25.79), () => {
      tx("More than double", 192, 754, 51, white, 540);
      tx("the year before.", 192, 818, 51, white, 540);
    });
    const baseline = 817;
    for (const m of [0, 100, 200, 300]) {
      let y = baseline - m * 1.52;
      rule(895, y, 1745, y, "#2b4357", 2);
      tx(m ? "$" + m + "B" : "0", 872, y + 9, 26, muted, 520, "right");
    }
    for (let i = 0; i < years.length; i++) {
      const x = 916 + i * 93,
        w = 59;
      const [year, v] = years[i],
        u = rise(t, 20.56 + (i * 5.38) / 9, 0.65),
        h = v * 1.52 * u;
      tx(year, x + w / 2, 876, 28, i === k ? accent : muted, 550, "center");
      if (!u) continue;
      const col = g.createLinearGradient(x, baseline, x, baseline - h);
      col.addColorStop(0, i === k ? "#a35a1b" : "#1c435f");
      col.addColorStop(1, i === k ? "#ffcc7b" : "#70b5d8");
      g.fillStyle = col;
      g.fillRect(x, baseline - h, w, h);
      g.fillStyle = i === k ? "#ffefbf" : "#ceedff";
      for (let j = 0; j < Math.ceil(h * 0.99); j++) {
        const cy = ((j * 0.75487766 + t * 0.23) % 1) * h;
        g.fillRect(x + ((j * 0.618033) % 1) * (w - 2), baseline - cy, 1.8, 1.8);
      }
    }
    for (const i of [4, 7]) {
      const x = 945.5 + i * 93,
        v = years[i][1];
      paint(rise(t, 21.04 + (i * 5.38) / 9, 0.4), () =>
        tx(money(v), x, baseline - v * 1.52 - 19, 28, white, 610, "center"),
      );
    }
    source(chartSource);
  }
  function countriesShot(t) {
    const u = ease(t, 32.1, 36.73);
    const scene = {
      ...pinData,
      focus: t < 33.4 ? "USA" : t > 35.55 ? "CHN" : null,
    };
    const pins = earth(
      t,
      -112 + 10 * ease(t, 27.7, 32) + 202 * u + 6 * ease(t, 36, 41),
      36 - 6 * u,
      1.08 + 0.31 * ease(t, 28, 32) - 0.29 * u,
      scene,
      1355,
    );
    shade(575, 944, [
      [0, dark],
      [1, "#060d1700"],
    ]);
    paint(directions(t, 28, 34), () => {
      tag("Private AI investment   /   2025", 193, 304);
      line("United States", 462, t, 28, 91, white, 188);
      line(money(us), 638, t, 28.22, 127, accent, 183);
      const p = rise(t, 28.8, 1.32);
      rule(195, 719, 800, 719, "#294258", 16);
      rule(195, 719, 195 + (605 * p * us) / world, 719, accent, 16);
      paint(p, () =>
        tx(
          Math.round((100 * us) / world) + "% of the global total",
          192,
          815,
          54,
          white,
          550,
        ),
      );
      const pin = pins.find((x) => x.key === "USA");
      if (pin) label(pin, "United States", t, accent, 69);
    });
    paint(directions(t, 33.96, 41), () => {
      tag("Private AI investment   /   2025", 193, 243);
      line("The next six countries", 349, t, 34, 65, white, 190);
      countries.slice(1, 7).forEach(([key, v], i) => {
        const y = 440 + 85 * i,
          p = rise(t, 34.2 + i * 0.18, 0.95);
        paint(p, () => {
          tx(String(i + 2).padStart(2, "0"), 193, y, 32, muted, 510);
          tx(C[key][0], 265, y, 39, white, 580);
          tx(money(v), 821, y, 41, accent, 620, "right");
          rule(265, y + 23, 821, y + 23, "#243b4e", 6);
          rule(
            265,
            y + 23,
            265 + 556 * (v / countries[1][1]) * p,
            y + 23,
            accent,
            6,
          );
        });
      });
      for (const [key, name, off] of [
        ["CHN", "China", -49],
        ["IND", "India", 63],
      ]) {
        const pin = pins.find((x) => x.key === key);
        paint(ease(t, 35.6, 36.5), () => label(pin, name, t, accent, off));
      }
    });
    paint(1 - ease(t, 40.5, 41), () => source(chartSource));
  }
  function current(t) {
    const { venture, IT, AI } = ai.update2026;
    if (t < 107) {
      const p = ease(t, 101, 107);
      const pins = earth(
        t,
        105 + p * 8,
        33 + p * 2,
        1.14 + 0.59 * p,
        {
          focus: "CHN",
          nodes: [{ key: "CHN", v: 1, ll: loc("CHN") }],
          links: [],
        },
        1370,
      );
      shade(650, 1050, [
        [0, dark],
        [1, "#060d1700"],
      ]);
      label(pins[0], "China", t, accent, -53);
      tag("October 2026   /   China", 192, 303);
      line("DeepSeek", 455, t, 101, 103, white, 187);
      line(
        "$" + venture.octoberDeepSeek + "B",
        631,
        t,
        101.2,
        139,
        accent,
        184,
      );
      line("One funding round for", 746, t, 101.4, 49, muted, 192);
      line("a Chinese AI company.", 809, t, 101.48, 49, muted, 192);
      source("Crunchbase   /   October 2026 funding report   /   USD");
    } else if (t < 113) {
      stars(t);
      tag("November 2026   /   Worldwide", 192, 297);
      line("AI startups raised", 448, t, 107, 81, white, 189);
      line("$" + venture.novemberAI + "B", 636, t, 107.2, 158, accent, 182);
      line("in venture funding", 753, t, 107.55, 55, white, 192);
      line("in one month.", 821, t, 107.65, 55, white, 192);
      const p = ease(t, 107.1, 109.06);
      const radius = 297;
      for (let j = 0; j < 240; j++) {
        const a = tau * (j / 240 - 0.25),
          on = j < (240 * p * venture.novemberAIshare) / 100;
        const c = on ? accent : "#304965",
          width = j % 10 === 0 ? 39 : 28;
        const radial = (r) => [1346 + Math.cos(a) * r, 520 + Math.sin(a) * r];
        rule(...radial(radius - width), ...radial(radius), c, 4.7);
        if (on) {
          const [x, y] = radial(radius + 8 + 14 * ((j * 0.618 + t * 0.7) % 1));
          circle(x, y, 1.6, "#ffcf83ad");
        }
      }
      paint(rise(t, 107.66, 1.15), () => {
        tx(
          venture.novemberAIshare + "%",
          1346,
          530,
          126,
          accent,
          670,
          "center",
        );
        tx("of global venture", 1346, 602, 38, white, 480, "center");
        tx("funding", 1346, 648, 38, white, 480, "center");
      });
      source(
        "Crunchbase   /   November 2026 funding report   /   Rounded figures in USD",
      );
    } else {
      stars(t);
      const isAI = t >= 121,
        base = isAI ? 121 : 113,
        { total, segments } = isAI ? AI : IT;
      const rows = Object.entries(segments).slice(0, 6);
      const c = isAI ? accent : blue;
      tag("2026   /   Full-year forecast", 192, 283);
      line(
        isAI ? "Global AI spending" : "Global IT spending",
        417,
        t,
        base,
        73,
        white,
        187,
      );
      line(
        "$" + (total / 1000).toFixed(3) + "T",
        588,
        t,
        base + 0.14,
        131,
        c,
        185,
      );
      const copy = isAI
        ? [
            "AI and IT spending overlap.",
            "Adding them would count",
            "some purchases twice.",
          ]
        : [
            "This measures purchases",
            "of technology products",
            "and services worldwide.",
          ];
      copy.forEach((s, j) =>
        line(s, 705 + j * 58, t, base + 0.32 + j * 0.08, 45, muted, 192),
      );
      tag(isAI ? "Six largest AI markets" : "IT spending by market", 968, 246);
      rows.forEach(([n, v], i) => {
        const y = 332 + 99 * i,
          p = rise(t, base + 0.57 + i * 0.47, 1.05);
        paint(p, () => {
          tx(n, 968, y, 36, white, 560);
          tx(
            "$" + v.toLocaleString("en-US") + "B",
            1720,
            y,
            39,
            c,
            630,
            "right",
          );
          rule(968, y + 31, 1720, y + 31, "#26435b", 8);
          const right = 968 + 752 * (v / rows[0][1]) * p;
          rule(968, y + 31, right, y + 31, c, 8);
          circle(right, y + 31, 6, c);
        });
      });
      source(
        "Gartner   /   " +
          (isAI ? "November" : "October") +
          " 2026 forecast   /   Worldwide spending in USD",
      );
    }
  }
  const it = makeIT(ctx, stars, language);
  return function episode(t) {
    bg(dark);
    if (t < 4) title(t);
    else if (t < 12) it.overview(t);
    else if (t < 48) it.history(t);
    else if (t < 56) it.methods(t);
    else if (t < 64) it.payment(t);
    else if (t < 70) it.scope(t);
    else if (t < 80) chart(20 + (t - 70) * 0.8);
    else if (t < 88) it.industries(t);
    else if (t < 101) countriesShot(t - 60);
    else current(t);
    for (let a of [
      4, 12, 16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 70, 80, 88, 101, 107, 113,
      121,
    ])
      paint(1 - ease(Math.abs(a - t), 0, 0.22), () => bg(dark));
    paint(1 - ease(t, 130.5, 131), () => {
      brand(t);
      tx(
        "EP00    /    IT + AI",
        1718,
        126,
        31,
        accent,
        630,
        "right",
        "DM",
        0.045,
      );
    });
    end(t, "Follow the money behind technology.");
  };
}
