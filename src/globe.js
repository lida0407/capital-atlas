import { stream, paintSand } from "./sand.js";
import {
  geoEquirectangular,
  geoOrthographic,
  geoGraticule10,
  geoPath,
  geoContains,
} from "d3-geo";
import { feature, mesh } from "topojson-client";
import places from "./places.json";
import world from "world-atlas/countries-110m.json";
const land = feature(world, world.objects.land),
  countries = feature(world, world.objects.countries).features;
const borders = mesh(world, world.objects.countries, (a, b) => a !== b);
const PI = Math.PI,
  D = PI / 180,
  clamp = (n, a, b) => Math.max(a, Math.min(n, b));
function rng(seed = 623) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function unit(lat, lon) {
  return [
    Math.cos(lat * D) * Math.sin(lon * D),
    Math.sin(lat * D),
    Math.cos(lat * D) * Math.cos(lon * D),
  ];
}
// A fixed cloud of land samples rotates in world space with the coastlines.
function samples() {
  const c = document.createElement("canvas"),
    g = c.getContext("2d"),
    rand = rng();
  c.width = 1440;
  c.height = 720;
  g.beginPath();
  geoPath(
    geoEquirectangular()
      .scale(720 / PI)
      .translate([720, 360]),
    g,
  )(land);
  g.fill();
  const mask = g.getImageData(0, 0, 1440, 720).data,
    p = [];
  for (let a = -88; a < 86; a += 0.56) {
    let step = 0.56 / Math.cos(a * D);
    for (let b = -180 + rand() * step; b < 180; b += step) {
      if (
        mask[
          (Math.floor(360 - a * 4) * 1440 + Math.floor(720 + b * 4)) * 4 + 3
        ] > 100
      )
        p.push([...unit(a, b), rand()]);
    }
  }
  return p;
}
const dots = samples(),
  grid = geoGraticule10();
