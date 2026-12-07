/**
 * SoleSens — sticky 3D media sequence.
 * ---------------------------------------------------------------------------------------------
 * Desktop (>=1024): .sequence (#hero) wraps the intro, "Kdo jsme" and "Vize".
 *   The .sequence__media layer (100svh) is sticky for the whole sequence, so the
 *   model stays on the right while the content scrolls on the left.
 *   p = -progressEl.top / (progressEl.offsetHeight - media.offsetHeight)
 *   with progressEl = .sequence on desktop.
 *
 * Compact (<1024): the same markup, but the media layer is sticky only inside
 *   .hero-intro; the intro viewport is sticky too (the intro stays visible for
 *   the pinned hero) and the who/vision are ordinary sections below.
 *   progressEl = .hero-intro; p drives the module's mobile window (no exit).
 *
 * The 3D illustration is loaded lazily after the poster (LCP) and near the
 * viewport. One scroll listener + one rAF drive progress; no timers. Reduced
 * motion never pins and never initialises WebGL; any module failure returns the
 * sequence to its static opening frame with the poster.
 * ---------------------------------------------------------------------------------------------
 */

const hero = document.getElementById("hero");

if (hero) {
  const media = hero.querySelector(".sequence__media");
  const intro = hero.querySelector(".hero-intro");
  const viewport = hero.querySelector(".hero-intro__viewport");
  const poster = document.getElementById("insole-poster");
  let canvas = document.getElementById("insole-canvas");

  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compactQuery = window.matchMedia("(max-width: 1023px)");

  let insole = null;
  let initializing = false;
  let generation = 0;
  let mounted = false;
  let scrollBound = false;
  let inView = true;
  let currentP = 0;
  let scrollFrameId = 0;
  let resizeFrameId = 0;
  let idleId = 0;
  let warmRequested = false;
  let loaded = document.readyState === "complete";
  let heroIO = null;
  let resizeObserver = null;

  const clamp01 = (value) => (value < 0 ? 0 : value > 1 ? 1 : value);

  // Content → 3D input mapping. No hold: q = 0.12 (the module's frame 1) at
  // p = 0, so the model starts lifting on the very first scroll pixel.
  //   p 0.00–0.86   q 0.12 → 0.90 (desktop) / 0.97 (mobile animEnd)
  //   p 0.86–1.00   desktop exit (q 0.90 → 1.00); mobile holds 0.97 (no exit)
  const MODEL_EXIT_START = 0.86;
  const MODEL_ANIM_START = 0.12; // insole-3d DESKTOP/MOBILE.animStart
  const MODEL_ANIM_END = 0.9; // insole-3d DESKTOP.animEnd
  const MODEL_ANIM_END_MOBILE = 0.97; // insole-3d MOBILE.animEnd

  const isCompact = () => compactQuery.matches;
  const breakpoint = () => (isCompact() ? "mobile" : "desktop");
  const progressEl = () => (isCompact() ? intro : hero);
  const isPinned = () => hero.classList.contains("hero--pinned");
  const hasIdle = "requestIdleCallback" in window;

  function modelProgress(p) {
    const t = clamp01(p / MODEL_EXIT_START);
    if (isCompact()) {
      if (p < MODEL_EXIT_START) {
        return MODEL_ANIM_START + t * (MODEL_ANIM_END_MOBILE - MODEL_ANIM_START);
      }
      return MODEL_ANIM_END_MOBILE; // closed pose, held — no exit on mobile
    }
    if (p < MODEL_EXIT_START) {
      return MODEL_ANIM_START + t * (MODEL_ANIM_END - MODEL_ANIM_START);
    }
    // Ease the exit so the model is still visibly leaving at p≈0.95 and is
    // fully gone only at p=1.
    const e = clamp01((p - MODEL_EXIT_START) / (1 - MODEL_EXIT_START));
    return MODEL_ANIM_END + (1 - MODEL_ANIM_END) * e * e;
  }

  /* ------------------------------------------------------------ media placement */

  /**
   * Desktop: the media layer is a direct child of the sequence, so its sticky
   * containing block spans intro + who + vision.
   * Compact: it lives inside the sticky intro viewport, so it is pinned only
   * for the hero and cannot leak behind the who/vision.
   */
  function placeMedia() {
    if (!media || !intro || !viewport) return;
    if (isCompact()) {
      if (media.parentElement !== viewport) viewport.prepend(media);
    } else if (media.parentElement !== hero) {
      hero.insertBefore(media, intro);
    }
  }

  /* ---------------------------------------------------------------------- pin */

  function bindScroll() {
    if (scrollBound) return;
    window.addEventListener("scroll", onScroll, { passive: true });
    scrollBound = true;
  }

  function unbindScroll() {
    if (!scrollBound) return;
    window.removeEventListener("scroll", onScroll);
    scrollBound = false;
  }

  function pin() {
    hero.classList.remove("hero--static");
    if (!isPinned()) hero.classList.add("hero--pinned");
    bindScroll();
    computeProgress();
  }

  function unpin() {
    hero.classList.remove("hero--pinned");
    hero.classList.add("hero--static");
    unbindScroll();
    currentP = 0;
    if (scrollFrameId) {
      cancelAnimationFrame(scrollFrameId);
      scrollFrameId = 0;
    }
    if (resizeFrameId) {
      cancelAnimationFrame(resizeFrameId);
      resizeFrameId = 0;
    }
  }

  /* ------------------------------------------------------------------ progress */

  function readProgress() {
    if (!isPinned()) return 0;
    const el = progressEl();
    const rect = el.getBoundingClientRect();
    const distance = el.offsetHeight - media.offsetHeight;
    return distance > 0 ? clamp01(-rect.top / distance) : 0;
  }

  function onScroll() {
    warmInit();
    if (scrollFrameId) return;
    scrollFrameId = requestAnimationFrame(() => {
      scrollFrameId = 0;
      computeProgress();
    });
  }

  function computeProgress() {
    if (!isPinned()) return;
    const p = readProgress();

    if (Math.abs(p - currentP) > 0.0004 || ((p === 0 || p === 1) && p !== currentP)) {
      currentP = p;
      if (insole) insole.setProgress(modelProgress(p));
    }
  }

  /* --------------------------------------------------------------- 3D lifecycle */

  /** Show the poster without a fade (used across init/restart so the box is never empty). */
  function showPosterNow() {
    if (!poster) return;
    poster.style.transition = "none";
    poster.style.opacity = "1";
    // Flush the style so restoring the transition cannot animate from the old 0.
    void poster.offsetWidth;
    poster.style.transition = "";
  }

  function nearViewport() {
    const rect = media.getBoundingClientRect();
    return rect.bottom > -window.innerHeight && rect.top < window.innerHeight * 2;
  }

  function scheduleInit() {
    if (insole || initializing || reduceQuery.matches || !isPinned() || !loaded) return;
    if (idleId || !nearViewport()) return;

    if (warmRequested) {
      warmRequested = false;
      runInit();
      return;
    }

    if (hasIdle) idleId = window.requestIdleCallback(runInit);
    else idleId = window.setTimeout(runInit, 0);
  }

  /**
   * Start loading as soon as the visitor touches the sequence, instead of waiting
   * for an idle window. The poster is pixel-aligned with p=0, so an early swap is
   * not visible.
   */
  function warmInit() {
    if (insole || initializing || reduceQuery.matches || !isPinned()) return;
    if (!loaded) {
      warmRequested = true;
      return;
    }
    if (!nearViewport()) return;
    cancelScheduledInit();
    runInit();
  }

  function cancelScheduledInit() {
    if (!idleId) return;
    if (hasIdle && typeof window.cancelIdleCallback === "function") {
      window.cancelIdleCallback(idleId);
    } else {
      window.clearTimeout(idleId);
    }
    idleId = 0;
  }

  async function runInit() {
    idleId = 0;
    if (insole || initializing || reduceQuery.matches || !isPinned()) return;

    initializing = true;
    const gen = ++generation;
    const target = breakpoint();

    // Keep the poster in place until the new instance has drawn its first frame;
    // the module fades it out itself when ready.
    showPosterNow();
    // The module measures the canvas box, so it must not be display:none anymore.
    // CSS keeps it at opacity 0 until the module has drawn its first frame.
    canvas.hidden = false;

    try {
      const module = await import("./insole-3d.js");
      if (gen !== generation) return;

      const api = await module.initInsole3D({
        canvas,
        poster,
        breakpoint: target,
        dracoDecoderPath: new URL("./vendor/three/examples/jsm/libs/draco/gltf/", import.meta.url).href,
      });
      if (gen !== generation) {
        api?.dispose?.();
        return;
      }

      if (!api || api.error || !api.ready) {
        fail();
        return;
      }

      insole = api;
      api.setProgress(modelProgress(currentP));
      api.setActive(inView && !document.hidden);
      // Recompute from the DOM: a scroll may have happened while the GLB loaded.
      computeProgress();

      // The viewport may have crossed the breakpoint while the GLB was loading.
      if (breakpoint() !== target) window.setTimeout(restart, 0);
    } catch (error) {
      if (gen === generation) fail();
    } finally {
      initializing = false;
    }
  }

  function disposeInsole() {
    generation++;
    if (insole) {
      try {
        insole.dispose();
      } catch (error) {
        /* the module owns its cleanup; never surface it */
      }
      insole = null;
    }
  }

  function fail() {
    cancelScheduledInit();
    disposeInsole();
    if (canvas) {
      canvas.hidden = true;
      canvas.style.opacity = "0";
    }
    showPosterNow();
    unpin();
  }

  function freshCanvas() {
    if (!canvas) return;
    const next = canvas.cloneNode(false);
    next.hidden = false;
    next.removeAttribute("style");
    canvas.replaceWith(next);
    canvas = next;
  }

  function restart() {
    if (!insole) return;
    const p = currentP;
    disposeInsole();
    freshCanvas();
    showPosterNow();
    currentP = p;
    scheduleInit();
  }

  /* --------------------------------------------------------------- viewport */

  function onResize() {
    if (resizeFrameId) return;
    resizeFrameId = requestAnimationFrame(() => {
      resizeFrameId = 0;
      if (!isPinned()) return;
      placeMedia();
      computeProgress();
      if (insole) {
        if (insole.breakpoint !== breakpoint()) restart();
        else insole.resize();
      }
      scheduleInit();
    });
  }

  function onVisibility() {
    if (insole) insole.setActive(inView && !document.hidden);
    if (!document.hidden) scheduleInit();
  }

  function onMotionChange(event) {
    if (event.matches) {
      cancelScheduledInit();
      disposeInsole();
      // dispose() releases the GL context; a later re-enable needs a fresh canvas.
      freshCanvas();
      if (canvas) {
        canvas.hidden = true;
        canvas.style.opacity = "0";
      }
      showPosterNow();
      unpin();
    } else {
      pin();
      scheduleInit();
    }
  }

  function onLoad() {
    loaded = true;
    if (warmRequested) {
      warmRequested = false;
      cancelScheduledInit();
      runInit();
      return;
    }
    scheduleInit();
  }

  /* --------------------------------------------------------------- lifecycle */

  function mount() {
    if (mounted) return;
    mounted = true;

    if (!loaded) window.addEventListener("load", onLoad, { once: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize, { passive: true });
    window.addEventListener("keydown", warmInit);
    hero.addEventListener("pointerdown", warmInit, { passive: true });
    hero.addEventListener("touchstart", warmInit, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reduceQuery.addEventListener?.("change", onMotionChange);
    compactQuery.addEventListener?.("change", onResize);

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(hero);
      resizeObserver.observe(media);
      resizeObserver.observe(intro);
    }

    if ("IntersectionObserver" in window) {
      heroIO = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) inView = entry.isIntersecting;
          if (insole) insole.setActive(inView && !document.hidden);
          if (inView) scheduleInit();
        },
        { threshold: 0 },
      );
      heroIO.observe(media);
    }

    placeMedia();

    if (reduceQuery.matches) unpin();
    else pin();
  }

  function teardown() {
    if (!mounted) return;
    mounted = false;

    unbindScroll();
    window.removeEventListener("load", onLoad);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("orientationchange", onResize);
    window.removeEventListener("keydown", warmInit);
    hero.removeEventListener("pointerdown", warmInit);
    hero.removeEventListener("touchstart", warmInit);
    document.removeEventListener("visibilitychange", onVisibility);
    reduceQuery.removeEventListener?.("change", onMotionChange);
    compactQuery.removeEventListener?.("change", onResize);
    heroIO?.disconnect();
    heroIO = null;
    resizeObserver?.disconnect();
    resizeObserver = null;
    cancelScheduledInit();
    disposeInsole();
    if (canvas) canvas.hidden = true;
    if (poster) poster.style.opacity = "1";
    if (scrollFrameId) {
      cancelAnimationFrame(scrollFrameId);
      scrollFrameId = 0;
    }
    if (resizeFrameId) {
      cancelAnimationFrame(resizeFrameId);
      resizeFrameId = 0;
    }
  }

  window.addEventListener("pagehide", teardown);
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    loaded = document.readyState === "complete";
    freshCanvas();
    mounted = false;
    mount();
  });

  mount();
}
