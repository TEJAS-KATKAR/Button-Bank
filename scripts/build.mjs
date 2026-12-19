// Builds the Button Bank catalog from buttons/<category>/<nn-slug>.html.
//
//   node scripts/build.mjs          write the generated files below
//   node scripts/build.mjs --check  fail if any of them is out of date (used in CI)
//
// It writes: website/catalog.js (every button's name, note and tags) and
// website/catalog/<category>.json (each category's HTML and CSS), the
// pre-rendered tiles, filters and counts in website/index.html (with each
// asset URL versioned by its content), and the README catalog and count badge.
//
// Each button file is self-contained: a metadata comment, one <style> block and
// the markup. Every button is linted first (scripts/lint.mjs).

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { createHash } from "node:crypto";
import { lintButton, lintCatalog } from "./lint.mjs";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");

const categories = [
  { dir: "material", code: "MT", title: "Material", blurb: "Borrowed from objects: paper, ink, brass, tape." },
  { dir: "hardware", code: "HW", title: "Hardware", blurb: "Switches, keys and controls from machines and old desktops." },
  { dir: "controls", code: "CT", title: "Dials and sliders", blurb: "Knobs, faders and slides that act like buttons." },
  { dir: "dark", code: "DK", title: "Dark surfaces", blurb: "Made for dark interfaces, with no neon." },
  { dir: "paper", code: "PR", title: "Print and paper", blurb: "Printers, folders and carbon copies." },
  { dir: "games", code: "GM", title: "Game and retro UI", blurb: "Cartridges, pads and face buttons." },
  { dir: "type", code: "TY", title: "Typographic", blurb: "No fill. The type does the work." },
  { dir: "brutalist", code: "BR", title: "Brutalist", blurb: "Hard edges, plain fonts, instant state changes." },
  { dir: "loading", code: "LD", title: "Loading and progress", blurb: "Busy, progress and done, shown on the button itself." },
  { dir: "forms", code: "FM", title: "Form submit", blurb: "Errors, success and disabled states that say what happened." },
  { dir: "files", code: "FL", title: "Files and upload", blurb: "Picking, dropping and uploading files." },
  { dir: "account", code: "AC", title: "Account and sign-in", blurb: "Passkeys, passwords and knowing which account you are in." },
  { dir: "calendar", code: "CL", title: "Calendar and dates", blurb: "Picking a day and a time." },
  { dir: "destructive", code: "DX", title: "Destructive confirm", blurb: "Ways to make deleting hard to do by accident." },
  { dir: "commerce", code: "CM", title: "Pricing and checkout", blurb: "Buying buttons that show the price and the progress." },
  { dir: "rating", code: "RT", title: "Rating and feedback", blurb: "Scores and answers with their meaning written out." },
  { dir: "micro", code: "MI", title: "Micro-interactions", blurb: "Small, specific replies to a press or a hover." },
  { dir: "notify", code: "NT", title: "Notification actions", blurb: "Snooze, mark as read, and asking first." },
  { dir: "toggle", code: "TG", title: "Toggles", blurb: "On and off, with the state shown in more than colour." },
  { dir: "group", code: "GR", title: "Groups and split", blurb: "Buttons that work as a set." },
  { dir: "data", code: "DT", title: "Data-dense UI", blurb: "Row actions, sorting, bulk selection and dense paging." },
  { dir: "navigation", code: "NV", title: "Navigation", blurb: "Back, next and up, each naming where it goes." },
  { dir: "onboarding", code: "OB", title: "Onboarding", blurb: "Next steps, checklists and tour hotspots." },
  { dir: "location", code: "LC", title: "Maps and location", blurb: "Map controls that show where you are and what it costs." },
  { dir: "media", code: "MD", title: "Media controls", blurb: "Seek, record, mute and speed." },
  { dir: "share", code: "SH", title: "Share", blurb: "Sharing without a row of logo circles." },
  { dir: "chat", code: "CH", title: "Chat and compose", blurb: "Sending, retrying and catching up." },
  { dir: "shortcuts", code: "KB", title: "Keyboard shortcuts", blurb: "Buttons that teach their own shortcut." },
  { dir: "dev", code: "DV", title: "Developer tools", blurb: "Commands, code review and notebooks." },
  { dir: "icon", code: "IC", title: "Icon buttons", blurb: "Icon first, with a real accessible name." },
  { dir: "reading", code: "RD", title: "Reading and language", blurb: "Text size, listening and switching language." },
  { dir: "robust", code: "RB", title: "Hard conditions", blurb: "Translation, 200% text, right-to-left, contrast themes and print." },
];

