# Copy — SoleSens / InovaSole

Czech-first website copy. English column is written for the future language switcher, not translated word-for-word — same structure, same length, same tone.

Owner: copywriter · Branch: `dev` · Structure: Figma `Page 1` (`24:7461`, `24:7481`, `24:7501`, `24:7520`, `35:89`, `24:7547`, `12:7067`, `12:7156`, `12:7236`, `12:7301`) · Facts aligned with `docs/product.md` v1.0 (30 Nov 2026).

---

## 0. How to read this document

**Provenance markers**

| Marker | Meaning |
|---|---|
| `[F]` | Wording or structure from Figma. |
| `[R]` | Verified in `docs/product.md` (researcher, source-backed). |
| `[N]` | New copy, no factual claim. |
| `[DOPLNIT: …]` | Number or fact pending. **Never publish this bracket.** |
| `[OVĚŘIT]` | Wording is safe, the underlying fact needs confirmation before launch. |

**Rules applied**

- Vykání, consistently. No exclamation marks. No superlatives.
- Claims describe **measurement**, never therapy, diagnosis or injury prevention.
- Present tense = prototype today. `Plánujeme` / `v návrhu` = not built yet.
- Every number carries a source. Unconfirmed numbers are placeholders, not estimates.
- Czech typography: non-breaking space after single-letter prepositions (`v`, `k`, `s`, `z`, `o`, `u`, `a`, `i`), `„text“`, `–` with spaces, `30 %` with a space.
- Tagline is written **without** a final period in the logo lockup, **with** a period in running text.

**i18n key convention** — `page.section.element` (`home.hero.subline`). Every CZ string below has one EN string at the same key, same order. No string is added or removed between languages.

**Three number traps, read before writing markup**

1. **128** = addressable intersections in the PCB design (16 rows × 8 columns). It is **not** the number of sensors physically in the insole.
2. **5** = pressure zones in the current data path. This is what the app actually receives today.
3. **30** does not exist anywhere. It was in Figma; the researcher found no source. Do not use it.

---

## 1. Length limits (what fits in Figma)

Type scale and text-box widths from the frames, converted to character budgets. Exceeding a budget breaks the layout; it is not a style preference.

| Element | Figma style | Max chars | Lines |
|---|---|---|---|
| Wordmark (H1) | 96–168 px | 10 | 1 |
| Tagline | 24–32 px | 32 | 1 |
| Hero subline | 20 px / 400 px box | 100 | 2 |
| Eyebrow (`01 — …`) | 11 px, uppercase | 26 | 1 |
| H1 display (`KDO / JSME`) | 150 px | 12 per line | 2 |
| H2 section | 42–46 px | 55 | 2 |
| H2 large (story / team) | 54–96 px | 34 | 2 |
| Lead | 21 px / 470–560 px | 150 | 3 |
| Body | 17 px / 460 px | 180 | 4 |
| Small body | 12.5–13 px / 430 px | 150 | 3 |
| Card title | 25–30 px | 40 | 2 |
| Card body | 12 px / 300 px | 130 | 4 |
| Stat value | 38–58 px | 4 | 1 |
| Stat label | 9–10 px, uppercase | 24 | 2 |
| Timeline title | 25 px | 32 | 1 |
| Timeline body | 12.5 px | 150 | 3 |
| Quote | 19 px | 90 | 3 |
| Caption / credit | 8.5 px, uppercase | 45 | 1 |
| Button | 12–16 px | 24 | 1 |
| Form label | 8–11 px, uppercase | 14 | 1 |
| Field message | 11 px | 80 | 2 |
| Nav item | 32 px (overlay) | 10 | 1 |

Czech runs 10–20 % longer than English. Budgets are CZ-first; EN fits whenever CZ fits.

---

## 2. Shared components

### Navigation — `nav.*`

| Key | CZ | EN | Limit |
|---|---|---|---|
| `nav.home` | Domů | Home | 10 |
| `nav.about` | O nás | About | 10 |
| `nav.prototype` | Prototyp | Prototype | 10 |
| `nav.team` | Tým | Team | 10 |
| `nav.contact` | Kontakt | Contact | 10 |

Figma’s nav is English; the CZ build is natively Czech. The EN version restores Figma’s labels. File names may stay as they are.

### Footer — `footer.*`

- **H2** `footer.title` · 40 px · max 24
  - CZ: „Pojďme se spojit.“
  - EN: “Let’s connect.”
- **Email** `footer.email` · 22 px: `contact@inovasole.com` (both)
- **Location** `footer.location` · 14 px
  - CZ: „Ostrava, Česká republika“ · EN: “Ostrava, Czech Republic”
- **Links** `footer.instagram` / `footer.github`
  - `Instagram` · `GitHub` — GitHub URL is `[DOPLNIT: URL GitHubu]`, do not invent one.
- **Status line** `footer.status` · 12 px
  - CZ: „SoleSens je prototyp ve vývoji.“
  - EN: “SoleSens is a prototype in development.”
- **Legal** `footer.legal` · 12 px
  - CZ: „© 2026 InovaSole. Všechna práva vyhrazena.“
  - EN: “© 2026 InovaSole. All rights reserved.”

### Global buttons

| Key | CZ | EN | Use |
|---|---|---|---|
| `btn.prototype` | Prohlédnout prototyp | View the prototype | primary |
| `btn.contact` | Napsat týmu | Talk to the team | secondary |
| `btn.submit` | Odeslat zprávu | Send message | form |
| `btn.read` | Přečíst článek | Read the article | press |

One primary button per viewport. Secondary is a text link with an arrow, not a second filled button.

---

## 3. Home — `home.*`

### 3.1 Hero (frame `24:7461`)

Copy sits in the **left column only** (Figma x 134–640). The model occupies x 720→. Nothing else goes over the insole.

- **Eyebrow** `home.hero.eyebrow` · 11 px · max 26
  - CZ: „PROTOTYP VE VÝVOJI — OSTRAVA“
  - EN: “PROTOTYPE IN DEVELOPMENT — OSTRAVA”
- **Wordmark** `home.hero.wordmark` · H1, 96 px · max 10
  - CZ/EN: `SoleSens`
- **Tagline** `home.hero.tagline` · 24–32 px · max 32
  - CZ: „Svoboda v každém kroku.“
  - EN: “Freedom in every step.”
- **Subline** `home.hero.subline` · 20 px · max 100
  - CZ: „Chytrá běžecká vložka, která měří tlak pod chodidlem a ukazuje, jak skutečně běháte.“
  - EN: “A smart running insole that measures pressure under your foot and shows how you actually run.”
- **Primary CTA** `home.hero.cta`
  - CZ: „Prohlédnout prototyp“ · EN: “View the prototype”
- **Secondary CTA** `home.hero.cta2`
  - CZ: „Napsat týmu“ · EN: “Talk to the team”

Copy note: no “next generation”, no “revolution”. The subline names the measurement, which is the one thing the prototype demonstrably does.

### 3.2 01 — Kdo jsme (frame `24:7481`)

- **Eyebrow** `home.who.eyebrow`
  - CZ: „01 — KDO JSME“ · EN: “01 — WHO WE ARE”
- **H2, line 1** `home.who.title1` · 42 px · max 30
  - CZ: „Nápady se nepostaví samy.“ · EN: “Ideas don’t build themselves.”
- **H2, line 2** `home.who.title2`
  - CZ: „My je stavíme.“ · EN: “We make them happen.”
- **Body** `home.who.body` · 17 px · max 180
  - CZ: „Jsme čtyři studenti z Ostravy. Vyvíjíme ohebné senzory, firmware a aplikaci, která z naměřených dat udělá srozumitelnou informaci.“
  - EN: “We are four students from Ostrava. We build flexible sensors, firmware and an app that turns raw readings into something you can read.”
- **Stats** `home.who.stat1–3` · value 38 px, label 10 px

| Value | CZ label | EN label | Source |
|---|---|---|---|
| 04 | členové týmu | team members | `[F]` `[R]` |
| 02 | ocenění | awards won | `[R]` — Cena publika + Cena Sport & Tech |
| 2026 | národní finále | national final | `[R]` — 23. 4. 2026, Praha |

Third stat replaces Figma’s “2024 where it started”. The 2024 date is not documented; the final is.

### 3.3 02 — Vize (frame `24:7501`)

- **Eyebrow** `home.vision.eyebrow`
  - CZ: „02 — NAŠE VIZE“ · EN: “02 — ABOUT OUR VISION”
- **H2** `home.vision.title`
  - CZ: „Myslet dál,“ / „než co existuje.“
  - EN: “Think beyond” / “what exists.”
- **Body** `home.vision.body` · 17 px · max 180
  - CZ: „Zpochybňujeme zaběhnuté postupy a hledáme jiné cesty. Ne proto, že je to efektní, ale protože některé problémy si žádají jiný přístup.“
  - EN: “We question the obvious approach and look for another one. Not because it looks clever, but because some problems need a different answer.”
- **Proof strip** `home.vision.proof1–4` · value 30 px, label 10 px

| Value | CZ label | EN label | Source |
|---|---|---|---|
| Solve for Tomorrow | 2025–26 | 2025–26 | `[R]` |
| 4. místo celkově | národní finále 2026 | national final 2026 | `[R]` `[OVĚŘIT]` — press only |
| 2× | Cena publika a Sport & Tech | Public Award and Sport & Tech | `[R]` |
| Blesk | celostátní tisk | national press | `[R]` |

Evidence, not decoration. Do not enlarge it into a headline and do not add awards that are not on this list.

### 3.4 03 — Prototyp (frame `24:7520`)

- **Eyebrow** `home.proto.eyebrow`
  - CZ: „03 — PROTOTYP“ · EN: “03 — PROTOTYPE”
- **H2** `home.proto.title`
  - CZ: „Technologie,“ / „která jde s vámi.“
  - EN: “Technology that” / “moves with you.”
- **Body** `home.proto.body` · 17 px · max 180
  - CZ: „Vyvíjíme SoleSens – chytrou vložku, která spojuje hardware, software a data. Ne koncept na papíře, ale prototyp, který měří.“
  - EN: “We are building SoleSens — an insole that joins hardware, software and data. Not a concept on paper, but a prototype that measures.”
