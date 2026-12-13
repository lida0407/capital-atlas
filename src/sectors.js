import matrix from "./industry.json" with { type: "json" };
const { values, codes, descriptions, economies } = matrix;
export const dates = Object.keys(values).map(Number);
export { economies };
const short = [
  "Farming",
  "Forestry",
  "Fishing",
  "Mining",
  "Food & drinks",
  "Textiles",
  "Wood products",
  "Paper",
  "Printing",
  "Refining",
  "Chemicals",
  "Pharma",
  "Rubber & plastics",
  "Mineral products",
  "Basic metals",
  "Metal products",
  "Electronics",
  "Electrical goods",
  "Machinery",
  "Motor vehicles",
  "Other vehicles",
  "Furniture & misc.",
  "Equipment repair",
  "Power & gas",
  "Water supply",
  "Waste & recycling",
  "Construction",
  "Auto trade",
  "Wholesale",
  "Retail",
  "Land transport",
  "Shipping",
  "Aviation",
  "Warehousing",
  "Post & courier",
  "Hotels & dining",
  "Publishing",
  "Film & broadcast",
  "Telecom",
  "IT services",
  "Financial services",
  "Insurance",
  "Finance support",
  "Real estate",
  "Law & consulting",
  "Engineering",
  "Research",
  "Advertising",
  "Other specialists",
  "Admin support",
  "Government",
  "Education",
  "Health & care",
  "Other services",
  "Households",
  "Global bodies",
];
// Manual industry families provide a loose starting position, refined by observed trade.
const tree = [
  [
    "Food & land",
    "#97d788",
    0.15,
    0.24,
    [
      ["Agriculture", [0, 1, 2]],
      ["Food production", [4]],
      ["Hospitality", [35]],
    ],
  ],
  [
    "Consumer goods",
    "#f8c077",
    0.2,
    0.52,
    [
      ["Textiles & home", [5, 21]],
      ["Wood & paper", [6, 7, 8]],
      ["Retail & wholesale", [28, 29]],
    ],
  ],
  [
    "Energy & resources",
    "#ee8867",
    0.38,
    0.14,
    [
      ["Extraction & fuels", [3, 9]],
      ["Utilities", [23, 24, 25]],
    ],
  ],
  [
    "Materials",
    "#e29bb2",
    0.5,
    0.36,
    [
      ["Chemicals & plastics", [10, 12]],
      ["Metals & minerals", [13, 14, 15]],
    ],
  ],
  [
    "Manufacturing",
    "#b1a3ef",
    0.7,
    0.22,
    [
      ["Industrial equipment", [17, 18, 22]],
      ["Vehicles", [19, 20, 27]],
      ["Electronics", [16]],
    ],
  ],
  [
    "Transport",
    "#69cfc8",
    0.26,
    0.78,
    [
      ["Transport", [30, 31, 32]],
      ["Logistics", [33, 34]],
    ],
  ],
  [
    "Technology & media",
    "#77b6fc",
    0.86,
    0.48,
    [
      ["Media", [36, 37]],
      ["Digital services", [38, 39]],
    ],
  ],
  [
    "Business & finance",
    "#f1cb69",
    0.58,
    0.74,
    [
      ["Finance", [40, 41, 42]],
      ["Property & building", [26, 43]],
      ["Business services", [44, 47, 48, 49]],
      ["Engineering & R&D", [45, 46]],
    ],
  ],
  [
    "Public & social",
    "#8cdac5",
    0.81,
    0.81,
    [
      ["Public services", [50, 51, 55]],
      ["Health & pharma", [11, 52]],
      ["Personal services", [53, 54]],
    ],
  ],
];
export const registry = new Map();
function add(id, name, color, depth, parent, x, y, leaves = []) {
  const n = { id, name, color, depth, parent, x, y, leaves, children: [] };
  registry.set(id, n);
  if (parent) parent.children.push(n);
  return n;
}
export const sectors = tree.map(([name, color, x, y, groups], i) => {
  const s = add("s" + i, name, color, 0, null, x, y);
  groups.forEach(([label, leaves], j) => {
    const a = (j * 6.283) / groups.length + i * 1.72;
    const g = add(
      "g" + i + "-" + j,
      label,
      color,
      1,
      s,
      x + 0.08 * Math.cos(a),
      y + 0.096 * Math.sin(a),
      leaves,
    );
    s.leaves.push(...leaves);
    leaves.forEach((k, l) => {
      const b = (l * 6.283) / leaves.length + 1.12 * j;
      let leaf = add(
        "i" + k,
        short[k],
        color,
        2,
        g,
        g.x + 0.055 * Math.cos(b),
        g.y + 0.065 * Math.sin(b),
        [k],
      );
      leaf.description = descriptions[k].trim();
      leaf.code = codes[k];
    });
  });
  return s;
});
export function visible(open) {
  function children(n) {
    return open.has(n.id) && n.children.length
      ? n.children.flatMap(children)
      : [n];
  }
  return sectors.flatMap(children);
}
export function sum(buyers, suppliers, year) {
  let result = 0;
  const table = values[year];
  for (const i of buyers) for (const j of suppliers) result += table[i][j];
  return result;
}
export const all = sectors.flatMap((n) => n.leaves);
// Average the annual shares so one unusually high-price year can't dominate the positions.
const reference = all.map(() => all.map(() => 0));
for (const y of dates) {
  const weight = 1 / sum(all, all, y);
  for (const i of all)
    for (const j of all) reference[i][j] += values[y][i][j] * weight;
}
function ref(a, b) {
  let v = 0;
  for (const i of a.leaves) for (const j of b.leaves) v += reference[i][j];
  return v;
}
export function layout(nodes, width, height, compact) {
  const dense = nodes.length > 34;
  const aspect = width / height;
  const points = nodes.map((n, i) => {
    let ax = n.x,
      ay = n.y;
    if (aspect < 1) {
      ax = n.y;
      ay = n.x;
    }
    return {
      id: n.id,
      ax: ax * width,
      ay: ay * height,
      x: ax * width + Math.sin(7 * i),
      y: ay * height + Math.cos(11 * i),
      mass: ref(n, { leaves: all }) + ref({ leaves: all }, n),
    };
  });
  const pairs = [];
  for (let i = 0; i < nodes.length; i++)
    for (let j = i + 1; j < nodes.length; j++) {
      const a = points[i],
        b = points[j];
      const affinity =
        (ref(nodes[i], nodes[j]) + ref(nodes[j], nodes[i])) /
        Math.max(1e-10, Math.sqrt(a.mass * b.mass));
      pairs.push({ a, b, k: Math.min(0.5, affinity) * 0.16 });
    }
  const gapX = Math.min(
    dense ? 110 : 142,
    Math.sqrt((width * height) / nodes.length) * 1.05,
  );
  const gapY = Math.min(dense ? 66 : 92, gapX * 0.75);
  const px = Math.min(width * 0.12, compact ? 42 : 66),
    py = compact ? 28 : 40;
  for (let iteration = 0; iteration < 260; iteration++) {
    const attraction =
      iteration < 160 ? 1 : Math.max(0, (246 - iteration) / 86);
    for (const a of points) {
      a.fx = (a.ax - a.x) * 0.028 * attraction;
      a.fy = (a.ay - a.y) * 0.028 * attraction;
    }
    for (const { a, b, k } of pairs) {
      let dx = b.x - a.x,
        dy = b.y - a.y;
      let d = Math.max(0.001, Math.hypot(dx / gapX, dy / gapY));
      const force =
        k * attraction -
        (0.017 * attraction) / (d * d) -
        (Math.max(0, 1.19 - d) * 0.37) / d;
      a.fx += dx * force;
      a.fy += dy * force;
      b.fx -= dx * force;
      b.fy -= dy * force;
    }
    for (const a of points) {
      a.x = Math.min(width - px, Math.max(px, a.x + a.fx));
      a.y = Math.min(height - py - 10, Math.max(py, a.y + a.fy));
    }
  }
  return new Map(points.map((p) => [p.id, p]));
}
