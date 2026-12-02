# Project Progress

## Current phase
Implementation complete on `dev`. Awaiting the user's personal review before any merge or deployment.

## Branching

| Branch | Commit | Meaning |
|---|---|---|
| `main` | `4f87e06` | untouched original site |
| `night/inovasole-rebuild` | `04f55e3` | audit preparation only |
| `figma-baseline` | `cc83cae` | first complete website baseline |
| `dev` | (head) | active development |

Nothing was merged into `main`, nothing was deployed, no force-push was performed.

## Commits on `dev`

1. `chore: protect hardware source files from being published`
2. `feat: implement faithful Figma website baseline`
3. `feat: integrate scroll-driven SoleSens animation`
4. `fix: address audit findings and vendor three.js locally`
5. `fix: resolve final review findings` (this commit)

## Completed

### Website
- Five Czech pages: `index.html`, `o-nas.html`, `produkt.html`, `tym.html`, `kontakt.html`, plus `404.html` and a redirect stub `Sole Sens team.html` → `tym.html`.
- Czech is the native language of the HTML; an EN/CZ switcher translates the whole site at runtime (`js/i18n.js`), persists the choice, updates `<html lang>`, title, description and OG tags. The URL does not change.
- Design follows the Figma system: `#1E2128` / `#171A20` / `#F4F5F7` / `#16181D` / `#FF5F1F`, 24 px dot grid, 72/24 px margins, Figma type scale, stadium CTAs.
- Responsive from 360 px to 1920 px with a fluid type scale; the absolute Figma layouts were converted to a real breakpoint system.
- Accessibility: single `<h1>` per page, landmarks, skip link, mobile menu with `aria-expanded` / `inert` / Escape / focus return, visible focus rings, `prefers-reduced-motion`.
- SEO: per-page title, description, canonical, OG/Twitter, `sitemap.xml`, `robots.txt`, `404.html`.

### Brand mark
- The owner supplied `Logo iS 03 – monoline (šikmé střihy).svg`. It now drives the header lockup (mark + InovaSole), the footer mark, and every favicon/app icon (SVG, 96/180/192/512 PNG, `favicon.ico`), all generated from the same path in `assets/logo/`.

### Typography
- Local `InovaSole font` (variable, wght 300–500) instanced to Light 300 and Medium 500, subset to Latin + Latin Extended, converted to WOFF2 (~28 KB each) in `assets/fonts/`. The original TTF is **not** published.

### 3D
- `assets/models/insole-optimized.glb`: 3.45 MB → **779 KB** (Draco geometry, WebP normal maps, transmission material removed), 84 animation clips preserved bit-exactly (19-point verification, max delta 0).
- `js/insole-3d.js` drives the original animation by scrubbing one merged clip from scroll progress. No timers, fully reversible, deterministic camera.
- Desktop: no captions. The model is sticky on the right and accompanies the intro, "Nápady se nepostaví samy. My je stavíme." and "Myslet dál, než co existuje." while those blocks scroll past it on the left. It opens → shows internals → components → closes → exits, then the section releases.
- Mobile: the model is pinned inside the hero only, at the Figma position, never leaves the composition; the intro stays visible while the model animates in place. No captions at any breakpoint.
- Fallbacks: `prefers-reduced-motion` and missing WebGL both degrade to a static poster with no pin and no long empty scroll.

### Fixed from the audits
- Contact form: in-flight guard, 15 s `AbortController` timeout, `response.ok` check, UI errors separated from network errors, focus moved to the success panel. Endpoint, field names (with diacritics), hidden fields and subject format are unchanged.
- Time-based camera sway removed; camera is a pure function of scroll progress.
- Dead animation windows compressed by a beat map; captions retimed to the real beats.
- Mobile model framing fixed (the old demo cropped the insole on both sides).
- Exit shadow blob fixed.
- three.js and the Draco decoder vendored locally — **zero third-party requests** at runtime.