- **Label** `home.proto.state` · 9 px, uppercase
  - CZ: „CO FUNGUJE TEĎ“ · EN: “WHAT WORKS NOW”
- **Three items** `home.proto.item1–3`: title 17 px (max 28), body 11 px (max 60)

| # | CZ title | CZ body | EN title | EN body |
|---|---|---|---|---|
| 01 | Flexibilní elektronika | FSR matice, IMU a ESP32-C3 na ohebné desce. | Flexible electronics | FSR matrix, IMU and ESP32-C3 on a flexible board. |
| 02 | Bluetooth LE | Vložka a telefon se spojují bez kabelu. | Bluetooth LE | Insole and phone connect without a cable. |
| 03 | Prototyp aplikace | Tlaková mapa, kadence a doba kontaktu. | App prototype | Pressure map, cadence and contact time. |

No numbers in this block on purpose. “128” belongs on the Prototype page where it can be explained as a design figure.

### 3.5 04 — Média a ocenění (frame `35:89`)

- **Eyebrow** `home.press.eyebrow`
  - CZ: „04 — MÉDIA A OCENĚNÍ“ · EN: “04 — PRESS & AWARDS”
- **H2** `home.press.title` · 46 px · max 24
  - CZ: „Napsali o nás.“ · EN: “They wrote about us.”
- **Press card** `home.press.*`
  - Source · 9.5 px: `BLESK.CZ — 13. 6. 2026`
  - Headline · 30 px · max 120 (2 lines):
    - CZ (published title, normalised quotes): „Zachráníme kolena! Studenti z Ostravy vymysleli ‚mluvící‘ boty na běh“
    - EN: keep the Czech title as the citation; caption in English: “Blesk.cz, 13 June 2026 — a feature on the student team and their sensor-equipped running shoes.”
  - Pull quote · 16 px · max 140 (complete sentence, no truncation):
    - CZ: „Díky tomu budou moci za běhu upravovat techniku běhu i došlapu.“
    - Attribution · 8.5 px: `— VIKTOR GAJDA PRO BLESK, 13. 6. 2026`
  - Link: „Přečíst článek“ · `[DOPLNIT: URL článku]`
  - Photo credit · 8.5 px: `FOTO: BLESK / MICHAL CHARBULÁK`
- **Awards row** `home.press.award1–2`
  - „Cena publika — Praha, duben 2026“
  - „Cena Sport & Tech — Praha, duben 2026“

Do not extend the quote. If the longer version is ever used, the cut must be marked with an ellipsis and the source dated — it continues into watch data and health goals, which we do not claim.

### 3.6 Footer CTA (frame `24:7547`)

Shared footer (§2), optionally with one line above:

- CZ: „Máte otázku, nápad nebo jen zvědavost? Napište nám.“
- EN: “A question, an idea, or just curiosity? Write to us.”

---

## 4. O nás — `about.*` (frame `12:7067`)

### 4.1 Hero

- **Eyebrow** `about.hero.eyebrow`
  - CZ: „01 — O NÁS“ · EN: “01 — ABOUT US”
- **H1** `about.hero.title` · 150 px
  - CZ: „KDO“ / „JSME.“ · EN: “WHO” / “WE ARE.”
- **Lead** `about.hero.lead` · 21 px · max 150
  - CZ: „Čtyři studenti z Ostravy. Jedna zarputilá myšlenka: dostat skutečné snímání do běžecké boty – tak, aby v ní hardware nebylo cítit.“
  - EN: “Four students from Ostrava. One stubborn idea: put real sensing inside a running shoe — without making it feel like hardware.”
- **Sub** `about.hero.sub` · 13 px · max 150
  - CZ: „Začínali jsme na studentském workshopu Samsungu. Dnes navrhujeme ohebné desky, píšeme firmware a stavíme aplikaci.“
  - EN: “We started at a Samsung student workshop. Today we design flexible boards, write firmware and build the app.”
- **Result card** `about.hero.result`
  - Value 86 px: `4.` · Label 9 px: „CELKOVĚ — SOLVE FOR TOMORROW 2026“
  - Detail 11 px: „Cena publika / Cena Sport & Tech / Praha, duben 2026“
  - Badge 7.5 px: „DVAKRÁT OCENĚNO V PRAZE“ `[OVĚŘIT]`

No European-round badge. The team placed 4th and won two awards; the rules nominate national winners, and no nomination is documented. See §11.

### 4.2 02 — Příběh

- **Eyebrow** `about.story.eyebrow`
  - CZ: „02 — PŘÍBĚH“ · EN: “02 — THE STORY”
- **H2** `about.story.title` · 54 px
  - CZ: „Od sprintu“ / „k prototypu.“ · EN: “From a sprint” / “to a prototype.”
- **Sub** `about.story.sub` · 13 px · max 150
  - CZ: „Prototypy, mrtvé desky, jedno národní finále – a spousta lekcí, které se do žádné prezentace nevešly.“
  - EN: “Prototypes, dead PCBs, one national final — and a lot of lessons that never made it into a slide deck.”

**Timeline**

| Date | CZ title | CZ body | EN title | EN body |
|---|---|---|---|---|
| 2025 | Jeden workshop. Jeden nápad. | Studentský workshop Samsungu. První náčrty chytré vložky – pěna, izolepa a hodně optimismu. | One workshop. One idea. | A Samsung student workshop. The first sketches of a smart insole — foam, tape and a lot of optimism. |
| 2025–26 | Od slidů ke schématům. | Naučili jsme se KiCad, objednali ohebné desky, pár jich spálili a začali psát vlastní firmware. | From slides to schematics. | We learned KiCad, ordered flex PCBs, burned a few boards and started writing our own firmware. |
| 04/2026 | Praha, národní finále. | 4. místo celkově. Cena publika. Cena Sport & Tech. | Prague, national final. | 4th overall. Public Award. Sport & Tech Award. |
| dnes | Stavíme dál. | 128 adresovatelných bodů v návrhu desky, pět tlakových zón v datech, BLE a aplikace. Další revize je na stole. | Still building. | 128 addressable points in the board design, five pressure zones in the data, BLE and an app. The next revision is on the bench. |

**Date risk.** Figma says `10/2024` and `2025`. The 2024 date is not documented anywhere; the documented workshop is October 2025. Do not ship `10/2024` until the team confirms it. If they do, restore it and keep the rest unchanged.

### 4.3 Mise

- **H2** `about.mission.title` · 42 px · max 24
  - CZ: „Naše mise“ · EN: “Our mission”
- **Lead** `about.mission.lead` · 17 px · max 180
  - CZ: „Chceme, aby každý běžec viděl, co se pod jeho chodidlem skutečně děje. Ne odhady, ale vlastní naměřená data – srozumitelně a včas.“
  - EN: “We want every runner to see what is actually happening under their foot. Not estimates, but their own measured data — clearly and in time.”
- **Body** `about.mission.body` · 17 px · max 180
  - CZ: „Proto děláme hardware, firmware i aplikaci jako jeden celek. Když se změní jedno, musí držet i druhé.“
  - EN: “That is why we build the hardware, the firmware and the app as one piece. Change one, and the others have to hold.”
- **Three principles** `about.mission.p1–3` (label 12 px)

| CZ | EN |
|---|---|
| Měřit, ne hádat. | Measure, don’t guess. |
| Vysvětlit, ne zahlcovat. | Explain, don’t flood. |
| Nosit, ne řešit. | Wear it, don’t manage it. |

No medical wording in this section (see §11).

### 4.4 Quote band

- **Quote** `about.quote` · 19 px · max 90
  - CZ: „Nápady se nepostaví samy. My je stavíme.“
  - EN: “Ideas don’t build themselves. We make them happen.”
- **Attribution** `about.quote.attr` · 8.5 px
  - CZ: `— TÝM INOVASOLE` · EN: `— INOVASOLE TEAM`
- **Caption** `about.quote.caption` · 9 px
  - CZ: „POŘÁD PROTOTYPUJEME – A POŘÁD BĚHÁME“
  - EN: “STILL PROTOTYPING — AND STILL RUNNING”
- **Coordinates** · 8.5 px
  - `OSTRAVA / 49,8209° N — 18,2625° E`

---

## 5. Prototyp — `proto.*` (frame `12:7156`)

### 5.1 Hero

- **Eyebrow** `proto.hero.eyebrow`
  - CZ: „02 — PROTOTYP“ · EN: “02 — THE PROTOTYPE”
- **H1** `proto.hero.title` · 168 px
  - CZ/EN: `SOLE` / `SENS`
- **Lead** `proto.hero.lead` · 21 px · max 150
  - CZ: „Chytrá vložka, která mění tlak pod chodidlem na data. Tenká, ohebná a bez kabelu.“
  - EN: “A smart insole that turns pressure under your foot into data. Thin, flexible and cable-free.”
- **Stat labels** `proto.hero.stat1–4` · value 58 px, label 9.5 px

| Value | CZ label | EN label | Note |
|---|---|---|---|
| 128 | BODŮ V NÁVRHU DESKY | POINTS IN THE BOARD DESIGN | 16 × 8 `[R]` |
| 5 | TLAKOVÝCH ZÓN V DATECH | PRESSURE ZONES IN THE DATA | current data path `[R]` |
| FSR | SNÍMACÍ MATICE | SENSOR MATRIX | `[R]` |
| BLE | BEZDRÁTÝ PŘENOS | WIRELESS LINK | `[R]` |

Add a small caption under the row: „128 je počet adresovatelných míst v návrhu, ne osazených senzorů.“ / “128 is the number of addressable positions in the design, not populated sensors.” 13 px, max 120.

### 5.2 Jak to funguje

- **Eyebrow** `proto.how.eyebrow`
  - CZ: „03 — JAK TO FUNGUJE“ · EN: “03 — HOW IT WORKS”
- **H2** `proto.how.title` · 54 px · max 24
  - CZ: „Tři kroky.“ · EN: “Three steps.”
- **Sub** `proto.how.sub` · 13 px · max 120
  - CZ: „Od tlaku na senzor po číslo v aplikaci.“
  - EN: “From pressure on a sensor to a number in the app.”

