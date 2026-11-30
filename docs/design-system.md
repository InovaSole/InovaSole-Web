# InovaSole — Design System & Implementation Spec

> Source of truth: Figma file currently open in Figma desktop (Figma Bridge, page `Page 1`).
> Everything below was **measured** from the file on 2026-11-30 unless explicitly marked.
>
> **Confidence markers used in this document**
> - `[M]` measured directly from Figma node geometry / text styles (trust it).
> - `[D]` derived (computed from measurements, e.g. grid maths, line-height ratios). Safe, but not literally in the file.
> - `[?]` uncertain / not present in Figma / needs a decision. Never invented silently.
>
> Coordinate system: every `x/y` is **relative to the parent section frame**, CSS px, origin top-left.
> Figma canvas/parent offsets have been removed. Section frames are listed with their absolute size.

---

## 0. Master index of Figma frames

### Desktop — 1440 wide
| Section | Node id | Frame name | Size (w×h) |
|---|---|---|---|
| Home – Hero | `24:7461` | `01 · Hero` | 1440×900 |
| Home – Who we are | `24:7481` | `02 · Who we are` | 1440×700 |
| Home – Vision | `24:7501` | `03 · Vision` | 1440×700 |
| Home – Prototype | `24:7520` | `04 · Prototype` | 1440×800 |
| Home – Press | `35:89` | `05 · Press` | 1440×560 |
| Home – Footer | `24:7547` | `06 · Footer` | 1440×360 |
| **Home total (as designed)** | — | — | **1440×4020** |
| About | `12:7067` | `D · 02 About` | 1440×2149 |
| Prototype | `12:7156` | `D · 03 Prototype` | 1440×2940 |
| Team | `12:7236` | `D · 04 Team` | 1440×1940 |
| Contact | `12:7301` | `D · 05 Contact` | 1440×1560 |

Desktop Home is **not** one frame: it is six separate stacked frames. Desktop About/Prototype/Team/Contact are single full-page frames, each with its own `nav` frame (`20:7420`, `20:7426`, `20:7432`, `20:7438`, all 1440×120 at 0,0).

### Mobile — 390 wide
| Page | Node id | Frame name | Size (w×h) |
|---|---|---|---|
| Home | `12:6743` | `M · 01 Home` | 390×2960 |
| About | `12:6834` | `M · 02 About` | 390×1586 |
| Prototype | `12:6906` | `M · 03 Prototype` | 390×1760 |
| Team | `12:6964` | `M · 04 Team` | 390×1472 |
| Contact | `12:7018` | `M · 05 Contact` | 390×1231 |

---

## 1. Design tokens

### 1.1 Colour `[M]`

| Token | Hex | Where it is used |
|---|---|---|
| `--bg-dark` | `#1E2128` | Default page/section background (hero, vision, who-we-are desktop, all desktop pages). |
| `--bg-darker` | `#171A20` | Footer band (all pages, desktop + mobile). |
| `--bg-light` | `#F4F5F7` | Alternating light sections on mobile (`who`, `proto`), desktop `how` band and `quote band`, stat cards, form card. |
| `--ink` | `#16181D` | Text on light surfaces (headlines, card content, form). |
| `--ink-muted` | `#7A7F88` | Chapter labels on light surfaces, secondary labels on light. |
| `--text-primary` | `#F4F5F7` | Headlines and body on dark surfaces, nav links, footer text. |
| `--text-secondary` | `#9BA1AC` | Body copy on dark, captions, labels, muted metadata. |
| `--text-tertiary` | `#D9D9D9` | Small helper text on dark (`Find more`, rules at low alpha). |
| `--text-dim` | `#B9BFC9` / `#B9C0CB` | Photo captions / timeline body on dark. |
| `--accent` | `#FF5F1F` | Marker highlights, eyebrows, chapter numbers, active nav item, CTA pills, links (email), dots, rules, arrows. |
| `--white` | `#FFFFFF` | Hero body copy, text inside orange pills, arrow glyphs. |
| `--rule` | `#D9D9D9` | Hairlines. Always used with low opacity (see 1.4). |
| `--rule-dark` | `#16181D` | Hairlines on light surfaces (with opacity). |

**Measured composites that must be preserved**
- Hero/section dot pattern on `#1E2128` renders as **rgb(82,85,90)** at the dot core `[M]` — see 1.5.
- Hairlines on dark are `#D9D9D9` at: **16 %** (who/team/contact/divider rows), **20 %** (vision divider), **25 %** (prototype spec rule, contact rules), **18 %** (mobile vision list rules), **14 %** (contact social rules), **35 %** (mobile hero scroll hairline).
- Hairlines on light are `#16181D` at **12 %** (mobile prototype list) / **22 %** (contact form field lines).
- Muted ink on light: `#16181D` at **55 %** (roles, attributions), **60–70 %** (stat detail, quote body), **40–45 %** (placeholders/helper).

> **Recommendation `[D]`:** collapse all of these to two tokens — `--rule-on-dark: rgb(217 217 217 / .16)` and `--rule-on-light: rgb(22 24 29 / .14)` — and use stronger values only where a rule is a deliberate design element (vision 20 %, prototype spec 25 %).

### 1.2 Typography `[M]`

**Family:** `InovaSole font` — a **variable font**, weight axis **300–500**, default 500.
Installed locally at `~/Library/Fonts/InovaSolefont-Variable.ttf` (family `InovaSole font`, PostScript `InovaSolefont-Variable`, static instances `..._Light`).
It is **not** in the repo and **not** a Google font. `[M]`

**Weight usage:** 372 of 378 text nodes are `Medium` (wght 500). Only 6 nodes use `Light` (wght 300): the numbered steps `01 / 02 / 03` of the “How it works” band (`12:7198/7201/7204` desktop, `12:6940/6944/6948` mobile).

**AUTO line-height resolves to 1.31 em** `[M+D]`: font metrics ascent .966 + descent .286 + leading .058 = 1.31 em. Verified against every `AUTO` text box in the file (96 px → 126 px, 32 px → 42 px, 16 px → 21 px). In CSS use `line-height: 1.31` wherever Figma says `AUTO`.

**Body of type scale (desktop measured, mobile measured):**

| Role | Desktop @1440 | Mobile @390 | Tracking | Weight | Colour |
|---|---|---|---|---|---|
| Hero H1 | 96 / lh 126 (1.3125) | 54 / lh 59 (1.093) | 0 | 500 | `#F4F5F7` |
| Page display (About/Proto/Contact) | 150–168 / lh 150–168 (1.0) | 56–66 / lh 64–68 | −6 … −7 px | 500 | `#F4F5F7` |
| Page display (Team) | 96 / lh 100 | 43 / lh 47 | −3.5 / −1.6 px | 500 | `#F4F5F7` |
| Section H2 (Home) | 42–46 / lh 48–52 | 28–30 / lh 32–34 | −1.2 / −1.4 px; mobile −0.6 | 500 | `#F4F5F7` (dark) / `#16181D` (light) |
| Section H2 (sub-pages) | 54 / lh 58 | 30 / lh 34 | −2 / −0.8 px | 500 | as above |
| Quote band headline | 56 / lh 62 | 26 / lh 30 | −2 / −0.8 px | 500 | `#16181D` |
| Hero body | 20 / lh 26 | 14 / lh 22 | 0 | 500 | `#FFFFFF` (desktop) / `#9BA1AC` (mobile) |
| Section body | 17 / lh 27 | 13 / lh 21 | 0 | 500 | `#9BA1AC` |
| Lead paragraph (sub-pages) | 21 / lh 32 | 13 / lh 21 | 0 | 500 | `#F4F5F7` |
| Card body / small | 12.5 / lh 19 · 11 / lh 16 · 10.5 / lh 15 | 10.5 / lh 15 · 10 / lh 15 | 0 | 500 | `#9BA1AC` / `#16181D@65%` |
| Nav links (desktop) | 32 / lh 42 | — (hamburger) | 0 | 500 | `#F4F5F7`, active `#FF5F1F` |
| Mobile logo | — | 16 / lh 21 | −0.2 px | 500 | `Inova` `#F4F5F7` + `Sole` `#FF5F1F` |
| Eyebrow (dark pages) | 11 / lh 14 | 9.5 / lh 12 | +3.2 px / +3 px | 500 | `#FF5F1F` |
| Chapter marker (sub-pages) | 12 / lh 16 | 10 / lh 13 | +2 px | 500 | number `#FF5F1F`, label `#9BA1AC` (dark) / `#7A7F88` (light) |
| Micro label / caption | 8.5–10 / lh 11–14 | 8.5 / lh 11 | +1.2 … +1.6 px | 500 | `#9BA1AC` |
| Stat value | 38 / lh 50 · 30 / lh 39 · 58 / lh 76 | 30 / lh 39 · 26 / lh 34 | −1 … −3 px | 500 | `#F4F5F7` |
| Stat label | 10 / lh 14 | 7.5 / lh 10 | 0 … +1 px | 500 | `#9BA1AC` |
| Button label | 24 (hero text) · 12 / ls .6 (send) | 13 / ls .4 · 9 / ls 1 | as noted | 500 | `#FFFFFF` / `#F4F5F7` |
| Footer title | 40 / lh 52 | 17 | −1.4 px | 500 | `#F4F5F7` |
| Footer legal | 12–13 / lh 16–17 | 11 / lh 14 | 0 | 500 | `#9BA1AC` (80 %) |

Notes:
- **All caps strings are typed literally** — `textCase` is `ORIGINAL` on all 378 text nodes. Implementation may use real `text-transform: uppercase`, but the literal strings are already uppercase, so keep the strings as-is.
- Figma’s reported `h` for `textAutoResize: NONE` text nodes is **unreliable** (many report `h:10`). Always use `font-size × line-height × number of lines`. Verified visually: the text does render at its natural height (see `assets/reference/hero-desktop-1440.png`, `who` section export).

### 1.3 Spacing, margins, containers, grid

