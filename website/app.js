// Button Bank showcase. Hydrates the tiles that scripts/build.mjs pre-renders
// into index.html: mounts each preview in a shadow root, paints the screen
// reader readout, runs search and filters, the detail sheet and copying, and
// drives the demo states that a real app would set (aria-pressed, aria-busy,
// data-state and so on).
(() => {
  "use strict";

  const { categories, buttons } = window.BUTTON_BANK;
  const REPO = "https://github.com/TMHSDigital/Button-Bank/blob/main/";
  const byId = new Map(buttons.map((b) => [b.id, b]));

  // Each button's HTML and CSS live in its category's file (catalog/<dir>.json),
  // fetched once, the first time a button of that category is needed.
  const codeFiles = new Map();
  function loadCode(b) {
    if (b.html !== undefined) return Promise.resolve(b);
    const cat = categories.find((c) => c.dir === b.category);
    if (!codeFiles.has(cat.dir)) {
      codeFiles.set(cat.dir, fetch(cat.codeUrl)
        .then((r) => {
          if (!r.ok) throw new Error(`${cat.codeUrl}: ${r.status}`);
          return r.json();
        })
        .then((code) => {
          for (const [id, part] of Object.entries(code)) if (byId.has(id)) Object.assign(byId.get(id), part);
        })
        .catch((err) => {
          codeFiles.delete(cat.dir); // try again next time
          throw err;
        }));
    }
    return codeFiles.get(cat.dir).then(() => b);
  }
  window.BBCatalog = { loadCode }; // for scripts/site.test.mjs
  const $ = (sel, el = document) => el.querySelector(sel);

  /* ---------- Rendering a button into an isolated stage ---------- */

  // Each preview gets its own shadow root, so the button's CSS sees exactly
  // what it would see pasted into an empty page, and the site's CSS can't leak in.
  // Browsers ignore @property inside shadow roots, but registrations made in the
  // document apply everywhere. Lift each button's @property rules out once.
  const registered = new Set();
  function liftProperties(css) {
    for (const [rule, name] of css.matchAll(/@property\s+(--[\w-]+)\s*\{[^}]*\}/g)) {
      if (registered.has(name)) continue;
      registered.add(name);
      const style = document.createElement("style");
      style.textContent = rule;
      document.head.append(style);
    }
  }

  // reducedMotion: undefined follows the visitor's setting (tiles); true or
  // false forces it (the sheet's checkbox), for both ways a button can write
  // the query: motion turned off under "reduce", or on under "no-preference".
  function mount(host, b, { reducedMotion, print = false } = {}) {
    liftProperties(b.css);
    const root = host.shadowRoot || host.attachShadow({ mode: "open" });
    let css = b.css;
    if (typeof reducedMotion === "boolean") {
      css = css
        .replace(/@media\s*\(prefers-reduced-motion:\s*reduce\)/g, reducedMotion ? "@media all" : "@media not all")
        .replace(/@media\s*\(prefers-reduced-motion:\s*no-preference\)/g, reducedMotion ? "@media not all" : "@media all");
    }
    if (print) css = css.replace(/@media\s+print\b/g, "@media all");
    // Demos keep their timers on the elements they drive (__t timeouts, __i
    // and __tick intervals). Stop them before the old markup is thrown away,
    // or intervals keep writing to detached nodes for the life of the page.
    for (const el of root.querySelectorAll("*")) {
      clearTimeout(el.__t);
      clearInterval(el.__i);
      clearInterval(el.__tick);
    }
    root.innerHTML =
      `<style>:host{all:initial;display:grid;place-items:center;font-size:16px;line-height:normal;color:#000}\n${css}</style>` +
      b.html;
    host.style.background = b.surface;
    root.__button = b; // the sheet stage is reused, so look the button up at click time
    root.__target = null;
    scheduleReadout(host);
    if (!root.__wired) {
      // keep the readout in step with whatever the demo or the visitor changes
      new MutationObserver(() => scheduleReadout(host)).observe(root, { subtree: true, attributes: true, childList: true, characterData: true });
      const aim = (e) => {
        const el = e.target.closest && e.target.closest(CONTROL);
        if (el) { root.__target = el; scheduleReadout(host); }
      };
      root.addEventListener("focusin", aim);
      root.addEventListener("pointerdown", aim);
      root.addEventListener("change", aim);
      root.addEventListener("click", (e) => demo(e, root, root.__button));
      root.addEventListener("change", (e) => {
        if (root.__button.demo === "slide") slide(e.target);
        if (root.__button.demo === "bulk") bulk(e.target);
      });
      root.addEventListener("submit", (e) => {
        e.preventDefault(); // previews never navigate
        const form = e.target;
        if (form.matches(".bb-compose")) return form.reset(); // "sent": the box empties and Send goes quiet
        if (!form.matches(".bb-typeok")) return;
        const btn = form.querySelector('[type="submit"]');
        const label = btn.dataset.label || (btn.dataset.label = btn.textContent);
        btn.textContent = "Deleted";
        setTimeout(() => { btn.textContent = label; form.reset(); }, 1600);
      });
      // drop zone: show the tray raised while something is dragged over it
      const dz = (e) => e.target.closest && e.target.closest(".bb-drop");
      root.addEventListener("dragover", (e) => { if (dz(e)) { e.preventDefault(); dz(e).dataset.state = "over"; } });
      root.addEventListener("dragleave", (e) => { if (dz(e) && !dz(e).contains(e.relatedTarget)) delete dz(e).dataset.state; });
      root.addEventListener("drop", (e) => {
        const zone = dz(e);
        if (!zone) return;
        e.preventDefault(); // never open the dropped file in the tab
        delete zone.dataset.state;
        const n = e.dataTransfer.files.length;
        const strong = zone.querySelector("strong");
        const label = strong.dataset.label || (strong.dataset.label = strong.innerHTML);
        strong.textContent = `${n} ${n === 1 ? "file" : "files"} ready`;
        later(zone, "__t", () => (strong.innerHTML = label), 2200);
      });
      // tabs: arrow keys move selection, per the ARIA tabs pattern
      root.addEventListener("keydown", (e) => {
        const tab = e.target.closest && e.target.closest('[role="tab"]');
        if (!tab || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
        e.preventDefault();
        const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
        let i = tabs.indexOf(tab);
        i = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        selectTab(tabs[i]);
        tabs[i].focus();
      });
      root.__wired = true;
    }
  }

  /* ---------- Readout: what a screen reader gets ---------- */

  // A compact take on the accessible name and state rules, enough for these
  // buttons: aria-labelledby, aria-label, labels, then the visible text, skipping
  // aria-hidden and hidden content. It runs in idle time, never during a press.
  const CONTROL = 'button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="switch"], [role="slider"], [role="tab"], [role="checkbox"], [role="radio"], [role="menuitem"], [tabindex]:not([tabindex="-1"])';
  const INPUT_ROLES = { checkbox: "checkbox", radio: "radio", range: "slider", button: "button", submit: "button", reset: "button", search: "searchbox", number: "spinbutton", file: "button" };

  function roleOf(el) {
    const r = el.getAttribute("role");
    if (r) return r.split(/\s+/)[0];
    const tag = el.localName;
    if (tag === "a") return "link";
    if (tag === "summary") return "button";
    if (tag === "select") return el.multiple ? "listbox" : "combobox";
    if (tag === "textarea") return "textbox";
    if (tag === "input") return INPUT_ROLES[el.type] || "textbox";
    return tag === "button" ? "button" : "generic";
  }

  // generated text counts, unless it carries its own alt text: content: "> " / ""
  const pseudo = (el, which) => {
    const m = getComputedStyle(el, which).content.match(/^"((?:[^"\\]|\\.)*)"(?:\s*\/\s*"((?:[^"\\]|\\.)*)")?$/);
    return m ? (m[2] ?? m[1]) : "";
  };
  function textOf(node, referenced) {
    if (node.nodeType === 3) return node.data;
    if (node.nodeType !== 1 || node.localName === "style" || node.localName === "script") return "";
    let cs = null;
    if (!referenced) {
      if (node.hidden || node.getAttribute("aria-hidden") === "true") return "";
      cs = getComputedStyle(node);
      if (cs.display === "none" || cs.visibility === "hidden") return "";
    }
    const label = node.getAttribute("aria-label");
    if (label) return ` ${label} `;
    if (node.localName === "img") return node.alt || "";
    if (node.localName === "input" || node.localName === "select" || node.localName === "textarea") return node.type === "button" || node.type === "submit" ? node.value : "";
    let text = [...node.childNodes].map((n) => textOf(n, false)).join("");
    if (cs) text = pseudo(node, "::before") + text + pseudo(node, "::after");
    return cs && !cs.display.startsWith("inline") ? ` ${text} ` : text;
  }
  const byIds = (root, ids) => ids.split(/\s+/).map((id) => { const t = root.getElementById(id); return t ? textOf(t, true) : ""; }).join(" ");
  const tidy = (s) => s.replace(/\u00ad/g, "").replace(/\s+/g, " ").trim();

  function nameOf(el, root) {
    const by = el.getAttribute("aria-labelledby");
    if (by) return tidy(byIds(root, by));
    const label = el.getAttribute("aria-label");
    if (label) return tidy(label);
    if (/^(input|select|textarea)$/.test(el.localName)) {
      if (/^(button|submit|reset)$/.test(el.type)) return el.value || (el.type === "submit" ? "Submit" : "Reset");
      const lab = (el.id && root.querySelector(`label[for="${el.id}"]`)) || el.closest("label");
      return tidy(lab ? textOf(lab, false) : el.title || el.placeholder || "");
    }
    return tidy(textOf(el, false)) || el.title || "";
  }

  function stateOf(el, role) {
    const at = (a) => el.getAttribute(a);
    const out = [];
    if (at("aria-pressed")) out.push(at("aria-pressed") === "true" ? "pressed" : at("aria-pressed") === "mixed" ? "partly pressed" : "not pressed");
    if (role === "switch") out.push(at("aria-checked") === "true" ? "on" : "off");
    else if (at("aria-checked")) out.push(at("aria-checked") === "true" ? "checked" : at("aria-checked") === "mixed" ? "partly checked" : "not checked");
    else if (el.localName === "input" && (el.type === "checkbox" || el.type === "radio")) out.push(el.checked ? "checked" : "not checked");
    if (at("aria-expanded")) out.push(at("aria-expanded") === "true" ? "expanded" : "collapsed");
    if (el.localName === "summary" && el.parentElement) out.push(el.parentElement.open ? "expanded" : "collapsed");
    if (at("aria-selected") === "true") out.push("selected");
    if (at("aria-current") && at("aria-current") !== "false") out.push("current");
    if (role === "slider") out.push(at("aria-valuetext") || at("aria-valuenow") || el.value);
    if (at("aria-busy") === "true") out.push("busy");
    if (at("aria-invalid") === "true") out.push("invalid");
    if (el.disabled || at("aria-disabled") === "true") out.push("unavailable");
    return out.join(", ") || "none";
  }

  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 60));
  function scheduleReadout(host) {
    if (host.__readout) return;
    host.__readout = true;
    idle(() => { host.__readout = false; paintReadout(host); }, { timeout: 800 });
  }

  // The control a preview's readout describes: the one last used, or else the
  // first control, or in a group the option that is chosen.
  function controlOf(root) {
    if (root.__target && root.__target.isConnected) return root.__target;
    let el = root.querySelector(CONTROL);
    if (el && el.type === "radio") el = root.querySelector('input[type="radio"]:checked') || el;
    if (el && el.getAttribute("role") === "tab") el = root.querySelector('[role="tab"][aria-selected="true"]') || el;
    return el;
  }

  // The readout rows for one control: role, name, state and description.
  function readoutOf(el, root) {
    if (!el) return ["none", "", "", ""];
    const role = roleOf(el);
    const desc = el.getAttribute("aria-describedby");
    return [role, nameOf(el, root) || "(no name)", stateOf(el, role), desc ? tidy(byIds(root, desc)) : "none"];
  }

  // For scripts/site.test.mjs, which checks the readout against Chrome's own
  // accessibility tree.
  window.BBReadout = { controlOf, readoutOf };

  function paintReadout(host) {
    const root = host.shadowRoot;
    const dl = host.id === "sheet-stage" ? $("#sheet-readout") : host.nextElementSibling;
    if (!root || !dl || !dl.matches(".readout") || !host.isConnected) return;
    const values = readoutOf(controlOf(root), root);
    if (!dl.firstElementChild) dl.innerHTML = "<div><dt>role</dt><dd></dd></div><div><dt>name</dt><dd></dd></div><div><dt>state</dt><dd></dd></div>";
    dl.querySelectorAll("dd").forEach((dd, i) => {
      const v = values[i];
      if (dd.textContent === v) return;
      if (dd.textContent && root.__shown === root.__button) {
        dd.classList.add("changed");
        clearTimeout(dd.__t);
        dd.__t = setTimeout(() => dd.classList.remove("changed"), 1500);
      } else dd.classList.remove("changed");
      dd.textContent = v;
    });
    root.__shown = root.__button;
  }

  /* ---------- Demo states ---------- */

  function demo(e, root, b) {
    const link = e.target.closest("a");
    if (link) {
      // previews never navigate: no mailto windows, no hash jumps
      e.preventDefault();
      const details = link.closest("details");
      if (details) details.open = false;
      if (link.getAttribute("href") === "#") pager(link);
      return;
    }
    const btn = e.target.closest("button");
    if (!btn || btn.getAttribute("aria-disabled") === "true") return;

    const details = btn.closest("details");
    if (details && !btn.matches("summary") && !details.matches(".bb-cover")) details.open = false;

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
      case "done": return flash(btn, "done", 1600);
      case "error": return flash(btn, "error", 1200);
      case "done-long": return flash(btn, "done", 2600);
      case "invalid": return void (btn.dataset.state = btn.dataset.state === "invalid" ? "idle" : "invalid");
      case "run": return run(btn);
      case "dial": return dial(btn);
      case "undo": return undo(btn);
      case "armed": return armed(btn);
      case "cart": return cart(btn, root);
      case "countdown": return countdown(btn);
      case "upload": return upload(btn);
      case "record": return record(btn);
      case "speed": return speed(btn);
      case "tabs": return btn.matches('[role="tab"]') && selectTab(btn);
      case "sort": return sortBy(btn);
      case "range": return pageRange(btn);
      case "locate": return locate(btn);
      case "zoom": return zoom(btn);
      case "resend": return resend(btn);
      case "helpful": return helpful(btn);
      case "passkey": return passkey(btn);
      case "reveal": return reveal(btn);
      case "hunk": return hunk(btn);
      case "run-cell": return runCell(btn);
      case "ticket": return ticket(btn, root);
      case "coupon": return coupon(btn);
      case "cooldown": return cooldown(btn);
      case "elapsed": return elapsed(btn);
      case "unsaved": return unsaved(btn);
      case "refresh": return refresh(btn);
      case "compass": return compass(btn);
      case "odometer": return odometer(btn);
      case "renew": return renew(btn);
      case "bisect": return bisect(btn);
      case "dice": return dice(btn, root);
      case "stop": return stopRequest(btn);
      case "tempo": return tempo(btn);
    }
  }

  const later = (el, key, fn, ms) => {
    clearTimeout(el[key]);
    el[key] = setTimeout(fn, ms);
  };

  // LD-06: honest elapsed time for work of unknown length, with Cancel
  function elapsed(btn) {
    const box = btn.closest(".bb-elapsed");
    const go = box.querySelector(".bb-elapsed__go");
    const label = box.querySelector(".bb-elapsed__label");
    const live = box.querySelector(".bb-elapsed__live");
    const idle = label.dataset.idle || (label.dataset.idle = label.textContent);
    const stop = (text, said) => {
      clearInterval(box.__tick);
      delete box.dataset.state;
      go.removeAttribute("aria-disabled");
      if (box.getRootNode().activeElement === box.querySelector(".bb-elapsed__cancel")) go.focus();
      label.textContent = text;
      live.textContent = said;
      later(box, "__t", () => (label.textContent = idle), 2500);
    };
    if (btn.matches(".bb-elapsed__cancel")) return stop(idle, "Export cancelled");
    clearTimeout(box.__t);
    let s = 0;
    box.dataset.state = "working";
    go.setAttribute("aria-disabled", "true");
    label.textContent = "Exporting, 0:00";
    live.textContent = "Export started";
    box.__tick = setInterval(() => {
      s += 1;
      if (s >= 7) return stop(`Exported in ${s} seconds`, "Export finished");
      label.textContent = `Exporting, 0:${String(s).padStart(2, "0")}`;
    }, 1000);
  }

  // FM-05: dirty, saving, saved, then a pretend edit makes it dirty again
  function unsaved(btn) {
    const box = btn.closest(".bb-unsaved");
    if (box.dataset.state !== "dirty") return;
    const count = box.querySelector(".bb-unsaved__count");
    box.dataset.state = "saving";
    btn.setAttribute("aria-disabled", "true");
    later(box, "__t", () => {
      const now = new Date().toTimeString().slice(0, 5);
      box.dataset.state = "saved";
      box.querySelector(".bb-unsaved__time").textContent = `at ${now}`;
      count.textContent = "Nothing to save";
      box.querySelector(".bb-unsaved__live").textContent = `Saved at ${now}`;
      later(box, "__t", () => {
        box.dataset.state = "dirty";
        count.textContent = "1 unsaved change";
        btn.removeAttribute("aria-disabled");
      }, 3500);
    }, 900);
  }

  // DT-05: loading, fresh, and back to stale so the preview can be replayed
  function refresh(btn) {
    const box = btn.closest(".bb-fresh");
    const age = box.querySelector(".bb-fresh__age b");
    const label = box.querySelector(".bb-fresh__label");
    box.dataset.state = "loading";
    btn.setAttribute("aria-disabled", "true");
    label.textContent = "Refreshing";
    later(box, "__t", () => {
      delete box.dataset.state;
      btn.removeAttribute("aria-disabled");
      label.textContent = "Refresh";
      age.textContent = "just now";
      later(box, "__t", () => {
        box.dataset.state = "stale";
        age.textContent = "14 minutes ago";
      }, 6000);
    }, 1400);
  }

  // LC-04: turn back to north, then the "map" turns again for another go
  function compass(btn) {
    const name = btn.querySelector(".bb-compass__name");
    btn.style.setProperty("--bearing", "0deg");
    name.textContent = "Reset to north, map facing north";
    later(btn, "__t", () => {
      btn.style.setProperty("--bearing", "35deg");
      name.textContent = "Reset to north, map turned 35 degrees";
    }, 3000);
  }

  // MI-07: the router has flipped aria-pressed; roll the wheels to match
  function odometer(btn) {
    const n = btn.getAttribute("aria-pressed") === "true" ? 129 : 128;
    const digits = String(n).padStart(3, "0").split("");
    btn.querySelectorAll(".bb-odo__wheel").forEach((w, i) => w.style.setProperty("--d", digits[i]));
    btn.querySelector(".bb-odo__name").textContent = `Upvote, ${n} votes`;
  }

  // PR-04: stamp a new due date, cross out the old one, then run out of renewals
  function renew(btn) {
    const box = btn.closest(".bb-due");
    const list = box.querySelector("ol");
    const left = box.querySelector(".bb-due__left");
    const live = box.querySelector(".bb-due__live[role=status]");
    const dates = ["24 JAN", "14 FEB"];
    const used = list.children.length - 2;
    if (used >= dates.length) return;
    const last = list.lastElementChild;
    last.innerHTML = `<s><span class="bb-due__vh">was </span>${last.textContent}</s>`;
    const li = document.createElement("li");
    li.className = "bb-due--new";
    li.textContent = dates[used];
    list.append(li);
    const n = dates.length - used - 1;
    const due = dates[used].replace(/ (.)(.+)/, (m, a, b) => ` ${a}${b.toLowerCase()}`);
    left.textContent = n ? `${n} renewal left` : `No renewals left. Bring it back by ${due} or ask at the desk.`;
    live.textContent = `Renewed. Due ${due}.`;
    if (n) return;
    btn.setAttribute("aria-disabled", "true");
    later(box, "__t", () => {
      list.innerHTML = '<li><s><span class="bb-due__vh">was </span>13 DEC</s></li><li>3 JAN</li>';
      left.textContent = "2 renewals left";
      live.textContent = "";
      btn.removeAttribute("aria-disabled");
    }, 5000);
  }

  // DV-05: halve the range on each answer until one commit is left
  function bisect(btn) {
    const box = btn.closest(".bb-bisect");
    const ticks = [...box.querySelectorAll(".bb-bisect__range i")];
    const hashes = ["e02b7c1", "5d9a0f3", "b71c4e8", "0fa3d62", "c86e15b", "93d4a7e", "4e81b02", "a2f6c39", "7c0e9d4", "f15b82a", "3b97e60", "d4a21cf", "68e0b5d"];
    const q = box.querySelector(".bb-bisect__q");
    const left = box.querySelector(".bb-bisect__left");
    const live = box.querySelector(".bb-bisect__live");
    const st = box.__s || (box.__s = { good: 0, bad: 12 });
    const at = st.good + Math.floor((st.bad - st.good) / 2);
    if (btn.dataset.mark === "good") st.good = at; else st.bad = at;
    const n = st.bad - st.good;
    const draw = (mid) => ticks.forEach((t, i) => {
      t.toggleAttribute("data-out", i < st.good || i > st.bad);
      t.toggleAttribute("data-good", i === st.good);
      t.toggleAttribute("data-bad", i === st.bad);
      t.toggleAttribute("data-at", i === mid);
    });
    if (n === 1) {
      draw(-1);
      q.innerHTML = `First bad commit: <code>${hashes[st.bad]}</code>`;
      left.textContent = "Done. Run git bisect reset to go back.";
      live.textContent = `Found it. The first bad commit is ${hashes[st.bad]}.`;
      box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-disabled", "true"));
      later(box, "__t", () => {
        box.__s = { good: 0, bad: 12 };
        draw(6);
        q.innerHTML = `Does the bug happen at <code>${hashes[6]}</code>?`;
        left.textContent = "12 commits left, about 4 steps";
        live.textContent = "";
        box.querySelectorAll("button").forEach((b) => b.removeAttribute("aria-disabled"));
      }, 5000);
      return;
    }
    const next = st.good + Math.floor(n / 2);
    const steps = Math.ceil(Math.log2(n));
    draw(next);
    q.innerHTML = `Does the bug happen at <code>${hashes[next]}</code>?`;
    left.textContent = `${n} commits left, about ${steps} ${steps === 1 ? "step" : "steps"}`;
    live.textContent = `${n} commits left. Now testing ${hashes[next]}.`;
  }

  // GM-05: tumble, land, then say the number
  function dice(btn, root) {
    const live = root.querySelector(".bb-dice__live");
    const face = 1 + Math.floor(Math.random() * 6);
    btn.removeAttribute("data-rolling");
    void btn.offsetWidth;
    btn.setAttribute("data-rolling", "");
    live.textContent = "";
    later(btn, "__t", () => {
      btn.dataset.face = face;
      live.textContent = `Rolled a ${face}`;
    }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 250);
  }

  // HW-09: a stop request latches; the "bus" clears it at the stop
  function stopRequest(btn) {
    btn.setAttribute("aria-pressed", "true");
    if (btn.__t) return;
    btn.__t = setTimeout(() => {
      btn.__t = 0;
      btn.setAttribute("aria-pressed", "false");
    }, 5000);
  }

  // MD-06: average the last few gaps; announce only once tapping stops
  function tempo(btn) {
    const box = btn.closest(".bb-pedal");
    const now = performance.now();
    const taps = (box.__taps || []).filter((t) => now - t < 2000);
    taps.push(now);
    box.__taps = taps.slice(-5);
    if (box.__taps.length < 2) return;
    const gaps = box.__taps.slice(1).map((t, i) => t - box.__taps[i]);
    const bpm = Math.max(30, Math.min(300, Math.round(60000 / (gaps.reduce((a, b) => a + b) / gaps.length))));
    box.querySelector(".bb-pedal__bpm b").textContent = bpm;
    box.style.setProperty("--beat", `${(60 / bpm).toFixed(3)}s`);
    later(box, "__t", () => (box.querySelector("[role=status]").textContent = `Tempo ${bpm} beats per minute`), 1200);
  }

  function run(btn) {
    if (btn.dataset.state === "running") return;
    btn.dataset.state = "running";
    setTimeout(() => delete btn.dataset.state, 8200);
  }

  function dial(btn) {
    const names = ["Off", "1", "2", "3"];
    const pos = (Number(btn.dataset.pos || 0) + 1) % names.length;
    btn.dataset.pos = pos;
    btn.querySelector(".bb-rotary__value").textContent = names[pos];
  }

  function undo(btn) {
    const box = btn.closest(".bb-undo");
    if (btn.matches(".bb-undo__delete")) {
      box.dataset.state = "pending";
      box.querySelector(".bb-undo__undo").focus();
      later(box, "__t", () => {
        box.dataset.state = "gone";
        later(box, "__t", () => (box.dataset.state = "idle"), 2500);
      }, 5000);
    } else if (btn.matches(".bb-undo__undo")) {
      clearTimeout(box.__t);
      box.dataset.state = "idle";
      box.querySelector(".bb-undo__delete").focus();
    }
  }

  function armed(btn) {
    if (btn.dataset.state === "done") return;
    if (btn.dataset.state === "armed") {
      btn.dataset.state = "done";
      return later(btn, "__t", () => delete btn.dataset.state, 2000);
    }
    btn.dataset.state = "armed";
    later(btn, "__t", () => delete btn.dataset.state, 3000);
  }

  function cart(btn, root) {
    const badge = btn.querySelector(".bb-bag__count");
    const n = Math.min(99, Number(badge.textContent || 0) + 1);
    badge.textContent = n;
    btn.removeAttribute("data-bump");
    void btn.offsetWidth; // restart the bump
    btn.setAttribute("data-bump", "");
    root.querySelector(".bb-bag__live").textContent = `${n} ${n === 1 ? "item" : "items"} in your bag`;
  }

  function countdown(btn) {
    if (btn.dataset.state === "wait") return;
    const label = btn.querySelector(".bb-retry__label");
    const idle = label.dataset.idle || (label.dataset.idle = label.textContent);
    let s = 5;
    btn.dataset.state = "wait";
    btn.setAttribute("aria-disabled", "true");
    const tick = () => {
      if (s === 0) {
        delete btn.dataset.state;
        btn.removeAttribute("aria-disabled");
        label.textContent = idle;
        return;
      }
      label.textContent = `Try again in ${s} s`;
      s--;
      setTimeout(tick, 1000);
    };
    tick();
  }

  function upload(btn) {
    const chip = btn.closest(".bb-chipfile");
    const status = chip.querySelector(".bb-chipfile__status");
    clearInterval(chip.__i);
    chip.style.setProperty("--progress", 0);
    status.textContent = "Cancelled";
    // the preview starts it again, then runs it to the end
    later(chip, "__t", () => {
      let p = 0;
      chip.__i = setInterval(() => {
        p = Math.min(100, p + 4);
        chip.style.setProperty("--progress", p);
        status.textContent = `${((p / 100) * 2.4).toFixed(1)} of 2.4 MB`;
        if (p < 100) return;
        clearInterval(chip.__i);
        chip.dataset.state = "done";
        status.textContent = "2.4 MB, uploaded";
        later(chip, "__t", () => {
          delete chip.dataset.state;
          chip.style.setProperty("--progress", 35);
          status.textContent = "0.8 of 2.4 MB";
        }, 2500);
      }, 80);
    }, 1200);
  }

  function record(btn) {
    const time = btn.querySelector(".bb-rec__time");
    clearInterval(btn.__i);
    if (btn.getAttribute("aria-pressed") !== "true") return (time.textContent = "0:00");
    const start = Date.now();
    btn.__i = setInterval(() => {
      const s = Math.floor((Date.now() - start) / 1000);
      time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    }, 250);
  }

  function speed(btn) {
    const steps = ["1", "1.25", "1.5", "2"];
    const next = steps[(steps.indexOf(btn.dataset.speed) + 1) % steps.length];
    btn.dataset.speed = next;
    btn.querySelector(".bb-speed__val").textContent = `${next}×`;
  }

  function sortBy(btn) {
    const th = btn.closest("th");
    const next = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
    th.closest("tr").querySelectorAll("th").forEach((x) => x.removeAttribute("aria-sort"));
    th.setAttribute("aria-sort", next);
  }

  function pageRange(btn) {
    const box = btn.closest(".bb-dense");
    const size = 50, total = 1284;
    let start = Number(box.dataset.start || 1) + (/next/i.test(btn.getAttribute("aria-label")) ? size : -size);
    start = Math.max(1, Math.min(start, total - ((total - 1) % size)));
    box.dataset.start = start;
    const end = Math.min(start + size - 1, total);
    box.querySelector(".bb-dense__range b").textContent = `${start.toLocaleString()}–${end.toLocaleString()}`;
    const [prev, next] = box.querySelectorAll(".bb-dense__nav button");
    prev.disabled = start === 1;
    next.disabled = end === total;
  }

  function locate(btn) {
    if (btn.dataset.state === "searching") return;
    btn.dataset.state = "searching";
    later(btn, "__t", () => {
      btn.dataset.state = "found";
      later(btn, "__t", () => delete btn.dataset.state, 2500);
    }, 1800);
  }

  function zoom(btn) {
    const box = btn.closest(".bb-zoom");
    const out = box.querySelector("output");
    const level = Math.max(3, Math.min(18, Number(out.textContent) + Number(btn.dataset.zoom)));
    out.textContent = level;
    box.querySelector('[data-zoom="1"]').disabled = level === 18;
    box.querySelector('[data-zoom="-1"]').disabled = level === 3;
  }

  function resend(btn) {
    const box = btn.closest(".bb-failed");
    box.dataset.state = "sending";
    later(box, "__t", () => {
      box.dataset.state = "sent";
      later(box, "__t", () => delete box.dataset.state, 2500);
    }, 1400);
  }

  function helpful(btn) {
    // a pair, not two toggles: choosing one releases the other
    btn.closest('[role="group"]').querySelectorAll("[aria-pressed]").forEach((x) => x.setAttribute("aria-pressed", String(x === btn)));
  }

  function passkey(btn) {
    if (btn.dataset.state === "waiting") return;
    btn.dataset.state = "waiting";
    later(btn, "__t", () => delete btn.dataset.state, 2600);
  }

  function reveal(btn) {
    // aria-pressed was flipped by the generic toggle; mirror it onto the input
    btn.closest(".bb-reveal").querySelector("input").type = btn.getAttribute("aria-pressed") === "true" ? "text" : "password";
  }

  function hunk(btn) {
    const box = btn.closest(".bb-hunk");
    if (btn.matches(".bb-hunk__yes")) box.dataset.state = "accepted";
    else if (btn.matches(".bb-hunk__no")) box.dataset.state = "rejected";
    else if (btn.matches(".bb-hunk__undo")) delete box.dataset.state;
    (box.querySelector(box.dataset.state ? ".bb-hunk__undo" : ".bb-hunk__yes")).focus();
  }

  function runCell(btn) {
    const cell = btn.closest(".bb-cell");
    if (cell.dataset.state === "running") return;
    cell.dataset.state = "running";
    later(cell, "__t", () => {
      delete cell.dataset.state;
      const count = cell.querySelector(".bb-cell__count");
      count.textContent = `[${Number(count.textContent.replace(/\D/g, "")) + 1}]`;
    }, 1300);
  }

  function ticket(btn, root) {
    const b = btn.querySelector(".bb-queue__ticket b");
    const ahead = btn.querySelector(".bb-queue__ahead");
    const n = Number(b.textContent) + 1;
    const a = (n % 5) + 1;
    b.textContent = n;
    ahead.textContent = `${a} ahead of you`;
    root.querySelector(".bb-queue__status").textContent = `Your number is ${n}, with ${a} ahead of you.`;
    btn.removeAttribute("data-bump");
    void btn.offsetWidth;
    btn.setAttribute("data-bump", "");
  }

  function coupon(btn) {
    const box = btn.closest(".bb-coupon");
    const input = box.querySelector("input");
    if (btn.matches(".bb-coupon__remove")) {
      delete box.dataset.state;
      input.value = "";
      return input.focus();
    }
    if (input.value.trim().toUpperCase() === "SPRING10") {
      box.dataset.state = "applied";
      input.removeAttribute("aria-describedby");
      box.querySelector(".bb-coupon__remove").focus();
    } else {
      box.dataset.state = "invalid";
      box.querySelector(".bb-coupon__error").textContent = input.value.trim() ? `${input.value.trim().toUpperCase()} isn't a code we recognise. Check the spelling.` : "Type a code first.";
      input.setAttribute("aria-describedby", "bb-coupon-error");
      input.focus();
    }
  }

  function cooldown(btn) {
    if (btn.dataset.state === "cooldown") return;
    const left = btn.querySelector(".bb-ability__left");
    let s = 6;
    btn.dataset.state = "cooldown";
    btn.setAttribute("aria-disabled", "true");
    const tick = () => {
      if (s === 0) {
        delete btn.dataset.state;
        btn.removeAttribute("aria-disabled");
        return;
      }
      left.textContent = s--;
      setTimeout(tick, 1000);
    };
    tick();
  }

  function selectTab(tab) {
    const tabs = tab.parentElement.querySelectorAll('[role="tab"]');
    tabs.forEach((t) => {
      t.setAttribute("aria-selected", String(t === tab));
      t.tabIndex = t === tab ? 0 : -1;
    });
    const panel = tab.closest(".bb-folder").querySelector('[role="tabpanel"]');
    panel.setAttribute("aria-labelledby", tab.id);
    panel.textContent = { Receipts: "14 receipts this quarter", Contracts: "3 contracts up for renewal", Tax: "Return filed 9 April" }[tab.textContent] || "";
  }

  function bulk(input) {
    const box = input.closest(".bb-bulk");
    if (!box) return;
    const n = box.querySelectorAll("input:checked").length;
    box.querySelectorAll(".bb-bulk__bar button").forEach((b) => b.setAttribute("aria-disabled", String(n === 0)));
    box.querySelector(".bb-bulk__live").textContent = n ? `${n} selected` : "Nothing selected";
  }

  function slide(input) {
    const box = input.closest(".bb-slidepay");
    if (!box) return;
    const label = box.querySelector(".bb-slidepay__label");
    if (Number(input.value) >= 100) {
      box.dataset.state = "done";
      label.textContent = "Paid";
      return later(box, "__t", () => {
        delete box.dataset.state;
        label.textContent = input.getAttribute("aria-label");
        input.value = 0;
      }, 2200);
    }
    // not far enough: spring back
    const back = () => {
      input.value = Math.max(0, Number(input.value) - 8);
      if (Number(input.value) > 0) requestAnimationFrame(back);
    };
    back();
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

  // One hint per demo name. scripts/build.mjs reads these keys and fails on a
  // button whose demo: has no entry here, so a demo cannot ship without one.
  const DEMO_HINTS = {
    latch: "Press Play and it latches down. Stop, Rewind or Fast forward releases it.",
    busy: "Click it to see the busy state. Your code sets aria-busy; here it lasts two seconds.",
    progress: "Click it to run a pretend upload. Your code sets --progress from 0 to 100 and updates the label.",
    done: "Click it to see the confirmation. Your code sets data-state=\"done\" after the copy succeeds.",
    error: "Click it to see the error state. Your code sets data-state=\"error\".",
    stepper: "Use minus and plus to change the count. Minus disables itself at zero.",
    dial: "Click it to turn the knob one detent. Your code sets data-pos from 0 to 3 and writes the setting.",
    slide: "Drag the handle all the way, or focus it and press End. Anything short of the end springs back.",
    undo: "Delete, then undo within five seconds, or let the bar run out.",
    armed: "Click once to arm it, then again within three seconds to delete.",
    cart: "Each click adds one item to the bag.",
    countdown: "Click it to see the wait state. Your code sets data-state=\"wait\"; here it lasts five seconds.",
    invalid: "Click it to switch the validation error on and off. Your code sets data-state=\"invalid\".",
    "done-long": "Click it to send. Your code sets data-state=\"done\".",
    run: "Click it to start an eight-second exposure. Your code sets data-state=\"running\".",
    form: "Type field-notes in the box. The button arms only on an exact match.",
    passkey: "Click it to see the waiting state. Your code sets data-state=\"waiting\" while the device prompt is open.",
    reveal: "Click the eye to show and hide the password. Your code switches the input type to match aria-pressed.",
    hunk: "Keep or drop the change, then Undo. Your code sets data-state on the wrapper.",
    "run-cell": "Run the cell. The count goes up by one when it finishes.",
    ticket: "Each press takes the next ticket.",
    coupon: "Apply SPRING10 to see the applied chip, or type anything else to see the error.",
    cooldown: "Use the ability to start its six-second cooldown. Your code sets data-state and aria-disabled.",
    skip: "Tab into this preview: the link is hidden until it has focus, then drops in from the top edge.",
    elapsed: "Start the export to watch the elapsed time, or cancel it. Your code sets data-state and writes the time.",
    unsaved: "Save, then wait: a pretend edit makes one change unsaved again. Your code sets data-state and the count.",
    refresh: "Refresh to see loading and then fresh data. After a while the preview goes stale again.",
    compass: "Press it to turn the map back to north. Your code sets --bearing from the map.",
    odometer: "Vote and unvote: only the last wheel turns. Your code sets aria-pressed and each wheel's --d.",
    target: "Hover an icon to see the 44px circle that takes the click.",
    bulk: "Tick a row or two. The CSS counts them, and the demo clears aria-disabled and announces the count, as your code would.",
    listen: "Click it to play and pause. The state lives in aria-pressed.",
    sort: "Click a column header to sort it. Your code sets aria-sort on the header cell.",
    range: "Step through the pages. The arrows disable at either end.",
    locate: "Click it to see searching and then found. Your code sets data-state.",
    zoom: "Zoom in and out. Each button disables at its limit.",
    resend: "Press Retry to see sending, then delivered.",
    helpful: "Choose Yes or No. Choosing one releases the other.",
    drop: "Drag a file from your desktop over it, or click to browse. The preview never uploads anything.",
    upload: "Press cancel: the upload stops, then the preview starts it again and runs it to done.",
    record: "Click it to start and stop recording. Your code sets aria-pressed and updates the time.",
    speed: "Each press steps to the next speed. Your code sets data-speed and the number.",
    tabs: "Click a tab, or focus one and use the arrow keys, Home and End.",
    stop: "Press it once and the sign lights. Like the real one, a second press does not cancel it. Your code sets aria-pressed back to false at the stop; here the bus arrives after five seconds.",
    renew: "Renew twice to stamp new dates and cross out the old ones. With no renewals left, your code sets aria-disabled and the reason under the button.",
    dice: "Roll it. The die tumbles and lands; your code picks the number, sets data-face and writes \"Rolled a 4\" to the status region.",
    tempo: "Tap it in time, at least twice. Your code works out the tempo from the gaps, sets --beat for the LED and announces it once tapping stops.",
    bisect: "Answer Good or Bad until one commit is left. Your code runs the checkout, then moves data-good, data-bad and data-at on the range and names the next commit.",
  };

  function hintFor(b) {
    if (b.demo && DEMO_HINTS[b.demo]) return DEMO_HINTS[b.demo];
    const h = b.html;
    if (/@media\s+print/.test(b.css)) return "Tick \"Preview print styles\" to see how it looks on paper.";
    if (/aria-keyshortcuts/.test(h)) return "The shortcut is shown on the button and declared with aria-keyshortcuts. Wiring the key itself is up to your app.";
    if (/animation-timeline/.test(b.css)) return "Scroll this page and the ring fills to match. It works with no script.";
    // many buttons handle contrast themes; only the hard-conditions drawer is about them
    if (b.category === "robust" && /forced-colors/.test(b.css)) return "Turn on a Windows contrast theme to see what it keeps.";
    if (/dir="rtl"/.test(h)) return "The second copy is the same CSS inside dir=\"rtl\": compare the padding, the corners and the arrow.";
    if (/aria-disabled/.test(h)) return "It ignores clicks. Hover or focus it and the reason underneath is highlighted.";
    if (/type="range"/.test(h)) return "A native range input: drag it, or use the arrow keys, Home and End.";
    if (/role="switch"/.test(h)) return "Click it to switch on and off. The state lives in aria-checked.";
    if (/aria-expanded/.test(h)) return "Click it to open and close. The state lives in aria-expanded.";
    if (/aria-pressed/.test(h)) return "Click it to toggle. The state lives in aria-pressed.";
    if (/<details/.test(h)) return "Opens with a click, Enter or Space. No script is involved.";
    if (/mailto:/.test(h)) return "A mailto link. In this preview it does not open your mail app.";
    if (/type="radio"|type="checkbox"/.test(h)) return "Native form controls: try the keyboard as well as the mouse.";
    if (/aria-current/.test(h)) return "Click a page number, Previous or Next to move the current page.";
    return "Hover, focus and press it. Every state is in the CSS.";
  }

  /* ---------- Copy ---------- */

  // text is null when the button's code could not be loaded
  async function copy(text, trigger) {
    let ok = text !== null;
    if (ok) try {
      await navigator.clipboard.writeText(text);
    } catch {
      // While the sheet is open everything outside it is inert, so the
      // fallback field has to go inside the dialog to be selectable.
      const box = trigger.closest("dialog[open]") || document.body;
      const ta = Object.assign(document.createElement("textarea"), { value: text });
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0";
      box.append(ta);
      ta.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      ta.remove();
    }
    const label = trigger.dataset.label || (trigger.dataset.label = trigger.textContent);
    const what = trigger.dataset.copy === "both" ? "HTML and CSS" : trigger.dataset.copy === "css" ? "CSS" : "HTML";
    const b = trigger.dataset.id ? byId.get(trigger.dataset.id) : current;
    const name = b ? `${what} for ${b.name}` : what;
    clearTimeout(trigger.__t);
    if (ok) {
      trigger.textContent = "Copied";
      $("#announcer").textContent = `${name} copied`;
      trigger.dataset.done = "";
    } else {
      // Say so instead of claiming success. In the sheet, select the code so
      // it can be copied by hand; on a tile, point to the sheet.
      trigger.textContent = "Copy failed";
      const code = text !== null && !trigger.dataset.id && (trigger.dataset.copy === "both"
        ? [$("#sheet-css"), $("#sheet-html")]
        : [$(what === "CSS" ? "#sheet-css" : "#sheet-html")]);
      if (code) {
        const selection = getSelection();
        selection.removeAllRanges();
        code.forEach((node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          selection.addRange(range);
        });
      }
      $("#announcer").textContent = code
        ? `Could not copy the ${name}. The code is selected instead.`
        : text === null
          ? `Could not load the ${name}. Check the connection and try again.`
          : `Could not copy the ${name}. Open the button to select the code.`;
    }
    trigger.__t = setTimeout(() => {
      trigger.textContent = label;
      delete trigger.dataset.done;
    }, ok ? 1400 : 2400);
  }

  /* ---------- Catalog ---------- */

  // The tiles are pre-rendered into index.html by scripts/build.mjs, so the page
  // has its full layout and content before any script runs. Here we only hydrate.
  const catalog = $("#catalog");
  // A tile with no catalog entry (an HTML/data mismatch) stays static HTML
  // rather than stopping every other tile from hydrating.
  const items = [...catalog.querySelectorAll(".item")].flatMap((li) => {
    const b = byId.get(li.dataset.id);
    if (!b) return [];
    const cat = categories.find((c) => c.dir === b.category);
    return [{ b, li, hay: [b.id, b.name, b.note, b.tags.join(" "), cat.title, cat.dir].join(" ").toLowerCase() }];
  });

  // Previews are the heaviest part of the page (a shadow root and live CSS each),
  // so mount them only as they come near the viewport.
  const stageOf = new Map(items.map((it) => [$(".stage", it.li), it.b]));
  // Mount from a queue, a few per frame, so a screenful of previews never
  // becomes one long task (and one huge style recalculation).
  const queue = [];
  let flushing = false;
  // Two per frame: the cost of a preview is mostly the style and layout of its
  // fresh shadow root, which lands in that frame's rendering, so the frame stays short.
  const flush = () => {
    for (let n = 0; n < 2 && queue.length; n++) {
      const el = queue.shift();
      mount(el, stageOf.get(el));
    }
    if (queue.length) requestAnimationFrame(flush);
    else flushing = false;
  };
  const enqueue = (el) => {
    loadCode(stageOf.get(el)).then(() => {
      queue.push(el);
      if (!flushing) {
        flushing = true;
        requestAnimationFrame(flush);
      }
    }, () => {}); // if the fetch fails the tile stays as static HTML
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          enqueue(e.target);
        }
      },
      { rootMargin: "800px 0px" }
    );
    stageOf.forEach((_, el) => io.observe(el));
  } else {
    stageOf.forEach((_, el) => enqueue(el));
  }

  /* ---------- Search and filters ---------- */

  const q = $("#q");
  const filters = $(".filters");
  let active = "all";

  const pressFilter = () =>
    filters.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.filter === active)));

  // The search and the category live in the query string (?q=…&cat=…), so a
  // filtered view can be shared, bookmarked and reloaded. Defaults are left out,
  // other parameters and the part-number hash are kept.
  const params = new URLSearchParams(location.search);
  q.value = params.get("q") || "";
  if (categories.some((c) => c.dir === params.get("cat"))) active = params.get("cat");
  pressFilter();

  const writeUrl = () => {
    const p = new URLSearchParams(location.search);
    const term = q.value.trim();
    term ? p.set("q", term) : p.delete("q");
    active === "all" ? p.delete("cat") : p.set("cat", active);
    const search = String(p) ? `?${p}` : "";
    // Safari throws past 100 history writes in 30 seconds; the URL is a nicety
    try {
      if (search !== location.search) history.replaceState(history.state, "", location.pathname + search + location.hash);
    } catch {}
  };
  // once typing pauses, not on every key
  let urlTimer;
  const writeUrlSoon = () => { clearTimeout(urlTimer); urlTimer = setTimeout(writeUrl, 300); };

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
    // Point each drawer's skip link at the next drawer still shown. The wording
    // and the last target come from scripts/build.mjs, via #catalog's data.
    const { skipTo, skipEnd, skipEndHref } = catalog.dataset;
    const open = [...catalog.querySelectorAll(".drawer:not([hidden])")];
    open.forEach((section, i) => {
      const link = $("[data-skip]", section);
      const next = open[i + 1];
      const h = next && $("h2", next);
      link.href = h ? `#${h.id}` : skipEndHref;
      link.textContent = h ? skipTo + h.textContent : skipEnd;
    });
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
    writeUrlSoon();
  }

  catalog.addEventListener("click", (e) => {
    const link = e.target.closest("[data-skip]");
    if (!link) return;
    // Move focus rather than the hash: the hash opens buttons by part number.
    e.preventDefault();
    const target = document.getElementById(link.getAttribute("href").slice(1));
    target.focus();
    target.scrollIntoView({ block: "start" });
  });

  q.addEventListener("input", apply);
  filters.addEventListener("click", (e) => {
    const f = e.target.closest("[data-filter]");
    if (!f) return;
    active = f.dataset.filter;
    pressFilter();
    apply();
  });
  $("#clear").addEventListener("click", () => {
    q.value = "";
    active = "all";
    pressFilter();
    apply();
    q.focus();
  });
  document.addEventListener("keydown", (e) => {
    // composedPath()[0] is where the key really went: e.target is only the
    // preview's host when the key was typed in a field inside its shadow root
    const t = e.composedPath()[0];
    const typing = t instanceof Element && (t.isContentEditable || t.closest("input, textarea, select, dialog"));
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) {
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
    $("#sheet-tags").innerHTML = b.tags.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
    $("#sheet-file").href = REPO + b.file;
    rm.checked = matchMedia("(prefers-reduced-motion: reduce)").matches;
    pr.checked = false;
    // the code arrives with its category's file; usually it is already here
    const fill = () => {
      $("#sheet-hint").textContent = hintFor(b);
      $("#sheet-html").textContent = b.html;
      $("#sheet-css").textContent = b.css;
      pr.closest("label").hidden = !/@media\s+print/.test(b.css);
      remount();
    };
    if (b.html !== undefined) fill();
    else {
      for (const id of ["#sheet-hint", "#sheet-html", "#sheet-css"]) $(id).textContent = "";
      $("#sheet-stage").shadowRoot?.replaceChildren();
      loadCode(b).then(() => current === b && fill(), () => {
        if (current === b) $("#sheet-hint").textContent = "This button's code did not load. Check the connection and open it again.";
      });
    }
    setSteps(b);
    if (!sheet.open) sheet.showModal();
    if (updateHash) history.replaceState(null, "", `#${b.id}`);
  }

  // Previous and Next follow the tiles as the catalog shows them, so they keep
  // to the current search and filter. A button opened by a link from outside the
  // current view steps through the whole catalog instead.
  const steps = { prev: $("#sheet-prev"), next: $("#sheet-next") };
  function setSteps(b) {
    let list = items.filter((it) => !it.li.hidden);
    if (!list.some((it) => it.b === b)) list = items;
    const i = list.findIndex((it) => it.b === b);
    for (const [dir, link, label] of [[-1, steps.prev, "Previous"], [1, steps.next, "Next"]]) {
      const to = list[i + dir]?.b;
      link.hidden = !to;
      if (!to) continue;
      link.href = `#${to.id}`;
      link.dataset.id = to.id;
      // on a phone the name is only read out, so the sticky head stays one line
      link.innerHTML = `${label}: ${to.id}<span class="sheet__step-name"> ${escapeHtml(to.name)}</span>`;
    }
  }
  for (const link of Object.values(steps)) {
    link.addEventListener("click", (e) => {
      // a new tab or window still gets the plain link
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(link.dataset.id);
      sheet.scrollTop = 0;
      // focus stays on the link pressed; at either end that link goes, so move to the other
      if (link.hidden) (link === steps.next ? steps.prev : steps.next).focus();
      // inside the dialog: the page behind a modal is not read out
      $("#sheet-status").textContent = `${current.id}, ${current.name}`;
    });
  }

  const pr = $("#sheet-print");
  const remount = () => current && mount($("#sheet-stage"), current, { reducedMotion: rm.checked, print: pr.checked });
  rm.addEventListener("change", remount);
  pr.addEventListener("change", remount);
  $("#sheet-close").addEventListener("click", () => sheet.close());
  // Close on the backdrop only when the press both started and ended there: a
  // drag that selects code and is released past the sheet's edge (or the
  // reverse) also fires a click on the dialog, and must not close it.
  let downOnBackdrop = false;
  let upOnBackdrop = false;
  sheet.addEventListener("pointerdown", (e) => { downOnBackdrop = e.target === sheet; });
  sheet.addEventListener("pointerup", (e) => { upOnBackdrop = e.target === sheet; });
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet && downOnBackdrop && upOnBackdrop) sheet.close();
    downOnBackdrop = upOnBackdrop = false;
  });
  sheet.addEventListener("close", () => {
    current = null;
    $("#sheet-status").textContent = "";
    history.replaceState(null, "", location.pathname + location.search);
  });

  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-open]");
    if (opener) return open(opener.dataset.open);
    const copier = e.target.closest("[data-copy]");
    if (copier) {
      const b = copier.dataset.id ? byId.get(copier.dataset.id) : current;
      if (b) loadCode(b).then(() => copy(copier.dataset.copy === "both"
        ? `<style>\n${b.css}\n</style>\n\n${b.html}`
        : copier.dataset.copy === "css" ? b.css : b.html, copier), () => copy(null, copier));
    }
  });

  const fromHash = () => {
    // part numbers are plain ASCII; a mangled escape such as "#%E0" is no part number
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)).toUpperCase(); } catch { return; }
    if (byId.has(id)) return open(id, { updateHash: false });
    // a cut button keeps its number: send its old links to the closest one left
    const gone = (window.BUTTON_BANK.retired || []).find((r) => r.id === id);
    if (gone && byId.has(gone.see)) {
      history.replaceState(null, "", "#" + gone.see);
      open(gone.see, { updateHash: false });
      $("#announcer").textContent = `${gone.id}, ${gone.name}, was retired. Showing ${gone.see} instead.`;
    }
  };
  addEventListener("hashchange", fromHash);
  fromHash();

  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  }
})();
