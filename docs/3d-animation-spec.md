# 3D animace vložky — technická specifikace

Dokument vlastní **3D specialista**. Pokrývá herní 3D asset (vložka), jeho optimalizaci, animaci
řízenou scrollem, kameru, výkon a kontrakt pro frontend.

- Zdroj pravdy pro animaci: `/Users/viktorgajda/Desktop/SoleSens-Electronics/SoleSens-FSR/blender/`
  (`SoleSens_insole.blend`, `SoleSens_insole.glb`, `web/index.html`).
- Zdroj pravdy pro umístění: Figma (`24:7472` desktop, `12:6759` mobil).
- Původní Blender projekt se **needituje** — vše vzniká na kopiích a v `assets/models/`.

---

## 1. Inventář assetů

| Asset | Cesta | Formát | Účel | Stav |
| --- | --- | --- | --- | --- |
| Referenční GLB (netknutá kopie) | `assets/models/source/SoleSens_insole.glb` | glTF 2.0 binary | důkaz ekvivalence, návrat k originálu | 3 445 780 B, sha256 `73cf6ab278d146db63bea2beca3432b5d4aa3de379fa820e6d09e4e8c4568176` (shodné s Blender exportem) |
| Optimalizovaný GLB (produkční) | `assets/models/insole-optimized.glb` | glTF 2.0 + Draco + WebP | načítá `js/insole-3d.js` | 779 128 B |
| Poster 1800 | `assets/models/insole-poster-1800.webp` | WebP s alfou | 2× displeje (srcset) | 36 214 B |
| Poster 900 | `assets/models/insole-poster.webp` | WebP s alfou | výchozí LCP obrázek | 15 206 B |
| Poster 450 | `assets/models/insole-poster-450.webp` | WebP s alfou | úzké displeje (srcset) | 5 840 B |
| Poster PNG | `assets/models/insole-poster.png` | PNG s alfou, 256 barev | fallback bez WebP | 69 245 B |
| Kamera (kalibrace) | `assets/models/tools/poster-camera.json` | JSON | p=0 kamera pro Blender render i WebGL | generováno |
| Optimalizér | `assets/models/tools/optimize-insole.mjs` | Node ESM | zdroj → produkční GLB | — |
| Ověření ekvivalence | `assets/models/tools/verify-insole.mjs` | Node ESM | 19 kontrol (klipy, klíče, pózy, geometrie, materiály) | 19/19 PASS |
| Kalibrace kamery | `assets/models/tools/frame-analysis.mjs` | Node ESM | řeší CLOSED kameru z Figmy, dokazuje, že nic nepřetéká | — |
| Render posteru | `assets/models/tools/render-poster.py` | Blender 5.3 | průhledný render v přesné kameře p=0 | — |
| Deriváty posteru | `assets/models/tools/make-poster.mjs` | Node ESM | raw PNG → 4 produkční soubory | — |
| Inspektor GLB | `assets/models/tools/inspect-glb.mjs`, `breakdown-glb.mjs` | Node ESM | inventura bez závislostí | — |
| Web modul | `js/insole-3d.js` | ES module | vykreslování, scrub, exit, dispose | — |

Co se **nepoužívá** a proč:

- `blender/render/preview_closed.png` (1,4 MB) je neprůhledný studiový render s podlahou a
  gradientovým pozadím — jako LCP obrázek nepoužitelný. Poster se proto renderuje znovu
  (`render-poster.py`) se stejnou kamerou, ale s `film_transparent = True` a skrytou podlahou;
  výsledek je průhledný a přesně slícovaný s WebGL.
- `blender/render/insole_*.gif` (1,5–5,8 MB) — GIF nepatří do LCP, animaci řeší WebGL.
- `SoleSens_insole.blend` zůstává nedotčený (git ho ignoruje přes `*.blend`).

---

## 2. Optimalizace: co se změnilo a co ne

### 2.1 Velikosti

| Fáze | Velikost | Poznámka |
| --- | --- | --- |
| Originál (Blender export) | 3 445 780 B | 100 % |
| Cíl | ≤ 1 500 000 B | zadání |
| Strop | 2 000 000 B | zadání |
| **Výsledek** | **779 128 B** | **22,6 % originálu, 52 % cíle** |

Rozpad původních 3,45 MB: geometrie 2 097 026 B (POSITION 843 252, NORMAL 843 252, TEXCOORD 93 232,
INDICES 325 290), animace 246 000 B, obrázky 961 220 B (dvě PNG normálové mapy), JSON 133 490 B.

