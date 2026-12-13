// Fixed 2024 USD scales keep like-for-like routes comparable across years and selections.
// Industry purchases aggregate 43 economies and span a higher range than bilateral routes.
export function sandScale(dollars, industry = false, compact = false) {
  const x = (Math.abs(dollars) / (industry ? 2e12 : 90e9)) ** 0.81;
  const strength = x / (1 + x);
  const width =
    ((industry ? 0.55 : 1) + strength * (industry ? 15 : 24)) *
    (compact ? 0.7 : 1);
  const density =
    (industry ? 0.012 : 0.028) +
    width * ((industry ? 0.009 : 0.017) + strength * (industry ? 0.29 : 0.33));
  return { strength, width, density };
}
export function routeSeed(id) {
  let seed = 2166136261;
  for (const c of id) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
  return (seed >>> 0) / 4294967296;
}

// A persistent sequence lets an increase add sand without reshuffling the stream.
const samples = [];
let state = 935;
const random = () =>
  (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
for (let i = 0; i < 8192; i++) {
  const lateral = (random() + random() + random() - 1.5) * 0.51;
  samples.push({
    phase: (i * 0.61803398875 + random() * 0.025) % 1,
    lateral,
    speed: 1 - 0.26 * Math.abs(lateral) + 0.14 * (random() - 0.5),
    size: 0.65 + 0.78 * random(),
  });
}

// Sample in screen distance so long arcs and short hops have equal density per pixel.
// Null points are behind the globe. Never bridge two disjoint visible sections.
export function stream(
  points,
  dollars,
  seed,
  industry = false,
  compact = false,
) {
  const scale = sandScale(dollars, industry, compact);
  const segments = [],
    lookup = [];
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1],
      q = points[i];
    if (!p || !q) continue;
    const dx = q[0] - p[0],
      dy = q[1] - p[1],
      distance = Math.hypot(dx, dy);
    if (distance < 0.001) continue;
    segments.push({
      x: p[0],
      y: p[1],
      vx: dx / distance,
      vy: dy / distance,
      at: length,
      end: length + distance,
    });
    length += distance;
  }
  if (!length) return null;
  let index = 0;
  for (let i = 0; i < 128; i++) {
    while (segments[index].end <= (i * length) / 128) index++;
    lookup.push(index);
  }
  const count = Math.min(samples.length, Math.ceil(length * scale.density));
  return { ...scale, segments, lookup, length, count, seed, industry };
}
export function paintSand(ctx, flow, time, color, alpha, highlight = false) {
  if (!flow) return;
  const { strength, width, length, seed, segments, lookup, count, industry } =
    flow;
  const travel = (time * (48 + seed * 14)) / Math.max(115, length);
  const size =
    (industry ? 0.97 : 1.04) + strength * 0.68 + (highlight ? 0.2 : 0);
  const offset = Math.floor(seed * 8192);
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  for (let j = 0; j < count; j++) {
    const grain = samples[(offset + j) & 8191];
    const u = (grain.phase + seed + travel * grain.speed) % 1;
    const dist = u * length;
    let idx = lookup[Math.floor(u * 128)];
    while (idx + 1 < segments.length && dist >= segments[idx].end) idx++;
    const seg = segments[idx],
      d = dist - seg.at;
    const cross =
      grain.lateral * width * Math.min(1, 0.22 + 5 * Math.min(u, 1 - u));
    const s = grain.size * size;
    ctx.fillRect(
      seg.x + seg.vx * d - seg.vy * cross - s / 2,
      seg.y + seg.vy * d + seg.vx * cross - s / 2,
      s,
      s,
    );
  }
}
