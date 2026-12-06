# Saree Marketplace — Design Specification

Version 1.0 · Build target: React 18 + Vite + Tailwind CSS v4 + Framer Motion
Scope: customer store, seller panel, admin panel.

**Who this is for.** A developer should be able to build every screen from this
file alone. Every value here is final. Where a number is given, use that number.

**Reference performance budget (non-negotiable; every rule below obeys it):**

| Metric | Budget | Device assumed |
|---|---|---|
| LCP, product page | < 2.5 s | Moto G-class Android, 4G, 400 ms RTT |
| JS shipped, first customer route | < 170 KB gzip | including React + Framer Motion |
| CSS shipped | < 24 KB gzip | |
| Fonts, Latin only, first paint | < 60 KB | |
| Animated properties | `transform` + `opacity` only | no `width`, `height`, `top`, `box-shadow` animation |
| Images decoded at first paint | 1 | everything else lazy |

---

## Revision — systematic rebuild

Two earlier attempts were rejected: the first read as plain, the second as a
fashion magazine. The brief settled on **professional and systematic** — quiet,
precise, repeating patterns, no decoration. What stands now:

| Decision | Value |
|---|---|
| Typeface | **Inter**, one family for everything. Weight, size and tracking carry hierarchy, not a second face. Devanagari falls through to Noto Sans Devanagari, so the Hindi build needs no change. |
| Body size | 17px. Larger than usual, and right for readers over 40. |
| Headings | 600 weight, `-0.03em` tracking, line-height 1.06. Centred on the home page, left-aligned elsewhere. |
| Surfaces | `#FFFFFF` and `#F5F5F7` alternating by section. Nothing else. |
| Text | `#1D1D1F` primary (17:1 on white), `#6E6E73` secondary (5.0:1 on white, 4.6:1 on grey). Both pass AA. |
| Border | `#D2D2D7` decorative only; `#86868B` on anything interactive (3.5:1, passes the 3:1 non-text rule). |
| Accent | `#8E1B2E` kept. Indian, and 8.95:1 against white both ways. It appears on buttons, prices on hover and nothing else. |
| Radius | 14px on product images, 18px on cards, 24px on full-width panels. |
| Links | Quiet accent text with a chevron, never a filled button unless it is the one action on the screen. |
| Motion | Fade and 14px rise on scroll, 700ms, opacity and transform only. Image scales 1.04 over 600ms on hover. Nothing else moves. All of it stops under `prefers-reduced-motion`. |

Everything below still applies: 48px tap targets, words rather than icons, no
hover-only actions, and every text pairing at WCAG AA. The specific hexes in
section 2 are superseded by the table above; the contrast method is not.

### Photography

`web/src/lib/photos.js` and `server/src/photos.js` hold every demo image, each
id checked to return a real file. Both CDNs crop on request, so one id serves
every size. Replace those two files when real shop photographs exist; nothing
else refers to an image URL.

---

## 1. Design principles

1. **The saree is the interface** — UI chrome stays near-neutral and quiet so that
   no pixel of colour on screen competes with the fabric in the photograph.
2. **Shop-counter honesty** — every claim a shopkeeper would make out loud (true
   colour, fabric, length, blouse piece, who is selling) is printed on the screen,
   not hidden behind a tab or an icon.
3. **One obvious next thing** — each screen has exactly one primary button, it is
   the biggest element on the screen, it is the only filled-maroon thing, and it
   is never below the fold.
4. **Words, not symbols** — labels say "Pallu", "Price", "I have paid"; meaning is
   never carried by an icon, a hamburger, a swipe or a colour alone.
5. **Motion only explains** — an animation ships only when it shows where a thing
   came from or where it went; anything decorative is deleted before release.

---

## 2. Colour tokens

Light mode only. No dark mode in v1 — shoppers judge fabric colour against a light
ground, and a dark UI shifts the perceived colour of a saree photograph.

The palette is deliberately desaturated. Chroma is reserved for the photograph.
Saturated chrome must cover less than 8% of the pixels on any customer screen.

### 2.1 Surfaces and lines

| Token | Hex | Use |
|---|---|---|
| `--color-surface` | `#FBF8F4` | Page background. Warm raw-cotton off-white. |
| `--color-surface-raised` | `#FFFFFF` | Cards, sheets, modals, input fields, sticky bars. |
| `--color-surface-sunken` | `#F3EDE5` | Image wells, disabled controls, table header rows, skeletons. |
| `--color-border` | `#E4DCD1` | Hairline dividers between content blocks. Decorative only. |
| `--color-border-strong` | `#9A8A74` | Border of every interactive control (input, select, secondary button, checkbox). |
| `--color-overlay` | `rgba(31, 26, 22, 0.56)` | Scrim behind modals and the zoom lightbox. |

`--color-border` is 1.28:1 against surface and therefore **may never be the only
thing that marks a control**. Interactive outlines always use
`--color-border-strong` (3.17:1 against `--color-surface`), which satisfies
WCAG 2.2 SC 1.4.11 Non-text Contrast (requires 3:1).

### 2.2 Text

| Token | Hex | On `--color-surface` | On `--color-surface-raised` | On `--color-surface-sunken` | Verdict |
|---|---|---|---|---|---|
| `--color-text-primary` | `#1F1A16` | **16.29:1** | **17.25:1** | **14.83:1** | Passes AA and AAA at every size |
| `--color-text-muted` | `#6B6158` | **5.71:1** | **6.04:1** | **5.19:1** | Passes AA at every size (needs 4.5:1) |
| `--color-text-on-accent` | `#FFFFFF` | — | — | — | On `--color-accent` **8.95:1**, on `--color-accent-hover` **11.52:1**. AA and AAA. |

There is no separate disabled-text colour. A disabled control uses
`--color-surface-sunken` as background with `--color-text-muted` text (5.19:1,
still AA) and loses its shadow and border. Disabled is signalled by flatness, not
by illegibility — many buyers here read on a scratched screen in daylight.

### 2.3 Accent — kumkum maroon

| Token | Hex | Contrast | Verdict |
|---|---|---|---|
| `--color-accent` | `#8E1B2E` | 8.45:1 on surface, 8.95:1 on white | AA + AAA as text; white on it is AA + AAA |
| `--color-accent-hover` | `#73101F` | white on it 11.52:1 | AA + AAA |
| `--color-accent-soft` | `#F7E9EB` | accent on it **7.59:1**; text-primary on it **14.63:1** | AA + AAA |

Maroon, not saffron or pink: it reads as festive and trustworthy across Indian
regions, and it is dark enough to carry white text at any size.

### 2.4 Status

| Token | Hex | Contrast | Verdict |
|---|---|---|---|
| `--color-success` | `#1A7A4B` | 5.05:1 on surface; white on it 5.34:1 | AA both ways |
| `--color-success-soft` | `#E6F2EB` | background only | — |
| `--color-success-ink` | `#135937` | **7.27:1** on success-soft, 7.90:1 on surface | AA + AAA |
| `--color-danger` | `#B3261E` | 6.17:1 on surface; white on it 6.54:1 | AA both ways |
| `--color-danger-soft` | `#FBEAE8` | background only | — |
| `--color-danger-ink` | `#8C1D18` | **7.83:1** on danger-soft | AA + AAA |

Rule: coloured text on a tinted background always uses the `-ink` variant.
`--color-success` and `--color-danger` themselves are for fills, icon strokes and
1.5px borders only.

### 2.5 Gold / brass — secondary, used sparingly

Gold is a seasoning. It is permitted in exactly four places and nowhere else:
(a) the 1px rule under a section heading on Home, (b) the verified-seller badge
outline, (c) the ribbon on a festive collection banner, (d) the rating star. Never
a button, never a large fill, never body text.

| Token | Hex | Contrast | Rule |
|---|---|---|---|
| `--color-gold` | `#B08A3E` | 3.03:1 on surface | **Non-text only.** Meets the 3:1 graphical-object threshold (SC 1.4.11). |
| `--color-gold-ink` | `#6E5416` | 6.74:1 on surface; **6.23:1** on gold-soft | The only gold allowed as text. AA + AAA. |
| `--color-gold-soft` | `#F6EFDF` | background only | Verified-seller chip, festive ribbon fill. |

### 2.6 Focus

| Token | Hex | Contrast | Use |
|---|---|---|---|
| `--color-focus` | `#0B5FD0` | 5.57:1 on surface, 5.90:1 on white | 2px outline, 2px offset, on every focusable element. |

Blue, not maroon: the focus ring must never be mistaken for the brand's selected
state, and blue is the one hue absent from the rest of the palette.

### 2.7 Contrast summary — every text pairing used in the product

| Foreground | Background | Ratio | WCAG 2.2 AA (4.5:1 normal, 3:1 large) |
|---|---|---|---|
| `#1F1A16` | `#FBF8F4` | 16.29:1 | Pass |
| `#1F1A16` | `#FFFFFF` | 17.25:1 | Pass |
| `#1F1A16` | `#F3EDE5` | 14.83:1 | Pass |
| `#1F1A16` | `#F7E9EB` | 14.63:1 | Pass |
| `#6B6158` | `#FBF8F4` | 5.71:1 | Pass |
| `#6B6158` | `#FFFFFF` | 6.04:1 | Pass |
| `#6B6158` | `#F3EDE5` | 5.19:1 | Pass |
| `#6B6158` | `#F6EFDF` | 5.27:1 | Pass |
| `#8E1B2E` | `#FBF8F4` | 8.45:1 | Pass |
| `#8E1B2E` | `#FFFFFF` | 8.95:1 | Pass |
| `#8E1B2E` | `#F7E9EB` | 7.59:1 | Pass |
| `#FFFFFF` | `#8E1B2E` | 8.95:1 | Pass |
| `#FFFFFF` | `#73101F` | 11.52:1 | Pass |
| `#FFFFFF` | `#1A7A4B` | 5.34:1 | Pass |
| `#FFFFFF` | `#B3261E` | 6.54:1 | Pass |
| `#135937` | `#E6F2EB` | 7.27:1 | Pass |
| `#8C1D18` | `#FBEAE8` | 7.83:1 | Pass |
| `#6E5416` | `#FBF8F4` | 6.74:1 | Pass |
| `#6E5416` | `#F6EFDF` | 6.23:1 | Pass |
| `#0B5FD0` | `#FBF8F4` | 5.57:1 | Pass (ring is non-text, needs 3:1) |

Every text pairing in this product passes WCAG 2.2 AA. Eighteen of the twenty also
pass AAA (7:1). The two that do not reach AAA — the `#6B6158` family and
`#1A7A4B`/white — are used only for secondary labels and status chips, never for a
price, a product name, or an instruction.

**Forbidden:** `#B08A3E` as text (3.03:1); `--color-border` as a control outline;
any text pairing under 4.5:1; any CSS `filter`, `opacity < 1`, or gradient overlay
on a product photograph.

---

## 3. Typography

### 3.1 Families

Both faces are on Google Fonts and both ship a full Devanagari character set, so
the Hindi build in v2 needs no new typeface and no re-spacing.

```
--font-display: "Martel", ui-serif, Georgia, "Noto Serif Devanagari", serif;
--font-text:    "Mukta", ui-sans-serif, system-ui, "Noto Sans Devanagari", sans-serif;
--font-mono:    ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
```

- **Martel** (display). Serif with Devanagari and Latin drawn as one family. Used
  for the wordmark, Home section headings, the product name on the detail page,
  and the detail-page price. Nothing else. Ship **weight 700 only**.
- **Mukta** (text). Humanist sans by Ek Type: tall x-height, open apertures,
  unambiguous `1 / l / I` and `0 / O`. Every other string in the customer store,
  and every string in the seller and admin panels. Ship **weights 400, 500, 700**.
- **Mono** is system-only (zero bytes). Used for UTR numbers, order IDs, SKUs and
  tracking numbers, where character-by-character reading matters.

**Loading rules.**

```html
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/mukta-400-latin.woff2">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Martel:wght@700&family=Mukta:wght@400;500;700&display=swap">
```

- `display=swap` is mandatory. Text must be readable before webfonts land.
- Google's `@font-face` blocks are split by `unicode-range`, so the Devanagari
  files (~95 KB each) download **only when Devanagari glyphs appear on the page**.
  The English build never pays for them. Do not self-host a merged subset; that
  would destroy this behaviour.
