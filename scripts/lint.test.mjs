// Tests for the button lint. Run with `node --test scripts/` (no dependencies).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { lintButton, lintCatalog } from "./lint.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// A button that meets every rule. Each failing case below changes one thing.
const META = "name: Test\ntags: test\nnote: A test button.\nsurface: #fff\ncontrast: native";
const CSS = `.bb-t { color: #000; }
.bb-t:focus-visible { outline: 2px solid; }`;
const HTML = '<button class="bb-t" type="button">Go</button>';
const file = ({ meta = META, css = CSS, html = HTML } = {}) => `<!--\n${meta}\n-->\n<style>\n${css}\n</style>\n${html}\n`;
const errorsOf = (src) => lintButton(src, "x.html").errors;
const fails = (src, pattern) => {
  const errors = errorsOf(src);
  assert.ok(errors.some((e) => pattern.test(e)), `expected an error matching ${pattern}, got:\n${errors.join("\n") || "(none)"}`);
};

test("a button that meets every rule passes", () => {
  assert.deepEqual(errorsOf(file()), []);
});

test("windows line endings are fine", () => {
  assert.deepEqual(errorsOf(file().replace(/\n/g, "\r\n")), []);
});

test("every real button passes", () => {
  for (const dir of readdirSync(join(root, "buttons"))) {
    for (const f of readdirSync(join(root, "buttons", dir))) {
      const where = `buttons/${dir}/${f}`;
      assert.deepEqual(lintButton(readFileSync(join(root, where), "utf8"), where).errors, []);
    }
  }
});

test("metadata: comment missing", () => fails(`<style>\n${CSS}\n</style>\n${HTML}`, /missing metadata comment/));
test("metadata: required key missing", () => fails(file({ meta: "name: Test\ntags: t\nnote: n" }), /"surface" is missing/));
test("metadata: unknown key", () => fails(file({ meta: META + "\nsurfce: #000" }), /unknown metadata key "surfce"/));
test("metadata: value wrapped onto a second line", () => fails(file({ meta: META.replace("note: A test button.", "note: A test\n  button.") }), /keep each value on one line/));
test("metadata: optional demo is allowed", () => assert.deepEqual(errorsOf(file({ meta: META + "\ndemo: busy" })), []));

test("contrast: neither a forced-colors rule nor contrast: native", () => fails(file({ meta: META.replace("\ncontrast: native", "") }), /no forced-colors rule/));
test("contrast: a forced-colors rule is enough", () => {
  const css = CSS + "\n@media (forced-colors: active) { .bb-t { border: 1px solid ButtonText; } }";
  assert.deepEqual(errorsOf(file({ meta: META.replace("\ncontrast: native", ""), css })), []);
});
test("contrast: both a rule and contrast: native", () => {
  fails(file({ css: CSS + "\n@media (forced-colors: active) { .bb-t { border: 1px solid ButtonText; } }" }), /drop "contrast: native"/);
});
test("contrast: a forced-colors rule only in a comment does not count", () => {
  fails(file({ meta: META.replace("\ncontrast: native", ""), css: CSS + "\n/* @media (forced-colors: active) {} */" }), /no forced-colors rule/);
});
test("contrast: an unknown value", () => fails(file({ meta: META.replace("contrast: native", "contrast: yes") }), /contrast must be "native"/));

test("style: missing", () => fails(`<!--\n${META}\n-->\n${HTML}`, /missing <style> block/));
test("style: a second block", () => fails(file({ html: HTML + "\n<style>.bb-t{}</style>" }), /exactly one <style>/));
test("style: a stray closing tag in the CSS", () => fails(file({ css: CSS + "\n</style><b>x</b><style>" }), /exactly one <style>/));

