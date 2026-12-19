# Contributing to Button Bank

This page covers what makes a good Button Bank button, the file format, the rules the build enforces, and how to check your work before opening a pull request.

## The bar

Every button starts from one specific idea, and the idea should be obvious from the button itself. Good starting points:

- A physical thing: a keycap, an elevator call button, a rubber stamp, a cartridge.
- A real situation: a delete button with an undo window, a send button that wakes up when there is text.
- A problem worth solving: a button that survives a contrast theme, a label that wraps in German at 200% text size.

What does not get in:

- Colour or radius swaps of a button that is already here.
- Default gradients, glassmorphism, glowing neon pills and pulsing "AI" sparkle.
- Emoji used as decoration.
- Filler labels such as "Click me", "Get started" or "Learn more". Labels say what happens ("Delete branch", "Pay $24.00").

If your idea is a variant of an existing button, say which one in the note (as RB-06 does for BR-02) and explain what the variant solves.

## The file

Each button is a single file: `buttons/<category>/<nn>-<slug>.html`.

- `<nn>` is the next free number in that category. **Never renumber existing files.** The number becomes the part number (`MT-01`), and part numbers are permalinks on the site.
- The file has three parts, in this order: a metadata comment, one `<style>` block, then the markup.

```html
<!--
name: Elevator call
tags: brass, round, latching, aria-pressed
note: One or two plain sentences: what it is, what it does when used, and anything your code must set.
surface: #c9cccd
demo: busy
-->
<style>
.bb-elevator { ... }
.bb-elevator:focus-visible { ... }
@media (prefers-reduced-motion: reduce) { ... }
</style>
<button class="bb-elevator" type="button" aria-pressed="false">3</button>
```

| Key | Required | What it is |
| --- | --- | --- |
| `name` | yes | Short and concrete, in sentence case. |
| `tags` | yes | Comma-separated. Used by the site's search. |
| `note` | yes | Shown on the tile and in the README. Describes the button, not its marketing. |
| `surface` | yes | Any CSS background. The tile previews the button on it, so choose the surface the button was designed for. |
| `demo` | no | Names a demo handler in `website/app.js` when the site has to play the part of your app, for example to set `aria-busy` or `data-state`. Toggles with `aria-pressed`, `aria-checked` and `aria-expanded` work without one. A new demo name needs two things in that file: a `case` for it in `demo()` that does what your app would do, and a line in `DEMO_HINTS` saying what the demo does and what your code sets. The build fails without the hint. |
| `contrast` | no | `native`, when the button has no `forced-colors` rule because you checked it in a contrast theme and it keeps its edge and its states without one. Leave it out when the button has a rule. |

To add a category, make its folder in `buttons/` and add a line to `categories` in `scripts/build.mjs` with four fields: `dir` (the folder name), `code` (a new two-letter code for its part numbers), `title` (the heading on the site and the filter label) and `blurb` (one line under the heading). Put it where it fits in the order; part numbers are counted per category, so existing ones do not change. The build reads only folders listed there, and only files named `<nn>-<slug>.html`, so a file in an unlisted folder or with another name is skipped without a warning.

### Removing a button

Part numbers are permalinks, so a removed button's number is never given to another one. Delete the file, then add an entry to the `retired` list in `scripts/build.mjs` with its old `id`, its `name`, the part number of the closest button that remains (`see`) and one line on `why`. The site sends old links to that button and says so.

## Rules the build checks

`node scripts/build.mjs` lints every button and fails on any of these. The rules live in `scripts/lint.mjs`, and `node --test "scripts/*.test.mjs"` checks each one against passing and failing examples.

