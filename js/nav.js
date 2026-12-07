/* ==========================================================================
   InovaSole — nav.js
   Language switcher wiring + accessible mobile menu.
   Loads as an ES module; no globals.
   ========================================================================== */

import { initI18n, getLang, setLang, t, onLangChange } from "./i18n.js";

const root = document.documentElement;
const menu = document.getElementById("mobile-menu");
const toggle = document.querySelector(".menu-toggle");
const mqDesktop = window.matchMedia("(min-width: 1200px)");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let isOpen = false;
let menuGeneration = 0;
let closeTimer = 0;
let closeListener = null;

initI18n();

/* --------------------------------------------------------------------------
   Language
   -------------------------------------------------------------------------- */

document.querySelectorAll("[data-lang]").forEach((button) => {
  button.addEventListener("click", () => {
    const lang = button.dataset.lang;
    if (lang && lang !== getLang()) setLang(lang);
  });
});

/* --------------------------------------------------------------------------
   Mobile menu
   -------------------------------------------------------------------------- */

function focusables() {
  if (!menu) return [];
  return [toggle, ...menu.querySelectorAll('a[href], button:not([disabled])')].filter(
    (el) => el && !el.hasAttribute("hidden") && el.offsetParent !== null
  );
}

function setToggleLabel() {
  if (!toggle) return;
  toggle.setAttribute("aria-label", t(isOpen ? "ui.menu.close" : "ui.menu.open"));
}

function clearPendingClose() {
  if (closeTimer) {
    window.clearTimeout(closeTimer);
    closeTimer = 0;
  }
  if (menu && closeListener) {
    menu.removeEventListener("transitionend", closeListener);
    closeListener = null;
  }
}

function finishClose(generation) {
  clearPendingClose();
  if (!menu || isOpen || generation !== menuGeneration) return;
  menu.hidden = true;
}

function openMenu() {
  if (!menu || !toggle) return;
  clearPendingClose();
  menuGeneration += 1;
  menu.hidden = false;
  menu.inert = false;
  toggle.setAttribute("aria-expanded", "true");
  document.body.classList.add("is-menu-open");
  isOpen = true;
  setToggleLabel();

  if (!reduceMotion.matches && !menu.classList.contains("is-open")) {
    // Commit opacity: 0 / transform before transitioning to .is-open.
    void menu.offsetWidth;
  }
  menu.classList.add("is-open");

  const first = menu.querySelector("a[href]");
  if (first) first.focus({ preventScroll: true });
}

function closeMenu({ restoreFocus = true, immediate = false } = {}) {
  if (!menu || !toggle) return;
  const wasOpen = isOpen;
  const generation = ++menuGeneration;
  clearPendingClose();
  isOpen = false;
  toggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("is-menu-open");
  setToggleLabel();
  if (wasOpen && restoreFocus) toggle.focus({ preventScroll: true });
  menu.inert = true;

  if (immediate || reduceMotion.matches || mqDesktop.matches) {
    menu.classList.remove("is-open");
    menu.hidden = true;
    return;
  }

  if (menu.hidden) {
    menu.classList.remove("is-open");
    return;
  }

  menu.classList.remove("is-open");
  closeListener = (event) => {
    if (event.target === menu && event.propertyName === "opacity") {
      finishClose(generation);
    }
  };
  menu.addEventListener("transitionend", closeListener);
  closeTimer = window.setTimeout(() => finishClose(generation), 380);
}

if (menu && toggle) {
  // The closed overlay must never be reachable.
  menu.inert = true;

  toggle.addEventListener("click", () => {
    if (isOpen) closeMenu();
    else openMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key !== "Tab" || !isOpen) return;

    const items = focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  menu.querySelectorAll("a[href]").forEach((link) => {
    link.addEventListener("click", () => closeMenu({ restoreFocus: false }));
  });

  const onChange = (event) => {
    if (event.matches) closeMenu({ restoreFocus: false, immediate: true });
  };

  if (mqDesktop.addEventListener) mqDesktop.addEventListener("change", onChange);
  else mqDesktop.addListener(onChange);
}

/* Keep the toggle label in sync with the active language. */
onLangChange(() => {
  setToggleLabel();
  root.dataset.lang = getLang();
});

root.dataset.lang = getLang();
setToggleLabel();

/* Any in-page anchor that opens a new page state should drop the menu. */
window.addEventListener("pageshow", () => closeMenu({ restoreFocus: false, immediate: true }));