test("css: no focus-visible", () => fails(file({ css: ".bb-t { color: #000; }" }), /no :focus-visible/));
test("css: focus-visible only in a comment", () => fails(file({ css: ".bb-t { color: #000; } /* .bb-t:focus-visible */" }), /no :focus-visible/));
test("css: focus-visible inside :has() counts", () => assert.deepEqual(errorsOf(file({ css: ".bb-t:has(:focus-visible) { outline: 2px solid; }" })), []));
test("css: transition without reduced motion", () => fails(file({ css: CSS + "\n.bb-t { transition: color .2s; }" }), /no prefers-reduced-motion/));
test("css: animation longhand without reduced motion", () => fails(file({ css: CSS + "\n.bb-t { animation-name: spin; }" }), /no prefers-reduced-motion/));
test("css: reduced motion only in a comment", () => fails(file({ css: CSS + "\n.bb-t { transition: color .2s; } /* prefers-reduced-motion */" }), /no prefers-reduced-motion/));
test("css: motion with a reduced-motion rule passes", () => {
  assert.deepEqual(errorsOf(file({ css: CSS + "\n.bb-t { transition: color .2s; }\n@media (prefers-reduced-motion: reduce) { .bb-t { transition: none; } }" })), []);
});
test("css: class without bb- prefix", () => fails(file({ css: CSS + "\n.btn { color: red; }" }), /class \.btn is not prefixed/));
test("css: dots inside url() and strings are not classes", () => {
  assert.deepEqual(errorsOf(file({ css: CSS + '\n.bb-t { background: url(data:image/svg+xml;a.b); font-family: "Segoe UI.x"; }' })), []);
});
test("css: invalid font shorthand with inherit", () => fails(file({ css: CSS + "\n.bb-t { font: 600 1rem/1 inherit; }" }), /invalid font shorthand/));

test("markup: script", () => fails(file({ html: HTML + "<script>1</script>" }), /must not contain script/));
test("markup: inline event handler", () => fails(file({ html: '<button class="bb-t" onclick="x()">Go</button>' }), /inline event handler onclick/));
test("markup: handler on an image", () => fails(file({ html: HTML + '<img src="x" onerror="x()" alt="">' }), /inline event handler onerror/));
test("markup: javascript: URL", () => fails(file({ html: '<a class="bb-t" href="javascript:x()">Go</a>' }), /javascript: URLs/));
test("markup: iframe", () => fails(file({ html: HTML + '<iframe src="x"></iframe>' }), /<iframe> is not allowed/));
test("markup: form action", () => fails(file({ html: '<form class="bb-t" action="/send"><button>Go</button></form>' }), /action is not allowed/));
test("markup: a form without action is fine", () => assert.deepEqual(errorsOf(file({ html: '<form class="bb-t"><button type="submit">Go</button></form>' })), []));
test("markup: class without bb- prefix", () => fails(file({ html: '<button class="bb-t btn" type="button">Go</button>' }), /class "btn" in the markup/));
test("markup: id without bb- prefix", () => fails(file({ html: '<button class="bb-t" id="go" type="button">Go</button>' }), /id "go" is not prefixed/));
test("markup: radio group without bb- prefix", () => fails(file({ html: '<label class="bb-t"><input type="radio" name="size">S</label>' }), /radio group name "size"/));
test("markup: other field names are the app's own", () => assert.deepEqual(errorsOf(file({ html: '<input class="bb-t" name="message">' })), []));

const entry = (file, css, html) => ({ file, css, html });
test("catalog: two buttons sharing a block class", () => {
  const errors = lintCatalog([entry("a.html", ".bb-x{}", ""), entry("b.html", ".bb-x{}", "")]);
  assert.match(errors.join("\n"), /class \.bb-x is also used by a\.html/);
});
test("catalog: two buttons sharing an id", () => {
  const errors = lintCatalog([entry("a.html", ".bb-a{}", '<p id="bb-n"></p>'), entry("b.html", ".bb-b{}", '<p id="bb-n"></p>')]);
  assert.match(errors.join("\n"), /id "bb-n" is also used/);
});
test("catalog: two buttons sharing a radio group", () => {
  const radio = '<input type="radio" name="bb-size">';
  const errors = lintCatalog([entry("a.html", ".bb-a{}", radio), entry("b.html", ".bb-b{}", radio)]);
  assert.match(errors.join("\n"), /radio group "bb-size" is also used/);
});
test("catalog: one button reusing its own class many times is fine", () => {
  assert.deepEqual(lintCatalog([entry("a.html", ".bb-a{} .bb-a:hover{}", '<input type="radio" name="bb-a"><input type="radio" name="bb-a">')]), []);
});
