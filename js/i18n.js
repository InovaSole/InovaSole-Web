/* ==========================================================================
   InovaSole — i18n.js
   Czech is authored in the HTML; this module only applies English on toggle.
   No library, no globals, URL never changes.
   ========================================================================== */

const STORAGE_KEY = "inovasole.lang";
const CS = "cs";
const EN = "en";

/* --------------------------------------------------------------------------
   English dictionary (one entry per data-i18n key)
   -------------------------------------------------------------------------- */

const EN_TEXT = {
  "ui.skip": "Skip to content",
  "ui.back.top": "Back to top",
  "ui.menu.open": "Open navigation",
  "ui.menu.close": "Close navigation",

  "notfound.eyebrow": "ERROR 404",
  "notfound.lead": "Nothing here.",
  "notfound.body":
    "The page you are looking for does not exist or has moved. Please start from the home page.",
  "notfound.cta": "Back home",

  "nav.home": "Home",
  "nav.about": "About",
  "nav.prototype": "Prototype",
  "nav.team": "Team",
  "nav.contact": "Contact",

  "footer.title": "Let’s connect.",
  "footer.note": "A question, an idea, or just curiosity? Write to us.",
  "footer.location": "Ostrava, Czech Republic",
  "footer.status": "SoleSens is a prototype in development.",
  "footer.legal": "© 2026 InovaSole. All rights reserved.",

  "btn.contact": "Talk to the team",

  /* Home */
  "home.hero.eyebrow": "PROTOTYPE IN DEVELOPMENT — OSTRAVA",
  "home.hero.tagline": "Freedom in every step.",
  "home.hero.subline":
    "A smart running insole that measures pressure under your foot and shows how you actually run.",
  "home.hero.more": "Learn more",
  "home.hero.cta": "View the prototype",
  "home.hero.ctaMobile": "CONTACT — LET’S CONNECT",
  "home.hero.scroll": "SCROLL",

  "home.stage1.title": "Closed. Ready.",
  "home.stage1.body": "Before you take a step.",
  "home.stage2.title": "The build opens up.",
  "home.stage2.body": "Inside the insole.",
  "home.stage3.title": "Sensors, board, data.",
  "home.stage3.body": "This is how it works.",
  "home.stage4.title": "Back to the step.",
  "home.stage4.body": "Now go run.",
  "hero.insole.alt":
    "The SoleSens smart running insole — a prototype with a flexible board and a matrix of pressure sensors.",

  "home.who.eyebrow": "WHO WE ARE",
  "home.who.title1": "Ideas don’t build themselves.",
  "home.who.title2a": "We make them",
  "home.who.title2b": "happen.",
  "home.who.body":
    "We are four students from Ostrava. We build flexible sensors, firmware and an app that turns raw readings into something you can read.",
  "home.who.stat1": "team members",
  "home.who.stat2": "awards won",
  "home.who.stat3": "national final",

  "home.vision.eyebrow": "ABOUT OUR VISION",
  "home.vision.title1": "Think beyond",
  "home.vision.title2": "what exists.",
  "home.vision.body":
    "We question the obvious approach and look for another one. Not because it looks clever, but because some problems need a different answer.",
  "home.vision.tag": "FIRST SKETCHES",
  "home.vision.proof1": "2025–26",
  "home.vision.proof2": "national final 2026",
  "home.vision.proof2.value": "4th overall",
  "home.vision.proof3": "Public Award and Sport & Tech",
  "home.vision.proof4": "national press",

  "home.proto.eyebrow": "PROTOTYPE",
  "home.proto.title1": "Technology that",
  "home.proto.title2": "moves with you.",
  "home.proto.body":
    "We are building SoleSens — an insole that joins hardware, software and data. Not a concept on paper, but a prototype that measures.",
  "home.proto.state": "WHAT WORKS NOW",
  "home.proto.item1.title": "Flexible electronics",
  "home.proto.item1.body": "FSR matrix, IMU and ESP32-C3 on a flexible board.",
  "home.proto.item2.title": "Bluetooth LE",
  "home.proto.item2.body": "Insole and phone connect without a cable.",
  "home.proto.item3.title": "App prototype",
  "home.proto.item3.body": "Pressure map, cadence and contact time.",
  "home.proto.caption1": "The start of InovaSole",
  "home.proto.caption2": "Current state",

  "home.press.eyebrow": "PRESS & AWARDS",
  "home.press.title": "They wrote about us.",
  "home.press.source": "BLESK.CZ — 13 JUNE 2026",
  "home.press.headline":
    "„Zachráníme kolena! Studenti z Ostravy vymysleli ‚mluvící‘ boty na běh“",
  "home.press.quote": "„Díky tomu budou moci za běhu upravovat techniku běhu i došlapu…“",
  "home.press.byline": "— VIKTOR GAJDA FOR BLESK, 13 JUNE 2026",
  "home.press.credit":
    "Blesk.cz, 13 June 2026 — a feature on the student team and their sensor-equipped running shoes.",
  "home.press.award1": "Public Award — Prague, April 2026",
  "home.press.award2": "Sport & Tech Award — Prague, April 2026",
  "home.press.request": "Request the full text",

  /* About */
  "about.chapter": "ABOUT US",
  "about.title1": "WHO",
  "about.title2": "WE ARE.",
  "about.lead":
    "Four students from Ostrava. One stubborn idea: put real sensing inside a running shoe — without making it feel like hardware.",
  "about.sub":
    "We started at a Samsung student workshop. Today we design flexible boards, write firmware and build the app.",
  "about.result.label": "OVERALL — SOLVE FOR TOMORROW 2026",
  "about.result.detail": "Public Award / Sport & Tech Award / Prague, April 2026",
  "about.story.chapter": "THE STORY",
  "about.story.title1": "From a sprint",
  "about.story.title2": "to a prototype.",
  "about.story.sub":
    "Prototypes, dead PCBs, one national final — and a lot of lessons that never made it into a slide deck.",
  "about.timeline1.title": "One workshop. One idea.",
  "about.timeline1.body":
    "A Samsung student workshop. The first sketches of a smart insole — foam, tape and a lot of optimism.",
  "about.timeline2.title": "From slides to schematics.",
  "about.timeline2.body":
    "We learned KiCad, ordered flex PCBs, burned a few boards and started writing our own firmware.",
  "about.timeline3.title": "Prague, national final.",
  "about.timeline3.body": "4th overall. Public Award. Sport & Tech Award.",
  "about.timeline4.date": "today",
  "about.timeline4.title": "Still building.",
  "about.timeline4.body":
    "128 addressable points in the board design, five pressure zones in the data, BLE and an app. The next revision is on the bench.",
  "about.sketch.caption": "FIRST SKETCHES — FSR MATRIX",
  "about.quote.text": "“Ideas don’t build themselves. We make them happen.”",
  "about.quote.attr": "— INOVASOLE TEAM",
  "about.mission.eyebrow": "OUR MISSION",
  "about.mission.title": "Our mission",
  "about.mission.lead":
    "We want every runner to see what is actually happening under their foot. Not estimates, but their own measured data — clearly and in time.",
  "about.mission.body":
    "That is why we build the hardware, the firmware and the app as one piece. Change one, and the others have to hold.",
  "about.mission.p1": "Measure, don’t guess.",
  "about.mission.p2": "Explain, don’t flood.",
  "about.mission.p3": "Wear it, don’t manage it.",
  "about.quote.band": "“Ideas don’t build themselves. We make them happen.”",
  "about.quote.bandAttr": "— INOVASOLE TEAM",
  "about.quote.caption": "STILL PROTOTYPING — AND STILL RUNNING",

  /* Prototype */
  "proto.chapter": "THE PROTOTYPE",
  "proto.lead":
    "A smart insole that turns pressure under your foot into data. Thin, flexible and cable-free.",
  "proto.spec1": "POINTS IN THE BOARD DESIGN",
  "proto.spec2": "PRESSURE ZONES IN THE DATA",
  "proto.spec3": "SENSOR MATRIX",
  "proto.spec4": "WIRELESS LINK",
  "proto.specNote":
    "128 is the number of addressable positions in the design, not populated sensors.",
  "proto.how.chapter": "HOW IT WORKS",
  "proto.how.title": "Three steps.",
  "proto.how.sub": "From pressure on a sensor to a number in the app.",
  "proto.step1.title": "Sense",
  "proto.step1.body":
    "A matrix of FSR points reads the pressure under your foot through every step.",
  "proto.step2.title": "Send",
  "proto.step2.body": "Insole and phone connect over Bluetooth LE. No cable, no dongle.",
  "proto.step3.title": "Understand",
  "proto.step3.body":
    "The app shows the pressure map and computes cadence, contact time and strike type.",
  "proto.how.note":
    "Prototype only. Metric accuracy has not yet been validated against a reference.",
  "proto.fsr.eyebrow": "INSIDE THE INSOLE",
  "proto.fsr.title": "How the insole feels pressure.",
  "proto.fsr.intro":
    "Pressure under the foot is not a single number. It is an area that changes through the step. To capture it we need a sensor matrix, a multiplexer, a conversion to numbers and a path to the phone.",
  "proto.fsr.legend1.term": "MEASUREMENT POINTS",
  "proto.fsr.legend1.desc":
    "Addressable intersections of the 16 × 8 matrix in the board design.",
  "proto.fsr.legend2.term": "WIRES INTO THE FILM",
  "proto.fsr.legend2.desc":
    "16 rows and 8 columns as signal, two ground wires. The connector has 26 pins.",
  "proto.fsr.legend3.term": "PRESSURE ZONES TODAY",
  "proto.fsr.legend3.desc":
    "That many values travel through the data path to the app today. Not 128.",
  "proto.fsr.svg.title": "Diagram of the five pressure zones in the insole",
  "proto.fsr.svg.desc": "Outline of an insole with five marked points: big toe, two forefoot spots, outer edge and heel.",
  "proto.fsr.zones.title": "FIVE ZONES IN THE DATA",
  "proto.fsr.zones.caption": "Big toe, two forefoot spots, outer edge, heel",
  "proto.fsr.zones.note":
    "These five positions enter the data path today. The matrix in the board design has 128.",
  "proto.fsr.zone.a": "BIG TOE",
  "proto.fsr.zone.b": "FOREFOOT",
  "proto.fsr.zone.c": "FOREFOOT",
  "proto.fsr.zone.d": "OUTER EDGE",
  "proto.fsr.zone.e": "HEEL",
  "proto.chain1.title": "Sensing points",
  "proto.chain1.meta": "16 rows × 8 columns",
  "proto.chain1.body":
    "The crossing of a row and a column is one addressable position. The board design has 128 of them.",
  "proto.chain2.title": "Multiplexers",
  "proto.chain2.meta": "2× 74HC4051",
  "proto.chain2.body":
    "One mux selects rows, the other columns. The MCP23017 expander holds the addresses and drives eight rows directly.",
  "proto.chain3.title": "Voltage conversion",
  "proto.chain3.meta": "3.3 V / 10 kΩ divider",
  "proto.chain3.body":
    "More pressure means lower FSR resistance and a higher voltage on the single analogue input.",
  "proto.chain4.title": "ADC",
  "proto.chain4.meta": "ESP32-C3, 1 input",
  "proto.chain4.body":
    "One converter switches 128 times. It is not 128 parallel measurements.",
  "proto.chain5.title": "Firmware",
  "proto.chain5.meta": "RAW → packets",
  "proto.chain5.body":
    "The firmware selects a row, reads a column and assembles the data. Firmware for the full matrix is not in the available repositories.",
  "proto.chain6.title": "App",
  "proto.chain6.meta": "BLE → pressure map",
  "proto.chain6.body":
    "Data travels over Bluetooth LE to the app, which draws the map and computes stride metrics.",
  "proto.fsr.scan.alt":
    "A grid of 8 columns and 16 rows. One highlighted row and column meet at a single measuring point.",
  "proto.fsr.scan.legend1":
    "<strong>One row × one column.</strong> The electronics connect one position, read the voltage and switch on.",
  "proto.fsr.scan.legend2":
    "The whole matrix is read as 128 sequential measurements. Together they form the map of a step.",
  "proto.fsr.scan.count": "switches per frame",
  "proto.fsr.scan.cols": "8 COLUMNS",
  "proto.fsr.scan.rows": "16 ROWS",
  "proto.fsr.sensor.title": "Resistance that falls with pressure",
  "proto.fsr.sensor.body":
    "An FSR (force sensing resistor) is a thin resistive film. With no load it presents a high resistance. As pressure rises the resistance falls, and a voltage divider turns that into a voltage the ADC can read. More pressure, higher voltage.",
  "proto.fsr.sensor.body2":
    "It does not return on/off. It returns a continuous value, so you can see the load travel from heel to toe.",
  "proto.fsr.matrix.title": "Points become a map",
  "proto.fsr.matrix.body":
    "One sensor tells you that something is happening. A matrix tells you where. The board design has 16 rows and 8 columns; their intersections form 128 addressable positions.",
  "proto.fsr.matrix.body2":
    "24 signal wires and two ground wires run into the film on a 26-pin connector. Point density decides how finely the map separates heel, midfoot and toes.",
  "proto.fsr.matrix.body3":
    "128 is how many positions the electronics can address. It does not mean that many sensors are physically in the insole today — that is an open question we are working on.",
  "proto.fsr.scan.title": "Reading the whole area",
  "proto.fsr.scan.body":
    "The matrix is not read all at once. Rows are driven by a 74HC4051 multiplexer and an MCP23017 expander; columns run through the second multiplexer into a single analogue input.",
  "proto.fsr.scan.body2":
    "One frame is therefore not 128 parallel measurements. It is one ADC switching 128 times. Many frames together produce the step.",
  "proto.fsr.scan.body3":
    "Matrices suffer from crosstalk: loading several points at once can produce a phantom point nobody is pressing. Our hardware does not compensate for it yet — it is one of the things the next revision has to solve.",
  "proto.fsr.fw.title": "From readings to data",
  "proto.fsr.fw.body":
    "The firmware selects a row, connects a column and reads the voltage. It assembles raw values into packets. This is where voltage becomes pressure.",
  "proto.fsr.fw.body2":
    "Calibration matters: the same load produces a different response at every point of the film. Without it the map would look convincing and be wrong.",
  "proto.fsr.fw.body3":
    "The firmware for the full matrix is not in the available repositories. The prototype’s data path currently works with five pressure zones — big toe, two forefoot spots, outer edge and heel.",
  "proto.fsr.link.title": "From data to a picture",
  "proto.fsr.link.body":
    "Data leaves the board over Bluetooth LE. On the app side, a BLE client receives and stores the values.",
  "proto.fsr.link.body2":
    "The app turns them into a foot pressure map and computes cadence, contact time and strike type. The result is a picture of the step, not a table of numbers.",
  "proto.fsr.open.title": "WHAT WE DO NOT KNOW YET",
  "proto.fsr.open.body":
    "Frame rate, calibration in pressure units, packet size and battery life have not been measured. We do not publish them until we have them.",
  "proto.fsr.meaning.title": "WHAT IT MEANS FOR YOU",
  "proto.fsr.meaning.body":
    "When you can see where the foot loads and how that changes during the step, you have something to work with. Not a feeling — your own measurement.",
  "proto.state.title": "What works, and what comes next.",
  "proto.state.sub": "Status as of November 2026. We do not mix shipped with planned.",
  "proto.state.now": "WHAT WORKS NOW",
  "proto.state.now1": "A manufactured PCB 1.1 with four copper layers",
  "proto.state.now2": "The schematic addresses a 16 × 8 matrix — 128 positions",
  "proto.state.now3": "ESP32-C3 with Bluetooth LE, MPU-6050 and microSD",
  "proto.state.now4":
    "App prototype: login, pressure map, cadence, history, post-run analysis, CZ/EN",
  "proto.state.now5": "FastAPI backend for accounts and run storage",
  "proto.state.plan": "WHAT IS PLANNED",
  "proto.state.plan1":
    "Full 128-point matrix as a product feature — firmware, calibration, units",
  "proto.state.plan2": "Capacitive 8 × 8 layer as a second sensing technology",
  "proto.state.plan3": "Validating metrics against a reference",
  "proto.state.plan4": "Serial production and a custom-fit insole",
  "proto.layers.title": "What is inside the insole.",
  "proto.layers.lead":
    "The insole is not just a board with sensors. It has to flex with the shoe, carry the electronics and survive training.",
  "proto.layers.1.name": "FSR film",
  "proto.layers.1.body": "The pressure layer. A 16 × 8 matrix in the design.",
  "proto.layers.2.name": "Flexible board",
  "proto.layers.2.body": "Four copper layers. Electronics and routing.",
  "proto.layers.3.body": "The microcontroller with Bluetooth LE.",
  "proto.layers.4.body": "Accelerometer and gyroscope for foot motion.",
  "proto.layers.5.body": "On-board data logging.",
  "proto.layers.6.name": "Battery",
  "proto.layers.6.body": "A flat cell inside the insole.",
  "proto.value.title": "What you get out of it",
  "proto.value.1.title": "A view of your footfall",
  "proto.value.1.body":
    "You see where the foot loads and how pressure shifts through the step.",
  "proto.value.2.title": "Numbers from your run",
  "proto.value.2.body":
    "Cadence, contact time and strike type from your foot, not from a table.",
  "proto.value.3.title": "A build that flexes",
  "proto.value.3.body": "The board bends with the shoe, not against it.",
  "proto.value.4.title": "A record that stays",
  "proto.value.4.body":
    "Data is stored in the app and on the microSD in the board.",

  /* Team */
  "team.chapter": "THE TEAM",
  "team.title1": "FOUR HEADS.",
  "team.title2": "ONE MISSION.",
  "team.lead":
    "Four students, four disciplines, one insole. Hardware, firmware, biomechanics and brand — in one room in Ostrava.",
  "team.viktor.alt": "Viktor Gajda, hardware and frontend.",
  "team.viktor.role": "HARDWARE / FRONTEND",
  "team.viktor.desc":
    "Designs the boards and electronics, writes firmware and builds the app’s frontend. When something breaks, he usually finds it first.",
  "team.matous.alt": "Matouš Byrtus, biomechanics and materials.",
  "team.matous.role": "BIOMECHANICS / MATERIALS",
  "team.matous.desc":
    "Works out how the foot behaves in a shoe, what shape the insole needs and what to make it from so it fits.",
  "team.tobias.alt": "Tobiáš Firla, software and backend.",
  "team.tobias.role": "SOFTWARE / BACKEND",
  "team.tobias.desc":
    "Builds the app, the data layer and the algorithms that turn a pressure map into a number. Helps with hardware too.",
  "team.vojtech.alt": "Vojtěch Kalabza, marketing and brand.",
  "team.vojtech.role": "MARKETING / BRAND",
  "team.vojtech.desc":
    "Owns the brand and communication. Knows how to explain technology so that anyone can follow.",
  "team.quote": "“We build what we were missing.”",
  "team.quote.body":
    "We wanted an insole that would explain our own stride. We couldn’t find one, so we are building it.",

  /* Contact */
  "contact.chapter": "CONTACT",
  "contact.title1": "LET’S",
  "contact.title2": "CONNECT.",
  "contact.lead":
    "A new project, a media request, a run you want to improve — or just a question about how the insole works. We read everything.",
  "contact.location": "OSTRAVA, CZECH REPUBLIC",
  "contact.hours": "MON–FRI / 09:00–18:00 CET",
  "contact.reply": "WE’LL GET BACK TO YOU AS SOON AS WE CAN.",
  "contact.status": "SOLESENS IS IN ACTIVE DEVELOPMENT — ASK US ANYTHING.",
  "contact.form.title": "Write to us",
  "contact.form.sub": "Just your name, an e-mail and a few lines.",
  "contact.form.name": "Full name",
  "contact.form.email": "E-mail",
  "contact.form.subject": "Subject",
  "contact.form.message": "Your message",
  "contact.form.subject.placeholder": "For example: partnership, media, a question",
  "contact.form.message.placeholder": "Tell us what you need.",
  "contact.form.submit": "Send message",
  "contact.form.sending": "Sending…",
  "contact.form.helper": "We only use the details to reply to your message.",
  "contact.form.ok.title": "Thank you — your message is in.",
  "contact.form.ok.body": "We’ll get back to you at the address you gave us.",

  /* Image alts */
  "img.exploded.alt":
    "Cross-section of the SoleSens insole with its flexible board and sensors.",
  "img.pcb.alt": "The SoleSens flexible board prototype with pressure sensors.",
  "img.sketch.alt": "The first hand-drawn sketches of the SoleSens insole.",
};

