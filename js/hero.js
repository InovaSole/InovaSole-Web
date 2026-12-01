/**
 * SoleSens — hero pin, scroll progress and caption choreography.
 * ---------------------------------------------------------------------------------------------
 * The 3D insole (js/insole-3d.js) is loaded lazily, after the poster (LCP) has painted and only
 * while the hero is near the viewport. One scroll listener, one rAF, no timers drive progress.
 *
 *   .hero              height: 100svh + 240svh while pinned (class .hero--pinned, added here)
 *   .hero__sticky      sticky, 100svh, overflow:hidden
 *   p                  0 at the top of the sequence, 1 when the sticky releases
 *   .hero.is-past      intro lockup / CTAs faded out (p >= 0.10)
 *   data-stage="1…4"   active caption; stage 04 fades with the model over 0.94 → 1.00
 *
 * Fallbacks: reduced motion never pins and never initialises WebGL; any module error or failed
 * import returns the section to its static 100svh height (class .hero--static) with the poster.
 * ---------------------------------------------------------------------------------------------
 */

const hero = document.getElementById("hero");

if (hero) {
  const sticky = hero.querySelector(".hero__sticky");
  const poster = document.getElementById("insole-poster");
  let canvas = document.getElementById("insole-canvas");

  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileQuery = window.matchMedia("(max-width: 767px)");
  const stages = [...hero.querySelectorAll(".stage")];
  const lastStage = stages[3];
  const introContent = hero.querySelector(".hero__content");
  const introBottom = hero.querySelector(".hero__bottom");

  let insole = null;
  let initializing = false;
  let generation = 0;
  let mounted = false;
  let scrollBound = false;
  let inView = true;
  let currentP = 0;
  let frameId = 0;
  let idleId = 0;
  let revealPoll = 0;
  let warmRequested = false;
  let loaded = document.readyState === "complete";
  let heroIO = null;
  let resizeObserver = null;

  const clamp01 = (value) => (value < 0 ? 0 : value > 1 ? 1 : value);

/**
 * Caption windows follow the re-solved camera beats. The closed pose holds to
 * p=0.12, then: lift 0.12–0.245, PCB 0.245–0.362, spread 0.377–0.565,
 * hold/return 0.565–0.682, close 0.682–0.877, exit 0.90–1.00.
 * Stage 04 fades out 0.90–0.96 and the complete opening frame returns 0.93–1.00,
 * so the pin always ends on the hero itself, not on an empty dotted screen.
 */
const STAGE_WINDOWS = {
  desktop: [
    [0.10, 0.26, "1"],
    [0.26, 0.38, "2"],
    [0.38, 0.62, "3"],
    [0.62, 0.93, "4"],
  ],
  mobile: [
    [0.10, 0.27, "1"],
    [0.27, 0.40, "2"],
    [0.40, 0.64, "3"],
    [0.64, 0.93, "4"],
  ],
};

// Stage 04 fades out 0.90 → 0.93 while the model exits (0.90 → 1.00) and is
// gone before the opening frame starts returning at 0.93. The intro ease reaches
// 1 at p=1; the visible links rejoin the tab order at 0.96 (≈0.97) once the
// frame is readable. No two heading blocks are ever on screen together.
const EXIT_FADE_START = 0.90;
const EXIT_FADE_END = 0.93;
const INTRO_RETURN_START = 0.93;
const INTRO_FOCUS_AT = 0.96;

  const isMobile = () => mobileQuery.matches;
  const breakpoint = () => (isMobile() ? "mobile" : "desktop");
  const isPinned = () => hero.classList.contains("hero--pinned");
  const hasIdle = "requestIdleCallback" in window;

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
    revealPoll++;
    hero.classList.remove("hero--pinned");
    hero.classList.add("hero--static");
    unbindScroll();
    currentP = 0;
    hero.classList.remove("is-past");
    hero.classList.remove("is-exiting");
    hero.classList.remove("is-returning");
    hero.style.removeProperty("--intro-return");
    if (introContent) introContent.removeAttribute("inert");
    if (introBottom) introBottom.removeAttribute("inert");
    hero.dataset.stage = "";
    if (lastStage) lastStage.style.opacity = "";
    exposeStage("");
    if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  }

  /* ------------------------------------------------------------------ progress */

  function readProgress() {
    if (!isPinned()) return 0;
    const rect = hero.getBoundingClientRect();
    const distance = hero.offsetHeight - sticky.offsetHeight;
    return distance > 0 ? clamp01(-rect.top / distance) : 0;
  }

  function onScroll() {
    warmInit();
    // Cheap synchronous copy of the visibility/inert gate: a stalled rAF must
    // never leave a hidden intro link in the tab order.
    if (isPinned()) syncIntroGate(readProgress());
    if (frameId) return;
    frameId = requestAnimationFrame(() => {
      frameId = 0;
      computeProgress();
    });
  }

  function computeProgress() {
    if (!isPinned()) return;
    const p = readProgress();

    if (Math.abs(p - currentP) > 0.0004) {
      currentP = p;
      if (insole) insole.setProgress(p);
    }
    applyStage(p);
  }

  function exposeStage(stage) {
    stages.forEach((el, index) => {
      if (stage && String(index + 1) === stage) el.removeAttribute("aria-hidden");
      else el.setAttribute("aria-hidden", "true");
    });
  }

  /**
   * Captions are gated on canvasVisible(), so after an init/restart there may be
   * no scroll event left to reveal them once the canvas fade completes. This
   * readiness poll stops on the first visible frame (or after ~4 s) and re-runs
   * the stage pass; the token cancels it across restarts/disposes.
   */
  function scheduleCaptionAlignment() {
    const token = ++revealPoll;
    let frames = 0;
    const step = () => {
      if (token !== revealPoll) return;
      if (canvasVisible() || ++frames > 240) {
        computeProgress();
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /**
   * Visibility/inert gate for the intro. Called synchronously from the scroll
   * handler and again from the rAF pass (applyStage), so the tab order never
   * depends on a frame being delivered.
   */
  function syncIntroGate(p) {
    const past = p >= 0.1;
    if (hero.classList.contains("is-past") !== past) hero.classList.toggle("is-past", past);

    const returning = p >= INTRO_RETURN_START;
    const t = returning ? clamp01((p - INTRO_RETURN_START) / (1 - INTRO_RETURN_START)) : 0;
    const introReturn = 1 - Math.pow(1 - t, 3);
    hero.classList.toggle("is-returning", returning);
    if (returning) hero.style.setProperty("--intro-return", String(introReturn));
    else hero.style.removeProperty("--intro-return");

    if (introContent) introContent.toggleAttribute("inert", past && p < EXIT_FADE_END);
    if (introBottom) introBottom.toggleAttribute("inert", past && p < INTRO_FOCUS_AT);
  }

  /** The first drawn frame is not enough: the canvas must actually be the visible image. */
  function canvasVisible() {
    if (!canvas || canvas.hidden || canvas.style.opacity !== "1") return false;
    const opacity = parseFloat(getComputedStyle(canvas).opacity);
    return Number.isFinite(opacity) && opacity >= 0.9;
  }

  function applyStage(p) {
    syncIntroGate(p);

    let stage = "";
    const windows = isMobile() ? STAGE_WINDOWS.mobile : STAGE_WINDOWS.desktop;
    for (const [from, to, id] of windows) {
      if (p >= from && p < to) {
        stage = id;
        break;
      }
    }

    // No caption may lead the image: gate on the canvas being visibly drawn.
    if (!canvasVisible()) stage = "";

    if (hero.dataset.stage !== stage) hero.dataset.stage = stage;
    exposeStage(stage);

    // Stage 04 fades out over 0.90 → 0.93 in step with the exiting model and is
    // removed before the intro starts returning at 0.93.
    const exiting = p >= EXIT_FADE_START;
    hero.classList.toggle("is-exiting", exiting);
    if (lastStage) {
      if (stage === "4") {
        const fade = clamp01((p - EXIT_FADE_START) / (EXIT_FADE_END - EXIT_FADE_START));
        lastStage.style.opacity = String(1 - fade);
      } else {
        lastStage.style.opacity = "";
      }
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
    const rect = hero.getBoundingClientRect();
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
   * Start loading as soon as the visitor touches the hero, instead of waiting for
   * an idle window. The poster is pixel-aligned with p=0, so an early swap is not
   * visible; on a deep link the first canvas frame replaces a poster that is already
   * in the right place.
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
      api.setProgress(currentP);
      api.setActive(inView && !document.hidden);
      // Recompute from the DOM: a scroll may have happened while the GLB loaded,
      // and the caption must reflect that position the moment the model is ready.
      computeProgress();
      // The canvas is still fading in at this point (caption gated); reveal the
      // matching caption as soon as the canvas is visibly the image.
      scheduleCaptionAlignment();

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
    revealPoll++;
    if (insole) {
      try {
        insole.dispose();
      } catch (error) {
        /* the module owns its cleanup; never surface it */
      }
      insole = null;
    }
    hero.dataset.stage = "";
    hero.classList.remove("is-exiting");
    if (lastStage) lastStage.style.opacity = "";
    exposeStage("");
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
    if (frameId) return;
    frameId = requestAnimationFrame(() => {
      frameId = 0;
      if (!isPinned()) return;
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
      if (poster) poster.style.opacity = "1";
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
    mobileQuery.addEventListener?.("change", onResize);

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(hero);
      resizeObserver.observe(sticky);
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
      heroIO.observe(hero);
    }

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
    mobileQuery.removeEventListener?.("change", onResize);
    heroIO?.disconnect();
    heroIO = null;
    resizeObserver?.disconnect();
    resizeObserver = null;
    cancelScheduledInit();
    disposeInsole();
    if (canvas) canvas.hidden = true;
    if (poster) poster.style.opacity = "1";
    if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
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
