import lexicon from "./lexicon.js";
const langs = ["en", "de", "ja", "zh", "pl"];
let lang = "en",
  strings = new Map();
export const locale = () => (lang === "en" ? "en-US" : lang);
const compact = new Map();
export function compactValue(value, places) {
  const key = lang + places;
  if (!compact.has(key))
    compact.set(
      key,
      new Intl.NumberFormat(locale(), {
        notation: "compact",
        maximumFractionDigits: places,
      }),
    );
  return compact.get(key).format(value);
}
const source = new WeakMap();
let summaries = [];
const lookup = (s) =>
  strings.get(s) ?? strings.get(s.charAt(0).toUpperCase() + s.slice(1));
function phrase(s) {
  if (!s.trim()) return s;
  const key = s.trim();
  const exact = lookup(key);
  if (exact) return s.replace(key, exact);
  if (key.length > 30)
    for (const [prefix, value] of summaries)
      if (key.startsWith(prefix)) return s.replace(key, value);
  const sections = key.split(/(\s*[·›→]\s*)/);
  if (sections.length > 1)
    return s.replace(
      key,
      sections.map((v, i) => (i % 2 ? v : phrase(v))).join(""),
    );
  for (const prefix of ["Top companies in", "All ranked cities in", "Explore"])
    if (key.startsWith(prefix + " "))
      return s.replace(
        key,
        t(prefix) + " · " + t(key.slice(prefix.length + 1)),
      );
  const parts = key.split(/(\s*[·›→]\s*|#?[\d.,]+(?:[–-]\d+)?)/);
  return s.replace(
    key,
    parts
      .map((p) =>
        lookup(p.trim()) ? p.replace(p.trim(), lookup(p.trim())) : p,
      )
      .join(""),
  );
}
export const t = (s) =>
  lang === "en" || typeof s !== "string" ? s : phrase(s);
function localize(node) {
  if (node.nodeType === 3) {
    if (
      !node.parentElement ||
      node.parentElement.closest("script,style,#lang,svg")
    )
      return;
    const prev = source.get(node);
    const original =
      prev && prev.last === node.data ? prev.original : node.data;
    const last = t(original);
    if (last !== original || prev) source.set(node, { original, last });
    if (node.data !== last) node.data = last;
  } else if (node.nodeType === 1) {
    if (node.matches("script,style,svg")) return;
    for (const name of ["title", "placeholder", "aria-label"]) {
      if (!node.hasAttribute(name)) continue;
      const attr = node.getAttributeNode(name);
      if (!source.has(attr)) source.set(attr, attr.value);
      attr.value = t(source.get(attr));
    }
    for (const child of node.childNodes) localize(child);
  }
}
export function installLanguages(countries, redraw) {
  const selector = document.getElementById("lang");
  const rows = lexicon
    .trim()
    .split("\n")
    .map((l) => l.split("|"));
  if (rows.some((r) => r.length !== langs.length))
    throw Error("Missing translation");
  const observer = new MutationObserver((records) => {
    for (const change of records)
      for (const child of change.addedNodes) localize(child);
  });
  function set(next) {
    observer.disconnect();
    lang = langs.includes(next) ? next : "en";
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
    selector.value = lang;
    document.getElementById("langShort").textContent =
      { zh: "中文", ja: "日本語" }[lang] || lang.toUpperCase();
    const names = new Intl.DisplayNames(locale(), { type: "region" });
    strings = new Map(rows.map((r) => [r[0], r[langs.indexOf(lang)]]));
    summaries = [...strings]
      .filter(([key]) => key.startsWith("~"))
      .map(([key, v]) => [key.slice(1), v]);
    for (const [name, , , code] of Object.values(countries))
      if (/^[A-Z]{2}$/.test(code)) strings.set(name, names.of(code));
    localize(document.body);
    if (lang !== "en")
      observer.observe(document.body, { subtree: true, childList: true });
  }
  let saved = "en";
  try {
    saved = localStorage.atlasLocale;
  } catch {}
  set(saved);
  selector.onchange = () => {
    set(selector.value);
    try {
      localStorage.atlasLocale = lang;
    } catch {}
    redraw();
  };
}