/* --------------------------------------------------------------------------
   Strings that JavaScript itself needs (validation, live state)
   -------------------------------------------------------------------------- */

const TEXT = {
  cs: {
    "ui.menu.open": "Otevřít navigaci",
    "ui.menu.close": "Zavřít navigaci",
    "contact.form.submit": "Odeslat zprávu",
    "contact.form.sending": "Odesílá se…",

    "name.required": "Vyplňte prosím jméno a příjmení.",
    "name.long": "Jméno je příliš dlouhé, vejde se do něj 100 znaků.",
    "name.chars": "Jméno může obsahovat jen písmena, mezery a pomlčku.",
    "name.spaces": "Ve jméně jsou dvě mezery za sebou.",
    "name.words.min": "Uveďte prosím jméno i příjmení.",
    "name.words.max": "Jméno má příliš mnoho slov.",
    "name.word.short": "Každá část jména musí mít alespoň dva znaky.",

    "email.required": "Vyplňte prosím e-mail.",
    "email.spaces": "E-mail nesmí obsahovat mezery.",
    "email.noAt": "E-mailu chybí zavináč.",
    "email.manyAt": "E-mail může obsahovat jen jeden zavináč.",
    "email.short": "E-mail je příliš krátký.",
    "email.long": "E-mail je příliš dlouhý.",
    "email.localEmpty": "Před zavináčem chybí část adresy.",
    "email.localDots": "Část před zavináčem nesmí začínat ani končit tečkou.",
    "email.localChars": "Část před zavináčem obsahuje nepovolené znaky.",
    "email.domainEmpty": "Za zavináčem chybí doména.",
    "email.domainFormat": "Doména nemá platný tvar, například example.com.",
    "email.tld": "Koncovka domény musí mít alespoň dva znaky.",

    "subject.required": "Vyplňte prosím předmět.",
    "subject.short": "Předmět je příliš krátký, napište alespoň tři znaky.",
    "subject.long": "Předmět je příliš dlouhý, vejde se do něj 120 znaků.",

    "message.required": "Napište prosím zprávu.",
    "message.short": "Zpráva je příliš krátká, napište alespoň 15 znaků.",
    "message.long": "Zpráva je příliš dlouhá, vejde se do ní 5000 znaků.",

    "form.server": "Zprávu se nepodařilo odeslat. Zkuste to prosím za chvíli.",
    "form.network": "Zkontrolujte připojení k internetu a zkuste to znovu.",
  },
  en: {
    "ui.menu.open": "Open navigation",
    "ui.menu.close": "Close navigation",
    "contact.form.submit": "Send message",
    "contact.form.sending": "Sending…",

    "name.required": "Please enter your first and last name.",
    "name.long": "The name is too long — 100 characters max.",
    "name.chars": "The name can contain only letters, spaces and hyphens.",
    "name.spaces": "The name contains two spaces in a row.",
    "name.words.min": "Please enter both first and last name.",
    "name.words.max": "The name has too many words.",
    "name.word.short": "Each part of the name needs at least two characters.",

    "email.required": "Please enter your e-mail.",
    "email.spaces": "The e-mail cannot contain spaces.",
    "email.noAt": "The e-mail is missing an @ sign.",
    "email.manyAt": "The e-mail can contain only one @ sign.",
    "email.short": "The e-mail is too short.",
    "email.long": "The e-mail is too long.",
    "email.localEmpty": "The part before the @ is missing.",
    "email.localDots": "The part before the @ cannot start or end with a dot.",
    "email.localChars": "The part before the @ contains characters that are not allowed.",
    "email.domainEmpty": "The domain after the @ is missing.",
    "email.domainFormat": "The domain is not valid — for example example.com.",
    "email.tld": "The domain ending needs at least two characters.",

    "subject.required": "Please enter a subject.",
    "subject.short": "The subject is too short — at least three characters.",
    "subject.long": "The subject is too long — 120 characters max.",

    "message.required": "Please write a message.",
    "message.short": "The message is too short — at least 15 characters.",
    "message.long": "The message is too long — 5000 characters max.",

    "form.server": "The message could not be sent. Please try again in a moment.",
    "form.network": "Check your internet connection and try again.",
  },
};