### 2.2 Provedené zásahy

1. **Textury → 512 px WebP** (`foam_normal`, `leather_normal`): 961 220 B PNG → 168 040 B WebP.
   Normálové mapy se na obrazovce zobrazují na ~57 % šířky boxu (max ~570 px), 512 px je nad
   rozlišením, které je vidět.
2. **Odstraněna `KHR_materials_transmission`** z materiálu `mat_26` (flex PCB, faktor 0,12).
   V three.js jediný transmisivní materiál vynutí celoobrazovkový transmission render target
   každý snímek. Nahrazeno původním odstínem, `roughness` 0,36 → 0,50 (matný laminát),
   `metallic` 0. Výsledek: materiál se vykresluje jako běžný `MeshStandardMaterial`.
3. **`dedup` + `prune`**: 33 → 29 materiálů (identické materiály sloučené, vzhled shodný),
   duplicitní accessory odstraněny.
4. **Draco (`KHR_draco_mesh_compression`)** na 181 primitivech: pozice 16 bitů / mesh volume
   (~5 µm), normály 12 bitů, UV 16 bitů.

### 2.3 Co se záměrně neměnilo

- **Anime data jsou bajtově shodná s originálem.** 84 klipů, 86 kanálů, 300 klíčů, LINEAR,
  časy i hodnoty `float32` — `verify-insole.mjs` hlásí `max |Δ| = 0` na 25 800 klíčích.
  (Draco animace nekomprimuje; to je důvod, proč nebyl použit meshopt, jehož QUANTIZE metoda
  převádí rotační klíče na `int16`.)
- Žádná decimace geometrie. Draco odstranil 664 **nulových** trojúhelníků (všechny z reliéfního
  loga, jehož textová síť obsahuje degenerované plochy) — 56 349 → 55 685 tris, 70 271 → 68 693
  vrcholů. Plocha ani obrys se nemění (kontrola bounding boxů: max |Δ| = 3 µm na první i poslední
  póze).
- Logo `SoleSens` zůstává (brand prvek), žádná vrstva/komponenta nezmizela.

### 2.4 Důkaz ekvivalence

`node assets/models/tools/verify-insole.mjs` (19/19 PASS):

```
PASS  A1 clip count  — 84 vs 84
PASS  A2 channel count  — 86 channels
PASS  A3 clip names identical
PASS  A4 channel targets identical
PASS  A5 interpolation identical  — LINEAR
PASS  B1 keyframe counts/times identical  — 25800 keys compared
PASS  B2 keyframe values identical (float32 exact)  — max |delta| = 0
PASS  C1 duration / first key  — t0 0.0416666679084301 -> …, t1 12.5 -> 12.5 (300 keys/channel)
PASS  D1 start pose (frame 1)  — max |Δworld matrix| = 0.00e+0
PASS  D2 end pose (frame 300)  — max |Δworld matrix| = 0.00e+0
PASS  E1 intermediate beat poses — frames 1,50,95,100,172,215,250,290,300, max |Δ| = 0.00e+0
PASS  F1 primitive count  — 181 vs 181
PASS  F2 triangles preserved except zero-area faces — 56349 -> 55685, 664 zero-area dropped
PASS  F3 vertex count — 70271 -> 68693
PASS  F4/F5 world bounding boxes frame 1 / 300 — max |Δ| = 0.0026 mm / 0.0032 mm
PASS  G1 material appearance preserved (only PCB roughness 0.36 -> 0.5)
PASS  G2 no KHR_materials_transmission in output
PASS  G3 textures re-encoded (image/webp)
```

---

## 3. Animace: klipy, časy, transformace

- 84 klipů = 84 animovaných uzlů (Assembly + 3 vrstvy + PCB + 78 komponent).
- 86 kanálů (tři uzly mají translation i rotation), každý **300 klíčů**, `LINEAR`.
- Klíče leží přesně na snímcích 1…300 při **24 fps** → časy 0,04167 s … **12,5 s**.
- `mixer.setTime(t)` s `t = frame × 12,5 / 300` trefí vždy přesně klíč (žádná interpolace
  mezi klíči nezavádí drift).
- Ve webu se všech 86 stop sloučí do jednoho `AnimationClip` a přehraje jediná akce
  (`LoopOnce`, `clampWhenFinished`), protože všech 84 klipů sdílí stejné časové okno.

Rozsahy (z `verify`/`clip-table`):