export function makeGlobe(C, select) {
  const base = document.querySelector("#earth"),
    top = document.querySelector("#sand"),
    tip = document.querySelector("#tooltip");
  const g = base.getContext("2d"),
    s = top.getContext("2d");
  const projection = geoOrthographic().precision(0.35),
    path = geoPath(projection, g);
  const ids = Object.fromEntries(
    Object.keys(C)
      .filter((k) => C[k][4])
      .map((k) => [Number(C[k][4]), k]),
  );
  const resolve = (f) =>
    ({ France: "FRA", Norway: "NOR", Kosovo: "XKX" })[f.properties.name] ||
    ids[Number(f.id)];
  let w,
    h,
    r,
    cx,
    cy,
    scale = 1,
    lon = -32,
    lat = 43,
    dirty = true,
    scene = { nodes: [], links: [] },
    pins = [],
    arcs = [],
    texts = [],
    target = null,
    drag = null,
    labels = true,
    t = 0,
    last = 0,
    hot = null;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let playing = !reduced,
    previousTap = null;
  function resize() {
    w = base.clientWidth;
    h = base.clientHeight;
    const d = Math.min(devicePixelRatio, 2);
    for (let c of [base, top]) {
      c.width = w * d;
      c.height = h * d;
      c.getContext("2d").setTransform(d, 0, 0, d, 0, 0);
    }
    cx = w < 761 ? w * 0.49 : w * 0.5 + Math.min(w * 0.135, 158);
    cy = h * 0.51;
    dirty = true;
  }
  new ResizeObserver(resize).observe(base);
  resize();
  function disc(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * PI);
    ctx.fill();
  }
  function draw() {
    dirty = false;
    r =
      Math.min(
        w < 761 ? w * 0.445 : (w - 345) * 0.442,
        h * (w < 761 ? 0.433 : 0.43),
      ) * scale;
    projection.rotate([-lon, -lat]).scale(r).translate([cx, cy]);
    const sn = Math.sin(lon * D),
      cs = Math.cos(lon * D),
      sa = Math.sin(lat * D),
      ca = Math.cos(lat * D);
    function project([x, y, z]) {
      const u = cs * z + sn * x;
      return [
        cx + r * (cs * x - sn * z),
        cy - r * (ca * y - sa * u),
        ca * u + sa * y,
      ];
    }
    g.clearRect(0, 0, w, h);
    const rand = rng();
    for (let i = 0; i < (w * h) / 530; i++) {
      const x = rand() * w,
        y = rand() * h,
        a = rand();
      g.fillStyle = "rgba(185,215,244," + a * a * 0.5 + ")";
      g.fillRect(x, y, a * 1.35, a * 1.35);
    }
    function gradient(stops, rad = 1) {
      let grad = g.createRadialGradient(cx, cy, 0, cx, cy, r * rad);
      for (let [n, color] of stops) grad.addColorStop(n, color);
      disc(g, cx, cy, r * rad, grad);
    }
    gradient(
      [
        [0, "#1c405b"],
        [0.69, "#173e62"],
        [0.74, "#153f6280"],
        [0.84, "#12324c35"],
        [1, "#0e294000"],
      ],
      1.42,
    );
    gradient([
      [0, "#0b1f32"],
      [0.73, "#0a1a2c"],
      [0.91, "#0f233a"],
      [1, "#204267"],
    ]);
    function vector(shape, fill, line, width) {
      g.beginPath();
      path(shape);
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (line) {
        g.strokeStyle = line;
        g.lineWidth = width;
        g.stroke();
      }
    }
    vector(grid, null, "#6088a532", 0.65);
    vector(land, "#19364d", "#6994af99", 0.7);
    const focus = countries.find(
      (f) => resolve(f) === scene.focus && scene.focus,
    );
    if (focus) vector(focus, "#4d4438", "#ffcd83", 1.25);
    const step = Math.min(2.4, r / 265);
    for (const d of dots) {
      const [x, y, z] = project(d);
      if (z < 0 || x < 0 || y < 0 || x > w || y > h) continue;
      g.globalAlpha = (0.16 + 0.62 * d[3]) * (0.55 + z * 0.45);
      g.fillStyle = "#82b1cc";
      const l = step * (0.62 + d[3] * 0.71);
      g.fillRect(x, y, l, l);
    }
    g.globalAlpha = 1;
    vector(borders, null, "#7294a682", 0.75);
    gradient([
      [0, "#04102200"],
      [0.81, "#06112418"],
      [0.96, "#2d6c9e22"],
      [0.995, "#74c0ee52"],
      [1, "#a5e2ff99"],
    ]);
    g.beginPath();
    g.arc(cx, cy, r, 0, 2 * PI);
    g.strokeStyle = "#7cb5df86";
    g.lineWidth = 1;
    g.stroke();
    pins = [];
    arcs = [];
    texts = [];

    for (const link of scene.links) {
      let { a, b, v } = link,
        u = unit(...a),
        q = unit(...b);
      const angle = Math.acos(
        clamp(u[0] * q[0] + u[1] * q[1] + u[2] * q[2], -0.999999, 0.999999),
      );
      const pts = [],
        color = v < 0 ? "#fc8d83" : "#ffc36c";
      const normal = [
        u[1] * q[2] - u[2] * q[1],
        u[2] * q[0] - u[0] * q[2],
        u[0] * q[1] - u[1] * q[0],
      ];
      const rand = rng(Math.floor(link.seed * 4294967296));
      const lift = Math.min(
          0.095 + rand() * 0.047,
          angle * (0.08 + rand() * 0.115),
        ),
        bend = 0.045 + rand() * 0.125;
      g.beginPath();
      let prev = false,
        visible = false;
      for (let j = 0; j <= 96; j++) {
        const f = j / 96,
          z = Math.sin(PI * f),
          k = (1 + lift * z) / Math.sin(angle);
        let [x, y, depth] = project(
          u.map(
            (n, i) =>
              k * (n * Math.sin(angle * (1 - f)) + q[i] * Math.sin(angle * f)) +
              z * bend * normal[i],
          ),
        );
        if (depth < 0 && (x - cx) ** 2 + (y - cy) ** 2 < r * r) {
          prev = false;
          pts.push(null);
          continue;
        }
        if (prev) g.lineTo(x, y);
        else g.moveTo(x, y);
        prev = visible = true;
        pts.push([x, y]);
      }
      if (!visible) continue;
      const flow = stream(pts, link.dollars, link.seed, false, w < 761);
      if (!flow) continue;
      const { strength, width } = flow;
      g.strokeStyle = color;
      g.lineWidth = 0.42 + strength * 2;
      g.globalAlpha = 0.16 + strength * 0.26;
      g.stroke();
      g.lineWidth = width;
      g.globalAlpha = 0.045 + strength * 0.065;
      g.stroke();
      g.globalAlpha = 1;
      arcs.push({ ...link, pts, flow, color });
    }
    const dense = scene.nodes.length > 45 && !scene.links.length;
    let peak = Math.max(1, ...scene.nodes.map((n) => Math.abs(n.v)));
    for (let node of scene.nodes) {
      const [x, y, depth] = project(unit(...node.ll));
      if (depth < 0.02 || x < 0 || x > w || y < 0 || y > h) continue;
      let size = Math.pow(Math.abs(node.v) / peak, 0.34);
      let radius = dense
        ? (1.1 + size ** 2 * 2.45) * Math.min(1.7, scale ** 0.4)
        : scene.links.length
          ? 1.8 + size * 3.1
          : 2.7 + size * 8;
      const color = node.v < 0 ? "#ff8b79" : "#ffce83",
        halo = radius * (dense ? 3.5 : 5.5);
      let grad = g.createRadialGradient(x, y, 0, x, y, halo);
      grad.addColorStop(0, color + (dense ? "60" : "93"));
      grad.addColorStop(1, color + "00");
      disc(g, x, y, halo, grad);
      pins.push({ ...node, x, y, radius, color, dense });
    }
    if (labels) {
      g.font = "600 12px DM";
      for (let p of pins) {
        if (texts.length >= (w < 761 ? 5 : 10)) break;
        let name = p.name,
          width = g.measureText(name).width + 14;
        let x = p.x - width * 0.5,
          y = p.y - p.radius - 30;
        if (p.y > cy + 50) y = p.y + p.radius + 10;
        if (
          x < (w < 761 ? 0 : 306) ||
          x + width > w - 16 ||
          y < 5 ||
          y > h - 38 ||
          texts.some(
            (b) =>
              x < b.x + b.width + 14 &&
              x + width > b.x - 14 &&
              y < b.y + 32 &&
              y + 32 > b.y,
          )
        )
          continue;
        texts.push({ x, y, width, name, p });
      }
      if (scale > 2.7 && scene.local) {
        const used = texts.map((b) => [b.x + b.width / 2, b.y + 11]);
        g.font = "500 11px DM";
        g.textAlign = "center";
        for (let [name, a, b] of places) {
          const [x, y, z] = project(unit(a, b));
          if (
            z < 0 ||
            x < (w < 761 ? 25 : 340) ||
            x > w - 60 ||
            y < 30 ||
            y > h - 44
          )
            continue;
          if (
            pins.some((p) => Math.hypot(p.x - x, p.y - y) < 44) ||
            used.some(([u, v]) => Math.abs(u - x) < 104 && Math.abs(v - y) < 54)
          )
            continue;
          used.push([x, y]);
          disc(g, x, y, 1.65, "#8ba4b9");
          g.strokeStyle = "#112437b0";
          g.lineWidth = 3;
          g.strokeText(name, x, y + 15);
          g.fillStyle = "#b4c6d6";
          g.fillText(name, x, y + 15);
          if (used.length > 28) break;
        }
        g.textAlign = "start";
      }
    }
  }
  function paint() {
    s.clearRect(0, 0, w, h);
    s.globalCompositeOperation = "lighter";
    for (let l of arcs) {
      paintSand(
        s,
        l.flow,
        t,
        l.color,
        hot === l
          ? 1
          : 0.66 + 0.12 * l.flow.strength - 0.42 * l.flow.strength ** 3,
        hot === l,
      );
    }
    s.globalCompositeOperation = "source-over";
    s.globalAlpha = 1;
    for (let p of pins) {
      if (!p.dense) {
        disc(s, p.x, p.y, p.radius + 3, p.color + "25");
        s.strokeStyle = p.color + "ab";
        s.lineWidth = 0.85;
        s.stroke();
      }
      disc(s, p.x, p.y, p.radius, p.color);
      disc(s, p.x, p.y, p.radius * 0.58, "#fff6d8");
    }
    s.font = "600 12px DM";
    s.textBaseline = "middle";
    for (let { x, y, width, name } of texts) {
      s.beginPath();
      s.roundRect(x, y, width, 22, 5);
      s.fillStyle = "#06101ede";
      s.fill();
      s.fillStyle = "#f0f3f8";
      s.fillText(name, x + 7, y + 11);
    }
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (
      document.body.classList.contains("network") ||
      !w ||
      !h ||
      (!dirty && (!playing || !arcs.length) && !target) ||
      (!dirty && now - last < 23)
    )
      return;
    const dt = Math.min(0.08, (now - last) / 1000);
    last = now;
    if (playing) t += dt;
    if (target) {
      const k = reduced ? 1 : 1 - Math.exp(-dt * 9);
      lon += (target[0] - lon) * k;
      lat += (target[1] - lat) * k;
      scale += (target[2] - scale) * k;
      if (
        Math.abs(lon - target[0]) +
          Math.abs(lat - target[1]) +
          Math.abs(scale - target[2]) <
        0.025
      )
        target = null;
      dirty = true;
    }
    if (dirty) draw();
    paint();
  }
  requestAnimationFrame(loop);
  function fly([a, b] = [43, -32], z = 1) {
    target = [lon + ((((b - lon + 540) % 360) + 360) % 360) - 180, a, z];
    tip.hidden = true;
  }
  function zoom(factor) {
    target = [lon, lat, clamp((target?.[2] || scale) * factor, 0.62, 32)];
  }
  function hit(x, y, click) {
    let label = texts.find(
      (b) => x > b.x && x < b.x + b.width && y > b.y && y < b.y + 22,
    );
    if (label) return label.p;
    let nearest,
      dist = 13;
    for (let p of pins) {
      let d = Math.hypot(p.x - x, p.y - y);
      if (d < dist) {
        dist = d;
        nearest = p;
      }
    }
    if (nearest) return nearest;
    if (!click)
      for (let l of arcs)
        for (let p of l.pts)
          if (
            p &&
            (x - p[0]) ** 2 + (y - p[1]) ** 2 < (3 + l.flow.width * 0.42) ** 2
          )
            return l;
    if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) return;
    let ll = projection.invert([x, y]),
      country = countries.find((f) => geoContains(f, ll));
    if (country && resolve(country)) {
      let key = resolve(country);
      return { key, name: C[key][0] };
    }
  }
  top.onwheel = (e) => {
    e.preventDefault();
    zoom(Math.exp(-clamp(e.deltaY, -150, 150) * 0.002));
    tip.hidden = true;
  };
  top.onpointerdown = (e) => {
    top.setPointerCapture(e.pointerId);
    target = null;
    drag = [e.offsetX, e.offsetY, lon, lat];
    tip.hidden = true;
  };
  top.onpointermove = (e) => {
    let x = e.offsetX,
      y = e.offsetY;
    if (drag) {
      let dx = x - drag[0],
        dy = y - drag[1];
      if (Math.hypot(dx, dy) > 4) {
        drag[4] = true;
        lon = drag[2] - (dx * 64) / r;
        lat = clamp(drag[3] + (dy * 64) / r, -85, 85);
        dirty = true;
      }
      return;
    }
    hot = hit(x, y, false);
    top.style.cursor = hot?.key ? "pointer" : "grab";
    tip.hidden = !hot;
    if (hot) {
      tip.textContent = hot.title || hot.name;
      tip.style.left = clamp(x + 14, 4, w - tip.offsetWidth - 6) + "px";
      tip.style.top = Math.max(0, y - 46) + "px";
    }
  };
  top.onpointerleave = () => (tip.hidden = true);
  top.onpointercancel = () => (drag = null);
  top.onpointerup = (e) => {
    if (drag && !drag[4]) {
      const x = e.offsetX,
        y = e.offsetY;
      const repeated =
        previousTap &&
        Date.now() - previousTap.t < 450 &&
        Math.hypot(x - previousTap.x, y - previousTap.y) < 10;
      const p = repeated ? previousTap.p : hit(x, y, true);
      previousTap = repeated ? null : { x, y, t: Date.now(), p };
      if (p?.key) select(p.key);
    }
    drag = null;
  };
  return {
    fly,
    zoom,
    set(d) {
      scene = d;
      dirty = true;
      tip.hidden = true;
    },
    get playing() {
      return playing;
    },
    pause() {
      playing = !playing;
      dirty = true;
    },
    toggleLabels() {
      labels = !labels;
      dirty = true;
      return labels;
    },
  };
}
