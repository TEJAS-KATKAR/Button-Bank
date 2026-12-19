// Tests that run the real site in headless Chrome. Run with
//   node --test "scripts/*.test.mjs"
// They need Chrome or Chromium (set CHROME_PATH if it is somewhere unusual).
// Without one they are skipped locally; CI sets REQUIRE_BROWSER=1, so there a
// missing browser fails instead.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { findChrome, launch, serve } from "./browser.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const chrome = findChrome();
if (!chrome && process.env.REQUIRE_BROWSER) throw new Error("REQUIRE_BROWSER is set but no Chrome was found (set CHROME_PATH)");
const skip = chrome ? false : "no Chrome found (set CHROME_PATH to run these)";

let server, page;
let visit = 0;
before(async () => {
  if (skip) return;
  server = await serve(root);
  page = await launch(chrome);
});
after(async () => {
  await page?.close();
  await server?.close();
});

// A fresh load every time: a URL that differs only in its hash would not reload.
const open = async (hash = "") => {
  page.errors.length = 0;
  await page.goto(`${server.url}/website/?visit=${++visit}${hash}`);
};
const sheet = () => page.evaluate(() => ({
  open: document.getElementById("sheet").open,
  id: document.getElementById("sheet-id").textContent,
  hash: location.hash,
  announced: document.getElementById("announcer").textContent,
}));

test("routing: a part number opens its sheet", { skip }, async () => {
  await open("#MT-01");
  const s = await sheet();
  assert.equal(s.open, true);
  assert.equal(s.id, "MT-01");
});

test("routing: part numbers are case-insensitive", { skip }, async () => {
  await open("#hw-09");
  assert.equal((await sheet()).id, "HW-09");
});

test("routing: a retired part number opens its replacement", { skip }, async () => {
  await open("#RB-03");
  const s = await sheet();
  assert.equal(s.open, true);
  assert.equal(s.id, "RB-06");
  assert.equal(s.hash, "#RB-06");
  assert.match(s.announced, /RB-03.*retired.*RB-06/);
});

test("routing: an unknown part number opens nothing", { skip }, async () => {
  await open("#ZZ-99");
  assert.equal((await sheet()).open, false);
  assert.deepEqual(page.errors, []);
});

test("routing: a malformed escape in the hash is ignored, on load and on change", { skip }, async () => {
  await open("#%E0%A4%A");
  assert.equal((await sheet()).open, false);
  await page.evaluate(() => new Promise((done) => {
    addEventListener("hashchange", () => setTimeout(done, 50), { once: true });
    location.hash = "%";
  }));
  assert.deepEqual(page.errors, []);
});

test("routing: closing the sheet clears the hash", { skip }, async () => {
  await open("#MT-02");
  const hash = await page.evaluate(() => new Promise((done) => {
    const dialog = document.getElementById("sheet");
    dialog.addEventListener("close", () => setTimeout(() => done(location.hash)), { once: true });
    document.getElementById("sheet-close").click();
  }));
  assert.equal(hash, "");
});

test("page: loads with no uncaught errors and hydrates every tile", { skip }, async () => {
  await open();
  const r = await page.evaluate(() => ({
    tiles: document.querySelectorAll("li.item").length,
    data: window.BUTTON_BANK.buttons.length,
    count: document.getElementById("result-count").textContent,
  }));
  assert.equal(r.tiles, r.data);
  assert.equal(r.count, `${r.data} buttons`);
  assert.deepEqual(page.errors, []);
});
