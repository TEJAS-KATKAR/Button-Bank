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

// ---------- Real keys and the accessibility tree ----------

const KEYS = {
  Enter: { code: "Enter", windowsVirtualKeyCode: 13, text: "\r" },
  Tab: { code: "Tab", windowsVirtualKeyCode: 9 },
  " ": { code: "Space", windowsVirtualKeyCode: 32, text: " " },
};
const press = async (key, modifiers = 0) => {
  const k = KEYS[key];
  await page.call("Input.dispatchKeyEvent", { type: "keyDown", key, modifiers, ...k });
  await page.call("Input.dispatchKeyEvent", { type: "keyUp", key, modifiers, code: k.code, windowsVirtualKeyCode: k.windowsVirtualKeyCode });
};
const type = (text) => page.call("Input.insertText", { text });
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
// What a screen reader gets for an element: Chrome's own accessibility node.
const ax = async (selector) => {
  const { root } = await page.call("DOM.getDocument", { depth: 0 });
  const { nodeId } = await page.call("DOM.querySelector", { nodeId: root.nodeId, selector });
  const { nodes } = await page.call("Accessibility.getPartialAXTree", { nodeId, fetchRelatives: false });
  const n = nodes.find((x) => !x.ignored) || nodes[0];
  const props = Object.fromEntries((n.properties || []).map((p) => [p.name, p.value.value]));
  return { role: n.role?.value, name: n.name?.value, value: n.value?.value, ...props };
};
const focused = () => page.evaluate(() => {
  const a = document.activeElement;
  return a ? a.id || a.dataset.filter || a.dataset.step || a.tagName : null;
});

// ---------- Search and filter in the URL ----------

const view = () => page.evaluate(() => ({
  q: document.getElementById("q").value,
  pressed: [...document.querySelectorAll('[data-filter][aria-pressed="true"]')].map((f) => f.dataset.filter),
  cats: [...new Set([...document.querySelectorAll("li.item:not([hidden])")].map((li) => window.BUTTON_BANK.buttons.find((b) => b.id === li.dataset.id).category))],
  shown: document.querySelectorAll("li.item:not([hidden])").length,
  count: document.getElementById("result-count").textContent,
  search: location.search,
  hash: location.hash,
}));

test("url: ?cat= and ?q= on load set the filter and the search", { skip }, async () => {
  await open("&cat=paper&q=stamp");
  const v = await view();
  assert.equal(v.q, "stamp");
  assert.deepEqual(v.pressed, ["paper"]);
  assert.deepEqual(v.cats, ["paper"]);
  assert.ok(v.shown > 0);
  assert.equal(v.count, `Showing ${v.shown} of 150`);
  assert.match(v.search, /^\?visit=\d+&cat=paper&q=stamp$/, "other parameters are kept");
  assert.deepEqual(page.errors, []);
});

test("url: an unknown category is ignored and dropped from the URL", { skip }, async () => {
  await open("&cat=nope");
  await wait(400);
  const v = await view();
  assert.deepEqual(v.pressed, ["all"]);
  assert.equal(v.shown, 150);
  assert.match(v.search, /^\?visit=\d+$/);
});

