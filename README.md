# InovaSole Website

Website for InovaSole and its SoleSens smart running insole.

## Stack
- HTML5, CSS3, native ES modules
- three.js r169 (vendored) for the scroll-driven 3D hero
- No React, no build step, no framework

## Run locally

```bash
python3 -m http.server 8100
# → http://localhost:8100/
```

Use an HTTP server, not `file://` — the ES modules, import map and Draco decoder need it.

## Structure
```
index.html        Home (3D hero)
o-nas.html        About
produkt.html      Prototype + FSR matrix
tym.html          Team
kontakt.html      Contact form
404.html
css/              base, layout, components, pages
js/               nav, i18n, contact, reveal, hero, insole-3d, vendor/
assets/           fonts, images, models, reference
docs/             brand, product, design system, copy, 3D spec, progress
_archive/         previous website (not published)
```

## Language
Czech is the native language of the HTML. The EN/CZ switcher translates at runtime and remembers
the choice locally; the URL never changes.

## Branches
`main` is the original site and is untouched. Development happens on `dev`; `figma-baseline` marks
the first complete baseline. Nothing is deployed automatically.

See `docs/progress.md` for the full status, test results and known issues.