- Preload exactly one file: Mukta 400 Latin. Nothing else is preloaded.
- Set `size-adjust: 104%` on a local `@font-face` fallback for Mukta so layout
  does not shift when the webfont swaps in.

### 3.2 Type scale

Root is 16px. Never set `html { font-size }` to anything but the default — this
audience often raises the OS font size and we must inherit that.

| Step | Role | Mobile (<768px) | Desktop (≥768px) | Line height | Weight | Tracking |
|---|---|---|---|---|---|---|
| `display` | Home hero headline, collection banner | 1.75rem / 28px | 2.5rem / 40px | 1.15 | 700 Martel | −0.01em |
| `h1` | Product name, page title | 1.375rem / 22px | 1.75rem / 28px | 1.25 | 700 Martel | −0.005em |
| `h2` | Section heading ("New in silk") | 1.125rem / 18px | 1.375rem / 22px | 1.30 | 700 Martel | 0 |
| `h3` | Block title ("Measurements and fabric") | 1rem / 16px | 1.125rem / 18px | 1.35 | 700 Mukta | 0 |
| `price-lg` | Price on the product detail page | 1.5rem / 24px | 1.75rem / 28px | 1.20 | 700 Martel | 0 |
| `price` | Price on cards, cart lines, buy bar | 1.125rem / 18px | 1.125rem / 18px | 1.20 | 700 Mukta | 0 |
| `body-lg` | Lead paragraph, seller's colour note, modal body | 1.125rem / 18px | 1.125rem / 18px | 1.60 | 400 Mukta | 0 |
| `body` | Default: instructions, descriptions, field values | 1rem / 16px | 1rem / 16px | 1.55 | 400 Mukta | 0 |
| `label` | Input labels, table headers, button text | 0.9375rem / 15px | 0.9375rem / 15px | 1.30 | 500 Mukta | 0.005em |
| `caption` | Timestamps, helper text, "incl. of all taxes" | 0.875rem / 14px | 0.875rem / 14px | 1.45 | 400 Mukta | 0.005em |
| `mono` | UTR, order ID, SKU, tracking number | 0.9375rem / 15px | 0.9375rem / 15px | 1.40 | 400 mono | 0.02em |

**Floor: 14px.** Nothing in the customer store is smaller, legal text included;
`caption` is the only step permitted at 14px. The seller and admin panels may use
13px (`0.8125rem`) in table cells only — those users are on a laptop and live in
the tool daily.

Body stays at 16px because the primary buyer is 30–60 and often reading at arm's
length on a bright phone.

### 3.3 Measure and alignment

- Paragraph max width `60ch` on desktop; full gutter width on mobile.
- Everything is left-aligned. No centred paragraphs, no justified text
  (justification shreds Devanagari spacing).
- `text-wrap: pretty` on `display`/`h1`/`h2`; `text-wrap: balance` on button
  labels and empty-state headings.
- `font-variant-numeric: tabular-nums` on every price, quantity, total, UTR and
  column of numbers, so values do not jitter when they change.
- Prices are always written `₹2,450` — Indian digit grouping (`₹1,20,000`), rupee
  symbol glued to the number, no decimals unless paise are non-zero.

---

## 4. Spacing, radius, shadow, border

### 4.1 Spacing

4px base unit. Tailwind's default `spacing` scale is used unchanged
(`--spacing: 0.25rem`), so `p-4` = 16px and `gap-6` = 24px.

| Step | px | Where |
|---|---|---|
| `1` | 4 | Icon-to-label gap, chip inner padding |
| `2` | 8 | Inside a dense control, between stacked labels |
| `3` | 12 | Form field vertical rhythm |
| `4` | 16 | **Mobile page gutter.** Card padding. Default gap. |
| `5` | 20 | Gap between cards in a desktop grid |
| `6` | 24 | **Desktop page gutter.** Space between content blocks |
| `8` | 32 | Between major blocks on a page |
| `12` | 48 | Section break on Home |
| `16` | 64 | Top/bottom padding of a Home section on desktop |
| `20` | 80 | Extra page bottom padding when a sticky bar is present |

Fixed layout numbers:

- Mobile page gutter **16px** each side; desktop **24px**.
- Max content width **1200px**, centred. Product detail column **1120px**.
- Mobile header **56px** tall; desktop header **72px**.
- Mobile sticky buy bar **72px** + `env(safe-area-inset-bottom)`; pages that show
  it carry **96px** of bottom padding.
- Minimum tap target **48 × 48px** with **8px** clear space between adjacent
  targets. Hard rule, including icon buttons, thumbnails, chips, and seller-panel
  row actions when the pointer is coarse.

### 4.2 Radius

```
--radius-xs:    4px   /* chip inside a dense table, colour swatch */
--radius-sm:    6px   /* badges, tags, small inputs */
--radius-md:   10px   /* buttons, inputs, selects, quantity stepper */
--radius-lg:   16px   /* cards, image wells, modals */
--radius-xl:   24px   /* bottom sheet top corners */
--radius-full: 9999px /* avatar, filter pill, step dot */
```

Product images are **not** rounded on the detail page — a radius crops the border
of the saree, which is exactly what the buyer came to see. `--radius-lg` applies to
the card container; the image inside a card gets the top two corners only.

### 4.3 Shadow

Three shadows plus one for sheets. Warm-tinted (shadow colour is the text colour
at low alpha, never pure black) and shallow, because deep shadows read as cheap on
a low-brightness LCD.

```
--shadow-card:  0 1px 2px rgba(31,26,22,0.05), 0 1px 1px rgba(31,26,22,0.04);
--shadow-raise: 0 2px 6px rgba(31,26,22,0.07), 0 1px 2px rgba(31,26,22,0.05);
--shadow-bar:   0 -2px 10px rgba(31,26,22,0.08);
--shadow-sheet: 0 -8px 28px rgba(31,26,22,0.14);
```

- `--shadow-card` — resting card, seller-panel table container.
- `--shadow-raise` — hovered card (pointer devices only), dropdown, popover, toast.
- `--shadow-bar` — sticky bottom buy bar, and the mobile header once scrolled.
- `--shadow-sheet` — bottom sheet and desktop modal.

Shadows are never animated. On hover the shadow swaps instantly at the same moment
a `transform: translateY(-2px)` runs; the shadow change itself gets no transition,
because animating `box-shadow` repaints and drops frames on a budget GPU.

### 4.4 Border

```
--border-hairline: 1px solid var(--color-border);          /* dividers */
--border-control:  1.5px solid var(--color-border-strong); /* inputs, selects, secondary buttons */
--border-focus:    2px solid var(--color-focus);           /* focus ring, 2px offset */
--border-selected: 2px solid var(--color-accent);          /* chosen filter chip, chosen address */
```

A selected state is **never** colour alone: a selected chip also gains a check
glyph, and a selected address card also gains a filled radio dot.

---

## 5. Component specs

Common to all: every interactive element has a visible focus ring
(`outline: 2px solid var(--color-focus); outline-offset: 2px`), never
`outline: none`. Every element whose state changes announces it — `aria-pressed`,
`aria-expanded`, `aria-live`, `aria-busy` as appropriate.

### 5.1 Button

**Purpose.** Commit an action. One primary per screen.

**Anatomy.** `[optional 20px icon] [label] [optional trailing count]`, centred,
8px gap between icon and label.

**Sizes.**

| Size | Height | Horizontal padding | Font | Radius | Where |
|---|---|---|---|---|---|
| `lg` | 56px | 24px | `label` 15px / 600 | `--radius-md` | Buy bar, checkout, any mobile primary |
| `md` | 48px | 20px | `label` 15px / 600 | `--radius-md` | Default: forms, modals |
| `sm` | 40px | 14px | `caption` 14px / 600 | `--radius-sm` | Seller/admin tables, inline actions |

`sm` is forbidden in the customer store on mobile. Full width (`width: 100%`) is
the default on mobile for primary and secondary buttons.

**Variants.**

| Variant | Background | Text | Border |
|---|---|---|---|
| Primary | `#8E1B2E` | `#FFFFFF` (8.95:1) | none |
| Secondary | `#FFFFFF` | `#1F1A16` (17.25:1) | `--border-control` |
| Ghost | transparent | `#8E1B2E` (8.45:1) | none |
| Danger | `#B3261E` | `#FFFFFF` (6.54:1) | none |

**States.**

| State | Primary | Secondary | Ghost |
|---|---|---|---|
| Default | `#8E1B2E`, no shadow | white + 1.5px `#9A8A74` | transparent |
| Hover (`@media (hover: hover)` only) | `#73101F` | background `#F3EDE5` | background `#F7E9EB` |
| Active / pressed | `#73101F` + `scale(0.98)` over 90ms | `#E4DCD1` + `scale(0.98)` | `#F7E9EB` + `scale(0.98)` |
| Focus-visible | 2px `#0B5FD0` ring, 2px offset | same | same |
| Disabled | bg `#F3EDE5`, text `#6B6158` (5.19:1), no shadow, `cursor: default`, `aria-disabled="true"` | same | same |
| Loading | label stays and stays opaque; an 18px spinner fills the icon slot; width frozen by `min-width` captured on click; `aria-busy="true"`; `pointer-events: none` | same | same |

**Loading label rule.** The label becomes the present-continuous verb: "Place
order" → "Placing order…". Never blank the button and never show only a spinner —
a hesitant buyer who sees an empty button taps again.

**Accessibility.** A real `<button>`. The label is the whole action in words, at
least two words on primary ("Add to cart", not "Add"). No tooltip-only labels. The
hit area reaches 48px even at `sm` on touch, via an inset `::after`.

### 5.2 Input

**Purpose.** Collect one value.

**Anatomy, top to bottom.**

```
Label        label 15px/500, --color-text-primary, margin-bottom 6px (always visible)
Helper       caption 14px, --color-text-muted, margin-bottom 6px (optional)
Field        height 52px mobile / 48px desktop
Error        caption 14px, --color-danger-ink, margin-top 6px, 14px alert glyph, role="alert"
```

**Field spec.** Padding `0 14px`; font `body` 16px (**never smaller — iOS zooms the
page on focus below 16px**); background `--color-surface-raised`; border
`--border-control`; radius `--radius-md`; `tabular-nums` when numeric.

**States.**

| State | Spec |
|---|---|
| Default | 1.5px `#9A8A74` |
| Hover | 1.5px `#6B6158` |
| Focus | 1.5px `#8E1B2E` + outline 2px `#0B5FD0` offset 2px |
| Filled | identical to default — a distinct "filled" style only confuses |
| Error | 2px `#B3261E`, background `#FBEAE8`, error line below, `aria-invalid="true"`, `aria-describedby` → error id |
| Disabled | background `#F3EDE5`, text `#6B6158`, border `#E4DCD1`; use `readonly` rather than `disabled` where the value still matters |
| Loading | 18px spinner inset 14px from the right edge, `aria-busy="true"` |

**Placeholders.** Only ever a format example in `--color-text-muted`:
`98765 43210`, `411001`. Never a restatement of the label.

**Mobile keyboards — mandatory per field type.**

| Field | `type` | `inputmode` | `autocomplete` | `maxlength` |
|---|---|---|---|---|
| Phone | `tel` | `numeric` | `tel` | 10 |
| PIN code | `text` | `numeric` | `postal-code` | 6 |
| UTR / UPI reference | `text` | `numeric` | `off` | 12 |
| Name | `text` | `text` | `name` | — |
| Address | `textarea` | `text` | `street-address` | 200 |
| OTP | `text` | `numeric` | `one-time-code` | 6 |

**Accessibility.** `<label for>` always, never `aria-label` alone. Errors appear on
blur, never per keystroke before the field has been completed once. Error text says
what to do: "Enter the 10-digit mobile number without +91", not "Invalid input".

### 5.3 Select

**Purpose.** Choose one option from a known list.

**Rule: use the native `<select>`.** On a budget Android the OS picker is faster,
larger, scrolls better, works offline and is already familiar. A custom listbox is
permitted only for the Browse sort control and the filter facets, both of which
live inside a sheet.

**Spec.** Box metrics identical to Input (52px / 48px, same border, radius, focus).
`appearance: none`, with an 18px chevron as inline SVG, 14px from the right edge,
`pointer-events: none`, colour `--color-text-muted`, and `padding-right: 44px` so
text never slides under it.

