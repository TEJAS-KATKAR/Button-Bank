<p align="center">
  <a href="https://tmhsdigital.github.io/Button-Bank/"><img src=".github/assets/banner.png" alt="Button Bank: buttons in plain HTML and CSS, each with a live screen reader readout. Shown: a rubber stamp, an elevator call button, a slide switch and a Caps Lock key, each with the role, name and state a screen reader gets." width="100%"></a>
</p>

<p align="center">
  <a href="https://github.com/TMHSDigital/Button-Bank/actions/workflows/pages.yml"><img src="https://github.com/TMHSDigital/Button-Bank/actions/workflows/pages.yml/badge.svg" alt="Check and deploy site"></a>
  <a href="https://tmhsdigital.github.io/Button-Bank/"><img src="https://img.shields.io/badge/buttons-150-0d6b55?labelColor=1e2a26" alt="150 buttons"></a>
  <img src="https://img.shields.io/badge/dependencies-none-eef0ee?labelColor=1e2a26" alt="No dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-eef0ee?labelColor=1e2a26" alt="MIT license"></a>
</p>

# Button Bank

Buttons and button animations in plain HTML and CSS. Each one starts from a specific idea: a brass elevator call button, a strip of masking tape, an e-stop that latches, a delete button with a five-second undo, a verb that changes tense while it saves.