| # | CZ title | CZ body | EN title | EN body |
|---|---|---|---|---|
| 01 | Snímat | Matice FSR bodů snímá tlak pod chodidlem během každého kroku. | Sense | A matrix of FSR points reads the pressure under your foot through every step. |
| 02 | Přenést | Vložka a telefon se spojují přes Bluetooth LE. Bez kabelu, bez přijímače. | Send | Insole and phone connect over Bluetooth LE. No cable, no dongle. |
| 03 | Pochopit | Aplikace zobrazí tlakovou mapu a spočítá kadenci, dobu kontaktu a typ došlapu. | Understand | The app shows the pressure map and computes cadence, contact time and strike type. |

Footnote under the three steps (11 px): „U prototypu. Přesnost metrik zatím není ověřená proti referenci.“ / “Prototype only. Metric accuracy has not yet been validated against a reference.” This footnote is a credibility feature, not a disclaimer to hide.

Figma’s heading says “Three layers.” The content is three steps. “Vrstvy” are reserved for the physical build in §5.5.

### 5.3 Detail — tlaková FSR matice

The section an engineer reads first. Every number here is from `docs/product.md`; nothing is estimated.

- **Eyebrow** `proto.fsr.eyebrow`
  - CZ: „UVNITŘ VLOŽKY“ · EN: “INSIDE THE INSOLE”
- **H2** `proto.fsr.title` · 46 px · max 40
  - CZ: „Jak vložka cítí tlak.“ · EN: “How the insole feels pressure.”
- **Intro** `proto.fsr.intro` · 17 px · max 180
  - CZ: „Tlak pod chodidlem není jedno číslo. Je to plocha, která se během kroku mění. Abychom ji zachytili, potřebujeme matici senzorů, multiplexer, převod na číslo a cestu do telefonu.“
  - EN: “Pressure under the foot is not a single number. It is an area that changes through the step. To capture it we need a sensor matrix, a multiplexer, a conversion to numbers and a path to the phone.”

#### 5.3.1 Snímač: odpor, který klesá s tlakem

- **H3** `proto.fsr.sensor.title` · 30 px · max 44
  - CZ: „Odpor, který klesá s tlakem“
  - EN: “Resistance that falls with pressure”
- **Body** `proto.fsr.sensor.body` · 15 px · max 190
  - CZ: „FSR (force sensing resistor) je tenká odporová fólie. Když na ni nic netlačí, klade proudu velký odpor. S tlakem odpor klesá. V děliči z něj vznikne napětí, které změří ADC. Větší tlak, vyšší napětí.“
  - EN: “An FSR (force sensing resistor) is a thin resistive film. With no load it presents a high resistance. As pressure rises the resistance falls, and a voltage divider turns that into a voltage the ADC can read. More pressure, higher voltage.”
- **Body 2** `proto.fsr.sensor.body2`
  - CZ: „Nevrací jen ‚tlak / žádný tlak‘. Vrací spojitou hodnotu, takže je vidět, jak se zatížení přesouvá z paty na špičku.“
  - EN: “It does not return on/off. It returns a continuous value, so you can see the load travel from heel to toe.”
- **Placeholder** `proto.fsr.sensor.spec`
  - `[DOPLNIT: měřicí rozsah a kalibrace v jednotkách tlaku]`

#### 5.3.2 Matice: z bodů vzniká mapa

- **H3** `proto.fsr.matrix.title`
  - CZ: „Z bodů vzniká mapa“ · EN: “Points become a map”
- **Body** `proto.fsr.matrix.body`
  - CZ: „Jeden senzor řekne, že se něco děje. Matice řekne, kde. V návrhu desky je 16 řádků a 8 sloupců, jejichž průsečíky tvoří 128 adresovatelných míst.“
  - EN: “One sensor tells you that something is happening. A matrix tells you where. The board design has 16 rows and 8 columns; their intersections form 128 addressable positions.”
- **Body 2** `proto.fsr.matrix.body2`
  - CZ: „Do fólie vede 24 signálových vodičů a dva zemnicí vodiče na 26pinovém konektoru. Hustota bodů určuje, jak jemně mapa rozliší patu, střed a špičku.“
  - EN: “24 signal wires and two ground wires run into the film on a 26-pin connector. Point density decides how finely the map separates heel, midfoot and toes.”
- **Body 3** `proto.fsr.matrix.body3`
  - CZ: „128 je počet míst, která elektronika umí adresovat. Neznamená to, že tolik senzorů je dnes fyzicky ve vložce – to je otevřená otázka, na které pracujeme.“
  - EN: “128 is how many positions the electronics can address. It does not mean that many sensors are physically in the insole today — that is an open question we are working on.”

That third paragraph is the honesty test of the whole page. Keep it.

#### 5.3.3 Skenování: jak se čte celá plocha

- **H3** `proto.fsr.scan.title`
  - CZ: „Jak se čte celá plocha“ · EN: “Reading the whole area”
- **Body** `proto.fsr.scan.body`
  - CZ: „Matice se nečte naráz. Řádky budí multiplexer 74HC4051 a expandér MCP23017, sloupce přes druhý multiplexer ústí do jedného analogového vstupu.“
  - EN: “The matrix is not read all at once. Rows are driven by a 74HC4051 multiplexer and an MCP23017 expander; columns run through the second multiplexer into a single analogue input.”
- **Body 2** `proto.fsr.scan.body2`
  - CZ: „Jeden snímek matice proto není 128 paralelních měření. Je to jeden ADC, který se 128krát přepne. Z mnoha snímků pak vzniká průběh kroku.“
  - EN: “One frame is therefore not 128 parallel measurements. It is one ADC switching 128 times. Many frames together produce the step.”
- **Body 3** `proto.fsr.scan.body3`
  - CZ: „U matic se objevuje přeslech: při zatížení více míst najednou může vzniknout zdánlivý bod, který nikdo netlačí. V našem hardwaru zatím kompenzovaný není – je to jedna z věcí, které musí vyřešit další revize.“
  - EN: “Matrices suffer from crosstalk: loading several points at once can produce a phantom point nobody is pressing. Our hardware does not compensate for it yet — it is one of the things the next revision has to solve.”
- **Placeholder** `proto.fsr.scan.spec`
  - `[DOPLNIT: vzorkovací frekvence snímku (Hz)]`
  - `[DOPLNIT: konfigurace ADC (rozlišení, útlum)]`
  - `[DOPLNIT: zda firmware adresuje všech 16 řádků]`

#### 5.3.4 Firmware: z měření jsou data

- **H3** `proto.fsr.fw.title`
  - CZ: „Z měření jsou data“ · EN: “From readings to data”
- **Body** `proto.fsr.fw.body`
  - CZ: „Firmware vybere řádek, připojí sloupec a přečte napětí. Z RAW hodnot pak skládá datové pakety. To je místo, kde se z napětí stává tlak.“
  - EN: “The firmware selects a row, connects a column and reads the voltage. It assembles raw values into packets. This is where voltage becomes pressure.”
- **Body 2** `proto.fsr.fw.body2`
  - CZ: „Kalibrace je podstatná: stejný tlak má na každém místě fólie jinou odezvu. Bez ní by mapa vypadala přesvědčivě a byla by špatná.“
  - EN: “Calibration matters: the same load produces a different response at every point of the film. Without it the map would look convincing and be wrong.”
- **Body 3** `proto.fsr.fw.body3`
  - CZ: „Firmware pro celou matici není v dostupných repozitářích. Datová cesta prototypu dnes pracuje s pěti tlakovými zónami – palec, dvě místa v přednoží, vnější hrana a pata.“
  - EN: “The firmware for the full matrix is not in the available repositories. The prototype’s data path currently works with five pressure zones — big toe, two forefoot spots, outer edge and heel.”
- **Placeholder** `proto.fsr.fw.spec`
  - `[DOPLNIT: postup a frekvence kalibrace]`
  - `[DOPLNIT: filtrace / kompenzace teploty]`
  - `[DOPLNIT: velikost paketu a frekvence odesílání]`

#### 5.3.5 Přenos a aplikace: z dat obraz

- **H3** `proto.fsr.link.title`
  - CZ: „Z dat obraz“ · EN: “From data to a picture”
- **Body** `proto.fsr.link.body`
  - CZ: „Data jdou z desky přes Bluetooth LE. Na straně aplikace je BLE klient, který hodnoty přijímá a ukládá.“
  - EN: “Data leaves the board over Bluetooth LE. On the app side, a BLE client receives and stores the values.”
- **Body 2** `proto.fsr.link.body2`
  - CZ: „Aplikace z nich kreslí tlakovou mapu chodidla a počítá kadenci, dobu kontaktu a typ došlapu. Výsledkem je obraz kroku, ne tabulka čísel.“
  - EN: “The app turns them into a foot pressure map and computes cadence, contact time and strike type. The result is a picture of the step, not a table of numbers.”
- **Placeholder** `proto.fsr.link.spec`
  - `[DOPLNIT: verze BLE, přenosová rychlost, latence]`
  - `[DOPLNIT: potvrzení end-to-end přenosu vložka → telefon]`
  - `[DOPLNIT: výdrž baterie a způsob nabíjení]`

#### 5.3.6 Pro běžce

- **H3** `proto.fsr.meaning.title` · max 40
  - CZ: „Co to znamená pro vás“ · EN: “What it means for you”
- **Body** `proto.fsr.meaning.body` · max 190
  - CZ: „Když vidíte, kde se noha opírá a jak se tlak během kroku přesouvá, máte s čím pracovat. Ne podle pocitu, ale podle vlastního měření.“
  - EN: “When you can see where the foot loads and how that changes during the step, you have something to work with. Not a feeling — your own measurement.”

This is the claim boundary. It says *you can see it and work with it*. It does not say the insole fixes technique, prevents injury or diagnoses anything.

### 5.4 Co funguje teď / Co je v plánu

- **H2** `proto.state.title` · 42 px · max 32
  - CZ: „Co už funguje a co teprve přijde.“
  - EN: “What works, and what comes next.”
- **Sub** `proto.state.sub` · 13 px
  - CZ: „Stav k listopadu 2026. Nemícháme hotové s plánovaným.“
  - EN: “Status as of November 2026. We do not mix shipped with planned.”

**Now** `proto.state.now.*` — label „CO FUNGUJE TEĎ“ / “WHAT WORKS NOW”