**States.** Same as Input. Additionally, when nothing is chosen the first
`<option>` is `value="" disabled selected` reading "Choose a size", and the field
text is `--color-text-muted` until a value is set.

**Accessibility.** Native semantics. A required select carries `required` plus a
visible "Required" caption; never an asterisk alone.

### 5.4 ProductCard

**Purpose.** Show one saree in a grid well enough to decide whether to open it.

**Anatomy, top to bottom.**

```
Image well       aspect-ratio 4 / 5, radius 16px on top corners, bg #F3EDE5
  └ Badge        absolute top 8px left 8px — at most ONE badge
  └ Wishlist     absolute top 8px right 8px, 44px round button, white 92% background
Body (12px padding)
  Product name   body 16px/500, --color-text-primary, line-clamp 2
  Fabric line    caption 14px, --color-text-muted, 1 line ("Pure silk · Kanjivaram")
  Price row      price 18px/700 --color-text-primary
                 + struck MRP caption 14px --color-text-muted
                 + discount caption 14px --color-success-ink
  Seller line    caption 14px --color-text-muted ("Sold by Lakshmi Silks, Salem")
```

**Sizes.** Mobile: 2 per row, 12px gap, card width `calc((100vw - 44px) / 2)`.
Tablet 768–1023px: 3 per row. Desktop ≥1024px: 4 per row, 20px gap, max card width
272px. Image-well height is always `width × 1.25`.

**Image.** `<img>` with `width`/`height` attributes so the box is reserved before
load (zero CLS). `loading="lazy"` except the first 4 cards. `decoding="async"`.
`srcset` at 240w / 320w / 480w / 640w with
`sizes="(min-width: 1024px) 272px, 48vw"`. AVIF first, WebP fallback, JPEG last.
A blurred 20px LQIP sits as `background-image` on the well and is removed `onLoad`.

**States.**

| State | Spec |
|---|---|
| Default | `--shadow-card`, no border |
| Hover (pointer) | `translateY(-2px)`, shadow → `--shadow-raise`, 160ms. The image does **not** zoom and does **not** swap to a second photo. |
| Active / tap | `scale(0.98)` over 90ms |
| Focus-visible | 2px `#0B5FD0` ring around the whole card, 2px offset |
| Sold out | image well gets a `rgba(251,248,244,0.6)` wash **plus** a "Sold out" badge; the card still links to the page, because she may want to see it or ask for something similar |
| Loading | see Skeleton, 5.10 |

**Accessibility.** The whole card is one `<a>`. The wishlist button is a sibling
`<button>` layered above it, never nested inside the link. Alt text is generated:
`"{name}, {fabric} saree in {colour}, ₹{price}"`. Never `alt=""` on a product
photo, and never a second link to the same product inside one card.

### 5.5 Badge / Tag

**Purpose.** One word of status or classification attached to a thing.

**Anatomy.** `[optional 14px glyph] [text]`; height **24px** (28px when it sits over
an image); padding `0 8px`; radius `--radius-sm`; font `caption` 14px / 500;
`white-space: nowrap`.

**Variants.**

| Variant | Background | Text | Use |
|---|---|---|---|
| Neutral | `#F3EDE5` | `#1F1A16` (14.83:1) | "Cotton", "6.3 m" |
| Accent | `#F7E9EB` | `#8E1B2E` (7.59:1) | "New", "Festive pick" |
| Success | `#E6F2EB` | `#135937` (7.27:1) | "In stock", "Delivered" |
| Danger | `#FBEAE8` | `#8C1D18` (7.83:1) | "Sold out", "Payment failed" |
| Gold | `#F6EFDF` + 1px `#B08A3E` | `#6E5416` (6.23:1) | "Verified seller" only |
| Solid | `#8E1B2E` | `#FFFFFF` (8.95:1) | Discount flag over an image: "28% off" |

**States.** Static by default. A removable *filter* tag becomes a `<button>` with a
16px × glyph, total height 32px and a 44px tap area via inset padding; hover
darkens the background one step. Badges have no disabled state.

**Accessibility.** Decorative badges are plain text inside the card's accessible
name, not `aria-hidden`. Status badges that change live ("Payment received") sit
inside an `aria-live="polite"` region. The word always carries the meaning; colour
never does so alone.

### 5.6 QuantityStepper

**Purpose.** Change how many of one item are in the cart.

**Anatomy.** `[ − ] [ value ] [ + ]` in a single bordered group.

**Sizes.** Group height **48px**. Each button **48 × 48px** — full tap target, no
compromise. Value area `min-width: 56px`, centred, 18px / 700, `tabular-nums`.
Border `--border-control` around the group, radius `--radius-md`, 1.5px internal
dividers in `--color-border-strong`. Glyphs are 20px SVG at 2px stroke in
`--color-text-primary`.

**States.**

| State | Spec |
|---|---|
| Default | both buttons active |
| Hover | button background `#F3EDE5` |
| Active | button background `#E4DCD1`, `scale(0.96)` over 90ms |
| Disabled (− at qty 1) | glyph `#6B6158`, background `#F3EDE5`, `aria-disabled="true"`; tapping does nothing and shows no error |
| Disabled (+ at stock limit) | same, plus a caption under the stepper: "Only 2 left" in `--color-danger-ink` |
| Loading | the value is replaced by an 18px spinner, both buttons `pointer-events: none`, `aria-busy="true"`; taps are debounced 400ms and batched into one request at a time |

Most sarees are single-piece stock. When `stock === 1`, render the plain text
"Qty 1" instead of a stepper — never show a control that cannot move.

**Accessibility.** `role="group"` with `aria-label="Quantity"`. The value is an
`<output aria-live="polite">` so the new number is announced. Button labels are
real words: "Decrease quantity", "Increase quantity". ArrowUp / ArrowDown also
change the value when the group has focus.

### 5.7 BottomBar — sticky mobile buy bar

**Purpose.** Keep the one action she came for permanently within thumb reach.

**Anatomy (mobile < 768px only).**

```
┌────────────────────────────────────────────────┐
│  ₹2,450            [ Add to cart ] [ Buy now ] │  72px + safe-area
│  incl. of taxes                                │
└────────────────────────────────────────────────┘
```

- Container: `position: fixed; inset: auto 0 0 0;`
  `padding: 12px 16px calc(12px + env(safe-area-inset-bottom));`
  background `--color-surface-raised`; `--shadow-bar`; top hairline
  `--color-border`; `z-index: 40`.
- Left block, `min-width: 96px`: price 18px/700 with `tabular-nums`, and
  "incl. of taxes" in `caption` 14px `--color-text-muted` beneath.
- Right block: two `lg` buttons, **56px** tall, 8px gap. "Add to cart" is Secondary
  at `flex: 1`; "Buy now" is Primary at `flex: 1.4`, so it is visibly the larger.
- The page reserves 96px of bottom padding so the bar never covers content.

**States.**

| State | Spec |
|---|---|
| Default | visible from first render — it does **not** wait for a scroll |
| Scrolling | stays put; the top hairline appears only once `scrollY > 8` |
| Out of stock | both buttons are replaced by one full-width Secondary: "Tell me when it's back" |
| Added | "Add to cart" becomes a 48px icon-only success check for 1.2 s, then returns; the header cart count bumps (Motion 8.9) |
| Loading | the pressed button enters button-loading; the other is disabled meanwhile |
| Disabled | never — if nothing can be bought, change the label, do not grey the bar |

**Desktop (≥768px).** No sticky bar. The same two buttons sit in the right-hand
column directly under the price, in a block that becomes
`position: sticky; top: 96px` once the page scrolls past it.

**Accessibility.** `<div role="region" aria-label="Buy this saree">`. It is last in
DOM order but reachable at once through a skip link ("Go to buy buttons") placed
immediately after the product name. `env(safe-area-inset-bottom)` is mandatory —
gesture-navigation Androids eat 16–24px.

### 5.8 Toast

**Purpose.** Confirm something that just happened, without blocking.

**Anatomy.** `[20px glyph] [message] [optional action]`, one line where possible,
two at most.

**Spec.** Mobile: fixed, `bottom: calc(88px + env(safe-area-inset-bottom))` so it
clears the buy bar, `left: 16px; right: 16px`. Desktop: `bottom: 24px; right: 24px;
width: 380px`. Minimum height 56px, padding `14px 16px`, radius `--radius-md`,
background `--color-surface-raised`, `--shadow-raise`, and a 4px left border in the
status colour (`--color-success` / `--color-danger` / `--color-accent`). Message is
`body` 16px `--color-text-primary`. The action is a Ghost link, 15px / 600, with a
44px minimum tap height.

**States.** Enter 200ms, hold, exit 160ms (Motion 8.6). Success and info dismiss
themselves after **5 s**; error toasts **never auto-dismiss** and carry a 44px
close button. At most 2 stack, 8px apart; a third replaces the oldest. Hover or
focus pauses the timer.

**Accessibility.** `aria-live="polite"` for success and info; `role="alert"` for
errors. Never put the only copy of important information in a toast — a failed
payment must also change the page itself.

### 5.9 EmptyState

**Purpose.** Explain why a screen has nothing on it, and give the way out.

**Anatomy.** Centred, `max-width: 320px`, 48px top padding.

```
Illustration   96 × 96px line drawing, 1.5px stroke in #9A8A74, no fill colour
Heading        h3 16/18px, --color-text-primary, margin-top 20px
Body           body 16px, --color-text-muted, max 2 lines, margin-top 8px
Action         Primary button, md, margin-top 24px, min-width 200px
Secondary      Ghost link, margin-top 12px (optional)
```

**Required copy, verbatim.**

| Screen | Heading | Body | Action |
|---|---|---|---|
| Empty cart | "Your bag is empty" | "Sarees you add will be kept here." | "See new arrivals" |
| No orders | "No orders yet" | "Your orders will show here with their status." | "Start shopping" |
| No results | "No sarees matched" | "Try fewer filters, or search by fabric name." | "Clear all filters" |
| No wishlist | "Nothing saved yet" | "Tap the heart on any saree to keep it here." | "Browse sarees" |
| Offline | "You are offline" | "Check your mobile data or Wi-Fi and try again." | "Try again" |

**States.** Static. The Offline action enters button-loading when tapped.

**Accessibility.** The illustration is `aria-hidden="true"`. The heading is the
page `<h1>` when the whole page is empty, `<h2>` when only a section is. Focus
moves to the heading when an empty state replaces content.

### 5.10 Skeleton loader

**Purpose.** Hold the exact shape of content that is arriving, so nothing jumps.

**Spec.** Background `--color-surface-sunken`. A shimmer sweeps across a
pseudo-element 120% wide carrying
`linear-gradient(100deg, transparent 20%, rgba(255,255,255,0.75) 50%, transparent 80%)`,
animated with `transform: translateX()` only, 1400ms linear, infinite. Never
animate `background-position` — it repaints the whole box.

**Shapes.**

| Element | Skeleton |
|---|---|
| Text line | 12px tall, radius 4px, width 100%; last line 60% |
| Heading | 18px tall, radius 4px, width 70% |
| Product card | 4:5 block with 16px top radius, then 12px line at 90%, 12px line at 50%, 16px line at 40% |
| Product image well | 4:5 block, radius 0 |
| Seller/admin table row | 5 cells of 12px lines, **no shimmer** — on dense data it reads as noise |

**Rules.** A skeleton appears only after **300ms** of waiting, so a fast response
renders content directly and the screen never flashes grey. Once shown it stays for
at least **400ms**, to avoid a strobe. A grid skeleton renders exactly as many
cards as the viewport fits, plus 2.

**Accessibility.** The wrapper carries `aria-busy="true"` and
`aria-label="Loading sarees"`; the skeleton boxes themselves are `aria-hidden`.
Under `prefers-reduced-motion: reduce` the shimmer is removed and the block is a
flat `#F3EDE5`.

### 5.11 Modal / Sheet

Two presentations of one component. **Mobile (<768px) always uses the bottom sheet.
Desktop always uses the centred modal.** Never both at one breakpoint.

**Bottom sheet (mobile).**

```
Scrim         --color-overlay, fades 0 → 1 in 200ms
Sheet         background #FFFFFF, 24px radius on top corners, --shadow-sheet
  Grab handle 36 × 4px, #E4DCD1, radius full, centred, 12px from the top
  Header      48px tall, 16px gutters: title h3 left, 44 × 44px close button right
  Body        padding 0 16px, scrollable, max-height 80vh
  Footer      padding 16px + safe-area, sticky, top hairline, full-width buttons
```