| # | klip (uzel) | vlastnost | klíčů | rozsah (změřeno) |
| --- | --- | --- | --- | --- |
| 1 | Assembly | rotation | 300 | rotace 0° → **9,0°** (na konci 9,0° — model zůstane mírně pootočený) |
| 2 | Insole_Bottom | translation | 300 | **−60,0 mm** (dolů, snímek 53), návrat 0,0 mm |
| 3 | Insole_Midsole | translation | 300 | **−20,0 mm** (dolů, snímek 88), návrat 0,0 mm |
| 4 | Insole_Top | translation | 300 | **+210,0 mm** (nahoru, snímek 50), drží do 250, návrat 0,0 mm |
| 5 | Insole_Top | rotation | 300 | **16,0°** náklon (snímek 50–250), na konci 0,0° |
| 6 | PCB | translation | 300 | **62,6 mm** (maximum snímek 192), na konci 0,0 mm |
| 7 | PCB | rotation | 300 | **68,0°** (max), drží 32,0° mezi snímky 100–250, na konci 0,0° |

Zbývajících 79 kanálů jsou `translation` jednotlivých komponent (SMD, SOT, TP, moduly):
maximum 61–85 mm (např. `BT1.001` 84,6 mm, `SMD_00` 73,7 mm, `U1.001` 61,5 mm), návrat 0,0 mm.
Všechny vrstvy i komponenty se tedy na konci vrací do výchozí polohy; jediná trvalá změna je
**9° pootočení celé sestavy** (`Assembly`) — tak je autorovaná referenční animace a tak ji
přebírá i web (na desktopu ji překryje exit, na mobilu zůstane model na konci pootočený o 9°).

---

## 4. Beat mapa (p → snímek)

Dead zóny referenčního videa jsou stlačené; každý segment je lineární v `pAnim` i ve snímku.
**Beat tabulka je beze změny** — mění se jen okno, ve kterém se přehrává (viz §4.1).

| pAnim | snímek | čas (s) | co se děje |
| --- | --- | --- | --- |
| 0,00 | 1 | 0,042 | zavřená vložka |
| 0,16 | 50 | 2,083 | svršek se nadzvedl (210 mm), PCB se uvolnilo |
| 0,31 | 95 | 3,958 | PCB vyjelo z kapsy |
| 0,33 | 100 | 4,167 | PCB se natočilo čelem (68°) |
| 0,57 | 172 | 7,167 | komponenty se vysypaly |
| 0,72 | 215 | 8,958 | komponenty dosedly |
| 0,83 | 250 | 10,417 | PCB se vrací do kapsy |
| 0,97 | 290 | 12,083 | vrstvy zavřené |
| 1,00 | 300 | 12,500 | finální zavřená póza |

### 4.1 Animační okno (jediná změna časování)

`pAnim = (p − 0,12) / (animEnd − 0,12)`, kde `animEnd` je 0,90 (desktop) / 0,97 (mobil).
Zavřená póza tedy **drží od p = 0 do p = 0,12** a celá 300snímková sekvence se přehraje
v p 0,12 → 0,90 (desktop) / 0,12 → 0,97 (mobil). Důvod: první kapitola (`01 Zavřená.
Připravená.`) nastupuje na p = 0,16 a měla by začínat na zavřené vložce.

| beat | snímek | p desktop | p mobil |
| --- | --- | --- | --- |
| start | 1 | 0,120 | 0,120 |
| svršek nahoře | 50 | 0,245 | 0,256 |
| PCB venku | 95 | 0,362 | 0,384 |
| PCB otočené | 100 | 0,377 | 0,401 |
| komponenty vysypané | 172 | 0,565 | 0,605 |
| komponenty dosedly | 215 | 0,682 | 0,732 |
| PCB se vrací | 250 | 0,767 | 0,826 |
| zavřeno | 290 | 0,877 | 0,945 |
| konec | 300 | 0,900 | 0,970 |

Kapitoly ve `js/hero.js` (0,16–0,34 / 0,34–0,52 / 0,52–0,72 / 0,72–0,90) teď sedí na:

| kapitola | p | snímky | obsah |
| --- | --- | --- | --- |
| 01 Zavřená. Připravená. | 0,16–0,34 | 17–86 | vložka se zavřená rozjíždí, svršek se zvedá, PCB vyjíždí |
| 02 Otevírá se konstrukce. | 0,34–0,52 | 86–148 | PCB se otáčí, komponenty se sypou |
| 03 Senzory, deska, data. | 0,52–0,72 | 148–222 | plně rozložený stack, komponenty dosedají |
| 04 Zpátky do kroku. | 0,72–0,90 | 222–300 | PCB se vrací, vrstvy se zavírají |