1. Vyrobená deska PCB 1.1 se čtyřmi měděnými vrstvami / A manufactured PCB 1.1 with four copper layers
2. Schéma adresuje matici 16 × 8, tedy 128 míst / The schematic addresses a 16 × 8 matrix — 128 positions
3. ESP32-C3 s Bluetooth LE, MPU-6050 a microSD / ESP32-C3 with Bluetooth LE, MPU-6050 and microSD
4. Prototyp aplikace: přihlášení, tlaková mapa, kadence, historie, analýza po běhu, CZ/EN / App prototype: login, pressure map, cadence, history, post-run analysis, CZ/EN
5. Backend FastAPI pro účty a ukládání běhů / FastAPI backend for accounts and run storage

**Planned** `proto.state.plan.*` — label „CO JE V PLÁNU“ / “WHAT IS PLANNED”

1. Plná matice 128 bodů jako produktová funkce – firmware, kalibrace, jednotky / Full 128-point matrix as a product feature — firmware, calibration, units
2. Kapacitní vrstva 8 × 8 jako druhá technologie snímání / Capacitive 8 × 8 layer as a second sensing technology
3. Ověření metrik proti referenci / Validating metrics against a reference
4. Sériová výroba a vložka na míru / Serial production and a custom-fit insole
5. `[DOPLNIT: výdrž baterie a nabíjení]` / `[DOPLNIT: battery life and charging]`

Never move an item from Planned to Now without the prototype team confirming it. “Works” means it exists in the files, not that it was demonstrated on a treadmill.

### 5.5 Složení vložky

- **H2** `proto.layers.title` · 46 px · max 34
  - CZ: „Co je uvnitř vložky.“ · EN: “What is inside the insole.”
- **Lead** `proto.layers.lead` · 17 px · max 180
  - CZ: „Vložka není jen deska se senzory. Musí se ohnout s botou, unést elektroniku a zvládnout trénink.“
  - EN: “The insole is not just a board with sensors. It has to flex with the shoe, carry the electronics and survive training.”

| # | CZ name | CZ body | EN name | EN body |
|---|---|---|---|---|
| 1 | FSR fólie | Tlaková vrstva. V návrhu matice 16 × 8. | FSR film | The pressure layer. A 16 × 8 matrix in the design. |
| 2 | Ohebná deska | Čtyři měděné vrstvy. Elektronika a propoje. | Flexible board | Four copper layers. Electronics and routing. |
| 3 | ESP32-C3 | Mikrokontroler s Bluetooth LE. | ESP32-C3 | The microcontroller with Bluetooth LE. |
| 4 | MPU-6050 | Akcelerometr a gyroskop pro pohyb nohy. | MPU-6050 | Accelerometer and gyroscope for foot motion. |
| 5 | microSD | Záznam dat přímo v desce. | microSD | On-board data logging. |
| 6 | Baterie | Plochý článek ve stélce. | Battery | A flat cell inside the insole. |

**Do not publish the old five-layer material stack** (Leather-Tec, PORON, PET, carbon). No project file supports it, and neither does the 3D model, which has four construction layers. If the team confirms the materials later, this section can grow back.

### 5.6 Co z toho získáte

- **H2** `proto.value.title` · 42 px · max 30
  - CZ: „Co z toho získáte“ · EN: “What you get out of it”
- Four cards `proto.value.1–4` (title 30 px, body 12.5 px / max 140)

| CZ title | CZ body | EN title | EN body |
|---|---|---|---|
| Přehled o došlapu | Vidíte, kde se noha opírá a jak se tlak během kroku přesouvá. | A view of your footfall | You see where the foot loads and how pressure shifts through the step. |
| Čísla z vašeho běhu | Kadence, doba kontaktu a typ došlapu z vaší nohy, ne z tabulek. | Numbers from your run | Cadence, contact time and strike type from your foot, not from a table. |
| Flexibilní konstrukce | Deska se ohne s botou, ne proti ní. | A build that flexes | The board bends with the shoe, not against it. |
| Záznam, který zůstane | Data se ukládají v aplikaci i na microSD v desce. | A record that stays | Data is stored in the app and on the microSD in the board. |

No “prevence”, no “lepší technika”, no “rychlejší zlepšení”. Those are outcomes we cannot evidence.

---

## 6. Tým — `team.*` (frame `12:7236`)

### 6.1 Hero

- **Eyebrow** `team.hero.eyebrow`
  - CZ: „03 — TÝM“ · EN: “03 — THE TEAM”
- **H1** `team.hero.title` · 96 px
  - CZ: „ČTYŘI HLAVY.“ / „JEDNA MISE.“
  - EN: “FOUR HEADS.” / “ONE MISSION.”
- **Lead** `team.hero.lead` · 15 px · max 150
  - CZ: „Čtyři studenti, čtyři obory, jedna vložka. Hardware, firmware, biomechanika a značka – v jedné místnosti v Ostravě.“
  - EN: “Four students, four disciplines, one insole. Hardware, firmware, biomechanics and brand — in one room in Ostrava.”

### 6.2 Members

Figma shows name (18 px) and role (8 px, uppercase) only. Descriptions are for mobile cards and hover states — max 120 chars.

| # | Name | CZ role | EN role | CZ description | EN description |
|---|---|---|---|---|---|
| 01 | Viktor Gajda | HARDWARE / FRONTEND | HARDWARE / FRONTEND | Navrhuje desky a elektroniku, píše firmware a staví frontend aplikace. Když něco nefunguje, obvykle to najde první. | Designs the boards and electronics, writes firmware and builds the app’s frontend. When something breaks, he usually finds it first. |
| 02 | Matouš Byrtus | BIOMECHANIKA / MATERIÁLY | BIOMECHANICS / MATERIALS | Řeší, jak se noha v botě chová, jaký má být tvar vložky a z čeho ji vyrobit, aby seděla. | Works out how the foot behaves in a shoe, what shape the insole needs and what to make it from so it fits. |
| 03 | Tobiáš Firla | SOFTWARE / BACKEND | SOFTWARE / BACKEND | Staví aplikaci, datovou část a algoritmy, které z tlakové mapy udělají číslo. Pomáhá i s hardwarem. | Builds the app, the data layer and the algorithms that turn a pressure map into a number. Helps with hardware too. |
| 04 | Vojtěch Kalabza | MARKETING / ZNAČKA | MARKETING / BRAND | Má na starosti značku a komunikaci. Umí o technologii mluvit tak, aby jí rozuměl každý. | Owns the brand and communication. Knows how to explain technology so that anyone can follow. |

Spelling is fixed: **Viktor Gajda, Matouš Byrtus, Tobiáš Firla, Vojtěch Kalabza.** Order matches Figma.

Names and portraits were published by Blesk when the team members were 16. Confirm consent for the website before launch (see §12).

### 6.3 Quote band

- **Quote** `team.quote` · 56 px · max 90
  - CZ: „Stavíme to, co nám chybělo.“
  - EN: “We build what we were missing.”
- **Body** `team.quote.body` · 15 px · max 150
  - CZ: „Chtěli jsme vložku, která nám vysvětlí náš vlastní krok. Nenašli jsme ji, tak ji stavíme.“
  - EN: “We wanted an insole that would explain our own stride. We couldn’t find one, so we are building it.”
- **Attribution** `team.quote.attr`
  - CZ: `— INOVASOLE / OSTRAVA, CZ` · EN: same

Figma had “Because nobody else was going to make a running insole that actually explains your stride.” That is a market claim about competitors. Replaced with a first-person reason, which is true by definition.

---

## 7. Kontakt — `contact.*` (frame `12:7301`)

### 7.1 Hero

- **Eyebrow** `contact.hero.eyebrow`
  - CZ: „04 — KONTAKT“ · EN: “04 — CONTACT”
- **H1** `contact.hero.title` · 158 px
  - CZ: „POJĎME“ / „SE SPOJIT.“
  - EN: “LET’S” / “CONNECT.”
- **Lead** `contact.hero.lead` · 17 px · max 150
  - CZ: „Nový projekt, žádost pro média, běh, který chcete zlepšit – nebo jen otázka, jak vložka funguje. Čteme všechno.“
  - EN: “A new project, a media request, a run you want to improve — or just a question about how the insole works. We read everything.”

### 7.2 Contact details

- **Email** `contact.email` · 30 px: `contact@inovasole.com`
- **Location** `contact.location` · 10 px: „OSTRAVA, ČESKÁ REPUBLIKA“ / “OSTRAVA, CZECH REPUBLIC”
- **Hours** `contact.hours` · 10 px: „PO–PÁ / 9:00–18:00 SEČ“ / “MON–FRI / 09:00–18:00 CET” `[OVĚŘIT]`
- **Response note** `contact.reply` · 7.5 px: „OBVYKLE ODPOVÍDÁME DO DVOU DNŮ“ / “WE USUALLY REPLY WITHIN TWO DAYS” `[OVĚŘIT]`
- **Social** `contact.instagram` / `contact.github`: `@inovasole` / `[DOPLNIT: URL GitHubu]`
- **Status** `contact.status` · 9 px: „SOLESENS JE VE VÝVOJI – PTEJTE SE NA COKOLIV.“ / “SOLESENS IS IN ACTIVE DEVELOPMENT — ASK US ANYTHING.”

Do not promise a response time unless the team agrees to it. Fallback: „Ozveme se, jakmile to půjde.“ / “We’ll get back to you as soon as we can.”

### 7.3 Form

**Field names are backend keys and must not change:** `jméno`, `email`, `předmět`, `zpráva`.

| Key | CZ label | EN label | Placeholder CZ |
|---|---|---|---|
| `jméno` | Jméno a příjmení | Full name | — |
| `email` | E-mail | E-mail | — |
| `předmět` | Předmět | Subject | Např. spolupráce, média, dotaz k prototypu |
| `zpráva` | Vaše zpráva | Your message | Napište nám, co potřebujete. |

- **Form heading** `contact.form.title`: „Napište nám“ / “Write to us”
- **Form sub** `contact.form.sub`: „Stačí jméno, e-mail a pár vět.“ / “Just your name, an e-mail and a few lines.”
- **Submit** `contact.form.submit`: „Odeslat zprávu“ / “Send message”
- **Sending** `contact.form.sending`: „Odesílá se…“ / “Sending…”
- **Success heading** `contact.form.ok.title`: „Děkujeme, zpráva dorazila.“ / “Thank you — your message is in.”
- **Success body** `contact.form.ok.body`: „Ozveme se na e-mail, který jste uvedli.“ / “We’ll get back to you at the address you gave us.”

