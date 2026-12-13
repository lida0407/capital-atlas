import { readdirSync, lstatSync, existsSync } from "node:fs";
import { join } from "node:path";
const file = "Capital Atlas.html";
const paths = [
  "raw",
  "Films",
  "src",
  "scripts",
  "node_modules",
  "Preview.png",
  "FDI Top 100.csv",
  "README.md",
  "package.json",
  "package-lock.json",
  ".gitignore",
  ".ruff_cache",
];
function bytes(path) {
  if (!existsSync(path)) return 0;
  const stat = lstatSync(path);
  if (stat.isDirectory())
    return readdirSync(path).reduce(
      (sum, name) => sum + bytes(join(path, name)),
      0,
    );
  return Math.max(stat.size, stat.blocks * 512);
}
export function checkSize(output = bytes(file)) {
  const size = paths.reduce((sum, path) => sum + bytes(path), output);
  console.log(
    "Atlas workspace including raw files, dependencies, films and offline HTML",
    size.toLocaleString("en-US"),
    "bytes",
  );
  if (size > 1_000_000_000)
    throw Error("Capital Atlas would exceed the 1 GB disk budget.");
}