// Part numbers are permalinks, so a button that is cut keeps its number
// here and the site sends old links to the closest button that remains.
const retired = [
  { id: "LD-05", name: "Order states", see: "LD-02", why: "Its working and done states repeated the in-place spinner and the postmark." },
  { id: "MI-02", name: "Rubber squash", see: "HW-04", why: "The calculator key already squashes rubber under the press." },
  { id: "MI-03", name: "Chevron nudge", see: "NV-02", why: "A decorative arrow that said nothing about where the button goes." },
  { id: "MI-04", name: "Copy confirm", see: "SH-01", why: "The third copy button; the link field and copy command show what they copy." },
  { id: "RB-03", name: "High-contrast safe", see: "RB-06", why: "Every button now keeps its edge in contrast themes, so a separate demo of it was redundant." },
  { id: "RB-04", name: "Arcade push, print and contrast", see: "MT-01", why: "Arcade push now handles contrast themes itself." },
];

const errors = [];
const buttons = [];

function parse(file, cat) {
  const src = readFileSync(join(root, "buttons", cat.dir, file), "utf8");
  const where = `buttons/${cat.dir}/${file}`;
  const { meta, css, html, errors: found } = lintButton(src, where);
  errors.push(...found);
  if (css === null) return;

  const slug = file.replace(/^\d+-/, "").replace(/\.html$/, "");
  buttons.push({
    id: `${cat.code}-${file.match(/^\d+/)[0].padStart(2, "0")}`,
    slug,
    category: cat.dir,
    name: meta.name,
    tags: (meta.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
    note: meta.note,
    surface: meta.surface,
    demo: meta.demo || null,
    file: where,
    css,
    html,
  });
}

for (const cat of categories) {
  const files = readdirSync(join(root, "buttons", cat.dir)).filter((f) => /^\d+-.+\.html$/.test(f)).sort();
  files.forEach((f) => parse(f, cat));
}

errors.push(...lintCatalog(buttons));

// a part number is never reused, and every retired one points somewhere real
const ids = new Set();
for (const b of buttons) {
  if (ids.has(b.id)) errors.push(`${b.file}: part number ${b.id} is used twice`);
  ids.add(b.id);
}
for (const r of retired) {
  if (ids.has(r.id)) errors.push(`${r.id} is retired but a button still uses it`);
  if (!ids.has(r.see)) errors.push(`${r.id} points to ${r.see}, which does not exist`);
}

// every demo: name needs a hint in website/app.js, which is also where its
// handler lives; an unknown name would ship a button that tells visitors its
// states need no script
const appSrc = readFileSync(join(root, "website", "app.js"), "utf8");
const hintBlock = appSrc.match(/const DEMO_HINTS = \{\n([\s\S]*?)\n  \};/);
if (!hintBlock) errors.push("website/app.js: DEMO_HINTS not found");
const demoNames = new Set([...(hintBlock ? hintBlock[1] : "").matchAll(/^\s+"?([\w-]+)"?:/gm)].map((m) => m[1]));
for (const b of buttons) {
  if (b.demo && !demoNames.has(b.demo)) errors.push(`${b.file}: demo "${b.demo}" has no entry in DEMO_HINTS in website/app.js`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

// catalog.js holds what the page needs at once (names, notes, tags, files),
// and each category's HTML and CSS go in website/catalog/<dir>.json, which
// app.js fetches when that drawer's previews come near the screen, or when a
// button is opened or copied. Previews no longer wait for every button's code.
const shortHash = (text) => createHash("sha1").update(text).digest("hex").slice(0, 8);
const partFiles = categories.map((cat) => {
  const code = Object.fromEntries(buttons.filter((b) => b.category === cat.dir).map((b) => [b.id, { css: b.css, html: b.html }]));
  return { dir: cat.dir, path: join(root, "website", "catalog", `${cat.dir}.json`), body: JSON.stringify(code) + "\n" };
});
const catalog =
  "// Generated by scripts/build.mjs from buttons/. Do not edit by hand.\n" +
  "window.BUTTON_BANK = " +
  JSON.stringify({
    categories: categories.map(({ dir, code, title, blurb }, i) => ({ dir, code, title, blurb, codeUrl: `catalog/${dir}.json?v=${shortHash(partFiles[i].body)}` })),
    buttons: buttons.map(({ css, html, ...meta }) => meta),
    retired,
  }, null, 1) +
  ";\n";

const site = "https://tmhsdigital.github.io/Button-Bank/";
let table = "";
for (const cat of categories) {
  const list = buttons.filter((b) => b.category === cat.dir);
  table += `\n### ${cat.title}\n\n${cat.blurb} [Show only these on the site](${site}?cat=${cat.dir}).\n\n| No. | Button | What it does | Source |\n| --- | --- | --- | --- |\n`;
  for (const b of list) {
    const note = b.note.replace(/\|/g, "\\|");
    table += `| ${b.id} | [${b.name}](${site}#${b.id}) | ${note} | [\`${b.file.split("/").slice(1).join("/")}\`](${b.file}) |\n`;
  }
}
if (retired.length) {
  table += `\n### Retired part numbers\n\nThese numbers are not reused. Their old links open the button named here instead.\n\n| No. | Was | Why it went | See instead |\n| --- | --- | --- | --- |\n`;
  for (const r of retired) table += `| ${r.id} | ${r.name} | ${r.why} | [${r.see}](${site}#${r.see}) |\n`;
}
const readmePath = join(root, "README.md");
const readme = readFileSync(readmePath, "utf8").replace(/\r\n/g, "\n");
const start = "<!-- catalog:start -->";
const end = "<!-- catalog:end -->";
if (!readme.includes(start) || !readme.includes(end)) {
  console.error("README.md is missing the catalog markers");
  process.exit(1);
}
const nextReadme = (
  readme.slice(0, readme.indexOf(start) + start.length) +
  `\n<!-- Generated by scripts/build.mjs. ${buttons.length} buttons. -->\n` +
  table +
  "\n" +
  readme.slice(readme.indexOf(end))
)
  // keep the count badge honest
  .replace(/badge\/buttons-\d+-/, `badge/buttons-${buttons.length}-`)
  .replace(/alt="\d+ buttons"/, `alt="${buttons.length} buttons"`);

// Pre-render the catalog into the page, so it has its content and final
// layout before any script runs (no layout shift, readable without JS,
// indexable). app.js only hydrates these tiles and mounts the previews.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// a tile shows the note's first sentence, whole; the open entry shows all of it
const firstSentence = (s) => (s.match(/^.*?[.!?](?=\s|$)/) || [s])[0];
// The readout under each preview mirrors what a screen reader gets from the button.
// It is an empty box of fixed height here; app.js fills in its rows when the preview
// mounts. It is hidden from assistive tech, which hears the real thing.
const readout = '<dl class="readout" aria-hidden="true"></dl>';
const tile = (b) => `
        <li class="item" data-id="${b.id}">
          <div class="stage" role="group" aria-label="${esc(b.name)} preview" style="background: ${esc(b.surface)}"></div>
          ${readout}
          <div class="item__caption">
            <div class="item__title"><p class="tag">${b.id}</p><h3 id="name-${b.id}">${esc(b.name)}</h3></div>
            <p class="item__note">${esc(firstSentence(b.note))}</p>
            <div class="item__actions">
              <button type="button" class="action action--primary" data-open="${b.id}" aria-describedby="name-${b.id}">Open</button>
              <button type="button" class="action" data-copy="html" data-id="${b.id}" aria-describedby="name-${b.id}">Copy HTML</button>
              <button type="button" class="action" data-copy="css" data-id="${b.id}" aria-describedby="name-${b.id}">Copy CSS</button>
            </div>
          </div>
        </li>`;
// Each drawer opens with a link past it, shown only on focus, so keyboard users
// don't have to tab through every tile to reach the next category. app.js
// retargets it to the next drawer still shown when a filter hides some.
// The wording and the last target are defined here only. They are also
// written onto <main id="catalog"> as data attributes, which app.js reads when
// a search or filter changes which drawer comes next.
const SKIP_TO = "Skip to ";
const SKIP_END = "Skip past the catalog";
const SKIP_END_HREF = "#colophon";
const skipPast = (i) => {
  const next = categories[i + 1];
  return next
    ? `<a class="skip-drawer" href="#drawer-${next.dir}" data-skip>${esc(SKIP_TO + next.title)}</a>`
    : `<a class="skip-drawer" href="${SKIP_END_HREF}" data-skip>${esc(SKIP_END)}</a>`;
};
const drawers = categories
  .map((cat, i) => `
    <section class="drawer" data-category="${cat.dir}" aria-labelledby="drawer-${cat.dir}">
      <div class="drawer__head">
        <h2 id="drawer-${cat.dir}" tabindex="-1">${esc(cat.title)}</h2>
        <p>${esc(cat.blurb)}</p>
        ${skipPast(i)}
      </div>
      <ul class="grid">${buttons.filter((b) => b.category === cat.dir).map(tile).join("")}
      </ul>
    </section>`)
  .join("");
const filterBtn = (key, label, n) =>
  `\n      <button type="button" class="filter" data-filter="${key}" aria-pressed="${key === "all"}">${esc(label)} <span>${n}</span></button>`;
const filterHtml =
  filterBtn("all", "All", buttons.length) +
  categories.map((c) => filterBtn(c.dir, c.title, buttons.filter((b) => b.category === c.dir).length)).join("") +
  "\n    ";

const between = (text, name, body, file) => {
  const a = `<!-- ${name}:start -->`;
  const z = `<!-- ${name}:end -->`;
  if (!text.includes(a) || !text.includes(z)) {
    console.error(`${file} is missing the ${name} markers`);
    process.exit(1);
  }
  return text.slice(0, text.indexOf(a) + a.length) + body + text.slice(text.indexOf(z));
};
const pagePath = join(root, "website", "index.html");
let page = readFileSync(pagePath, "utf8").replace(/\r\n/g, "\n");
page = between(page, "filters", filterHtml, "index.html");
page = between(page, "count", `${buttons.length} buttons`, "index.html");
page = between(page, "catalog", drawers + "\n  ", "index.html");
page = page.replace(/<span id="total-count">\d+<\/span>/, `<span id="total-count">${buttons.length}</span>`);
const catalogTag = /<main id="catalog"[^>]*>/;
if (!catalogTag.test(page)) { console.error('index.html has no <main id="catalog">'); process.exit(1); }
page = page.replace(catalogTag, `<main id="catalog" class="catalog" tabindex="-1" data-skip-to="${esc(SKIP_TO)}" data-skip-end="${esc(SKIP_END)}" data-skip-end-href="${SKIP_END_HREF}">`);
// Version each asset URL by its content. Pages caches every file for ten
// minutes on its own, so without this a visitor can get a new index.html with
// an old catalog.js, whose missing entries stop the whole page hydrating.
const hash = shortHash;
const assets = {
  "catalog.js": catalog,
  "app.js": readFileSync(join(root, "website", "app.js"), "utf8").replace(/\r\n/g, "\n"),
  "styles.css": readFileSync(join(root, "website", "styles.css"), "utf8").replace(/\r\n/g, "\n"),
};
for (const [name, body] of Object.entries(assets)) {
  const re = new RegExp(`((?:src|href)=")${name.replace(".", "\\.")}(?:\\?v=[0-9a-f]+)?"`);
  if (!re.test(page)) { console.error(`index.html does not reference ${name}`); process.exit(1); }
  page = page.replace(re, `$1${name}?v=${hash(body)}"`);
}

const outputs = [
  [join(root, "website", "catalog.js"), catalog],
  ...partFiles.map((f) => [f.path, f.body]),
  [readmePath, nextReadme],
  [pagePath, page],
];

if (check) {
  const stale = outputs.filter(([p, body]) => {
    try { return readFileSync(p, "utf8").replace(/\r\n/g, "\n") !== body; } catch { return true; }
  });
  if (stale.length) {
    console.error("Out of date, run `node scripts/build.mjs`:\n" + stale.map(([p]) => "  " + p).join("\n"));
    process.exit(1);
  }
  console.log(`OK: ${buttons.length} buttons, catalog up to date.`);
} else {
  mkdirSync(join(root, "website", "catalog"), { recursive: true });
  for (const [p, body] of outputs) writeFileSync(p, body);
  console.log(`Built ${buttons.length} buttons in ${categories.length} categories.`);
}
