import { routeSeed } from "./sand.js";
import fdiRanks from "./fdi.json";
import { compactValue, t, installLanguages, locale } from "./language.js";
import {
  createElement,
  Globe,
  Network,
  Building2,
  Layers,
  Database,
  Search,
  Maximize,
  Plus,
  Minus,
  LocateFixed,
  Tag,
  Play,
  Pause,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  ArrowUpRight,
  Download,
  Info,
  Move,
  Mouse,
  ArrowLeftRight,
  Factory,
  Landmark,
  ChartNoAxesColumn,
  MapPin,
  X,
  Check,
  Orbit,
} from "lucide";
import { makeNetwork } from "./network.js";
import { makeGlobe } from "./globe.js";
import { C, M, F as SEC, data } from "./data.json";
import { cpi, gbp, eur } from "./prices.json";
import { U, P, annual } from "atlas-rankings";
const hasRankings = Object.keys(P).length > 0 && Object.keys(U).length > 0;
const companyLayer = hasRankings ? "public" : "firms";
const cityLayer = hasRankings ? "index" : "metro";
const latestMeasure = hasRankings ? "Forbes sales" : "SEC revenue";
data.public = annual;
data.index = { 2026: Object.entries(U).map(([id, u]) => [id, u[1], u[4]]) };
const rankedCountries = new Set(Object.values(U).map((u) => u[1]));
const companyCountries = new Set(Object.values(P).map((f) => f[1]));
let F = SEC;
const $ = (q) => document.querySelector(q),
  esc = (x) =>
    String(x)
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;");
const icon = (i, n = 17) =>
  createElement(i, {
    width: n,
    height: n,
    "aria-hidden": true,
    "stroke-width": 1.7,
  }).outerHTML;
const btn = (action, body, cls = "", title = "") =>
  `<button data-do="${esc(action)}" class="${cls}" ${title ? 'title="' + esc(title) + '" aria-label="' + esc(title) + '"' : ""}>${body}</button>`;
const ext = (url, name) =>
  `<a href="${url}" target="_blank" rel="noopener">${name} ${icon(ArrowUpRight, 14)}</a>`;
const flag = (k) =>
  C[k]?.[3]
    ? '<span class="flag">' +
      String.fromCodePoint(
        ...[...C[k][3]].map((c) => 127397 + c.charCodeAt(0)),
      ) +
      "</span>"
    : icon(Globe, 16);
const total = (rows) => rows.reduce((s, x) => s + x[2], 0);
const unique = (a) => [...new Set(a)];
const bySize = (a, b) => Math.abs(b[2]) - Math.abs(a[2]);
const layers = {
  fdi: [
    "Foreign direct investment",
    ArrowLeftRight,
    "OECD · Inward FDI",
    "https://www.oecd.org/en/data/indicators/inward-fdi-flows-by-partner-country.html",
    "UNCTAD 2026 provides annual FDI totals and ranks. The ranking excludes Caribbean financial centres. OECD covers only published bilateral routes. These amounts can differ from national totals. Negative amounts indicate net withdrawals.",
  ],
  trade: [
    "Historical trade",
    Orbit,
    "CEPII · TRADHIST",
    "https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=32",
    "Up to 300 largest mapped routes from each year’s top 600 positive trade records, in current British pounds. Grains travel from exporter to importer. Payments are unobserved. Coverage changes sharply over time.",
  ],
  pc: [
    "GDP per person",
    Landmark,
    "Maddison Project 2023 · OWID",
    "https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database",
    "Historical estimates in 2011 international dollars per person. Purchasing power parity adjusts for local prices. This measures average output, separate from financial flows.",
  ],
  gdp: [
    "Economic output",
    ChartNoAxesColumn,
    "Maddison Project 2023 · OWID",
    "https://ourworldindata.org/grapher/gdp-maddison-project-database",
    "Estimated national GDP in 2011 international dollars. OWID multiplies estimated GDP per person by population. Coverage varies by year.",
  ],
  index: [
    "Top 1,000 cities",
    Building2,
    "Oxford Economics · 2026",
    "https://www.oxfordeconomics.com/global-cities-index/",
    "Overall rank in the 2026 Global Cities Index combines economics, human capital, quality of life, environment and governance. The economic rank is shown separately. A smaller rank is better. City ranks are not amounts of money. Nearby companies are assigned to the nearest listed centre in the same economy within 35 km, using approximate HQ locations. This is a proximity filter, not an administrative boundary.",
  ],
  public: [
    "Top 1,000 companies",
    Factory,
    "Forbes · Global 2000",
    "https://www.forbes.com/lists/global2000/",
    "The first 1,000 public companies in the 2026 Forbes composite ranking by sales, profit, assets and market value. Revenue uses the latest twelve months available for each list edition, adjusted using the edition year's CPI when selected. The 2026 cohort, headquarters, industries and ranks stay fixed in earlier years. Missing observations are omitted. Corporate changes can affect comparability. Headquarters indicate location only. Company-wide revenue cannot be attributed to the city.",
  ],
  metro: [
    "Metropolitan GDP",
    Building2,
    "Eurostat · met_10r_3gdp",
    "https://ec.europa.eu/eurostat/databrowser/view/met_10r_3gdp/default/table?lang=en",
    "Regional output at current market prices in euros, for matched European metropolitan regions. Markers use central city coordinates. Metro boundaries extend beyond the city. Most recent coverage is sparse.",
  ],
  firms: [
    "SEC company revenue",
    Factory,
    "SEC · EDGAR Company Facts",
    "https://www.sec.gov/search-filings/edgar-application-programming-interfaces",
    "Selected companies with USD annual revenue in SEC filings. Year refers to fiscal year end. Pins use current business addresses for every year. Revenue is company-wide. Industry categories are manually assigned to whole companies. The sample is incomplete.",
  ],
};
if (!hasRankings) {
  delete layers.index;
  delete layers.public;
}
const years = (k) => Object.keys(data[k]).map(Number);
const span = (k) =>
  k === "index" ? "2026" : years(k)[0] + "–" + years(k).at(-1);
const near = (ys, y) =>
  ys.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
const loc = (k) => C[k].slice(1, 3);
const countriesWithFirms = unique(Object.values(F).map((f) => f[1]));
const countriesWithMetro = unique(Object.values(M).map((f) => f[1]));
const state = {
  econ: false,
  year: 2025,
  mode: "fdi",
  country: "",
  out: false,
  real: true,
  city: "",
  path: [],
  firm: "",
  metro: "",
  byCity: false,
  byRank: false,
  area: "",
};
let auto = true,
  automaticFirm = false,
  timer,
  speed = 1,
  items = [],
  rows = [],
  lastTap = 0,
  lastKey = "",
  unit = "",
  factor = 1;
const panel = $("#panel"),
  modal = $("#modal"),
  range = $("#range");