> Pokud by frontend chtěl, aby kapitola 01 ukazovala **úplně statickou** zavřenou vložku,
> musí se `animStart` posunout na ~0,20 a celá sekvence se tím zkrátí (a zrychlí). To je
> změna jednoho čísla v `js/insole-3d.js` (`DESKTOP`/`MOBILE.animStart`), beat tabulka zůstává.

---

## 5. Choreografie

### 5.1 Desktop

| p | fáze | kamera | model |
| --- | --- | --- | --- |
| 0,000–0,120 | zavřená póza, klid | CLOSED (d = 0,937 m) | snímek 1 |
| 0,090–0,280 | dolly + pan (ease in/out) | d 0,937 → 1,584 m | snímek 1→64 |
| 0,120–0,280 | otevírání | souběžně s dolly | snímek 1→64 |
| 0,280–0,750 | **EXPLODED**, plně rozloženo | d = 1,584 m | snímek 64→243 |
| 0,750–0,900 | návrat kamery | d 1,584 → 0,937 m | snímek 243→300 |
| **0,900–1,000** | **exit** — model odchází z kompozice | beze změny | snímek 300 |

Výškový „floor“ (§6.2) může dolly mírně předsadit, když svršek roste rychleji než interpolace —
nikdy ale model nevytlačí z obrazu.

### 5.2 Mobil

| p | fáze | kamera |
| --- | --- | --- |
| 0,000–0,120 | zavřená póza | CLOSED (d = 0,914 m) |
| 0,090–0,280 | dolly + pan | d 0,914 → 1,537 m |
| 0,280–0,780 | **EXPLODED**, vejde se do boxu | d = 1,537 m |
| 0,780–0,950 | návrat | d 1,537 → 0,914 m |
| 0,950–1,000 | drží zavřenou pózu, **žádný exit** | 0,914 m |

Model **nikdy neopustí svůj box** — žádná translace, rotace ani změna opacity se v mobilu
neaplikuje. Mění se jen vzdálenost a look-at kamery.

---

## 6. Kamera

Perspektivní kamera odvozená ze studiové kamery v `.blend` (azimut i elevace). **Směr kamery je
konstantní** — model se během sekvence neotáčí; hýbe se jen vzdálenost a look-at (dolly + pan).

| parametr | hodnota |
| --- | --- |
| azimut | `0,902 rad` (51,7°) — shodný se studiovou kamerou |
| elevace | `0,557 rad` (31,9°) — shodná se studiovou kamerou |
| vertikální FOV | `26°` (≈ 49 mm, dlouhý objektiv — blízko ortografické předloze) |
| near / far | 0,05 / 8 m |
| cíl (look-at) | `right·u + up·v` |
| pozice | `cíl + dir × d`, `dir = (cos az · cos el, sin el, sin az · cos el)` |
| časová složka | **žádná** — kamera je čistá funkce `p` |

### 6.1 Dva stavy a jejich prolnutí

**CLOSED** (p = 0, shoda s Figmou — nemění se):

| | u | v | d |
| --- | --- | --- | --- |
| desktop (999 × 785) | 0,0146 | 0,0638 | **0,9374 m** |
| mobil (470 × 360) | 0,0146 | 0,0638 | **0,9142 m** |

**EXPLODED** (počítá se při načtení a při každém resize z reálné geometrie a reálného viewportu):

| viewport | u | v | d | dolly |
| --- | --- | --- | --- | --- |
| 1440 × 900 | 0,1724 | 0,1425 | **1,5840 m** | +69 % |
| 1440 × 800 | 0,1724 | 0,1375 | 1,5840 m | +69 % |
| 1280 × 720 | 0,1724 | 0,1380 | 1,5840 m | +69 % |
| 1024 × 768 | 0,1724 | 0,1517 | 1,5839 m | +69 % |
| 768 × 1024 | 0,1989 | 0,2106 | 1,8023 m | +92 % |
| 390 × 844 (mobil) | −0,0973 | 0,0964 | 1,5374 m | +68 % |
| 1440 × 600 | 0,1966 | 0,0518 | 1,7836 m | +90 % |

Prolnutí (ease in/out, obojí `smoothstep`):

```
openD   = smoothstep((p − 0,09) / 0,19)     // dolly
openPan = smoothstep((p − 0,09) / 0,19)     // look-at
out     = smoothstep((p − 0,75) / 0,15)     // návrat (mobil 0,78 / 0,17)
keep    = 1 − out
d = closed.d · (exploded.d / closed.d)^(openD · keep)      // log-interpolace
u = lerp(closed.u, exploded.u, openPan · keep)
v = lerp(closed.v, exploded.v, openPan · keep)
```