/* Per-page <title> and meta description (docs/copy-cs.md §9) */
const META = {
  home: {
    cs: {
      title: "Chytrá běžecká vložka SoleSens | InovaSole",
      description:
        "Vyvíjíme SoleSens – chytrou běžeckou vložku, která snímá tlak pod chodidlem a ukazuje, jak skutečně běháte. Prototyp z Ostravy.",
    },
    en: {
      title: "SoleSens — smart running insole | InovaSole",
      description:
        "We are building SoleSens — a smart running insole that senses pressure under your foot and shows how you actually run. A prototype from Ostrava.",
    },
  },
  about: {
    cs: {
      title: "O nás – čtyři studenti a jedna vložka | InovaSole",
      description:
        "SoleSens vzniká v Ostravě. Čtyři studenti, ohebná elektronika a aplikace. Na národním finále Solve for Tomorrow 2026 jsme získali dvě ceny.",
    },
    en: {
      title: "About — four students, one insole | InovaSole",
      description:
        "SoleSens is built in Ostrava by four students: flexible electronics and an app. We won two awards at the Solve for Tomorrow 2026 national final.",
    },
  },
  prototype: {
    cs: {
      title: "Prototyp SoleSens: FSR matice 16×8 a BLE | InovaSole",
      description:
        "Jak funguje chytrá vložka SoleSens: FSR matice 16×8, 128 adresovatelných bodů v návrhu, pět tlakových zón v datech a aplikace s tlakovou mapou.",
    },
    en: {
      title: "SoleSens prototype — 16×8 FSR matrix and BLE | InovaSole",
      description:
        "How the SoleSens insole works: a 16×8 FSR matrix, 128 addressable points in the design, five pressure zones in the data and a pressure-map app.",
    },
  },
  team: {
    cs: {
      title: "Tým – čtyři obory, jedna vložka | InovaSole",
      description:
        "Viktor Gajda, Matouš Byrtus, Tobiáš Firla a Vojtěch Kalabza. Hardware, software, biomechanika a značka – tým InovaSole z Ostravy.",
    },
    en: {
      title: "Team — four disciplines, one insole | InovaSole",
      description:
        "Viktor Gajda, Matouš Byrtus, Tobiáš Firla and Vojtěch Kalabza. Hardware, software, biomechanics and brand — the InovaSole team.",
    },
  },
  notfound: {
    cs: {
      title: "Stránka nenalezena | InovaSole",
      description:
        "Tato stránka neexistuje nebo se přesunula. Vraťte se na úvod webu InovaSole.",
    },
    en: {
      title: "Page not found | InovaSole",
      description:
        "This page does not exist or has moved. Return to the InovaSole home page.",
    },
  },
  contact: {
    cs: {
      title: "Kontakt – napište nám | InovaSole",
      description:
        "Dotaz k prototypu, nabídka spolupráce nebo žádost pro média? Napište na contact@inovasole.com nebo přes formulář.",
    },
    en: {
      title: "Contact — get in touch | InovaSole",
      description:
        "A question about the prototype, a partnership, a media request? Write to contact@inovasole.com or use the form.",
    },
  },
};