1. **Metadata is complete and well formed.** `name`, `tags`, `note` and `surface` are all present, `demo` and `contrast` are the only other keys, and each value sits on one line, however long.
2. **Every class is prefixed with `bb-`,** in the CSS and in the markup. Use `bb-<slug>` and BEM-style children (`bb-slug__part`), so pasted buttons never collide with anything else. Dots inside `url()` and quoted strings are ignored. Every `id` and every radio group `name` is prefixed with `bb-` too.
3. **Nothing collides across the catalog.** No two buttons share a block class, an `id` or a radio group name, so any two can be pasted into one page.
4. **There is a `:focus-visible` style**, or `:has(:focus-visible)` for controls built on a hidden native input. A rule that only appears in a CSS comment does not count.
5. **Motion has an off switch.** If the CSS has a `transition` or `animation` (or any of their longhands), it also has a `prefers-reduced-motion` rule. Stop decorative motion. If the motion carries information, such as a timer bar, make it step rather than vanish.
6. **No script, and nothing that loads or sends.** No `<script>`, inline event handlers (`onclick=`), `javascript:` URLs, `<iframe>`, `<object>`, `<embed>`, `<base>`, `<meta>` or `<link>`, and no `action`, `formaction` or `srcdoc`. Buttons are HTML and CSS. State that only an app can know goes in an attribute your script sets (see the README's *States your code sets*).
7. **One `<style>` block.** Exactly one, before the markup.
8. **No `inherit` inside a `font` shorthand.** `font: 600 1rem/1 inherit` is invalid CSS, and the browser drops the whole declaration.
9. **A `demo` has a hint.** Its name must be a key of `DEMO_HINTS` in `website/app.js`.
10. **Contrast themes are handled.** The CSS has an `@media (forced-colors: active)` rule, or the metadata says `contrast: native` (see the table above). Not both.
11. **Part numbers stay unique and lead somewhere.** No two files make the same part number, no retired number is used again, and every retired number points to a button that exists.

The build also regenerates `website/catalog.js` (every button's name, note and tags), `website/catalog/<category>.json` (each category's HTML and CSS, loaded when the site needs it), the pre-rendered tiles in `website/index.html`, the README catalog and the count badge. Commit those generated files with your button. CI runs the lint tests and the site tests (`scripts/site.test.mjs`, in headless Chrome), `node scripts/build.mjs --check` (which fails if the generated files are stale), a syntax check of `website/app.js` and `node scripts/smoke.mjs`, which checks that every tile, its data and the files the site loads agree.

## Conventions checked in review

These are not automated, but a pull request will be asked to meet them:

- **Semantics first.** Use a `<button>` for actions and an `<a>` for navigation. Use native radios and checkboxes for choices, and `<details>` for disclosures. State lives in ARIA attributes (`aria-pressed`, `aria-checked`, `aria-expanded`, `aria-selected`, `aria-sort`, `aria-busy`, `aria-disabled`) or a `data-state` your code sets.
- **Accessible names.** Icon-only buttons get an `aria-label`. If a button has visible text, its accessible name contains that text: when the name needs more than the visible words, add visually hidden text inside the button rather than an `aria-label` that replaces them. Decorative SVG and decorative characters (brackets, prompts) stay out of the name.
- **Contrast.** Text meets 4.5:1 against its own background, or 3:1 for large text. The site's Lighthouse accessibility score is 100 and should stay there.
- **State is not colour alone.** Pair a colour change with a shape, a word or an icon change.
- **System fonts and inline SVG only.** No web fonts, icon fonts or images, so the button looks the same wherever it is pasted.
- **Fits a tile.** Previews are about 17.5rem wide on a phone. Wide components use `width: min(…, 100%)` with `box-sizing: border-box`, because the default `content-box` adds the padding on top of 100%.
- **Direction and zoom.** Directional details (padding beside an icon, arrows) use logical properties and flip under `:dir(rtl)`. Sizes in `em` survive 200% text.
- **Contrast themes.** Windows contrast themes drop shadows, gradients and background colours. Under `@media (forced-colors: active)` the button still needs a visible edge (a `ButtonText` border), anything drawn with a gradient or a filled pseudo-element (knobs, icon bars, dots) needs a system-colour fill with `forced-color-adjust: none`, and a pressed, checked or selected part uses `Highlight` and `HighlightText`.

## Check it before you open a pull request

```sh
node scripts/build.mjs          # lint and regenerate
node --test "scripts/*.test.mjs"  # lint rules, plus site tests in headless Chrome if it is installed
python -m http.server 8000      # from the repo root, then open http://localhost:8000/website/
```

On the local site:

- Look at your button at 1440, 768 and 375 pixels wide.
- Tab to it and check the focus style.
- Open it and try every state.
- Tick **Preview with reduced motion**, and **Preview print styles** if it has any.
- Turn on a contrast theme, or in Chrome DevTools use Rendering, then Emulate CSS media feature forced-colors, and check the edge and every state.
- Set the browser's text size to 200% and check that nothing is cut off.

Run Lighthouse on the page if you changed anything outside `buttons/`.

## Site fonts

The site (not the buttons) is set in Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono by the Braille Institute, under the SIL Open Font License (`website/fonts/OFL.txt`). Both files in `website/fonts/` are the Latin subsets that Google Fonts serves for the variable fonts, taken on 2026-12-17:

| File | Font | Version | Weights | Google Fonts | SHA-1 |
| --- | --- | --- | --- | --- | --- |
| `atkinson-next.woff2` | Atkinson Hyperlegible Next | 2.001 | 200–800 | v7 | `04327e57a28995dd763bc9960340bc3ef2240c3d` |
| `atkinson-mono.woff2` | Atkinson Hyperlegible Mono | 2.001 | 200–800 | v8 | `b9fe18859c02d790a48367c51a158fa5bf2e0391` |

Both cover 219 characters: U+0020-007E, U+00A0-00AC, U+00AE-00B4, U+00B6-00FF, U+0102, U+0131, U+0152-0153, U+02C6, U+02DA, U+02DC, U+0300-0301, U+0303-0304, U+0308, U+2009, U+2013-2014, U+2018-201A, U+201C-201E, U+2022, U+2026, U+2039-203A, U+2044, U+20AC, U+2122, U+2212, U+2215.

To update them, open `https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@200..800&family=Atkinson+Hyperlegible+Mono:wght@200..800&display=swap` in a current browser, download the `woff2` URL in each `/* latin */` block, replace the two files, and update this table. Then check the site's Lighthouse scores, since both fonts are preloaded.

## Credit

Button Bank is made by TMHSDigital. Contributions are credited through the Git history.