const globe = makeGlobe(C, (key) => {
  if (
    key.startsWith("index:") ||
    key.startsWith("city:") ||
    key.startsWith("metro:")
  )
    return act(key);
  if (lastKey === key && Date.now() - lastTap < 500 && state.country === key) {
    explore(key);
    return;
  }
  lastKey = key;
  lastTap = Date.now();
  act("country:" + key);
});
function money(value, large = false) {
  if (value == null) return "—";
  if (state.mode === "index") return "#" + value;
  let v = Math.abs(value),
    n = v >= 1e12 ? 1e12 : v >= 1e9 ? 1e9 : v >= 1e6 ? 1e6 : v >= 1e4 ? 1e3 : 1;
  let prefix = unit.includes("GBP")
    ? "£"
    : unit.includes("EUR")
      ? "€"
      : unit.includes("Int")
        ? "Int$"
        : "$";
  if (locale() !== "en")
    return (value < 0 ? "−" : "") + prefix + compactValue(v, large ? 2 : 1);
  return (
    (value < 0 ? "−" : "") +
    prefix +
    (v / n).toLocaleString(locale(), {
      maximumFractionDigits: n === 1 ? (v < 1 ? 2 : 0) : large ? 2 : 1,
    }) +
    { 1: "", 1000: "K", 1000000: "M", 1000000000: "B", 1000000000000: "T" }[n]
  );
}
const val = (v, large) => money(v == null ? null : v * factor, large);
function setCurrency() {
  const { year: y, mode: m, real } = state;
  if (m === "index") {
    unit = "2026 rank";
    factor = 1;
    return;
  }
  const ppp = ["pc", "gdp"].includes(m);
  unit = ppp
    ? "2011 Int$"
    : real
      ? "2024 USD"
      : m === "trade"
        ? "Current GBP"
        : m === "metro"
          ? "Current EUR"
          : "Current USD";
  factor =
    !ppp && real
      ? (cpi[2024] / cpi[y]) *
        (m === "trade" ? gbp[y] : m === "metro" ? eur[y] : 1)
      : 1;
}
let noticeTimeout;
function notice() {
  const el = $("#notice");
  el.textContent = state.year + " · " + layers[state.mode][0];
  el.hidden = false;
  clearTimeout(noticeTimeout);
  noticeTimeout = setTimeout(() => (el.hidden = true), 2100);
}
function reset() {
  Object.assign(state, {
    country: "",
    out: false,
    city: "",
    metro: "",
    path: [],
    firm: "",
    byCity: false,
    byRank: false,
    area: "",
  });
}
function change(m, opts = {}) {
  auto = false;
  automaticFirm = false;
  const y = state.year;
  reset();
  state.mode = m;
  state.year = data[m][y] ? y : near(years(m), y);
  if (m === "public" && opts.year == null) state.year = 2026;
  if (m === "metro" && y > 2022) state.year = 2021;
  if (m === "firms" && y < 2007) state.year = 2025;
  Object.assign(state, opts);
  if (state.year !== y) notice();
  else $("#notice").hidden = true;
  if (m === "metro") globe.fly([50, 10], 2.65);
  else if (m === "public" || m === "index") globe.fly([31, 22], 1);
  else if (m === "firms") globe.fly([33, -57], 1);
  else globe.fly();
  render();
}
function explore(k) {
  if (rankedCountries.has(k) && state.mode !== "public") {
    change("index", { country: k });
    globe.fly(loc(k), 2.1);
    return;
  }
  if (companyCountries.has(k)) {
    change("public", {
      country: k,
      byRank: true,
      year: state.mode === "public" ? state.year : 2026,
    });
    globe.fly(loc(k), 2.1);
    return;
  }
  if (countriesWithFirms.includes(k)) {
    change("firms", { country: k, byCity: true });
    globe.fly(loc(k), k === "USA" ? 2.15 : 4);
  } else if (countriesWithMetro.includes(k)) {
    change("metro", { country: k });
    globe.fly(loc(k), 5);
  } else {
    state.country = k;
    render();
    show(
      "Local coverage",
      "<p>There are no city records for " +
        C[k][0] +
        " in this snapshot. Select another country or browse all available metropolitan regions.</p>" +
        btn("layer:metro", "Browse cities", "solid"),
    );
  }
}
function moveYear(y) {
  const prev = state.mode;
  y = Math.max(1800, Math.min(2026, +y));
  if (automaticFirm && y < 2026) {
    automaticFirm = false;
    state.mode = "fdi";
  }
  if (
    (auto || !data[state.mode][y]) &&
    ["fdi", "trade", "pc", "gdp"].includes(state.mode)
  ) {
    auto = true;
    const next =
      y < 1827 ? "pc" : y < 2005 ? "trade" : y <= 2025 ? "fdi" : companyLayer;
    if (next !== state.mode) state.out = false;
    state.mode = next;
    automaticFirm = next === companyLayer;
  }
  state.year = y;
  if (prev !== state.mode) notice();
  else if (!$("#notice").hidden)
    $("#notice").textContent = state.year + " · " + layers[state.mode][0];
  render();
}
function row(item, max, full = false) {
  let [code, name, v, key, detail, rank] = item;
  const fraction = Math.abs(v) / max;
  return btn(
    key,
    `<span class="rowtext">${rank ? '<small class="ordinal">#' + rank + "</small>" : ""}${code ? flag(code) : ""}<span>${esc(name)}</span><b class="${v < 0 ? "negative" : ""}">${val(v)}</b>${full ? icon(ChevronRight, 14) : ""}</span>${detail ? "<small>" + esc(detail) + "</small>" : ""}${state.mode === "index" || full || v == null ? "" : '<span class="bar"><i style="width:' + Math.max(0.5, fraction * 100) + "%;background:" + (v < 0 ? "var(--red)" : "var(--gold)") + '"></i></span>'}`,
    "entry",
  );
}
function render() {
  const {
    mode: m,
    country: k,
    out,
    year: y,
    path,
    firm,
    metro,
    city,
    byCity,
  } = state;
  const ranked = m === "public",
    index = m === "index";
  F = ranked ? P : SEC;
  setCurrency();
  const isFlow = m === "trade" || m === "fdi",
    firms = m === "firms" || ranked,
    metros = m === "metro",
    ppp = m === "pc" || m === "gdp";
  const dataset = data[m][y] || [];
  let title = k
    ? C[k][0]
    : isFlow
      ? "Global flows"
      : firms
        ? "Industries"
        : metros
          ? "Cities"
          : "World economy";
  let subtitle = "",
    amount,
    metric = "",
    nav = "",
    sub = "",
    extra = "",
    focus = k,
    listTitle = "",
    nodes = [],
    links = [],
    actions = "";
  items = [];
  if (index) {
    const u = U[metro];
    title = u ? u[0] : k ? C[k][0] : "Global cities";
    rows = dataset.filter(
      ([id, c]) => (!k || k === c) && (!metro || metro === id),
    );
    if (state.econ && !u)
      rows = rows
        .map(([id, c]) => [id, c, U[id][5]])
        .sort((a, b) => a[2] - b[2]);
    if (!u)
      nav =
        '<div class="tabs">' +
        btn("econ:0", "Overall", !state.econ ? "on" : "") +
        btn("econ:1", "Economics", state.econ ? "on" : "") +
        "</div>";
    nodes = rows.map(([id, c, v]) => ({
      name: U[id][0],
      ll: U[id].slice(2, 4),
      key: "index:" + id,
      v: (1001 - v) ** 6,
      title: U[id][0] + " · #" + v + " worldwide",
    }));
    metric = u ? "Overall rank · " + C[u[1]][0] : "Global Cities Index · 2026";
    amount = null;
    subtitle = u
      ? "Economics rank  #" + u[5] + " of 1,000"
      : (k
          ? "Worldwide"
          : unique(rows.map((r) => r[1])).length + " economies") +
        " · " +
        (state.econ ? "Economics rank" : "Overall rank");
    listTitle = u ? "Local data" : "Ranked cities";
    if (!u) items = rows.map(([id, c, v]) => [c, U[id][0], v, "index:" + id]);
    if (u && rows.length) {
      const nearby = Object.values(P).filter((f) => f[8] === metro);
      if (nearby.length)
        extra += btn(
          "near:" + metro,
          nearby.length + " nearby headquarters " + icon(ChevronRight, 14),
          "link",
        );
      if (u[6])
        extra += btn(
          "metro:" + u[6],
          "Metro GDP history " + icon(ChevronRight, 14),
          "link",
        );
      extra +=
        "<p>" +
        (nearby.length
          ? "Nearest listed city within 35 km. Company sales are global."
          : "No nearby headquarters match in the ranked sample.") +
        "</p>";
      if (!u[6]) extra += "<p>No linked Eurostat metro GDP series.</p>";
      extra += btn(
        "rankcountry:" + u[1],
        "All ranked cities in " + esc(C[u[1]][0]) + icon(ChevronRight, 14),
        "link",
      );
    } else if (!rows.length) extra = noYear(m, () => true);
    else if (k && companyCountries.has(k))
      sub = btn(
        "corporate:" + k,
        "Top companies in " + esc(C[k][0]) + icon(ChevronRight, 14),
        "link",
      );
    if (!u)
      sub += btn(
        "layer:metro",
        "European metro GDP " + icon(ChevronRight, 14),
        "link",
      );
  } else if (isFlow) {
    rows = dataset.filter((a) => !k || a[out ? 0 : 1] === k);
    let active = rows.filter((a) => a[2] !== 0).sort(bySize);
    const parties = new Map(),
      weight = {};
    for (let [a, b, v] of rows) {
      const code = k ? (out ? b : a) : out ? a : b;
      parties.set(code, (parties.get(code) || 0) + v);
    }
    items = [...parties]
      .map(([c, v]) => [c, C[c][0], v, k ? "pair:" + c : "country:" + c])
      .sort((a, b) => b[2] - a[2]);
    const routes = active.slice(0, k ? 36 : 78);
    links = routes.map(([a, b, v]) => {
      for (let id of [a, b]) weight[id] = (weight[id] || 0) + Math.abs(v);
      return {
        seed: routeSeed(a + ">" + b),
        dollars: (v * (m === "trade" ? gbp[y] : 1) * cpi[2024]) / cpi[y],
        a: loc(a),
        b: loc(b),
        v,
        title: C[a][0] + " → " + C[b][0] + "  ·  " + val(v, true),
      };
    });
    nodes = Object.entries(weight)
      .sort((a, b) => b[1] - a[1])
      .map(([id, v]) => ({
        ll: loc(id),
        name: C[id][0],
        key: id,
        v,
        title: C[id][0] + " · Click to explore",
      }));
    metric = k
      ? out
        ? "Exports on included routes"
        : "Imports on included routes"
      : "Trade on included routes";
    amount = rows.length ? total(rows) : null;
    subtitle =
      active.length.toLocaleString(locale()) +
      " nonzero routes · " +
      unique(rows.map((a) => a[1])).length +
      (m === "trade" ? " importer" : " reporting host") +
      (unique(rows.map((a) => a[1])).length === 1 ? "" : "s");
    const labels = k ? ["Inbound", "Outbound"] : ["Destinations", "Origins"];
    nav =
      '<div class="tabs">' +
      labels
        .map((v, i) => btn("dir:" + i, v, Number(out) === i ? "on" : ""))
        .join("") +
      "</div>";
    listTitle = k
      ? "Trading partners"
      : out
        ? "Top origins"
        : "Top destinations";
    if (m === "fdi") {
      const table = fdiRanks[out ? "out" : "in"][y];
      const ranking = table.values.map(([id, v, sourceRow], i, all) => [
        id,
        C[id][0],
        v,
        "country:" + id,
        undefined,
        i && v === all[i - 1][1] ? all.findIndex((r) => r[1] === v) + 1 : i + 1,
        sourceRow,
      ]);
      const current = ranking.find((r) => r[0] === k);
      const routeCount =
        active.length +
        " " +
        t("routes") +
        " · " +
        unique(rows.map((r) => r[1])).length +
        " " +
        t("reporting hosts");
      amount = k ? current?.[2] : table.world;
      metric = out ? "Net FDI outflows" : "Net FDI inflows";
      subtitle =
        "UNCTAD · " + y + " · " + unit + (current ? " · #" + current[5] : "");
      if (!k) {
        items = ranking.slice(0, 100);
        listTitle = out ? "Top 100 origins" : "Top 100 destinations";
        const first = items.slice(0, 15);
        const sizes = new Map(first.map(([id, , v]) => [id, Math.abs(v)]));
        for (const n of nodes) if (!sizes.has(n.key)) sizes.set(n.key, 0);
        nodes = [...sizes].map(([id, v]) => ({
          ll: loc(id),
          key: id,
          name: C[id][0],
          v: v || 1,
          title: C[id][0] + " · " + (v ? val(v, true) : t("OECD route")),
        }));
        extra = '<p class="routeNote">OECD · ' + routeCount + "</p>";
      } else {
        listTitle = out ? "OECD · Hosts" : "OECD · Investors";
        if (!current) subtitle = t("No nonzero national value");
      }
    }
    if (!rows.length)
      extra =
        "<p>No " +
        (out ? "outbound" : "inbound") +
        " pairs in this sample.</p>" +
        btn(
          "dir:" + (out ? 0 : 1),
          "See " + (out ? "inbound" : "outbound") + " pairs",
          "link",
        );
  } else if (firms) {
    let base = dataset.filter(
      ([id, c]) =>
        (!k || k === c) &&
        (!state.area || F[id][8] === state.area) &&
        (!city || F[id][2] === city) &&
        path.every((p, i) => F[id][5][i] === p),
    );
    rows = base.filter(([id]) => !firm || firm === id).sort(bySize);
    title = firm
      ? F[firm][0]
      : path.at(-1) ||
        city ||
        (k ? C[k][0] : byCity ? "Company cities" : "Industries");
    if (ranked && !firm && !path.length && !city)
      title = state.area
        ? U[state.area][0]
        : k
          ? C[k][0]
          : byCity
            ? "Headquarters"
            : state.byRank
              ? "Companies"
              : "Industries";
    metric = ranked
      ? firm
        ? "Sales · " + y + " edition"
        : "Combined sales · " + y + " edition"
      : firm
        ? "Annual company revenue"
        : "Sample revenue";
    amount = rows.length ? total(rows) : null;
    subtitle = firm
      ? F[firm][2] + " · " + C[F[firm][1]][0]
      : rows.length + " companies · Global revenue";
    if (ranked)
      subtitle = firm
        ? "2026 rank #" +
          F[firm][6] +
          " · " +
          esc(F[firm][2]) +
          " · " +
          C[F[firm][1]][0]
        : rows.length.toLocaleString(locale()) +
          (rows.length === 1 ? " company" : " companies") +
          " · 2026 list";
    listTitle = byCity
      ? ranked
        ? "HQ cities"
        : "Filing cities"
      : path.length
        ? "Subindustries"
        : "Industry groups";
    const groups = new Map(),
      cities = new Map();
    for (let [id, c, v] of rows) {
      const f = F[id],
        name = byCity ? f[2] : f[5][path.length];
      if (name) groups.set(name, (groups.get(name) || 0) + v);
      cities.set(f[2], (cities.get(f[2]) || 0) + v);
    }
    for (const [a, v] of cities) {
      let f = Object.values(F).find((z) => z[2] === a);
      nodes.push({
        ll: f.slice(3, 5),
        name: a,
        key: "city:" + a,
        v,
        title: a + " · " + val(v),
      });
    }
    nodes.sort((a, b) => b.v - a.v);
    if (!firm) {
      items = [...groups]
        .map(([n, v]) => [null, n, v, (byCity ? "city:" : "group:") + n])
        .sort((a, b) => b[2] - a[2]);
      const leaves = rows.filter(([id]) => !byCity && !F[id][5][path.length]);
      if (!items.length) listTitle = "Companies";
      items.push(
        ...leaves.map(([id, c, v]) => [c, F[id][0], v, "firm:" + id, F[id][2]]),
      );
      if (!byCity && groups.size)
        actions = btn(
          "companies",
          "View companies " + icon(ChevronRight, 14),
          "link",
        );
      if (!city && !path.length)
        nav =
          '<div class="tabs">' +
          btn("by:0", "Industry", !byCity ? "on" : "") +
          btn("by:1", "City", byCity ? "on" : "") +
          "</div>";
      if (ranked && !city && !path.length) {
        nav =
          '<div class="tabs">' +
          btn("by:2", "Companies", state.byRank ? "on" : "") +
          btn("by:0", "Industry", !byCity && !state.byRank ? "on" : "") +
          btn("by:1", "HQ city", byCity ? "on" : "") +
          "</div>";
        if (state.byRank) {
          listTitle = "Forbes rank · 2026";
          actions = "";
          items = rows
            .slice()
            .sort((a, b) => P[a[0]][6] - P[b[0]][6])
            .map(([id, c, v]) => [
              c,
              "#" + P[id][6] + " " + P[id][0],
              v,
              "firm:" + id,
              P[id][2] + " · " + P[id][9],
            ]);
        }
      }
      if (path.length) sub = "<p>" + esc(path.join(" › ")) + "</p>";
    } else {
      const f = F[firm],
        record = rows[0];
      listTitle = "Revenue history";
      extra =
        "<p>" +
        esc(f[5].join(" › ")) +
        "</p>" +
        btn(
          "city:" + f[2],
          icon(MapPin, 15) + esc(f[2]) + " companies",
          "link",
        );
      if (ranked) {
        extra += ext(
          "https://www.forbes.com/companies/" + encodeURIComponent(f[7]) + "/",
          "Forbes company profile",
        );
        if (f[8])
          extra += btn(
            "index:" + f[8],
            "Nearby city · " + esc(U[f[8]][0]) + icon(ChevronRight, 14),
            "link",
          );
        extra += "<p>Sales by list edition · 2026 HQ and rank</p>";
      } else if (record)
        extra +=
          "<p>Fiscal year ended " +
          record[3] +
          "</p>" +
          ext(
            "https://www.sec.gov/Archives/edgar/data/" +
              firm +
              "/" +
              record[4].replaceAll("-", "") +
              "/" +
              record[4] +
              "-index.html",
            "Open SEC filing",
          );
      extra += history(m, firm);
    }
    if (!rows.length)
      extra += noYear(
        m,
        (r) =>
          (!firm || r[0] === firm) &&
          (!state.area || F[r[0]][8] === state.area) &&
          (!k || r[1] === k) &&
          (!city || F[r[0]][2] === city) &&
          path.every((p, i) => F[r[0]][5][i] === p),
      );
  } else {
    rows = dataset
      .filter(([id, c]) =>
        metros ? (!k || c === k) && (!metro || metro === id) : !k || id === k,
      )
      .sort(bySize);
    nodes = rows.map(([id, c, v]) => ({
      name: metros ? M[id][4] : C[id][0],
      ll: metros ? M[id].slice(2, 4) : loc(id),
      key: metros ? "metro:" + id : id,
      v,
      title: (metros ? M[id][4] : C[id][0]) + " · " + val(v),
    }));
    if (metro) title = M[metro][4];
    metric = metros
      ? "Metro GDP"
      : m === "pc"
        ? "GDP per person"
        : "Estimated GDP";
    if (m === "pc" && !k) {
      metric = "Median across available economies";
      amount = rows.length
        ? (rows[Math.floor(rows.length / 2)][2] +
            rows[Math.floor((rows.length - 1) / 2)][2]) /
          2
        : null;
    } else amount = rows.length ? total(rows) : null;
    subtitle = metros
      ? metro
        ? M[metro][0] + " · " + C[M[metro][1]][0]
        : rows.length + " metro regions · Sample output"
      : k
        ? "Historical estimate"
        : rows.length + " economies · Historical estimates";
    listTitle = metros ? "Metropolitan regions" : "Economies";
    if (metro || (!metros && k)) {
      extra = history(m, metro || k);
      listTitle = "Annual values";
    } else
      items = rows.map(([id, c, v]) => [
        c || id,
        metros ? M[id][4] : C[id][0],
        v,
        (metros ? "metro:" : "country:") + id,
      ]);
    if (!rows.length)
      extra += noYear(m, ([id, c]) =>
        metros ? (!k || c === k) && (!metro || metro === id) : !k || id === k,
      );
  }
  if (ranked && state.area && !firm)
    sub += "<small>HQ locations within 35 km · Global sales</small>";
  if (metros && !k)
    sub = btn(
      "citylist",
      icon(Building2, 15) + " Browse company cities " + icon(ChevronRight, 14),
      "link",
    );
  if (k && !firms && !metro && !index) {
    if (rankedCountries.has(k))
      sub += btn(
        "rankcountry:" + k,
        icon(Building2, 15) + " Ranked cities",
        "link",
      );
    if (companyCountries.has(k))
      sub += btn(
        "corporate:" + k,
        icon(Factory, 15) + " Ranked companies",
        "link",
      );
    sub += countriesWithFirms.includes(k)
      ? btn(
          "filings:" + k,
          icon(Building2, 15) + " SEC filings " + icon(ChevronRight, 14),
          "link",
        )
      : "";
    if (countriesWithMetro.includes(k) && !metros)
      sub += btn(
        "metros:" + k,
        icon(MapPin, 15) + " Metro regions " + icon(ChevronRight, 14),
        "link",
      );
    if (!sub && !metros)
      sub = "<small>No local records in this snapshot</small>";
  }
  let nested = !!(state.area || k || firm || city || path.length || metro);
  const max = Math.max(1, ...items.map((x) => Math.abs(x[2])));

  panel.innerHTML = `
 ${nested ? btn("back", icon(ArrowLeft, 15) + " Back", "back") : ""}
 <h1>${esc(title)}</h1>
 ${btn("layers", icon(layers[m][1], 17) + "<span>" + layers[m][0] + "</span>" + icon(ChevronDown, 16), "selector")}
 ${sub ? '<div class="local">' + sub + "</div>" : ""}
 <div class="stat"><div class="caption">${metric} ${btn("sources", icon(Info, 14), "", "About this measure")}</div>
 <div class="value">${index && rows.length ? (metro ? "#" + U[metro][4] : rows.length.toLocaleString(locale()) + (rows.length === 1 ? " city" : " cities")) : val(amount, true)}</div>
 <div class="caption">${subtitle}</div>
 ${ranked && y === 2026 && state.real ? "<small>Estimated CPI</small>" : !index && !ranked && (y === 2026 || (m === "trade" && y < 1913 && state.real)) ? "<small>" + (y === 2026 ? "Partial sample" + (state.real ? " · Estimated CPI" : "") : "Estimated historical CPI") + "</small>" : ""}</div>
 ${nav}
 <div class="listTitle">${listTitle}${items.length > (ranked && path.length ? 10 : 5) ? btn("all", "View all " + icon(ChevronRight, 13), "link") : ""}</div>
 <div class="list">${items
   .slice(0, ranked && path.length ? 10 : 5)
   .map((a) => row(a, max))
   .join("")}</div>
 ${actions}${extra}
 <div class="source">${btn("sources", (m === "fdi" ? "UNCTAD · OECD" : layers[m][2]) + " " + icon(Info, 13))}${btn("csv", icon(Download, 15), "", "Download selected records")}</div>`;
  panel.scrollTop = 0;
  navigation(firms, metros, index);
  $("#tools").innerHTML =
    btn(
      "search",
      icon(Search, 18) + "<span>Search</span><kbd>⌘ K</kbd>",
      "search",
      "Search",
    ) +
    btn(
      "currency",
      unit + icon(ChevronDown, 15),
      "currency",
      "Display currency",
    ) +
    btn(
      "sources",
      icon(Database, 17) + "<span>Sources</span>",
      "",
      "Data sources",
    );
  $("#legend").innerHTML = isFlow
    ? `${m === "fdi" ? "<small>OECD · " + unique(rows.map((r) => r[1])).length + " " + t("reporting hosts") + "</small>" : ""}<div><i></i>${m === "fdi" ? "Investment" : "Exports"}</div>${m === "fdi" ? '<div><i class="red"></i>Net withdrawal</div>' : ""}<small>${links.length ? "Largest " + links.length + " routes" : "No active routes"}</small>`
    : '<div><i class="point"></i>' +
      (firms
        ? ranked
          ? "Global sales by HQ"
          : "Revenue by filing city"
        : index
          ? "Higher rank, larger point"
          : metros
            ? "Metro output"
            : m === "pc"
              ? "GDP per person"
              : "GDP") +
      "</div><small>" +
      unit +
      "</small>";
  $("#hint").innerHTML =
    icon(Move, 15) +
    "Drag to rotate <em>·</em> " +
    icon(Mouse, 14) +
    "Scroll to zoom <em>·</em> Double-click for cities";
  globe.set({
    nodes: nodes.map((n) => ({ ...n, name: t(n.name) })),
    links,
    focus,
    local: firms || metros || index,
  });
  range.value = y;
  $("#rail i").style.width = ((y - 1800) / 226) * 100 + "%";
  $("#time").style.setProperty("--pos", ((y - 1800) / 226) * 100 + "%");
  transport();
}
function noYear(m, test) {
  let ys = years(m).filter((y) => data[m][y].some(test));
  return (
    "<p>No matching records for " +
    state.year +
    ".</p>" +
    (ys.length
      ? btn(
          "year:" + near(ys, state.year),
          "Go to " + near(ys, state.year),
          "link",
        )
      : btn("home", "Return to globe", "link"))
  );
}
function history(m, id) {
  let orig = state.year,
    html = "";
  for (let y of years(m).reverse()) {
    let item = data[m][y].find((a) => a[0] === id);
    if (!item) continue;
    state.year = y;
    setCurrency();
    html += btn(
      "year:" + y,
      y + "<b>" + val(item[2], true) + "</b>",
      "history " + (orig === y ? "chosen" : ""),
    );
  }
  state.year = orig;
  setCurrency();
  return '<div class="historyList">' + html + "</div>";
}
function transport() {
  $("#transport").innerHTML =
    btn(
      "play",
      icon(timer ? Pause : Play, 19),
      "play",
      timer ? "Pause timeline" : "Play timeline",
    ) +
    btn("prev", icon(ChevronLeft), "", "Previous year") +
    btn("date", state.year, "year", "Go to year") +
    btn("next", icon(ChevronRight), "", "Next year");
}
function stop() {
  clearInterval(timer);
  timer = null;
  transport();
}
function play(resume = false) {
  if (state.mode === "index") {
    show(
      "City ranking",
      "<p>The city index covers 2026 only. Choose an annual series for playback.</p>" +
        btn("layer:public", "Company sales", "solid") +
        btn("layer:metro", "Metro GDP", "link"),
    );
    return;
  }
  if (
    !resume &&
    ((!["metro", "firms", "public", "index"].includes(state.mode) &&
      state.year === 2025 &&
      !state.country) ||
      automaticFirm)
  )
    moveYear(auto ? 1800 : years(state.mode)[0]);
  const tick = () => {
    const bounded = ["firms", "metro", "public", "index"].includes(state.mode);
    if (state.year >= (bounded ? years(state.mode).at(-1) : 2026)) {
      stop();
      return;
    }
    moveYear(state.year + 1);
  };
  if (
    state.year >=
    (["firms", "metro", "public", "index"].includes(state.mode)
      ? years(state.mode).at(-1)
      : 2026)
  )
    moveYear(years(state.mode)[0]);
  timer = setInterval(tick, 1050 / speed);
  transport();
}
function show(title, html) {
  stop();
  modal.innerHTML =
    '<div class="top"><h2>' +
    esc(title) +
    "</h2>" +
    btn("close", icon(X, 21), "", "Close") +
    '</div><div class="content">' +
    html +
    "</div>";
  modal.showModal();
  modal.scrollTop = 0;
}
function picker(list) {
  show(
    list
      ? list[0]?.[5]
        ? (state.out ? "Top 100 origins" : "Top 100 destinations") +
          " · " +
          state.year +
          " · " +
          unit
        : "All results"
      : "Search the atlas",
    '<input id="query" placeholder="' +
      (list ? "Filter this list" : "Country, city, industry or company") +
      '" autocomplete="off" aria-label="Search"><div id="results"></div>',
  );
  let q = $("#query");
  function update() {
    const norm = (t) =>
      t
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
    let term = norm(q.value);
    if (list) {
      $("#results").innerHTML =
        list
          .filter((a) =>
            norm(a[1] + " " + t(a[1]) + " " + (a[5] || "")).includes(term),
          )
          .map((a) => row(a, 1, true))
          .join("") || "<p>No matches</p>";
      return;
    }
    let choices = [];
    for (let [k, [name]] of Object.entries(C))
      choices.push([
        name,
        k.length === 3 ? "Economy" : "Historical area",
        "find:" + k,
        k,
      ]);
    for (let [k, u] of Object.entries(U))
      choices.push([u[0], "City #" + u[4] + " · " + C[u[1]][0], "index:" + k]);
    for (let [k, p] of Object.entries(P))
      choices.push([p[0], "Forbes #" + p[6] + " · " + p[2], "listed:" + k]);
    for (let [k, [name, c, , , alt]] of Object.entries(M))
      choices.push([alt, "Metro · " + C[c][0], "metro:" + k, name]);
    let groups = new Set();
    for (let [k, [name, c, city, , , path]] of Object.entries(SEC)) {
      choices.push([name, "SEC · " + city, "filing:" + k]);
      for (let i = 1; i <= path.length; i++)
        groups.add(path.slice(0, i).join("/"));
    }
    for (let g of groups)
      choices.push([g.split("/").at(-1), "Industry", "path:" + g]);
    for (let city of unique(Object.values(SEC).map((f) => f[2])))
      choices.push([city, "SEC city", "seccity:" + city]);
    const rankedPaths = new Set();
    for (const f of Object.values(P)) {
      for (let i = 1; i <= f[5].length; i++)
        rankedPaths.add(f[5].slice(0, i).join("/"));
    }
    for (const path of rankedPaths)
      choices.push([
        path.split("/").at(-1),
        "Forbes industry",
        "sector:" + path,
      ]);
    for (const city of unique(Object.values(P).map((f) => f[2])))
      choices.push([city, "Forbes HQ", "hq:" + city]);
    if (!term)
      choices = choices.filter((a) =>
        [
          "United States",
          "China",
          "Warsaw",
          "Cybersecurity",
          "Santa Clara",
          "Palo Alto Networks",
          "India",
        ].includes(a[0]),
      );
    $("#results").innerHTML =
      choices
        .filter(([n, , , alias]) =>
          norm(n + " " + t(n) + " " + (alias || "")).includes(term),
        )
        .sort(
          (a, b) =>
            Number(norm(b[0]).startsWith(term)) -
              Number(norm(a[0]).startsWith(term)) || a[0].localeCompare(b[0]),
        )
        .slice(0, 100)
        .map(([n, label, key]) =>
          btn(key, esc(n) + "<small>" + esc(label) + "</small>", "choice"),
        )
        .join("") || "<p>No matches in this snapshot.</p>";
  }
  q.oninput = update;
  q.onkeydown = (e) => {
    if (e.key === "Enter") $("#results button")?.click();
  };
  q.focus();
  update();
}
function sources(currencyOnly = false) {
  let { mode: m, year: y } = state;
  if (m === "index" && currencyOnly)
    return show(
      "City ranks",
      "<p>The 2026 ranks are ordinal. To compare money values, select nearby companies or a linked metro GDP series.</p>",
    );
  let ppp = ["pc", "gdp"].includes(m);
  let math = ppp
    ? "The Maddison series uses 2011 international dollars to compare output at similar local purchasing power. A market exchange rate cannot convert this series to financial flows."
    : "Each source amount is multiplied by annual USD per unit of source currency, then by the 2024 US price index divided by the observation year’s index.";
  let controls = ppp
    ? ""
    : [
        ["real", "Constant 2024 USD"],
        ["original", "Source amounts"],
      ]
        .map(([key, title]) =>
          btn(
            key,
            title + ((key === "real") === state.real ? icon(Check) : ""),
            "choice",
          ),
        )
        .join("");
  let rates = ppp
    ? ""
    : "<p>For " +
      y +
      ", the multiplier to 2024 USD is " +
      (m === "trade" ? gbp[y] : m === "metro" ? eur[y] : 1) +
      " × " +
      cpi[2024] +
      " ÷ " +
      cpi[y] +
      ". CPI estimates apply before 1913 and for 2026. Fiscal years use the year they end.</p>";
  let basis =
    m === "index"
      ? "<p>Ranks have no monetary unit.</p>"
      : controls +
        "<p>" +
        math +
        "</p>" +
        rates +
        "<p>" +
        ext(
          "https://www.minneapolisfed.org/about-us/monetary-policy/inflation-calculator/consumer-price-index-1800-",
          "Minneapolis Fed CPI",
        ) +
        " · " +
        ext(
          "https://www.measuringworth.com/datasets/exchangepound/",
          "L. H. Officer, MeasuringWorth GBP",
        ) +
        " · " +
        ext(
          "https://fred.stlouisfed.org/series/AEXUSEU",
          "Federal Reserve EUR",
        ) +
        "</p>";
  if (currencyOnly) return show("Display currency", basis);
  show(
    "Sources & methods",
    "<p>Offline snapshot · 13 December 2026</p>" +
      [m, ...Object.keys(layers).filter((k) => k !== m)]
        .map(
          (k) =>
            "<section><h3>" +
            layers[k][0] +
            " · " +
            span(k) +
            "</h3>" +
            (k === "fdi"
              ? ext(
                  "https://unctad.org/topic/investment/world-investment-report?tab=Annex+Table",
                  "UNCTAD · World Investment Report 2026",
                ) +
                ext(
                  "https://unctad.org/system/files/non-official-document/wir26_tab01.xlsx",
                  "01 · " + t("Destinations"),
                ) +
                ext(
                  "https://unctad.org/system/files/non-official-document/wir26_tab02.xlsx",
                  "02 · " + t("Origins"),
                )
              : "") +
            ext(layers[k][3], layers[k][2]) +
            "<p>" +
            layers[k][4] +
            "</p>" +
            (k === m
              ? btn("csv", icon(Download, 15) + " Export selection", "link")
              : "") +
            "</section>",
        )
        .join("") +
      "<section><h3>Currency</h3>" +
      basis +
      "</section><section><h3>Reading the globe</h3><p>Larger amounts produce wider, denser streams. Each map uses a fixed scale in 2024 USD across all years.</p><p>Density increases with absolute value on a nonlinear scale. Grains indicate direction, not individual payments. Only the largest routes animate. Use the export for the full selection. Missing records are never filled. Totals and rankings reflect coverage in the selected year.</p><p>The default globe steps from GDP per person to trade in 1827, FDI in 2005 and " +
      latestMeasure +
      " in 2026. A manually selected measure stays active within its coverage. City and industry filters stay in place. Double-click a country to check local coverage.</p><p>Modern boundaries from Natural Earth via world-atlas. Historical series use approximate markers and may span several political regimes. Present-day flags are geographic aids. Muted city names provide geographic context only. Metropolitan locations from " +
      ext("https://www.geonames.org/", "GeoNames") +
      " (CC BY 4.0). Maddison Project Database 2023 by Bolt and van Zanden, processed by Our World in Data.</p></section>",
  );
}
function pair(other) {
  const { mode: m, year: y, country: k, out } = state;
  let a = out ? k : other,
    b = out ? other : k;
  const original = m === "trade" ? "GBP" : "USD";
  let obs = years(m).map((yr) => {
    const r = data[m][yr].find(([from, to]) => from === a && to === b);
    if (!r) return [yr, null, null];
    const usd = ((r[2] * cpi[2024]) / cpi[yr]) * (m === "trade" ? gbp[yr] : 1);
    return [yr, r[2], usd];
  });
  let peak = Math.max(1, ...obs.map((r) => Math.abs(r[2])));
  function amt(v, c) {
    return v === null
      ? "—"
      : v.toLocaleString(locale(), {
          style: "currency",
          currency: c,
          maximumFractionDigits: 0,
        });
  }
  let html = "<p>" + layers[m][0] + " · " + span(m) + "</p>";
  html +=
    '<div class="graph" aria-label="Annual values in 2024 USD">' +
    obs
      .map(([yr, v, usd]) => {
        let height = Math.max(1, (Math.abs(usd) / peak) * 48);
        return btn(
          "year:" + yr,
          '<i style="height:' +
            height +
            "%;" +
            (usd < 0 ? "top:50%;background:var(--red)" : "bottom:50%") +
            '"></i>',
          (yr === y ? "here " : "") + (usd == null ? "missing" : ""),
          yr + " · " + amt(usd, "USD"),
        );
      })
      .join("") +
    '</div><div class="bounds"><span>' +
    obs[0][0] +
    "</span><span>2024 USD</span><span>" +
    obs.at(-1)[0] +
    "</span></div>";
  html +=
    "<p>Gaps indicate years outside the sample. Select a year to open it on the globe." +
    (m === "trade" ? " Historical CPI before 1913 is estimated." : "") +
    "</p>" +
    btn(
      "country:" + other,
      "Explore " + C[other][0] + icon(ChevronRight, 15),
      "link",
    ) +
    '<div class="pair head"><span>Year</span><span>Source ' +
    original +
    "</span><span>2024 USD</span></div>";
  for (let [yr, v, usd] of obs.reverse())
    if (v != null)
      html += btn(
        "year:" + yr,
        "<span>" +
          yr +
          "</span><span>" +
          amt(v, original) +
          "</span><span>" +
          amt(usd, "USD") +
          "</span>",
        "pair " + (yr === y ? "chosen" : ""),
      );
  show(C[a][0] + " → " + C[b][0], html);
}
function csv() {
  const m = state.mode;
  let fields = [
    "year",
    "layer",
    "area_or_origin",
    "partner_or_country",
    "source_value",
    "source_unit",
    "display_value",
    "display_unit",
    "source",
    "fiscal_end",
    "accession",
    "tag",
    "industry",
    "filing_city",
    "id",
    "partner_id",
    "rank_2026",
    "economics_rank_2026",
    "hq_city",
    "source_industry",
    "nearby_city",
  ];
  let values = rows.map(([a, b, v, end, acc, tag]) => [
    state.year,
    m,
    (m === "index"
      ? U[a]
      : m === "firms" || m === "public"
        ? F[a]
        : m === "metro"
          ? M[a]
          : C[a])[0],
    C[b]?.[0],
    v,
    {
      index: state.econ && !state.metro ? "economics rank" : "overall rank",
      trade: "GBP",
      metro: "EUR",
      pc: "2011 Int$ per person",
      gdp: "2011 Int$",
    }[m] || "USD",
    Math.round(v * factor * 100) / 100,
    unit,
    layers[m][3],
    end,
    acc,
    tag,
    F[a]?.[5].join("/"),
    SEC[a]?.[2],
    a,
    b,
    P[a]?.[6] ?? U[a]?.[4],
    U[a]?.[5],
    P[a]?.[2],
    P[a]?.[9],
    U[P[a]?.[8]]?.[0],
  ]);
  if (m === "fdi" && !state.country) {
    fields = [
      "year",
      "direction",
      "rank",
      "ISO3",
      "economy",
      "current_USD",
      "display_value",
      "display_unit",
      "UNCTAD_source",
      "source_row",
    ];
    values = items.map(([id, name, v, , , rank, line]) => [
      state.year,
      state.out ? "out" : "in",
      rank,
      id,
      name,
      v,
      v * factor,
      unit,
      "https://unctad.org/system/files/non-official-document/wir26_tab0" +
        (state.out ? 2 : 1) +
        ".xlsx",
      line,
    ]);
  }
  let blob = new Blob(
    [
      [fields, ...values]
        .map((r) =>
          r
            .map((v) => '"' + String(v ?? "").replaceAll('"', '""') + '"')
            .join(","),
        )
        .join("\r\n"),
    ],
    { type: "text/csv" },
  );
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "atlas-" + m + "-" + state.year + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function navigation(firms = false, metros = false, index = false) {
  $("#nav").innerHTML = [
    ["world", Globe, "Globe", !firms && !metros && !index && !network.active],
    [cityLayer, Building2, "Cities", metros || index],
    [companyLayer, Layers, "Companies", firms && !network.active],
    ["network", Network, "Industry map", network.active],
  ]
    .map(([key, i, txt, on]) =>
      btn("layer:" + key, icon(i, 18) + txt, on ? "on" : ""),
    )
    .join("");
}
const network = makeNetwork({ btn, icon, esc, show, external: ext });
function enterMap() {
  stop();
  network.enter();
  navigation();
}
function act(action) {
  let [key, ...args] = action.split(":");
  const arg = args.join(":");
  const searched = modal.open && !!$("#query") && !!$("#results .choice");
  if (modal.open) modal.close();
  if (key === "layer" && arg === "network") return enterMap();
  if (network.active) {
    if (key === "io") return network.action(arg);
    if (key === "home" || key === "layer") {
      network.leave();
    } else return network.action(key);
  }
  if (
    !["speed", "play", "zoom", "pause", "labels", "reset", "full"].includes(key)
  )
    stop();
  const { mode: m, country: k, path, city, firm, metro } = state;
  if (["group", "by", "firm"].includes(key)) {
    automaticFirm = false;
    auto = false;
  }
  switch (key) {
    case "home":
      state.year = 2025;
      change("fdi");
      auto = true;
      return;
    case "layer":
      change(
        arg === "world"
          ? state.year < 1827
            ? "pc"
            : state.year < 2005
              ? "trade"
              : "fdi"
          : arg,
      );
      auto = arg === "world";
      return;
    case "dir":
      state.out = !!+arg;
      break;
    case "by":
      state.byCity = arg === "1";
      state.byRank = arg === "2";
      break;
    case "year":
      return moveYear(+arg);
    case "prev":
      return moveYear(state.year - 1);
    case "next":
      return moveYear(state.year + 1);
    case "date":
      show(
        "Go to year",
        '<form><input type="number" id="year" required min="1800" max="2026" value="' +
          state.year +
          '"><button class="solid">Go</button></form><p>Choose a year from 1800 to 2026. The default globe shows GDP per person until 1826, trade from 1827, FDI from 2005 and ' +
          latestMeasure +
          " in 2026. Cities and industries retain their filters.</p>",
      );
      $("#year").select();
      $("form").onsubmit = (e) => {
        e.preventDefault();
        let y = +$("#year").value;
        modal.close();
        moveYear(y);
      };
      return;
    case "play":
      return timer ? stop() : play();
    case "speed":
      speed = speed === 4 ? 0.5 : speed * 2;
      $("#speed").textContent = speed + "×";
      if (timer) {
        stop();
        play(true);
      }
      return;
    case "zoom":
      return globe.zoom(+arg);
    case "pause":
      globe.pause();
      $("#pause").innerHTML = btn(
        "pause",
        icon(globe.playing ? Pause : Play),
        "",
        globe.playing ? "Pause particles" : "Start particles",
      );
      return;
    case "labels":
      $('[data-do="labels"]').classList.toggle("dim", !globe.toggleLabels());
      return;
    case "reset":
      return globe.fly();
    case "full":
      return document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen();
    case "layers":
      return show(
        "Choose a measure",
        Object.entries(layers)
          .map(([k, [name, i]]) =>
            btn(
              "layer:" + k,
              icon(i) + name + "<small>" + span(k) + "</small>",
              "choice " + (m === k ? "chosen" : ""),
            ),
          )
          .join("") +
          "<p>Each measure has its own coverage. Values are never combined across measures.</p>",
      );
    case "currency":
      return sources(true);
    case "real":
    case "original":
      state.real = key === "real";
      break;
    case "search":
      return picker();
    case "all":
      return picker(items);
    case "companies":
      return picker(
        rows.map(([id, c, v]) => [c, F[id][0], v, "firm:" + id, F[id][2]]),
      );
    case "sources":
      return sources();
    case "csv":
      return csv();
    case "close":
      return;
    case "econ":
      state.econ = arg === "1";
      break;
    case "near":
      change("public", { area: arg, byRank: true });
      globe.fly(U[arg].slice(2, 4), 5);
      return;
    case "corporate":
      change("public", { country: arg, byRank: true });
      globe.fly(loc(arg), 2);
      return;
    case "rankcountry":
      change("index", { country: arg });
      globe.fly(loc(arg), 2);
      return;
    case "index":
      change("index", { country: U[arg][1], metro: arg });
      globe.fly(U[arg].slice(2, 4), 5);
      return;
    case "filings":
      change("firms", { country: arg, byCity: true });
      globe.fly(loc(arg), 2);
      return;
    case "listed":
      change("public", { firm: arg });
      globe.fly(P[arg].slice(3, 5), 6);
      return;
    case "filing":
      change("firms", { firm: arg });
      globe.fly(SEC[arg].slice(3, 5), 6);
      return;
    case "sector":
      return change("public", { path: arg.split("/") });
    case "hq":
      change("public");
      return act("city:" + arg);
    case "seccity":
      change("firms");
      return act("city:" + arg);
    case "explore":
      return explore(arg);
    case "pair":
      return pair(arg);
    case "citylist":
      return change("firms", { byCity: true });
    case "metros":
      change("metro", { country: arg });
      globe.fly(loc(arg), 5);
      return;
    case "find":
      if (["metro", "firms", "public", "index"].includes(m)) change("fdi");
      return act("country:" + arg);
    case "country":
      if (m === "index" && rankedCountries.has(arg))
        return act("rankcountry:" + arg);
      if (["metro", "firms", "public", "index"].includes(m))
        return explore(arg);
      state.country = arg;
      if (m === "trade") {
        let src = data[m][state.year];
        state.out =
          !src.some((r) => r[1] === arg && r[2]) &&
          src.some((r) => r[0] === arg && r[2]);
      }
      globe.fly(loc(arg), 1.25);
      break;
    case "metro":
      change("metro", { country: M[arg][1], metro: arg });
      globe.fly(M[arg].slice(2, 4), 7);
      return;
    case "city": {
      let f = Object.values(F).find((z) => z[2] === arg);
      change(m === "public" ? "public" : "firms", {
        year: state.year,
        country: f[1],
        city: arg,
        path:
          (m === "public" || m === "firms") && !firm && !searched ? path : [],
      });
      globe.fly(f.slice(3, 5), 10);
      return;
    }
    case "path":
      return change("firms", { path: arg.split("/") });
    case "group":
      state.path.push(arg);
      break;
    case "firm":
      if (m !== "public" && m !== "firms") change(P[arg] ? "public" : "firms");
      state.firm = arg;
      globe.fly(F[arg].slice(3, 5), 7);
      break;
    case "back":
      if (firm) {
        state.firm = "";
        globe.fly(
          city ? F[firm].slice(3, 5) : k ? loc(k) : [33, -57],
          city ? 10 : k ? 2 : 1,
        );
      } else if (path.length) path.pop();
      else if (city) {
        state.city = "";
        state.byCity = true;
        globe.fly(loc(k), 2.2);
      } else if (state.area) {
        return act("index:" + state.area);
      } else if (metro) {
        state.metro = "";
        globe.fly(loc(k), 4);
      } else {
        reset();
        globe.fly(
          m === "metro" ? [50, 10] : undefined,
          m === "metro" ? 2.65 : 1,
        );
      }
      break;
  }
  render();
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-do]");
  if (b) act(b.dataset.do);
  else if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      modal.close();
  }
});
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    act("search");
  } else if (
    !modal.open &&
    e.target !== range &&
    !e.target.matches("#iyear,select") &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  )
    act(e.key === "ArrowLeft" ? "prev" : "next");
  else if (!modal.open && e.key === "Escape") act("back");
});
range.oninput = () => {
  stop();
  moveYear(+range.value);
};
$("#ticks").innerHTML = Array.from(
  { length: 227 },
  (_, i) =>
    `<i style="left:${(100 * i) / 226}%" class="${i % 25 === 0 || i === 226 ? "major" : i % 5 === 0 ? "medium" : ""}">${(i % 25 === 0 && i !== 225) || i === 226 ? "<span>" + (1800 + i) + "</span>" : ""}</i>`,
).join("");
$("#controls").innerHTML =
  btn("full", icon(Maximize), "", "Fullscreen") +
  "<div>" +
  btn("zoom:1.35", icon(Plus, 19), "", "Zoom in") +
  btn("zoom:0.74", icon(Minus, 19), "", "Zoom out") +
  "</div>" +
  btn("reset", icon(LocateFixed), "", "Recenter globe") +
  btn("labels", icon(Tag), "", "Toggle labels") +
  '<div id="pause">' +
  btn(
    "pause",
    icon(globe.playing ? Pause : Play),
    "",
    globe.playing ? "Pause particles" : "Start particles",
  ) +
  "</div>";
for (let i = 0; i < 11; i++)
  $("#mark").innerHTML +=
    '<ellipse cx="0" cy="0" rx="8.5" ry="17" stroke="currentColor" fill="none" stroke-width="1.25" transform="rotate(' +
    i * 16.36 +
    ')"/>';
installLanguages(C, () => {
  if (network.active) {
    navigation();
    network.redraw();
  } else render();
});
document.fonts.ready.then(() => {
  if (!network.active) render();
});
if (location.hash === "#globe") render();
else enterMap();