### 7.4 Validation messages

Logic stays exactly as implemented (same trigger, same field). Only wording changes. One sentence, final period, vykání.

| Field | Trigger in current JS | CZ message | EN message |
|---|---|---|---|
| jméno | empty on submit | Vyplňte prosím jméno a příjmení. | Please enter your first and last name. |
| jméno | `> 100` | Jméno je příliš dlouhé, vejde se do něj 100 znaků. | The name is too long — 100 characters max. |
| jméno | invalid characters | Jméno může obsahovat jen písmena, mezery a pomlčku. | The name can contain only letters, spaces and hyphens. |
| jméno | double space | Ve jméně jsou dvě mezery za sebou. | The name contains two spaces in a row. |
| jméno | `< 2` words | Uveďte prosím jméno i příjmení. | Please enter both first and last name. |
| jméno | `> 4` words | Jméno má příliš mnoho slov. | The name has too many words. |
| jméno | word `< 2` chars | Každá část jména musí mít alespoň dva znaky. | Each part of the name needs at least two characters. |
| email | empty on submit | Vyplňte prosím e-mail. | Please enter your e-mail. |
| email | contains space | E-mail nesmí obsahovat mezery. | The e-mail cannot contain spaces. |
| email | no `@` | E-mailu chybí zavináč. | The e-mail is missing an @ sign. |
| email | more than one `@` | E-mail může obsahovat jen jeden zavináč. | The e-mail can contain only one @ sign. |
| email | `< 6` | E-mail je příliš krátký. | The e-mail is too short. |
| email | `> 254` | E-mail je příliš dlouhý. | The e-mail is too long. |
| email | local part empty | Před zavináčem chybí část adresy. | The part before the @ is missing. |
| email | local starts/ends with `.` | Část před zavináčem nesmí začínat ani končit tečkou. | The part before the @ cannot start or end with a dot. |
| email | local invalid chars | Část před zavináčem obsahuje nepovolené znaky. | The part before the @ contains characters that are not allowed. |
| email | domain empty | Za zavináčem chybí doména. | The domain after the @ is missing. |
| email | domain format | Doména nemá platný tvar, například example.com. | The domain is not valid — for example example.com. |
| email | TLD invalid | Koncovka domény musí mít alespoň dva znaky. | The domain ending needs at least two characters. |
| předmět | empty on submit | Vyplňte prosím předmět. | Please enter a subject. |
| předmět | `< 3` | Předmět je příliš krátký, napište alespoň tři znaky. | The subject is too short — at least three characters. |
| předmět | `> 120` | Předmět je příliš dlouhý, vejde se do něj 120 znaků. | The subject is too long — 120 characters max. |
| zpráva | empty on submit | Napište prosím zprávu. | Please write a message. |
| zpráva | `< 15` | Zpráva je příliš krátká, napište alespoň 15 znaků. | The message is too short — at least 15 characters. |
| zpráva | `> 5000` | Zpráva je příliš dlouhá, vejde se do ní 5000 znaků. | The message is too long — 5000 characters max. |
| form | server error | Zprávu se nepodařilo odeslat. Zkuste to prosím za chvíli. | The message could not be sent. Please try again in a moment. |
| form | network error | Zkontrolujte připojení k internetu a zkuste to znovu. | Check your internet connection and try again. |

Notes:
- Existing „Doména nemůže být prádná“ is a typo and is replaced by „Za zavináčem chybí doména.“
- Keep the green/red field icons and the loading state. Only text changes.
- Do not expose technical terms (“TLD”, “regex”); “doména” is fine.
- The `dve_pole.length !== 2` branch is unreachable once the @ checks pass. Keep its message or drop it; behaviour does not change.

---

## 8. Scroll sequence micro-copy (pinned hero)

Max 7 words each, one line. Never over the insole: desktop anchors to the left column (`x 134–640`, bottom-left, below the CTA); mobile sits above the model with a 24 px margin. Reserve `max-width: 320px`, two lines maximum.

| Stage | CZ | Words | EN | Placement |
|---|---|---|---|---|
| 1 · closed | „Zavřená. Připravená.“ | 2 | “Closed. Ready.” | bottom-left, 0–15 % |
| 2 · opening | „Otevírá se konstrukce.“ | 3 | “The build opens up.” | bottom-left, 20–45 % |
| 3 · internals | „Senzory, deska, data.“ | 3 | “Sensors, board, data.” | bottom-left, 50–75 % |
| 4 · closing | „Zpátky do kroku.“ | 3 | “Back to the step.” | bottom-left, 80–100 % |

Alternates, same constraints:

- 1: „Než uděláte krok.“ / “Before you take a step.”
- 2: „Uvnitř vložky.“ / “Inside the insole.”
- 3: „Takhle to funguje.“ / “This is how it works.”
- 4: „A jde se běžet.“ / “Now go run.”

Rules:
- One line visible at a time; no crossfade longer than the stage transition.
- No numbers. The 128 / 5 distinction needs explanation and cannot live in a caption that is misread mid-scroll.
- Do not add a stage 5. The pinned section releases after stage 4.

---

## 9. Meta titles and descriptions

| Page | Lang | Title (≤ 60) | Description (≤ 160) |
|---|---|---|---|
| Home | CZ | Chytrá běžecká vložka SoleSens \| InovaSole | Vyvíjíme SoleSens – chytrou běžeckou vložku, která snímá tlak pod chodidlem a ukazuje, jak skutečně běháte. Prototyp z Ostravy. |
| Home | EN | SoleSens — smart running insole \| InovaSole | We are building SoleSens — a smart running insole that senses pressure under your foot and shows how you actually run. A prototype from Ostrava. |
| O nás | CZ | O nás – čtyři studenti a jedna vložka \| InovaSole | SoleSens vzniká v Ostravě. Čtyři studenti, ohebná elektronika a aplikace. Na národním finále Solve for Tomorrow 2026 jsme získali dvě ceny. |
| About | EN | About — four students, one insole \| InovaSole | SoleSens is built in Ostrava by four students: flexible electronics and an app. We won two awards at the Solve for Tomorrow 2026 national final. |
| Prototyp | CZ | Prototyp SoleSens: FSR matice 16×8 a BLE \| InovaSole | Jak funguje chytrá vložka SoleSens: FSR matice 16×8, 128 adresovatelných bodů v návrhu, pět tlakových zón v datech a aplikace s tlakovou mapou. |
| Prototype | EN | SoleSens prototype — 16×8 FSR matrix and BLE \| InovaSole | How the SoleSens insole works: a 16×8 FSR matrix, 128 addressable points in the design, five pressure zones in the data and a pressure-map app. |
| Tým | CZ | Tým – čtyři obory, jedna vložka \| InovaSole | Viktor Gajda, Matouš Byrtus, Tobiáš Firla a Vojtěch Kalabza. Hardware, software, biomechanika a značka – tým InovaSole z Ostravy. |
| Team | EN | Team — four disciplines, one insole \| InovaSole | Viktor Gajda, Matouš Byrtus, Tobiáš Firla and Vojtěch Kalabza. Hardware, software, biomechanics and brand — the InovaSole team. |
| Kontakt | CZ | Kontakt – napište nám \| InovaSole | Dotaz k prototypu, nabídka spolupráce nebo žádost pro média? Napište na contact@inovasole.com nebo přes formulář. |
| Contact | EN | Contact — get in touch \| InovaSole | A question about the prototype, a partnership, a media request? Write to contact@inovasole.com or use the form. |

Use `<html lang="cs">` on Czech pages, `lang="en"` on the English version, and add `<link rel="alternate" hreflang="…">` when the switcher ships.

---

## 10. Alt texts

Decorative graphics (dot grid, arrows, divider lines, icons inside buttons) get `alt=""` and `aria-hidden="true"`.

| Asset | CZ alt | EN alt |
|---|---|---|
| 3D insole (hero canvas) | Chytrá běžecká vložka SoleSens – prototyp s ohebnou deskou a maticí tlakových senzorů. | The SoleSens smart running insole — a prototype with a flexible board and a matrix of pressure sensors. |
| `nakres.jpg` | První ručně kreslené náčrty vložky SoleSens. | The first hand-drawn sketches of the SoleSens insole. |
| `pcb prototyp.png` | Prototyp ohebné desky SoleSens s tlakovými senzory. | The SoleSens flexible board prototype with pressure sensors. |
| `vrstvy.png` | Řez vložkou SoleSens s ohebnou deskou a senzory. | Cross-section of the SoleSens insole with its flexible board and sensors. |
| `vikotrg.PNG` | Viktor Gajda, hardware a frontend. | Viktor Gajda, hardware and frontend. |
| `Matouš.png` | Matouš Byrtus, biomechanika a materiály. | Matouš Byrtus, biomechanics and materials. |
| `tobi.png` | Tobiáš Firla, software a backend. | Tobiáš Firla, software and backend. |
| `vojta kalbza.png` | Vojtěch Kalabza, marketing a značka. | Vojtěch Kalabza, marketing and brand. |
| Press photo (Blesk) | Tým InovaSole při prezentaci na národním finále Solve for Tomorrow 2026 v Praze. `[OVĚŘIT]` | The InovaSole team presenting at the Solve for Tomorrow 2026 national final in Prague. |
| App screenshot (if used) | Aplikace SoleSens s tlakovou mapou chodidla. | The SoleSens app showing a foot pressure map. |

Rules: alt describes what is visible, not what we wish it showed. Team alt is “name + discipline”. The 3D canvas keeps its alt on a visually hidden `<p>` or `aria-label`, since `<canvas>` has no alt attribute.

`[OVĚŘIT]` Hardware visuals (`pcb prototyp.png`, `vrstvy.png`, any PCB render) may need orchestrator approval before publication — see `AGENTS.md` and `docs/product.md` §5.3.

---

## 11. Claims deliberately not used