/* --------------------------------------------------------------------------
   State + helpers
   -------------------------------------------------------------------------- */

let current = CS;
let initialized = false;
const csText = new Map();
const csAttr = new Map();

function readStored() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === EN ? EN : CS;
  } catch (error) {
    return CS;
  }
}

function store(lang) {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch (error) {
    /* private mode — the language simply does not persist */
  }
}

const SVG_NS = "http://www.w3.org/2000/svg";
const isSvg = (el) => el.namespaceURI === SVG_NS;

function readText(el) {
  return isSvg(el) ? el.textContent : el.innerHTML;
}

function writeText(el, value) {
  if (isSvg(el)) el.textContent = value;
  else el.innerHTML = value;
}

function capture() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    if (!csText.has(el)) csText.set(el, readText(el));
  });

  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    if (!csAttr.has(el)) csAttr.set(el, el.getAttribute("alt") || "");
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    if (!csAttr.has(el)) csAttr.set(el, el.getAttribute("placeholder") || "");
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    if (!csAttr.has(el)) csAttr.set(el, el.getAttribute("aria-label") || "");
  });
}

function apply(lang) {
  current = lang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (lang === CS) {
      if (csText.has(el)) writeText(el, csText.get(el));
    } else if (Object.prototype.hasOwnProperty.call(EN_TEXT, key)) {
      writeText(el, EN_TEXT[key]);
    }
  });

  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    const key = el.getAttribute("data-i18n-alt");
    const value = lang === CS ? csAttr.get(el) : EN_TEXT[key];
    if (value) el.setAttribute("alt", value);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    const value = lang === CS ? csAttr.get(el) : EN_TEXT[key];
    if (value) el.setAttribute("placeholder", value);
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    const value = lang === CS ? csAttr.get(el) : EN_TEXT[key];
    if (value) el.setAttribute("aria-label", value);
  });

  const page = document.body?.dataset.page;
  const meta = META[page]?.[lang];
  if (meta) {
    document.title = meta.title;
    document
      .querySelectorAll('meta[name="description"], meta[property="og:title"], meta[property="og:description"], meta[name="twitter:title"], meta[name="twitter:description"]')
      .forEach((tag) => {
        const isTitle = /title$/.test(tag.getAttribute("property") || tag.getAttribute("name"));
        tag.setAttribute("content", isTitle ? meta.title : meta.description);
      });
  }

  document.querySelectorAll('meta[property="og:locale"]').forEach((tag) => {
    tag.setAttribute("content", lang === CS ? "cs_CZ" : "en_US");
  });

  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
  });

  document.documentElement.lang = lang;
  document.documentElement.dataset.lang = lang;

  document.dispatchEvent(new CustomEvent("inovasole:langchange", { detail: { lang } }));
}

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

export function initI18n() {
  if (initialized) return current;
  initialized = true;
  capture();
  apply(readStored());
  return current;
}

export function setLang(lang) {
  const next = lang === EN ? EN : CS;
  if (next === current) return;
  store(next);
  apply(next);
}

export function getLang() {
  return current;
}

export function t(key) {
  return TEXT[current]?.[key] ?? TEXT.cs[key] ?? key;
}

export function onLangChange(callback) {
  document.addEventListener("inovasole:langchange", (event) => callback(event.detail.lang));
}