| Token | Desktop @1440 | Mobile @390 |
|---|---|---|
| Page side margin | **72 px** `[M]` (footer uses 64 px — defect §9.10) | **24 px** `[M]` |
| Content width | **1296 px** (72 → 1368) `[M]` | **342 px** (24 → 366) `[M]` |
| Hero text inset (Home only) | **105 px** `[M]` | 24 px |
| 12-col grid `[D]` | 12 × 86 px + 11 × 24 px gutter = 1296 px. Column starts: 72, 182, 292, 402, 512, 622, 732, 842, 952, 1062, 1172, 1282. | 342 px single column; 2-up = 160 px cards, 30 px gutter (but see defect §9.10) |
| Section vertical rhythm | eyebrow y 58 → H2 y 92 (gap 20) → body y 236 (gap 48 after 2-line H2) → content block | chapter y 118 (sub-pages) / 42 px below section top (Home) |

**Measured vertical rhythm, desktop Home sections (all values `[M]`):**

| Section | Eyebrow y | H2 line1 y | H2 line2 y | Body y | Next block y |
|---|---|---|---|---|---|
| Who we are | 58 | 92 | 140 | 236 | stats 386 |
| Vision | 58 | 92 | 144 | 236 | divider 566 → stats 592 |
| Prototype | 58 | 92 | 144 | 236 | stats 320 → photos 430 → captions 646 |
| Press | 58 | — | — | photo 108, source 108, headline 134, quote 268 | link 404 |

**Spacing scale in actual use** `[M]`: 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 40, 42, 44, 48, 52, 56, 58, 64, 68, 72, 80, 96, 108, 120, 132, 150, 180, 236, 252, 320, 360. It is **not** a strict 4/8 scale. For implementation use the literal measured gaps (given per component) rather than forcing a scale.

### 1.4 Radii, hairlines, shadows

| Token | Value | Used by |
|---|---|---|
| `--r-pill` | 9999px (Figma r 80 / 28 / 29 / 24 / 22 / 20 on heights 66/56/58/48/44/40 → all are full pills) `[M+D]` | all CTA pills, bubbles |
| `--r-card` | 0 | all cards, stat cards, award blocks, quote cards, photos |
| `--r-photo-sm` | 4 px | two prototype photos (`33:38` desktop, `33:44` mobile) |
| `--r-dot` | 3 px (on a 5×5 px square → circle) | mobile logo dot |
| `--hair` | 1 px, no inset | every rule/divider |

**Shadows `[M]`** — only two elements have effects, both photos in the prototype strip:
- `33:38` (desktop 266×200): `DROP_SHADOW r6 y2`, `DROP_SHADOW r2`, `DROP_SHADOW r0`, all `#000000`.
- `33:44` (mobile 140×105): same 3 effects.
- Exported values are not resolvable (alpha/offset not stored). `[?]` Use a neutral photo-shadow: `0 2px 6px rgba(0,0,0,.35), 0 0 2px rgba(0,0,0,.2)`.
- The insole PNG has its own baked soft shadow — **do not** add a CSS shadow to the hero product.

### 1.5 Background dot grid `[M]`

Measured from the rendered exports (device px → CSS px /2):

| Property | Value |
|---|---|
| Pitch | **24 × 24 px** — verified twice on desktop (columns 1115.75, 1139.75, … / rows 660, 684) and once on mobile (columns 11.75, 35.75, 59.75, 83.75). `[M]` |
| Dot centre position | **(12, 12) + 24 n** on both axes → grid origin is 0,0, dot centred in each 24 px cell. `[M]` |
| Dot size | ~**2 × 2 px** solid core + ~0.5 px antialias halo (4×4 device px at 2× with a 2 px antialiased fringe). `[M]` |
| Colour / alpha | core renders **rgb(82,85,90)** on `#1E2128` ⇒ `#D9D9D9` at **≈28 %** (or `#F4F5F7` at ≈24 %). Figma stack: dot tile image at layer opacity **0.22** everywhere (`Dots` rects), hero uses a vector `PATTERN` fill. `[M]` |
| Background position | 0 0 (dot automatically centred in the tile) |
| Where applied | Hero (whole), and every dark section full-bleed, top to bottom. **Not** applied on mobile light sections (`who`, `proto`). |

**Implementation (recommended, no bitmap needed):**
```css
background-color: #1E2128;
background-image: radial-gradient(circle at 12px 12px, rgb(217 217 217 / .28) 0 1px, transparent 1.6px);
background-size: 24px 24px;
background-position: 0 0;
background-repeat: repeat;
```
Footer variant in Figma uses a fainter tile (0.12 vs 0.22 on mobile footer) — keep the single token above for consistency, or use `.18` in the footer `[?]`.

---

## 2. Components

### 2.1 Desktop navigation `[M]`

No container, no background, no logo. Five text links placed absolutely inside each page frame (`nav` frame = 1440×120 in sub-pages, plain text in the hero frame).

| Link | x | y | text box w | font |
|---|---|---|---|---|
| Contact | 181 | 44 | 122 | 32 / lh 42, wght 500, `#F4F5F7` |
| Team | 432 | 44 | 84 | ″ |
| Home | 632 | 44 | 89 | ″ |
| About | 816 | 44 | 92 | ″ |
| Prototype | 1047 | 44 | 151 | ″ |

- Active state: the current page’s link is `#FF5F1F` (About page → About orange, Prototype page → Prototype orange, Team page → Team orange, Contact page → Contact orange). **Home page hero nav has no active link at all** → defect §9.1, Home link must be `#FF5F1F`.
- Measured gaps between links: 129 / 116 / 95 / 139 px — unequal because the links were positioned by hand. Total span 181 → 1198 = **1017 px**, group centre **689.5 px** (not 720).
- **Corrected spec:** `display:flex; justify-content:space-between; width:1017px; margin-left:181px;` yields equal gaps of ≈120 px and reproduces the exact span and centre. Vertical: `padding-top:44px`, `line-height:42px`.
- Link widths above are the intended natural widths. In the hero frame the same links are *fixed-width* boxes (169/213/133/283/231) — stale, ignore them.

### 2.2 Mobile navigation `[M]`

Frame `nav` per page: 390×88 at 0,0, transparent, content inside page background.

- Wordmark: `Inova` 16 px `#F4F5F7` at (24, 30), w 41 h 21; `Sole` 16 px `#FF5F1F` at (65, 30), w 32; orange dot 5×5, r3, `#FF5F1F` at (104, 34). Tracking −0.2 px. Total logo width ≈ 85 px.
- Hamburger (right aligned): three bars, `#F4F5F7` 26×2 at (340, 34) and (340, 42); accent bar `#FF5F1F` 18×2 at (348, 50) — i.e. the bottom bar is shorter and flush right.
- Hit area recommendation `[D]`: 44×44 px around x 331–375, y 22–68.
- **Open state is not designed** `[?]` — propose: full-screen overlay `#1E2128`, links stacked at x 24, first at y ≈ 120, 32 px / lh 42 (same as desktop), 24 px between baselines, active `#FF5F1F`, hamburger morphs to an X in the same 26×26 box, `aria-expanded` + focus trap, `Esc` closes.
- Mobile nav has no menu on sub-pages either — same component everywhere.

### 2.3 Buttons

| Component | Node | Size | Radius | Fill | Content |
|---|---|---|---|---|---|
| Hero CTA pill (desktop) | `24:7476` | 124×66 at (345, 696) | pill | `#FF5F1F` | white down arrow: stem rect 3×16 at (405.5,717), head 16×16 at (399,733). Label “Explore our solution” is **outside** the pill, 24 px, at (105,714). |
| Mobile hero CTA | `12:6766` | 342×56 at (24, 764) | pill (28) | `#FF5F1F` | centred `CONTACT — LET'S CONNECT` 13 px, ls .4, `#F4F5F7` |
| Dark secondary CTA | `12:6821` | 240×40 at (24, 2526) | pill (20) | `#16181D` | `SEE THE PROTOTYPE →` 9 px, ls 1, `#F4F5F7`, centred |
| Footer bubble (desktop Home) | `24:7556` | 56×56 at (1312, 64) | 28 | `#FF5F1F` | white up arrow (stem 3×16, head 16×16) |
| Footer bubble (desktop sub-pages) | `12:7152` etc. | 48×48 at (1328, y+52) | 24 | `#FF5F1F` | same arrow, 9×9 head |
| Hero bubble (mobile) | `12:6763` | 58×58 at (300, 660) | 29 | `#FF5F1F` | white down arrow, stem 2.5×15.66, head 10.44 |
| Contact “Send message” | `12:7345` | 448×56 at (840,1094) | pill (28) | `#FF5F1F` | 12 px, ls .6, centred, `#F4F5F7` |
| Contact “Send message” (mobile) | mobile form | 294×44 | pill (22) | `#FF5F1F` | 9.5 px, ls .5, centred |

Text links that behave like buttons: `PŘEČÍST ČLÁNEK` (12 px, ls 1.2, `#F4F5F7`) with a 150×1 `#FF5F1F` underline 24 px below and a 10×10 orange arrow at x+160.

Hover/focus states are not designed `[?]`. Proposal `[D]`: orange elements → `#FF7040`; dark button → `#22262F`; links → underline offset grows 2 px; focus ring `2px solid #FF5F1F` with 3 px offset.

### 2.4 Section eyebrow — two variants

**(a) Dark page eyebrow** (`01 — WHO WE ARE`, `02 — ABOUT OUR VISION`, `03 — PROTOTYPE`, `05 — PRESS`, mobile `SMART RUNNING TECHNOLOGY`)
- 11 px / lh 14 (desktop), 9.5 px / lh 12 (mobile), tracking +3.2 px / +3 px, `#FF5F1F`, at (72, 58) desktop or (24, 106) mobile hero.
- Rendered as a single string with an em dash: `01 — WHO WE ARE`.

**(b) Chapter marker** (About / Prototype / Team / Contact, desktop and mobile) — a 3-part flex row:
- index `01`…`04`, 12 px (desktop) / 10 px (mobile), ls +2, `#FF5F1F`;
- tick: 22×1 px bar, `#FF5F1F` at 80 %, vertically centred on the cap-height (+7 px);
- label, 12 px / 10 px, ls +2, `#9BA1AC` on dark / `#7A7F88` on light.
- Measured x offsets: number at 72, tick at +29…+33, label at +63…+67 (the spread comes from hand placement). **Corrected:** `display:flex; gap:16px; align-items:center` then 12 px gap after the 22 px tick. Desktop y 158 (sub-pages), mobile y 118.

### 2.5 Stat row