| Not used | Why |
|---|---|
| „30 tlakových bodů“ | No source anywhere. Researcher found 32 populated sensors (outdated) and 5 channels in the data path. Removed from the site. |
| „128 bodů“ without context | 128 is addressable positions in the board design, not populated sensors. Only usable with „v návrhu desky“. |
| „128 points, stable under load“ | Firmware does not process 128 points and no load test is documented. |
| „postup do evropského kola 2027“ | Rules nominate national winners; the team placed 4th. No nomination is documented. Legal/reputational risk. |
| „Samsung Innovation Sprint 2024“ | Year not verified. Documented workshop is October 2025. |
| „pět vrstev“ (Leather-Tec, PORON, PET, karbon) | No project source. The 3D model has four construction layers, also not a material spec. |
| „maximální návratnost energie“ (karbon) | Unmeasured. |
| „vibracemi upozorní na chyby“ | No haptic actuator in PCB 1.1. |
| „data půjdou do chytrých hodinek“ | No watch app exists; it is a stated ambition, not a feature. |
| „snímá polohu nohy“ | Only pressure and IMU (accel/gyro). Position is not measured. |
| „měří tempo a vzdálenost“ | Estimated from cadence in code. Safe: „odhadujeme z kadence“. |
| „levá/pravá rovnováha“ | Data comes from one insole. |
| „prevence zranění“, „snižuje přetížení kolen, kyčlí a Achillovky“ | Health claim. We measure load; we do not treat or prevent injury. |
| „zachráníme kolena“ as our own line | Same. Exists only as a quoted Blesk headline with attribution. |
| „až 70 % / 80 % / 89–95 % běžců“ | No cited source, no sample, no date. |
| „ideální kadence je 170–180 kroků“ | Unsourced coaching prescription. |
| „Hodinky jsou již minulostí.“ | Dismisses a category we do not compete with. |
| „kompletně vyvinuté funkční prototypy“ | Overstates. It is a prototype in development. |
| „ultra tenká“, „nejpřesnější“, „revoluční“ | Superlatives without a measurement. |
| „accurate enough to trust“ (Figma) | Accuracy has no figure and no validation. |
| „aplikace nabízí širokou škálu funkcí… doporučení pro zlepšení techniky“ | Recommending technique is a product we have not built. |
| „vložka neztrácí vlastnosti ani po letech“ | Durability claim with no test. |
| „k firmě“ / “startup” (Figma) | Legal form unconfirmed. We say „prototyp“, which is verified. |
| „navždy“, „bez limitů“, „0 % chyb“ | Absolute claims. |
| Partners, accelerators, association membership | None verified. |

Old-site copy replaced wholesale: hero „Vykročte z davu“, the four „Časté problémy“ cards, and the „Prevence zranění“ bullet. They are the clearest examples of fear marketing on the current site and the reason the new copy leads with measurement.

---

## 12. Pending facts (blocking publication)

Owner: researcher → `docs/product.md`. Until these land, the bracket stays in the draft.

| # | Fact needed | Appears in | Risk if guessed |
|---|---|---|---|
| 1 | How many sensors are physically in the insole today (32? 5?) | §3.4, §5.1–5.4 | Core product claim |
| 2 | Scan rate, ADC config, calibration procedure and pressure units | §5.3.3–5.3.4 | Invented spec |
| 3 | Does firmware address all 16 rows? | §5.3.3, §5.4 | Presents design as function |
| 4 | End-to-end BLE: insole → phone demonstrated? | §5.2, §5.3.5, §5.4 | Overstates prototype |
| 5 | Nomination to the European round (if any) | removed from copy | Legal/reputational |
| 6 | Workshop year (2024 vs 2025) | §4.1, §4.2 | Factual error in timeline |
| 7 | Material stack and real thickness | removed from copy | Invented construction |
| 8 | Battery life and charging method | §5.4, §5.3.5 | Invented spec |
| 9 | Metric accuracy against a reference | §5.2 footnote | Overstates validation |
| 10 | Rights to the Blesk photo and quote | §3.5 | Copyright |
| 11 | Consent to publish names and portraits (team was 16 at publication) | §6.2 | Privacy |
| 12 | Approval to publish PCB photos / renders | §10 | `AGENTS.md` rule |
| 13 | Press article URL, GitHub URL | §3.5, §2 | Dead links |
| 14 | Business hours and reply-time promise | §7.2 | Broken promise |
| 15 | Samsung Solve for Tomorrow naming permission | §3.3, §4.1, §4.2 | Trademark |

---

## 13. Open questions for the orchestrator

1. **128 vs 5** — copy now says 128 in the board design and 5 zones in the data. Confirm this is the version that ships; it is the only one the researcher can defend.
2. **European round** — removed from all copy. If a nomination document exists, send it and the badge can come back.
3. **Timeline start** — Figma says 10/2024, documentation says October 2025. Confirm before the About page ships dates.
4. **Team descriptions** — desktop Figma shows name + role only. Confirm whether descriptions appear on mobile/hover.
5. **Form has 4 fields** (incl. `předmět`) while Figma shows 3. Backend keys win; confirm the design fits the fourth field.
6. **Press card** — link to the live article, or static citation? Affects the URL placeholder and photo rights.
7. **Personal contacts** — old site lists `viktor.gajda@` and `matous.byrtus@`; Figma lists only `contact@`. Keep them?
8. **Hero lockup** — copy follows the brief (wordmark + tagline), not Figma’s “Lets try innovate together”. Designer must confirm the 96 px H1 slot.
9. **Awards count “02”** — confirm it means the two Prague awards, not a running total.

---

## 14. Deliberate deviations from Figma copy

| Figma | Draft | Why |
|---|---|---|
| “Lets try innovate together” (hero) | SoleSens + „Svoboda v každém kroku.“ | Brief requires wordmark + tagline. Figma line is generic startup filler. |
| “Three layers.” | „Tři kroky.“ | The content is three process steps, not three layers. |
| “From a sprint to a startup.” | „Od sprintu k prototypu.“ | Legal form unconfirmed; prototype is verified. |
| “128 pressure points” on Home | No number; 128 explained on Prototype | Home cannot explain the difference between design and hardware. |
| “128 points, stable under load” | Removed | Firmware does not process 128; no load test. |
| “ticket to the European round” | Removed | Not documented; rules require a national win. |
| “Samsung Innovation Sprint 2024” | „studentský workshop Samsungu“ (2025) | Year unverified. |
| “Sports & Technology Award / Public Award” | „Cena Sport & Tech / Cena publika“ | Verified Czech names from the organiser. |
| “Five layers” material stack | Six verified components | No source for the material stack. |
| “Because nobody else was going to make…” | „Chtěli jsme vložku, která nám vysvětlí náš krok.“ | Removes an unverifiable competitor claim. |
| “accurate enough to trust” | Removed | Accuracy without a figure. |
| Blesk headline translated into EN | Cited in Czech, English caption describes the article | Avoids carrying the health framing into EN. |
| English labels on the CZ site | Czech labels | Site is natively Czech, not a translation. |
| “30 pressure points” (Figma, detail frames) | Removed entirely | No source. |

Nothing here changes the visual structure. Every element keeps its Figma slot and length budget.

---

## Finální tón (tone pass)

Cílem tohoto průchodu je stejná fakta, jiná čeština. Žádná změna struktury, žádné nové číslo, žádné nové tvrzení. Mění se jen to, co znělo jako startupová sebeprezentace, abstraktní fráze, spor se čtenářem nebo slib, který nemáme změřený.

**Co se změnilo**

1. **Sebechvála pryč.** „Nápady se nepostaví samy. My je stavíme.“ (i jeho opakování v citaci) nahrazuje popis práce a důvod, proč projekt děláme. Tým už o sobě netvrdí, že je výjimečný; ukazuje, co dělá.
2. **Abstrakce nahrazena tvrzením.** „Myslet dál, než co existuje“ (navíc negramátní) a „Technologie, která jde s vámi“ nahrazují věty o pozorovatelném faktu – měření tlaku.
3. **Text nevede spor.** „Zpochybňujeme zaběhnuté postupy…“, „Ne 128.“, „Žádné hledání v tabulkách“ a „Ne koncept na papíře“ byly útoky na cizí postupy nebo na čtenáře. Nahrazeny pozitivní formulací stejné věci.
4. **Sliby bez měření pryč.** Vypadlo „dost tenký, aby o něm člověk nevěděl“, „dost přesný, aby se na něj dalo spolehnout“, „navržená tak, aby zmizela“, „přesně vidíte“, „mění se s únavou“ a „mnohokrát za sekundu“. Poslední tři nejsou jen tón, jsou to nepodložené parametry — viz poznámka pro orchestrátora níže.
5. **Jazykové vady opraveny.** „stavíme ohebné elektroniky“, „má míst 128“, „Řádky budí multiplexer…“ (obrácený podmět), věta bez podmětu v `proto.chain5.body` a „vodiče zem“.

**Rozsah a metodika.** Prošel jsem všech pět stránek (`index.html`, `o-nas.html`, `produkt.html`, `tym.html`, `kontakt.html`) a celý `EN_TEXT` v `js/i18n.js`. Každý řádek tabulky je ověřený proti živému HTML k 2. 12. 2026; „current CZ“ je text se znormalizovanými zalomeními. Všechny měněné stringy mají `data-i18n` (nebo `data-i18n-alt`) klíč, takže se žádná změna neaplikuje podle selektoru. Číslice, data, názvy cen, jména, citace Blesku ani právní řádky se nemění.

**Typografie.** Nové CZ stringy používají české uvozovky, pomlčku `–` s mezerami a nedělitelné mezery za jednopísmennými předložkami a spojkami (`v`, `z`, `k`, `s`, `o`, `u`, `a`, `i`) — v tabulce jsou skutečné znaky U+00A0, ne obyčejné mezery. Pozor: živý web dnes neobsahuje ani jednu nedělitelnou mezeru (`grep -c $'\u00a0'` = 0 na všech pěti stránkách). Aby nevznikla polovina stringů s NBSP a polovina bez, doporučuji po vložení těchto řádků projít stejnou úpravou i zbytek českých stringů; jinak je tabulka jediné místo na webu, kde se řádek nerozbije.

### Tabulka změn

