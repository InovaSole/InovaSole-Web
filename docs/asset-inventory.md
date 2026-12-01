# Asset Inventory

## Fonts
| Path | Format | Purpose | Notes |
|---|---|---|---|
| `assets/fonts/InovaSole-Medium.woff2` | WOFF2, 28 KB | UI + headings, weight 500 | Instanced from the variable TTF, Latin + Latin Extended |
| `assets/fonts/InovaSole-Light.woff2` | WOFF2, 28 KB | Step numerals, weight 300 | Same source |
| `~/Library/Fonts/InovaSolefont-Variable.ttf` | TTF, 7.7 MB | Original source | **Not published.** Licence to be confirmed by the owner. |

## 3D
| Path | Size | Purpose |
|---|---|---|
| `assets/models/insole-optimized.glb` | 779 KB | Production hero model, 84 clips, Draco + WebP normals |
| `assets/models/insole-poster.webp` (+450/1800) | 15 / 6 / 36 KB | LCP image, reduced-motion and no-WebGL fallback |
| `assets/models/insole-poster.png` | 69 KB | OG image and legacy fallback |
| `assets/models/source/SoleSens_insole.glb` | 3.3 MB | Exact copy of the Blender export — **git-ignored** |
| `assets/models/tools/` | 64 KB | Optimisation, verification, poster and frame-analysis scripts |

Source of truth: `/Users/viktorgajda/Desktop/SoleSens-Electronics/SoleSens-FSR/blender/`
(`SoleSens_insole.blend`, `build_insole.py`, `web/index.html`). Never modified.

## Reference (calibration, not shipped)
`assets/reference/hero-insole-desktop.png`, `hero-insole-mobile.png`, `hero-desktop-1440.png`,
`hero-mobile-390.png` — Figma exports used to calibrate the 3D camera and to diff the hero.

## Images (WebP derivatives in `assets/images/`)
| Asset | Variants | Source |
|---|---|---|
| Team portraits (4) | 272 / 544 px | `tobi.png`, `vikotrg.PNG`, `vojta kalbza.png`, `Matouš.png` |
| Exploded insole | 560 / 1100 px | `vrstvy.png` |
| PCB | 600 / 1200 px | `pcb prototyp.png` |
| Sketch | 800 / 1600 px | `nakres.jpg` |

Original PNG/JPG files remain untouched in the repository root. Several are not referenced by the
new pages (the originals are kept deliberately).

## Archive
`_archive/` contains the previous website (HTML, CSS, JS). Preserved for reference, excluded from the
Jekyll build and disallowed in `robots.txt`.

## External dependencies
| Dependency | Where | Notes |
|---|---|---|
| three.js r169 + Draco decoder | `js/vendor/three/` | Vendored, no CDN request at runtime |
| FormSubmit | `js/contact.js`, form `action` | Only backend integration; hashed endpoint is the destination address |

## Never publish
- `hardware/` (mechanical and electronics sources) — git-ignored.
- `assets/models/source/` — duplicate of the Blender export.
- The original TTF font.