Three variants exist; they share anatomy (value / label / optional vertical rule) but different metrics:

| Variant | Value | Label | Rule | Layout |
|---|---|---|---|---|
| Who (desktop `24:7481`) | 38 px / lh 50, ls 0, `#F4F5F7` | 10 px / lh 14, `#9BA1AC` | 1×52 `#D9D9D9@16%` | values at x 98 / 256 / 414 (step 158), labels 52 px lower, rules at 230 / 388 |
| Vision (desktop `24:7501`) | 30 px / lh 39, ls −1, `#F4F5F7` | 10 px / ls +1, `#9BA1AC` | none (one 1296 px rule above the row at y 566) | values at x 72 / 402 / 732 / 1062 (**110 px grid steps**), labels at y 634 |
| Prototype (desktop `24:7520`) | 38 px / lh 50, ls −1.5 | 10 px / lh 14 | 1×52 @16 % at x 242 / 432 / 622 / 812 | 5 columns at x 72 / 262 / 452 / 642 / 832 (step 190) |
| About stat card (`12:7090`) | 86 px / ls −5, `#16181D` | 9 px / ls +1.4 + 3-line detail 11/17 @70 % | — | white card 300×210 |

> The three steps (158 / 110 / 190) are inconsistent → defect §9.9. **Corrected:** one stat-row component on the 12-col grid: values on columns 1 / 4 / 7 / 10 (x 72 / 402 / 732 / 1062 for 4 columns; x 72 / 402 / 732 for 3 columns), value 38/50 ls −1, label 10/14 ls +1 at y+52, optional 1×52 rule at `value x + 132` (26 px before the next column, as measured at 230/388 in the who section).

### 2.6 Cards

**Stat card (About)** `[M]`
- Desktop: `12:7090` 300×210 at (69, 545), fill `#F4F5F7`, no radius.
  - `4th` 86 px, ls −5, `#16181D` at (91, 561) (inset 22).
  - `OVERALL — SFT 2026` 9 px, ls +1.4 at (93, 671).
  - 3-line detail 11 / lh 17, `#16181D@70%` at (93, 693), w 145.
- Mobile: 186×132 at (22, 667).
  - `4th` 54 px ls −3 at (38, 675) → inset 16.
  - `OVERALL — SFT 2026` 7.5 px ls +1.1 at (40, 751).
  - `2× AWARD / PRAGUE` 7.5 px ls +1.1 @60 % at (40, 767).

**Award block (orange)**
- Desktop `12:7094` 260×96 at (237, 790); `QUALIFIERS` 26 px `#F4F5F7` at (255, 804); `EUROPEAN ROUND 2027` 7.5 px ls +1 at (255, 844).
- Mobile 142×63 at (225, 706); `QUALIFIERS` / `EUROPEAN` 14 px at (237, 716); `ROUND 2027` 7 px ls 1.2 at (237, 750).
- Note: desktop text says `EUROPEAN ROUND 2027` on one line, mobile breaks it over 2 nodes (`QUALIFIERS\nEUROPEAN` + `ROUND 2027`) → intended 3 lines: “QUALIFIERS / EUROPEAN / ROUND 2027”. `[?]` confirm wording with copywriter.

### 2.7 Team cards `[M]`

**Desktop** — 272×408, fill `#F4F5F7`, no radius.
- portrait frame 272×300 at card top, image fill `FIT`.
- index `01`…`04`, 9 px, ls +1, `#FF5F1F`, top-right at (card.x + 236, card.y + 16).
- name 18 px, ls −0.3, `#16181D` at (card.x + 20, card.y + 318).
- role 8 px, ls +1.1, `#16181D@55%` at (card.x + 20, card.y + 348).
- Card positions: x 65 / 407 / 734 / 1076, y 564 (card 3 at y 562 — defect). Gaps 70 / 55 / 70.
- **Corrected:** 4 cards on the 12-col grid → card width 272, gaps 68: x = 72 / 412 / 752 / 1092? That exceeds 1368 (1092+272 = 1364 ✓). Recommended: `display:grid; grid-template-columns:repeat(4,1fr); gap:69px` inside the 1296 box → 4×272 + 3×69 = 1295. `[D]`
- Portraits: Viktor Gajda, Matouš Byrtus, Tobiáš Firla, Vojtěch Kalabza. Roles: `HARDWARE / FRONTEND`, `BIOMECHANICS / MATERIALS`, `SOFTWARE / BACKEND`, `MARKETING / BRAND`.

**Mobile** — 160×250, fill `#F4F5F7`.
- portrait 160×188 `FIT`; index 7 px ls +0.8 top-right (+132, +8); name 12.5 px / lh 16 `#16181D` at (+12, +198); role 5.8 px (!) ls +0.6 @55 % at (+12, +228).
- Positions: (20, 343), (210, 343), (27, 624), (210, 624) — x 20 vs 27 inconsistent; and 20+160+30+160 = 370 → 20 px outer margin instead of 24 → defect §9.10.
- **Corrected:** 2×2 grid inside the 342 box: `grid-template-columns:repeat(2,1fr); gap:22px;` → cards 160 wide at x 24 / 206. Role text must not go below **7 px** (5.8 px is illegible) — use 7 px ls +0.6 `[D]`.

### 2.8 Timeline rows (About page) `[M]`

Desktop, 4 rows, left column width 620:
- rule 620×1 `#D9D9D9@16%` at y 1108 / 1258 / 1408 / 1558.
- date `10/2024`, `2025`, `04/2026`, `2026 →`: 10 px, ls +1.4, `#FF5F1F`, at (72, rule+22) — but rows 2 and 4 are offset to x 112 (defect).
- title 25 px, ls −0.6, `#F4F5F7` at (200, rule+14) — row 2/4 at x 240 (defect).
- body 12.5 / lh 19, `#9BA1AC` at (200, rule+52), w 430.
- Desktop rows are 150 px apart.

Mobile, same 4 rows, full width 342:
- rule 342×1 `@18%` at y 928 / 1024 / 1120 / 1216.
- date 8.5 px ls +1.2 `#FF5F1F` at (24 | 36, rule+16).
- title 17 px ls −0.3 at (24 | 36, rule+32).
- body 10.5 / lh 15 `#B9C0CB` at (24 | 36, rule+56), w 310.
- Row pitch 96 px.
- **Corrected:** all rows x = 24 (mobile) / 72 + 200 (desktop), no alternating offsets.

### 2.9 Press block `[M]`

Desktop band 1440×560 (`35:89`):
- photo 600×317 at (72, 108), image `FILL` (Blesk press photo).
- credit `FOTO: BLESK / MICHAL CHARBULÁK` 8.5 px ls +1.2 `#9BA1AC` at (72, 440).
- right column x 760, w 560:
  - source `BLESK.CZ — 13. 06. 2026` 9.5 px ls +1.8 `#FF5F1F` at (760, 108);
  - headline 30 / lh 40, ls −0.8, `#F4F5F7`, 2 lines at (760, 134);
  - quote 16 / lh 26 `#9BA1AC`, 2 lines at (760, 268);
  - byline `— VIKTOR GAJDA PRO BLESK` 8.5 px ls +1.2 `#9BA1AC` at (760, 356);
  - link `PŘEČÍST ČLÁNEK` 12 px ls +1.2 `#F4F5F7` at (760, 404);
  - underline 150×1 `#FF5F1F` at (760, 428);
  - arrow 10×10 `#FF5F1F` at (920, 406).

### 2.10 Quote band `[M]`

- Team page desktop `12:7278`: 1440×400 at y 1180, fill `#F4F5F7`. Headline 56 / lh 62 ls −2 `#16181D`, 2 lines at (72, 1258) and (72, 1320). Body 15 / lh 24 `#16181D@70%` at (780, 1278), w 520. Attribution 9 px ls +1.3 `@55 %` at (780, 1480).
- Team page mobile: 390×200 at y 930; headline 26 / lh 30 ls −0.8 at (24, 960) / (24, 992); attribution 7.5 px ls +1.2 at (24, 1080). **No body copy on mobile.**
- About page quote **card** (not a band): `12:7122` 380×214 at (903, 1505), fill `#F4F5F7`, quote 19 / lh 27 `#16181D` at (929, 1531) w 320, attribution 8.5 px ls +1.2 `@55 %` at (929, 1673).

### 2.11 Footer

**Desktop Home** `24:7547` 1440×360, bg `#171A20` + dots:
- title `CONTACT — LET'S CONNECT` 40 px ls −1.4 `#F4F5F7` at (72, 64);
- email 22 px `#FF5F1F` at (72, 132);
- location 14 px `#9BA1AC` at (72, 172);
- links `Instagram` (1080, 80) and `GitHub` (1196, 80), 14 px `#F4F5F7` — **side by side**;
- rule 1296×1 `@16 %` at (72, 252);
- legal 12 px `#9BA1AC` at (72, 276);
- bubble 56×56 at (1312, 64).

**Desktop sub-page footer** (e.g. `12:7143`) 1440×320, bg `#171A20` + dots@12 %:
- title 34 px at (64, +56); email 20 px at (64, +120); location 15 px at (64, +156);
- links stacked: `Instagram` at (1136, +56), `GitHub` at (1136, +90), 15 px;
- **no divider rule** (the Home footer has one, these do not — defect §9.18); legal 13 px floats alone at (64, +258), leaving a 148 px void under the links;
- bubble 48×48 at (1328, +52).

**Mobile footer** (all pages) 390×260, bg `#171A20`:
- title 17 px `#F4F5F7` at (24, +40); email 15 px `#FF5F1F` at (24, +92); location 13 px `#9BA1AC` at (24, +118); `Instagram` 13 px at (285, +92); legal 11 px @80 % at (24, +212).
- No bubble, no rule, no GitHub (defects §9.18).

> **Recommended single footer component `[D]`:** 320 px tall desktop / 260 px mobile, padding 72 px (24 mobile), title 34 px, email 20 px, location 15 px, links stacked right (Instagram, GitHub), bubble 48×48, one 1296×1 divider at 72 % height, legal 13 px.

---

## 3. Desktop Home — section by section

Canvas 1440 wide. All values `[M]` unless marked.

### 3.1 Hero — `24:7461`, 1440×900, `#1E2128`, dot grid full-bleed, `clipsContent: true`