Enters by sliding up over 260ms (Motion 8.4). It can be dismissed by the close
button, the scrim, Escape, or by dragging the handle down past 120px (Framer Motion
`drag="y"`, `dragConstraints={{ top: 0 }}`, `dragElastic={0.12}`; release past
120px or at velocity > 500 closes it). **Dragging is never the only way out** — the
close button is always present.

**Modal (desktop).** Centred, 480px wide (560px for a form), `max-height: 80vh`,
radius `--radius-lg`, `--shadow-sheet`, 24px padding, same header/body/footer
structure. Enters with opacity 0 → 1 and `scale(0.96) → 1` over 200ms.

**States.** Default / open / closing / loading (the footer primary button loads, the
body is `aria-busy`, and the scrim keeps blocking input).

**Where each is used.** Filters (sheet), sort (sheet), blouse and size guide
(sheet), address edit (sheet on mobile, modal on desktop), "Cancel this order?"
(modal, with the destructive action as a Danger button on the right and "Keep
order" as Secondary on the left).

**Accessibility.** `role="dialog" aria-modal="true"` with `aria-labelledby` on the
title. Focus moves to the title on open and returns to the trigger on close. Focus
is trapped while open. Background scroll is locked with `overflow: hidden` on
`<body>` plus `padding-right` scrollbar compensation on desktop. Escape always
closes. The scrim is `aria-hidden`.

---

## 6. The saree detail page

This is the screen the business lives on. Everything else exists to bring her here.
The job: let her inspect the saree as thoroughly as she would across a shop
counter, then buy in as few taps as possible.

### 6.1 Image order convention — fixed, enforced at upload

Every product has **six required photographs in this exact order**, plus one
optional video. The seller panel will not publish a product until all six exist.
The order is fixed because a shopper learns it once and then knows, on every
product in the store, that slide 4 is the border.

| # | Slot | Shot requirement | Aspect | Caption shown under the image |
|---|---|---|---|---|
| 1 | **Full drape** | The whole saree hung or laid flat, full length visible, plain light-grey ground | 4:5 portrait | "Full saree" |
| 2 | **Worn** | Draped on a person or mannequin, head to floor, standing | 4:5 portrait | "How it looks worn" |
| 3 | **Pallu** | The pallu filling the frame, pattern readable | 4:5 portrait | "Pallu" |
| 4 | **Border** | The border running the full width of the frame, both edges visible | 4:5 portrait | "Border" |
| 5 | **Fabric macro** | Weave at roughly life size, shot square-on, with a ₹10 coin at the lower-right for scale | 1:1 square, letterboxed into the 4:5 well on `#F3EDE5` | "Fabric close-up (coin for size)" |
| 6 | **Blouse piece** | The unstitched blouse piece laid flat, full piece in frame | 4:5 portrait | "Blouse piece" |

**Video (optional, slot 2a).** If present it is inserted **immediately after the
worn shot**, as position 3 in the strip, labelled "Video — 18 sec". 8–20 seconds,
portrait 4:5, H.264 MP4 plus WebM, ≤ 4 MB, muted, `playsinline`, `preload="none"`,
poster frame = the worn shot. It **never autoplays** — it shows a 64px round play
button over the poster and starts only on tap. Autoplay on a metered 4G plan is a
breach of trust with this audience.

Any further photos the seller uploads become slots 7+ and appear after the blouse
piece, captioned with free text.

### 6.2 The media viewer

**Mobile.**

- A full-bleed horizontal carousel, edge to edge, no gutter, `aspect-ratio: 4/5`
  so the slot is reserved before any pixel arrives (zero CLS).
- Native scroll-snap, not a JS carousel: `overflow-x: auto; scroll-snap-type: x
  mandatory; -webkit-overflow-scrolling: touch`, each slide
  `scroll-snap-align: center; flex: 0 0 100%`. This costs 0 KB of JavaScript, runs
  on the compositor, and keeps the browser's own fling physics, which a budget
  phone renders better than any library.
- Slide 1 is `loading="eager" fetchpriority="high"`; slides 2–6 are
  `loading="lazy"`. Slide 2 is prefetched once slide 1 has decoded.
- `srcset` at 480w / 720w / 1080w / 1440w, `sizes="100vw"`, AVIF → WebP → JPEG.
- A 20px blurred LQIP sits behind each slide and is removed on `load`.
- **Caption bar** directly beneath the image: 40px tall, `--color-surface-sunken`
  background, the slot caption in `label` 15px / 500 on the left, and
  `"3 / 6"` in `caption` 14px `tabular-nums` on the right. The caption is text, not
  an overlay on the photo — nothing is printed over a saree.
- **Dot indicators are not used.** The "3 / 6" counter plus the thumbnail strip do
  that job in words and pictures.

**Thumbnail strip** (both breakpoints), directly under the caption bar:

- A horizontal row of **64 × 80px** thumbnails (4:5), 8px gap, 16px side padding,
  horizontally scrollable, `scroll-snap-align: start`.
- Each thumbnail carries a **word label beneath it** in `caption` 14px
  `--color-text-muted`: "Full", "Worn", "Video", "Pallu", "Border", "Fabric",
  "Blouse". Icons alone are never used; this audience reads the word.
- Tap target is the thumbnail plus its label, minimum 48px wide and 48px tall
  including padding.
- The active thumbnail has a 2px `--color-accent` border **and** its label turns
  `--color-accent` at weight 500 — two signals, not one.
- Selecting a thumbnail scrolls the main carousel with
  `scrollIntoView({ behavior: 'smooth', inline: 'center' })`, which the browser
  reduces automatically under `prefers-reduced-motion`.

**Zoom.**

| Gesture | Behaviour |
|---|---|
| **Double-tap** | Zooms to **2.5×** centred on the tapped point, over **220ms**, `cubic-bezier(0.22, 1, 0.36, 1)`. A second double-tap returns to 1× over 180ms. |
| **Pinch** | Free zoom from **1× to 4×**. Below 1× it rubber-bands and snaps back on release. Implemented with `touch-action: pinch-zoom` on the zoom layer. |
| **Pan** | Available whenever scale > 1. Panning is bounded to the image edges; the carousel's horizontal scroll is disabled while scale > 1, so a pan never accidentally changes slide. |
| **Exit** | A 44px × button appears at top-right at scale > 1, plus "Pinch to zoom out" as a 32px pill at the bottom for the first three zooms a user ever performs (counter in `localStorage`). |

Zoom is implemented as a **separate full-screen layer**, not as a transform on the
carousel slide. Tapping the image opens `role="dialog"` over
`--color-overlay`, containing a single `<img>` at the 1440w source. This keeps the
carousel's compositing simple and means the high-resolution file is fetched only
when she actually wants to look closely — a meaningful saving on 4G.

A **"Zoom" text button** (Secondary, `sm`, with a 16px magnifier glyph) sits at the
top-right of the image well at all times, because a non-technical shopper will not
discover double-tap. The gesture is the shortcut; the button is the guarantee.

**Desktop.** No pinch. The main image is 560px wide in the left column; hovering it
shows a 180 × 180px lens at 2× (CSS `background-position` on a sibling element, not
a canvas). Clicking opens the same full-screen lightbox with ← / → keys, Escape to
close, and the thumbnail strip repeated vertically on the left at 72 × 90px.

### 6.3 True colour, told honestly

Colour is the single biggest reason a saree comes back. Four devices, all required.

1. **Standard capture, stated on the page.** Every slot-5 fabric macro is shot in
   indirect daylight against an 18% grey card, with no filter and no retouching.
   Under the fabric macro we print, verbatim:
   *"Photographed in daylight, colour not edited."*
   The seller panel rejects an upload whose EXIF shows an editing app, and shows
   the seller this rule before upload.

2. **A flat colour swatch.** Beside the colour name we render a **28 × 28px** square
   with `--radius-xs` and a 1px `--color-border` ring, filled with a hex the seller
   picks during upload by tapping the true-colour point on the fabric macro (the
   panel samples the pixel and stores it). It sits in the spec block as:
   `Colour  [swatch]  Deep maroon with gold zari`.
   A flat swatch survives screen variation far better than a photograph does.

3. **The seller's colour note.** A required free-text field, 20–160 characters,
   printed in `body-lg` 18px directly beneath the carousel inside a
   `--color-gold-soft` block with a 3px left border in `--color-gold`:
   *"The true colour is closest to the fabric close-up (photo 5). On most phones it
   looks slightly brighter than it is."*
   This is the shopkeeper saying the honest thing out loud. It is required because
   its absence is what buyers distrust.

4. **The standing disclaimer**, in `caption` 14px `--color-text-muted`, directly
   under the swatch row:
   *"Screens show colour differently. If the colour is not what you expected, send
   it back within 7 days."*
   Plain words, no asterisk, no link to a separate policy page for this one line.

**Never** apply `filter`, `saturate`, `brightness`, a blend mode, a gradient, or a
tint to any product image anywhere in the product — card, carousel, cart,
lightbox, or order page. The only permitted overlay on a photograph is the 60%
cream wash on a sold-out card, and the Solid discount badge.

### 6.4 "Measurements and fabric" block

A two-column key/value list, always expanded (never an accordion — it is the
second reason she is here). Rows are 44px minimum, divided by
`--border-hairline`. Key is `label` 15px / 500 `--color-text-muted` at 40% width;
value is `body` 16px `--color-text-primary` at 60%, left-aligned.

| Key | Example value | Rule |
|---|---|---|
| Saree length | 5.5 m (18 ft) | Always both units. Required. |
| Saree width | 1.06 m (42 in) | Required. |
| Blouse piece | Yes, 0.80 m, same fabric | Or "Not included" in `--color-danger-ink`. Required. |
| Fabric | Pure silk | From a fixed list, no free text. Required. |
| Weave / type | Kanjivaram | From a fixed list. Required. |
| Weight | 680 g | Required — weight is how an experienced buyer judges silk. |
| Zari | Half-fine, tested | One of: Pure, Half-fine, Imitation, None. Required. |
| Colour | [swatch] Deep maroon with gold zari | Required. |
| Fall and pico | Not done | Or "Done". Required. |
| Wash care | Dry clean only | From a fixed list. Required. |
| Made in | Kanchipuram, Tamil Nadu | Required. |
| Sold by | Lakshmi Silks · [Verified seller] | Links to the seller's page. Required. |

Below the table, two Ghost links, each 48px tall:
"How to measure a saree" and "Blouse piece: what you get" — both open a bottom
sheet with a 320px line diagram and 80 words. No jargon in either: say "the end
piece that goes over the shoulder", then "(pallu)".

### 6.5 Mobile layout, top to bottom

```
───────────────────────────────────────────────  0px
 Header, 56px, sticky, white, shadow on scroll
   [←  Back 48px]   [Lakshmi Silks]   [♡ 48px] [🛒 48px with count]
───────────────────────────────────────────────
 Media carousel, full-bleed, aspect 4/5
   + "Zoom" button, top-right, 12px inset
───────────────────────────────────────────────
 Caption bar, 40px:  "Pallu"                3 / 6
───────────────────────────────────────────────
 Thumbnail strip, 80px tall + 20px labels, 16px gutters
───────────────────────────────────────────────  gap 20px
 Product name           h1 22px Martel, 2 lines max
 Fabric · weave line    body 16px --color-text-muted
───────────────────────────────────────────────  gap 12px
 Price row
   ₹2,450               price-lg 24px Martel
   ₹3,400               caption 14px struck, --color-text-muted
   28% off              caption 14px --color-success-ink
   incl. of all taxes   caption 14px --color-text-muted
───────────────────────────────────────────────  gap 8px
 Stock line             "Only 1 piece — each saree is one of a kind"
                        caption 14px --color-danger-ink when stock <= 2
───────────────────────────────────────────────  gap 20px
 Colour note block      gold-soft, 3px gold left border, body-lg 18px
 Colour swatch row      [swatch] Deep maroon with gold zari
 Screen disclaimer      caption 14px
───────────────────────────────────────────────  gap 24px
 Trust strip            3 items in a row, 72px tall, see §9.1
───────────────────────────────────────────────  gap 24px
 h3 "Measurements and fabric"
 Spec table             §6.4, always open
───────────────────────────────────────────────  gap 24px
 h3 "About this saree"
 Description            body 16px, clamped to 5 lines
                        + "Read more" Ghost link, 48px
───────────────────────────────────────────────  gap 24px
 h3 "Delivery and returns"
 PIN code checker       Input (6 digits) + "Check" Secondary button
   result:              "Delivers to 411001 by Mon, 15 Dec" --color-success-ink
 Returns line           "7-day return if the saree is unused and unwashed."
───────────────────────────────────────────────  gap 24px
 h3 "Sold by"
 Seller card            name, [Verified seller] gold badge, city,
                        "Selling here since 2023", "214 sarees sold"
                        + "See all their sarees" Ghost link, 48px
───────────────────────────────────────────────  gap 24px
 h3 "Similar sarees"
 Horizontal card rail   2.2 cards visible, scroll-snap, 6 cards max
───────────────────────────────────────────────  gap 24px
 h3 "Questions buyers ask"
 4 accordions           44px rows: Is the blouse stitched? / Will the colour be
                        exactly like the photo? / How do I return it? /
                        What if my payment fails?
───────────────────────────────────────────────  96px bottom padding
 [ Sticky BottomBar, 72px + safe area ]
   ₹2,450            [ Add to cart ]  [ Buy now ]
   incl. of taxes
───────────────────────────────────────────────
```

### 6.6 Desktop layout (≥1024px)

A 1120px centred container, two columns, `gap: 48px`.

- **Left column, 560px, sticky until the spec table ends.** Vertical thumbnail
  rail 72 × 90px on the far left (8px gap, labels beside), main image 480px wide
  beside it, caption bar underneath. Hover-lens zoom; click opens the lightbox.
- **Right column, 512px.** Product name → fabric line → price row → stock line →
  colour note block → swatch row → disclaimer → **buy block** → trust strip →
  spec table → delivery → seller card.
- The **buy block** is `position: sticky; top: 96px` and contains, stacked:
  price `price-lg`, then "Buy now" Primary `lg` full width, then "Add to cart"
  Secondary `lg` full width 12px below. It never scrolls out of view.
- "About this saree", "Similar sarees" and "Questions buyers ask" run full width
  (1120px) beneath both columns.

### 6.7 Where the buy button lives, and what it says

- **Mobile:** inside the sticky BottomBar, bottom-right, Primary, `lg` 56px, at
  `flex: 1.4` so it is wider than its neighbour. **Label: "Buy now"**. It is
  visible from the first paint of the page and never hides on scroll.
- **Desktop:** the first element of the sticky buy block in the right column,
  Primary, `lg` 56px, full column width. **Label: "Buy now"**.
- The secondary action is always to its left on mobile and directly below on
  desktop. **Label: "Add to cart"**.
- When stock is 0, both are replaced by one full-width Secondary labelled
  **"Tell me when it's back"**.
- The button never carries the price on mobile (the price is already two
  centimetres to its left, in the same bar). On the desktop sticky block the price
  sits directly above it in `price-lg`.
- "Buy now" goes straight to Checkout with this one saree. It does **not** add to
  the cart and it does **not** ask "cart or buy now?".

---

## 7. Key screens

### 7.1 Home

```
Header 56px sticky
  [Wordmark "Sari" Martel 700]   [♡ 48px]  [🛒 48px]
───────────────────────────────────────────────
Search bar, 52px, full width, 16px gutters, 12px below header
  magnifier glyph + placeholder "Search silk, cotton, colour"
  Tapping it opens the search screen; it is never a hidden icon.
───────────────────────────────────────────────  gap 16px
Hero banner, aspect 3/2 mobile (16/7 desktop), radius 16px
  One photograph. Headline in `display` over a solid --color-surface-raised
  panel occupying the lower third — never text printed on the saree itself.
  One Primary button, md, inside the panel: "See the collection"
───────────────────────────────────────────────  gap 32px
Category row — the most important block on this page
  6 tiles, 2 rows of 3 on mobile, 1 row of 6 on desktop
  Each tile: 96 × 96px photo, radius 16px, name beneath in `label` 15px
  Silk · Cotton · Linen · Georgette · Banarasi · Under ₹2,000
  Whole tile is one 48px+ tap target.
───────────────────────────────────────────────  gap 40px
Section: "New this week"
  h2 + 1px --color-gold rule 48px wide beneath the heading
  Horizontal rail, 2.2 ProductCards visible, scroll-snap, 8 cards
  "See all 42" Ghost link, 48px, right-aligned above the rail
───────────────────────────────────────────────  gap 40px
Trust strip, full width, --color-surface-sunken, 24px padding (see §9.1)
───────────────────────────────────────────────  gap 40px
Section: "Under ₹2,000"            same structure as above
───────────────────────────────────────────────  gap 40px
Section: "Wedding and festive"     same structure as above
───────────────────────────────────────────────  gap 40px
Section: "Sellers you can trust"
  3 seller cards: shop name, city, [Verified seller], sarees sold
───────────────────────────────────────────────  gap 48px
Footer
  4 Ghost links stacked at 48px each: How to order · Returns · Contact us ·
  About Sari. Then a phone number and a WhatsApp link, both tappable.
  No link list in columns on mobile, no accordion footer.
───────────────────────────────────────────────
Bottom tab bar, 64px + safe area, 4 items, labels always visible:
  Home · Browse · Orders · Account
```

The bottom tab bar exists on Home, Browse, Orders and Account only. It is replaced
by the buy bar on the product page and is hidden entirely during checkout.

### 7.2 Category / browse with filters

```
Header 56px sticky: [← Back]  "Silk sarees"  [🔍 48px]
───────────────────────────────────────────────
Result line, 44px: "128 sarees"   caption 14px --color-text-muted
───────────────────────────────────────────────
Applied-filter rail (only when filters are on)
  Removable tags, 32px tall, each with an × : "Under ₹3,000 ×"  "Red ×"
  Then a Ghost link: "Clear all"
───────────────────────────────────────────────
Product grid: 2 columns mobile / 3 tablet / 4 desktop, 12px / 20px gap
  Infinite scroll is NOT used. After 24 cards a full-width Secondary button,
  lg 56px: "Show 24 more". A button is predictable; endless scroll strands
  someone who wanted the footer.
───────────────────────────────────────────────
Sticky filter bar, fixed bottom, 64px + safe area, white, --shadow-bar
  Two 48px buttons split 50/50 with a 1.5px divider:
  [ ⇅  Sort ]              [ ☰  Filter (2) ]
  The count in "Filter (2)" is the number of active filters.
```

**Filter sheet (mobile).** Bottom sheet, 80vh. Header "Filter". Body is a list of
collapsible groups, each a 56px row with the group name and the chosen value
summarised on the right:

| Group | Control | Options |
|---|---|---|
| Price | 5 radio rows, 56px each | Under ₹1,000 / ₹1,000–2,000 / ₹2,000–5,000 / ₹5,000–10,000 / Above ₹10,000 |
| Fabric | Checkbox rows, 56px | Silk, Cotton, Linen, Georgette, Chiffon, Art silk |
| Colour | Swatch grid, 56 × 56px tiles with the colour **name printed beneath** | 12 colours |
| Occasion | Checkbox rows | Daily, Office, Festive, Wedding |
| Blouse piece | 2 radio rows | With blouse piece / Any |
| Seller rating | 2 radio rows | Verified sellers only / Any |

No price slider. A two-thumb slider is the single worst control for an imprecise
touch on a cracked screen; radio bands always win.

Sheet footer, sticky: `[ Clear all ]` Secondary at `flex: 1`, `[ Show 128 sarees ]`
Primary at `flex: 1.6`. The count updates live as filters change, so she sees the
consequence before committing.

**Sort sheet.** 5 radio rows at 56px: Newest first (default) · Price: low to high ·
Price: high to low · Most bought · Best rated. Choosing a row applies it and closes
the sheet immediately — no confirm button for a single choice.

**Desktop.** Filters become a 264px left rail, always visible, all groups expanded,
no sheet and no apply button; each change refetches. Sort becomes a 200px native
`<select>` on the right of the result line.

### 7.3 Cart

```
Header 56px: [← Back]  "Your bag (2)"
───────────────────────────────────────────────
Cart line item — one per saree, 16px padding, hairline divider between
  ┌──────────┬──────────────────────────────────┐
  │ 88×110px │ Name, body 16px/500, 2 lines     │
  │  image   │ Fabric line, caption 14px muted  │
  │ radius 8 │ Sold by Lakshmi Silks, caption   │
  │          │ ₹2,450   price 18px/700          │
  │          │ [ − │ 1 │ + ]      [ Remove ]    │
  └──────────┴──────────────────────────────────┘
  "Remove" is a Ghost button, 48px, --color-text-muted, right-aligned.
  Removing shows a toast with an "Undo" action for 5 s; nothing is deleted
  on the server until the toast expires.
  A line whose stock has gone to 0 gets a --color-danger-soft strip across it:
  "This saree has sold. Remove it to continue." with the Remove button
  promoted to Danger.
───────────────────────────────────────────────  gap 24px
Bill block, --color-surface-raised card, 16px padding, radius 16px
  Item total             ₹4,900
  Delivery               Free          --color-success-ink
  ───────── hairline ─────────
  To pay                 ₹4,900        price 18px/700, both sides bold
  caption: "Inclusive of all taxes. No hidden charges."
───────────────────────────────────────────────  gap 16px
Trust strip (§9.1)
───────────────────────────────────────────────  96px bottom padding
Sticky bottom bar, 72px + safe area
  ₹4,900                      [ Place order ]    Primary lg, flex 1.4
  2 items
```

Empty state as specified in 5.9. The cart holds items for 30 days for a signed-in
buyer, and in `localStorage` otherwise; a line restored from storage is re-priced
on load and, if the price changed, carries a 14px `--color-text-muted` note: "Price
updated".

### 7.4 Checkout — one screen

Checkout is **a single scrolling page**, not a wizard. There are no steps, no
progress bar, no "continue to payment". Everything she must decide is visible at
once, and the only button is at the bottom.

```
Header 56px: [← Back]  "Checkout"   [🔒 Secure, caption 14px, gold-ink]
  (The bottom tab bar is hidden on this screen.)
───────────────────────────────────────────────
Order summary, collapsed by default, 56px row
  [thumb 40×50] "2 sarees · ₹4,900"            [ View ▾ ]
  Expanding shows the line items read-only. Collapsed by default so the
  screen opens on the thing she must do, not on what she already decided.
───────────────────────────────────────────────  gap 20px
h3 "Deliver to"
  Returning buyer: saved address as a selected card, 2px --color-accent
  border + filled radio dot, with a 48px "Change" Ghost link.
  New buyer: 5 fields, stacked, each 52px —
    Full name          text
    Mobile number      tel, numeric, 10 digits, helper "We will call you
                       only about this order"
    PIN code           numeric, 6 digits — on the 6th digit we look it up and
                       auto-fill City and State, showing "Pune, Maharashtra"
                       as read-only text with a Ghost "Not right?" link
    House, street, area  textarea, 3 rows
    Landmark (optional)  text
───────────────────────────────────────────────  gap 24px
h3 "Pay with"
  Two radio cards, 72px each, 12px gap:
  ┌─────────────────────────────────────────────┐
  │ ● UPI — Google Pay, PhonePe, Paytm, BHIM    │  selected by default
  │   Pay now from your phone                   │
  ├─────────────────────────────────────────────┤
  │ ○ Cash on delivery         + ₹50            │  shown only where available
  │   Pay the delivery person                   │
  └─────────────────────────────────────────────┘
───────────────────────────────────────────────  gap 24px
Bill block, same as cart, plus "Cash on delivery fee  ₹50" when chosen
───────────────────────────────────────────────  gap 16px
Trust strip (§9.1) + "7-day return" line
───────────────────────────────────────────────  96px bottom padding
Sticky bottom bar
  ₹4,900             [ Pay ₹4,900 ]     Primary lg, flex 1.4
  2 sarees
```

**The UPI payment screen.** Tapping "Pay ₹4,900" pushes one more screen (it is a
screen, not a sheet, because she will leave the app and come back, and a screen
survives that cleanly).

```
Header 56px: [← Back]  "Pay ₹4,900 by UPI"
───────────────────────────────────────────────
Countdown, 44px, --color-surface-sunken, centred
  "Please pay within 14:32"   mono 15px tabular-nums
  At 0 the order is released and we say so plainly, with a
  "Start again" Primary button. Nothing is charged, nothing is lost.
───────────────────────────────────────────────  gap 20px
Step 1 — h3 "1. Pay ₹4,900"
  On a phone (<768px), app buttons come FIRST because she is holding
  the device that has the app:
    [ Pay with Google Pay ]   Secondary lg 56px, 20px brand mark
    [ Pay with PhonePe    ]   Secondary lg 56px
    [ Pay with Paytm      ]   Secondary lg 56px
    [ Other UPI app       ]   Secondary lg 56px
  Each is a `upi://pay?pa=…&pn=…&am=4900.00&cu=INR&tn=ORD-10482` deep link.
  Below them, a Ghost link 48px: "Show QR code instead" — opens the QR block.
  On desktop the QR block is shown first and expanded, app buttons hidden.

  QR block (collapsed on mobile, open on desktop):
    QR, 240 × 240px, pure black on pure white, 16px quiet zone, radius 0,
    rendered as an inline SVG — never a PNG from a third-party service.
    Beneath it:  "UPI ID: lakshmisilks@okaxis"  mono 15px
                 [ Copy UPI ID ]  Secondary md, copies and toasts "Copied"
                 "Amount: ₹4,900"  price 18px/700
                 "Reference: ORD-10482"  mono 15px
───────────────────────────────────────────────  gap 28px
Step 2 — h3 "2. Enter the UPI reference number"
  Helper, body 16px:
    "After paying, your UPI app shows a 12-digit UTR or reference number.
     Type it here so we can match your payment."
  Ghost link, 48px: "Where do I find this number?"
    → sheet with 3 annotated screenshots (GPay, PhonePe, Paytm), each 240px
      wide, with the number circled in --color-accent.
  Input: label "12-digit UPI reference number",
    inputmode numeric, maxlength 12, mono 15px, letter-spacing 0.08em,
    helper "Example: 431277095412"
  Optional: [ Add a screenshot of the payment ]  Secondary md, camera glyph,
    accepts image/*, max 5 MB, shows a 64px thumbnail once chosen.
───────────────────────────────────────────────  96px bottom padding
Sticky bottom bar
  [ I have paid ₹4,900 ]   Primary lg, FULL width
  Disabled until the UTR field holds exactly 12 digits.
  While disabled, a caption above it reads: "Enter the 12-digit number to
  continue" — the reason is always stated, never left to guesswork.
```

On submit the button enters loading with the label "Checking your payment…", the
order is created with status `payment_submitted`, and she is taken to Order
confirmation. We never block her on verification.

**Tap count, product page to paid.**

| Buyer | Taps |
|---|---|
| **Returning (saved address, UPI)** | 1 "Buy now" → 2 "Pay ₹4,900" → 3 "Pay with Google Pay" (pays in the UPI app, returns) → 4 "I have paid" = **4 taps**, plus typing a 12-digit number. |
| **First-time buyer** | The same 4 taps. The 5 address fields are filled on the checkout screen already in view — no extra screen and no extra button, because PIN code auto-fills city and state. |
| **Cash on delivery** | 1 "Buy now" → 2 tap the COD radio → 3 "Place order" = **3 taps**, no typing beyond the address. |

Nothing in this flow may add a step. Any future addition — coupons, gift wrap,
loyalty points — goes inside the collapsed order summary or is cut.

### 7.5 Order confirmation

```
Full-bleed --color-success-soft panel, 180px tall, no illustration file —
a 56px check drawn as inline SVG stroke 3px in --color-success, centred
  h1 Martel 22px, --color-text-primary:  "Order placed"
  body 16px:  "We are checking your payment. You will get an SMS within
               30 minutes."
───────────────────────────────────────────────  gap 24px
Order card, white, radius 16px, 16px padding
  Order number     ORD-10482      mono 15px  + [ Copy ] Ghost 44px
  Placed on        6 Dec 2026, 9:12 pm
  Paid by          UPI · UTR 431277095412   mono
  Status           [ Checking payment ]  gold Badge
  Delivering to    Sunita Patil, 411001
                   Flat 4, Shree Apts, Kothrud, Pune
───────────────────────────────────────────────  gap 16px
Items list, read-only, 88 × 110px thumb + name + price per line
───────────────────────────────────────────────  gap 16px
Bill block, same shape as cart
───────────────────────────────────────────────  gap 24px
"What happens next", 3 numbered rows, 56px each, numerals in
--color-accent-soft circles 28px:
  1. We check your payment (within 30 minutes)
  2. The seller packs your saree (1–2 days)
  3. Delivery in 4–6 days — we will SMS the tracking number
───────────────────────────────────────────────  gap 24px
Help block, --color-surface-sunken, 16px padding
  "Something wrong with this order?"
  [ WhatsApp us ]  Secondary lg, full width — opens wa.me with the order
                   number pre-filled in the message
  "Or call 1800 000 000, 9 am to 7 pm"  body 16px, tel: link, 48px
───────────────────────────────────────────────  96px bottom padding
Sticky bar:  [ See my orders ]  Primary lg, full width
```

No confetti, no animated tick that bounces, no sound. The one piece of motion is a
220ms draw of the check stroke (Motion 8.12).

### 7.6 My Orders

```
Header 56px: [← Back]  "My orders"
───────────────────────────────────────────────
Filter chips, 36px, horizontally scrollable, 16px gutters
  [ All ] [ Checking payment ] [ Packing ] [ On the way ] [ Delivered ]
───────────────────────────────────────────────
Order card — one per order, white, radius 16px, --shadow-card, 16px padding,
16px gap between cards. The whole card is one tap target to the detail page.
  Row 1  ORD-10482  mono 15px muted        [ On the way ] Badge
  Row 2  [88×110 thumb] [thumb] [+1]   — up to 2 thumbs then a count chip
  Row 3  "2 sarees · ₹4,900"   body 16px/500
  Row 4  "Arriving Mon, 15 Dec"  body 16px --color-success-ink
         (or "Delivered on 2 Dec", or "Payment not received yet" in
          --color-danger-ink)
  Row 5  Action zone, 48px buttons, only when relevant:
         [ Track order ] Secondary  ·  [ Return this ] Ghost (7 days only)
         [ Pay again ] Primary — shown only when payment failed
```

**Status vocabulary — exactly these six words on every surface**, customer, seller
and admin alike. No other order state may be displayed.

| Status | Badge | Customer-facing sentence |
|---|---|---|
| `payment_submitted` | Gold | "Checking payment" |
| `confirmed` | Success | "Order confirmed" |
| `packed` | Neutral | "Packing your saree" |
| `shipped` | Neutral | "On the way" |
| `delivered` | Success | "Delivered" |
| `cancelled` | Danger | "Cancelled" |

Order detail = the Order confirmation screen (7.5) plus a vertical timeline of
these states: 32px dots connected by a 2px line, completed dots filled
`--color-success`, the current dot filled `--color-accent` with a 4px
`--color-accent-soft` ring, future dots `--color-border-strong` outline only. Each
row carries a date in `caption` 14px.

---

## 8. Motion spec

**Rules that bind every entry below.**

- Nothing exceeds **400ms**. Most things are 160–260ms.
- Only `transform` and `opacity` are animated. Never `width`, `height`, `top`,
  `left`, `margin`, `box-shadow`, `filter` or `background-position`.
- `will-change` is set in the frame before an animation starts and removed on
  completion. It is never left in a stylesheet.
- Framer Motion is imported as `LazyMotion` + `domAnimation` with `<m.*>`
  components, not `<motion.*>`. That is ~18 KB gzip instead of ~34 KB.
- Any list animation is capped at the **first 6 items**; item 7 onward appears
  with no transition.
- A global motion kill-switch is on when any of these is true:
  `prefers-reduced-motion: reduce`, `navigator.connection.saveData === true`,
  `navigator.deviceMemory <= 2`, or `navigator.connection.effectiveType` is
  `'slow-2g' | '2g'`. It is exposed as `useMotionAllowed()` and wired into
  Framer Motion's `MotionConfig reducedMotion="always"`. Under the kill-switch
  every entry below uses its stated fallback.

**Easing tokens.**

```
--ease-out-soft:    cubic-bezier(0.22, 1, 0.36, 1)    /* arriving: 90% of motion */
--ease-in-soft:     cubic-bezier(0.4, 0, 1, 1)        /* leaving */
--ease-in-out-soft: cubic-bezier(0.4, 0, 0.2, 1)      /* moving within the screen */
--ease-snap:        cubic-bezier(0.34, 1.20, 0.64, 1) /* 20% overshoot, count bump only */
```

| # | Name | Duration | Easing | What it communicates | Reduced-motion fallback |
|---|---|---|---|---|---|
| 8.1 | `page-enter` | 180ms | `--ease-out-soft` | A new screen has arrived. `opacity 0→1` plus `translateY(8px→0)`. Route-level only. | Opacity 0→1 in 80ms. No translate. |
| 8.2 | `page-exit` | 120ms | `--ease-in-soft` | The old screen is leaving. `opacity 1→0`. No movement. | Instant removal, no transition. |
| 8.3 | **`card-to-product`** (shared element) | **320ms** | `--ease-out-soft` | *This card is the page.* The tapped card's image keeps its identity and grows into the detail-page carousel's first slide, so she never loses her place in a grid of 128 sarees. | **No morph.** The product page renders immediately with `page-enter` only. |
| 8.4 | `sheet-up` | 260ms | `--ease-out-soft` | Something came up from the bottom edge and will go back there. `translateY(100%→0)`; the scrim fades `0→1` over 200ms linear. | Sheet appears at final position; scrim fades 100ms. |
| 8.5 | `sheet-down` | 200ms | `--ease-in-soft` | Dismissed. Reverse of 8.4. | Instant. |
| 8.6 | `toast-in` / `toast-out` | 200ms / 160ms | `--ease-out-soft` / `--ease-in-soft` | A message arrived at the edge of the screen. In: `translateY(16px→0)` + `opacity 0→1`. Out: `opacity 1→0` only. | Opacity only, 100ms in, 100ms out. |
| 8.7 | `modal-in` | 200ms | `--ease-out-soft` | Focus has narrowed to one decision. `opacity 0→1` + `scale(0.96→1)`. Scrim fades 200ms. | Opacity only, 100ms, no scale. |
| 8.8 | `press` | 90ms | `--ease-out-soft` | Your tap registered. `scale(1→0.98)` on buttons and cards, `0.96` on stepper keys. Released over 120ms. | Keep it. A press response is feedback, not decoration, and 90ms is below the threshold at which motion sensitivity is triggered. |
| 8.9 | `cart-count-bump` | 240ms | `--ease-snap` | The thing you added landed in the bag. The header cart badge scales `1 → 1.25 → 1`. | Badge number changes with a 100ms opacity cross-fade, no scale. |
| 8.10 | `image-zoom-in` | 220ms | `--ease-out-soft` | You are moving closer to the cloth. `scale` to 2.5× about the tap origin (`transform-origin` set to the tap point). | Zoom applies instantly at the tapped point. The zoom itself is never removed — it is the core function of the page. |
| 8.11 | `image-zoom-out` | 180ms | `--ease-in-soft` | Stepping back. | Instant. |
| 8.12 | `check-draw` | 220ms | `--ease-out-soft` | Your order went through. `stroke-dashoffset` on a 56px SVG check, drawn once, never looped. (Exception to the transform-only rule: one path, one time, on a screen with nothing else moving.) | The check renders fully drawn, no animation. |
| 8.13 | `grid-stagger` | 180ms each, 40ms apart, first 6 cards only | `--ease-out-soft` | These results are new, and they arrived in reading order. `opacity 0→1` + `translateY(12px→0)`. Fires once per fetch, never on scroll. | All cards appear together with a 100ms opacity fade. |
| 8.14 | `accordion` | 200ms | `--ease-in-out-soft` | This section belongs to that heading. Implemented with Framer Motion `height: auto` on a single wrapper — the one permitted layout animation, because there is at most one open accordion on screen. Chevron rotates 0→180° in the same 200ms. | Content appears or disappears instantly; the chevron still rotates (instant). |
| 8.15 | `chip-select` | 120ms | `--ease-out-soft` | This filter is now on. Background and border colour cross-fade; the check glyph fades in over 120ms. | Instant colour change; the check glyph still appears. |
| 8.16 | `carousel-slide` | native | browser's fling physics | You moved along a row of photographs. CSS scroll-snap only — no JS-driven easing, so the gesture tracks the finger exactly. | `scroll-behavior: auto` is used for programmatic jumps from the thumbnail strip; the browser already honours reduced motion here. |
| 8.17 | `skeleton-shimmer` | 1400ms, linear, infinite | linear | Content is on its way. `translateX(-100% → 100%)` on a gradient pseudo-element. | Shimmer removed; the block is a flat `#F3EDE5`. |
| 8.18 | `payment-pulse` | 1200ms, infinite | `--ease-in-out-soft` | We are still checking, nothing is stuck. `opacity 0.5 ↔ 1` on a 10px dot beside "Checking payment". | Dot sits at opacity 1, static. |
| 8.19 | `field-error` | 140ms | `--ease-out-soft` | This field needs fixing. Border colour cross-fades to `--color-danger`, and the error line fades in with `translateY(-4px→0)`. **No shake.** | Instant border change; error text appears with no transition. |
| 8.20 | `stock-urgency` | — | — | Not an animation. "Only 1 left" is static red text. Nothing blinks, pulses or counts down to manufacture pressure. | n/a |

### 8.3 in detail — the shared-element transition

This is the one piece of expressive motion in the product, and it earns its place:
it answers "where did my saree go?" on a grid that may be 128 items long.

```tsx
// ProductCard.tsx
<m.img
  layoutId={`saree-${id}`}
  src={card320}
  srcSet={...}
  className="h-full w-full object-cover"
/>

// ProductPage.tsx — slide 1 of the carousel
<m.img
  layoutId={`saree-${id}`}
  src={hero720}
  srcSet={...}
  className="h-full w-full object-cover"
  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
/>
```

Hard requirements:

1. Both elements use `object-fit: cover` at the **same aspect ratio (4:5)**, so the
   morph is a pure scale and translate with no crop jump mid-flight.
2. The detail page's slide 1 renders with the **card's already-cached 320w source**
   first and swaps to the 720w source only after `onAnimationComplete`. Morphing
   into an undecoded image produces a grey flash on a slow phone.
3. Everything else on the product page — text, price, trust strip, buy bar — enters
   with `page-enter` (8.1) **at the same time**, not staggered after the morph. The
   buy bar must be on screen within 180ms whatever the image is doing.
4. `<AnimatePresence mode="popLayout">` wraps the route outlet.
5. The morph is skipped entirely — and the page simply renders — when
   `useMotionAllowed()` is false, when the card's image has not finished decoding,
   or when the navigation came from anywhere other than a product card (deep link,
   back button, search result).
6. Back navigation reverses the same `layoutId` only if the grid is still mounted
   in the route cache. If it was dropped, the back transition is a plain 120ms
   fade. Never re-mount a 128-card grid to animate out of it.

---

## 9. Trust and reassurance

The hard problem: a woman who has never typed a card number online is being asked
to send ₹4,900 by UPI to a shop she found yesterday. Trust is built from specific,
checkable facts shown at the moment of doubt — not from a padlock icon.

### 9.1 The trust strip

A single reusable component, three items in a row (stacked on screens under
360px), 72px tall, `--color-surface-sunken`, 24px vertical padding. Each item is a
24px line icon in `--color-border-strong` above two lines: a `label` 15px / 500
headline and a `caption` 14px `--color-text-muted` line.

| Icon | Headline | Sub-line |
|---|---|---|
| Return arrow | **7-day return** | "If it's unused and unwashed" |
| Shield | **Money back** | "Full refund in 3 working days" |
| Phone | **Call a person** | "1800 000 000, 9 am – 7 pm" |

It appears on: Home (below the first section), the product page (above the spec
table), Cart, Checkout, and the UPI payment screen. Same component, same words,
every time — repetition is what makes a promise believable.

### 9.2 At the moment of payment

These are specific to the UPI screen and are the difference between a completed
order and an abandoned one.

1. **Name the receiver, large.** Above the QR, in `body-lg` 18px:
   "Paying to: **LAKSHMI SILKS**". The name on the screen must be character-for-
   character the name her UPI app will show when she scans. If they differ, she
   stops. Verify this string against the merchant VPA at onboarding.
2. **The exact amount, three times.** In the header, beside the QR, and on the
   button ("I have paid ₹4,900"). Never an amount that requires her to type it
   herself into the UPI app — the deep link and the QR both carry
   `am=4900.00&cu=INR` so the field is locked.
3. **A visible reference.** "Reference: ORD-10482" in mono beside the QR. It gives
   her something to quote on a phone call, which is what she will do if anything
   goes wrong.
4. **"Nothing is charged until you confirm."** `caption` 14px under the app
   buttons. Many first-time users believe that opening the page has already taken
   money.
5. **The 15-minute timer, framed as protection, not pressure.** "Please pay within
   14:32 — we are holding this saree for you." On expiry: "Time is up. Nothing was
   charged. You can start again." with a Primary "Start again" button.
6. **"Where do I find this number?"** — the UTR help sheet with real annotated
   screenshots of Google Pay, PhonePe and Paytm. This single sheet removes the
   largest drop-off point in the entire funnel.
7. **An escape hatch, always.** A Ghost link at the bottom of the payment screen,
   48px: "I'm stuck — WhatsApp us" opening `wa.me` with the order number
   pre-filled. Never let a stuck payment be a dead end.
8. **No dark patterns.** No countdown on the product page, no "9 people are
   viewing", no pre-ticked insurance, no fake strike-through MRP. The MRP shown
   struck through must be the seller's declared MRP and the admin panel must be
   able to prove it.

### 9.3 After payment

9. **Immediate, honest status.** "We are checking your payment. You will get an SMS
   within 30 minutes." Not "Payment successful" — we have not verified anything
   yet, and a reversal after a false "successful" destroys trust permanently.
10. **An SMS within 30 minutes, always**, including when verification fails:
    "Sari: we could not find your payment for ORD-10482. Nothing was taken from
    your account. Call 1800 000 000." Silence is what makes people call their bank.
11. **A failure state that is not her fault.** When a UTR does not match, the My
    Orders card shows "Payment not received yet" plus a Primary "Pay again" button
    and a Ghost "Talk to us". The copy never implies she did something wrong.

### 9.4 On the product and seller level

12. **Verified seller badge**, gold variant, with a plain meaning printed on the
    seller card: "We have checked this shop's GST number and address." A badge
    nobody can define is worth nothing.
13. **Seller facts, not stars alone.** "Selling here since 2023 · 214 sarees sold ·
    Salem, Tamil Nadu". Concrete numbers beat a 4.6 average.
14. **Reviews with photographs first.** Reviews that include a buyer photo sort
    above those that do not, and the photo is shown at 88 × 110px. One photograph
    from a real buyer outweighs twenty lines of text for this audience.
15. **A real address and a real phone number in the footer**, both tappable, on
    every page. A website with no phone number is not a shop.
16. **Plain-language policy pages.** "How to order", "Returns", "Contact us" —
    each under 300 words, 16px body, no legal boilerplate above the fold, no PDF.

---

## 10. Seller and admin panel conventions

Different users, different job. A seller is at a desk, uses this daily, and wants
density and speed. Nothing here is emotional, nothing animates, nothing is
full-bleed. Same tokens, opposite application.

### 10.1 What changes from the store

| | Customer store | Seller / admin |
|---|---|---|
| Display font | Martel for headings | **None.** Mukta everywhere. Martel is not loaded on `/seller` or `/admin`. |
| Base body size | 16px | 15px; **13px permitted in table cells only** |
| Control height | 48–56px | **36px** default, 32px in table rows |
| Page gutter | 16 / 24px | 20px, with a 240px fixed left nav |
| Max width | 1200px | **None** — tables use the full window |
| Radius | up to 24px | `--radius-sm` (6px) maximum; tables and inputs are 6px, cards 6px |
| Shadow | 4 levels | `--shadow-card` only, and only on the table container |
| Motion | §8 | Only 8.6 (toast), 8.7 (modal) and 8.19 (field error). Everything else is off, permanently, not just under reduced motion. |
| Accent use | sparing | Primary buttons and the active nav item only |
| Gold | 4 permitted uses | **Not used at all** |
| Images | hero | 40 × 50px thumbnails in table rows, nothing larger inline |

Both panels are lazily loaded routes (`React.lazy`) so a customer never downloads
a byte of them. Framer Motion is imported in the panels only for `AnimatePresence`
around modals.

### 10.2 Layout

```
┌────────────┬──────────────────────────────────────────────────┐
│ Left nav   │ Topbar 56px: page title h3 · right: shop name,   │
│ 240px      │ environment chip, "Log out"                      │
│ fixed      ├──────────────────────────────────────────────────┤
│ --surface- │ Page header 64px: h3 title + count · right: one  │
│ sunken     │ Primary button, sm                               │
│ 1px right  ├──────────────────────────────────────────────────┤
│ border     │ Filter row 52px: search input 280px, 2–3 native  │
│            │ selects 180px, [Apply] Secondary sm, [Reset]     │
│ nav items  │ Ghost sm. Filters live in the URL query string.  │
│ 40px tall, ├──────────────────────────────────────────────────┤
│ 15px label │ Table container, white, radius 6px, shadow-card  │
│ active =   │                                                  │
│ accent-    │                                                  │
│ soft bg +  │                                                  │
│ 3px accent ├──────────────────────────────────────────────────┤
│ left bar   │ Pagination 56px: "1–50 of 418" + [Prev] [Next]   │
└────────────┴──────────────────────────────────────────────────┘
```

Below 1024px the left nav collapses to a 56px icon rail **with the labels still
visible beneath each icon** at 12px. Sellers do use phones.

### 10.3 Table rules

- Row height **44px**; 36px in a `compact` mode toggled per table and remembered in
  `localStorage`.
- Header row: `--color-surface-sunken`, `label` 15px / 500, sticky at
  `top: 56px`, 1px bottom border `--color-border`.
- Cell padding `0 12px`. Rows separated by `--border-hairline`. **No zebra
  striping** — it fights with status colours.
- Row hover `#F3EDE5`. Row focus-visible: 2px `--color-focus` inset ring.
- **Column alignment:** text left, numbers and currency right with `tabular-nums`,
  dates left in `mono`, status badges left, actions right.
- First column is the identifier (order number or SKU) in `mono` 13px and is the
  link. The whole row is not clickable — a row with inline buttons plus a whole-row
  click is a misclick generator.
- Actions column is fixed at 120px, `sm` Ghost buttons with text labels ("Edit",
  "Ship", "View"), never icon-only.
- Destructive actions are never in the row. They live inside the detail view behind
  a confirm modal whose Danger button names the thing: "Delete 'Red Kanjivaram'".
- Empty table: the EmptyState component at `padding: 48px 0`, no illustration in
  the panels — just heading, body and action.
- Loading: 10 skeleton rows, no shimmer (5.10).
- **Bulk actions:** a checkbox column 40px wide; selecting any row replaces the
  page header with a 64px `--color-accent-soft` bar reading "3 orders selected"
  with the bulk buttons and a "Clear" Ghost link.
- Sort: click a header to sort, with a 14px caret and `aria-sort` on the `<th>`.
  Sortable headers are `<button>` elements inside the `<th>`.
- Never horizontally scroll a table on desktop. If columns do not fit, move the
  least important into an expandable second line.

### 10.4 Form rules

- Single column, `max-width: 560px`. A two-column form is forbidden — it doubles
  the error rate and the panels are not space-constrained vertically.
- Label above field, always. Field height 36px, font 15px (**but any field a seller
  fills on a phone is 48px and 16px**, which in practice means the whole
  product-upload form).
- Fields are grouped under 15px/700 section headings with a 1px top rule and 24px
  spacing between groups.
- Helper text under the label, not under the field, so it is read before typing.
- Required fields carry the word "Required" in `caption` after the label. No
  asterisks.
- A form footer is sticky at the bottom of the content area, 64px, white, top
  hairline: `[ Cancel ]` Ghost left, `[ Save changes ]` Primary `sm` right.
- Unsaved-changes guard: navigating away opens a modal — "You have unsaved
  changes" / `[ Keep editing ]` Secondary / `[ Discard ]` Danger.
- Validation on blur; on submit, focus moves to the first invalid field and a
  summary `role="alert"` box lists every error as a link to its field.
- **Autosave is not used** in the panels. A seller must know what state their price
  is in.

### 10.5 The product upload form — the one screen that must be delightful

This is where supply comes from, and sellers are often on phones.

- **Six image slots as six labelled drop zones**, in the §6.1 order, each a 4:5 box
  showing the slot name ("3. Pallu") and a one-line rule ("Fill the frame with the
  pallu"). A slot cannot be skipped; publishing is blocked with the message "Add
  photo 4 (Border) to publish."
- Client-side resize before upload: longest edge 1600px, JPEG quality 0.82, using
  `createImageBitmap` + `OffscreenCanvas`. A 6 MB phone photo becomes ~280 KB,
  which is the difference between a seller finishing and giving up on 4G.
- Per-slot progress is a determinate bar (`<progress>`), not a spinner, with the
  size in MB and a "Cancel" link.
- **The colour swatch picker:** after slot 5 uploads, the seller is shown that
  image and asked to "Tap the spot that shows the real colour". The tapped pixel
  becomes the stored swatch hex. One tap, no colour wheel.
- The colour note field is required with a 20-character minimum and a live
  character counter.
- A "Preview as a buyer" Secondary button renders the actual customer product page
  in a modal before publishing.

### 10.6 Admin-only additions

- An environment chip in the topbar: `PRODUCTION` in `--color-danger-soft` /
  `--color-danger-ink`, `STAGING` in `--color-surface-sunken`. Always visible.
- Payment verification queue is the default landing screen: a table of
  `payment_submitted` orders with columns UTR (mono) · Amount · Claimed at ·
  Bank statement match (Success / Danger badge) · Actions
  `[ Confirm ]` Primary sm / `[ Reject ]` Ghost sm.
- Confirming or rejecting a payment always requires a modal with the order number
  typed out in the body, because this action moves money.
- Every destructive or financial admin action writes an audit line shown in a
  "History" tab on the record: who, what, when, old value → new value.

---

## 11. Implementation notes

### 11.1 The Tailwind v4 theme block

Paste into `web/src/styles/app.css` as the whole file. Vite needs
`@tailwindcss/vite` in `vite.config.ts`; no `tailwind.config.js` is required.

```css
@import "tailwindcss";

@theme {
  /* ── Colour ─────────────────────────────────────────────── */
  --color-surface:          #FBF8F4;
  --color-surface-raised:   #FFFFFF;
  --color-surface-sunken:   #F3EDE5;
  --color-border:           #E4DCD1;
  --color-border-strong:    #9A8A74;
  --color-overlay:          rgb(31 26 22 / 0.56);

  --color-text-primary:     #1F1A16;
  --color-text-muted:       #6B6158;
  --color-text-on-accent:   #FFFFFF;

  --color-accent:           #8E1B2E;
  --color-accent-hover:     #73101F;
  --color-accent-soft:      #F7E9EB;

  --color-success:          #1A7A4B;
  --color-success-soft:     #E6F2EB;
  --color-success-ink:      #135937;

  --color-danger:           #B3261E;
  --color-danger-soft:      #FBEAE8;
  --color-danger-ink:       #8C1D18;

  --color-gold:             #B08A3E;   /* non-text only */
  --color-gold-soft:        #F6EFDF;
  --color-gold-ink:         #6E5416;

  --color-focus:            #0B5FD0;

  /* ── Type families ──────────────────────────────────────── */
  --font-display: "Martel", ui-serif, Georgia, "Noto Serif Devanagari", serif;
  --font-text:    "Mukta", ui-sans-serif, system-ui, "Noto Sans Devanagari", sans-serif;
  --font-mono:    ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  /* ── Type scale: mobile base ────────────────────────────── */
  --text-display: 1.75rem;
  --text-display--line-height: 1.15;
  --text-display--font-weight: 700;
  --text-display--letter-spacing: -0.01em;

  --text-h1: 1.375rem;
  --text-h1--line-height: 1.25;
  --text-h1--font-weight: 700;
  --text-h1--letter-spacing: -0.005em;

  --text-h2: 1.125rem;
  --text-h2--line-height: 1.3;
  --text-h2--font-weight: 700;

  --text-h3: 1rem;
  --text-h3--line-height: 1.35;
  --text-h3--font-weight: 700;

  --text-price-lg: 1.5rem;
  --text-price-lg--line-height: 1.2;
  --text-price-lg--font-weight: 700;

  --text-price: 1.125rem;
  --text-price--line-height: 1.2;
  --text-price--font-weight: 700;

  --text-body-lg: 1.125rem;
  --text-body-lg--line-height: 1.6;

  --text-body: 1rem;
  --text-body--line-height: 1.55;

  --text-label: 0.9375rem;
  --text-label--line-height: 1.3;
  --text-label--font-weight: 500;
  --text-label--letter-spacing: 0.005em;

  --text-caption: 0.875rem;
  --text-caption--line-height: 1.45;
  --text-caption--letter-spacing: 0.005em;

  --text-mono: 0.9375rem;
  --text-mono--line-height: 1.4;
  --text-mono--letter-spacing: 0.02em;

  --text-dense: 0.8125rem;        /* seller/admin table cells only */
  --text-dense--line-height: 1.35;

  /* ── Type scale: desktop variants (use as md:text-*-lg) ─── */
  --text-display-lg: 2.5rem;
  --text-display-lg--line-height: 1.15;
  --text-display-lg--font-weight: 700;
  --text-display-lg--letter-spacing: -0.01em;

  --text-h1-lg: 1.75rem;
  --text-h1-lg--line-height: 1.25;
  --text-h1-lg--font-weight: 700;

  --text-h2-lg: 1.375rem;
  --text-h2-lg--line-height: 1.3;
  --text-h2-lg--font-weight: 700;

  --text-h3-lg: 1.125rem;
  --text-h3-lg--line-height: 1.35;
  --text-h3-lg--font-weight: 700;

  --text-price-xl: 1.75rem;
  --text-price-xl--line-height: 1.2;
  --text-price-xl--font-weight: 700;

  /* ── Radius ─────────────────────────────────────────────── */
  --radius-xs:   0.25rem;   /*  4px */
  --radius-sm:   0.375rem;  /*  6px */
  --radius-md:   0.625rem;  /* 10px */
  --radius-lg:   1rem;      /* 16px */
  --radius-xl:   1.5rem;    /* 24px */

  /* ── Shadow ─────────────────────────────────────────────── */
  --shadow-card:  0 1px 2px rgb(31 26 22 / 0.05), 0 1px 1px rgb(31 26 22 / 0.04);
  --shadow-raise: 0 2px 6px rgb(31 26 22 / 0.07), 0 1px 2px rgb(31 26 22 / 0.05);
  --shadow-bar:   0 -2px 10px rgb(31 26 22 / 0.08);
  --shadow-sheet: 0 -8px 28px rgb(31 26 22 / 0.14);

  /* ── Easing ─────────────────────────────────────────────── */
  --ease-out-soft:    cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-soft:     cubic-bezier(0.4, 0, 1, 1);
  --ease-in-out-soft: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-snap:        cubic-bezier(0.34, 1.2, 0.64, 1);

  /* ── Durations (used via arbitrary values: duration-(--dur-press)) ── */
  --dur-press:   90ms;
  --dur-chip:   120ms;
  --dur-exit:   160ms;
  --dur-enter:  180ms;
  --dur-modal:  200ms;
  --dur-zoom:   220ms;
  --dur-bump:   240ms;
  --dur-sheet:  260ms;
  --dur-morph:  320ms;

  /* ── Containers ─────────────────────────────────────────── */
  --container-page:    75rem;    /* 1200px */
  --container-product: 70rem;    /* 1120px */
  --container-form:    35rem;    /*  560px */
  --container-prose:   60ch;

  /* ── Animation ──────────────────────────────────────────── */
  --animate-shimmer: shimmer 1400ms linear infinite;
  --animate-pulse-dot: pulse-dot 1200ms cubic-bezier(0.4, 0, 0.2, 1) infinite;

  @keyframes shimmer {
    from { transform: translateX(-100%); }
    to   { transform: translateX(100%); }
  }
  @keyframes pulse-dot {
    0%, 100% { opacity: 1; }
    50%      { opacity: 0.5; }
  }
}

/* ── Base ─────────────────────────────────────────────────── */
@layer base {
  html {
    -webkit-text-size-adjust: 100%;
    scroll-behavior: smooth;
  }

  body {
    background-color: var(--color-surface);
    color: var(--color-text-primary);
    font-family: var(--font-text);
    font-size: var(--text-body);
    line-height: var(--text-body--line-height);
    -webkit-font-smoothing: antialiased;
  }

  h1, h2 { font-family: var(--font-display); }

  /* Never remove the focus ring. */
  :focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
    border-radius: var(--radius-xs);
  }

  /* Prices, quantities, UTRs, tables. */
  .nums, td[data-num], input[inputmode="numeric"] {
    font-variant-numeric: tabular-nums;
  }

  /* Product photographs are never filtered, tinted or faded. */
  img[data-product] {
    filter: none !important;
    mix-blend-mode: normal !important;
  }

  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
}

/* ── Utilities ────────────────────────────────────────────── */
@utility safe-bottom {
  padding-bottom: calc(var(--spacing) * 3 + env(safe-area-inset-bottom));
}

@utility tap-48 {
  min-block-size: 48px;
  min-inline-size: 48px;
}
```

### 11.2 Component-to-token mapping (quick reference)

| Component | Key classes |
|---|---|
| Button primary `lg` | `h-14 px-6 rounded-md bg-accent text-text-on-accent text-label hover:bg-accent-hover active:scale-[0.98] transition-transform duration-(--dur-press) ease-out-soft` |
| Button secondary | `h-12 px-5 rounded-md bg-surface-raised text-text-primary border-[1.5px] border-border-strong` |
| Input | `h-13 px-3.5 rounded-md bg-surface-raised border-[1.5px] border-border-strong text-body focus:border-accent` |
| ProductCard | `rounded-lg bg-surface-raised shadow-card hover:shadow-raise hover:-translate-y-0.5 transition-transform duration-(--dur-enter) ease-out-soft` |
| Image well | `aspect-[4/5] bg-surface-sunken rounded-t-lg overflow-hidden` |
| Badge success | `h-6 px-2 rounded-sm bg-success-soft text-success-ink text-caption` |
| BottomBar | `fixed inset-x-0 bottom-0 z-40 bg-surface-raised shadow-bar border-t border-border safe-bottom` |
| Skeleton | `bg-surface-sunken relative overflow-hidden before:absolute before:inset-0 before:animate-shimmer` |
| Sheet | `rounded-t-xl bg-surface-raised shadow-sheet` |

### 11.3 Non-negotiable build rules

1. **Reserve every image box.** Every `<img>` carries `width` and `height`
   attributes or sits in a parent with `aspect-ratio`. Target CLS 0.
2. **One eager image per route.** Product page slide 1 and the first 4 grid cards
   get `fetchpriority="high"` / eager; everything else is `loading="lazy"`.
3. **Images are served AVIF → WebP → JPEG** via `<picture>`, at widths
   240/320/480/720/1080/1440, from a CDN with `?w=&fm=&q=78`.
4. **Routes are code-split**: `/`, `/browse`, `/product/:id`, `/cart`, `/checkout`,
   `/orders`, `/seller/*`, `/admin/*`. The seller and admin bundles are never in
   the customer entry chunk.
5. **No icon-font and no icon library.** Icons are inline SVG at 20px or 24px,
   1.5px stroke, `currentColor`, drawn into the component file. The whole product
   needs about 22 icons.
6. **No UI framework, no component library, no CSS-in-JS.** Tailwind utilities plus
   the components in §5. Framer Motion is the only runtime style dependency.
7. **The customer store must work with JavaScript hydration delayed.** Prices,
   images, specs and the buy button are server-rendered or pre-rendered HTML; only
   the carousel zoom, sheets, and cart mutations require JS.
8. **Test on a real low-end Android**, not a throttled desktop, before any release
   that touches the product page or checkout.
9. **Every string is in `src/i18n/en.json` from day one**, keyed, with no string
   literals in JSX. Hindi is a translation file, not a rewrite.
10. **Accessibility gate in CI:** `axe-core` against Home, Browse, Product, Cart,
    Checkout and the UPI screen. Zero serious or critical violations merges.
