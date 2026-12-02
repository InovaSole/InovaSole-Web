# Figma bitmap exports — `assets/images/figma/`

Exported from Figma (PNG, scale 2), then encoded to WebP at display size (1×) and twice that (`@2x`).
Alpha preserved (`-alpha_q 100`; 96 for the two renders). Source PNGs were removed — `@2x.webp` is the 2× master.

All `width`/`height` below are the **display size in the Figma design** (node width/height in the frame).
The `@2x` file is exactly 2× those numbers, so `srcset="x.webp 1x, x@2x.webp 2x"` needs no sizes attribute.

## Usage table

| File (pair) | Figma node | Display size | Page / slot | `object-fit` |
|---|---|---|---|---|
| `photo-team-sprint-vision` | `24:7508` | 590 × 360 | Home · `03 · Vision` photo | `cover` |
| `photo-team-sprint-about` | `12:7089` | 500 × 356 | About (desktop) hero photo | `cover` |
| `photo-team-sprint-mobile` | `12:6781` | 342 × 210 | Home (mobile) `who` photo | `cover` |
| `photo-team-sprint-about-mobile` | `12:6852` | 336 × 200 | About (mobile) hero photo | `cover` |
| `photo-press-blesk` | `35:92` | 600 × 317 | Home · `05 · Press` photo | `cover` |
| `photo-sft-finale` | `33:39` | 356 × 200 | Home · `04 · Prototype` photo 1 | `cover` |
| `photo-img-3954` | `33:38` | 266 × 200 | Home · `04 · Prototype` photo 2 | `cover` |
| `photo-img-7255` | `33:33` | 150 × 200 | Home · `04 · Prototype` photo 3 | `cover` |
| `sketch-first` | `12:7120` | 480 × 340 | About (desktop) sketch photo | `cover` |
| `pcb-flex-green` | `12:7208` | 1000 × 300 | Prototype (desktop) PCB panel | `contain` |
| `render-exploded` | `33:31` (identical to `36:101`) | 737 × 579 | Home · `02 · Who we are` + Prototype (desktop) | `contain` |
| `portrait-viktor` | `12:7259` | 272 × 300 | Team (desktop) card 1 | `contain` |
| `portrait-matous` | `12:7264` | 272 × 300 | Team (desktop) card 2 | `contain` |
| `portrait-tobias` | `12:7269` | 272 × 300 | Team (desktop) card 3 | `contain` |
| `portrait-vojtech` | `12:7274` | 272 × 300 | Team (desktop) card 4 | `contain` |

### Notes

- **`contain` assets carry transparent padding.** `render-exploded`, `pcb-flex-green` and the four portraits are
  exported at their Figma box aspect, so the artwork is letterboxed inside a transparent area — exactly as Figma
  paints them. Keep the box aspect (`render-exploded` 737×579, `pcb` 1000×300, portraits 272×300) and use
  `object-fit: contain`; the artwork then lands exactly where the design puts it.
- **Mobile slots reuse the desktop file** where the crop is identical (the mobile nodes are the same artwork at a
  smaller size — measured 0.3–0.5 % pixel difference, i.e. resampling only):
  - mobile portraits `12:6982/6987/6992/6997` (160 × 188) ← `portrait-*.webp`
  - mobile PCB `12:6953` (314 × 120) ← `pcb-flex-green.webp`
  - mobile exploded `33:30` (394 × 309) ← `render-exploded.webp`
  - mobile prototype photos `33:43` (187 × 105) ← `photo-sft-finale.webp`, `33:44` (140 × 105) ← `photo-img-3954.webp`
  Use `object-fit: contain` / `cover` with the mobile box size; no distortion occurs because the aspect matches.
- **The four team photos are the same photograph, cropped differently** (aspects 1.64 / 1.404 / 1.629 / 1.68).
  All four crops are exported because each one is what the respective Figma frame shows. Do not cross-use them.
- `photo-img-3954` was cropped back to the photo rectangle (532 × 400) because Figma's export included the node's
  baked drop shadow (556 × 424). Add the CSS shadow instead (`0 2px 6px rgba(0,0,0,.35)`).
- `render-exploded` uses the unclipped export of `33:31` (1474 × 1158). The who-section copy (`36:101`) is clipped
  7 CSS px by the frame edge but the artwork itself is untouched (content ends 92 px before the clip).
- Totals: 15 assets, 30 files, 832 KB.
