// The rules every button file must meet. scripts/build.mjs runs them on every
// build, and scripts/lint.test.mjs checks each rule with passing and failing
// fixtures (`node --test scripts/`). The rules are listed in CONTRIBUTING.md.

export const META_KEYS = ["name", "tags", "note", "surface", "demo", "contrast"];
const REQUIRED = ["name", "tags", "note", "surface"];

// Reads one button file. Returns its parts and every rule it breaks, each
// error prefixed with `where`. `css` and `html` are null when the file is too
// broken to split.
export function lintButton(src, where) {
  src = src.replace(/\r\n/g, "\n");
  const errors = [];
  const fail = (msg) => errors.push(`${where}: ${msg}`);
  const meta = {};

  const head = src.match(/^<!--\n([\s\S]*?)\n-->\n/);
  if (!head) {
    fail("missing metadata comment at top");
    return { meta, css: null, html: null, errors };
  }
  for (const line of head[1].split("\n")) {
    if (!line.trim()) continue;
    const m = line.match(/^(\w+):\s*(.*)$/);
    // a value wrapped onto a second line would otherwise be dropped silently
    if (!m) { fail(`metadata line is not "key: value" (keep each value on one line): ${line.trim().slice(0, 60)}`); continue; }
    if (!META_KEYS.includes(m[1])) fail(`unknown metadata key "${m[1]}" (allowed: ${META_KEYS.join(", ")})`);
    meta[m[1]] = m[2].trim();
  }
  for (const key of REQUIRED) {
    if (!meta[key]) fail(`metadata "${key}" is missing`);
  }

  if ((src.match(/<style\b/gi) || []).length !== 1 || (src.match(/<\/style>/gi) || []).length !== 1) {
    fail("needs exactly one <style> block");
  }
  const style = src.match(/<style>\n([\s\S]*?)\n<\/style>\n/);
  if (!style) {
    fail("missing <style> block");
    return { meta, css: null, html: null, errors };
  }
  const css = style[1];
  const html = src.slice(style.index + style[0].length).trim();

  // CSS rules: read the CSS without comments, so a rule named only in a
  // comment does not count
  const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (!/:focus-visible/.test(code)) fail("no :focus-visible style");
  // contrast themes: either a forced-colors rule, or a record that the button
  // was checked in one and keeps its edge and its states without help
  if (meta.contrast !== undefined && meta.contrast !== "native") fail(`contrast must be "native", not "${meta.contrast}"`);
  const forced = /@media[^{]*forced-colors:\s*active/.test(code);
  if (!forced && meta.contrast !== "native") fail('no forced-colors rule: add an @media (forced-colors: active) block, or "contrast: native" once you have checked the button in a contrast theme');
  if (forced && meta.contrast === "native") fail('has a forced-colors rule, so drop "contrast: native"');
  if (/\b(transition|animation)(-[a-z-]+)?\s*:/.test(code) && !/prefers-reduced-motion/.test(code)) {
    fail("has motion but no prefers-reduced-motion rule");
  }
  // ignore url(...) and quoted strings, which can contain dots (data URIs, font names)
  const selectorsOnly = code.replace(/url\([^)]*\)/g, "").replace(/"[^"]*"|'[^']*'/g, "");
  for (const [, cls] of selectorsOnly.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)) {
    if (!cls.startsWith("bb-")) fail(`class .${cls} is not prefixed with bb-`);
  }
  // "font: 600 1rem/1 inherit" is invalid CSS and silently drops the whole declaration
  for (const [decl] of code.matchAll(/\bfont:\s*[^;]+;/g)) {
    if (/\binherit\b/.test(decl) && !/^font:\s*inherit;$/.test(decl)) fail(`invalid font shorthand: ${decl}`);
  }

  // Markup rules: a pasted button must not run code or reach outside itself
  if (/<script/i.test(html)) fail("buttons must not contain script");
  for (const [, attr] of html.matchAll(/\s(on[a-z]+)\s*=/gi)) fail(`inline event handler ${attr} is not allowed`);
  if (/javascript:/i.test(html)) fail("javascript: URLs are not allowed");
  for (const [, tag] of html.matchAll(/<(iframe|object|embed|base|meta|link)\b/gi)) fail(`<${tag.toLowerCase()}> is not allowed`);
  for (const [, attr] of html.matchAll(/\s(action|formaction|srcdoc)\s*=/gi)) fail(`${attr} is not allowed: previews never send or load anything`);
  for (const [, list] of html.matchAll(/\bclass="([^"]*)"/g)) {
    for (const cls of list.split(/\s+/).filter(Boolean)) {
      if (!cls.startsWith("bb-")) fail(`class "${cls}" in the markup is not prefixed with bb-`);
    }
  }
  for (const [, id] of html.matchAll(/\bid="([^"]*)"/g)) {
    if (!id.startsWith("bb-")) fail(`id "${id}" is not prefixed with bb-`);
  }
  for (const [tag] of html.matchAll(/<input\b[^>]*type="radio"[^>]*>/g)) {
    const name = (tag.match(/\bname="([^"]*)"/) || [])[1];
    if (name && !name.startsWith("bb-")) fail(`radio group name "${name}" is not prefixed with bb-`);
  }

  return { meta, css, html, errors };
}

// Rules across the whole catalog: two buttons pasted into one page must not
// share a block class, an id or a radio group.
export function lintCatalog(buttons) {
  const errors = [];
  const owners = new Map();
  const claim = (what, b) => {
    const prev = owners.get(what);
    if (prev && prev !== b.file) errors.push(`${b.file}: ${what} is also used by ${prev}`);
    else owners.set(what, b.file);
  };
  for (const b of buttons) {
    const selectors = b.css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\([^)]*\)/g, "").replace(/"[^"]*"|'[^']*'/g, "");
    for (const cls of new Set([...selectors.matchAll(/\.(bb-[\w-]+)/g)].map((m) => m[1]))) claim(`class .${cls}`, b);
    for (const id of new Set([...b.html.matchAll(/\bid="([^"]*)"/g)].map((m) => m[1]))) claim(`id "${id}"`, b);
    const radios = [...b.html.matchAll(/<input\b[^>]*type="radio"[^>]*>/g)].map(([t]) => (t.match(/\bname="([^"]*)"/) || [])[1]);
    for (const name of new Set(radios.filter(Boolean))) claim(`radio group "${name}"`, b);
  }
  return errors;
}