### 6.2 Jak se počítá EXPLODED stav

1. Při načtení se model projede **každý 4. snímek** (75 vzorků + snímek 300). Pro každý vzorek
   se vezme 8 rohů bounding boxu každého z 83 meshů, transformuje se maticí uzlu a sjednotí do
   jednoho **world-space AABB celé sestavy** (`sampleExplodedBox`). Cena ≈ 5 ms, jednou.
2. `fitTarget()` změří **viditelnou část canvasu** = průnik boxu média s viewportem, odečte
   požadovanou 4% rezervu na každé straně a zvolí cílový střed: horizontálně střed této oblasti
   **clampnutý do pásma 0,60–0,68 šířky viewportu** (aby model nekolidoval s textem vlevo),
   vertikálně její střed.
3. `solveRig()` iterativně (40 kroků) hledá `{d, u, v}` tak, aby se projekce AABB vešla do
   cílového obdélníku (NDC) a byla na něm vycentrovaná. Cena ≈ 0,03 ms, při každém resize.
4. Při každé změně `p` se navíc spočítá **výškový floor**: skutečná póza v daném snímku se změří
   a pokud by její projekce přetekla přes 4% rezervu nahoře/dole, vzdálenost se zvětší.
   To je pojistka pro rychlý zdvih svršku (snímky 20–50), kterou by ručně laděná křivka
   nestihla. Horizontální přetečení se **nezajišťuje** — zavřená vložka má podle Figmy
   přesahovat pravý okraj.

Nic z toho není závislé na 1440 px: při 1280 × 720, 1024 × 768, 768 × 1024, 1440 × 800
i 1440 × 600 se kamera přepočítá a otevřený stav zůstane uvnitř.

Kalibrace CLOSED na Figmu (změřeno z exportů `24:7472` a `12:6759`):

| | desktop 999 × 785 | mobil 470 × 360 |
| --- | --- | --- |
| šířka siluety | **57,2 %** boxu | **57,2 %** |
| střed X / Y | **51,3 %** / **60,1 %** | **51,3 %** / **60,1 %** |
| výška siluety | 44,9 % (Figma crop 38,2 %) | 46,1 % |

Výška se rozchází o ~7 procentních bodů: Figma obrázek (`preview_closed-removebg-preview`) je
ořezávka, jejíž poměr stran (1,91) neodpovídá skutečné projekci modelu (1,70). Prioritu jsem dal
**šířce a středu** — ty určují kompozici.

### 6.3 Render posteru

`render-poster.py` postaví do scény perspektivní kameru přesně podle
`assets/models/tools/poster-camera.json` (pozice `[0.4839, 0.5497, 0.5888]`,
cíl `[-0.0095, 0.0541, -0.0355]` v metrech, FOV 26°, `sensor_fit = VERTICAL`, lens 51,98 mm),
skryje `Floor`, zapne
`film_transparent` a vyrenderuje 2100 × 1650 s alfou. Poster je proto s canvasem
**pixelově slícovaný** při p = 0.

---

## 7. Exit (jen desktop)

Řízen `e = smoothstep(clamp((p − 0,90) / 0,10))`, aplikováno na kořenovou skupinu
(`root`, nadřazená `gltf.scene`), **kamera se nehýbe**:

```
root.position = right·(0,42·e) + dir·(0,34·e) + up·(0,06·e)   // doprava, dozadu, mírně nahoru
root.rotation = (0,12·e, −0,50·e, 0,10·e)                    // mírné natočení
root.scale    = 1 − 0,24·e                                   // zmenšení
opacity všech materiálů = 1 − e                               // průhlednost → 0
opacity kontaktu (ShadowMaterial) = 0,34 · min(envelope, (1 − e)²)
castShadow vrhaných vrstev = e < 0,55                        // stín úplně zmizí
```

Kontaktní stín se během exitu vypíná **rychleji než model** (kvadrát + vypnutí vrhání stínu),
aby po modelu nezůstala černá skvrna u pravého okraje.

`materials.transparent = true` je nastaveno už při načtení (jeden překlad shaderu), aby se
během scrollu nic nepřekompilovávalo. Při `e = 0` se všechny hodnoty vrací na identitu —
animace je plně reverzibilní.

---

## 8. `prefers-reduced-motion`

