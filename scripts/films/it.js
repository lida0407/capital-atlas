// Explanatory schematics. None of these connections are bilateral money flows.
export function makeIT(
  {
    g,
    tx,
    bg,
    rule,
    circle,
    line,
    tag,
    source,
    paint,
    earth,
    label,
    shade,
    white,
    accent,
    muted,
    dark,
    ease,
    clamp,
    mix,
    rise,
    directions,
    ai,
  },
  stars,
  language,
) {
  const blue = "#88c8ec",
    slate = "#395a73",
    deep = "#0e2234",
    tau = Math.PI * 2;
  function box(x, y, w, h, r = 8, stroke = blue, fill = deep, width = 2) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.lineWidth = width;
      g.strokeStyle = stroke;
      g.stroke();
    }
  }
  function glow(x, y, r, c = accent) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, c + "51");
    grad.addColorStop(1, c + "00");
    circle(x, y, r, grad);
  }
  function flow(t, x, y, X, Y, bend = 0, col = accent, count = 66) {
    const a = (x + X) / 2,
      b = (y + Y) / 2 + bend;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(a, b, X, Y);
    g.lineWidth = 2;
    g.strokeStyle = col + "72";
    g.stroke();
    g.fillStyle = col;
    for (let j = 0; j < count; j++) {
      const u = (j * 0.618033 + t * 0.37) % 1,
        k = 1 - u;
      const px = x * k * k + 2 * u * k * a + X * u * u,
        py = y * k * k + 2 * u * k * b + Y * u * u;
      let d = 1.6 + (j % 3);
      g.fillRect(px + Math.sin(j * 13.8) * 5, py + Math.cos(j * 2.7) * 5, d, d);
    }
  }
  function dot(x, y, t, col = accent, size = 10) {
    const k = t % 1;
    glow(x, y, size * 6, col);
    circle(x, y, size, col);
    circle(x, y, size * 0.46, white);
    circle(x, y, size + 6, col, 1.5);
    paint(1 - k, () => circle(x, y, size + 6 + k * 34, col, 2));
  }
  const para = (
    rows,
    y,
    t,
    a,
    sz = 48,
    x = 192,
    col = white,
    step = sz * 1.22,
  ) =>
    rows.forEach((s, i) => line(s, y + i * step, t, a + 0.095 * i, sz, col, x));
  const mid = (s, x, y, sz, col = white, wt = 600) =>
    tx(s, x, y, sz, col, wt, "center");
  function overview(t) {
    stars(t);
    tag("Information technology", 192, 278);
    para(["What does", "IT cover?"], 416, t, 4, 99);
    para(
      [
        "The tools and services",
        "we use to store, process",
        "and share information.",
      ],
      682,
      t,
      4.35,
      47,
      193,
      muted,
    );
    const topics = [
      ["Hardware", "Chips and computers"],
      ["Software", "Apps and databases"],
      ["Networks", "Routers and fiber"],
      ["Cloud services", "Storage and computing"],
      ["Cybersecurity", "Access and protection"],
    ];
    const cx = 945,
      cy = 533;
    topics.forEach(([name, detail], i) => {
      const x = 1215 + 76 * Math.sin((i * Math.PI) / 4),
        y = 252 + i * 144,
        p = rise(t, 4.47 + i * 0.59, 1.05);
      paint(p, () => {
        flow(t, cx, cy, x, y, (i - 2) * 38, i % 2 ? blue : accent, 94);
        dot(x, y, t * 0.58 + i * 0.2, i % 2 ? blue : accent);
        tx(name, x + 48 + 30 * (1 - p), y + 3, 45, white, 650);
        tx(detail, x + 48 + 30 * (1 - p), y + 49, 32, muted, 470);
      });
    });
    glow(cx, cy, 160);
    circle(cx, cy, 75, dark);
    circle(cx, cy, 72, accent, 2.4);
    for (let i = 0; i < 100; i++) {
      let a = t * 0.3 + (i * tau) / 100;
      circle(
        cx + 85 * Math.cos(a),
        cy + 85 * Math.sin(a),
        1.6,
        i % 5 ? blue : accent,
      );
    }
    mid("IT", cx, cy + 22, 66, accent, 730);
    source("NIST   /   Information technology     ·     Selected examples");
  }
  const events = [
    [
      "1890",
      "Data processing",
      ["Hollerith’s machines", "use punched cards to", "tally the US census."],
      "US Census Bureau",
    ],
    [
      "1956",
      "AI research",
      ["Dartmouth hosts a", "summer workshop on", "artificial intelligence."],
      "Dartmouth College",
    ],
    [
      "1964",
      "Mainframes",
      [
        "IBM’s System/360 lets",
        "businesses run the same",
        "software on different",
        "computer models.",
      ],
      "IBM   /   System/360",
    ],
    [
      "1981",
      "Personal computing",
      ["The IBM PC gives", "software developers", "a common platform."],
      "IBM   /   The IBM PC",
    ],
    [
      "1993",
      "The web",
      ["CERN makes its web", "software free for", "anyone to use."],
      "CERN   /   The World Wide Web",
    ],
    [
      "2006",
      "Cloud computing",
      ["Amazon EC2 lets", "businesses rent servers", "by the hour."],
      "AWS   /   Amazon EC2",
    ],
    [
      "2012",
      "Computer vision",
      ["Toronto’s AlexNet", "wins the ImageNet", "vision challenge."],
      "University of Toronto",
    ],
    [
      "2017",
      "Language models",
      ["The Transformer", "uses attention to", "connect words."],
      "Vaswani et al.   /   Attention Is All You Need",
    ],
    [
      "2022",
      "Generative AI",
      ["OpenAI launches", "ChatGPT. People can", "ask follow-up questions."],
      "OpenAI   /   Introducing ChatGPT",
    ],
  ];
  function card(s) {
    const x = 1000,
      y = 350,
      w = 660,
      h = 322;
    g.save();
    g.translate(0, 20 * (1 - rise(s, 0)));
    for (let i = 3; i > 0; i--)
      box(x + 8 * i, y + i * 13, w, h, 7, slate, "#18334b");
    box(x, y, w, h, 8, accent, "#ebd3a9");
    const k = (s * 0.32) % 1;
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 24; i++) {
        const hole = (i * 17 + j * 27 + i * j * 17 + 2) % 13 < 2;
        circle(
          x + 32 + i * 26,
          y + 43 + j * 22,
          hole ? 6.8 : 2.1,
          hole ? dark : "#a18c6c",
        );
      }
    for (const yy of [y + 20, y + h - 18])
      rule(x + 15, yy, x + w - 15, yy, "#947954", 1.5);
    const rx = x + 12 + (w - 24) * k;
    glow(rx, y + h / 2, 120, "#ffffff");
    rule(rx, y - 32, rx, y + h + 33, "#fffefa", 5);
    for (const yy of [y - 34, y + h + 33]) circle(rx, yy, 7, accent);
    mid("Punched holes encode data", 1330, 813, 38, muted);
    g.restore();
  }
  function rack(x, y, w, h, s, on) {
    box(x, y, w, h, 11, on ? accent : blue, "#152c40", 2.4);
    box(x + 12, y + 16, w - 24, 42, 3, slate, dark);
    for (let i = 0; i < 12; i++)
      circle(
        x + 23 + (i * (w - 48)) / 11,
        y + 37,
        3.8,
        Math.cos(s * 4 + i * 21) > 0 ? accent : slate,
      );
    for (let i = 0; i < 6; i++)
      rule(x + 22, y + 85 + i * 9, x + w - 22, y + 85 + i * 9, "#689aba", 2);
    box(x + 13, y + 154, w - 26, h - 172, 4, slate, "#0b1c2a");
    rule(x + w / 2, y + 154, x + w / 2, y + h - 18, slate, 2);
    for (let a of [-1, 1])
      rule(x + w / 2 + a * 10, y + 178, x + w / 2 + a * 10, y + 217, muted, 3);
  }
  function systems(s) {
    mid("One program", 1330, 276, 44, accent);
    [1067, 1330, 1593].forEach((x, i) => {
      const h = 248 + i * 65;
      paint(rise(s, i * 0.17), () => {
        flow(s, 1330, 313, x, 795 - h, 0, accent);
        rack(x - 82 - i * 9, 795 - h, 164 + 18 * i, h, s + i, true);
      });
    });
    dot(1330, 313, s * 0.6);
    mid("Three mainframe models", 1330, 866, 34, muted);
  }
  function computer(s) {
    g.save();
    g.translate(1330, 521);
    let z = 0.93 + 0.025 * s;
    g.scale(z, z);
    const shell = "#c6c2ad",
      edge = "#8a948e";
    box(-218, -278, 436, 326, 16, white, shell);
    box(-188, -250, 376, 258, 23, edge, "#333e42", 5);
    box(-165, -231, 330, 218, 23, null, "#09272a");
    for (let y = -217; y < -21; y += 6) rule(-150, y, 150, y, "#96edce18", 2);
    for (let j = 0; j < 7; j++) {
      let w =
        [184, 110, 221, 167, 197, 122, 218][j] * clamp((s - 0.27 * j) * 3);
      if (w > 0)
        rule(-131, -192 + j * 23, -131 + w, -192 + j * 23, "#a8e7c1", 5);
    }
    circle(185, 25, 6, dark);
    box(-138, 49, 276, 22, 3, edge, edge);
    box(-311, 69, 622, 115, 7, white, shell);
    for (let j = 0; j < 39; j++)
      rule(-287 + j * 8, 85, -287 + j * 8, 164, "#576065", 3);
    for (let j = 0; j < 2; j++) {
      box(60, 82 + 47 * j, 227, 39, 2, null, "#424d55");
      rule(89, 101 + 47 * j, 270, 101 + 47 * j, dark, 7);
    }
    box(-294, 211, 588, 92, 5, edge, shell);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 22; i++)
        box(-282 + 25.8 * i, 219 + j * 20, 22, 16, 2, null, "#8e928b");
    box(-115, 278, 192, 17, 2, edge, "#ede6cf");
    g.restore();
  }
  function pages(s) {
    const points = [
      [1099, 364],
      [1562, 414],
      [1283, 745],
    ];
    for (let i = 0; i < 3; i++)
      flow(
        s,
        ...points[i],
        ...points[(i + 1) % 3],
        i === 0 ? -97 : 26,
        accent,
        110,
      );
    points.forEach(([x, y], j) => {
      paint(rise(s, 0.12 * j), () => {
        box(x - 132, y - 95, 264, 188, 12, blue, deep);
        rule(x - 132, y - 49, x + 132, y - 49, blue, 1.6);
        for (let i = 0; i < 3; i++)
          circle(x - 108 + i * 17, y - 72, 4.4, i ? slate : accent);
        for (let i = 0; i < 4; i++)
          rule(
            x - 99,
            y - 21 + i * 26,
            x + [34, 90, 54, 10][i],
            y - 21 + i * 26,
            i === 2 ? accent : "#6497bb",
            6,
          );
      });
    });
  }
  function cloud(s) {
    for (let i = 0; i < 4; i++) {
      let a = rise(s, i * 0.28, 0.86),
        x = 1050 + 48 * (1 - a),
        y = 279 + i * 114;
      paint(a, () => {
        box(x, y, 528, 91, 9, blue, "#11283b");
        for (let j = 0; j < 27; j++)
          rule(x + 28 + j * 10, y + 23, x + 28 + j * 10, y + 69, slate, 4);
        for (let j = 0; j < 6; j++)
          circle(
            x + 349 + j * 28,
            y + 45,
            7,
            Math.sin(j * 4 + s * 4 + i) < 0 ? accent : blue,
          );
      });
    }
    let p = (s * 0.47) % 1;
    rule(1050, 791, 1578, 791, slate, 4);
    rule(1050, 791, 1050 + 528 * p, 791, accent, 4);
    dot(1050 + 528 * p, 791, s, accent, 7);
    mid("An hour of computing", 1314, 857, 38, muted);
  }
  function history(t) {
    const k = Math.min(8, Math.floor((t - 12) / 4)),
      a = 12 + k * 4,
      s = t - a;
    const [year, name, copy, credit] = events[k];
    if (k === 1 || k === 6) {
      const isCA = k === 6,
        lat = isCA ? 43.662 : 43.704,
        lon = isCA ? -79.395 : -72.289;
      const pins = earth(
        t,
        lon - 16 + 18 * ease(s, -0.6, 4.8),
        38 + 7 * ease(s, -1, 4.5),
        1.27 + 0.89 * ease(s, -1, 4.6),
        { nodes: [{ ll: [lat, lon], key: "place", v: 1 }], links: [] },
        1370,
      );
      shade(650, 1080, [
        [0, dark],
        [1, "#060d1700"],
      ]);
      label(pins[0], isCA ? "Toronto, Canada" : "Hanover, USA", t, accent, 68);
    } else if (k >= 7) language(t - 28);
    else {
      stars(t);
      glow(1320, 534, 528, "#204564");
      [card, null, systems, computer, pages, cloud][k](s);
    }
    paint(directions(t, a, a + 4), () => {
      tag(name, 193, 277);
      line(year, 439, t, a, 154, accent, 183);
      para(copy, 543, t, a + 0.13, k === 2 ? 54 : 57, 190);
      source(credit);
    });
    for (let i = 0; i < 9; i++) {
      const x = 192 + 82 * i;
      rule(x, 832, x + 73, 832, slate, 4);
      rule(x, 832, x + 73 * clamp((t - 12 - i * 4) / 4), 832, accent, 4);
      tx(events[i][0], x, 882, 25, i === k ? accent : muted, 550);
    }
  }
  function methods(t) {
    stars(t);
    tag("Artificial intelligence", 192, 283);
    para(["How does", "AI work?"], 422, t, 48, 98);
    para(
      [
        "AI systems can predict,",
        "make recommendations",
        "or generate content.",
      ],
      681,
      t,
      48.26,
      47,
      192,
      muted,
    );
    const rows = [
      ["Machine learning", "Learn from examples"],
      ["Deep learning", "Use multilayer neural networks"],
      ["Generative AI", "Create text, images or audio"],
    ];
    rows.forEach(([n, d], i) => {
      const y = 291 + i * 231,
        p = rise(t, 48.45 + i * 1.84, 1);
      paint(p, () => {
        if (i) flow(t, 1032, y - 226, 1032, y, 0, blue, 44);
        dot(1032, y, t * 0.5 + i * 0.2, accent, 12);
        tx(n, 1090, y + 6, 53, white, 650);
        tx(d, 1090, y + 66, 36, muted, 480);
      });
    });
    paint(rise(t, 52.4), () =>
      tx("One path to a text generator", 1090, 887, 31, accent, 550),
    );
    source("IBM   /   Artificial intelligence");
  }
  function payment(t) {
    stars(t);
    const active = ease(t, 59.82, 60.21);
    tag("One card payment", 192, 275);
    paint(1 - ease(t, 59.5, 59.82), () => {
      para(["IT sends", "the details."], 435, t, 56, 89);
      para(
        ["A checkout terminal sends", "payment details through", "a network."],
        693,
        t,
        56.28,
        46,
        192,
        muted,
      );
    });
    paint(active, () => {
      para(["AI checks", "for risk."], 435, t, 59.6, 90);
      para(
        [
          "A model flags unusual",
          "patterns. The bank decides",
          "whether to approve.",
        ],
        693,
        t,
        59.88,
        45,
        192,
        muted,
      );
    });
    const nodes = [
      [1115, 319, "Checkout"],
      [1540, 319, "Network"],
      [1540, 692, "Risk model"],
      [1115, 692, "Bank"],
    ];
    for (let i = 0; i < 3; i++) {
      const p = rise(t, 56.76 + i * 1.52, 1.16);
      const [x, y] = nodes[i],
        [X, Y] = nodes[i + 1];
      paint(p, () =>
        flow(
          t,
          x,
          i === 1 ? y + 159 : y,
          X,
          Y,
          i === 1 ? 0 : -86,
          i ? accent : blue,
          110,
        ),
      );
    }
    nodes.forEach(([x, y, name], i) => {
      const c = i === 2 ? accent : blue;
      paint(i < 2 ? 1 : 0.2 + 0.8 * rise(t, 58.4 + i * 0.67), () => {
        circle(x, y, 74, dark);
        circle(x, y, 74, c, 2);
        if (!i) {
          box(x - 43, y - 26, 86, 52, 5, c);
          rule(x - 42, y - 10, x + 42, y - 10, c, 7);
          rule(x - 27, y + 10, x - 5, y + 10, c, 3);
        }
        if (i === 1 || i === 2) {
          const pts =
            i === 1
              ? [
                  [-34, 11],
                  [5, -34],
                  [38, 16],
                  [-2, 35],
                ]
              : [
                  [-37, -22],
                  [-37, 22],
                  [0, -36],
                  [0, 0],
                  [0, 36],
                  [37, 0],
                ];
          pts.forEach(([dx, dy], a) =>
            pts.forEach(([ex, ey], b) => {
              if ((i === 1 && b > a) || (i === 2 && ex - dx === 37))
                rule(x + dx, y + dy, x + ex, y + ey, c, 1.6);
            }),
          );
          pts.forEach(([dx, dy], j) =>
            circle(x + dx, y + dy, 5 + 1.6 * Math.cos(t * 4 + j), c),
          );
        }
        if (i === 3) {
          rule(x - 37, y + 34, x + 37, y + 34, c, 5);
          rule(x - 37, y - 15, x + 37, y - 15, c, 4);
          rule(x - 37, y - 15, x, y - 37, c, 4);
          rule(x, y - 37, x + 37, y - 15, c, 4);
          for (let k = -1; k <= 1; k++)
            rule(x + 25 * k, y - 7, x + 25 * k, y + 25, c, 5);
        }
        mid(name, x, y + 134, 40, c);
      });
    });
    source("Illustrative payment flow   /   Visa risk models");
  }
  function scope(t) {
    stars(t);
    tag("Reading the numbers", 193, 284);
    para(["What counts as", "AI investment?"], 440, t, 64, 84);
    para(
      [
        "Private funding for AI and",
        "machine learning companies",
        "across industries.",
      ],
      707,
      t,
      64.28,
      45,
      193,
      muted,
    );
    const rows = [
      ["Included", "Venture capital and private equity"],
      ["Threshold", "Over $1.5M raised since 2013"],
      ["Excluded", "Acquisitions and public offerings"],
    ];
    rows.forEach(([n, d], i) =>
      paint(rise(t, 64.54 + 0.96 * i), () => {
        const y = 320 + i * 208;
        tag(n, 992, y);
        tx(d, 992, y + 73, 43, white, 570);
        rule(992, y + 126, 1705, y + 126, slate, 2);
      }),
    );
    source("Stanford AI Index 2026   /   Quid   /   Private financing");
  }
  function industries(t) {
    stars(t);
    const [[name, v], ...rows] = Object.entries(ai.areas2025);
    tag("Private AI investment   /   2025", 193, 274);
    para(["The largest category"], 378, t, 80, 61);
    line("$" + v.toFixed(2) + "B", 546, t, 80.14, 120, accent, 183);
    para(
      [
        "AI infrastructure, models,",
        "research and governance",
        "form one group.",
      ],
      675,
      t,
      80.43,
      46,
      193,
      muted,
    );
    tag("Other selected areas", 962, 245);
    rows.forEach(([n, v], i) => {
      const y = 331 + 99 * i,
        p = rise(t, 80.78 + i * 0.43, 1.1);
      paint(p, () => {
        tx(n, 962, y, 34, white, 540);
        tx("$" + v.toFixed(2) + "B", 1720, y, 36, accent, 620, "right");
        rule(962, y + 33, 1720, y + 33, slate, 6);
        rule(962, y + 33, 962 + ((758 * v) / rows[0][1]) * p, y + 33, blue, 7);
      });
    });
    source(
      "Stanford AI Index 2026   /   Quid   /   Selected focus areas   /   Current USD",
    );
  }
  return { overview, history, methods, payment, scope, industries };
}
