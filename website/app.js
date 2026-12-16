// Button Bank showcase. Renders the catalog from catalog.js, runs search and
// filters, copies snippets, and drives the demo states that a real app would
// set (aria-pressed, aria-busy, data-state and so on).
(() => {
  "use strict";

  const { categories, buttons } = window.BUTTON_BANK;
  const REPO = "https://github.com/TMHSDigital/Button-Bank/blob/main/";
  const byId = new Map(buttons.map((b) => [b.id, b]));
  const $ = (sel, el = document) => el.querySelector(sel);

  /* ---------- Rendering a button into an isolated stage ---------- */

  // Each preview gets its own shadow root, so the button's CSS sees exactly
  // what it would see pasted into an empty page, and the site's CSS can't leak in.
  function mount(host, b, { reducedMotion = false } = {}) {
    const root = host.shadowRoot || host.attachShadow({ mode: "open" });
    let css = b.css;
    if (reducedMotion) css = css.replace(/@media\s*\(prefers-reduced-motion:\s*reduce\)/g, "@media all");
    root.innerHTML =
      `<style>:host{all:initial;display:grid;place-items:center;font-size:16px;line-height:normal;color:#000}\n${css}</style>` +
      b.html;
    host.style.background = b.surface;
    root.__button = b; // the sheet stage is reused, so look the button up at click time
    if (!root.__wired) {
      root.addEventListener("click", (e) => demo(e, root, root.__button));
      root.__wired = true;
    }
  }

  /* ---------- Demo states ---------- */

  function demo(e, root, b) {
    const link = e.target.closest('a[href="#"]');
    if (link) {
      e.preventDefault();
      pager(link);
      return;
    }
    const btn = e.target.closest("button");
    if (!btn) return;

    const details = btn.closest("details");
    if (details && !btn.matches("summary")) details.open = false;

    if (b.demo === "latch") {
      if (btn.hasAttribute("aria-pressed")) btn.setAttribute("aria-pressed", "true");
      else root.querySelectorAll("[aria-pressed]").forEach((x) => x.setAttribute("aria-pressed", "false"));
      return;
    }
    if (btn.hasAttribute("aria-pressed")) flip(btn, "aria-pressed");
    if (btn.getAttribute("role") === "switch") flip(btn, "aria-checked");
    if (btn.hasAttribute("aria-expanded")) flip(btn, "aria-expanded");
    if (btn.dataset.step) step(btn);

    switch (b.demo) {
      case "busy": return busy(btn);
      case "progress": return progress(btn);
      case "cycle": return cycle(btn);
      case "done": return flash(btn, "done", 1600);
      case "error": return flash(btn, "error", 1200);
    }
  }

  const flip = (el, attr) => el.setAttribute(attr, String(el.getAttribute(attr) !== "true"));

  function busy(btn) {
    if (btn.getAttribute("aria-busy") === "true") return;
    btn.setAttribute("aria-busy", "true");
    setTimeout(() => btn.setAttribute("aria-busy", "false"), 2200);
  }

  function progress(btn) {
    if (btn.getAttribute("aria-busy") === "true") return;
    const label = btn.querySelector(".bb-fill__label");
    const idle = label.dataset.idle || (label.dataset.idle = label.textContent);
    let p = 0;
    btn.setAttribute("aria-busy", "true");
    const tick = () => {
      p = Math.min(100, p + 2 + Math.random() * 6);
      const n = Math.round(p);
      btn.style.setProperty("--progress", n);
      label.textContent = n < 100 ? `Uploading ${n}%` : "Uploaded";
      if (n < 100) return setTimeout(tick, 90);
      btn.setAttribute("aria-busy", "false");
      setTimeout(() => {
        btn.style.setProperty("--progress", 0);
        label.textContent = idle;
      }, 1600);
    };
    tick();
  }

  function cycle(btn) {
    if (btn.dataset.state && btn.dataset.state !== "idle") return;
    btn.dataset.state = "working";
    setTimeout(() => {
      btn.dataset.state = "done";
      setTimeout(() => (btn.dataset.state = "idle"), 2000);
    }, 1600);
  }

  function flash(btn, state, ms) {
    clearTimeout(btn.__flash);
    delete btn.dataset.state;
    void btn.offsetWidth; // restart the animation if it is already running
    btn.dataset.state = state;
    btn.__flash = setTimeout(() => delete btn.dataset.state, ms);
  }

  function step(btn) {
    const group = btn.closest('[role="group"]');
    const out = group.querySelector("output");
    const n = Math.max(0, Math.min(9, Number(out.textContent) + Number(btn.dataset.step)));
    out.textContent = n;
    group.querySelector('[data-step="-1"]').disabled = n === 0;
    group.querySelector('[data-step="1"]').disabled = n === 9;
  }

  function pager(link) {
    const nav = link.closest("nav");
    if (!nav) return;
    const pages = [...nav.querySelectorAll("a:not(.bb-pager__step)")];
    const cur = pages.findIndex((a) => a.getAttribute("aria-current") === "page");
    let next = pages.indexOf(link);
    if (next === -1) next = Math.max(0, Math.min(pages.length - 1, cur + (/next/i.test(link.textContent) ? 1 : -1)));
    pages.forEach((a) => a.removeAttribute("aria-current"));
    pages[next].setAttribute("aria-current", "page");
  }

  function hintFor(b) {
    const h = b.html;
    if (b.demo === "latch") return "Press Play and it latches down. Stop, Rewind or Fast forward releases it.";
    if (b.demo === "busy") return "Click it to see the busy state. Your code sets aria-busy; here it lasts two seconds.";
    if (b.demo === "progress") return "Click it to run a pretend upload. Your code sets --progress from 0 to 100 and updates the label.";
    if (b.demo === "cycle") return "Click it to run through working and done. Your code sets data-state.";
    if (b.demo === "done") return "Click it to see the confirmation. Your code sets data-state=\"done\" after the copy succeeds.";
    if (b.demo === "error") return "Click it to see the error state. Your code sets data-state=\"error\".";
    if (b.demo === "stepper") return "Use minus and plus to change the count. Minus disables itself at zero.";
    if (/role="switch"/.test(h)) return "Click it to switch on and off. The state lives in aria-checked.";
    if (/aria-expanded/.test(h)) return "Click it to open and close. The state lives in aria-expanded.";
    if (/aria-pressed/.test(h)) return "Click it to toggle. The state lives in aria-pressed.";
    if (/<details/.test(h)) return "Open the caret menu with a click, Enter or Space.";
    if (/type="radio"|type="checkbox"/.test(h)) return "Native form controls: try the keyboard as well as the mouse.";
    if (/aria-current/.test(h)) return "Click a page number, Previous or Next to move the current page.";
    return "Hover, focus and press it. Every state is in the CSS.";
  }

  /* ---------- Copy ---------- */

  async function copy(text, trigger) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = Object.assign(document.createElement("textarea"), { value: text });
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    const label = trigger.dataset.label || (trigger.dataset.label = trigger.textContent);
    trigger.textContent = "Copied";
    trigger.dataset.done = "";
    clearTimeout(trigger.__t);
    trigger.__t = setTimeout(() => {
      trigger.textContent = label;
      delete trigger.dataset.done;
    }, 1400);
  }

  /* ---------- Catalog ---------- */

  const catalog = $("#catalog");
  const items = [];

  for (const cat of categories) {
    const list = buttons.filter((b) => b.category === cat.dir);
    const section = document.createElement("section");
    section.className = "drawer";
    section.dataset.category = cat.dir;
    section.setAttribute("aria-labelledby", `drawer-${cat.dir}`);
    section.innerHTML = `
      <div class="drawer__head">
        <h2 id="drawer-${cat.dir}">${cat.title}</h2>
        <p>${cat.blurb}</p>
      </div>
      <ul class="grid"></ul>`;
    const grid = $(".grid", section);

    for (const b of list) {
      const li = document.createElement("li");
      li.className = "item";
      li.innerHTML = `
        <div class="stage"></div>
        <div class="item__caption">
          <div class="item__title"><p class="tag">${b.id}</p><h3 id="name-${b.id}">${b.name}</h3></div>
          <p class="item__note">${escapeHtml(b.note)}</p>
          <div class="item__actions">
            <button type="button" class="action action--primary" data-open="${b.id}" aria-describedby="name-${b.id}">Open</button>
            <button type="button" class="action" data-copy="html" data-id="${b.id}" aria-describedby="name-${b.id}">Copy HTML</button>
            <button type="button" class="action" data-copy="css" data-id="${b.id}" aria-describedby="name-${b.id}">Copy CSS</button>
          </div>
        </div>`;
      mount($(".stage", li), b);
      grid.append(li);
      items.push({
        b,
        li,
        section,
        hay: [b.id, b.name, b.note, b.tags.join(" "), cat.title, cat.dir].join(" ").toLowerCase(),
      });
    }
    catalog.append(section);
  }

  $("#total-count").textContent = buttons.length;

  /* ---------- Search and filters ---------- */

  const q = $("#q");
  const filters = $(".filters");
  let active = "all";

  const filterBtn = (key, label, n) =>
    `<button type="button" class="filter" data-filter="${key}" aria-pressed="${key === active}">${label}<span>${n}</span></button>`;
  filters.innerHTML =
    filterBtn("all", "All", buttons.length) +
    categories.map((c) => filterBtn(c.dir, c.title, buttons.filter((b) => b.category === c.dir).length)).join("");

  function apply() {
    const terms = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const it of items) {
      const ok = (active === "all" || it.b.category === active) && terms.every((t) => it.hay.includes(t));
      it.li.hidden = !ok;
      if (ok) shown++;
    }
    for (const section of catalog.querySelectorAll(".drawer")) {
      section.hidden = !section.querySelector(".item:not([hidden])");
    }
    $("#result-count").textContent =
      shown === buttons.length ? `${buttons.length} buttons` : `Showing ${shown} of ${buttons.length}`;
    const empty = $("#empty");
    empty.hidden = shown > 0;
    if (!shown) {
      const cat = categories.find((c) => c.dir === active);
      $("#empty-term").textContent = q.value.trim()
        ? `“${q.value.trim()}”${cat ? ` in ${cat.title}` : ""}`
        : cat ? cat.title : "";
    }
  }

  q.addEventListener("input", apply);
  filters.addEventListener("click", (e) => {
    const f = e.target.closest("[data-filter]");
    if (!f) return;
    active = f.dataset.filter;
    filters.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === f)));
    apply();
  });
  $("#clear").addEventListener("click", () => {
    q.value = "";
    active = "all";
    filters.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.filter === "all")));
    apply();
    q.focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !e.target.closest("input, textarea, dialog")) {
      e.preventDefault();
      q.focus();
    }
  });
  apply();

  /* ---------- Detail sheet ---------- */

  const sheet = $("#sheet");
  const rm = $("#sheet-rm");
  let current = null;

  function open(id, { updateHash = true } = {}) {
    const b = byId.get(id);
    if (!b) return;
    current = b;
    $("#sheet-id").textContent = b.id;
    $("#sheet-title").textContent = b.name;
    $("#sheet-note").textContent = b.note;
    $("#sheet-hint").textContent = hintFor(b);
    $("#sheet-tags").innerHTML = b.tags.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
    $("#sheet-html").textContent = b.html;
    $("#sheet-css").textContent = b.css;
    $("#sheet-file").href = REPO + b.file;
    rm.checked = matchMedia("(prefers-reduced-motion: reduce)").matches;
    mount($("#sheet-stage"), b, { reducedMotion: rm.checked });
    if (!sheet.open) sheet.showModal();
    if (updateHash) history.replaceState(null, "", `#${b.id}`);
  }

  rm.addEventListener("change", () => current && mount($("#sheet-stage"), current, { reducedMotion: rm.checked }));
  $("#sheet-close").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener("close", () => {
    current = null;
    history.replaceState(null, "", location.pathname + location.search);
  });

  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-open]");
    if (opener) return open(opener.dataset.open);
    const copier = e.target.closest("[data-copy]");
    if (copier) {
      const b = copier.dataset.id ? byId.get(copier.dataset.id) : current;
      if (b) copy(copier.dataset.copy === "css" ? b.css : b.html, copier);
    }
  });

  const fromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1)).toUpperCase();
    if (byId.has(id)) open(id, { updateHash: false });
  };
  addEventListener("hashchange", fromHash);
  fromHash();

  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  }
})();