| # | Element | x | y | w | h | Spec |
|---|---|---|---|---|---|---|
| 1 | Dot grid | 0 | 0 | 1440 | 900 | `PATTERN` fill (vector `24:7463`), 24 px pitch |
| 2 | Nav × 5 | 181/432/632/816/1047 | 44 | 122/84/89/92/151 | 42 | 32 px / lh 42, `#F4F5F7` (active `#FF5F1F` — missing on Home) |
| 3 | H1 `Lets try innovate together` | 105 | 235 | 1020 | 252 | 96 px, ls 0, lh 126, `#F4F5F7`; breaks after `innovate` |
| 4 | Marker `24:7473` | 718.5 | 256 | 154 | 98 | `#FF5F1F`, behind the `ate` of `innovate` |
| 5 | Body | 105 | 486 | 400 | 52 | 20 / 26, `#FFFFFF`, 2 lines |
| 6 | Hairline `24:7475` | 105 | 654 | 151 | 0 (1 px) | `#F4F5F7` 1 px |
| 7 | `Find more` | 275 | 644 | 76 | 21 | 16 / lh 21, `#D9D9D9` |
| 8 | `Explore our solution` | 105 | 714 | 226 | 31 | 24 px, `#FFFFFF` |
| 9 | CTA pill `24:7476` | 345 | 696 | 124 | 66 | `#FF5F1F`, pill |
| 10 | Arrow (stem + head) | 399 / 405.5 | 717 / 733 | 3–16 | 16–16 | `#FFFFFF`, 1.5 px stroke feel |
| 11 | **Product image `24:7472`** | **691.146** | **−68** | **999** | **785** | image fill `FILL`, clipped by the frame → visible box 691.146 → 1440, 0 → 717 |

