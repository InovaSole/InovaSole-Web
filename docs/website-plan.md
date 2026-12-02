# Website Plan

## Structure

| Page | File | Purpose |
|---|---|---|
| Home | `index.html` | Hero with the 3D insole, who we are, vision, prototype, press, CTA |
| O nás | `o-nas.html` | Story, timeline, mission, quote |
| Prototyp | `produkt.html` | What it is, three steps, FSR matrix deep dive, now vs planned, layers, benefits |
| Tým | `tym.html` | Four members and their disciplines |
| Kontakt | `kontakt.html` | Details + FormSubmit contact form |
| 404 | `404.html` | Not found, links home |
| Redirect | `Sole Sens team.html` | Keeps the old URL alive → `tym.html` |

Legacy pages are preserved in `_archive/` (excluded from the published site).

## Technical architecture
- Plain HTML5, CSS3, ES modules. No framework, no build step, no React.
- CSS: `base.css` (tokens, fonts, reset, type), `layout.css` (container, header, nav, footer),
  `components.css` (buttons, cards, stats, timeline, forms, diagrams), `pages.css` (hero + page composition).
- JS: `nav.js`, `i18n.js`, `contact.js`, `reveal.js`, `hero.js`, `insole-3d.js`.
- three.js r169 and the Draco decoder are vendored under `js/vendor/three/` — no CDN at runtime.
- Assets: local WOFF2 fonts, WebP images with 1x/2x variants, one optimised GLB.

## Home hero sequence
The hero is pinned for 240 svh. The animation is the original Blender clip, scrubbed by scroll
progress through a beat map (dead timeline windows compressed). Desktop: open → internals →
components → close → exit, then the intro returns and the section releases. Mobile: the model stays
at the Figma position and never leaves the composition. Everything is a pure function of scroll
progress; no timers.

## Copy and content rules
- Czech is the source language; English is a full translation layer.
- Every number must be traceable to `docs/product.md`.
- Distinguish "works now" from "planned" explicitly.

## Dependencies
- three.js r169 (vendored, MIT).
- InovaSole font (local, licence to be confirmed by the owner).
- FormSubmit (external form endpoint; the hashed address is the destination, not a secret).

## Risks
- The Home composition has no Figma frame — needs sign-off.
- Unverified press/photo rights.
- Real-device iOS behaviour of the pinned hero.
