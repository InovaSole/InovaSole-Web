# SoleSens — ověřená produktová fakta

**Verze:** 1.0 · **Datum:** 30. 11. 2026 · **Autor:** research agent
**Rozsah:** pouze to, co je doloženo v projektových souborech nebo v ověřitelných veřejných zdrojích.
**Pravidlo:** kde není důkaz, je to napsané jako *nedoloženo*. Nic v tomto dokumentu není odhad prezentovaný jako fakt.

### Seznam primárních zdrojů (dále jen „ZDROJ")

| ID | Soubor / URL | Datum | Co dokládá |
|---|---|---|---|
| Z1 | `~/Desktop/SoleSens-Electronics/SoleSens-FSR/PCB 1.1.kicad_sch` | uloženo 29. 11. 2026 15:33 | zapojení, netlist, počty pinů, obsazení konektorů |
| Z2 | `…/SoleSens-FSR/PCB 1.1.kicad_pcb` | uloženo 29. 11. 2026 14:17 | 4 měděné vrstvy, 1253 spojů, 175 prokovů, footprinty, baterie 49×49×0,8 mm |
| Z3 | `…/SoleSens-FSR/KAPACITNI-MODUL-PSoC.md` | 20. 10. 2026 | historie návrhu, „FSR matice 8×8, osazeno 32 senzorů", plán kapacitní vrstvy |
| Z4 | `…/SoleSens-FSR/Fotky/PCB 1.1-user-check.png` | starší export schématu | dřívější verze: J3 „FSR matrix 8x8", 18 pinů, bez PSoC |
| Z5 | `~/Desktop/SoleSens-Code/backend/modules/analyzer.py` | — | „Analyzuje surová data z **5 FSR čidel** jedné vložky" |
| Z6 | `~/Desktop/SoleSens-Code/app/src/hooks/useInsoleBle.ts`, `types/run.ts` | — | BLE klient, CSV o 5 hodnotách, výpočet metrik |
| Z7 | `…/SoleSens-FSR/blender/README.md`, `blender/web/index.html` | — | 3D model vložky (4 vrstvy, 0,8/5/0,2 mm, „35 mm") |
| Z8 | `…/SoleSens-FSR/Obrysy/elektrody_obrys.svg` | 30. 10. 2026 | kresba elektrod – řádky/sloupce na obrysu vložky + konektorový vývod |
| Z9 | https://www.blesk.cz/clanek/regiony-ostrava/841411/… | 13. 6. 2026 15:30 | rozhovor, 4. místo, ceny, citát Viktora Gajdy |
| Z10 | https://solvefortomorrow.cz/rocniky/2025/ | — | oficiální výsledky SFT 2025/26, finále 23. 4. 2026 Praha |
| Z11 | https://www.ceske-novinky.cz/2026/04/29/… , https://www.technickytydenik.cz/…/63197.html | 29. 4. 2026 | výsledková listina SFT 2025/26 (Cena publika + SPORT&TECH) |
| Z12 | https://www.solvefortomorrow.cz/assets/uploads/2025_26/pravidla-gdpr/2026-27_SFT%2006_WEB_Pravidla_FINAL.pdf | 17. 6. 2026 | pravidla: do evropského kola postupují **vítězné týmy národních kol** |
| Z13 | Figma (aktuální soubor, stránka „Page 1") | 30. 11. 2026 | texty designu, které je třeba ověřit |

**Metodická poznámka:** dokument rozlišuje čtyři různé pojmy, které se v marketingu běžně slévají:
**(a)** fyzický senzor = kus FSR materiálu/elektrody ve vložce;
**(b)** měřicí místo = průsečík řádku a sloupce, který elektronika umí adresovat;
**(c)** elektronický kanál = vodič/pin, který do daného místa vede;
**(d)** senzorová vrstva = samostatná fólie s jiným fyzikálním principem.

---

## 1. Co SoleSens je

SoleSens je prototyp chytré běžecké vložky vyvíjený čtyřčlenným týmem studentů z Ostravy (Viktor Gajda, Matouš Byrtus, Tobiáš Firla, Vojtěch Kalabza). Vložka má v sobě tenkou flexibilní elektroniku: matici tlakových senzorů FSR, šestiosý pohybový senzor (MPU-6050), mikrokontroler ESP32-C3 s Bluetooth LE a slot na microSD kartu; k tomu existuje mobilní aplikace (Expo/React Native) a serverová část (FastAPI), které mají data z vložky přijímat, ukládat a převádět na metriky běhu. K datu tohoto dokumentu jde o **prototyp ve vývoji**: návrh desky je dokončený včetně layoutu, fyzický prototyp existuje (vyjádření týmu a fotografie pro Blesk), ale datová cesta firmware → BLE → aplikace je doložena jen zčásti a firmware vložky v dostupných souborech chybí. Nic z toho není hotový komerční produkt a tým sám v rozhovoru pro Blesk mluví o sériové výrobě jako o cíli, ne o současnosti (Z9).

---

## 2. Princip snímání tlaku (co opravdu dokládá schéma)

### 2.1 Fyzikální princip

Tlak se snímá **rezistivně (FSR — force sensing resistor)**. Vložka nese elektrodovou fólii, kde se kříží řádkové a sloupcové vodiče; v průsečíku je tlakově vodivý materiál. Čím větší tlak, tím nižší odpor mezi řádkem a sloupcem. To je jediný princip, který je v projektu doložený pro tlak — kapacitní větev je zatím jen návrh (viz 2.5).

### 2.2 Zapojení (Z1, netlist)

- **Řádky 0–7** se budí přes `MUX1` (74HC4051, 8:1). Jeho společný pin (COM) je připojen na `GPIO4` (net `ROW_DRIVE`), adresní vstupy `ROW_A0–A2` pocházejí z expanderu `MCP23017` (GPA0–GPA2), enable `ROW_EN` z GPA6 (pull-up 10 k).
- **Řádky 8–13, 16, 17** (8 řádků) budí přímo expander `MCP23017` přes piny **GPB0–GPB7**.
- **Sloupce 0–7** vedou přes `MUX2` (74HC4051, 8:1) na jediný analogový vstup **`GPIO3`**; adresy `COL_A0–A2` z GPA3–GPA5, enable `COL_EN` z GPA7. Na uzlu `GPIO3` je pull-down `R2` 10 k na GND.
- **Konektor J3** = 26pinový FPC 0,5 mm (Hirose FH12-26S), ve schématu pojmenovaný **„FSR matrix 16x8"**: piny 1–8 = `COL0–COL7`, piny 9–16 = `ROW0–ROW7`, piny 17–18 = GND, piny 19–26 = `ROW8…ROW17`. Do fólie tedy vede **24 signálových vodičů + 2× GND**.

> **Poznámka k důvěře:** rozdělení řádků na dvě skupiny (0–7 přes mux z `GPIO4`, 8–17 přímo z expanderu) je zvláštní konstrukční kompromis — každá skupina má jiný budicí člen, a tudíž pravděpodobně jiné chování. Že by firmware takto matici skutečně skenoval, není nikde doloženo (firmware není k dispozici). Schéma dokazuje **zapojení**, ne funkčnost.

### 2.3 Signálová cesta a převod na data

1. Firmware vybere řádek (MUX1 nebo jeden pin GPB) a přivede na něj 3,3 V.
2. Expandér `MCP23017` vybere sloupec (`MUX2`), ten připojí daný sloupec na `GPIO3`.
3. Na `GPIO3` vznikne **dělič napětí**: 3,3 V → FSR v průsečíku → vodič sloupce → 10 kΩ na zem. Větší tlak ⇒ menší odpor FSR ⇒ **vyšší napětí** na ADC.
4. ADC v ESP32-C3 hodnotu přečte; další kombinace řádek × sloupec se opakuje.

**Kolik měření padne na jeden „snímek" matice:** 16 řádků × 8 sloupců = **128 sekvenčních ADC převodů** (Z1). Není to 128 paralelních kanálů — je to jeden ADC, který se 128× přepne.

**Co v zapojení NENÍ** (a tedy se o tom nesmí mluvit jako o funkci):
- žádný analogový front-end pro FSR (zesilovač, TIA, anti-aliasing) — jen jeden pull-down rezistor;
- žádné kompenzace „ghostingu" v hardware (starší poznámka v projektu to zmiňuje jako TODO, Z4);
- **žádný vibrační/haptický měnič** — oficiální popis na solvefortomorrow.cz („stélka vibracemi upozorňuje na chyby") tedy **není v hardware implementován**;
- žádný nabíjecí obvod (charger IC) — na desce je jen bateriový konektor/testovací body a spínací obvod.

### 2.4 Vzorkování — co lze a co nelze tvrdit

- **Rychlost snímku není nikde v projektu uvedená.** Nelze publikovat „X× za sekundu".
- Zdrojem času v aplikaci je příchod BLE paketů (`Date.now()`), nikoli časová značka ze vložky (Z6) — o přesné vzorkovací frekvenci ani o časové synchronizaci tedy nic nevíme.
- U kapacitní větve dokument Z3 plánuje 50–100 Hz; to je **plán**, ne naměřená hodnota, a týká se jiného obvodu.

### 2.5 Kapacitní větev (druhá senzorová technologie)

- Ve schématu je `U5` = **CY8C4147AZI-S453** (PSoC 4, TQFP-48) s `Cmod` 2,2 nF a `Csh` 10 nF, napájený z 3,3 V, na I2C (SDA/SCL) s adresou 0x08 (adresa dle Z3).
- Přes konektor **J4** (26pin FPC, použito 18 pinů) vede **8 TX (`COL_TX0–7`) + 8 RX (`ROW_RX0–7`) + SHIELD + GND** ⇒ **mutual-capacitní matice 8 × 8 = 64 uzlů**.
- Shield je vyveden samostatně (`/SHIELD`, U5 pin 23) — návrh počítá s aktivním stíněním.
- Stav: **nakresleno ve schématu, bez firmwaru a bez testů.** Dokument Z3 z 20. 10. 2026 uvádí jako chybějící „PSoC firmware" a „Testy kapacitní matice"; od té doby přibyl jen obvod ve schématu, důkaz o funkčnosti není.

---

## 3. Přesná čísla: senzory vs. body vs. kanály vs. vrstvy

| # | Parametr | Hodnota | Důkaz | Jistota |
|---|---|---|---|---|
| 3.1 | **Fyzické FSR senzory ve vložce (kusy)** | **nedoloženo.** Jediný zapsaný údaj: „FSR matice 8×8, **osazeno 32 senzorů**" (stav 20. 10. 2026). Samotná senzorová fólie vložky v žádném repozitáři není. | Z3 ř. 41; Z8 (pouze kresba elektrod, bez počtu) | **NÍZKÁ** |
| 3.2 | **Adresovatelná měřicí místa v návrhu** | **128** = 16 řádků × 8 sloupců | Z1: J3 „FSR matrix 16x8", nety `ROW0…ROW17`, `COL0…COL7`, MUX1/MUX2 + 8 řádků z MCP23017 | **VYSOKÁ** (že to schéma adresuje) / **NÍZKÁ** (že tolik míst je fyzicky ve vložce) |
| 3.3 | **Elektronické kanály do FSR fólie** | **24 signálových vodičů** (16 řádků + 8 sloupců) + 2 GND, na 26pinech FPC | Z1 (J3) | **VYSOKÁ** |
| 3.4 | **Analogové vstupy do ADC** | **1** (`GPIO3`), multiplexovaný | Z1 (`/GPIO3` = MUX2 COM + R2 10 k) | **VYSOKÁ** |
| 3.5 | **Multiplexery** | **2× 74HC4051** (8:1) = 16 přepínaných cest; MUX1 = řádky, MUX2 = sloupce | Z1; Z3 §2.1–2.2 | **VYSOKÁ** |
| 3.6 | **Přímé řádkové budiče** | **8** (MCP23017 GPB0–GPB7) | Z1 | **VYSOKÁ** |
| 3.7 | **Kapacitní měřicí místa** | **64** = 8 TX × 8 RX (návrh) | Z1 (J4, U5), Z3 §4 | **STŘEDNÍ** (návrh existuje, funkčnost netestována) |
| 3.8 | **Senzorové vrstvy** | **1 rezistivní FSR vrstva** v provozu + **1 kapacitní vrstva** navržená (neosazená/neotestovaná). Tvrzení „dvě senzorové vrstvy" je tedy **plán, ne hotová funkce**. | Z1 (J3 vs. J4), Z3 §4 | **STŘEDNÍ** |
| 3.9 | **Kanály v datové cestě software** | **5** hodnot na vzorek (palec, vnější palcová kost, malíková kost, vnější část nohy, pata) | Z5 („5 FSR čidel jedné vložky"), Z6 (`RawSensorRecord`) | **VYSOKÁ** |
| 3.10 | **Vzorkovací frekvence matice** | **nedoložena** | — | — |
| 3.11 | **Rozlišení ADC** | dáno MCU (ESP32-C3, 12bit SAR); konfigurace v projektu není doložena | — (parametr čipu, ne projektu) | **NÍZKÁ** pro projekt |

### 3.1 Co z toho plyne pro „128 bodů"

Schéma **skutečně adresuje 128 průsečíků** — to je doložené a obhajitelné. Ale:

- **PCB 1.1 sice žádné tlakové senzory neobsahuje** — je to řídicí deska; senzory jsou na samostatné fólii vložky, připojené přes konektory J3 (FSR) a J4 (kapacitní). Fólie vložky není v žádném repozitáři, takže počet skutečně osazených senzorů nelze z PCB ověřit;
- dřívější export schématu (Z4) byl navržený na **8×8 = 64** míst (J3 „FSR matrix 8x8", 18 pinů, poznámka „placeholder pins for matrix"); rozšíření na 16 řádků (tedy 128 míst) je změna z konce listopadu 2026;
- dokument Z3 mluví o **32 osazených senzorech** v matici 8×8, tedy o polovině tehdejších 64 pozic;
- **firmware ani aplikace o 128 bodech nevědí** — datová cesta je postavená na 5 hodnotách (Z5, Z6);
- fyzická fólie vložky (kolik má skutečně elektrod) není v žádném souboru k dispozici.

**Proto: „128" je parametr návrhu desky, nikoli parametr dnešního prototypu.** „30 tlakových bodů" v designu (Z13) **není podloženo ničím** — žádný soubor neuvádí 30; doložená čísla jsou 128 (adresovatelná místa), 64 (dřívější matice / kapacitní uzly) a 32 (osazené senzory) a 5 (kanály v software).

### 3.2 Poznámka k rozporům, které je třeba hlásit

1. **Vrstvy PCB:** dokument Z3 (20. 10. 2026) tvrdí „Aktuální PCB 1.1 je **2vrstvá**; 4vrstvá bude nová revize". Soubor Z2 z 29. 11. 2026 ale deklaruje **4 měděné vrstvy** (F.Cu, In1.Cu, In2.Cu, B.Cu) a má na vnitřních vrstvách 244 + 201 spojů. **Aktuální stav = 4 vrstvy**; dokument Z3 je zastaralý.
2. **16 vs. 8 řádků:** schéma (Z1) je 16×8, dokumentace (Z3) i starší export (Z4) jsou 8×8. Bez potvrzení autora nelze říct, která verze odpovídá fyzicky vyrobené desce.
3. **Kapacitní konektor:** J4 je 26pinový, ale použito je 18 pinů; piny 19–26 jsou ve schématu nezapojené (ERC je hlásí jako chybu). Není jasné, zda jde o rezervu, nebo nedokončený návrh.
4. **Nabíjení:** na desce není nabíjecí obvod, ale testovací body se jmenují „charge Battery +". Způsob nabíjení není z projektu doložen.

---

## 4. Stav prototypu

### 4.1 Doloženo jako existující

| Oblast | Stav | Důkaz |
|---|---|---|
| Návrh hlavní desky (PCB 1.1) | Kompletní schéma i layout: 4 měděné vrstvy, 1253 spojů, 175 prokovů, 50 footprintů, 18 výplní (B.Cu); ERC hlásí 18 chyb typu „pin nezapojen" (SD karta, AUX piny MPU, piny 19–26 na J4) a 2 varování — **žádný zkrat, žádná chyba na FSR ani kapacitní části** | Z1, Z2, vlastní ERC běh 30. 11. 2026 |
| Řídicí elektronika | ESP32-C3 SuperMini, MPU-6050 (0x68), MCP23017 (0x20), 2× 74HC4051, microSD, soft-latch napájení s buzením `FSR_WAKE` | Z1 |
| Deska jako fyzický objekt | existuje 3D model, náhledy, PDF a fotogalerie; Blesk (Z9) mluví o prototypu, SFT (Z10) o „funkčním prototypu" | Z2, Z9, Z10 |
| Mobilní aplikace (prototyp) | Expo/React Native: přihlášení/uživatel, live obrazovka (kadence, doba kontaktu, typ došlapu, tempo, vzdálenost), heatmapa chodidla, historie běhů, analýza po běhu, CZ/EN | Z6 |
| BLE na straně aplikace | klient `react-native-ble-plx`, služba `12345678-…-1234567890ab`, zařízení `SoleSens_Insole`, příjem CSV | Z6 |
| Server | FastAPI backend: účty, tokeny, ukládání běhů, analytika (GCT, trend zátěže, asymetrie), CSV import | Z5 |
| 3D model vložky pro web | 4 vrstvy (podešev 0,8 mm, mezivrstva 5 mm, flex 0,2 mm, stélka), sken zvětšený ×1,35 | Z7 |

### 4.2 Ve vývoji / nedokončené

- **Firmware vložky není v žádném dostupném repozitáři.** Aplikace má v komentáři „BLE config (musi odpovidat ESP32)", takže firmware existuje mimo tyto soubory; jeho chování (počet kanálů, frekvence, formát) lze ověřit jen z protokolu, který očekává aplikace: **5 čísel oddělených čárkou**.
- **128bodová matice:** adresování je ve schématu, ale firmware pro 16 řádků, kalibrace ani převod na tlak (jednotky) nejsou doloženy.
- **Kapacitní vrstva:** obvod ve schématu hotový, chybí firmware PSoC, testy a kalibrace (Z3 §11).
- **BLE end-to-end:** nelze z files ověřit, že vložka skutečně posílá data do telefonu; doložena je jen klientská strana.
- **Přesnost metrik:** aplikace počítá vzdálenost a tempo z kadence lineárním modelem (`rychlost = kadence × 0,05`), kadence > 220 se v UI nahrazuje konstantou 175 (Z6). Backend má u doby kontaktu záložní syntetickou hodnotu `245 + zbytek` (Z5). **Žádná z metrik není validovaná proti referenci.**
- **Levá/pravá rovnováha:** data pocházejí z **jedné** vložky; backend to komentuje „Protože máme jednu vložku, balance je vždy 100/0" (Z5). Případné „L/R" v UI je proto zavádějící.

### 4.3 Plánované (nikoli hotové)

- matice o 128 bodech jako produktová funkce;
- kapacitní snímání tlaku (8×8) jako druhá vrstva pro spojité měření;
- 4vrstvá deska s vyhrazenou shield vrstvou (Z3 §8) — *pozor, aktuální deska už 4 vrstvy má, ale bez dedikované shield vrstvy*;
- sériová výroba a vložka na míru (Z9, vyjádření týmu);
- přenos do chytrých hodinek (Z9: „Data půjdou do chytrých hodinek") — žádná watch aplikace v repozitářích není;
- haptická zpětná vazba (popis na solvefortomorrow.cz i Blesk) — v hardware není.

---

## 5. Ověřená a neověřená tvrzení

### 5.1 Ověřeno — lze publikovat

| Tvrzení | Verdikt | Zdroj |
|---|---|---|
| Účast v programu **Samsung Solve for Tomorrow**, ročník 2025/26, tým **Inovateam**, SPŠEI Ostrava | **OVĚŘENO** | Z10, Z11, Z9 |
| **Cena publika** a **Cena „Sport & Tech"** na národním finále | **OVĚŘENO** (organizátor i tisk) | Z10, Z11 |
| Finále **23. 4. 2026 v Praze** | **OVĚŘENO** | Z10 |
| **4. místo celkově** | **OVĚŘENO, ale pouze tiskem** — Blesk: „V kategorii Sport&Tech zvítězili, celkově pak skončili čtvrtí, ale to doslova jen o vlásek. Navíc získali cenu publika." Organizátor 4. místo nezveřejňuje (vyhlašuje 1.–3. + Cenu publika + Sport&Tech). | Z9 |
| Článek **Blesk.cz, 13. 6. 2026, autor Michal Charbulák**, titulek „Zachráníme kolena! Studenti z Ostravy vymysleli „mluvící" boty na běh" | **OVĚŘENO** (celý text dohledán) | Z9 |
| Citát **Viktora Gajdy**: „Díky tomu budou moci za běhu upravovat techniku běhu i došlapu. Zjistí četnost i délku kroků." | **OVĚŘENO jako doslovná část** — v originále pokračuje: „Také informace o náklonu a zrychlení běhu. Data půjdou do chytrých hodinek. Naším cílem je zbavit běžce zdravotních trablí i mobilů." Zkrácení musí být označeno výpustkou. | Z9 |
| Tým: čtyři studenti, v době článku **16 let**, 1. ročník ostravské průmyslovky | **OVĚŘENO** | Z9 |
| Vložka měří tlak, tým ji „stále vylepšuje" a chce na trh | **OVĚŘENO** (vyjádření týmu) | Z9 |
| Existuje **mobilní aplikace – prototyp** s heatmapou a metrikami | **OVĚŘENO v kódu** (běží/neběží na zařízení nelze z files potvrdit) | Z6 |
| **BLE** je použitá technologie (čip to umí, aplikace to implementuje) | **OVĚŘENO jako technologie**, end-to-end neověřeno | Z1, Z6 |
| Flexibilní PCB, FSR senzory, ESP32-C3, MPU-6050 | **OVĚŘENO** | Z1, Z2 |

### 5.2 Neověřeno — nepublikovat bez potvrzení

| Tvrzení (Figma / web) | Verdikt | Vysvětlení |
|---|---|---|
| „**128-point pressure matrix**" jako hotová funkce / „128 points, stable under load" (sekce WHAT WORKS NOW) | **ČÁSTEČNĚ OVĚŘENO** — 128 je adresovatelných míst v návrhu desky; „stable under load" není ničím doloženo a firmware 128 bodů nezpracovává. | Z1 vs. Z5/Z6 |
| „**30 pressure points now**" | **NEOVĚŘENO** (nikde v projektu se číslo 30 nevyskytuje). Doložená čísla: 32 osazených senzorů (10/2026), 5 kanálů v software. | Z3, Z5 |
| „**Samsung Innovation Sprint 2024**" / „SAMSUNG SIS 2024" | **NEOVĚŘENO.** Program Innovation Sprint reálně existuje (jednodenní workshop SFT), ale oficiálně doložený sprint proběhl **v říjnu 2025 v Brně**; pro rok 2024 veřejný záznam není. Hrozí chyba o rok. | solvefortomorrow.cz (2025/26, 2026/27) |
| „**EUROPEAN ROUND 2027**" / „ticket to the European round" | **NEOVĚŘENO, riziko sporu.** Pravidla SFT 2026/27: „Vítězné týmy z národních kol jsou nominovány do evropského kola." Tým národní kolo nevyhrál (4. místo + 2 ceny). Oficiální stránka 2025/26 zmiňuje účast „vybraných zástupců", ale žádná veřejná zpráva nepotvrzuje nominaci Inovateamu na evropské kolo 2027. | Z12, Z10 |
| „**35 mm** total height" (overlay 3D dema) | **ZAVÁDĚJÍCÍ.** Je to výška modelu v demu, ne tloušťka vložky; model je navíc záměrně zvětšen ×1,35 (sken 289 mm → 390 mm), takže rozměry nejsou věrné. | Z7 |
| „**4 layers**" (3D model) vs. „**5 layers**" (starý web) | **NELZE OVĚŘIT ani jedno.** 4 vrstvy = konstrukce 3D modelu (podešev/mezivrstva/PCB/stélka). 5 vrstev = starý marketingový popis materiálů (Leather-Tec, PORON, PET, flex PCB, karbon) — pro žádný z nich není v projektu podklad. | Z7, starý `index.html` |
| Tloušťka elektroniky „max. 1 mm" | **NEOVĚŘENO** — jde o vyjádření týmu do budoucna („Budou miniaturní…"), nikoli o změřený parametr. | Z9 |
| „**Three layers**" (Figma, HOW IT WORKS) | Není to počet fyzických vrstev, ale tři kroky vyprávění (Sense → Send → Understand) — nesmí se plést s konstrukcí. | Z13 |
| „**dvě senzorové vrstvy**" (FSR + kapacitní) | **PLÁN, ne funkce.** Kapacitní vrstva je nakreslená ve schématu (J4 + PSoC), ale nemá firmware ani testy (Z3 §11). | Z1, Z3 |
| Vibrační upozornění („stélka vibracemi upozorňuje") | **V ROZPORU S HARDWARE** — v PCB 1.1 není vibrační motor. | Z1 vs. Z10 |
| Nominace/účast na evropském finále v Miláně | **NEOVĚŘENO pro tento tým** (Miláno 2025 = tým VisionNex). | Z10 |

### 5.3 Tvrzení, která se NESMÍ publikovat (nesourceovaná nebo zavádějící)

Ze starého webu i z marketingu — bez zdroje, často zdravotní tvrzení:

1. **„70 %", „80 %", „89–95 %", „1–2 %"** běžeckých statistik — nikde v projektu není zdroj; typicky jde o převzaté marketingové údaje konkurence. Nepublikovat.
2. **„kadence 170–180"** jako doporučená/ideální hodnota — nesourceované tvrzení o biomechanice.
3. **„prevence zranění"**, „snižujete přetížení kolen, kyčlí a Achillovky", „Zachráníme kolena" (přejatý titulek Blesku) — zdravotní tvrzení bez klinického důkazu. Vložka není zdravotnický prostředek a nic takového nebylo testováno.
4. **„maximální návratnost energie"** (karbonová vrstva) — neměřeno, nemá podklad.
5. **„snímá polohu nohy" / „senses foot position"** — v projektu je pouze tlaková matice + IMU; „poloha nohy" v prostoru není měřena. Lze říct „tlak pod chodidlem a pohyb nohy (akcelerace, náklon)".
6. **„hodinky jsou minulostí"** a jakékoli srovnávání s hodinkami — nepodložené.
7. **Přesná čísla o tloušťce, hmotnosti, výdrži baterie, dosahu BLE** — nic z toho není změřené.
8. **„128 bodů" bez kontextu „v návrhu"** — viz 5.2.
9. **„30 bodů"** — neexistuje podklad.
10. **Fotky PCB a 3D model** — viz upozornění v `AGENTS.md`: hardware zdroje se nepublikují (jsou v `.gitignore`). Zveřejňovat lze jen render/export, který schválí orchestrátor.

---

## 6. Otevřené otázky (pro orchestrátora / tým)

**Blokující pro copy:**
1. **Kolik tlakových bodů má fyzická vložka dnes?** (32? 30? 5?) — chybí fólie/konstrukční podklad. Do té doby se číslo „30" nesmí použít a „128" jen s dovětkem „v návrhu".
2. **Je nominace na evropské kolo 2027 reálná?** Pokud ano, potřebujeme doklad (e-mail/rozhodnutí organizátora). Pokud ne, text „ticket to the European round" musí z webu zmizet.
3. **Byl Innovation Sprint v roce 2024, nebo 2025?** Rok v časové ose je třeba potvrdit, jinak hrozí faktická chyba.
4. **Jaká je skutečná tloušťka vložky a elektroniky?** Bez měření nelze publikovat žádné mm.

**Technické:**
5. Existuje firmware pro 16 řádků (128 bodů)? Kde je a jaký formát vysílá? Aplikace čeká 5 hodnot.
6. Byla deska osazena včetně PSoC (U5) a testována? Byla testována kapacitní matice?
7. Jak se deska nabíjí? (Na PCB není charger IC.)
8. Je deska skutečně 4vrstvá, nebo je to jen konfigurace v KiCadu? (Z3 tvrdí 2 vrstvy.)
9. Jaký je reálný vzorkovací kmitočet a rozlišení tlaku (jednotky)? Existuje kalibrace?
10. `elektrody_obrys.svg` ukazuje dvě obrysové křivky — jde o levou/pravou vložku, nebo o dvě fólie (řádkovou a sloupcovou)? Ovlivňuje to tvrzení o „dvou vrstvách".

**Právní / reputační:**
11. Lze použít fotografii z Blesku (autor Michal Charbulák / Blesk) a citát? Je potřeba licence nebo stačí citace se zdrojem? (Ve Figma je fotka použita — je třeba mít pokrytí.)
12. Tým v době rozhovoru tvořili nezletilí (16 let) — je souhlas se zveřejněním jmen/fotek doložen?

---

## 7. Pokyny pro copywritera

### 7.1 Čísla, která SMÍ být použita (a v jaké formulaci)

| Číslo | Povolená formulace (CZ) | Nepovolená formulace |
|---|---|---|
| 128 | „Návrh desky adresuje **128 tlakových bodů** (matice 16 × 8)." / „Pracujeme na matici o **128 bodech**." | „Vložka měří 128 bodů." / „128 bodů, stabilně pod zátěží." |
| 5 | „Prototyp dnes přenáší **5 tlakových zón** chodidla." | „Měří 5 bodů" (bez upřesnění, že jde o datovou cestu) |
| 64 | (jen v technickém textu) „kapacitní matice 8 × 8 = 64 uzlů" — vždy s dovětkem „v návrhu" | — |
| 32 | nedoporučuji používat veřejně (zastaralý údaj z 10/2026) | „32 senzorů" jako aktuální stav |
| 4 | „čtyři studenti", „čtyři disciplíny" | „4 vrstvy vložky" (nepodloženo) |
| 2× | „**dvě ceny** z národního finále" (Cena publika + Sport & Tech) | „2× vítězství" |
| 4. | „**4. místo celkově** na národním finále SFT 2026 (zdroj: Blesk, 13. 6. 2026)" | „4. místo" bez uvedení soutěže |
| 16 let | „čtyři středoškoláci" (věk jen pokud je potřeba a s datem) | — |

### 7.2 Soutěže — přesné znění

- ✅ „**Samsung Solve for Tomorrow** (národní finále, Praha, duben 2026) — **4. místo celkově**, **Cena publika** a **Cena Sport & Tech**."
- ✅ „Program Samsung Solve for Tomorrow, ročník 2025/26."
- ⚠️ „Samsung Innovation Sprint" — použít jen po potvrzení roku; bez potvrzení obecně: „začínali jsme na studentském workshopu Samsungu".
- ❌ „postup do evropského kola 2027", „ticket to the European round" — dokud není doklad.
- ❌ „Samsung SIS 2024" jako zkratka — nikdo neví, co to je, a není to ověřené.

### 7.3 Technologie — bezpečné formulace

- ✅ „tenká flexibilní elektronika s maticí tlakových senzorů (FSR)"
- ✅ „data přenáší Bluetooth LE do telefonu"
- ✅ „k pohybu nohy používáme akcelerometr a gyroskop (MPU-6050)"
- ✅ „prototyp ukládá data i na microSD"
- ✅ „aplikace zobrazuje tlakovou mapu chodidla, kadenci, dobu kontaktu a typ došlapu" — s dovětkem „u prototypu" (přesnost není validovaná)
- ❌ „měří tempo a vzdálenost" → v kódu je to **odhad z kadence**; bezpečně: „tempo a vzdálenost odhadujeme z kadence"
- ❌ „levá/pravá rovnováha" — data jsou z jedné vložky
- ❌ „vibracemi upozorní" — v hardware není motor
- ❌ „snímá polohu nohy" / „foot position"

### 7.4 Jednověté bezpečné shrnutí produktu

> „SoleSens je prototyp chytré běžecké vložky s maticí tlakových senzorů a pohybovým senzorem, který přenáší data přes Bluetooth do mobilní aplikace. S projektem tým získal dvě ceny na národním finále Samsung Solve for Tomorrow 2026 a umístil se na 4. místě."

*(Roky v časové ose — „10/2024", „2025" — jsou z Figmy a nejsou veřejně ověřené; dokud je orchestrátor nepotvrdí, nepoužívat konkrétní rok začátku.)*

### 7.5 Styl

- Mluvit o **prototypu**, ne o produktu. Žádný budoucí čas vydávaný za přítomný.
- Čísla vždy s kontextem („v návrhu", „v prototypu", „plánujeme").
- Necitovat zdravotní benefity. Max. „pomáhá porozumět rozložení tlaku a technice běhu".
- U citátu z Blesku vždy: uvozovky + „— Viktor Gajda pro Blesk, 13. 6. 2026" a výpustka, pokud je text zkrácen.