| data-i18n key or file+selector | current CZ | new CZ | new EN | why |
|---|---|---|---|---|
| `home.hero.ctaMobile` | KONTAKT — POJĎME SE SPOJIT | KONTAKT — NAPIŠTE NÁM | CONTACT — WRITE TO US | „Pojďme se spojit“ je nadpis kontaktu i patičky; v tlačítku neříká nic. Tlačítko má říct akci. |
| `home.who.title1` | Nápady se nepostaví samy. | Stavíme vložku, | We’re building an insole | Sebechvála místo sdělení. Nová věta popisuje práci, ne kvalitu týmu. |
| `home.who.title2a` | My je | která | that | Druhá část věty; drží stejnou stavbu řádku (title2a + mezera + title2b). |
| `home.who.title2b` | stavíme. | měří. | measures. | Oranžový marker teď sedí na podstatě (měření), ne na tom, že jsme to my. |
| `home.who.body` | Jsme tým mladých lidí, kteří mění ambiciózní nápady na skutečnou technologii — inženýrstvím, kreativitou a vytrvalostí. | Jsme čtyři studenti z Ostravy. Navrhujeme ohebnou elektroniku, píšeme firmware a stavíme aplikaci, která z naměřených dat udělá srozumitelnou informaci. | We are four students from Ostrava. We design flexible electronics, write firmware and build the app that turns readings into information you can use. | „Tým mladých lidí, kteří mění ambiciózní nápady“ je klišé ze tří abstraktních podstatných jmen. Nahrazeno konkrétními obory ve stejném rozsahu. |
| `home.vision.title1` | Myslet dál, | Každý krok | Every step | „Myslet dál, než co existuje“ je negramátní a nic neříká. Nový titulek vysloví přesvědčení, které sekce vysvětluje. |
| `home.vision.title2` | než co existuje. | má svá data. | has its data. | Dokončení stejné myšlenky; bez abstrakce a bez slibů. |
| `home.vision.body` | Zpochybňujeme zaběhnuté postupy a hledáme jiné cesty. Ne proto, že je to efektní, ale protože některé problémy si žádají jiný přístup. | Tlak pod chodidlem se dá měřit. Chceme, aby z naměřených hodnot vznikla informace, která běžci něco řekne – v botě, kterou má právě na noze. | Pressure under the foot can be measured. We want the readings to become information that means something to a runner — in the shoe they are wearing right now. | Text se hádal s „zaběhnutými postupy“ a obhajoval sám sebe. Nový text je pozitivní tvrzení o tom, co chceme dokázat. |
| `home.proto.title2` | která jde s vámi. | která měří v pohybu. | that measures in motion. | „Jde s vámi“ je měkká metafora. Sekce ukazuje hardware, který měří při běhu. |
| `home.proto.body` | Vyvíjíme SoleSens – chytrou vložku, která spojuje hardware, software a data. Ne koncept na papíře, ale prototyp, který měří. | Vyvíjíme SoleSens – vložku, ve které se potkává hardware, firmware a aplikace. Prototyp, který už dnes měří tlak pod chodidlem. | We are building SoleSens — an insole where hardware, firmware and the app meet. A prototype that already measures pressure under the foot. | Vypadl výpad „ne koncept na papíře“ i vágní „spojuje hardware, software a data“. Zůstává doložené tvrzení: prototyp dnes měří. |
| `about.lead` | Čtyři studenti z Ostravy. Jeden zarputilý nápad: dostat skutečné snímání do běžecké boty — aniž by to člověk poznal. | Čtyři studenti z Ostravy. Jeden nápad, který jsme nechtěli pustit: změřit tlak pod chodidlem přímo v běžecké botě. | Four students from Ostrava. One idea we could not let go: measure pressure under the foot inside a running shoe. | „Aniž by to člověk poznal“ je slib o tloušťce a pohodlí, který nemáme změřený. Ambicí je samotné měření. |
| `about.sub` | Začínali jsme o víkendu. Dnes stavíme ohebné elektroniky, firmware a aplikaci kolem nich. | Začali jsme na studentském workshopu Samsungu. Dnes navrhujeme ohebné desky, píšeme firmware a stavíme aplikaci. | We started at a Samsung student workshop. Today we design flex boards, write firmware and build the app. | Opravuje nespisovné „stavíme ohebné elektroniky“ a vágní „o víkendu“; začátek je doložený. |
| `about.timeline4.body` | 128 adresovatelných bodů v návrhu desky, pět tlakových zón v datech, BLE a aplikace. Další revize je na stole. | V návrhu desky je 128 adresovatelných bodů, v datech pět tlakových zón. K tomu BLE a aplikace. Další revize je na stole. | The board design has 128 addressable points, the data has five pressure zones. Plus BLE and the app. The next revision is on the bench. | Nános podstatných jmen rozdělen do vět. Čísla beze změny. |
| `about.quote.text` | „Nápady se nepostaví samy. My je stavíme.“ | „Nechceme hádat, jak běžíme. Chceme to vidět.“ | “We don’t want to guess how we run. We want to see it.” | Citace opakovala starý nadpis, takže chválila tým místo toho, aby řekla, proč projekt existuje. |
| `about.mission.title` | Naše mise | Proč to děláme | Why we do it | „Mise“ je korporátní slovo. Sekce vysvětluje motivaci, ne strategii. |
| `about.mission.lead` | Chceme, aby každý běžec viděl, co se pod jeho chodidlem skutečně děje. Ne odhady, ale vlastní naměřená data – srozumitelně a včas. | Chceme, aby každý běžec viděl, co se pod chodidlem děje – z vlastního měření, ne z odhadu. | We want every runner to see what happens under their foot — from their own measurement, not from an estimate. | Kratší; „včas“ nemělo kontext (včas pro co). Kontrast je teď metoda, ne spor. |
| `about.mission.body` | Proto děláme hardware, firmware i aplikaci jako jeden celek. Když se změní jedno, musí držet i druhé. | Proto vyvíjíme hardware, firmware i aplikaci jako jeden celek. Když se změní deska, musí se pohnout i firmware a aplikace. | That is why we build the hardware, the firmware and the app as one piece. When the board changes, the firmware and the app have to move with it. | Druhá věta byla logický non-sequitur; nová pojmenovává skutečnou závislost. |
| `team.title1` | ČTYŘI HLAVY. | LIDÉ ZA | PEOPLE BEHIND | „Čtyři hlavy. Jedna mise.“ je napůl vtip a napůl korporátní fráze; navíc opakuje lead („čtyři obory, jedna vložka“). Nový H1 pojmenuje stránku. |
| `team.title2` | JEDNA MISE. | VLOŽKOU. | THE INSOLE. | Dokončení titulku; „mise“ mizí. |
| `team.vojtech.desc` | Má na starosti značku a komunikaci. Umí o technologii mluvit tak, aby jí rozuměl každý. | Má na starosti značku a komunikaci. Hledá způsob, jak o technologii mluvit srozumitelně. | He looks after the brand and communication. He is finding a way to talk about the technology clearly. | „Umí… aby rozuměl každý“ je sebehodnocení. Nová věta popisuje práci, ne úroveň. |
| `team.quote.body` | Chtěli jsme vložku, která nám vysvětlí náš vlastní krok. Nenašli jsme ji, tak ji stavíme. | Chtěli jsme vložku, která nám ukáže, jak doopravdy běháme. Nenašli jsme ji, tak ji stavíme. | We wanted an insole that would show us how we actually run. We couldn’t find one, so we are building it. | „Vložka, která vysvětlí krok“ není česky; vložka krok nevysvětlí, ukáže, jak běháme. |
| `proto.lead` | Prototyp chytré vložky, který mění každý krok na data, se kterými se dá pracovat. Dost tenký na to, aby o něm člověk nevěděl. Dost přesný na to, aby se na něj dalo spolehnout. | Prototyp chytré vložky, který z tlaku pod chodidlem dělá data o kroku. Ohebná elektronika, Bluetooth LE a aplikace, která z naměřených hodnot sestaví tlakovou mapu. | A smart-insole prototype that turns pressure under the foot into data about the step. Flexible electronics, Bluetooth LE and an app that builds a pressure map from the readings. | Dva nezměřené sliby (neviditelnost, spolehlivost) a kalk „data, se kterými se dá pracovat“ pryč. Zůstává popis toho, co prototyp je. |
| `proto.how.title` | Tři vrstvy. | Tři kroky. | Three steps. | Obsah jsou tři procesní kroky, ne vrstvy. „Vrstvy“ patří fyzické konstrukci. |
| `proto.step1.body` | 128 FSR bodů v návrhu čte tlak pod chodidlem mnohokrát za sekundu. | Tlak pod chodidlem snímá FSR matice. V návrhu desky má 128 adresovatelných míst. | An FSR matrix senses pressure under the foot. In the board design it has 128 addressable points. | „Mnohokrát za sekundu“ je vzorkovací frekvence, kterou žádný projektový soubor neuvádí (`product.md` §2.4). Vypuštěno. |
| `proto.step2.body` | Ohebná deska a BLE rádio posílají proud dat do telefonu — bez kabelu, bez přijímače. | Ohebná deska posílá data přes Bluetooth LE do telefonu. Bez kabelu a bez přijímače. | A flexible board sends the data to the phone over Bluetooth LE. No cable, no receiver. | „Proud dat“ je doslovný překlad „data stream“. Kratší věta, stejný fakt. |
| `proto.step3.body` | Aplikace mění tlakové mapy na kadenci, typ došlapu a zatížení krok za krokem. | Aplikace z tlakových map počítá kadenci, dobu kontaktu a typ došlapu. | The app turns pressure maps into cadence, contact time and strike type. | Vyjmenovává tři metriky, které aplikace skutečně počítá. „Zatížení“ mezi ně nepatří. |
| `proto.feature1.body` | Přesně vidíte, kde se chodidlo opírá — pata, střed, špička — a jak se to mění s únavou. | Tlaková mapa ukáže, kde se chodidlo opírá – pata, střed, špička – a jak se to během běhu mění. | The pressure map shows where the foot loads — heel, midfoot, toe — and how that changes during a run. | „Přesně“ je tvrzení o přesnosti; „s únavou“ korelace, kterou neměříme. Mapa ukazuje tlak v čase. |
| `proto.feature2.body` | Živá data během běhu, srozumitelné shrnutí po něm. Žádné hledání v tabulkách. | Data během běhu a srozumitelné shrnutí po něm. To podstatné na první pohled. | Data during the run and a clear summary after it. What matters, at a glance. | „Žádné hledání v tabulkách“ útočí na jiné aplikace. Pozitivní verze říká stejný přínos. |
| `proto.feature3.title` | Navržená tak, aby zmizela. | Konstrukce, která se ohne. | A build that flexes. | „Aby zmizela“ je slib neviditelnosti. Ohebnost je doložená. |
| `proto.fsr.intro` | Tlak pod chodidlem není jedno číslo. Je to plocha, která se během kroku mění. Abychom ji zachytili, potřebujeme matici senzorů, multiplexer, převod na číslo a cestu do telefonu. | Tlak pod chodidlem není jedno číslo. Je to plocha, která se během kroku mění. Abychom ji zachytili, musí data projít od matice senzorů přes multiplexer a převodník až do telefonu. | Pressure under the foot is not a single number. It is an area that changes through the step. To capture it, the data has to travel from the sensor matrix through a multiplexer and a converter all the way to the phone. | Čtyři podstatná jména v řadě nahrazena jednou větou o cestě dat. |
| `proto.fsr.legend2.desc` | 16 řádků a 8 sloupců jako signál, dva vodiče zem. Konektor má 26 pinů. | 16 řádků a 8 sloupců jako signál, dva zemnicí vodiče. Konektor má 26 pinů. | 16 rows and 8 columns as signal, two ground wires. The connector has 26 pins. | „Vodiče zem“ není česky; „zemnicí vodiče“ je standardní termín. |
| `proto.fsr.legend3.desc` | Tolik hodnot dnes prochází datovou cestou do aplikace. Ne 128. | Tolik hodnot dnes prochází datovou cestou do aplikace. Matice v návrhu má 128 míst. | That many values travel through the data path to the app today. The matrix in the design has 128 points. | „Ne 128.“ byla oprava namířená na čtenáře. Nahrazeno pozitivním faktem. |
| `proto.fsr.zones.note` | Těchto pět míst dnes vstupuje do datové cesty. Matice v návrhu desky má míst 128. | Těchto pět míst dnes vstupuje do datové cesty. Matice v návrhu desky má 128 míst. | These five positions enter the data path today. The matrix in the board design has 128 of them. | Slovosled „má míst 128“ není česky. Význam i čísla stejné. |
| `proto.chain5.body` | Firmware vybírá řádek, čte sloupec a skládá data. Pro plnou matici není v dostupných repozitářích. | Vybere řádek, přečte sloupec a složí data. Celou matici zatím nezpracovává. | It selects a row, reads a column and assembles the data. The full matrix is not processed yet. | Druhá věta neměla podmět a „v dostupných repozitářích“ je interní jazyk. Tvrdí se jen to, co platí o datové cestě. |
| `proto.fsr.scan.legend2` | Celá matice se tak přečte jako 128 sekvenčních měření. Mezi nimi vzniká mapa kroku. | Celá matice se tak přečte jako 128 sekvenčních měření. Z těch pak vzniká mapa kroku. | The whole matrix is read as 128 sequential measurements. Together they form the map of a step. | „Mezi nimi vzniká mapa“ je nesrozumitelné; mapa vzniká z naměřených hodnot. |
| `proto.fsr.scan.body` | Matice se nečte naráz. Řádky budí multiplexer 74HC4051 a expandér MCP23017, sloupce přes druhý multiplexer ústí do jednoho analogového vstupu. | Matice se nečte naráz. Osm řádků budí přímo expandér MCP23017, zbylých osm multiplexer 74HC4051. Sloupce přes druhý multiplexer ústí do jednoho analogového vstupu. | The matrix is not read all at once. Eight rows are driven directly by the MCP23017 expander, the other eight through a 74HC4051 multiplexer. The columns run through a second multiplexer into a single analogue input. | Původní věta měla obrácený podmět (řádky budí multiplexer) a zakrývala, kolik řádků jde přímo. Opraveno podle netlistu. |
| `proto.fsr.fw.body3` | Firmware pro celou matici není v dostupných repozitářích. Datová cesta prototypu dnes pracuje s pěti tlakovými zónami – palec, dvě místa v přednoží, vnější hrana a pata. | Firmware zatím celou matici nezpracovává. Datová cesta prototypu dnes pracuje s pěti tlakovými zónami – palec, dvě místa v přednoží, vnější hrana a pata. | The firmware does not process the full matrix yet. The prototype’s data path currently works with five pressure zones — big toe, two forefoot spots, outer edge and heel. | „Není v dostupných repozitářích“ popisuje náš filesystem, ne produkt. Stejný fakt, řečeno pro čtenáře. |
| `proto.fsr.link.title` | Z dat obraz | Z dat je obraz | Data turns into a picture | Titulkový fragment bez přísudku; doplněno do věty. |
| `proto.fsr.open.body` | Vzorkovací frekvence matice, kalibrace v jednotkách tlaku, velikost paketů ani výdrž baterie nejsou změřené. Nepíšeme je, dokud je mít budeme. | Vzorkovací frekvence matice, kalibrace v jednotkách tlaku, velikost paketů ani výdrž baterie zatím nejsou změřené. Zveřejníme je, až je budeme mít. | Frame rate, calibration in pressure units, packet size and battery life have not been measured yet. We will publish them when we have them. | „Nepíšeme je, dokud je mít budeme“ je krkolomné. Stejný závazek, srozumitelně. |
| `proto.fsr.meaning.body` | Když vidíte, kde se noha opírá a jak se tlak během kroku přesouvá, máte s čím pracovat. Ne podle pocitu, ale podle vlastního měření. | Když vidíte, kde se noha opírá a jak se tlak během kroku přesouvá, můžete s tím pracovat. Ne podle pocitu, ale podle vlastního měření. | When you can see where the foot loads and how pressure shifts through the step, you can work with it. Not by feel — by your own measurement. | „Máte s čím pracovat“ je stejná krkolomná konstrukce jako „data, se kterými se dá pracovat“. |
| `img.team.sprint.alt` | Tým InovaSole na Samsung Innovation Sprint | Tým InovaSole na studentském workshopu Samsungu | The InovaSole team at a Samsung student workshop | Název ani rok akce nejsou doložené (§11) a nový `about.sub` mluví o workshopu. Sladěno, aby alt neuváděl neověřený název. |

