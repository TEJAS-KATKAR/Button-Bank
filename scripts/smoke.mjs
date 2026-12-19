// A quick check of the built site, run in CI after the build check:
//   node scripts/smoke.mjs
// It loads website/catalog.js the way the page does and confirms that the
// page, the data and the files they point at agree. No browser or dependencies.

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(root, "website");
const read = (p) => readFileSync(join(site, p), "utf8");
const errors = [];

const context = { window: {} };
vm.runInNewContext(read("catalog.js"), context, { filename: "catalog.js" });
const { buttons, categories, retired = [] } = context.window.BUTTON_BANK || {};
if (!Array.isArray(buttons) || !Array.isArray(categories)) {
  console.error("catalog.js did not define window.BUTTON_BANK with buttons and categories");
  process.exit(1);
}
const byId = new Map(buttons.map((b) => [b.id, b]));

// every tile on the page has data, and every button has a tile
const page = read("index.html");
const tiles = [...page.matchAll(/<li class="item[^"]*" data-id="([^"]+)"/g)].map((m) => m[1]);
for (const id of tiles) if (!byId.has(id)) errors.push(`index.html has a tile for ${id}, which catalog.js does not know`);
for (const b of buttons) if (!tiles.includes(b.id)) errors.push(`${b.id} is in catalog.js but has no tile in index.html`);
if (new Set(tiles).size !== tiles.length) errors.push("index.html has a tile twice");

// every button belongs to a category, and old part numbers lead somewhere
const dirs = new Set(categories.map((c) => c.dir));
for (const b of buttons) if (!dirs.has(b.category)) errors.push(`${b.id} is in unknown category ${b.category}`);
for (const r of retired) if (!byId.has(r.see)) errors.push(`retired ${r.id} points to ${r.see}, which does not exist`);

// each category's code file exists and holds the HTML and CSS of every
// button in that category, and nothing else
for (const cat of categories) {
  const file = (cat.codeUrl || "").split("?")[0];
  if (!file || !existsSync(join(site, file))) { errors.push(`${cat.dir}: code file ${cat.codeUrl} does not exist`); continue; }
  const code = JSON.parse(read(file));
  const ids = buttons.filter((b) => b.category === cat.dir).map((b) => b.id);
  for (const id of ids) {
    if (typeof code[id]?.html !== "string" || typeof code[id]?.css !== "string") errors.push(`${file} has no HTML and CSS for ${id}`);
  }
  for (const id of Object.keys(code)) if (!ids.includes(id)) errors.push(`${file} has code for ${id}, which is not in ${cat.dir}`);
}

// every source link on the site points at a real file
for (const b of buttons) if (!existsSync(join(root, b.file))) errors.push(`${b.id} links to ${b.file}, which does not exist`);

// every local file the pages load exists
const local = (html, base) => [...html.matchAll(/(?:src|href)="([^"#:?]+)(?:\?[^"]*)?"/g)]
  .map((m) => m[1])
  .filter((p) => !p.startsWith("//"))
  .map((p) => (p.startsWith(base) ? p.slice(base.length) : p));
for (const p of local(page, "")) if (!existsSync(join(site, p))) errors.push(`index.html loads ${p}, which does not exist`);
for (const p of local(read("404.html"), "/Button-Bank/")) if (!existsSync(join(site, p))) errors.push(`404.html loads ${p}, which does not exist`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`OK: ${tiles.length} tiles, ${buttons.length} buttons, ${retired.length} retired part numbers, all files present.`);