- Modul čte `matchMedia('(prefers-reduced-motion: reduce)')` (nebo `options.reducedMotion`).
- Vrací `api.reducedMotion` (bool) a průběžně ho aktualizuje při změně systémového nastavení.
- Když je aktivní: snímek je vždy **1** (zavřená póza), exit se neaplikuje, žádný dolly.
  WebGL tedy jen staticky vykreslí zavřenou vložku.
- **Frontend**: při `reducedMotion === true` nezapínat pinning ani scrub; nechat hero plynule
  odscrollovat, `setProgress` volat s `0` (nebo vůbec).

---

## 9. Výkon

| nastavení | desktop | mobil |
| --- | --- | --- |
| DPR | `min(devicePixelRatio, 2)` | `min(devicePixelRatio, 1.5)` |
| shadow map | 2048², `PCFSoftShadowMap` | 1024² |
| stíny vrhají | `Insole_Top`, `Insole_Midsole`, `Insole_Bottom`, `PCB` | stejné |
| geometrie | 83 meshů / 181 primitiv / 56 349 tris | stejné |
| draw calls | 181 objektů na snímek + stínový průchod (naměřeno 544 GL draw callů/snímek v Chromium/ANGLE) | stejné |
| GLB | 779 KB (Draco) | stejné |
| Draco dekodér | 58 KB wrapper + 192 KB wasm (unpkg, cachuje se) | stejné |
| poster (LCP) | 900 w = 15 KB / 1800 w = 36 KB | 450 w = 6 KB |

- `renderer.setSize(w, h, false)` — CSS velikost vlastní layout, modul nikdy nemění CSS box.
- `ResizeObserver` na canvasu; překresluje se **jen** při změně `p`, změně velikosti nebo
  návratu do viewportu.
- `IntersectionObserver` (rootMargin 100 px) pauzuje render mimo obrazovku;
  `api.setActive(false)` umí totéž ručně.
- Měřeno v Chromium (Metal ANGLE) na 1440 × 900: každý krok scrubu se stihne v jednom
  snímku (medián 16,6 ms včetně čekání na rAF, p95 20,9 ms), bez zasekávání.
- Ověření kamery: při načtení 75 vzorků × 664 rohů ≈ 5 ms (jednou); výškový floor při každé
  změně `p` ≈ 0,1 ms (664 transformací + 22 kroků bisection); řešení EXPLODED stavu při
  resize ≈ 0,03 ms. Měřeno ve stejném Chromiu.