### Ponechané bez změny

| String | Proč |
|---|---|
| `home.hero.tagline` „Svoboda v každém kroku.“ | Značková linka z `docs/brand.md`; funguje a je krátká. |
| `home.hero.subline` | Přesně popisuje, co prototyp dělá (měření tlaku) a nic neslibuje navíc. |
| `home.press.*` (headline, quote, byline, credit, source) | Publikovaný titulek, citace a zdroj. Nemění se, i kdyby zněly senzačně — jsou to citace. |
| `footer.title` / `footer.note` | „Pojďme se spojit.“ a „Máte otázku, nápad nebo jen zvědavost?“ jsou přímé a lidské. Opakování s H1 kontaktu je záměr šablony. |
| `footer.status` | „SoleSens je prototyp ve vývoji.“ je kotva celé poctivosti webu. |
| `about.story.sub`, `about.timeline1–3` | Už konkrétní a lidské („mrtvé desky“, „pěna, izolepa a hodně optimismu“). |
| `about.mission.p1–p3` | Tři krátké principy; silné tak, jak jsou. |
| `proto.chain1–4` (body) | Technický popis, který je jasný a ověřený. |
| `proto.fsr.sensor.body`, `body2` | Učebnicové vysvětlení FSR; správné a čtivé. |
| `proto.fsr.matrix.body3` | Věta, která drží rozdíl 128 míst vs. osazené senzory. Nedotýkat se. |
| `proto.fsr.scan.body3` | Přeslech a jeho chybějící kompenzace; limitující tvrzení, které tam patří. |
| `contact.*` včetně popisků, placeholderů, hlášek a validací | Užitný text: krátký, zdvořilý, bez tónu k opravě. Změna by jen riskovala kontrakt validace. |
| Jména, role a alty týmu | Jména a obory jsou fakta; alt je „jméno + obor“. |
| H1 „SoleSens“, „SOLE / SENS“ | Wordmark, ne copy. |
| Meta titulky a popisky (META v `i18n.js`) | Věcné, v limitu, bez tónového problému; navíc nejsou viditelné na stránce. |
| `home.who.stat3` „2024 / začátek projektu“ | Číslo se nemění. Zároveň upozorňuji: §4.2 a §12 tohoto dokumentu vedou rok 2024 jako nedoložený — rozhodnutí patří researcherovi, ne tomuto průchodu. |

### Poznámky pro orchestrátora a frontend

1. **Několik změn snižuje tvrzení, ne jen tón** — `proto.step1.body` (vypuštěná vzorkovací frekvence), `proto.feature1.body` (vypuštěná vazba na únavu), `proto.lead` a `about.lead` (vypuštěná neviditelnost a spolehlivost), `proto.feature3.title` („aby zmizela“). Všechno byly nepodložené sliby; prosím potvrdit, že je to zamýšlený zásah do claimů, ne jen kosmetika.
2. **Opravené technické věty** — `proto.fsr.scan.body` (kdo budí řádky) a `proto.fsr.legend2.desc` (zemnicí vodiče) vycházejí z netlistu v `docs/product.md` §2.2. Vhodné je ještě jedno čtení researcher-em.
3. **`home.who`** se skládá ze tří klíčů (`title1`, `title2a`, `title2b`). Mezi `title2a` a `title2b` musí zůstat mezera a `title2b` si ponechá `class="mark mark--inline"`.
4. **`img.team.sprint.alt`** je změna z důvodu faktické konzistence, ne tónu. Pokud tým potvrdí oficiální název akce, lze přesnější variantu vrátit.
5. **`proto.how.title`** mění „vrstvy“ na „kroky“, protože obsah jsou tři procesní kroky. Slovo „vrstvy“ zůstává vyhrazené fyzické konstrukci vložky.
6. Žádný string se nepřidává ani neodebírá, počet klíčů v `EN_TEXT` zůstává stejný. `404.html` a právní řádky nejsou součástí tohoto průchodu.
