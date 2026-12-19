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
| `demo` | no | Names a demo handler in `website/app.js` when the site has to play the part of your app, for example to set `aria-busy` or `data-state`. Toggles with `aria-pressed`, `aria-checked` and `aria-expanded` work without one. A new demo name also needs a line in `DEMO_HINTS` in the same file, saying what the demo does and what your code sets; the build fails without it. |
| `contrast` | no | `native`, when the button has no `forced-colors` rule because you checked it in a contrast theme and it keeps its edge and its states without one. Leave it out when the button has a rule. |

To add a category, add a line to `categories` in `scripts/build.mjs` with a new two-letter code. Put it where it fits in the order; part numbers are counted per category, so existing ones do not change.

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

The build also regenerates `website/catalog.js`, the pre-rendered tiles in `website/index.html`, the README catalog and the count badge. Commit those generated files with your button. CI runs the lint tests and the site tests (`scripts/site.test.mjs`, in headless Chrome), `node scripts/build.mjs --check` (which fails if the generated files are stale), a syntax check of `website/app.js` and `node scripts/smoke.mjs`, which checks that every tile, its data and the files the site loads agree.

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

## Credit

Button Bank is made by TMHSDigital. Contributions are credited through the Git history.
