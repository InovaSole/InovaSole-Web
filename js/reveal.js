/* ==========================================================================
   InovaSole — reveal.js
   Optional scroll reveal. Progressive enhancement only: without JS the page is
   fully visible. Respects prefers-reduced-motion.
   ========================================================================== */

const root = document.documentElement;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const targets = document.querySelectorAll("[data-reveal]");

if (targets.length && "IntersectionObserver" in window && !reduce.matches) {
  root.classList.add("js-reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  targets.forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });

  reduce.addEventListener?.("change", (event) => {
    if (!event.matches) return;
    targets.forEach((el) => el.classList.add("is-in"));
  });
}
