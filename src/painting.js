// Fixed seeds keep paper grain and paint marks stable while the data moves.
function noise(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const tau = 2 * Math.PI;
const canvas = (w, h = w) =>
  Object.assign(document.createElement("canvas"), { width: w, height: h });
function dot(g, x, y, r) {
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fill();
}
export const themes = {
  ink: [
    "#405e48",
    "#7e4c30",
    "#934432",
    "#54483a",
    "#354962",
    "#2b585b",
    "#344f56",
    "#292522",
    "#52653e",
  ],
  silk: [
    "#617339",
    "#9b5728",
    "#ac3923",
    "#93434c",
    "#3b6382",
    "#236864",
    "#456059",
    "#604233",
    "#845d32",
  ],
  print: [
    "#ed2560",
    "#2145b8",
    "#ef2760",
    "#7e2572",
    "#244abd",
    "#ec215a",
    "#26379a",
    "#702571",
    "#214bc3",
  ],
  night: null,
};
export function paper() {
  const c = canvas(320),
    g = c.getContext("2d"),
    rand = noise(52);
  const img = g.createImageData(320, 320);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = rand() * 255;
    img.data.set([n, n, n, 11], i);
  }
  g.putImageData(img, 0, 0);
  for (let j = 0; j < 3100; j++) {
    const x = rand() * 320,
      y = rand() * 320;
    g.strokeStyle = rand() < 0.55 ? "#fff9e943" : "#71593711";
    g.lineWidth = 0.2 + rand() * 0.65;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + 2,
      y + 2 * rand(),
      x + rand() * 12 - 2,
      y + rand() * 7 - 3,
    );
    g.stroke();
  }
  return "url(" + c.toDataURL() + ")";
}
const stamps = new Map();
export function stamp(id, colour, style) {
  const key = style + id;
  if (stamps.has(key)) return stamps.get(key);
  const c = canvas(160),
    g = c.getContext("2d"),
    r = noise(27182 + id * 3263);
  g.translate(80, 80);
  g.rotate(r() * tau);
  // Ink collects at the bristle edges. Several translucent passes diffuse at the rim.
  function blot(x, y, rad, alpha, fill, wobble) {
    g.fillStyle = fill;
    g.globalAlpha = alpha;
    g.beginPath();
    let d = 0;
    for (let i = 0; i <= 120; i++) {
      d = 0.7 * d + (r() - 0.5) * wobble;
      const a = (tau * i) / 120,
        q = rad + d + Math.sin(a * 3 + id) * wobble * 0.5;
      g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a));
    }
    g.closePath();
    g.fill();
  }
  if (style === "ink") {
    for (let i = 0; i < 19; i++) blot(0, 0, 46 + r() * 14, 0.042, colour, 8);
    const wash = g.createLinearGradient(-40, 30, 30, -15);
    wash.addColorStop(0, colour + "48");
    wash.addColorStop(0.55, colour);
    wash.addColorStop(1, "#151919");
    for (let i = 0; i < 6; i++) blot(3, 0, 39 + r() * 12, 0.28, wash, 5);
    for (let i = 0; i < 115; i++) {
      const radius = 32 + r() * 27;
      g.beginPath();
      g.arc(-2, 1, radius, -1.7 + r() * 0.65, 0.3 + r() * 1.7);
      g.strokeStyle = r() < 0.82 ? "#151718" : "#fffcf2";
      g.globalAlpha = 0.05 + r() * 0.3;
      g.lineWidth = r() * 2.2;
      g.stroke();
    }
    for (let i = 0; i < 40; i++) {
      let a = tau * r(),
        s = 51 + 24 * r();
      g.globalAlpha = r() * 0.65;
      g.fillStyle = colour;
      dot(g, s * Math.cos(a), s * Math.sin(a), 0.3 + 2.6 * r() ** 4);
    }
  } else if (style === "silk") {
    const wash = g.createRadialGradient(0, 0, 2, 0, 0, 54);
    wash.addColorStop(0, colour);
    wash.addColorStop(0.78, colour + "be");
    wash.addColorStop(1, "#ffeecc");
    blot(0, 0, 52, 1, wash, 0.55);
    g.strokeStyle = colour;
    g.lineWidth = 2;
    g.stroke();
    for (let i = 0; i < 16; i++) {
      g.rotate(tau / 16);
      g.strokeStyle = "#ffedb9ad";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(0, 10);
      g.bezierCurveTo(-13, 26, -3, 44, 0, 48);
      g.bezierCurveTo(3, 44, 13, 26, 0, 10);
      g.stroke();
    }
    g.fillStyle = "#ffdc96";
    dot(g, 0, 0, 8);
  } else {
    blot(-7, 0, 49, 0.92, colour, 1.3);
    g.globalCompositeOperation = "multiply";
    blot(
      11,
      2,
      43,
      0.76,
      colour === "#ed2560" || colour === "#ec215a" ? "#164fe9" : "#ff3575",
      1,
    );
    g.globalCompositeOperation = "destination-out";
    for (let j = 0; j < 1800; j++) {
      g.globalAlpha = r() * 0.9;
      dot(g, r() * 120 - 60, r() * 120 - 60, r() * 1.6);
    }
  }
  const url = "url(" + c.toDataURL() + ")";
  stamps.set(key, url);
  return url;
}
export function landscape(c, style) {
  const w = c.clientWidth,
    h = c.clientHeight,
    d = Math.min(devicePixelRatio, 2);
  if (style === "night" || style === "print" || !w || !h) {
    c.width = 1;
    return;
  }
  c.width = w * d;
  c.height = h * d;
  const g = c.getContext("2d"),
    r = noise(901);
  g.scale(d, d);
  const silk = style === "silk",
    ink = silk ? "#334326" : "#293d3d";
  function twig(x, y, len, arc, width) {
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x, y);
    g.lineWidth = width;
    g.quadraticCurveTo(x + len * 0.5, y + arc * 0.4 - 1, x + len, y + arc);
    g.stroke();
  }
  function pine(x, y, size) {
    g.strokeStyle = ink;
    g.fillStyle = ink;
    const p = size * (r() - 0.5) * 0.24;
    twig(x, y, p, -size, 0.45 + size / 32);
    for (let j = 1; j <= 6; j++) {
      const a = j % 2 ? 1 : -1,
        k = (0.09 + 0.13 * r() + j * 0.012) * size * a;
      const b = x + p * (1 - j / 10),
        t = y - size * (1 - j / 10);
      twig(b, t, k, -size * 0.09, 0.36 + size / 54);
      for (let f = 0; f < 18; f++)
        dot(
          g,
          b + k + (r() - 0.5) * size * 0.36,
          t - size * (0.08 + r() * 0.1),
          size * (0.018 + r() * 0.04),
        );
    }
  }
  // Fractal ridgelines layered with pale vertical washes, fading into mist.
  for (let layer = 0; layer < 5; layer++) {
    let ridge = new Float32Array(Math.ceil(w) + 1);
    for (let scale = w * 0.17; scale > 1; scale *= 0.53) {
      let a = r() - 0.5,
        b = r() - 0.5;
      for (let i = 0; i < ridge.length; i++) {
        if (i > 0 && i % Math.ceil(scale) === 0) {
          a = b;
          b = r() - 0.5;
        }
        const t = (i % Math.ceil(scale)) / Math.ceil(scale);
        ridge[i] +=
          (a * (1 - t) + b * t) * Math.pow(scale / w, 0.71) * h * 0.38;
      }
    }
    let y0 = h;
    for (let i = 0; i < ridge.length; i++) {
      const t = i / w,
        side = Math.pow(Math.abs(t * 2 - 1), 2.6);
      const ridgePeak = (center, width) =>
        Math.exp(-((t - center) ** 2) / width ** 2);
      const hh =
        (0.07 +
          0.22 * side +
          0.14 * ridgePeak(0.06 + layer * 0.013, 0.048) +
          0.12 * ridgePeak(0.89 + layer * 0.028, 0.063) +
          0.05 * ridgePeak(0.2, 0.055)) *
        h;
      const y =
        h - hh * (1.15 - 0.185 * layer) + ridge[i] * (0.23 + side * 0.9);
      ridge[i] = y;
      y0 = Math.min(y, y0);
    }
    const grad = g.createLinearGradient(0, y0, 0, h);
    grad.addColorStop(0, ink);
    grad.addColorStop(0.52, ink + "8f");
    grad.addColorStop(0.93, ink + "18");
    grad.addColorStop(1, ink + "02");
    g.fillStyle = grad;
    g.globalAlpha = 0.13 + 0.067 * layer;
    g.beginPath();
    g.moveTo(0, h);
    ridge.forEach((v, i) => g.lineTo(i, v));
    g.lineTo(w, h);
    g.fill();
    for (let i = 1; i < ridge.length; i++) {
      if (layer >= 2 && r() < 0.13 && (i < w * 0.18 || i > w * 0.82)) {
        g.globalAlpha = 0.18 + 0.042 * layer;
        pine(i, ridge[i] + 3, 3 + r() ** 3 * 16);
      }
      g.globalAlpha = 0.03 + r() * 0.09;
      g.strokeStyle = ink;
      const len = r() ** 3 * (h - ridge[i]) * 0.7;
      twig(
        i,
        ridge[i] + r() * 4,
        (i > w / 2 ? -1 : 1) * len * 0.47,
        len,
        0.2 + r(),
      );
    }
  }
  if (w > 650 && h > 410 && !c.parentNode.querySelector("#graph.dense")) {
    g.save();
    g.translate(w * 0.104, h * 0.164);
    const radius = Math.min(32, h * 0.046);
    const sun = g.createLinearGradient(0, -radius, 0, radius);
    sun.addColorStop(0, "#c6442a");
    sun.addColorStop(1, "#db6c3e22");
    g.globalAlpha = 0.78;
    g.fillStyle = sun;
    dot(g, 0, 0, radius);
    g.strokeStyle = "#231f17";
    for (const [x, y, z] of [
      [-19, 25, 7],
      [10, 14, 9],
      [39, 17, 5],
      [57, 8, 6],
      [76, 3, 4],
    ]) {
      g.globalAlpha = 0.66;
      twig(x, y, z, -z * 0.62, 1);
      twig(x, y, -z * 0.85, -z * 0.3, 1);
    }
    g.restore();
  }
  if (silk && !c.parentNode.querySelector("#graph.dense")) {
    g.globalAlpha = 0.75;
    function branch(x, y, dx, dy, n) {
      g.strokeStyle = "#442e21";
      twig(x, y, dx, dy, n * 0.83);
      x += dx;
      y += dy;
      if (n < 4) {
        g.fillStyle = r() < 0.6 ? "#bc4d39" : "#fff6dc";
        for (let i = 0; i < 5; i++)
          dot(
            g,
            x + Math.cos((i * tau) / 5) * 4,
            y + Math.sin((i * tau) / 5) * 4,
            3.8,
          );
        g.fillStyle = "#d5a027";
        dot(g, x, y, 2);
      }
      if (n > 0) {
        branch(x, y, dx * 0.9, dy * 0.5 + 16 * r() - 5, n - 1);
        if (r() < 0.8) branch(x, y, dx * 0.45, (r() - 0.45) * 43, n - 1);
      }
    }
    branch(w, 69, -32, 7, 7);
  }
}
