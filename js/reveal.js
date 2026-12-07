/* ==========================================================================
   InovaSole — reveal.js
   Optional scroll reveal and number count-up. Progressive enhancement only:
   without JS the page is fully visible. Respects prefers-reduced-motion.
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

function formatCounter(value, { pad, decimals, suffix }) {
  const num =
    decimals > 0
      ? value.toFixed(decimals)
      : pad > 0
        ? String(value).padStart(pad, "0")
        : String(value);
  return suffix ? `${num}${suffix}` : num;
}

const counterNodes = document.querySelectorAll("[data-count-to]");

if (counterNodes.length) {
  const counters = Array.from(counterNodes)
    .map((el) => {
      const target = Number(el.dataset.countTo);
      if (!Number.isFinite(target)) return null;
      const pad = Number.parseInt(el.dataset.countPad || "0", 10) || 0;
      const decimals = Math.max(0, Number.parseInt(el.dataset.countDecimals || "0", 10) || 0);
      const suffix = el.dataset.countSuffix || "";
      const duration = Number.parseInt(el.dataset.countDuration || "800", 10) || 800;
      return { el, target, pad, decimals, suffix, duration, rafId: 0, done: false };
    })
    .filter(Boolean);

  if (counters.length && "IntersectionObserver" in window && !reduce.matches) {
    const startCounter = (item) => {
      item.done = true;
      const start = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - start) / item.duration);
        const eased = 1 - (1 - t) * (1 - t);
        let value;
        if (t >= 1) {
          value = item.target;
        } else if (item.decimals > 0) {
          value = eased * item.target;
        } else {
          value = Math.min(item.target, Math.floor(eased * (item.target + 0.15)));
        }
        const text = formatCounter(value, item);
        if (item.el.textContent !== text) item.el.textContent = text;

        if (t < 1) {
          item.rafId = requestAnimationFrame(step);
        } else {
          item.rafId = 0;
        }
      };

      item.rafId = requestAnimationFrame(step);
    };

    const byElement = new Map(counters.map((item) => [item.el, item]));
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const item = byElement.get(entry.target);
          if (item && !item.done) startCounter(item);
          counterObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.35 }
    );

    counters.forEach((item) => {
      if (!item.el.hasAttribute("aria-label")) {
        item.el.setAttribute("aria-label", formatCounter(item.target, item));
      }
      item.el.textContent = formatCounter(0, item);
      counterObserver.observe(item.el);
    });

    reduce.addEventListener?.("change", (event) => {
      if (!event.matches) return;
      counters.forEach((item) => {
        if (item.rafId) {
          cancelAnimationFrame(item.rafId);
          item.rafId = 0;
        }
        item.done = true;
        item.el.textContent = formatCounter(item.target, item);
        counterObserver.unobserve(item.el);
      });
    });
  }
}