**Browse the live catalog at [tmhsdigital.github.io/Button-Bank](https://tmhsdigital.github.io/Button-Bank/).** Search by name or tag, filter by category, open any button to try its states, and copy the HTML and CSS. Under every preview, a readout shows what a screen reader gets from the button (its role, name and state) and updates as you press it.

## Use a button

1. Find the button on the site and press **Open** to try its states. Every button has a part number, such as `MT-01`, and `…/Button-Bank/#MT-01` links straight to it.
2. Press **Copy both** in the detail sheet to copy the CSS in a `<style>` tag followed by the HTML markup. Or use **Copy CSS** and **Copy HTML** separately, and copy the source file from [`buttons/`](buttons), which holds both.
3. If the button shows a state only your app knows, such as busy, pressed or done, set the attribute listed under [States your code sets](#states-your-code-sets).

### What every button does

Every class starts with `bb-`, so pasting a button never restyles anything else on your page. There is nothing to install: no framework, icon font or web font. Icons are inline SVG and fonts are system stacks, so a button looks the same wherever it lands.

Each button has its own `:focus-visible` style, drawn for the surface it was designed for. Toggles use `aria-pressed` or `role="switch"`, choices use native radios and checkboxes, menus use `<details>`, and icon-only buttons have accessible names. Many need no JavaScript at all.

Anything that moves stops or softens under `prefers-reduced-motion`; where the motion carries information, such as a timer bar, it steps instead. Under Windows contrast themes every button stays recognisable, by an edge or by the brackets, underline or link colour it is drawn with, and a pressed, checked or selected state stays visible in system colours. 87 buttons do that with their own `forced-colors` rules; the other 63 were checked in a contrast theme and need none, and the build tells the two apart.

### States your code sets

Some buttons show state that only your application knows. The CSS reacts to an attribute, and your code sets it:

| Attribute | Used by | Meaning |
| --- | --- | --- |
| `aria-pressed="true"` | Elevator call; Emergency stop; Tape deck keys; Bus stop request; Push-pull knob; Caps lock key; Dashboard hazard switch; Show password; Size picker with sold-out sizes (the Email me button); Was this helpful; Burst; Rolling count; Unread dot; Bookmark ribbon; Push pin; Format toolbar; Record; Level mute; Captions, with the language; Play and pause; Read aloud | Toggle is on |
| `aria-checked="true"` with `role="switch"` | Rocker switch; Slide switch; Open and closed sign | Switch is on |
| `aria-expanded="true"` | Menu to close; Footnote reference | Menu or note is open |
| `aria-selected="true"` with `role="tab"` | Folder tabs | Selected tab (your code also handles the arrow keys) |
| `aria-current="page"` / `"true"` | Ledger pager; Read in your language | Current page, language in use |
| `aria-sort` on the header cell | Sortable column | Sort direction |
| `aria-busy="true"` | Progress fill; In-place spinner; Typing dots | Work in progress |
| `aria-disabled="true"` | Disabled, with a reason; Retry countdown; Bulk selection count; Library due slip; Bisect good or bad; Cooldown ability | Unavailable but still focusable, so the reason can be read |
| `style="--progress: 0..100"` | Progress fill; Upload chip | Percent complete |
| `data-pos="0..3"` | Rotary selector | Knob position |
| `data-speed` and the number | Playback speed | Current speed |
| `data-bump` and the shown number | Bag counter; Take a number | Item count or ticket number, with the bump restarted on each press |
| `data-face="1..6"` and `data-rolling` | Roll the die | Face shown, die tumbling |
| `data-good` / `data-bad` / `data-at` / `data-out` on the range ticks | Bisect good or bad | Known good, known bad, being tested, out of range |
| `data-state="done"` / `"error"` | Wrong answer; Postmark; Link field; Copy command; Upload chip; Slide to pay; Label in name, for voice control | Result of an action |
| `data-state="invalid"` / `"wait"` / `"armed"` / `"running"` | Fields need attention; Retry countdown; Click twice; Darkroom timer; Run cell | Validation failed, rate limited, armed for a second click, running |
| `data-state="applied"` / `"invalid"` | Coupon code | Code accepted, code rejected |
| `data-state="waiting"` | Passkey sign-in | Device prompt is open |
| `data-state="working"` | Elapsed, not a guess | Work in progress, with the time so far |
| `data-state="cooldown"` | Cooldown ability | Recharging |
| `data-state="saving"` / `"saved"` | Unsaved changes | Saving, saved |
| `data-state="stale"` / `"loading"` | Refresh, with its age | Data out of date, refreshing |
| `data-state="accepted"` / `"rejected"` on the wrapper | Accept or reject change | Change kept, change dropped |
| `data-state="pending"` / `"gone"` on the wrapper | Undo window | Undo window open, delete made permanent |
| `data-state="sending"` / `"sent"` on the wrapper | Failed message, retry | Retry in progress, delivered |
| `data-state="searching"` / `"found"` | Locate me | Finding the position, position shown |
| `data-state="over"` | Drop zone | Something is being dragged over it |

## Catalog

The catalog below is generated from the files in [`buttons/`](buttons). Each name links to the button on the live site.

<!-- catalog:start -->
<!-- Generated by scripts/build.mjs. 150 buttons. -->

### Material

Borrowed from objects: paper, ink, brass, tape. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=material).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| MT-01 | [Arcade push](https://tmhsdigital.github.io/Button-Bank/#MT-01) | A cabinet button on a dark bezel. The cap sinks 8px into the housing while the housing stays put. In contrast themes, which drop all those shadows, it draws a plain edge instead. | [`material/01-arcade.html`](buttons/material/01-arcade.html) |
| MT-02 | [Keycap](https://tmhsdigital.github.io/Button-Bank/#MT-02) | A sculpted keycap with a dished top and the legend in the corner, the way it is printed on a real board. Bottoms out 3px on press. | [`material/02-keycap.html`](buttons/material/02-keycap.html) |
| MT-03 | [Elevator call](https://tmhsdigital.github.io/Button-Bank/#MT-03) | A brushed steel call button in a brass ring. Pressing it latches the amber lamp until your code sets aria-pressed back to false. | [`material/03-elevator.html`](buttons/material/03-elevator.html) |
| MT-04 | [Rubber stamp](https://tmhsdigital.github.io/Button-Bank/#MT-04) | A double-ruled stamp set a few degrees off true. It thumps down on press, and the ink multiplies into whatever paper it sits on. | [`material/04-rubber-stamp.html`](buttons/material/04-rubber-stamp.html) |
| MT-05 | [Letterpress](https://tmhsdigital.github.io/Button-Bank/#MT-05) | Type pressed blind into thick cotton paper. On hover the impression takes ink. Good for a quiet secondary action. | [`material/05-letterpress.html`](buttons/material/05-letterpress.html) |
| MT-06 | [Label maker](https://tmhsdigital.github.io/Button-Bank/#MT-06) | Embossed plastic tape with raised white letters and notched ends. The tape squeezes a little when pressed, like the real thing under a thumb. | [`material/06-label-maker.html`](buttons/material/06-label-maker.html) |
| MT-07 | [Masking tape](https://tmhsdigital.github.io/Button-Bank/#MT-07) | A strip of masking tape with torn ends and a marker label. On hover one end peels up from the page. | [`material/07-masking-tape.html`](buttons/material/07-masking-tape.html) |
| MT-08 | [Receipt](https://tmhsdigital.github.io/Button-Bank/#MT-08) | A thermal paper slip with a dotted leader and a torn bottom edge. It tears up a few pixels when pressed. A checkout button that shows the total. | [`material/08-receipt.html`](buttons/material/08-receipt.html) |
| MT-09 | [Wax seal](https://tmhsdigital.github.io/Button-Bank/#MT-09) | "Seal and send" set beside a disc of red sealing wax with an embossed monogram. On press the wax squashes and spreads under the stamp, and springs back a little on release. The wax is drawn with radial gradients, with no image. | [`material/09-wax-seal.html`](buttons/material/09-wax-seal.html) |
| MT-10 | [Take a number](https://tmhsdigital.github.io/Button-Bank/#MT-10) | A deli-counter ticket dispenser for joining a queue. The ticket shows your number and how many people are ahead. Each press tears off a ticket and the next number feeds out. The ticket is drawn for sighted users; the same news goes to a status region, so the button's name stays "Take a number". Your code sets the numbers. | [`material/10-take-a-number.html`](buttons/material/10-take-a-number.html) |
| MT-11 | [Chalk](https://tmhsdigital.github.io/Button-Bank/#MT-11) | A label written in chalk on slate, with a hand-drawn chalk box around it. The box is masked with a fine diagonal grain so it reads as chalk, not a border. On hover a duster wipe brightens the box, as if it has just been redrawn. | [`material/11-chalk.html`](buttons/material/11-chalk.html) |
| MT-12 | [Open and closed sign](https://tmhsdigital.github.io/Button-Bank/#MT-12) | The card that hangs in a shop door, as a switch for whether a takeaway is taking orders. Pressing it turns the card over on its string to the other side. It has role="switch" and takes its name from the caption under it, "Taking orders", so the name stays put while the painted side changes, and aria-checked says which side is showing. The painted words are hidden from screen readers so they are not read twice. With reduced motion the card changes sides without turning. | [`material/12-shop-sign.html`](buttons/material/12-shop-sign.html) |

### Hardware

Switches, keys and controls from machines and old desktops. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=hardware).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| HW-01 | [Emergency stop](https://tmhsdigital.github.io/Button-Bank/#HW-01) | A red mushroom head on a yellow collar. It latches down when struck, the way a real e-stop does, until your code clears aria-pressed. Use it for one irreversible action. | [`hardware/01-emergency-stop.html`](buttons/hardware/01-emergency-stop.html) |
| HW-02 | [Rocker switch](https://tmhsdigital.github.io/Button-Bank/#HW-02) | A power rocker with I and O stamped on the paddle. The paddle tilts toward whichever side is down. It uses role="switch" with aria-checked, so screen readers announce on or off. | [`hardware/02-rocker.html`](buttons/hardware/02-rocker.html) |
| HW-03 | [Tape deck keys](https://tmhsdigital.github.io/Button-Bank/#HW-03) | Chrome transport keys from a cassette deck. Play latches down and Stop releases it. Each key is a real button with an accessible label. | [`hardware/03-tape-deck.html`](buttons/hardware/03-tape-deck.html) |
| HW-04 | [Calculator key](https://tmhsdigital.github.io/Button-Bank/#HW-04) | Soft rubber keys from a desk calculator, with cream legends on brown and a brick-red equals key. Each one squashes on press instead of moving down. | [`hardware/04-calculator.html`](buttons/hardware/04-calculator.html) |
| HW-05 | [Platinum dialog](https://tmhsdigital.github.io/Button-Bank/#HW-05) | Late-90s desktop dialog buttons. The default action carries a thick outer ring so Return has an obvious target, and the button inverts to dark while pressed. | [`hardware/05-platinum.html`](buttons/hardware/05-platinum.html) |
| HW-06 | [Bevel](https://tmhsdigital.github.io/Button-Bank/#HW-06) | A two-pixel outset bevel that flips to inset while held. It uses the dotted focus rectangle inside the face that desktop software used for keyboard focus. | [`hardware/06-bevel.html`](buttons/hardware/06-bevel.html) |
| HW-07 | [Phosphor terminal](https://tmhsdigital.github.io/Button-Bank/#HW-07) | An amber phosphor prompt behind scanlines. A block cursor blinks when you hover or focus it, and holds still when reduced motion is on. | [`hardware/07-terminal.html`](buttons/hardware/07-terminal.html) |
| HW-08 | [Pixel](https://tmhsdigital.github.io/Button-Bank/#HW-08) | Stepped pixel corners drawn with box-shadow, with no border-radius anywhere. The button drops four pixels on press, a whole step of the grid. | [`hardware/08-pixel.html`](buttons/hardware/08-pixel.html) |
| HW-09 | [Bus stop request](https://tmhsdigital.github.io/Button-Bank/#HW-09) | The red push on a bus grab pole, with the sign above it that lights up. Like the real one, it latches: pressing it again does not cancel the request, so it stays aria-pressed until your code clears it when the bus reaches the stop. Its name is "Request stop", which still contains the printed word for voice control. The lit sign is drawn for sighted riders; the pressed state carries the same news to a screen reader. | [`hardware/09-stop-request.html`](buttons/hardware/09-stop-request.html) |

### Dials and sliders

Knobs, faders and slides that act like buttons. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=controls).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| CT-01 | [Rotary selector](https://tmhsdigital.github.io/Button-Bank/#CT-01) | A knurled bakelite knob that clicks round four detents, Off to 3, one per press. The position is a data-pos attribute your code sets, and the setting is written out next to the knob so it is read and seen. | [`controls/01-rotary.html`](buttons/controls/01-rotary.html) |
| CT-02 | [Console fader](https://tmhsdigital.github.io/Button-Bank/#CT-02) | A native range input dressed as a mixing-desk fader, with a ridged cap riding in a dark slot over printed dB marks. Arrow keys, Page Up and Page Down, and Home and End all work because it is still a real input. | [`controls/02-fader.html`](buttons/controls/02-fader.html) |
| CT-03 | [Slide to pay](https://tmhsdigital.github.io/Button-Bank/#CT-03) | A deliberate gesture for paying. It is a native range input, so keyboard users press End or the arrow keys. Treat value 100 as confirmed and snap anything less back to 0 on release. | [`controls/03-slide-confirm.html`](buttons/controls/03-slide-confirm.html) |
| CT-04 | [Push-pull knob](https://tmhsdigital.github.io/Button-Bank/#CT-04) | An amp's push-pull pot, seen from above. Pulled out, the knob rises toward you: it grows, its shadow lengthens and a red collar shows round the shaft. Pressed state is aria-pressed. | [`controls/04-push-pull.html`](buttons/controls/04-push-pull.html) |
| CT-05 | [Gear selector](https://tmhsdigital.github.io/Button-Bank/#CT-05) | An automatic gear selector: Park, Reverse, Neutral, Drive, in a gated plate with the lever beside the chosen one. It is a set of native radio buttons, so the up and down arrows move the lever and no script is needed. Each position prints its letter large and its word small, and the name is both, "P Park", so neither a screen reader nor a voice command has to guess what a letter means. The chosen letter lights up and gets the lever, so it is not shown by colour alone. | [`controls/05-gear-selector.html`](buttons/controls/05-gear-selector.html) |

### Dark surfaces

Made for dark interfaces, with no neon. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=dark).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| DK-01 | [Enamel on slate](https://tmhsdigital.github.io/Button-Bank/#DK-01) | A primary action for dark interfaces that does not glow. It is a slab of off-white vitreous enamel with a thick chamfered edge, sitting proud of a slate panel. Contrast comes from value, not saturation. | [`dark/01-enamel.html`](buttons/dark/01-enamel.html) |
| DK-02 | [Caps lock key](https://tmhsdigital.github.io/Button-Bank/#DK-02) | A dark keycap with a pinhole LED above the legend, the way caps lock shows on a real board. The LED is the state, with aria-pressed behind it. The legend is backlit just enough to read in a dark room. | [`dark/02-caps-lock.html`](buttons/dark/02-caps-lock.html) |
| DK-03 | [Dashboard hazard switch](https://tmhsdigital.github.io/Button-Bank/#DK-03) | The square push switch from a car dashboard. Pressed on, the red triangle blinks at the same rate as real hazard lights. With reduced motion it stays lit instead of blinking. | [`dark/03-hazard-switch.html`](buttons/dark/03-hazard-switch.html) |
| DK-04 | [Darkroom timer](https://tmhsdigital.github.io/Button-Bank/#DK-04) | Built for a room lit only by a red safelight. It is deep red on black with no white anywhere. While data-state="running", the exposure bar fills over the eight seconds. With reduced motion it fills in eight steps, because the bar carries information and should not just vanish. | [`dark/04-darkroom.html`](buttons/dark/04-darkroom.html) |

### Print and paper

Printers, folders and carbon copies. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=paper).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| PR-01 | [Printer feed](https://tmhsdigital.github.io/Button-Bank/#PR-01) | A print button whose icon feeds a sheet out of the printer on hover, with three lines of type already on it. It names what is printed, here the invoice. | [`paper/01-printer-feed.html`](buttons/paper/01-printer-feed.html) |
| PR-02 | [Folder tabs](https://tmhsdigital.github.io/Button-Bank/#PR-02) | Manila file-folder tabs with real tablist roles. The selected tab joins the folder body with no seam under it, which is the reason folder tabs read so clearly. Unselected tabs sit a shade darker, further back. Your code moves aria-selected and handles the arrow keys, as the ARIA tabs pattern asks. | [`paper/02-folder-tabs.html`](buttons/paper/02-folder-tabs.html) |
| PR-03 | [Carbon copy](https://tmhsdigital.github.io/Button-Bank/#PR-03) | A "Make a copy" button with a faint blue carbon duplicate sitting behind it, slightly off-register. On hover the carbon slides further out, showing what the action makes before you click. | [`paper/03-carbon-copy.html`](buttons/paper/03-carbon-copy.html) |
| PR-04 | [Library due slip](https://tmhsdigital.github.io/Button-Bank/#PR-04) | Renew, on the date-due slip from the back of a library book. Each renewal stamps a new date under the old one and crosses the old one out, so the history stays on the slip. The renewals left sit under the button as its description. When none are left, the button stays focusable with aria-disabled and its description says what to do instead. The dates are a real list, read in order. Your code stamps the dates and counts the renewals. | [`paper/04-due-slip.html`](buttons/paper/04-due-slip.html) |

### Game and retro UI

Cartridges, pads and face buttons. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=games).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| GM-01 | [Cartridge](https://tmhsdigital.github.io/Button-Bank/#GM-01) | A ridged plastic cartridge standing in a console slot. Press it and it sinks into the slot, the label sliding down past the slot's lip. The label carries the action. | [`games/01-cartridge.html`](buttons/games/01-cartridge.html) |
| GM-02 | [D-pad](https://tmhsdigital.github.io/Button-Bank/#GM-02) | A cross-shaped directional pad of four real buttons, each named for its direction. The arm you press sinks while the hub stays level. Map it to the arrow keys in your app, so keyboard players never need it. | [`games/02-dpad.html`](buttons/games/02-dpad.html) |
| GM-03 | [Face buttons](https://tmhsdigital.github.io/Button-Bank/#GM-03) | Two convex face buttons set on a slant in a recessed well, the way a handheld's thumb falls across them. Each has its letter moulded in and a plain-language name, like "Jump", for screen readers. | [`games/03-face-buttons.html`](buttons/games/03-face-buttons.html) |
| GM-04 | [Cooldown ability](https://tmhsdigital.github.io/Button-Bank/#GM-04) | An ability button from a game's action bar. It shows its key and its energy cost, and after use a dark sweep runs round the icon clockwise until it is ready again, with the seconds left in the middle. Its name is hidden text inside the button, not an aria-label, so it includes what is printed on it. It uses aria-disabled while it recharges. With reduced motion the sweep steps once a second. | [`games/04-cooldown.html`](buttons/games/04-cooldown.html) |
| GM-05 | [Roll the die](https://tmhsdigital.github.io/Button-Bank/#GM-05) | A six-sided die on the table felt, with Roll printed under it. The die tumbles when pressed and lands on the new face, which is drawn with pips, not digits. The pips are hidden from screen readers; the result goes to a status region as "Rolled a 4", and the button's name stays "Roll" so voice control users can say it. With reduced motion the face just changes. Your code picks the number. | [`games/05-dice.html`](buttons/games/05-dice.html) |

### Typographic

No fill. The type does the work. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=type).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| TY-01 | [Ink underline](https://tmhsdigital.github.io/Button-Bank/#TY-01) | A serif text button with a hairline rule that grows to full width and full weight on hover and focus. Use it inside running copy, where a filled button would shout. | [`type/01-ink-underline.html`](buttons/type/01-ink-underline.html) |
| TY-02 | [Brackets](https://tmhsdigital.github.io/Button-Bank/#TY-02) | The label sits loosely between square brackets that close in on hover. Works as plain text in a nav bar or a footer. | [`type/02-brackets.html`](buttons/type/02-brackets.html) |
| TY-03 | [Roman to italic](https://tmhsdigital.github.io/Button-Bank/#TY-03) | The label rolls up to reveal the same words in italic. The copy underneath is aria-hidden, so screen readers hear the label once. | [`type/03-rolling.html`](buttons/type/03-rolling.html) |
| TY-04 | [Hollow type](https://tmhsdigital.github.io/Button-Bank/#TY-04) | Condensed display type drawn as an outline. Ink rises from the baseline to fill the letters on hover. Meant for one big action on a poster-like page. | [`type/04-hollow.html`](buttons/type/04-hollow.html) |
| TY-05 | [Highlighter](https://tmhsdigital.github.io/Button-Bank/#TY-05) | A marker swipe runs in behind the label on hover. It is skewed and a little ragged, like a pen stroke, not a box. | [`type/05-highlighter.html`](buttons/type/05-highlighter.html) |

### Brutalist

Hard edges, plain fonts, instant state changes. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=brutalist).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| BR-01 | [Offset slab](https://tmhsdigital.github.io/Button-Bank/#BR-01) | A thick black border and a solid offset shadow, with no blur and no gradient. On press the button closes the gap and the shadow disappears. | [`brutalist/01-slab.html`](buttons/brutalist/01-slab.html) |
| BR-02 | [Hazard tape](https://tmhsdigital.github.io/Button-Bank/#BR-02) | A delete button whose border turns to yellow and black hazard stripes, crawling while the pointer is over it. With reduced motion on, the stripes stay but hold still. Contrast themes erase the stripes; Hazard tape, contrast theme (RB-06) keeps the warning. | [`brutalist/02-hazard.html`](buttons/brutalist/02-hazard.html) |
| BR-03 | [Raw](https://tmhsdigital.github.io/Button-Bank/#BR-03) | Times, a 2px rule and no transitions. Hover inverts it instantly. The point is that nothing about it looks designed. | [`brutalist/03-raw.html`](buttons/brutalist/03-raw.html) |
| BR-04 | [Poster word](https://tmhsdigital.github.io/Button-Bank/#BR-04) | One very large word in condensed type, with no padding to speak of. The red block cuts in instantly on hover. Use it once per page, and only when the page is about that one action. | [`brutalist/04-poster.html`](buttons/brutalist/04-poster.html) |

### Loading and progress

Busy, progress and done, shown on the button itself. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=loading).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| LD-01 | [Progress fill](https://tmhsdigital.github.io/Button-Bank/#LD-01) | The button becomes its own progress bar. Set --progress from 0 to 100 as the work advances, and update the label with it so the number is read out as well as shown. | [`loading/01-progress-fill.html`](buttons/loading/01-progress-fill.html) |
| LD-02 | [In-place spinner](https://tmhsdigital.github.io/Button-Bank/#LD-02) | A ring turns where the label was while the request runs, and the button keeps its width. Set aria-busy="true" for the wait: the label hides but still holds its space. | [`loading/02-spinner.html`](buttons/loading/02-spinner.html) |
| LD-03 | [Typing dots](https://tmhsdigital.github.io/Button-Bank/#LD-03) | The verb changes tense while it works, from "Save draft" to "Saving", and three dots rise in turn. Toggle aria-busy and the CSS swaps the label. | [`loading/03-ellipsis.html`](buttons/loading/03-ellipsis.html) |
| LD-04 | [Hold to confirm](https://tmhsdigital.github.io/Button-Bank/#LD-04) | A fill creeps across while the pointer or Space is held down and snaps back on release. It is CSS only; listen for transitionend on the fill to know the hold went the full length. | [`loading/04-hold.html`](buttons/loading/04-hold.html) |
| LD-06 | [Elapsed, not a guess](https://tmhsdigital.github.io/Button-Bank/#LD-06) | For work whose length nobody can know, such as an export, a progress bar is a guess. This shows what can be known: how long the work has been running, with a stopwatch hand going round, and a Cancel beside it. Set data-state="working" on the wrapper and aria-disabled on the main button, write the elapsed time into the label each second, and announce only the start and the finish through the status line. With reduced motion the hand steps once a second, like a real stopwatch. | [`loading/06-elapsed.html`](buttons/loading/06-elapsed.html) |

### Form submit

Errors, success and disabled states that say what happened. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=forms).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| FM-01 | [Fields need attention](https://tmhsdigital.github.io/Button-Bank/#FM-01) | When the submit fails validation, the button says how many fields need fixing instead of shaking or turning red with no words. Set data-state="invalid" and write the count into the label, then move focus to the first bad field. | [`forms/01-needs-attention.html`](buttons/forms/01-needs-attention.html) |
| FM-02 | [Disabled, with a reason](https://tmhsdigital.github.io/Button-Bank/#FM-02) | It looks unavailable, with hatching and no fill, and it says why. It uses aria-disabled instead of disabled so it stays focusable, and the reason under it is wired up with aria-describedby. Your click handler must ignore it while aria-disabled is true. | [`forms/02-disabled-reason.html`](buttons/forms/02-disabled-reason.html) |
| FM-03 | [Postmark](https://tmhsdigital.github.io/Button-Bank/#FM-03) | When the message is sent, a round postmark with the date lands across the corner of the button and the label changes to "Sent". Set data-state="done", and fill in the date when you render it. | [`forms/03-postmark.html`](buttons/forms/03-postmark.html) |
| FM-04 | [Retry countdown](https://tmhsdigital.github.io/Button-Bank/#FM-04) | After a failed or rate-limited request, the button says exactly when it will work again and a ring drains to show it. Set data-state="wait" and aria-disabled while it counts, update the seconds in the label, and clear both when the wait is over. | [`forms/04-retry-countdown.html`](buttons/forms/04-retry-countdown.html) |
| FM-05 | [Unsaved changes](https://tmhsdigital.github.io/Button-Bank/#FM-05) | Save says what it would save. A filled dot and "3 unsaved changes" sit on the button while there is work to lose. Once saved, the dot becomes a tick, the label reads "Saved" with the time, and the button goes quiet with aria-disabled, because there is nothing left to save. The count is the button's description, not its name, so its name stays a plain "Save". Your code moves data-state between dirty, saving and saved, updates the count, and writes "Saved at 14:02" into the status line. | [`forms/05-unsaved.html`](buttons/forms/05-unsaved.html) |

### Files and upload

Picking, dropping and uploading files. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=files).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| FL-01 | [Drop zone](https://tmhsdigital.github.io/Button-Bank/#FL-01) | A drop target that is a real file input inside its label, so click, keyboard and drag all work. It states the accepted types and the size limit up front. Set data-state="over" on dragenter to raise the tray, and clear it on dragleave and drop. | [`files/01-drop-zone.html`](buttons/files/01-drop-zone.html) |
| FL-02 | [Upload chip](https://tmhsdigital.github.io/Button-Bank/#FL-02) | One file in flight: its name and size, a hairline progress rule along the bottom, and a cancel button that names what it cancels. Set --progress from 0 to 100, and data-state="done" swaps the cancel for a check. | [`files/02-upload-chip.html`](buttons/files/02-upload-chip.html) |
| FL-03 | [Paperclip attach](https://tmhsdigital.github.io/Button-Bank/#FL-03) | An attach button that knows when it is holding something, with no script. A required file input becomes :valid once a file is picked, and :has() switches the clip for a "File attached" tag. | [`files/03-attach.html`](buttons/files/03-attach.html) |

### Account and sign-in

Passkeys, passwords and knowing which account you are in. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=account).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| AC-01 | [Passkey sign-in](https://tmhsdigital.github.io/Button-Bank/#AC-01) | Signing in with a passkey hands off to the device, so the button says so. While it waits (data-state="waiting") the label changes to "Check your device" and a fingerprint glyph traces itself. A password link stays beside it for people without a passkey. | [`account/01-passkey.html`](buttons/account/01-passkey.html) |
| AC-02 | [Show password](https://tmhsdigital.github.io/Button-Bank/#AC-02) | The reveal toggle sits inside the password field. Its accessible name, "Show password", stays the same while aria-pressed reports the state, and the eye gets a slash when the text is visible. Your code switches the input between type="password" and type="text". | [`account/02-show-password.html`](buttons/account/02-show-password.html) |
| AC-03 | [Sign out of this account](https://tmhsdigital.github.io/Button-Bank/#AC-03) | For people with more than one account, "Sign out" alone is a guess. This button shows which account it signs out of, with the initials and address, and the door icon sits on the trailing side so the account is read first. The address wraps instead of being cut short, because it is the part people check. | [`account/03-sign-out-named.html`](buttons/account/03-sign-out-named.html) |

### Calendar and dates

Picking a day and a time. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=calendar).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| CL-01 | [Tear-off date](https://tmhsdigital.github.io/Button-Bank/#CL-01) | The trigger for a date picker shows the chosen date as a small tear-off calendar page, with the month on the red binding and the day in big figures. The full date is in the accessible name, as visually hidden text after the weekday, so the name starts with the words people can see. | [`calendar/01-date-chip.html`](buttons/calendar/01-date-chip.html) |
| CL-02 | [Week strip](https://tmhsdigital.github.io/Button-Bank/#CL-02) | A week of day buttons built on native radios. Arrow keys move between days, and the browser handles the form value. Today carries a dot, the chosen day is filled, and past days are disabled, which is also written into each day's name. | [`calendar/02-week-strip.html`](buttons/calendar/02-week-strip.html) |
| CL-03 | [Time slots](https://tmhsdigital.github.io/Button-Bank/#CL-03) | Appointment times as native radios. Full slots stay in the grid, struck through and marked "Full", so the schedule keeps its shape and people can see the time was taken rather than never offered. The slot with only a few places left says so. | [`calendar/03-time-slots.html`](buttons/calendar/03-time-slots.html) |

### Destructive confirm

Ways to make deleting hard to do by accident. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=destructive).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| DX-01 | [Undo window](https://tmhsdigital.github.io/Button-Bank/#DX-01) | Delete runs at once, with no confirm dialog, and offers five seconds to take it back. A bar drains under the Undo button, and when it runs out your code makes the delete permanent. The wrapper's data-state goes idle, then pending, then gone. | [`destructive/01-undo-window.html`](buttons/destructive/01-undo-window.html) |
| DX-02 | [Type to confirm](https://tmhsdigital.github.io/Button-Bank/#DX-02) | The delete button arms only when the project name is typed exactly. A pattern attribute does the matching, so the browser refuses the submit without JS, and :has(:valid) is what changes the button's look. | [`destructive/02-type-to-confirm.html`](buttons/destructive/02-type-to-confirm.html) |
| DX-03 | [Click twice](https://tmhsdigital.github.io/Button-Bank/#DX-03) | The first click arms it: it turns red, says "Click again to delete" and starts a three-second fuse. A second click inside the window deletes. If the fuse runs out, it disarms, so nobody is caught by a stray double press later. | [`destructive/03-arm-fire.html`](buttons/destructive/03-arm-fire.html) |
| DX-04 | [Safety cover](https://tmhsdigital.github.io/Button-Bank/#DX-04) | A hinged guard over the real button, like the cover on an aircraft switch. The cover is a summary element, so lifting it is a native disclosure with Enter or Space and no script. The button under it can only be reached once the cover is up. | [`destructive/04-safety-cover.html`](buttons/destructive/04-safety-cover.html) |

### Pricing and checkout

Buying buttons that show the price and the progress. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=commerce).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| CM-01 | [Price tag](https://tmhsdigital.github.io/Button-Bank/#CM-01) | A kraft-paper hang tag with a punched hole, and the price is the label. On hover it swings a little on its string. The price is in the accessible name, so "Buy for $48" is read out whole. | [`commerce/01-price-tag.html`](buttons/commerce/01-price-tag.html) |
| CM-02 | [Checkout step](https://tmhsdigital.github.io/Button-Bank/#CM-02) | The continue button carries the checkout's progress along its bottom edge, two of three segments filled, and names the next step instead of a bare "Next". The step count is in the text too, not only in the bars. | [`commerce/02-checkout-step.html`](buttons/commerce/02-checkout-step.html) |
| CM-03 | [Bag counter](https://tmhsdigital.github.io/Button-Bank/#CM-03) | Each add bumps the count badge on the bag, so the result shows where it will be needed later. Restart the bump by removing and re-adding data-bump. The live region tells screen readers how many items are in the bag. | [`commerce/03-bag-counter.html`](buttons/commerce/03-bag-counter.html) |
| CM-04 | [Ticket stub](https://tmhsdigital.github.io/Button-Bank/#CM-04) | A ticket with notched sides and a perforated stub that carries the seat number. On hover the stub tips down along the perforation as if it is about to be torn off. The seat is in the accessible name. | [`commerce/04-ticket-stub.html`](buttons/commerce/04-ticket-stub.html) |
| CM-05 | [Coupon code](https://tmhsdigital.github.io/Button-Bank/#CM-05) | A coupon field that shows its result where the code was typed. Applied, it becomes a chip with the code, the amount saved and a Remove button, so the discount is checkable at a glance. A bad code gets a reason, not a red border alone; point the field's aria-describedby at the reason only while it shows, because screen readers read a description even when it is hidden. | [`commerce/05-coupon.html`](buttons/commerce/05-coupon.html) |
| CM-06 | [Size picker with sold-out sizes](https://tmhsdigital.github.io/Button-Bank/#CM-06) | Shoe sizes as native radio buttons, so arrow keys move between them and the choice is sent with the form. Sold-out sizes stay on the grid, crossed through and skipped by the arrow keys, and a sentence under the grid says which ones are gone, because a crossed-out box alone tells a screen reader nothing. The button under it asks to be told when they are back, and stays pressed once asked. | [`commerce/06-size-picker.html`](buttons/commerce/06-size-picker.html) |

### Rating and feedback

Scores and answers with their meaning written out. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=rating).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| RT-01 | [Five-point rating](https://tmhsdigital.github.io/Button-Bank/#RT-01) | Five native radios drawn as stars. Hovering previews the score you are about to give, and the chosen score stays filled. The meaning of each point ("Poor" to "Excellent") is shown under the stars, not left to the shape. It needs no script. | [`rating/01-five-point.html`](buttons/rating/01-five-point.html) |
| RT-02 | [Was this helpful](https://tmhsdigital.github.io/Button-Bank/#RT-02) | The pair at the bottom of a help article. It asks a real question and answers it in words. Picking one presses it and releases the other, and the reply under the pair thanks people and offers a next step instead of a bare "Thanks!". | [`rating/02-helpful.html`](buttons/rating/02-helpful.html) |
| RT-03 | [0 to 10 scale](https://tmhsdigital.github.io/Button-Bank/#RT-03) | The 0 to 10 survey question as eleven native radios in one strip. The two ends are labelled with what they mean, so the numbers are not left to interpretation. On narrow screens the strip wraps into two rows instead of shrinking the targets. | [`rating/03-scale.html`](buttons/rating/03-scale.html) |

### Micro-interactions

Small, specific replies to a press or a hover. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=micro).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| MI-01 | [Burst](https://tmhsdigital.github.io/Button-Bank/#MI-01) | Eight short strokes fly out of the heart each time it is pressed. There is no JS in the effect. The rays snap to the centre on :active and transition back out on release, so they never play on page load. | [`micro/01-burst.html`](buttons/micro/01-burst.html) |
| MI-05 | [Wrong answer](https://tmhsdigital.github.io/Button-Bank/#MI-05) | The button shakes "no" twice and its rule turns red when an answer is rejected. Set data-state="error" to show it. With reduced motion on, it keeps the colour change and skips the shake. | [`micro/05-shake.html`](buttons/micro/05-shake.html) |
| MI-06 | [Swinging bell](https://tmhsdigital.github.io/Button-Bank/#MI-06) | The bell swings from its top on hover, like it is hanging from something. The unread count is part of the accessible name, not only a dot. | [`micro/06-bell.html`](buttons/micro/06-bell.html) |
| MI-07 | [Rolling count](https://tmhsdigital.github.io/Button-Bank/#MI-07) | An upvote whose count turns over like the wheels of a tally counter, so a change of one reads as one: only the wheels whose digit changes move. Each wheel is a column of digits drawn by CSS and moved by a --d custom property from 0 to 9, which your code sets along with aria-pressed. The figures are decoration; the name carries the count as text ("Upvote, 128 votes"), so screen readers never hear the wheels. | [`micro/07-odometer.html`](buttons/micro/07-odometer.html) |

### Notification actions

Snooze, mark as read, and asking first. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=notify).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| NT-01 | [Snooze until](https://tmhsdigital.github.io/Button-Bank/#NT-01) | Snooze answers the question people actually have, "until when?". The menu offers real times written out ("Tomorrow, 9:00"), not "Later". It is a details menu, so it needs no script. | [`notify/01-snooze.html`](buttons/notify/01-snooze.html) |
| NT-02 | [Ask before the browser asks](https://tmhsdigital.github.io/Button-Bank/#NT-02) | The page's own pre-prompt, shown before the browser's permission dialog. It says exactly what will be sent, so "Allow" is an informed choice, and "Not now" is a full button of equal size, because declining should be as easy as agreeing. | [`notify/02-permission-ask.html`](buttons/notify/02-permission-ask.html) |
| NT-03 | [Unread dot](https://tmhsdigital.github.io/Button-Bank/#NT-03) | The unread dot beside a notification is itself the "mark as read" control. Filled means unread and a hollow ring means read, a shape change as well as a colour one. The name says what pressing it will do. | [`notify/03-read-dot.html`](buttons/notify/03-read-dot.html) |

### Toggles

On and off, with the state shown in more than colour. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=toggle).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| TG-01 | [Slide switch](https://tmhsdigital.github.io/Button-Bank/#TG-01) | A recessed track with a square, ridged slider, closer to a hardware slide switch than a phone pill. The state is written out as On or Off, so it doesn't rely on colour alone. | [`toggle/01-slide-switch.html`](buttons/toggle/01-slide-switch.html) |
| TG-02 | [Segmented control](https://tmhsdigital.github.io/Button-Bank/#TG-02) | Native radio buttons inside a fieldset, so arrow keys and form submission work with no JS. The checked segment rises out of the tray. | [`toggle/02-segmented.html`](buttons/toggle/02-segmented.html) |
| TG-03 | [Bookmark ribbon](https://tmhsdigital.github.io/Button-Bank/#TG-03) | An outlined ribbon that fills and drops a few pixels when saved, like a ribbon marker pulled down into a book. | [`toggle/03-bookmark.html`](buttons/toggle/03-bookmark.html) |
| TG-04 | [Push pin](https://tmhsdigital.github.io/Button-Bank/#TG-04) | The pin leans at 45 degrees and stands up straight when pinned, with its shadow tightening underneath. Icon only, named "Pin note" for screen readers. | [`toggle/04-pin.html`](buttons/toggle/04-pin.html) |
| TG-05 | [Filter chip](https://tmhsdigital.github.io/Button-Bank/#TG-05) | A real checkbox dressed as a chip. A tick slides in when it is on, so the state is not carried by colour alone. Works in a form with no JS. | [`toggle/05-filter-chip.html`](buttons/toggle/05-filter-chip.html) |
| TG-06 | [Light, dark, system](https://tmhsdigital.github.io/Button-Bank/#TG-06) | Theme pickers usually need three settings, because "follow my system" is a real choice, not a missing one. This is a three-position slide on native radios, with an icon and a word in each position. The thumb moves with :has(), with no script. | [`toggle/06-theme-switch.html`](buttons/toggle/06-theme-switch.html) |

### Groups and split

Buttons that work as a set. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=group).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| GR-01 | [Split button](https://tmhsdigital.github.io/Button-Bank/#GR-01) | A main action with a caret that opens related actions. The menu is a native details element, so it opens with Enter or Space and needs no script. | [`group/01-split.html`](buttons/group/01-split.html) |
| GR-02 | [Quantity stepper](https://tmhsdigital.github.io/Button-Bank/#GR-02) | Minus and plus around a live number. The buttons are named "Decrease" and "Increase", and the count is an output element, so changes are announced. | [`group/02-stepper.html`](buttons/group/02-stepper.html) |
| GR-03 | [Format toolbar](https://tmhsdigital.github.io/Button-Bank/#GR-03) | Bold, italic and underline toggles in a toolbar. Each letter is set in the style it applies, and a pressed button sinks into the strip. | [`group/03-toolbar.html`](buttons/group/03-toolbar.html) |
| GR-04 | [Ledger pager](https://tmhsdigital.github.io/Button-Bank/#GR-04) | Page numbers set in old-style serif figures. The current page is marked with aria-current and a rule underneath rather than a filled box. It's a nav of links, because pages are places. | [`group/04-pager.html`](buttons/group/04-pager.html) |
| GR-05 | [Accordion row](https://tmhsdigital.github.io/Button-Bank/#GR-05) | A disclosure header that says how much is inside ("4 answers") before you open it. It is a native details element, so it needs no script. The chevron turns to point at the open content, and the header keeps a hairline under it so the open panel reads as its child. | [`group/05-accordion.html`](buttons/group/05-accordion.html) |

### Data-dense UI

Row actions, sorting, bulk selection and dense paging. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=data).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| DT-01 | [Row actions](https://tmhsdigital.github.io/Button-Bank/#DT-01) | Edit, duplicate and delete for a dense table row. They wait quietly until the row is hovered or anything in it has focus, so a long table stays readable. On touch screens, which have no hover, they are always shown. Each button names its row: "Delete INV-2041", not just "Delete". | [`data/01-row-actions.html`](buttons/data/01-row-actions.html) |
| DT-02 | [Sortable column](https://tmhsdigital.github.io/Button-Bank/#DT-02) | A column header button for sorting. The arrow points the way the column is sorted, and aria-sort lives on the header cell, where screen readers look for it. Unsorted columns show a faint double arrow, so you can tell they are sortable. | [`data/02-sort-header.html`](buttons/data/02-sort-header.html) |
| DT-03 | [Bulk selection count](https://tmhsdigital.github.io/Button-Bank/#DT-03) | Tick rows and the action bar counts them. A CSS counter adds up every checked box and :has() wakes the bar, with no script. The buttons ship with aria-disabled="true", drawn with a dashed edge, and wake only when your code clears it. Your code also writes the count into the hidden status, so screen readers hear it. | [`data/03-bulk-bar.html`](buttons/data/03-bulk-bar.html) |
| DT-04 | [Dense pager](https://tmhsdigital.github.io/Button-Bank/#DT-04) | Pagination for a data table, where page numbers matter less than where you are: the visible range out of the total, page size, and two compact arrows. The arrows say which range they load next, and the first one disables at the start. | [`data/04-dense-pager.html`](buttons/data/04-dense-pager.html) |
| DT-05 | [Refresh, with its age](https://tmhsdigital.github.io/Button-Bank/#DT-05) | A refresh button is only useful if people know how old the numbers are. The age sits beside it and is its description. Past ten minutes your code sets data-state="stale": an amber rule appears and the words "may be out of date" are added, so the warning is not colour alone. While loading, the arrows turn and the button reads "Refreshing", with aria-disabled set. | [`data/05-refresh-age.html`](buttons/data/05-refresh-age.html) |

### Navigation

Back, next and up, each naming where it goes. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=navigation).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| NV-01 | [Back to parent](https://tmhsdigital.github.io/Button-Bank/#NV-01) | "Back" on its own doesn't say where you will land, so this names the parent page. It is a link, the chevron uses logical properties, and it mirrors itself in right-to-left pages with no extra class. | [`navigation/01-back-to-parent.html`](buttons/navigation/01-back-to-parent.html) |
| NV-02 | [Next chapter](https://tmhsdigital.github.io/Button-Bank/#NV-02) | The end-of-page link names what comes next: chapter number in old-style figures, then the title in italic. Readers can decide whether to go on before they click, which a bare "Next" can't offer. | [`navigation/02-next-chapter.html`](buttons/navigation/02-next-chapter.html) |
| NV-03 | [Back to top, with progress](https://tmhsdigital.github.io/Button-Bank/#NV-03) | A back-to-top link whose ring fills as you scroll down the page. It uses a CSS scroll-driven animation, with no scroll listener. Browsers without animation-timeline show a plain ring. Scroll this page to watch it. | [`navigation/03-back-to-top.html`](buttons/navigation/03-back-to-top.html) |
| NV-04 | [Skip link](https://tmhsdigital.github.io/Button-Bank/#NV-04) | The first link on the page, for keyboard users who would otherwise tab through the whole header on every page. It stays out of sight until it has focus, then drops from the top edge as a yellow tag that names where it goes. The grey bars stand in for your header: paste the link and its rules, and give your main content the id it points to. | [`navigation/04-skip-link.html`](buttons/navigation/04-skip-link.html) |

### Onboarding

Next steps, checklists and tour hotspots. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=onboarding).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| OB-01 | [Skip or continue](https://tmhsdigital.github.io/Button-Bank/#OB-01) | The two choices on an onboarding step, with clear weight between them. Continue is filled and says what comes next. Skip is a plain text button that says the step can be finished later, so skipping doesn't feel like losing something. The step count sits above both. | [`onboarding/01-skip-continue.html`](buttons/onboarding/01-skip-continue.html) |
| OB-02 | [Checklist task](https://tmhsdigital.github.io/Button-Bank/#OB-02) | One task in a getting-started list, as a real checkbox row. Ticking it draws the check, fades the line and strikes it through, but doesn't hide it, so people can see what they have done. The time estimate helps them pick a task. | [`onboarding/02-checklist-task.html`](buttons/onboarding/02-checklist-task.html) |
| OB-03 | [Tour hotspot](https://tmhsdigital.github.io/Button-Bank/#OB-03) | A small beacon pinned to the feature being introduced. It pulses gently to draw the eye, stops once opened, and opens a short tip with a real "Got it" button. It is a details element, so it needs no script. With reduced motion it is a still ring. | [`onboarding/03-hotspot.html`](buttons/onboarding/03-hotspot.html) |

### Maps and location

Map controls that show where you are and what it costs. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=location).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| LC-01 | [Locate me](https://tmhsdigital.github.io/Button-Bank/#LC-01) | The map's "show my location" control. The crosshair is hollow at rest. While the position is being found (data-state="searching") it pulses slowly, and once found it fills in. A denied permission should get its own message from your code. | [`location/01-locate-me.html`](buttons/location/01-locate-me.html) |
| LC-02 | [Zoom stack](https://tmhsdigital.github.io/Button-Bank/#LC-02) | The zoom pair stacked as one control, with the current level printed between the buttons. You can see how far in you are, and each button disables at its limit instead of silently doing nothing. | [`location/02-zoom-stack.html`](buttons/location/02-zoom-stack.html) |
| LC-03 | [Directions, with the cost](https://tmhsdigital.github.io/Button-Bank/#LC-03) | Before people commit to "Directions", they want to know how far it is. The button carries the travel time and distance from where they are, with the mode of travel as its icon. | [`location/03-directions.html`](buttons/location/03-directions.html) |
| LC-04 | [Compass, back to north](https://tmhsdigital.github.io/Button-Bank/#LC-04) | Once a map has been turned, this control shows which way north is, and pressing it turns the map back. The needle follows a --bearing custom property your code sets from the map, and its red half always points north. The bearing is in the name as well ("Reset to north, map turned 35 degrees"), so the control tells screen reader users that the map is turned at all. | [`location/04-compass.html`](buttons/location/04-compass.html) |

### Media controls

Seek, record, mute and speed. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=media).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| MD-01 | [Skip 10 seconds](https://tmhsdigital.github.io/Button-Bank/#MD-01) | Seek buttons with the number of seconds printed inside the arc, so nobody has to guess whether it jumps 10 or 30. The arc spins a quarter turn in its own direction on press. | [`media/01-skip-seconds.html`](buttons/media/01-skip-seconds.html) |
| MD-02 | [Record](https://tmhsdigital.github.io/Button-Bank/#MD-02) | The red dot squares off into a stop shape while recording, and a running time appears beside it, so it's clear that something is being captured and for how long. The pulse ring stops under reduced motion, and the timer stays. | [`media/02-record.html`](buttons/media/02-record.html) |
| MD-03 | [Level mute](https://tmhsdigital.github.io/Button-Bank/#MD-03) | The speaker shows its level as three bars. Muting drops the bars flat and crosses the speaker, so the state is in the shape as well as the colour. The bars rise one after another when sound comes back. | [`media/03-mute.html`](buttons/media/03-mute.html) |
| MD-04 | [Playback speed](https://tmhsdigital.github.io/Button-Bank/#MD-04) | One small key, named "Playback speed" for screen readers, that cycles 1×, 1.25×, 1.5× and 2× on each press, like the speed control in a podcast player. The figures are tabular, so the key never changes width as the number changes. | [`media/04-speed.html`](buttons/media/04-speed.html) |
| MD-05 | [Captions, with the language](https://tmhsdigital.github.io/Button-Bank/#MD-05) | The captions key for a video player. The CC box is outlined when captions are off and filled when they are on, with a bar under the key, so the state shows in shape as well as colour. The language is printed beside it, because "on" is only half the answer when a video has several caption tracks. Its name is "Closed captions (CC), English", which includes the letters on the key for people who use voice control, and aria-pressed carries the state. | [`media/05-captions.html`](buttons/media/05-captions.html) |
| MD-06 | [Tap tempo](https://tmhsdigital.github.io/Button-Bank/#MD-06) | The tap-tempo footswitch from a delay pedal. Tap it in time and it works out the beats per minute from the gaps between your taps, and the LED blinks at the new tempo. The reading is printed on the pedal, and once you stop tapping the new tempo is read out once, not after every tap. Its name is "Tap tempo", starting with the printed word. With reduced motion the LED stays lit. Your code does the timing. | [`media/06-tap-tempo.html`](buttons/media/06-tap-tempo.html) |

### Share

Sharing without a row of logo circles. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=share).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| SH-01 | [Link field](https://tmhsdigital.github.io/Button-Bank/#SH-01) | Shows the actual URL, selectable in a read-only field, with a Copy button fused to it. People can see what they are sharing before they share it. Set data-state="done" on the button after the clipboard write. | [`share/01-copy-field.html`](buttons/share/01-copy-field.html) |
| SH-02 | [Postcard](https://tmhsdigital.github.io/Button-Bank/#SH-02) | Sharing by email, shown as the thing it is: a postcard with a perforated stamp and ruled address lines. It is a mailto link, not a button, because it goes somewhere. On hover the card tilts as if it is being picked up. | [`share/02-postcard.html`](buttons/share/02-postcard.html) |
| SH-03 | [Share, in words](https://tmhsdigital.github.io/Button-Bank/#SH-03) | A share menu that names each destination in plain words instead of a row of brand logos in circles. It is a native details element, so it needs no script, and each destination is a real link. | [`share/03-share-list.html`](buttons/share/03-share-list.html) |

### Chat and compose

Sending, retrying and catching up. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=chat).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| CH-01 | [Send when there is text](https://tmhsdigital.github.io/Button-Bank/#CH-01) | The send button wakes up as soon as the message box has any text in it, with no script. :placeholder-shown tells the CSS the box is empty. The send arrow tips up to point at the conversation when it is ready. | [`chat/01-composer-send.html`](buttons/chat/01-composer-send.html) |
| CH-02 | [Failed message, retry](https://tmhsdigital.github.io/Button-Bank/#CH-02) | A sent message that did not go through stays in the thread with a dashed edge and a plain "Not delivered" with Retry beside it, so nobody has to retype it. Your code moves data-state through sending to sent. | [`chat/02-retry-message.html`](buttons/chat/02-retry-message.html) |
| CH-03 | [Jump to new messages](https://tmhsdigital.github.io/Button-Bank/#CH-03) | When you have scrolled up and new messages arrive, a pill floats over the bottom of the thread with the count, and pressing it jumps down. It says how many messages and which way the jump goes, not just a lone arrow. | [`chat/03-jump-latest.html`](buttons/chat/03-jump-latest.html) |

### Keyboard shortcuts

Buttons that teach their own shortcut. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=shortcuts).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| KB-01 | [Save, with its shortcut](https://tmhsdigital.github.io/Button-Bank/#KB-01) | The shortcut is printed on the button as small keycaps, so people learn it by using the mouse. aria-keyshortcuts tells assistive tech the same thing, and the hint is aria-hidden so the name stays plain "Save". | [`shortcuts/01-key-hint.html`](buttons/shortcuts/01-key-hint.html) |
| KB-02 | [Command palette trigger](https://tmhsdigital.github.io/Button-Bank/#KB-02) | Looks like a search field, so people know they can type, but it's a button that opens a palette, with its Ctrl K shortcut set flush right. Clicking anywhere on it, including the "field", opens the palette. | [`shortcuts/02-command-palette.html`](buttons/shortcuts/02-command-palette.html) |
| KB-03 | [Mnemonic underline](https://tmhsdigital.github.io/Button-Bank/#KB-03) | The old desktop convention of underlining the letter that pairs with Alt. The underline appears while the button has keyboard focus or while hovered, so it doesn't clutter the label at rest. aria-keyshortcuts carries Alt+E. | [`shortcuts/03-mnemonic.html`](buttons/shortcuts/03-mnemonic.html) |

### Developer tools

Commands, code review and notebooks. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=dev).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| DV-01 | [Copy command](https://tmhsdigital.github.io/Button-Bank/#DV-01) | An install command shown as it would appear in a terminal, with the $ prompt left out of what gets copied, so the pasted line runs as-is. The copy button sits inside the bar and changes to "Copied" once the clipboard write succeeds. | [`dev/01-copy-command.html`](buttons/dev/01-copy-command.html) |
| DV-02 | [Accept or reject change](https://tmhsdigital.github.io/Button-Bank/#DV-02) | The pair for reviewing one suggested change. Each button carries its own sign (+ to keep, − to drop) as well as a colour, and the label names the action. Once decided, the hunk shows the outcome in words, with an Undo. | [`dev/02-hunk-review.html`](buttons/dev/02-hunk-review.html) |
| DV-03 | [Run cell](https://tmhsdigital.github.io/Button-Bank/#DV-03) | A notebook cell's run control. It shows the execution count in brackets, the way notebooks number their runs, and a spinner square while running. The shortcut, Shift Enter, is printed on the button and declared with aria-keyshortcuts. | [`dev/03-run-cell.html`](buttons/dev/03-run-cell.html) |
| DV-04 | [Deploy, named in full](https://tmhsdigital.github.io/Button-Bank/#DV-04) | "Deploy" on its own hides the two facts that matter: what is going out and where. This button names both, "Deploy a1b2c3d to production", and says how much changes, "3 commits since the last deploy", as its description. Production is marked by a red edge and the word itself, so a staging button beside it cannot be mistaken for it. | [`dev/04-deploy.html`](buttons/dev/04-deploy.html) |
| DV-05 | [Bisect good or bad](https://tmhsdigital.github.io/Button-Bank/#DV-05) | The two answers for a git bisect: does the bug happen at this commit or not. The strip above the buttons shows the commits still in play, with the last good one on the left, the known bad one on the right and the one being tested marked, so you can see the range halve with each answer. The question names the commit, and the commits and steps left are read out after each answer. Your code runs the checkout and passes back the next commit. | [`dev/05-bisect.html`](buttons/dev/05-bisect.html) |

### Icon buttons

Icon first, with a real accessible name. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=icon).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| IC-01 | [Menu to close](https://tmhsdigital.github.io/Button-Bank/#IC-01) | Three bars fold into a cross when the menu opens. The motion is tied to aria-expanded, so the icon can never disagree with what screen readers are told. | [`icon/01-menu.html`](buttons/icon/01-menu.html) |
| IC-02 | [Play and pause](https://tmhsdigital.github.io/Button-Bank/#IC-02) | Two halves morph between a triangle and two bars with clip-path. The name stays "Play" and aria-pressed carries the state, which is the pattern WAI-ARIA recommends for toggles. | [`icon/02-play.html`](buttons/icon/02-play.html) |
| IC-03 | [Labelled icon](https://tmhsdigital.github.io/Button-Bank/#IC-03) | An icon button whose tooltip is its accessible name, through aria-labelledby. The label appears on hover and on keyboard focus, so sighted keyboard users get it too. | [`icon/03-tooltip.html`](buttons/icon/03-tooltip.html) |
| IC-04 | [Lifting lid](https://tmhsdigital.github.io/Button-Bank/#IC-04) | The bin lid tips open on hover, as a warning that something is about to go in. It is drawn as two SVG groups so only the lid moves. | [`icon/04-trash.html`](buttons/icon/04-trash.html) |
| IC-05 | [Drop in tray](https://tmhsdigital.github.io/Button-Bank/#IC-05) | The arrow drops into the tray and a fresh one comes down from above, one loop per hover. The label says what you get, here a PDF. | [`icon/05-download.html`](buttons/icon/05-download.html) |

### Reading and language

Text size, listening and switching language. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=reading).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| RD-01 | [Text size](https://tmhsdigital.github.io/Button-Bank/#RD-01) | Three sizes of the letter A, each set at the size it will produce, so the choice shows its own result. They are native radios, and :has() resizes the sample paragraph live with no script. In a real page, apply the choice to the root font size. | [`reading/01-text-size.html`](buttons/reading/01-text-size.html) |
| RD-02 | [Read aloud](https://tmhsdigital.github.io/Button-Bank/#RD-02) | "Listen to this article" with its length in minutes, so people know what they are starting. While playing, the speaker's three bars move like a level meter, and pressing again pauses. With reduced motion the bars stand still at different heights. | [`reading/02-read-aloud.html`](buttons/reading/02-read-aloud.html) |
| RD-03 | [Read in your language](https://tmhsdigital.github.io/Button-Bank/#RD-03) | An offer to switch language should be written in the language it offers, since that is the one the reader understands. Each label carries its own lang attribute, so screen readers pronounce it correctly, and the current language is marked with aria-current. | [`reading/03-translate-offer.html`](buttons/reading/03-translate-offer.html) |
| RD-04 | [Footnote reference](https://tmhsdigital.github.io/Button-Bank/#RD-04) | A superscript footnote number that opens its note right under the paragraph, so the reader never loses their place by jumping to the foot of the page. It is a real button with aria-expanded and aria-controls, and its name says which note it opens ("Note 3"), not just "3". The number is drawn larger than a normal superscript so it is a target you can hit. Your code can put the note anywhere; it only has to follow the paragraph in reading order. | [`reading/04-footnote.html`](buttons/reading/04-footnote.html) |

### Hard conditions

Translation, 200% text, right-to-left, contrast themes and print. [Show only these on the site](https://tmhsdigital.github.io/Button-Bank/?cat=robust).

| No. | Button | What it does | Source |
| --- | --- | --- | --- |
| RB-01 | [Mirrors in RTL](https://tmhsdigital.github.io/Button-Bank/#RB-01) | One stylesheet for both directions. Padding, gap and alignment use logical properties, and the chevron flips under :dir(rtl), so the Arabic copy on the right needs no extra class. The arrow keeps pointing the way the reader is going. | [`robust/01-mirrored.html`](buttons/robust/01-mirrored.html) |
| RB-02 | [Long label, any size](https://tmhsdigital.github.io/Button-Bank/#RB-02) | Built for the label that gets translated into German, or the reader at 200% text size. There are no fixed heights, sizes are in em, the label wraps and hyphenates instead of overflowing (a soft hyphen marks the break in the long compound, since not every browser ships a German dictionary), and the icon stays with the first line. The 44px minimum target holds at any size. | [`robust/02-long-label.html`](buttons/robust/02-long-label.html) |
| RB-05 | [Prints its address](https://tmhsdigital.github.io/Button-Bank/#RB-05) | A download link styled as a button on screen. On paper it turns into plain underlined text followed by its full address, because a printed page has no way to follow a click. It uses @media print and attr(href). | [`robust/05-printable-link.html`](buttons/robust/05-printable-link.html) |
| RB-06 | [Hazard tape, contrast theme](https://tmhsdigital.github.io/Button-Bank/#RB-06) | Hazard tape (BR-02) that keeps its warning in contrast themes. The yellow and black stripes are a background, and contrast themes erase them, which takes the warning away from a delete button. This one adds a warning triangle to the label, and under forced colours it draws a thick dashed border in system colours. | [`robust/06-hazard-contrast.html`](buttons/robust/06-hazard-contrast.html) |
| RB-07 | [Small icon, full-size target](https://tmhsdigital.github.io/Button-Bank/#RB-07) | Dense rows want small icons, and fingers want big targets. Each icon here is drawn at 20px, while an invisible 44px circle around it takes the click, so the row stays quiet and every button is easy to hit. The gap is set so neighbouring circles never overlap. Hover shows the circle, and in contrast themes it is drawn as a ring. | [`robust/07-target-size.html`](buttons/robust/07-target-size.html) |
| RB-08 | [Vertical Japanese](https://tmhsdigital.github.io/Button-Bank/#RB-08) | One set of rules, used in horizontal English and in vertical Japanese, the way a Japanese menu or book sets its text top to bottom. Every size is a logical property, so the padding and the heavy edge follow the reading direction: the edge sits where reading starts, on the left in English and along the top in Japanese. Images do not turn with the text, so the arrow in the vertical button is rotated to point down the line. | [`robust/08-vertical-text.html`](buttons/robust/08-vertical-text.html) |
| RB-09 | [Label in name, for voice control](https://tmhsdigital.github.io/Button-Bank/#RB-09) | People who drive a computer by voice say what they see: "click Send invoice". That only works if the button's accessible name starts with its printed label. This one has no aria-label; its name is its text, "Send invoice", and the recipient count under it is wired in as a description, so the extra words never get between the label and the voice command. The grey bubble shows what a voice user would say. The icon is hidden from assistive tech. | [`robust/09-label-in-name.html`](buttons/robust/09-label-in-name.html) |

### Retired part numbers

These numbers are not reused. Their old links open the button named here instead.

| No. | Was | Why it went | See instead |
| --- | --- | --- | --- |
| LD-05 | Order states | Its working and done states repeated the in-place spinner and the postmark. | [LD-02](https://tmhsdigital.github.io/Button-Bank/#LD-02) |
| MI-02 | Rubber squash | The calculator key already squashes rubber under the press. | [HW-04](https://tmhsdigital.github.io/Button-Bank/#HW-04) |
| MI-03 | Chevron nudge | A decorative arrow that said nothing about where the button goes. | [NV-02](https://tmhsdigital.github.io/Button-Bank/#NV-02) |
| MI-04 | Copy confirm | The third copy button; the link field and copy command show what they copy. | [SH-01](https://tmhsdigital.github.io/Button-Bank/#SH-01) |
| RB-03 | High-contrast safe | Every button now keeps its edge in contrast themes, so a separate demo of it was redundant. | [RB-06](https://tmhsdigital.github.io/Button-Bank/#RB-06) |
| RB-04 | Arcade push, print and contrast | Arcade push now handles contrast themes itself. | [MT-01](https://tmhsdigital.github.io/Button-Bank/#MT-01) |

<!-- catalog:end -->

## Contributing

New buttons are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first: it covers the bar a button has to clear, the file format, and the rules the build checks automatically.

## License

[MIT](LICENSE), copyright 2026 TMHSDigital. You can use, copy and modify the buttons in any project, commercial or not. The license asks that its copyright and permission notice go along with copies or substantial portions of the code.

## Credits

Made by TMHSDigital. The site is set in [Atkinson Hyperlegible Next and Mono](https://www.brailleinstitute.org/freefont/), drawn by the Braille Institute for readers with low vision (SIL Open Font License, see [`website/fonts/OFL.txt`](website/fonts/OFL.txt)). The buttons themselves use system fonts only.