- `toneMappingExposure = 0,94` — doladěno tak, aby barva horní plochy odpovídala posteru
  (poster #bcb4aa vs. canvas #c6bdae před korekcí).
- `dispose()` uvolní geometrie, materiály, textury, PMREM prostředí, observery i renderer
  (`forceContextLoss`), a vrátí poster.

---

## 10. Nástroje (reprodukce)

Závislosti (repo neobsahuje `node_modules`, skripty se pouští z adresáře s nimi):

```bash
npm i @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 draco3d sharp
```

```bash
# 1) optimalizace (zdroj → produkční GLB)
INOVASOLE_ROOT=$PWD node assets/models/tools/optimize-insole.mjs

# 2) důkaz ekvivalence (19 kontrol, exit code 1 při chybě)
INOVASOLE_ROOT=$PWD node assets/models/tools/verify-insole.mjs

# 3) kalibrace kamery + zápis poster-camera.json + kontrola, že nic nepřetéká
INOVASOLE_ROOT=$PWD node assets/models/tools/frame-analysis.mjs

# 4) poster: Blender render (na kopii .blend, s texturami ve stejné složce)
/Applications/Blender.app/Contents/MacOS/Blender -b /tmp/poster.blend \
  --python assets/models/tools/render-poster.py -- /tmp/poster-out

# 5) poster: 4 produkční soubory
INOVASOLE_ROOT=$PWD node assets/models/tools/make-poster.mjs /tmp/poster-out/insole-poster-raw.png
```

Inventura bez závislostí: `node assets/models/tools/inspect-glb.mjs <soubor.glb>`.

---

## 11. Kontrakt pro frontend

### 11.1 Import a inicializace

```js
import { initInsole3D } from './js/insole-3d.js';

const insole = await initInsole3D({
  canvas: document.getElementById('insole-canvas'),
  poster: document.getElementById('insole-poster'),
  breakpoint: isMobile ? 'mobile' : 'desktop',
});
insole.setProgress(0);
```

Import mapa (three.js r169 je vendorovaný lokálně, **musí** být na stránce před modulem):

```html
<script type="importmap">
{ "imports": {
  "three": "./js/vendor/three/build/three.module.min.js",
  "three/addons/": "./js/vendor/three/examples/jsm/"
} }
</script>
```

Draco dekodér se načítá z `js/vendor/three/examples/jsm/libs/draco/gltf/` (výchozí hodnota
`DEFAULT_DRACO_PATH` v modulu). Za běhu neexistuje žádný požadavek na CDN.

Vrací: `setProgress(p)`, `resize()`, `dispose()`, `setActive(bool)`, `ready` (bool),
`reducedMotion` (bool), `breakpoint` (`'desktop' | 'mobile'`), `error` (string|null)
a `measure(p)` — QA helper, který vrátí projekci modelu v daném `p`
(`{ box, pct, visible, clip, distance, u, v, frame, open }`), aniž by změnil vykreslený snímek.
Používá se pro automatické testy rámování (`node tools/measure.mjs`).

### 11.2 Přesné kalibrační konstanty (z Figmy)

**Desktop — hero 1440 × 900**

| | px | % z hero |
| --- | --- | --- |
| left | **691,146** | 47,9963 % |
| top | **−68** | −7,5556 % |
| width | **999** | 69,3750 % |
| height | **785** | 87,2222 % |

**Mobil — hero 390 × 900** (šířka 390, výška prvního bloku v Figmě 900)
 
| | px | % z hero (390 × 900) |
| --- | --- | --- |
| left | **−56** | −14,3590 % |
| top | **326** | 36,2222 % |
| width | **470** | 120,5128 % |
| height | **360** | 40,0000 % |

Pro `100svh` layout (např. 390 × 844) drž box na stejných **px** (left −56, top 326, 470 × 360) —
procenta se pak počítají z 844 (−14,36 % / 38,63 % / 120,51 % / 42,65 %). Rozhodující je, že
canvas má v obou případech **470 × 360 px** a jeho levý okraj je 56 px vlevo od viewportu.

Box se **nesmí** re-layoutovat jinak (jiný poměr stran = jiné rámování). Pokud se box v
responzivním layoutu proporcionálně zmenšuje, zachovejte poměr 999 : 785 (desktop) a
470 : 360 (mobil); modul si aspect přepočítá sám.

### 11.3 Značkování

```html
<div class="hero-insole">                 <!-- position:absolute; left/top/width/height dle tabulky -->
  <img id="insole-poster" class="insole-poster" alt=""
       src="assets/models/insole-poster.webp"
       srcset="assets/models/insole-poster-450.webp 450w,
               assets/models/insole-poster.webp 900w,
               assets/models/insole-poster-1800.webp 1800w"
       sizes="(max-width: 767px) 470px, 999px" />
  <canvas id="insole-canvas" class="insole-canvas"></canvas>
</div>
```

CSS, které patří frontendu (modul sám nastavuje jen `opacity`):

```css
.hero-insole { position: absolute; pointer-events: none; }   /* box dle tabulky výše */
.insole-poster,
.insole-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.insole-poster { object-fit: contain; transition: opacity .45s ease; }
.insole-canvas { opacity: 0; transition: opacity .45s ease; }
```

- Canvas i poster mají být **pod** textem hero sekce (`z-index`) a `pointer-events: none`.
- Poster musí zůstat v DOM i po načtení (modul ho jen zprůhlední) — je to fallback pro
  context loss a pro `dispose()`.

### 11.4 Scroll

```js
const p = clamp01(-heroRect.top / (hero.offsetHeight - innerHeight)); // 0 → 1
insole.setProgress(p);
```

- `p` = 0 na začátku připnuté sekce, 1 na konci. Modul sám rozhoduje, co která část znamená
  (desktop: 0–0,12 zavřená póza, 0,12–0,90 animace, 0,90–1 exit; mobil: 0–0,12 zavřená póza,
  0,12–0,97 animace, zbytek klid).
- Doporučená délka scrollu: desktop ~250–300 vh, mobil ~180–220 vh (delší = pomalejší, jemnější).
- `setProgress` je idempotentní a levný (jeden requestAnimationFrame na změnu).
- Při odchodu ze sekce (nebo když je hero mimo viewport) volejte `insole.setActive(false)` —
  modul to jinak řeší sám přes IntersectionObserver.

### 11.5 Chování při chybách

| situace | `ready` | `error` | co je vidět |
| --- | --- | --- | --- |
| WebGL chybí | `false` | `'no-webgl'` | poster (canvas se vůbec nezobrazí) |
| GLB se nenačte (síť, 404) | `false` | `'model-load-failed'` | poster |
| ztráta GL kontextu | `false` | `'context-lost'` | poster; po `webglcontextrestored` se canvas vrátí |
| chyba při renderu | `false` | `'render-failed'` | poster |
| vše v pořádku | `true` | `null` | canvas (poster se plynule vypne) |

Modul nikdy nevyhazuje výjimku z `initInsole3D`, nikdy nekončí v nekonečném „loading“ a
nepíše do konzole.

### 11.6 Úklid

```js
insole.dispose();   // při odchodu na jinou stránku (SPA) nebo při zničení sekce
```

`dispose()` uvolní kontext; canvas se pak **nesmí** znovu použít pro novou instanci
(vytvořte nový element).

---

## 12. Známá omezení

1. **Výška siluety** je o ~7 procentních bodů větší než u Figma obrázku (44,9 % vs. 38,2 %).
   Šířka (57,2 %) i střed (51,3 % / 60,1 %) sedí přesně. Důvod: Figma asset je ořezávka
   s jiným poměrem stran, než má skutečná projekce modelu.
2. **Dolly +69 % (desktop) / +68 % (mobil)** mezi zavřeným a rozloženým stavem. Zavřený model
   drží velikost z Figmy; rozložený stack je 2,5× vyšší, takže se kamera musí vzdálit, aby se
   vešel. Kompromis by znamenal menší zavřenou vložku, než určuje design.
3. **Zavřená vložka záměrně přetéká pravý okraj** (p 0–0,12 a znovu ~0,87–0,90). Je to
   kompozice z Figmy — obrázek `preview_closed-removebg-preview` je v rámci 24:7472 také
   uříznutý. Není to regrese ani chyba rámování; otevřený stav se naopak vejde celý.
4. **EXPLODED stav se počítá z world-space AABB**, takže je konzervativní: nejširší okamžik
   sekvence zaplní ~92 % povolené plochy, protože AABB obsahuje i prázdné rohy diagonální
   sestavy. Těsnější (až +15 % velikosti) by byl fit na konvexní obal rohů jednotlivých dílů —
   vědomě jsem zůstal u AABB podle zadání.
5. **Kamera má konstantní azimut i elevaci.** Během sekvence se tedy model neotáčí; „pohyb
   kamery“ je pouze dolly + pan. Kdyby designér chtěl i rotaci, stačí do `RIG` přidat třetí
   stav s jiným azimutem a prolnout ho stejně jako `u`/`v`/`d`.
6. **Odstraněná transmise** — flex PCB už není průsvitný (faktor byl 0,12, rozdíl je minimální),
   `roughness` 0,36 → 0,50.
7. **Normálové mapy 512 px** — mikrorelief je o něco měkčí než ve Blender renderu (viditelné
   jen při zvětšení).
8. **664 nulových trojúhelníků** odstraněných Dracem (logo). Neviditelné, ale je to jediná
   změna geometrie.
9. **Poster nemá kontaktní stín** (render je s průhledným pozadím a skrytou podlahou), zatímco
   WebGL canvas má jemný měkký stín. Při přechodu se stín objeví — je to záměrné, stín v 3D
   drží model „na zemi“.
10. **Obnovení po ztrátě kontextu** závisí na tom, zda prohlížeč událost `webglcontextrestored`
   pošle. Pokud ne, zůstane vidět poster (bez chyby).
11. **84 animačních klipů se slévá podle jmen uzlů** (jedinečná jména v GLB). Pokud by někdo
   v budoucnu přejmenoval uzly duplicitně, stopy by se navázaly špatně.
12. **Přesnost kvantizace**: pozice 16 bitů (~5 µm), normály 12 bitů. Bounding boxy se liší
   max. o 3 µm — pod hranicí měřitelnosti na obrazovce.
13. Drobná odchylka odstínu mezi posterem a canvasem (cca 4 % jasu), korigovaná expozicí 0,94.

---

## 13. Co ještě musí udělat orchestrátor

- `docs/asset-inventory.md` a `docs/progress.md` jsou mimo vlastnictví 3D specialisty —
  doplnit odkazy na `assets/models/*`, `js/insole-3d.js` a tento dokument.
- Frontend: napojení `initInsole3D` do hero sekce dle §11, včetně pinningu a textů.
- Reviewer: ověřit chování na skutečném zařízení (M-series Mac, iPhone) — framing a výkon
  byly měřeny v Chromium (Metal ANGLE) na 1440 × 900 a 390 × 844.
