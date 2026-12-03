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
  "footer.note": "Have a question about the project or an idea? Write to us.",
  "footer.location": "Ostrava, Czech Republic",
  "footer.status": "SoleSens is a prototype in development.",
  "footer.legal": "© 2026 InovaSole. All rights reserved.",


  /* Home */
  "home.hero.eyebrow": "PROTOTYPE IN DEVELOPMENT",
  "home.hero.tagline": "Freedom in every step.",
  "home.hero.subline": "Prototype v2",
  "home.hero.more": "Learn more",
  "home.hero.cta": "View the prototype",
  "home.hero.ctaMobile": "WRITE TO US",
  "home.hero.scroll": "SCROLL",

  "hero.insole.alt":
    "The SoleSens smart running insole — a prototype with a flexible board and a matrix of pressure sensors.",

  "home.who.eyebrow": "WHO WE ARE",
  "home.who.title1": "SoleSens,",
  "home.who.title2a": "An Ostrava ",
  "home.who.title2b": "startup.",
  "home.who.body": "We are four students from Ostrava. We design flexible electronics, write firmware and build the app that shows your run data right away.",
  "home.who.stat1": "team members",
  "home.who.stat2": "awards won",
  "home.who.stat3": "project start",
  "home.vision.eyebrow": "OUR ACHIEVEMENTS",
  "home.vision.title1": "Our progress",
  "home.vision.title2": "proven in contests",
  "home.vision.body": "It started in October 2025 at Samsung Innovation Sprint, where the smart insole idea took off. Since then we competed in events like Samsung SFT and reached the Czech-Slovak national finals.",
  "home.vision.proof1": "2025–26",
  "home.vision.proof2": "national final 2026",
  "home.vision.proof2.value": "4th overall",
  "home.vision.proof3": "SFT awards",
  "home.vision.proof4": "national press",

  "home.proto.eyebrow": "PROTOTYPE",
  "home.proto.title1": "Development",
  "home.proto.title2": "never stops",
  "home.proto.body": "The first prototype was a disaster: four half-working FSR points, a broken mobile app, and no analysis software. Those days are behind us, and the progress now is huge.",
  "home.proto.state": "WHAT WORKS NOW",
  "home.proto.item1.title": "Flexible electronics",
  "home.proto.item1.body": "FSR matrix, IMU and ESP32-C3 on a flexible board.",
  "home.proto.item2.title": "Bluetooth LE",
  "home.proto.item2.body": "Wireless low-energy communication between the insole and the app.",
  "home.proto.item3.title": "App prototype",
  "home.proto.item3.body": "Pressure map, wireless FW updates, cadence and contact time.",
  "home.proto.item4.title": "Capacitive matrix",
  "home.proto.item4.body": "Impact sensing and pressure data collection.",
  "home.proto.wip": "WHAT DOESN’T WORK YET",
  "home.proto.item5.title": "Machine learning",
  "home.proto.item5.body": "Run analysis and stride feedback.",
  "home.proto.item6.title": "Final product",
  "home.proto.item6.body": "Final product ready for retail and sales.",
  "home.proto.caption1": "The start of InovaSole",
  "home.proto.caption2": "Current state",

  "home.press.eyebrow": "PRESS & AWARDS",
  "home.press.title": "They wrote about us.",
  "home.press.source": "BLESK.CZ — 13 JUNE 2026",
  "home.press.headline":
    "“We’ll save your knees! Ostrava students invented ‘talking’ running shoes”",
  "home.press.quote": "“Thanks to this, they’ll be able to adjust their running form and strike mid-run…”",
  "home.press.byline": "VIKTOR GAJDA FOR BLESK, 13 JUNE 2026",
  "home.press.credit": "Source: Blesk.cz, 13 June 2026, by Michal Charbulák.",
  "home.press.award1": "Public Award — Prague, April 2026",
  "home.press.award2": "Sport & Tech Award — Prague, April 2026",
  "home.press.request": "Full article",
  "home.press.tv.title": "They filmed us.",
  "home.press.tv.source": "CZECH TELEVISION — 23 JUNE 2026",
  "home.press.tv.headline": "Dobré ráno: SoleSens smart running insole live on TV",
  "home.press.tv.credit": "Source: Czech Television, Dobré ráno, 23 June 2026.",
  "home.press.tv.watch": "Watch recording",

  /* About */
  "about.chapter": "ABOUT US",
  "about.title1": "WHO",
  "about.title2": "WE ARE.",
  "about.lead": "Four students from Ostrava. We are building a smart insole that measures pressure under the foot inside a running shoe.",
  "about.sub": "We started at a Samsung student workshop. Today we design flex PCBs, write firmware and build the mobile app.",
  "about.result.value": "4th place",
  "about.result.label": "SFT 2026",
  "about.result.detail": "SFT Prague Finals 2026",
  "about.story.chapter": "THE STORY",
  "about.story.title1": "From a sprint",
  "about.story.title2": "to a prototype.",
  "about.story.sub":
    "Prototypes, dead PCBs, one national final — and a lot of lessons that never made it into a slide deck.",
  "about.timeline1.title": "First sketch at a workshop.",
  "about.timeline1.body":
    "At a Samsung workshop we put together the first sketches of the insole and an early model out of foam and tape.",
  "about.timeline2.title": "From slides to schematics.",
  "about.timeline2.body":
    "We learned KiCad, ordered flex PCBs, burned a few boards and started writing our own firmware.",
  "about.timeline3.title": "Prague, national final.",
  "about.timeline3.body": "4th overall. Public Award. Sport & Tech Award.",
  "about.timeline4.date": "today",
  "about.timeline4.title": "Still building.",
  "about.timeline4.body": "We are working on the next PCB revision with the sensor matrix, wireless BLE link and the SoleSens Connect mobile app.",
  "about.sketch.caption": "FIRST SKETCHES — FSR MATRIX",
  "about.quote.text": "“We trust numbers from the shoe more than guesswork.”",
  "about.quote.attr": "INOVASOLE TEAM",
  "about.mission.title": "Why we do it",
  "about.mission.lead": "We want every runner to see what happens under their foot from real data, not guesswork.",
  "about.mission.body": "Normally you only measure this in a lab. We put the sensors right inside the shoe and send data to the app.",
  "about.mission.p1": "Pressure measured inside the shoe",
  "about.mission.p2": "Flexible PCB and Bluetooth LE",
  "about.mission.p3": "Pressure map and cadence in the app",

  /* Prototype */
  "proto.chapter": "THE PROTOTYPE",
  "proto.lead": "A smart-insole prototype that turns pressure under the foot into data about the step. Flexible electronics, Bluetooth LE and an app that builds a pressure map from the readings.",
  "proto.spec1": "POINTS IN THE BOARD DESIGN",
  "proto.spec2": "PRESSURE ZONES IN THE DATA",
  "proto.spec3": "SENSOR MATRIX",
  "proto.spec4": "WIRELESS LINK",
  "proto.app.eyebrow": "MOBILE APP",
  "proto.app.title": "SoleSens Connect",
  "proto.app.lead": "The app reads data from the insole over Bluetooth LE and computes the core run metrics live.",
  "proto.app.item1.title": "Time, distance and pace",
  "proto.app.item1.body": "Core run metrics together on one screen.",
  "proto.app.item2.title": "Cadence, GCT and strike style",
  "proto.app.item2.body": "Steps per minute, ground contact time and foot strike type.",
  "proto.app.item3.title": "Live pressure map",
  "proto.app.item3.body": "Pressure distribution under the foot during each stride.",

  /* Rebuild copy */
  "about.result2.label": "AWARDS",
  "about.result2.detail": "Sport & Technology Award and Public Award",
  "proto.specStatus": "IN DEVELOPMENT / 2026",
  "proto.specs.aria": "Prototype specifications",
  "proto.pcb.label": "PROTOTYPE 01",
  "proto.features.aria": "Prototype features",
  "proto.feature1.title": "Pressure mapping",
  "proto.feature1.body": "The pressure map shows foot impact against the ground in detail. Valuable data for dedicated runners.",
  "proto.feature2.title": "Feedback",
  "proto.feature2.body": "Readings flow back to the app with feedback to help refine your running form.",
  "proto.feature3.title": "Flexible design",
  "proto.feature3.body": "The driver chip, sensors, microcontroller and battery are flexible, just like any other insole.",

  /* Team */
  "team.chapter": "THE TEAM",
  "team.title1": "PEOPLE BEHIND",
  "team.title2": "THE INSOLE.",
  "team.lead":
    "Four students from Ostrava. Each of us handles a different part of the project, from electronics and firmware to materials and branding.",
  "team.viktor.alt": "Viktor Gajda, hardware and frontend.",
  "team.viktor.role": "HARDWARE / FRONTEND",
  "team.viktor.desc":
    "Designs the PCBs and insole electronics, writes firmware and handles integration with the app.",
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
  "team.vojtech.desc": "Handles branding, presentations and external communication including media.",
  "team.quote": "It started from our own problem.",
  "team.quote.body": "We wanted to measure real pressure inside the shoe while running. Nothing accessible worked for us, so we started building our own.",

  /* Contact */
  "contact.chapter": "CONTACT",
  "contact.title1": "LET’S",
  "contact.title2": "CONNECT.",
  "contact.lead":
    "A question about the prototype, partnership interest or media inquiry. Write to us and we will get back to you.",
  "contact.location": "OSTRAVA, CZECH REPUBLIC",
  "contact.hours": "MEDIA / PARTNERSHIPS / TESTING",
  "contact.reply": "WE’LL GET BACK TO YOU AS SOON AS WE CAN.",
  "contact.status": "SOLESENS IS IN DEVELOPMENT, ASK US ANYTHING.",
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
  "img.pcb.alt": "The flexible prototype board of SoleSens.",
  "img.sketch.alt": "The first hand-drawn sketches of the SoleSens insole.",
  "img.exploded.render.alt": "The exploded SoleSens insole — layers and electronics.",
  "img.team.sprint.alt": "The InovaSole team at a Samsung student workshop",
  "img.press.blesk.alt": "Photo: Blesk / Michal Charbulák.",
  "img.press.ct.alt": "The InovaSole team live on Czech Television’s Dobré ráno.",
  "img.app.alt": "Live Training screen in the SoleSens Connect mobile app",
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