### Figma content pass (final round)
- All images on Prototyp, the O nás landing and the Tým page are now the actual Figma bitmaps, exported at 2× into `assets/images/figma/` (30 files, 832 KB) with a manifest.
- Prototyp rebuilt in Figma order: SOLE/SENS hero + exploded render, specifications row, `Tři vrstvy` light band, `PROTOTYPE 01` PCB panel, three feature rows. The FSR matrix section is kept verbatim as the one deliberate addition.
- O nás landing rebuilt to the Figma composition (KDO/JSME, intro, team photo, 4th card, 2× awards card). The timeline is intentionally kept in its own layout.
- Home "Who we are" copy and stats aligned with Figma (04 / 02 / 2024) and the Blesk press photo added.
- Team page: only the portraits replaced with the Figma exports.
- The Blesk press photo is marked `is-rights-pending` until the owner confirms the licence.

### Content layout changes requested by the owner
- The four scroll captions were removed; the animation now runs alongside the "Kdo jsme" and "Vize" sections.
- The exploded-insole image was removed from the "Kdo jsme" block on Home (it remains in the Prototyp gallery and on `produkt.html`, where it illustrates the layers).
- The sketch was removed from the "Vize" block on Home and is preserved on `o-nas.html` and in the Prototyp gallery.

### Content
- Czech copy written natively for the Figma structure, not translated from the English.
- All product numbers verified against the electronics project; unverifiable claims removed (see `docs/product.md`).
- Dedicated FSR section on `produkt.html` explaining sensors vs. addressable points vs. electronic channels.

## Test results (independent reviewer, two passes)

- 5 pages × 6 viewports: 0 console errors, 0 failed requests, 0 horizontal overflow, CLS 0.
- 3D: 60 fps (16.67 ms mean) on real GPU; 0 draw calls and 0 rAF callbacks when idle; scroll-back pixel-identical.
- Time to first 3D frame: ~0.44 s on desktop (was ~3.5 s).
- Contact form: empty / invalid / valid / double-click / network failure / HTTP 500 / non-JSON / `success:false` all behave correctly; double-click produces exactly one request. No real request was ever sent.
- Reduced motion, WebGL-off, offline-after-load and breakpoint resizes all degrade correctly.
- Accessibility: all previously failing contrast pairs fixed. The `SoleSens` wordmark keeps white on brand orange as a logotype (WCAG 1.4.3 exemption).

## Known issues and limitations

1. **No Figma frame exists for the new Home page.** The Home hero is a new composition built on the Figma system (the only Figma Home frame is the old English design). Pages 2–5 follow their Figma frames closely. This needs the user's explicit sign-off.
2. **Clone of the reference video does not exist.** As agreed, `localhost:8080` and its source are the animation authority.
3. The 3D model's closed silhouette is ~6 percentage points taller than the flattened Figma bitmap; width and centre match exactly. Documented in `docs/3d-animation-spec.md`.
4. The PCB has no copper artwork in the web asset — the Blender build's copper material is dead code (`style_pcb` is defined twice). Nothing was invented to hide it.
5. Press article URL, photo rights, GitHub URL and office hours are still unconfirmed, so they are not linked.
6. The mobile hero was verified in headless Chromium only; a real iOS Safari pass is recommended.
7. `assets/models/source/` (an exact copy of the Blender GLB) is git-ignored to avoid a 3.3 MB duplicate.
8. `_archive/` keeps the old site for reference. It is excluded from Jekyll builds and disallowed in `robots.txt`, but it must not be republished.

## How to run locally

```bash
cd /Users/viktorgajda/Desktop/InovaSole-Web
python3 -m http.server 8100
# open http://localhost:8100/
```

A plain static server is enough. Do not open the HTML via `file://` — the ES modules, import map and Draco decoder require HTTP.

Rebuild notes:
- The GLB is already built and committed. To regenerate it, see `assets/models/tools/`.
- Fonts: `assets/fonts/InovaSole-{Light,Medium}.woff2`.

## Decisions

- Czech native, English switchable.
- Byte-for-byte Figma design tokens; layout is responsive rather than absolute.
- No React, no build step, no framework.
- Animation is the original Blender clip, scrubbed; no new animation was authored.
- No login exists in this project and none was added.
- Nothing is merged or deployed.

## Next steps
1. User review of the result.
2. Confirm the Home composition and the remaining unverified content items.
3. Optional: real-device pass (iOS Safari), Lighthouse run on the deployed domain.
4. Optional: merge into `main` and deploy — only on explicit instruction.