test("url: typing and pressing a filter with the keyboard write the URL, and a sheet keeps it", { skip }, async () => {
  await open();
  await page.evaluate(() => document.getElementById("q").focus());
  await type("switch");
  await page.evaluate(() => document.querySelector('[data-filter="hardware"]').focus());
  await press("Enter");
  await wait(400);
  let v = await view();
  assert.deepEqual(v.pressed, ["hardware"]);
  assert.deepEqual(v.cats, ["hardware"]);
  assert.match(v.search, /^\?visit=\d+&q=switch&cat=hardware$/);

  // what a screen reader hears for the two controls
  const filter = await ax('[data-filter="hardware"]');
  assert.equal(filter.role, "button");
  assert.equal(filter.pressed, "true");
  const box = await ax("#q");
  assert.equal(box.value, "switch");

  // a sheet opened from the filtered view keeps the filter in its URL, and closing it keeps it too
  await page.evaluate(() => document.querySelector("li.item:not([hidden]) [data-open]").click());
  v = await view();
  assert.match(v.search, /q=switch&cat=hardware$/);
  assert.match(v.hash, /^#HW-\d\d$/);
  await page.evaluate(() => document.getElementById("sheet").close());
  await wait(50);
  v = await view();
  assert.equal(v.hash, "");
  assert.match(v.search, /q=switch&cat=hardware$/);
});

test("url: Clear in the empty state resets the search, the filter and the URL", { skip }, async () => {
  await open("&q=zzzz&cat=paper");
  assert.equal((await view()).shown, 0);
  await page.evaluate(() => document.getElementById("clear").focus());
  await press("Enter");
  await wait(400);
  const v = await view();
  assert.equal(v.q, "");
  assert.deepEqual(v.pressed, ["all"]);
  assert.equal(v.shown, 150);
  assert.match(v.search, /^\?visit=\d+$/);
  assert.equal(await focused(), "q");
});

test("url: a part number and a filter together open the sheet over the filtered view", { skip }, async () => {
  await open("&cat=games#GM-02");
  const v = await view();
  assert.deepEqual(v.pressed, ["games"]);
  assert.equal((await sheet()).id, "GM-02");
});

// ---------- Previous and Next in the sheet ----------

const steps = () => page.evaluate(() => {
  const link = (id) => { const a = document.getElementById(id); return a.hidden ? null : a.getAttribute("href"); };
  return {
    id: document.getElementById("sheet-id").textContent,
    prev: link("sheet-prev"),
    next: link("sheet-next"),
    status: document.getElementById("sheet-status").textContent,
    hash: location.hash,
    search: location.search,
    focus: document.activeElement?.id,
  };
});

test("steps: Tab reaches Previous and Next after Close, and Enter moves through the filtered view", { skip }, async () => {
  await open("&cat=games#GM-02");
  let s = await steps();
  assert.deepEqual([s.prev, s.next], ["#GM-01", "#GM-03"]);
  assert.equal(await focused(), "sheet-close");
  await press("Tab");
  assert.equal(await focused(), "sheet-prev");
  await press("Tab");
  assert.equal(await focused(), "sheet-next");

  // screen reader: links named after their neighbour, in a labelled navigation
  const next = await ax("#sheet-next");
  assert.equal(next.role, "link");
  assert.match(next.name, /^Next: GM-03 \S/);
  const nav = await ax(".sheet__nav");
  assert.equal(nav.role, "navigation");
  assert.equal(nav.name, "Neighbouring buttons");

  await press("Enter");
  await wait(100);
  s = await steps();
  assert.equal(s.id, "GM-03");
  assert.equal(s.hash, "#GM-03");
  assert.match(s.search, /cat=games/, "the filter stays in the URL");
  assert.equal(s.focus, "sheet-next", "focus stays on the control pressed");
  assert.match(s.status, /^GM-03, \S/, "the new button is announced from inside the dialog");
  assert.deepEqual([s.prev, s.next], ["#GM-02", "#GM-04"]);
  assert.equal((await sheet()).open, true);
});

test("steps: at the end of the view the last link goes and focus moves to the other", { skip }, async () => {
  await open("&cat=games#GM-04");
  await page.evaluate(() => document.getElementById("sheet-next").focus());
  await press("Enter");
  await wait(100);
  const s = await steps();
  assert.equal(s.id, "GM-05");
  assert.equal(s.next, null);
  assert.equal(s.prev, "#GM-04");
  assert.equal(s.focus, "sheet-prev");
});

test("steps: they follow the search, and a button outside the view steps through the whole catalog", { skip }, async () => {
  await open("&q=switch#HW-02");
  let s = await steps();
  const shown = await page.evaluate(() => [...document.querySelectorAll("li.item:not([hidden])")].map((li) => li.dataset.id));
  const i = shown.indexOf("HW-02");
  assert.deepEqual([s.prev, s.next], [`#${shown[i - 1]}`, `#${shown[i + 1]}`]);

  await open("&cat=games#MT-01");
  s = await steps();
  assert.deepEqual([s.prev, s.next], [null, "#MT-02"]);
});

test("steps: closing after stepping clears the hash and the announcement", { skip }, async () => {
  await open("#MT-05");
  await page.evaluate(() => document.getElementById("sheet-prev").click());
  const r = await page.evaluate(() => new Promise((done) => {
    const dialog = document.getElementById("sheet");
    dialog.addEventListener("close", () => setTimeout(() => done({ hash: location.hash, status: document.getElementById("sheet-status").textContent })), { once: true });
    document.getElementById("sheet-close").click();
  }));
  assert.deepEqual(r, { hash: "", status: "" });
});

test("catalog: a category's code loads once, when a button of it is opened", { skip }, async () => {
  await open("#DV-05");
  const r = await page.evaluate(() => new Promise((done) => setTimeout(() => {
    const b = window.BUTTON_BANK.buttons.find((x) => x.id === "DV-05");
    done({
      html: document.getElementById("sheet-html").textContent === b.html && b.html.includes("bb-bisect"),
      css: document.getElementById("sheet-css").textContent.includes(".bb-bisect"),
      mounted: !!document.getElementById("sheet-stage").shadowRoot?.querySelector(".bb-bisect"),
      files: performance.getEntriesByType("resource").filter((e) => e.name.includes("/catalog/dev.json")).length,
    });
  }, 300)));
  assert.deepEqual(r, { html: true, css: true, mounted: true, files: 1 });
});

test("catalog: copying from a tile whose code has not loaded yet still copies it", { skip }, async () => {
  await open();
  const r = await page.evaluate(() => new Promise((done) => {
    let copied = null;
    navigator.clipboard.writeText = (text) => { copied = text; return Promise.resolve(); };
    const last = [...document.querySelectorAll('li.item [data-copy="css"]')].pop();
    const b = window.BUTTON_BANK.buttons.find((x) => x.id === last.dataset.id);
    const before = b.css === undefined;
    last.click();
    setTimeout(() => done({ before, copied: copied === b.css && copied.length > 0, label: last.textContent }), 400);
  }));
  assert.deepEqual(r, { before: true, copied: true, label: "Copied" });
});

test("sheet: Copy both copies CSS in a style tag followed by HTML and announces it", { skip }, async () => {
  await open("#MT-01");
  const r = await page.evaluate(async () => {
    let copied = null;
    navigator.clipboard.writeText = (text) => { copied = text; return Promise.resolve(); };
    const b = window.BUTTON_BANK.buttons.find((x) => x.id === "MT-01");
    await window.BBCatalog.loadCode(b);
    const expected = `<style>\n${b.css}\n</style>\n\n${b.html}`;
    document.querySelector('#sheet [data-copy="both"]').click();
    await new Promise((done) => setTimeout(done, 0));
    return {
      copied: copied === expected,
      announced: document.getElementById("announcer").textContent,
    };
  });
  assert.deepEqual(r, { copied: true, announced: "CSS and HTML for Arcade push copied" });
});

test("catalog: scrolling through the page mounts every preview, one code file per category", { skip }, async () => {
  await open();
  const r = await page.evaluate(() => new Promise((done) => {
    const mounted = () => [...document.querySelectorAll("li.item .stage")].filter((s) => s.shadowRoot?.childElementCount).length;
    const t0 = performance.now();
    const step = () => {
      scrollBy(0, innerHeight);
      const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      if ((end && mounted() === window.BUTTON_BANK.buttons.length) || performance.now() - t0 > 20000) {
        const files = performance.getEntriesByType("resource").filter((e) => e.name.includes("/catalog/") && e.name.includes(".json")).map((e) => e.name);
        const { buttons, categories } = window.BUTTON_BANK;
        done({ mounted: mounted() === buttons.length, files: files.length === categories.length, distinct: new Set(files).size === categories.length });
      } else setTimeout(step, 100);
    };
    step();
  }));
  assert.deepEqual(r, { mounted: true, files: true, distinct: true });
  assert.deepEqual(page.errors, []);
});

test("skip links: app.js rewrites them to exactly what the build wrote, and filters retarget them", { skip }, async () => {
  await open();
  const r = await page.evaluate(async () => {
    const links = (doc) => [...doc.querySelectorAll(".drawer [data-skip]")].map((a) => `${a.getAttribute("href")} ${a.textContent}`);
    const built = links(new DOMParser().parseFromString(await (await fetch(location.pathname)).text(), "text/html"));
    const live = links(document);
    document.querySelector('[data-filter="hardware"]').click();
    const shown = [...document.querySelectorAll(".drawer:not([hidden]) [data-skip]")].map((a) => `${a.getAttribute("href")} ${a.textContent}`);
    document.querySelector('[data-filter="all"]').click();
    return { same: JSON.stringify(built) === JSON.stringify(live), count: live.length, last: live.at(-1), shown };
  });
  assert.equal(r.same, true);
  assert.equal(r.last, "#colophon Skip past the catalog");
  assert.deepEqual(r.shown, ["#colophon Skip past the catalog"]);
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

// ---------- The readout: what a screen reader gets ----------

// Each case is a snippet mounted in a shadow root, like a preview, and the
// rows the readout should show for it: [role, name, state, description].
const READOUT_CASES = [
  ["plain button", "<button>Save</button>", ["button", "Save", "none", "none"]],
  ["aria-label replaces the text", '<button aria-label="Close dialog">×</button>', ["button", "Close dialog", "none", "none"]],
  ["aria-labelledby reaches an aria-hidden caption", '<span id="bb-l" aria-hidden="true">Taking orders</span><button role="switch" aria-checked="true" aria-labelledby="bb-l">x</button>', ["switch", "Taking orders", "on", "none"]],
  ["a switch that is off", '<button role="switch" aria-checked="false">Wi-Fi</button>', ["switch", "Wi-Fi", "off", "none"]],
  ["aria-hidden content is skipped", '<button><span aria-hidden="true">★</span> Star</button>', ["button", "Star", "none", "none"]],
  ["generated text counts", '<style>.bb-g::before { content: "Go "; }</style><button class="bb-g">north</button>', ["button", "Go north", "none", "none"]],
  ["generated text with empty alt is skipped", '<style>.bb-g::before { content: "> " / ""; }</style><button class="bb-g">run tests</button>', ["button", "run tests", "none", "none"]],
  ["soft hyphens are dropped", "<button>Down\u00adload</button>", ["button", "Download", "none", "none"]],
  ["a label wrapping a checkbox", "<label><input type=\"checkbox\" checked> Email me</label>", ["checkbox", "Email me", "checked", "none"]],
  ["a label pointing at a text field", '<label for="bb-n">Name</label><input id="bb-n">', ["textbox", "Name", "none", "none"]],
  ["a radio group starts from the chosen option", '<label><input type="radio" name="bb-r"> Small</label><label><input type="radio" name="bb-r" checked> Large</label>', ["radio", "Large", "checked", "none"]],
  ["tabs start from the selected one", '<div role="tablist"><button role="tab" aria-selected="false">One</button><button role="tab" aria-selected="true">Two</button></div>', ["tab", "Two", "selected", "none"]],
  ["a file input is a button", '<label>Attach <input type="file"></label>', ["button", "Attach", "none", "none"]],
  ["a closed disclosure", "<details><summary>More</summary>Hidden</details>", ["button", "More", "collapsed", "none"]],
  ["pressed, with a description", '<button aria-pressed="true" aria-describedby="bb-d">Mute</button><p id="bb-d">Mutes this channel only</p>', ["button", "Mute", "pressed", "Mutes this channel only"]],
  ["unavailable but focusable", '<button aria-disabled="true">Renew</button>', ["button", "Renew", "unavailable", "none"]],
  ["busy", '<button aria-busy="true">Saving</button>', ["button", "Saving", "busy", "none"]],
  ["a range input reports its value", '<label>Volume <input type="range" min="0" max="10" value="7"></label>', ["slider", "Volume", "7", "none"]],
  ["a link", '<a href="#bb-x">Read the guide</a>', ["link", "Read the guide", "none", "none"]],
];

test("readout: role, name, state and description for each case", { skip }, async () => {
  await open();
  const got = await page.evaluate((cases) => cases.map(([, html]) => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = html;
    const rows = window.BBReadout.readoutOf(window.BBReadout.controlOf(root), root);
    host.remove();
    return rows;
  }), READOUT_CASES);
  READOUT_CASES.forEach(([label, , expected], i) => assert.deepEqual(got[i], expected, label));
});

// Chrome's own accessibility tree is the reference: for every button in the
// catalog, the readout's role and name must match what Chrome exposes.
// Two known differences are allowed: Chrome calls <summary> DisclosureTriangle,
// which screen readers announce as a button, as the readout does; and Chrome
// applies CSS text-transform to names ("APPROVED"), which changes the letters'
// case but not what is said, so names are compared ignoring case.
const CHROME_ROLES = { DisclosureTriangle: "button", "disclosure triangle": "button" };

test("readout: matches Chrome's accessibility tree for every button", { skip }, async () => {
  await open();
  const ours = await page.evaluate(async () => {
    await Promise.all(window.BUTTON_BANK.buttons.map((b) => window.BBCatalog.loadCode(b)));
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:absolute;left:0;top:0;width:1200px";
    document.body.append(wrap);
    window.__controls = [];
    return window.BUTTON_BANK.buttons.map((b) => {
      const host = document.createElement("div");
      wrap.append(host);
      const root = host.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${b.css}</style>${b.html}`;
      const el = window.BBReadout.controlOf(root);
      window.__controls.push(el);
      const [role, name] = window.BBReadout.readoutOf(el, root);
      return { id: b.id, role, name };
    });
  });
  await page.call("Accessibility.enable");
  const tidy = (s) => String(s ?? "").replace(/\u00ad/g, "").replace(/\s+/g, " ").trim();
  const mismatches = [];
  for (const [i, o] of ours.entries()) {
    const { result } = await page.call("Runtime.evaluate", { expression: `window.__controls[${i}]` });
    if (!result.objectId) { mismatches.push(`${o.id}: no control found`); continue; }
    const { nodes } = await page.call("Accessibility.getPartialAXTree", { objectId: result.objectId, fetchRelatives: false });
    const node = nodes.find((n) => !n.ignored) || nodes[0];
    const role = CHROME_ROLES[node.role?.value] || node.role?.value;
    const name = tidy(node.name?.value);
    if (role !== o.role || name.toLowerCase() !== tidy(o.name === "(no name)" ? "" : o.name).toLowerCase()) {
      mismatches.push(`${o.id}: readout ${o.role} "${o.name}", Chrome ${node.role?.value} "${name}"`);
    }
  }
  assert.deepEqual(mismatches, []);
});
