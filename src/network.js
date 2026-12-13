import { routeSeed, stream, paintSand } from "./sand.js";
import { compactValue, t, locale } from "./language.js";
import { themes, paper, landscape, stamp as brushMark } from "./painting.js";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  ChevronRight,
  ChevronLeft,
  Play,
  Pause,
  Plus,
  Minus,
  Maximize,
  Scan,
  ChevronDown,
  Search,
  Database,
  Info,
  RotateCcw,
} from "lucide";
import {
  all,
  dates,
  layout,
  registry,
  sectors,
  sum,
  visible,
  economies,
} from "./sectors.js";
import { cpi } from "./prices.json";

const $ = (q) => document.querySelector(q),
  clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const start = dates[0],
  end = dates.at(-1),
  tiers = ["Sectors", "Groups", "Industries"];
const url = "https://www.rug.nl/ggdc/valuechain/wiod/wiod-2016-release?lang=en";
export function makeNetwork({ btn, icon, esc, show, external }) {
  const graph = $("#graph"),
    canvas = $("#threads"),
    context = canvas.getContext("2d");
  const pane = $("#industryPanel"),
    tip = $("#threadTip"),
    scrubber = $("#iyear");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let running = false,
    year = end,
    real = true,
    open = new Set(sectors.map((s) => s.id)),
    selected = null,
    pair = null,
    reverse = false,
    ego = false;
  let nodes = [],
    position = new Map(),
    edges = [],
    drawn = [],
    elements = new Map(),
    shown = [],
    zoom = 1,
    tx = 0,
    ty = 0,
    w = 0,
    h = 0,
    small = false;
  let tick = null,
    rate = 1,
    particles = !reduced,
    density = 2,
    hover = "",
    hot = null,
    grab = null,
    stamp = 0,
    elapsed = 0,
    frame = 0,
    lastTap = null;
  let posDirty = true;
  const drawing = $("#drawing");
  try {
    drawing.value = Object.hasOwn(themes, localStorage.atlasDrawing)
      ? localStorage.atlasDrawing
      : "ink";
  } catch {}
  let theme = drawing.value;
  const tone = (n) =>
    themes[theme]?.[Number((n.parent?.parent || n.parent || n).id.slice(1))] ||
    n.color;
  const texture = paper();
  function styleMap() {
    document.body.dataset.drawing = theme;
    document.body.classList.toggle("paper", theme !== "night");
    document.body.style.setProperty("--grain", texture);
  }
  drawing.onchange = () => {
    theme = drawing.value;
    try {
      localStorage.atlasDrawing = theme;
    } catch {}
    styleMap();
    landscape($("#landscape"), theme);
    refresh();
  };
  const usd = (v, y = year) => (real ? (v * cpi[2024]) / cpi[y] : v);
  function money(v, d = 1) {
    if (locale() !== "en") return "$" + compactValue(v, d);
    const n = Math.abs(v),
      u =
        n >= 1e12 ? 1e12 : n >= 1e9 ? 1e9 : n >= 1e6 ? 1e6 : n >= 1e3 ? 1e3 : 1;
    return (
      "$" +
      (n / u).toLocaleString(locale(), { maximumFractionDigits: d }) +
      { 1: "", 1000: "K", 1000000: "M", 1000000000: "B", 1000000000000: "T" }[u]
    );
  }
  const number = (v, d = 1) => money(usd(v), d);
  const b = (key, txt, cls = "", title = "") =>
    btn("io:" + key, txt, cls, title);
  const circle = (n) => '<i class="color" style="--c:' + tone(n) + '"></i>';
  function timerUI() {
    $("#ioTransport").innerHTML =
      b(
        "play",
        icon(tick ? Pause : Play, 19),
        "play",
        tick ? "Pause years" : "Play years",
      ) +
      b("prev", icon(ChevronLeft), "", "Previous year") +
      b("year", year, "year", "Go to year") +
      b("next", icon(ChevronRight), "", "Next year");
    scrubber.value = year;
    $("#iyears").style.setProperty(
      "--at",
      ((year - start) / (end - start)) * 100 + "%",
    );
    $("#iyears .imarks").innerHTML = dates
      .map((y, i) =>
        b("y-" + y, "<span>" + y + "</span>", y === year ? "current" : ""),
      )
      .join("");
    $("#ioSpeed").textContent = rate + "×";
  }
  function stop() {
    clearInterval(tick);
    tick = null;
    timerUI();
  }
  function play() {
    if (year === end) go(start);
    tick = setInterval(() => {
      if (year === end) stop();
      else go(year + 1);
    }, 1450 / rate);
    timerUI();
  }
  function go(y) {
    year = clamp(y, start, end);
    tip.hidden = true;
    hot = null;
    refresh();
  }
  function paintTools() {
    $("#tools").innerHTML =
      btn(
        "search",
        icon(Search, 18) + "<span>Search</span><kbd>⌘ K</kbd>",
        "search",
        "Search industries",
      ) +
      btn(
        "currency",
        (real ? "2024 USD" : "Current USD") + icon(ChevronDown, 15),
        "currency",
        "Display currency",
      ) +
      btn(
        "sources",
        icon(Database, 17) + "<span>Sources</span>",
        "",
        "Data sources",
      );
    $("#ioButtons").innerHTML =
      b("minus", icon(Minus), "", "Zoom out") +
      b("fit", icon(Scan), "", "Fit all industries") +
      b("plus", icon(Plus), "", "Zoom in") +
      b(
        "particles",
        icon(particles ? Pause : Play, 15),
        "",
        particles ? "Pause particles" : "Start particles",
      ) +
      b("full", icon(Maximize, 16), "", "Fullscreen");
    $("#density").innerHTML = ["Fewer", "Balanced", "More"]
      .map((l, i) => b("d-" + (i + 1), l, i + 1 === density ? "chosen" : ""))
      .join("");
  }
  function reset() {
    zoom = 1;
    tx = ty = 0;
    posDirty = true;
  }
  function clear() {
    selected = pair = null;
    ego = false;
    reverse = false;
    hot = null;
    hover = "";
    tip.hidden = true;
  }
  function setTier(t) {
    clear();
    reset();
    open = new Set(
      [...registry.values()].filter((n) => n.depth < t).map((n) => n.id),
    );
    rebuild();
  }
  function reveal(n) {
    let p = n.parent;
    while (p) {
      open.add(p.id);
      p = p.parent;
    }
    open.delete(n.id);
  }
  function pick(n) {
    selected = n;
    pair = null;
    reverse = false;
    ego = false;
    refresh();
  }
  function drill(n) {
    if (n.children.length) {
      // Keep previously opened parents expanded, including those in other sectors.
      open.add(n.id);
      n.children.forEach((c) => open.delete(c.id));
      clear();
      reset();
      rebuild();
      if (!reduced)
        for (const child of n.children)
          elements.get(child.id).animate(
            [
              { opacity: 0, scale: ".6" },
              { opacity: 1, scale: "1" },
            ],
            { duration: 350 },
          );
    } else {
      const already = ego && selected === n;
      clear();
      selected = n;
      ego = !already;
      reset();
      refresh();
    }
  }
  function lookup(id) {
    const n = registry.get(id);
    clear();
    reveal(n);
    selected = n;
    reset();
    rebuild();
  }
  function collapse() {
    const p = selected.parent;
    open.delete(p.id);
    clear();
    selected = p;
    reset();
    rebuild();
  }
  function rebuild() {
    nodes = visible(open);
    tip.hidden = true;
    hover = "";
    hot = null;
    lastTap = null;
    $("#industryNodes").innerHTML = nodes
      .map(
        (n) =>
          '<button class="industryNode" data-id="' +
          n.id +
          '" aria-label="' +
          esc(n.name) +
          '" style="--c:' +
          tone(n) +
          '"><i></i><span>' +
          esc(n.name) +
          "</span></button>",
      )
      .join("");
    elements = new Map(
      [...document.querySelectorAll(".industryNode")].map((e) => [
        e.dataset.id,
        e,
      ]),
    );
    resize();
    refresh();
  }
  function resize() {
    if (!running) return;
    graph.classList.toggle("dense", nodes.length > 35);
    landscape($("#landscape"), theme);
    w = graph.clientWidth;
    h = graph.clientHeight;
    small = w < 600;
    const d = Math.min(2, devicePixelRatio);
    canvas.width = w * d;
    canvas.height = h * d;
    context.setTransform(d, 0, 0, d, 0, 0);
    position = layout(nodes, w, h, small);
    posDirty = true;
    if (nodes.length) styleNodes();
  }
  function styleNodes() {
    const max = Math.max(1, ...nodes.map((n) => sum(n.leaves, all, end)));
    for (const n of nodes) {
      const el = elements.get(n.id);
      el.style.setProperty("--c", tone(n));
      if (theme !== "night")
        el.style.setProperty("--stamp", brushMark(n.leaves[0], tone(n), theme));
      const size = Math.pow(sum(n.leaves, all, year) / max, 0.4);
      const dia =
        (small ? 5 : 7) + (nodes.length > 35 ? 15 : small ? 16 : 31) * size;
      el.style.setProperty("--dia", dia + "px");
      el.classList.toggle(
        "picked",
        selected === n || pair?.to === n || pair?.from === n,
      );
      el.classList.toggle(
        "muted",
        !!selected &&
          selected !== n &&
          !drawn.some((e) => e.from === n || e.to === n),
      );
    }
    posDirty = true;
  }
  function refresh() {
    edges = [];
    for (const from of nodes)
      for (const to of nodes) {
        if (from === to) continue;
        const v = sum(from.leaves, to.leaves, year);
        if (v > 0) edges.push({ from, to, v });
      }
    edges.sort((a, b) => b.v - a.v);

    if (pair)
      pair =
        edges.find((e) => e.from === pair.from && e.to === pair.to) || null;
    const rank = edges.filter(
      (e) => !selected || (reverse ? e.to : e.from) === selected,
    );
    if (pair) drawn = [pair];
    else if (selected) {
      drawn = rank.slice(0, [0, 4, 8, 18][density]);
      if (ego)
        drawn = drawn.concat(
          edges
            .filter((e) => (reverse ? e.from : e.to) === selected)
            .slice(0, 5),
        );
    } else {
      const count = [0, 1, 3, 6][density];
      drawn = nodes.flatMap((n) =>
        edges.filter((e) => e.from === n).slice(0, count),
      );
    }
    styleNodes();
    panel(rank);
    paintTools();
    timerUI();
  }
  function trend(y) {
    if (pair) return sum(pair.from.leaves, pair.to.leaves, y);
    const inside = (n) => sum(n.leaves, n.leaves, y);
    if (selected)
      return (
        (reverse
          ? sum(all, selected.leaves, y)
          : sum(selected.leaves, all, y)) - inside(selected)
      );
    return sum(all, all, y) - nodes.reduce((s, n) => s + inside(n), 0);
  }
  function flowRow(e) {
    const { from, to, v } = e;
    const a = selected ? (reverse ? from : to) : from;
    return b(
      "edge-" + from.id + "_" + to.id,
      circle(a) +
        "<span>" +
        esc(a.name) +
        (selected ? "" : " " + icon(ArrowRight, 12) + " " + esc(to.name)) +
        "</span><b>" +
        number(v) +
        "</b>",
      "flowRow",
      from.name + " → " + to.name + " · " + number(v, 2),
    );
  }
  function panel(rank) {
    const tier = nodes.every((n) => n.depth === nodes[0].depth)
      ? nodes[0].depth
      : -1;
    const heading = pair
      ? pair.from.name + " → " + pair.to.name
      : selected
        ? selected.name
        : "Industry map";
    const series = dates.map((y) => usd(trend(y), y)),
      max = Math.max(1, ...series);
    const label = pair
      ? "Estimated spending"
      : selected
        ? reverse
          ? "Sales to other industries"
          : "Purchases from other industries"
        : "Inter-industry purchases";
    const lineage = selected
      ? [selected.parent?.parent?.name, selected.parent?.name, selected.code]
          .filter(Boolean)
          .join(" › ")
      : "";
    let html =
      (selected || pair
        ? b(
            "back",
            icon(ArrowLeft, 14) +
              (pair && selected ? "Back to industry" : "All connections"),
            "back",
          )
        : "") +
      "<h1>" +
      esc(heading) +
      "</h1>" +
      '<div class="scope">' +
      (selected ? esc(lineage || "Sector") : "43 economies · 2000–2014") +
      "</div>" +
      '<div class="tabs">' +
      tiers.map((t, i) => b("tier-" + i, t, tier === i ? "on" : "")).join("") +
      "</div>";
    if (!selected && tier < 0)
      html += b("tier-1", icon(RotateCcw, 14) + " Reset mixed levels", "link");
    if (selected && !pair) {
      html +=
        '<div class="branch">' +
        b(
          "drill",
          selected.children.length
            ? "Expand " +
                selected.children.length +
                (selected.depth === 0 ? " groups" : " industries")
            : ego
              ? "Exit focus"
              : "Show both directions",
          "link",
        ) +
        (selected.parent
          ? b("collapse", icon(ArrowLeft, 13) + " Parent", "link")
          : "") +
        "</div>";
      html +=
        '<div class="tabs">' +
        b("buy", "Purchases", reverse ? "" : "on") +
        b("sell", "Sales", reverse ? "on" : "") +
        "</div>";
    }
    html +=
      '<div class="stat"><div class="caption">' +
      label +
      b("source", icon(Info, 14), "", "How to read the map") +
      '</div><div class="value">' +
      money(series[year - start], 2) +
      '</div><div class="caption">' +
      year +
      " · " +
      (real ? "Constant 2024 USD" : "Current USD") +
      "</div></div>";
    html +=
      '<div class="ioChart">' +
      series
        .map((v, i) =>
          b(
            "y-" + dates[i],
            '<i style="height:' + Math.max(1, (v / max) * 100) + '%"></i>',
            dates[i] === year ? "current" : "",
            dates[i] + " · " + money(v, 2),
          ),
        )
        .join("") +
      '</div><div class="bounds"><span>2000</span><span>2014</span></div>';
    if (pair) {
      const back = edges.find((e) => e.from === pair.to && e.to === pair.from);
      html +=
        '<div class="listTitle">Buyer & supplier</div>' +
        [pair.from, pair.to]
          .map((n, i) =>
            b(
              "pick-" + n.id,
              circle(n) +
                esc(n.name) +
                "<b>" +
                (i ? "Supplier" : "Buyer") +
                "</b>",
              "flowRow",
            ),
          )
          .join("");
      if (back)
        html += b(
          "edge-" + back.from.id + "_" + back.to.id,
          "Reverse flow · " + number(back.v, 2) + " " + icon(ArrowRight, 14),
          "link",
        );
    } else {
      html +=
        '<div class="listTitle">' +
        (selected
          ? reverse
            ? "Largest buyers"
            : "Largest suppliers"
          : "Largest flows") +
        b("all", "View all " + icon(ChevronRight, 13), "link") +
        "</div>";
      html +=
        rank
          .slice(0, selected ? 4 : 5)
          .map(flowRow)
          .join("") || "<p>No recorded flows in this direction.</p>";
      if (selected?.code)
        html += '<p class="ioDesc">' + esc(selected.description) + "</p>";
    }
    html +=
      '<div class="source">' +
      b("source", "WIOD · 2016 release " + icon(Info, 13)) +
      b("csv", icon(Download, 16), "", "Download displayed breakdown") +
      "</div>";
    if (pane.querySelector("h1")?.textContent !== heading) pane.scrollTop = 0;
    pane.innerHTML = html;
    $("#ioSummary").textContent =
      nodes.length + " nodes · " + drawn.length + " flows shown";
  }
  function paths() {
    const scale = zoom;
    shown = [];
    for (const n of nodes) {
      const p = position.get(n.id);
      const x = (p.x - w / 2) * scale + w / 2 + tx,
        y = (p.y - h / 2) * scale + h / 2 + ty;
      const el = elements.get(n.id);
      p.sx = x;
      p.sy = y;
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.classList.remove("tiny");
    }
    // Prefer the larger buyers on compact screens. Selection, hover and zoom reveal hidden labels.
    if ((small || h < 385 || w < 790) && nodes.length > 12) {
      const ranked = nodes
        .map((n) => ({
          n,
          el: elements.get(n.id),
          size: sum(n.leaves, all, end),
        }))
        .sort((a, b) => b.size - a.size);
      const keep = [],
        clip = graph.getBoundingClientRect();
      const boxes = ranked.map(({ el }) =>
        el.querySelector("span").getBoundingClientRect(),
      );
      ranked.forEach(({ el }, i) => {
        const r = boxes[i];
        if (
          !el.classList.contains("picked") &&
          (r.bottom > clip.bottom ||
            r.left < clip.left ||
            r.right > clip.right ||
            keep.some(
              (k) =>
                k.left < r.right + 4 &&
                k.right > r.left - 4 &&
                k.bottom > r.top - 3 &&
                k.top < r.bottom + 3,
            ) ||
            ranked.some(({ n }) => {
              const { sx, sy } = position.get(n.id);
              return (
                sx + clip.left > r.left - 7 &&
                sx + clip.left < r.right + 7 &&
                sy + clip.top > r.top - 6 &&
                sy + clip.top < r.bottom + 7
              );
            }))
        )
          el.classList.add("tiny");
        else keep.push(r);
      });
    }
    const main =
      hover && !pair && !selected
        ? edges
            .filter((e) => e.from.id === hover || e.to.id === hover)
            .slice(0, 9)
        : [];
    const subset = drawn.concat(main.filter((e) => !drawn.includes(e)));

    for (const e of subset) {
      let a = position.get(e.from.id),
        b = position.get(e.to.id),
        x = a.sx,
        y = a.sy,
        dx = b.sx - x,
        dy = b.sy - y;

      const offset =
        0.17 + ((e.from.leaves[0] * 7 + e.to.leaves[0] * 11) % 10) * 0.017;
      const curve = new Path2D();
      curve.moveTo(x, y);
      const points = [];
      for (let j = 0; j <= 80; j++) {
        const t = j / 80,
          k = 2 * offset * t * (1 - t);
        const dry =
          theme === "ink"
            ? 0.55 * Math.sin(t * 21 + offset * 68) * Math.sin(Math.PI * t)
            : 0;
        let px = x + dx * t - dy * k + dry,
          py = y + dy * t + dx * k + dry * 0.7;
        curve.lineTo(px, py);
        points.push([px, py]);
      }
      const flow = stream(
        points,
        (e.v * cpi[2024]) / cpi[year],
        routeSeed(e.from.id + ">" + e.to.id),
        true,
        small,
      );
      if (flow) shown.push({ e, curve, points, flow });
    }
    posDirty = false;
  }
  function loop(now) {
    if (!running) return;
    frame = requestAnimationFrame(loop);
    if (!posDirty && (!particles || now - stamp < 25)) return;
    if (particles) elapsed += Math.min(0.08, (now - stamp) / 1000);
    stamp = now;
    if (posDirty) paths();
    const g = context;
    g.clearRect(0, 0, w, h);
    for (const { e, curve, flow } of shown) {
      const weight = flow.strength;
      const highlight =
        hot === e || hover === e.from.id || hover === e.to.id || !!pair;
      const dim = !highlight && (hover || hot);
      const ink = theme === "ink";
      g.strokeStyle = tone(e.from);
      g.lineWidth = flow.width;
      g.globalAlpha = dim ? 0.015 : 0.024 + weight * 0.105;
      g.stroke(curve);
      g.globalAlpha = dim ? 0.085 : highlight ? 0.88 : 0.26 + weight * 0.42;
      g.lineWidth = 0.39 + 1.23 * weight + (highlight ? 0.52 : 0);
      g.stroke(curve);
      paintSand(
        g,
        flow,
        elapsed,
        ink ? "#ad3019" : tone(e.from),
        dim ? 0.08 : highlight ? 0.97 : ink ? 0.71 : 0.87,
        highlight,
      );
    }
    g.globalAlpha = 1;
  }
  function showTip(e, txt) {
    tip.textContent = txt;
    tip.hidden = false;
    const rect = graph.getBoundingClientRect();
    tip.style.left =
      clamp(e.clientX - rect.left + 14, 4, w - tip.offsetWidth - 5) + "px";
    tip.style.top =
      clamp(e.clientY - rect.top - 49, 4, h - tip.offsetHeight - 5) + "px";
  }
  function detect(e) {
    const rect = graph.getBoundingClientRect(),
      x = e.clientX - rect.left,
      y = e.clientY - rect.top;
    let dist = 5,
      hit = null;
    for (const line of shown)
      for (const [a, b] of line.points) {
        const d = (x - a) ** 2 + (y - b) ** 2;
        if (d < dist * dist) {
          hit = line.e;
          dist = Math.sqrt(d);
        }
      }
    return hit;
  }
  function zoomTo(z, x = w / 2, y = h / 2) {
    z = clamp(z, 0.75, 4);
    tx = x - w / 2 - ((x - w / 2 - tx) * z) / zoom;
    ty = y - h / 2 - ((y - h / 2 - ty) * z) / zoom;
    zoom = z;
    posDirty = true;
  }
  graph.onwheel = (e) => {
    e.preventDefault();
    const rect = graph.getBoundingClientRect();
    zoomTo(
      zoom * Math.exp(-clamp(e.deltaY, -150, 150) * 0.002),
      e.clientX - rect.left,
      e.clientY - rect.top,
    );
  };
  graph.onpointerdown = (e) => {
    if (e.button !== 0) return;
    const id = e.target.closest("[data-id]")?.dataset.id;
    const p = position.get(id);
    grab = {
      id,
      x: e.clientX,
      y: e.clientY,
      ox: p ? p.x : tx,
      oy: p ? p.y : ty,
      moved: false,
    };
    e.target.setPointerCapture(e.pointerId);
    tip.hidden = true;
  };
  graph.onpointermove = (e) => {
    if (grab) {
      const dx = e.clientX - grab.x,
        dy = e.clientY - grab.y;
      if (Math.hypot(dx, dy) > 5) grab.moved = true;
      if (grab.moved) {
        if (grab.id) {
          let p = position.get(grab.id);
          p.x = grab.ox + dx / zoom;
          p.y = grab.oy + dy / zoom;
        } else {
          tx = grab.ox + dx;
          ty = grab.oy + dy;
        }
        posDirty = true;
      }
      return;
    }
    if (e.pointerType === "touch") return;
    const id = e.target.closest("[data-id]")?.dataset.id;
    const edge = id ? null : detect(e);
    if ((id || "") !== hover || edge !== hot) posDirty = true;
    hover = id || "";
    hot = edge;
    graph.style.cursor = id || edge ? "pointer" : "grab";
    if (id) {
      const n = registry.get(id);
      showTip(
        e,
        n.name + " · All inputs " + number(sum(n.leaves, all, year), 2),
      );
    } else if (edge)
      showTip(
        e,
        edge.from.name + " → " + edge.to.name + " · " + number(edge.v, 2),
      );
    else tip.hidden = true;
  };
  graph.onpointerleave = () => {
    hover = "";
    hot = null;
    tip.hidden = true;
    posDirty = true;
  };
  graph.onpointercancel = () => (grab = null);
  graph.onpointerup = (e) => {
    if (!grab) return;
    const { id, moved } = grab;
    grab = null;
    if (moved) return;
    if (id) {
      const n = registry.get(id),
        now = Date.now();
      if (lastTap?.id === id && now - lastTap.time < 475) {
        lastTap = null;
        drill(n);
      } else {
        lastTap = { id, time: now };
        if (selected !== n || pair || !ego) pick(n);
      }
    } else {
      const edge = detect(e);
      if (edge) {
        pair = edge;
        refresh();
      } else {
        clear();
        refresh();
      }
    }
  };
  graph.onkeydown = (e) => {
    const id = e.target.closest("[data-id]")?.dataset.id;
    if (!id || !["Enter", " "].includes(e.key)) return;
    e.preventDefault();
    if (e.key === "Enter") drill(registry.get(id));
    else pick(registry.get(id));
  };
  function csv() {
    const header = [
      "year",
      "buyer",
      "supplier",
      "buyer_codes",
      "supplier_codes",
      "current_USD",
      "constant_2024_USD",
      "unit_source",
    ];
    const rows = edges.filter((e) =>
      pair
        ? pair === e
        : !selected ||
          (reverse ? e.to : e.from) === selected ||
          (ego && (e.from === selected || e.to === selected)),
    );
    const data = rows.map(({ from, to, v }) => [
      year,
      from.name,
      to.name,
      ...[from, to].map((n) =>
        n.leaves.map((i) => registry.get("i" + i).code).join("|"),
      ),
      v,
      Math.round((v * cpi[2024]) / cpi[year]),
      "WIOD NIOT 2016",
    ]);
    const blob = new Blob(
      [
        [header, ...data]
          .map((r) =>
            r.map((s) => '"' + String(s).replaceAll('"', '""') + '"').join(","),
          )
          .join("\r\n"),
      ],
      { type: "text/csv" },
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "industry-purchases-" + year + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  function filter(lines) {
    stop();
    const choices = lines
      ? edges.filter((e) => !selected || (reverse ? e.to : e.from) === selected)
      : [...registry.values()];
    show(
      lines ? "Purchases in " + year : "Find an industry",
      '<input id="query" placeholder="' +
        (lines ? "Buyer or supplier" : "Name or WIOD code") +
        '" aria-label="Filter results"><div id="results"></div>',
    );
    const q = $("#query");
    const update = () => {
      const term = q.value.trim().toLowerCase();
      $("#results").innerHTML =
        choices
          .filter((n) =>
            (lines
              ? [n.from.name, n.to.name, t(n.from.name), t(n.to.name)].join(" ")
              : [n.name, t(n.name), n.code, n.description].join(" ")
            )
              .toLowerCase()
              .includes(term),
          )
          .sort((a, b) =>
            lines
              ? 0
              : Number(
                  [b.name, t(b.name), b.code].some(
                    (x) => x?.toLowerCase() === term,
                  ),
                ) -
                Number(
                  [a.name, t(a.name), a.code].some(
                    (x) => x?.toLowerCase() === term,
                  ),
                ),
          )
          .map((n) =>
            lines
              ? flowRow(n)
              : b(
                  "find-" + n.id,
                  circle(n) +
                    esc(n.name) +
                    "<small>" +
                    tiers[n.depth] +
                    (n.code ? " · " + n.code : "") +
                    "</small>",
                  "choice",
                ),
          )
          .join("") || "<p>No matches</p>";
    };
    q.oninput = update;
    q.onkeydown = (e) => {
      if (e.key === "Enter") $("#results button")?.click();
    };
    q.focus();
    update();
  }
  function info() {
    stop();
    show(
      "Industry map",
      "<h3>Reading the lines</h3><p>Larger amounts produce wider, denser streams. Each map uses a fixed scale in 2024 USD across all years.</p><p>Particles move from the purchasing industry to its supplier. These estimates cover intermediate spending. The tables do not track individual transfers. The line takes its colour from the buyer. Choose Night atlas for the clearest separation between sector colours. Node size follows total input purchases, including internal use. The sidebar counts only purchases between distinct visible nodes, so its total changes when you expand a group.</p><h3>What is included</h3><p>" +
        external(url, "World Input-Output Database, 2016 release") +
        " · Annual national tables, 2000–2014. Domestic and imported inputs are summed across 43 buyer economies. Final demand and exports are excluded. Values start in current USD and use the " +
        external(
          "https://www.minneapolisfed.org/about-us/monetary-policy/inflation-calculator/consumer-price-index-1800-",
          "US CPI",
        ) +
        " for 2024 dollars.</p><p>" +
        economies.join(" · ") +
        "</p><h3>How the map works</h3><p>The 56 WIOD activities are grouped into 9 sectors and 24 groups for this atlas. Related nodes pull together based on their two-way purchase shares over the full period. Spacing also makes room for labels. Positions stay fixed as the year changes.</p><p>Double-click or double-tap to expand a branch. At the finest level, double-click to show suppliers and buyers. Select a line for its history. Drag a node to move it. Fit restores the layout. Use Space to select a focused node and Enter to expand it.</p><p>Fewer, Balanced and More show up to 1, 3 or 6 suppliers per buyer. View all and the CSV include every nonzero link in the selection.</p>",
    );
  }
  function action(key) {
    if (key === "close") return;
    if (key === "search") return filter(false);
    if (key === "sources" || key === "source") return info();
    if (key === "currency") {
      stop();
      show(
        "Display currency",
        b("real", "Constant 2024 USD", "choice " + (real ? "chosen" : "")) +
          b("nominal", "Current USD", "choice " + (!real ? "chosen" : "")) +
          "<p>Constant dollars use the US consumer price index to adjust the values for inflation.</p>",
      );
      return;
    }
    if (key === "play") return tick ? stop() : play();
    if (key === "speed") {
      rate = rate === 4 ? 0.5 : rate * 2;
      if (tick) {
        stop();
        play();
      } else timerUI();
      return;
    }
    if (key === "next" || key === "prev" || key.startsWith("y-")) {
      stop();
      return go(
        key === "next" ? year + 1 : key === "prev" ? year - 1 : +key.slice(2),
      );
    }
    if (key === "year") {
      stop();
      show(
        "Select year",
        '<div class="ioYearGrid">' +
          dates
            .map((y) => b("y-" + y, y, y === year ? "chosen" : ""))
            .join("") +
          "</div>",
      );
      return;
    }
    if (key === "full")
      return document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen();
    if (key === "real" || key === "nominal") {
      real = key === "real";
      return refresh();
    }
    if (key === "all") return filter(true);
    if (key === "csv") return csv();
    if (key === "fit") {
      reset();
      resize();
      return;
    }
    if (key === "plus" || key === "minus")
      return zoomTo(zoom * (key === "plus" ? 1.25 : 0.8));
    if (key === "particles") {
      particles = !particles;
      paintTools();
      posDirty = true;
      return;
    }
    if (key.startsWith("tier-")) return setTier(+key.at(-1));
    if (key.startsWith("d-")) density = +key.at(-1);
    if (key.startsWith("edge-")) {
      const [a, z] = key.slice(5).split("_");
      pair = edges.find((e) => a === e.from.id && z === e.to.id);
    }
    if (key.startsWith("find-")) return lookup(key.slice(5));
    if (key.startsWith("pick-")) return pick(registry.get(key.slice(5)));
    if (key === "buy" || key === "sell") {
      reverse = key === "sell";
      ego = false;
    }
    if (key === "back") {
      if (pair) pair = null;
      else if (selected) clear();
      else return setTier(1);
    }
    if (key === "collapse") return collapse();
    if (key === "drill") return drill(selected);
    refresh();
  }
  scrubber.oninput = () => {
    const value = +scrubber.value;
    stop();
    go(value);
  };
  new ResizeObserver(resize).observe(graph);
  return {
    get active() {
      return running;
    },
    enter() {
      if (running) return;
      running = true;
      document.body.classList.add("network");
      styleMap();
      $("#notice").hidden = true;
      rebuild();
      frame = requestAnimationFrame(loop);
    },
    leave() {
      if (!running) return;
      running = false;
      stop();
      cancelAnimationFrame(frame);
      document.body.classList.remove("network", "paper");
      delete document.body.dataset.drawing;
    },
    redraw: rebuild,
    action,
  };
}