Composition notes: the text column starts at x 105 (box width up to 1125; the longest rendered line — `Lets try innovate` — ends at ≈ x 872, exactly where the orange marker stops). The product box sits in the right third and **bleeds off the right edge and the top edge**; the top bleed is transparent padding (not in the placeholder's box), the artwork itself starts at y 254.5 and is cut only by the right edge. Vertical centres: H1 block 235–487 (centre 361), visible product 254.5–556 (centre 405).

### 3.2 Who we are — `24:7481`, 1440×700, `#1E2128` + dots (image tile @0.22)

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Eyebrow `01 — WHO WE ARE` | 72 | 58 | 143 | 14 | 11 px, ls 3.2, `#FF5F1F` |
| H2 L1 `Ideas don't build themselves.` | 72 | 92 | 620 | 48 | 42 / 48, ls −1.2, `#F4F5F7` |
| H2 L2 `We make them happen.` | 72 | 140 | 443 | 48 | same |
| Marker `24:7486` | 343 | 141.68 | 171 | 43.68 | `#FF5F1F`, behind `happen.` |
| Body | 72 | 236 | 460 | 81 (3×27) | 17 / 27, `#9BA1AC` |
| Stats 3-up | 98 / 256 / 414 | 386 | — | 50 | 38 px `#F4F5F7` |
| Stat labels | 98 / 256 / 414 | 438 | — | 10 | 10 / 14, `#9BA1AC` |
| Vertical rules | 230 / 388 | 390 | 1 | 52 | `#D9D9D9@16%` |
| Image `preview_exploded 2` | 710 | 0 | 737 | 579 | image `FIT`, transparent PNG, bleeds to the top of the section |

### 3.3 Vision — `24:7501`, 1440×700, `#1E2128` + dots

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Eyebrow `02 — ABOUT OUR VISION` | 72 | 58 | 197 | 14 | 11 px, ls 3.2, `#FF5F1F` |
| H2 L1 `Think beyond` | 72 | 92 | 277 | 52 | 46 / 52, ls −1.4 |
| H2 L2 `what exists.` | 72 | 144 | 242 | 52 | same |
| Body | 72 | 236 | 470 | 81 | 17 / 27, `#9BA1AC` |
| Photo (Samsung sprint) | 760 | 80 | 590 | 360 | image `CROP` |
| Tag bar `24:7509` | 748 | 470 | 230 | 26 | `#FF5F1F` (starts 12 px left of the photo) |
| Tag text | 760 | 476 | 203 | 12 | 9 px, ls 1.2, `#FFFFFF` |
| Divider | 72 | 566 | 1296 | 1 | `#D9D9D9@20%` |
| Stats 4-up | 72 / 402 / 732 / 1062 | 592 | — | 39 | 30 px, ls −1, `#F4F5F7` |
| Stat labels | same x | 634 | — | 13 | 10 px, ls +1, `#9BA1AC` |

### 3.4 Prototype — `24:7520`, 1440×800, `#1E2128` + dots

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Eyebrow `03 — PROTOTYPE` | 72 | 58 | 136 | 14 | 11 px, ls 3.2, `#FF5F1F` |
| H2 L1 `Technology that` | 72 | 92 | 335 | 52 | 46 / 52, ls −1.4 |
| H2 L2 `moves with you.` | 72 | 144 | 330 | 52 | same |
| Body | 72 | 236 | 520 | 54 | 17 / 27, `#9BA1AC` |
| Stats 5-up | 72 / 262 / 452 / 642 / 832 | 320 | — | 50 | 38 px, ls −1.5 |
| Stat labels | same x | 372 | — | 10 | 10 / 14, `#9BA1AC` |
| Stat rules ×4 | 242 / 432 / 622 / 812 | 333 | 1 | 52 | @16 % |
| Photo 1 `SfT_Finale_TZ2_2` | 72 | 430 | 356 | 200 | `CROP` |
| Photo 2 `IMG_3954` | 452 | 430 | 266 | 200 | `CROP`, r 4, 3 shadows |
| Photo 3 `IMG_7255` | 742 | 430 | 150 | 200 | `FILL` |
| Caption `The start of InovaSole` | 72 | 646 | 104 | 27 | **10 px with lh 27** (defect §9.15) → 10 / lh 12 |
| Caption `Current state` | 742 | 646 | 80 | 13 | 10 px, ls 1.4, `#FF5F1F` |
| `WHAT WORKS NOW` | 1032 | 452 | 107 | 12 | 9 px, ls 1.6, `#FF5F1F` |
| Rows ×3: index | 1032 | 486 / 574 / 662 | 14 | 13 | 10 px, ls +1, `#FF5F1F` |
| Row title | 1064 | 482 / 570 / 658 | 157 | 22 | 17 px, ls −0.3, `#F4F5F7` |
| Row body | 1064 | 508 / 596 / 684 | 300 | 16 | 11 / 16, `#9BA1AC` |

### 3.5 Press — `35:89`, 1440×560, `#1E2128` + dots

See §2.9 for the full table.

### 3.6 Footer — `24:7547`, 1440×360

See §2.11.

### 3.7 Desktop Home vertical map
```
0 ─ 900    hero
900 ─ 1600 who we are
1600 ─ 2300 vision
2300 ─ 3100 prototype
3100 ─ 3660 press
3660 ─ 4020 footer
```

---

## 4. Mobile Home — `12:6743`, 390×2960

Rendered band boundaries measured from `assets/reference/hero-mobile-390.png` at x = 4 CSS px `[M]`:

| Band | y range | Height | Background |
|---|---|---|---|
| Hero | 0 – 900 | 900 | `#1E2128` + dots |
| Who we are | 900 – 1622 | 722 | `#F4F5F7` (no dots) |
| Vision (visual band) | 1622 – 2190 | 568 | `#1E2128` + dots |
| Prototype | 2190 – 2690 | 500 | `#F4F5F7` (no dots) |
| gap | 2690 – 2700 | 10 | `#1E2128` (defect §9.11) |
| Footer | 2700 – 2960 | 260 | `#171A20` + dots@12 % |

> Note: the `vision` **frame** is placed at y 1680 (58 px below the end of `who`) but the page background is the same dark, so the *rendered* band starts at 1622. Implement as contiguous sections.

### 4.1 Hero (0 – 900)

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Nav | 0 | 0 | 390 | 88 | logo + hamburger (§2.2) |
| Eyebrow `SMART RUNNING TECHNOLOGY` | 24 | 106 | 215 | 12 | 9.5 px, ls 3, `#FF5F1F` |
| H1 L1 `Lets try` | 24 | 128 | 185 | 59 | 54 / 59, ls −1.5, `#F4F5F7` |
| H1 L2 `innovate` | 24 | 187 | 211 | 59 | same |
| H1 L3 `together` | 24 | 246 | 212 | 59 | same |
| Marker | 156 | 191 | 79 | 55 | `#FF5F1F`, behind `ate` of `innovate` |
| Body | 24 | 320 | 240 | 66 (3×22) | 14 / 22, `#9BA1AC` |
| Insole frame `12:6759` | −56 | 326 | 470 | 360 | image `FIT` (visible content 54.5 → 316.5, 474 → 612) |
| `Explore our solution` | 24 | 700 | 141 | 20 | 15 px, `#F4F5F7` |
| Arrow line | 177 | 707.8 | 22 | 1.5 | `#FF5F1F` |
| Arrow head | 195 | 704.8 | 9 | 9 | `#FF5F1F` |
| Bubble | 300 | 660 | 58 | 58 | `#FF5F1F`, pill, white down arrow |
| CTA pill | 24 | 764 | 342 | 56 | `#FF5F1F`, label 13 px centred |
| `SCROLL` | 24 | 856 | 50 | 12 | 9 px, ls 3, `#9BA1AC` |
| Scroll hairline | 74 | 861 | 60 | 1 | `#D9D9D9@35%` |

### 4.2 Who we are (900 – 1622)

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Chapter `01 · WHO WE ARE` | 24 | 942 | 340 | 22 | §2.4b: 12 px, label `#7A7F88` |
| H2 `Ideas don't build` / `themselves.` | 24 | 988 / 1024 | 225 / 164 | 34 | 30 / 34, ls −0.6, `#16181D` |
| H2 `We make them` / `happen.` | 24 | 1072 / 1108 | 203 / 112 | 34 | same |
| Body | 24 | 1174 | 300 | 63 (3×21) | 13 / 21, `#16181D@72%` |
| Photo | 21 | 1300.73 | 342 | 210 | `FILL` (x should be 24 — §9.10) |
| Caption `SAMSUNG SIS 2024` | 32 | 1526 | 98 | 11 | 8.5 px, ls 1.2, `#1E2128` |
| **Stats** | 120 / 236 | 1578 | 1 | 44 | **EMPTY** — only two 1 px rules `#16181D@15%` (§9.7) |

### 4.3 Vision band (1622 – 2190)

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Chapter `02 · ABOUT OUR VISION` | 24 | 1720 | 350 | 22 | label `#9BA1AC` |
| H2 `Think beyond` / `what exists.` | 24 | 1762 / 1798 | 184 / 161 | 34 | 30 / 34, `#F4F5F7` |
| Body | 24 | 1860 | 300 | 63 | 13 / 21, `#9BA1AC` |
| Rows ×3 index | 24 | 1982 / 2048 / 2114 | 14 | 14 | 11 px, `#FF5F1F` |
| Row title | 56 | 1977 / 2043 / 2109 | 83– | 24 | 18 px, `#F4F5F7` |
| Row body | 56 | 1999 / 2065 / 2131 | 296 | 45 (3×15) | 10.5 / 15, `#9BA1AC` |
| Rules | 24 / 40 / 24 | 2038 / 2104 / 2170 | 326 / 310 / 326 | 1 | @18 % — unequal (§9.13) |

Row content: `Hardware` – “Flexible PCB, 128-point pressure matrix and a control unit …”, `Software` – “Firmware, BLE stack and an app …”, `Data` – “Foot strike, cadence, step length …”.

### 4.4 Prototype (2190 – 2690)

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Chapter `03 · PROTOTYPE` | 24 | 2230 | 340 | 22 | label `#7A7F88` |
| H2 `Technology that` / `moves with you.` | 24 | 2268 / 2302 | 208 / 205 | 32 | 28 / 32, ls −0.6, `#16181D` |
| Photo 1 | 24 | 2346 | 187 | 105 | `CROP` |
| Photo 2 | 219 | 2346 | 140 | 105 | `CROP`, r 4, shadows |
| Caption `The start of InovaSole` | 24 | 2466 | 77 | 12 | 9 px **lh 27** (§9.15) → 9 / 11 |
| CTA pill | 24 | 2526 | 240 | 40 | `#16181D`, `SEE THE PROTOTYPE →` 9 px ls 1 |

### 4.5 Footer (2700 – 2960) — see §2.11 mobile.

---

## 5. Sub-pages — key blocks

### 5.1 About

**Desktop `12:7067` — 1440×2149** (`#1E2128` + dots)

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Nav | — | 0 | 1440 | 120 | §2.1, About active |
| Chapter `01 · ABOUT US` | 72 | 158 | 600 | 22 | §2.4b |
| Display `WHO` | 72 | 188 | 354 | 150 | 150 / 150, ls −6, `#F4F5F7` |
| Display `WE ARE` | 72 | 330 | 523 | 150 | same |
| Marker | 314 | 339 | 281 | 153 | `#FF5F1F`, behind `ARE` |
| Lead | 880 | 196 | 470 | 96 (3×32) | 21 / 32, `#F4F5F7` |
| Body | 880 | 330 | 430 | 63 | 13 / 21, `#9BA1AC` |
| Team photo | 856 | 430 | 500 | 356 | `FILL` |
| Stat card | 69 | 545 | 300 | 210 | §2.6 |
| Award block | 237 | 790 | 260 | 96 | §2.6 |
| Chapter `02 · THE STORY` | 72 | 908 | 600 | 22 | |
| H2 `From a sprint` / `to a startup.` | 72 | 938 / 996 | 313 / 288 | 58 | 54 / 58, ls −2 |
| Intro | 900 | 950 | 400 | 63 | 13 / 21, `#9BA1AC` |
| Timeline ×4 | 72 | 1108 → 1558 | 620 | 150 pitch | §2.8 |
| Sketch photo | 813 | 1130 | 480 | 340 | `FILL` |
| Caption `FIRST SKETCHES — FSR MATRIX / 2025` | 826 | 1470 | 197 | 11 | 8.5 px ls 1.2 `#B9BFC9` |
| Quote card | 903 | 1505 | 380 | 214 | §2.10 |
| Decorative eyebrow `STILL PROTOTYPING — AND STILL RUNNING` | 72 | 1690 | 248 | 12 | 9 px ls 1.6 `#FF5F1F` |
| Deco line | 72 | 1722 | 220 | 1 | `#FF5F1F@50%` |
| Coords `OSTRAVA / 49.8209° N — 18.2625° E` | 72 | 1740 | 181 | 11 | 8.5 px ls 1.2 `#9BA1AC` |
| Footer | 0 | 1829 | 1440 | 320 | §2.11 |

**Mobile `12:6834` — 390×1586**

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Nav | 0 | 0 | 390 | 88 | |
| Chapter `01 · ABOUT US` | 24 | 118 | 340 | 22 | 10 px |
| Display `WHO` | 24 | 140 | 146 | 66 | 62 / 66, ls −2.5 |
| Display `WE ARE` | 24 | 206 | 216 | 66 | |
| Marker | 125 | 210 | 115 | 63 | |
| Body | 24 | 300 | 320 | 63 | 13 / 21 |
| Team photo | 21 | 425 | 336 | 200 | `FILL` |
| Stat card | 22 | 667 | 186 | 132 | §2.6 |
| Award block | 225 | 706 | 142 | 63 | §2.6 |
| Chapter `02 · THE STORY` | 24 | 846 | 340 | 22 | |
| H2 `From a sprint` / `to a startup.` | 24 | 870 / 906 | 178 / 164 | 34 | 30 / 34 **`#1E2128` on `#1E2128` → invisible** (§9.6) |
| Timeline ×4 | 24 | 928 → 1216 | 342 | 96 pitch | §2.8 |
| Footer | 0 | 1326 | 390 | 260 | |

### 5.2 Prototype

**Desktop `12:7156` — 1440×2940**

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Nav | 0 | 0 | 1440 | 120 | Prototype active |
| Chapter `02 · THE PROTOTYPE` | 72 | 158 | 600 | 22 | |
| Display `SOLE` | 72 | 188 | 408 | 168 | 168 / 168, ls −7 |
| Display `SENS` | 72 | 350 | 405 | 168 | |
| Marker | 48 | 360 | 453 | 171 | starts 24 px left of the text (§9.14) |
| Lead | 633 | 218 | 560 | 96 | 21 / 32, `#F4F5F7` |
| Exploded image | 624 | 469 | 737 | 579 | `FIT` |
| Spec rule | 72 | 1062 | 1296 | 1 | @25 % |
| Spec values | 72 / 400 / 730 / 1060 | 1092 | — | 76 | 58 px, ls −3 (`30`, `128`, `FSR`, `BLE`) |
| Spec labels | 72 / 400 / 730 / 1060 | 1176 | — | 12 | 9.5 px, ls 1.6 |
| `IN DEVELOPMENT / 2026` | 1136 | 1206 | 250 | 10 | 9 px ls 1.2 `#FF5F1F` |
| `how` band | 0 | 1300 | 1440 | 480 | `#F4F5F7` |
|  chapter `03 · HOW IT WORKS` | 72 | 1344 | 600 | 22 | label `#7A7F88` |
|  H2 `Three layers.` | 72 | 1374 | 306 | 58 | 54 / 58 |
|  steps 01/02/03 (Light) | 72 / 520 / 980 | 1536 / 1586 / 1552 | 55–61 | 71 | 54 px, wght 300, `#FF5F1F` |
|  step titles | 176 / 624 / 1084 | 1546 / 1596 / 1562 | — | 34 | 26 px, ls −0.6, `#16181D` |
|  step body | 176 / 624 / 1084 | 1588 / 1638 / 1604 | 300 | 57 | 12 / 19, `#16181D@65%` |
| PCB panel | 116 | 1863 | 1200 | 380 | image 1000×300 `FIT` at (216,1899) |
| PCB label `PROTOTYPE 01` | 1116 | 1893 | 78 | 12 | 9 px ls 1.2 `#FF5F1F` |
| Feature rows ×3 | 72 | 2266 / 2370 / 2474 | 560 | 1 | rules @16 % |
|  index | 72 | +20 | 14 | 13 | 10 px ls 1.2 `#FF5F1F` |
|  title | 120 / 420 / 120 | +10 | — | 39 | 30 px ls −0.8 `#F4F5F7` |
|  body | 500 / 800 / 500 | +18 | 440 | 38 | 12.5 / 19 `#9BA1AC` |
| Footer | 0 | 2620 | 1440 | 320 | |

**Mobile `12:6906` — 390×1760**

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Nav | 0 | 0 | 390 | 88 | |
| **Exploded image `preview_exploded 1`** | −14 | 375 | 394 | 309 | `FIT`, sits behind the headline — visual overlap with the marker/text; keep as layered image `[?]` |
| Chapter `02 · THE PROTOTYPE` | 24 | 118 | 340 | 22 | |
| Display `SOLE` / `SENS` | 24 | 140 / 206 | 160 / 159 | 68 | 66 / 68, ls −3 |
| Marker | 14 | 210 | 179 | 67 | |
| Lead | 24 | 300 | 320 | 63 | 13 / 21 |
| Spec values | 24 / 140 / 256 | 712 | — | 39 | 30 px, ls −1.5 (`128`, `FSR`, `BLE`) |
| Spec labels | 24 / 140 / 256 | 750 | 37 | 20 | 7.5 / 10, ls 0.8 |
| Spec rules | 124 / 240 | 716 | 1 | 46 | @20 % |
| `how` band | 0 | 816 | 390 | 420 | `#F4F5F7` |
|  H2 `Three layers.` | 24 | 874 | 162 | 32 | 28 / 32 |
|  steps 01/02/03 (Light) | 24 | 934 / 1022 / 1110 | 27–30 | 34 | 26 px, `#FF5F1F` |
|  step titles | 74 | 940 / 1028 / 1116 | — | 22 | 17 px |
|  step body | 74 | 966 / 1054 / 1142 | 280 | 45 | 10.5 / 15 |
| PCB panel | 22 | 1303 | 342 | 170 | image 314×120 at (26,1328) |
| Footer | 0 | 1500 | 390 | 260 | |

### 5.3 Team

**Desktop `12:7236` — 1440×1940**

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Nav | 0 | 0 | 1440 | 120 | Team active |
| Chapter `03 · THE TEAM` | 72 | 158 | 600 | 22 | |
| Display `FOUR HEADS.` | 72 | 190 | 591 | 100 | 96 / 100, ls −3.5 |
| Display `ONE MISSION.` | 72 | 290 | 613 | 100 | |
| Marker | 281 | 296 | 404 | 98 | behind `MISSION.` |
| Intro | 930 | 214 | 400 | 69 | 15 / 23, `#9BA1AC` |
| Team cards ×4 | 65 / 407 / 734 / 1076 | 564 | 272 | 408 | §2.7 |
| Quote band | 0 | 1180 | 1440 | 400 | `#F4F5F7` (§2.10) |
| Footer | 0 | 1620 | 1440 | 320 | |

**Mobile `12:6964` — 390×1472**

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Chapter `03 · THE TEAM` | 24 | 118 | 340 | 22 | |
| Display `FOUR HEADS.` / `ONE MISSION.` | 24 | 140 / 187 | 265 / 275 | 47 | 43 / 47, ls −1.6 |
| Marker | 101 | 190 | 198 | 44 | |
| Intro | 24 | 262 | 320 | 60 | 12.5 / 20 |
| Team cards ×4 | 20 / 210 (row1) · 27 / 210 (row2) | 343 / 624 | 160 | 250 | §2.7 |
| Quote band | 0 | 930 | 390 | 200 | |
| Footer | 0 | 1130 | 390 | 260 | |

### 5.4 Contact

**Desktop `12:7301` — 1440×1560**

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Nav | 0 | 0 | 1440 | 120 | Contact active |
| Chapter `04 · CONTACT` | 72 | 158 | 600 | 22 | |
| Display `LET'S` | 72 | 190 | 386 | 160 | 158 / 160, ls −6 |
| Display `CONNECT.` | 72 | 344 | 769 | 160 | |
| Marker | 50 | 353 | 813 | 161 | starts 22 px left (§9.14) |
| Body | 72 | 560 | 520 | 54 | 17 / 27 |
| Email | 72 | 690 | 324 | 39 | 30 px, ls −0.8, `#FF5F1F` |
| Rule | 72 | 744 | 520 | 1 | @25 % |
| `OSTRAVA, CZECH REPUBLIC` | 72 | 766 | 167 | 13 | 10 px ls 1.4 `#F4F5F7` |
| `MON — FRI / 09:00 — 18:00 CET` | 72 | 792 | 192 | 13 | 10 px ls 1.4 `#9BA1AC` |
| `Instagram` + rule + arrow | 72 / 72 / 540 | 872 / 908 / 879 | 96 | 26 | 20 px; rule 520×1 @14 %; arrow 9×9 `#FF5F1F` |
| `GitHub` + rule + arrow | 72 / 72 / 540 | 924 / 960 / 931 | 67 | 26 | |
| Disclaimer | 72 | 1082 | 326 | 12 | 9 px ls 1.2 `#9BA1AC` |
| Form card | 804 | 602 | 520 | 580 | `#F4F5F7` |
|  label `START A CONVERSATION` | 840 | 634 | 139 | 12 | 9 px ls 1.6 `#16181D` |
|  field label | 840 | 686 / 778 / 870 | — | 10 | 8 px ls 1.2 @55 % |
|  field line | 840 | 720 / 812 / 904 / 1002 / 1062 | 448 | 1 | @22 % |
|  placeholder | 840 | 908 | 187 | 16 | 12 px @40 % |
|  send pill | 840 | 1094 | 448 | 56 | `#FF5F1F` |
|  helper | 840 | 1164 | 171 | 10 | 7.5 px ls 1 @45 % |
| Footer | 0 | 1240 | 1440 | 320 | |

**Mobile `12:7018` — 390×1231**

| Element | x | y | w | h | Spec |
|---|---|---|---|---|---|
| Chapter `04 · CONTACT` | 24 | 118 | 340 | 22 | |
| Display `LET'S` | 24 | 140 | 145 | 64 | 60 / 64, ls −2.6 |
| Display `CONNECT.` | 24 | 204 | 270 | 59 | 56 / 59 |
| Marker | 15 | 207 | 288 | 57 | |
| Body | 24 | 306 | 300 | 40 | 12.5 / 20 |
| Email | 24 | 380 | 215 | 26 | 20 px, ls −0.6 |
| Rule | 24 | 420 | 342 | 1 | @20 % |
| `Instagram` / `GitHub` + arrows | 24 / 330 | 446 / 478 | — | 16 | 12 px; arrows 7×7 `#FF5F1F` |
| Form card | 24 | 522 | 342 | 400 | `#F4F5F7` |
|  label | 48 | 546 | 114 | 10 | 7.5 px ls 1.2 |
|  field labels | 48 | 582 / 646 / 710 | — | 9 | 6.5 px ls 1 |
|  field lines | 48 | 610 / 674 / 738 / 806 / 846 | 294 | 1 | @22 % |
|  send pill | 48 | 858 | 294 | 44 | 9.5 px ls .5 |
| Footer | 0 | 971 | 390 | 260 | |

---

## 6. Hero product image → 3D replacement (calibration)

This is the contract for the 3D specialist. **Do not change the composition**: the 3D render replaces the bitmap inside exactly the same box, with the same optical position and the same crop behaviour.

### 6.1 Desktop placeholder `[M]`

| Property | Value |
|---|---|
| Node | `24:7472` (`preview_closed-removebg-preview 1`), RECTANGLE, image fill `FILL` (cover) |
| Box relative to hero frame | left **691.146**, top **−68**, width **999**, height **785** |
| Absolute render bounds (after parent clipping) | left 691.146, top 0, width **748.854**, height **717** |
| Clip behaviour | hero frame `24:7461` has `clipsContent: true`; the image is cut by the **top** edge (−68 px) and the **right** edge (999 − 748.854 = **250.15 px**) |
| z-order | above the dot grid, below nothing else. The orange H1 marker ends at x 872.5 and the artwork starts at x 919.1 → the two never touch (47 px gap). |

CSS equivalent that keeps the composition:
```css
.hero__product{
  position:absolute;
  left:47.996%;      /* 691.146 / 1440 */
  top:-7.556%;       /* -68 / 900     */
  width:69.375%;     /* 999 / 1440    */
  height:87.222%;    /* 785 / 900     */
}
```
(only valid while the hero keeps the 1440×900 aspect; if the hero height becomes fluid, anchor the box to the frame edges as above and let it clip identically — `overflow:hidden` on the hero.)

### 6.2 Mobile placeholder `[M]`

| Property | Value |
|---|---|
| Node | `12:6759` (`insole`), FRAME, image fill `FIT` (contain) |
| Box relative to page | left **−56**, top **326**, width **470**, height **360** |
| Absolute render bounds | left 0, top 326, width **390**, height **360** |
| Clip behaviour | clipped **56 px** on the left and **24 px** on the right by `12:6743`; the insole artwork itself is **not** cut (its alpha box lies inside 54.5 → 316.5) |

```css
.hero__product{
  position:absolute;
  left:-14.36%;   /* -56 / 390 */
  top:326px;      /* keep as px, or 36.22% of the 900 hero height */
  width:120.51%;  /* 470 / 390 */
  height:360px;   /* 40% of the hero height */
}
```
Because the mobile fill is `FIT`, the artwork is centred with letterboxing; a 3D render must be **contained** in the same 470×360 box and must not stretch.

### 6.3 Measured alpha bounding box of the artwork

Measured on the calibration exports (`assets/reference/hero-insole-desktop.png` @2×, `hero-insole-mobile.png` @2×) with a Swift/CoreGraphics scan of the alpha channel. Threshold = alpha > 8 (includes the soft baked shadow).

| | Desktop export (1498×1434 @2×) | Mobile export (780×720 @2×) |
|---|---|---|
| Alpha bbox (device px) | x 456 → 1497, y 509 → 1111 | x 109 → 632, y 296 → 572 |
| Bbox size (device px) | 1042 × 603 | 524 × 277 |
| **% of image box** | **L 30.44 % · T 35.50 % · W 69.56 % · H 42.05 %** | **L 13.97 % · T 41.11 % · W 67.18 % · H 38.47 %** |
| Right edge | **100.00 %** → the artwork is clipped by the hero’s right edge | 81.15 % |
| Bbox in CSS px inside the export | 228.0 → 749.0, 254.5 → 556.0 | 54.5 → 316.5, 148.0 → 286.0 |
| **Implied bounds in the 1440 hero** | **x 919.1 → 1440 (clipped), y 254.5 → 556.0** (visible 520.9 × 301.5) | — |
| **Implied bounds in the 390 page** | — | **x 54.5 → 316.5, y 474.0 → 612.5** (262.0 × 138.5) |
| Same, as % of the hero/page frame | left **63.83 %**, top **28.28 %**, right **100 %**, bottom **61.78 %** (of 1440 × 900) | left **13.97 %**, right **81.15 %**, top **52.67 %**, bottom **68.06 %** (of 390 × 900 hero) |
| Alpha centroid | (988.3, 803.4) device → hero **(1185.3, 401.7)** | (362.8, 434.2) device → page **(181.4, 543.1)** |
| Principal-axis angle (PCA) | **25.6°** below horizontal (y down) | **24.8°** below horizontal |
| Solid-core bbox (alpha > 128) | x 457 → 1497, y 513 → 1107 | x 110 → 630, y 297 → 570 |
| Coverage | 16.5 % of the export box | 13.9 % |

Interpretation for the 3D camera:
- The insole is seen **flat-lay / three-quarter from above**, long axis running from upper-left (heel) to lower-right (toe), **≈25° clockwise**, aspect of the projected silhouette **≈1.89 : 1** (262 / 138.5 on mobile, which is not clipped). On desktop the visible box is 520.9 / 301.5 = 1.73 because 50 px of the toe are off-canvas: 262 × (301.5 / 138.5) = **570 px** implied full width → the toe would end at x ≈ **1489**, i.e. 49 px beyond the 1440 frame.
- The model must therefore be framed so its projected silhouette is **301.5 px tall in the 1440 hero** and **138.5 px tall in the 390 hero**, rotated ≈25° in screen space, with the heel at (919, 254) and the visible toe leaving the right edge.
- Vertical optical centre of the artwork: **y 405** in the hero (frame centre is 450) — the product sits slightly above centre.
- The hero has **no other product-scale element** in that band on desktop; on mobile the product is centred horizontally between x 54.5 and 316.5 (i.e. its centroid 181.4 ≈ page centre 195 minus 14).

### 6.4 How the 3D model must replace the image (compliance list)
1. Keep a **placeholder element with the identical box** (§6.1 / §6.2) and `position:absolute`; the canvas fills it 100 %/100 %.
2. **No layout shift**: the canvas must never push text; it is out of flow exactly like the bitmap.
3. Preserve the **clip**: `overflow:hidden` + the same 47.996 % / −7.556 % / 69.375 % / 87.222 % offsets on desktop, so the toe leaves the frame on the right and the heel is not cut.
4. Preserve the **blank areas**: the PNG has large transparent margins (artwork starts 30 % inside the box). The 3D camera must reproduce those margins, i.e. do **not** fit the model to the placeholder box — fit it to the measured alpha box inside the placeholder.
5. Keep the baked soft shadow look (either bake a contact shadow in the render or add an equivalent radial shadow layer); it is part of the original composition.
6. Closed-state silhouette on first paint must match the calibration PNG (that is the reference image for the 3D camera).
7. Mobile: do **not** re-scale the placeholder when animating; animate the model inside it.

---

## 7. Responsive strategy (concrete)

### 7.1 Breakpoints

| Name | Range | Layout behaviour |
|---|---|---|
| `base` | 320–479 px | The 390 design, fluid. Single column, 24 px margins. |
| `sm` | 480–767 px | Still 1 column; type ramps up; hero product keeps % box; mobile nav (hamburger). |
| `md` | 768–1023 px | 2-column splits appear (About story, vision photo, press photo) using the 12-col grid; hamburger stays. |
| `lg` | 1024–1199 px | Desktop composition, compressed: desktop nav may appear here only if the nav font scales down (see below); otherwise hamburger until 1200. |
| `xl` | ≥1200 px | Full desktop design: 72 px margins, desktop nav, 1296 px container. |
| `max` | ≥1440 px | Content capped at 1296 px, centred; backgrounds and dot grid full-bleed. |

**Rationale for 1200:** the desktop nav is 1017 px wide with 32 px links. It needs ≈1017 + 2×72 = 1161 px, so it cannot appear below ~1200 px. Recommend `@media (min-width:1200px)` for the desktop nav.

### 7.2 Container & margins

```css
:root{
  --pad: clamp(24px, 5vw, 72px);      /* 24 @390 → 72 @1440 (5vw = 72 at 1440) */
  --content-max: 1296px;
}
.container{ width:min(calc(100% - var(--pad) * 2), var(--content-max)); margin-inline:auto; }
```
`5vw` hits 72 px exactly at 1440 and 19.5 px at 390 → the `clamp` floor of 24 px keeps the mobile margin exact. `[D]`

### 7.3 Fluid type scale (`clamp()` anchored on the two measured designs)

Formula used: `clamp(M, calc(k·100vw + b), D)` where `M` = value at 390 px, `D` = value at 1440 px, `k = (D−M)/1050`, `b = M − 390k`.

| Token | 390 | 1440 | CSS |
|---|---|---|---|
| `--fs-hero` | 54 | 96 | `clamp(54px, calc(4vw + 38.4px), 96px)` |
| `--lh-hero` | 59 | 126 | `clamp(59px, calc(6.38vw + 34.11px), 126px)` |
| `--fs-display` (page titles) | 62 | 150 | `clamp(62px, calc(8.38vw + 29.32px), 150px)` |
| `--lh-display` | 66 | 150 | `clamp(66px, calc(8vw + 34.8px), 150px)` |
| `--fs-h2-home` | 30 | 44 | `clamp(30px, calc(1.33vw + 24.8px), 44px)` |
| `--lh-h2-home` | 34 | 50 | `clamp(34px, calc(1.52vw + 28.07px), 50px)` |
| `--fs-h2-page` | 30 | 54 | `clamp(30px, calc(2.29vw + 21.07px), 54px)` |
| `--lh-h2-page` | 34 | 58 | `clamp(34px, calc(2.29vw + 25.07px), 58px)` |
| `--fs-body` | 13 | 17 | `clamp(13px, calc(0.381vw + 11.51px), 17px)` |
| `--lh-body` | 21 | 27 | `clamp(21px, calc(0.571vw + 18.77px), 27px)` |
| `--fs-lead` | 14 | 21 | `clamp(14px, calc(0.667vw + 11.4px), 21px)` |
| `--lh-lead` | 22 | 32 | `clamp(22px, calc(0.952vw + 18.29px), 32px)` |
| `--fs-eyebrow` | 9.5 | 11 | `clamp(9.5px, calc(0.143vw + 8.94px), 11px)` |
| `--ls-eyebrow` | 3 | 3.2 | `clamp(3px, calc(0.019vw + 2.99px), 3.2px)` |
| `--fs-chapter` | 10 | 12 | `clamp(10px, calc(0.19vw + 9.26px), 12px)` |
| `--fs-stat` | 26 | 38 | `clamp(26px, calc(1.143vw + 21.54px), 38px)` |
| `--fs-footer-title` | 17 | 40 | `clamp(17px, calc(2.19vw + 8.46px), 40px)` |
| `--fs-nav` | (mobile hidden) | 32 | `clamp(20px, calc(2.22vw - 0px), 32px)` → 26.6 at 1200, 32 at 1440. Use only ≥1200. |

Rules: never ramp **letter-spacing percentage**; the file uses absolute px tracking, so the clamps above are px values. Keep the negative tracking proportional to size (it is already linearised in the formulas above).

### 7.4 Turning the absolute layouts into flow (without losing the composition)

1. **Hero (both)** — keep the product absolutely positioned (§6). Text becomes a normal block with two anchors only: left inset (`clamp(24px, 7.29vw, 105px)` on desktop, 24 px on mobile) and top (`clamp(120px, 14.3vw, 205px)` ≈ 205 px at 1440 — use the measured H1 top 235 minus the eyebrow block). Verified gaps: nav 44 → eyebrow/H1 as measured in §3.1 and §4.1.
2. **Section rhythm** — express each section as `padding-top` + flow gaps from §1.3:
   - `who`: `padding-top:58px`; gap eyebrow→H2 20 px; H2 block (2 × 48 px); gap → body 48 px; body 3 × 27; gap → stats 69 px; `min-height:700px`.
   - `vision`: `padding-top:58px`; the photo is absolutely positioned (760, 80, 590×360) in the right half → keep absolute but in % of the container (`left:53.2%`, `top:11.4%`, `width:41%`, `height:51.4%`) so it scales with the section.
   - `prototype`: `padding-top:58px`, stats row then a photo strip: `display:flex; gap:24px` reproduces 356+24+266+24+150 = 820 starting at 72 (measured 356/266/150 with gaps 24 and 24 ✓).
   - `press`: 2-col grid `600px 1fr` with 88 px gutter (72+600 = 672 → right column at 760 = gap 88 ✓).
3. **Two-column blocks** (About story, vision, press, contact) → `grid-template-columns: 620px 1fr` (`620 + 188 + 1fr` in the 1296 box) at ≥1024; single column below.
4. **Explicit line breaks** — the design breaks headlines into separate text nodes. Implement as `<span class="line">` or `<br class="br-desktop">` so the breaks survive font substitution:
   - `Lets try innovate` / `together` (desktop 2 lines; mobile 3 lines `Lets try` / `innovate` / `together`).
   - `Ideas don't build themselves.` / `We make them happen.`
   - `Think beyond` / `what exists.`, `Technology that` / `moves with you.`, `FOUR HEADS.` / `ONE MISSION.`, `LET'S` / `CONNECT.`, `From a sprint` / `to a startup.`
5. **Minimum heights, not fixed heights** — every section is `min-height` so substituted fonts cannot clip content; the reference heights are the QA targets at 1440/390.
6. **Grid alignment** — snap every left edge to the 12-col grid (72 + 110k) or the mobile 24 px margin; this removes the 65/69/98/112 offsets in one move.
7. **Never scale text with `transform`** and never use `vw`-only font sizes without `clamp()` (mobile would collapse to 26 px).

### 7.5 QA widths
`390`, `768`, `1024`, `1200`, `1440`. Compare pixel-diff against `assets/reference/hero-mobile-390.png` (crop the top 900 px) and `assets/reference/hero-desktop-1440.png` (1440×900).

---

## 8. Font delivery note

- The design font is `InovaSole font` (variable, wght 300–500, default 500). File: `~/Library/Fonts/InovaSolefont-Variable.ttf` `[M]`.
- It is **not** in the repository and the current site uses `Questrial` + `Archivo Black` from Google Fonts — different widths, so **every measured line break will shift** if the substitution is used.
- **Recommendation:** copy the variable TTF into `assets/fonts/`, register it with
  ```css
  @font-face{
    font-family:"InovaSole";
    src:url("../assets/fonts/InovaSolefont-Variable.ttf") format("truetype-variations");
    font-weight:300 500;
    font-display:swap;
  }
  ```
  and use `font-weight:500` (Medium) everywhere except the numbered prototype steps (`300`).
  Licensing must be confirmed before committing the file. `[?]`
- Fallback stack if the file cannot be shipped: `"InovaSole", "Inter", system-ui, sans-serif` — expect ±2–4 % width difference; re-check the hero line breaks and the nav span.

---

## 9. Figma defects to fix in implementation

Each item gives the current value and the corrected value.

| # | Defect | Current | Corrected |
|---|---|---|---|
| 9.1 | Home page has **no active nav item** | hero nav all `#F4F5F7` | `Home` link `#FF5F1F` (matches the other pages’ pattern) |
| 9.2 | **Nav order** is inverted (“Contact, Team, Home, About, Prototype”) | 181/432/632/816/1047 | `Home · About · Prototype · Team · Contact` (left→right), keeping the same span (181 → 1198) and equal gaps (≈120 px) |
| 9.3 | **Unequal nav gaps** | 129 / 116 / 95 / 139 | `space-between` over 1017 px = 4 × 120 px |
| 9.4 | Hero nav text boxes are fixed-width and too wide | 169 / 213 / 133 / 283 / 231 | natural widths 122 / 84 / 89 / 92 / 151 |
| 9.5 | Mobile nav **open state** missing | — | overlay `#1E2128`, 32 px links stacked at x 24 from y 120, active `#FF5F1F`, burger→X, focus trap (§2.2) |
| 9.6 | **Invisible mobile headline** on About | `From a sprint` / `to a startup.` 30 px fill `#1E2128` on `#1E2128` | fill `#F4F5F7` (same as the dark-page H2) |
| 9.7 | **Empty stat row** on mobile Home (`who`) | only two 1×44 rules at x 120 / 236, y 1578 | restore the 3-stat row inside the existing 44 px rule band: values 26 px `#16181D` at x 24 / 136 / 252, y 1578; labels 8.5 px `rgba(22,24,29,.6)` at the same x, y 1610; keep the two rules (1×44, `rgba(22,24,29,.15)` at x 120 / 236, y 1578); content `04 team members` / `02 awards won` / `2024 where it started`. (Column x values are `[D]` — reconstructed from the two existing divider positions; values/labels from the desktop who-section.) |
| 9.8 | Stale/incorrect node names and duplicated labels | `24:7518` named “ČT”/“Dobré ráno”, text `SFT` / `national final`; `29:6` named “128”, text `30`; `29:7` named “2025”, text `128`; `29:14` named “2026”, text `02`; `12:7171` named “THE PRODUCT”, text `THE PROTOTYPE` | use the **text** values; rename nodes |
| 9.9 | **Three different stat-row spacings** | 158 px (who), 110 px (vision), 190 px (prototype) | one component on the 12-col grid: x 72 / 402 / 732 / 1062 (4-up) or 72 / 402 / 732 (3-up) |
| 9.10 | **Inconsistent margins** | desktop footer 64 vs 72; desktop cards 65/69; desktop stat numbers 98; mobile photo 21, caption 32, cards 20/27 | desktop 72; mobile 24 everywhere |
| 9.11 | **Section gaps** on mobile Home | `who` ends 1622, `vision` frame starts 1680; `prototype` ends 2690, footer starts 2700 | contiguous bands: 900 / 722 / 568 / 500 / 260 |
| 9.12 | Timeline rows alternate x | desktop date 72 then 112; title 200 then 240; mobile date 24 then 36 | all rows: desktop date 72 / title 200; mobile date 24 / title 24 |
| 9.13 | Mobile vision list rules have 3 different widths | 326 @ x24, 310 @ x40, 326 @ x24 | 342 @ x24, `rgba(217,217,217,.18)` |
| 9.14 | Display markers stick out left | `CONNECT.` marker x 50 (text 72 → −22), `SENS` marker x 48 (text 72 → −24), mobile `SENS` 14 (text 24 → −10) | marker left edge = word left edge (0 bleed), as in `WHO`/`FOUR HEADS.` |
| 9.15 | Captions with absurd line-height | `The start of InovaSole` 10 px / lh 27 (desktop) and 9 px / lh 27 (mobile) | 10 / lh 12 and 9 / lh 11 |
| 9.16 | Typos / string issues | `Lets try innovate together` (no apostrophe), `30 preassure points`, `KIcad`, `Inovasole team`, `“…”` mixed with `„…"`, `Zachráníme kolena! …` quote marks inconsistent | `Let's …` `pressure` `KiCad` `InovaSole team`, consistent Czech quotes `„…“` — copy changes must be signed off by the copywriter |
| 9.17 | Prototype numbers contradict each other | spec row `30` (label “PRESSURE POINTS NOW”) next to `128` (label “PLANNED POINTS”); About timeline says `128-point pressure matrix` | resolve with the researcher; do **not** ship “128 working points” until verified |
| 9.18 | Footer has **three different designs** | Home 360 h / 40 px title / 56 bubble / links inline at 1080+1196 / has a 1296×1 divider; sub-pages 320 h / 34 px / 48 bubble / links stacked at 1136 / **no divider**; mobile 260 h / no bubble / no rule / no GitHub | one component: 320/260 h, 34 px title, 20 px email, 15 px location, links stacked right, 48 px bubble, one 1296×1 divider at 72 %, legal 13 px; keep GitHub on mobile |
| 9.19 | Team cards off-grid | desktop x 65/407/734/1076 (gaps 70/55/70), card 3 y 562 | 4-col grid, 272 px cards, 69 px gaps, all y equal |
| 9.20 | Mobile team role text is 5.8 px | 5.8 px ls .6 | ≥ 7 px ls .6 |
| 9.21 | Press headline box reports h 10 | 30/40 over 2 lines | line-height 40, no clipping (informational — Figma only) |
| 9.22 | Two different dot-grid implementations | hero = vector `PATTERN`, sections = tiled bitmap | one CSS radial-gradient (§1.5) |
| 9.23 | Mobile `prototype` exploded image overlaps the headline | `preview_exploded 1` at (−14, 375) 394×309 vs `SOLE/SENS` 140–274 | decide: keep as an intentional background layer (currently it sits *under* the headline because it is earlier in z-order) or move it below the lead; needs a design decision `[?]` |

---

## 10. Asset list (bitmaps needed for the build)

Export recommendations assume 2× DPR (retina) and the display size measured in Figma. All photographic assets should ship as WebP (primary) + JPEG (fallback); anything with transparency as PNG/WebP.

| # | Asset | Figma node(s) | Display size (CSS px) | Export size | Format | Notes |
|---|---|---|---|---|---|---|
| 1 | Hero insole (closed) | `24:7472` desktop, `12:6759` mobile | 999×785 box / 470×360 box | **1498×1434** (already exported) | PNG (alpha) | Superseded by the 3D model; keep as poster/fallback (`assets/reference/hero-insole-desktop.png`) |
| 2 | Exploded insole | `36:101` (who), `33:31` (prototype desktop), `12:6906` mobile | 737×579 | 1474×1158 | PNG (alpha) | Same source image in all three places |
| 3 | Team photo (Samsung sprint) | `12:7089` (500×356), `12:6781` (342×210) | 500×356 | 1000×712 | WebP/JPG | one file, two crops |
| 4 | Press photo (Blesk) | `35:92` | 600×317 | 1200×634 | WebP/JPG | needs permission check before publishing |
| 5 | Vision group photo | `24:7508` | 590×360 | 1180×720 | WebP/JPG | |
| 6 | Prototype photo A | `33:39` / `33:43` | 356×200 | 712×400 | WebP/JPG | |
| 7 | Prototype photo B (IMG_3954) | `33:38` / `33:44` | 266×200 | 532×400 | WebP/JPG | rounded 4 px + shadow |
| 8 | Prototype photo C (IMG_7255) | `33:33` | 150×200 | 300×400 | WebP/JPG | |
| 9 | PCB render | `12:7208` | 1000×300 | 2000×600 | PNG (alpha) | |
| 10 | Sketch photo | `12:7120` | 480×340 | 960×680 | WebP/JPG | |
| 11 | Portraits ×4 | `12:7259/7264/7269/1274` | 272×300 | 544×600 | WebP/JPG | Viktor, Matouš, Tobiáš, Vojtěch |
| 12 | Dot tile | `4:10` (pattern source) | 24×24 tile | — | **CSS** | do not export a bitmap (§1.5) |
| 13 | Font | — | — | — | TTF variable | `~/Library/Fonts/InovaSolefont-Variable.ttf` (§8) |

Existing repo bitmaps that are likely the same source photos (reuse check, see `docs/asset-inventory.md`): `viktor.PNG`/`vikotrg.PNG`, `Matouš.png`, `tobi.png`, `vojta kalbza.png`/`vojtak.png`, `Vojtěch kalabza.jpg`, `Viktor torret.jpg`, `pan firla.jpg`, `pcb prototyp.png`, `vrstvy.png` (layers/exploded), `nakres.jpg` (sketch). Verify each against the Figma fill before re-exporting.

---

## 11. Calibration exports in `assets/reference/`

Written with `figma_export` (PNG, scale 2) and copied into the repo. All four files verified to exist and to decode.

| File | Source node | CSS box represented | Pixel size | Bytes |
|---|---|---|---|---|
| `hero-insole-desktop.png` | `24:7472` | hero x 691.146 → 1440, y 0 → 717 (the clipped render bounds) | **1498 × 1434** | 100 715 |
| `hero-insole-mobile.png` | `12:6759` | page x 0 → 390, y 326 → 686 (the clipped render bounds) | **780 × 720** | 71 619 |
| `hero-desktop-1440.png` | `24:7461` | full hero, 1440 × 900 | **2880 × 1800** | 210 705 |
| `hero-mobile-390.png` | `12:6743` | full `M · 01 Home` page, 390 × 2960 (a clean hero-only export is not possible — the hero is not a frame; the top 1800 device px of this file are the hero) | **780 × 5920** | 1 074 123 |

> The two insole exports are **not** the raw bitmap: Figma renders the node within its parent’s clip, so they show exactly what the user sees in the hero. That is why the desktop one is 749 CSS px wide instead of 999 (250.15 px cut on the right) and 717 tall instead of 785 (68 px cut on top), and why the mobile one is 390 wide instead of 470 (56 px cut left, 24 px cut right).

---

## 12. Open questions / risks

1. **Font licensing / shipping** — the custom variable font is installed locally only (§8). Without it, all line breaks shift. Needs a decision before the frontend can lock typography.
2. **Mobile open-menu design** does not exist (§9.5).
3. **Product numbers** — 30 vs 128 pressure points, `04th` vs `4th`, `2×` award wording (§9.17). Must be confirmed by the researcher/copywriter; do not invent.
4. **Markers on `CONNECT.` / `SENS`** bleed 22–24 px to the left; interpreted as accidental (§9.14) — needs a yes/no from the user.
5. **Shadow parameters** on the two rounded prototype photos cannot be read from the file (§1.4) — using a neutral approximation.
6. **Mobile prototype exploded image** overlaps the display headline by design or by accident (§9.23).
7. **Login UI** is not in the Figma file at all; the existing repo login must be preserved and styled with these tokens `[?]`.
8. Section heights on desktop Home assume the custom font; with a substitute, `min-height` values are QA targets, not constraints.
