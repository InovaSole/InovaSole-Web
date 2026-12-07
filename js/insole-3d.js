/**
 * SoleSens / InovaSole — hero insole WebGL module.
 * ---------------------------------------------------------------------------------------------
 * PUBLIC API
 *
 *   import { initInsole3D } from './insole-3d.js';
 *
 *   const insole = await initInsole3D({
 *     canvas,           // HTMLCanvasElement the module owns. Its CSS box is the Figma product
 *                       //   image rect; the module sizes the drawing buffer from that box.
 *                       //   Keep the element in the DOM, give it the box size in CSS, do not
 *                       //   set width/height attributes yourself.
 *     poster,           // HTMLElement | null — the fallback image (assets/models/insole-poster.webp).
 *                       //   Stays visible until the first WebGL frame is drawn; the module fades
 *                       //   it out then (inline opacity only). On failure it is never touched.
 *     breakpoint,       // 'desktop' | 'mobile' — selects the animation window, the camera column
 *                       //   and the pixel-ratio/shadow budget. Omit to let the module decide from
 *                       //   `window.matchMedia('(max-width: 767px)')` (re-evaluated on resize).
 *     reducedMotion,    // optional boolean override of prefers-reduced-motion.
 *     dracoDecoderPath, // optional override of the DRACOLoader base path (self-hosting).
 *   });
 *
 *   // insole:
 *   //   setProgress(p)  p ∈ [0,1] — the ONLY input that drives the animation. Scroll-driven by
 *   //                   the caller; reversible; no clock, no rAF drift, no timers inside.
 *   //                   Desktop:   p 0.00 → 0.12  closed hold (Figma framing)
 *   //                              p 0.12 → 0.90  the 300-frame sequence, camera eased out to
 *   //                                             the exploded framing and back
 *   //                              p 0.90 → 1.00  exit (the model leaves the composition)
 *   //                   Mobile:    p 0.00 → 0.12  closed hold
 *   //                              p 0.12 → 0.97  sequence in place, never leaves its box
 *   //                              p 0.97 → 1.00  holds the closed pose
 *   //   resize()        re-measure the canvas box, re-solve the camera, re-render (idempotent).
 *   //   dispose()       release geometries/material/textures/renderer + observers, restore the
 *   //                   poster. The canvas element itself is left in the DOM but its context is
 *   //                   released, so it must not be re-used for a second instance.
 *   //   setActive(bool) pause/unpause rendering (the module also pauses itself when the canvas
 *   //                   scrolls out of view, via IntersectionObserver).
 *   //   measure(p)      QA helper: projected bounding box of the pose at `p`, in viewport pixels
 *   //                   and fractions ({ box, pct, clip }); does not touch the rendered frame.
 *   //   ready           boolean — true when the model is on screen, false in the degraded path.
 *   //   reducedMotion   boolean — true when motion should be suppressed. The caller decides what
 *   //                   that means (typically: skip pinning); the module then always draws the
 *   //                   closed pose at p=0 and never runs the exit.
 *   //   breakpoint      'desktop' | 'mobile' actually in use.
 *   //   error           string | null — why the module degraded (no WebGL, context lost, …).
 *
 * Rendering notes for integrators
 *   - three r169 comes from the page's import map ('three', 'three/addons/…').
 *   - The GLB is Draco + WebP compressed (see docs/3d-animation-spec.md); the decoder is fetched
 *     once from the same unpkg path as three unless `dracoDecoderPath` is supplied.
 *   - Only Insole_Top / Insole_Midsole / Insole_Bottom / PCB cast shadows.
 *   - The module renders on demand: one frame per progress change / resize, nothing while idle.
 * ---------------------------------------------------------------------------------------------
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MODEL_URL = new URL('../assets/models/insole-optimized.glb', import.meta.url).href;
// Self-hosted decoder (three r169 is vendored under js/vendor/three). No CDN at runtime.
const DEFAULT_DRACO_PATH = new URL(
  './vendor/three/examples/jsm/libs/draco/gltf/',
  import.meta.url,
).href;

const MOBILE_QUERY = '(max-width: 767px)';
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

/** Clip length of the reference animation (84 clips × 300 keys at 24 fps). */
const CLIP_DURATION = 12.5;

/**
 * Progress → reference-video frame. The video has long dead stretches, so the timeline is
 * remapped: every segment below is linear in progress and in frame.
 * pAnim is the position inside the animation window (already normalised per breakpoint).
 */
const BEATS = [
  [0.0, 1],
  [0.16, 50],
  [0.31, 95],
  [0.33, 100],
  [0.57, 172],
  [0.72, 215],
  [0.83, 250],
  [0.97, 290],
  [1.0, 300],
];

// CLOSED camera state — the Figma calibration, solved by assets/models/tools/frame-analysis.mjs.
// [u, v] is the look-at offset in the camera plane (metres) and d the distance (metres) at
// which the closed insole reproduces the Figma silhouette exactly (57.2 % of the media-box
// width, centred at 51.3 % / 60.1 %). This is the p = 0 framing and must not change.
// Mobile keeps the Figma framing verbatim. Desktop is *solved* at load/resize (see
// solveClosedState) — these values are only the seed for that solve.
const CLOSED = {
  desktop: { u: 0.0146, v: 0.0638, d: 0.9374 },
  mobile: { u: 0.0149, v: 0.0624, d: 0.9142 },
};

/**
 * CLOSED framing rules for desktop: the whole closed silhouette is fitted inside the *safe
 * area* of the stage (see SAFE below), as large as it can be.
 *
 * At 1440 x 900 this yields a silhouette of ≈ 697 x 462 px, i.e. 48.4 % of the viewport width,
 * fully visible and right of the copy column (the Figma framing was 571 px wide with ~50 px
 * cut off by the right edge).
 */
const CLOSED_FIT = {
  centreY: 0.475, // preferred vertical centre, fraction of the viewport height
  fill: 0.995,    // use 99.5 % of the safe rect
};

/** Vertex stride used when measuring the true (painted) silhouette, in vertices. */
const SILHOUETTE_STRIDE = 3;
/** Coarser stride for the per-frame height guard (cheap enough for every scroll step). */
const SILHOUETTE_STRIDE_FAST = 8;

/**
 * Progress windows for the camera move (separate from the animation beats — the animation
 * window and the beat table are untouched).
 *
 *   p 0 → inStart        CLOSED framing, exact Figma silhouette
 *   inStart → inEnd      ease out + pan left to the EXPLODED framing
 *   inEnd → outStart     EXPLODED framing (whole assembly inside the visible viewport)
 *   outStart → outEnd    ease back to CLOSED
 *   outEnd → 1           CLOSED framing (+ exit transform on desktop)
 *
 * The distance window leads the pan window: the footbed lifts within the first 50 frames, so
 * the dolly has to start before the lateral move or the lifting layer would leave the frame.
 */
const RIG = {
  desktop: { dIn: [0.09, 0.28], panIn: [0.09, 0.28], out: [0.75, 0.90] },
  mobile: { dIn: [0.09, 0.28], panIn: [0.09, 0.28], out: [0.78, 0.95] },
};

// Camera rig — from the studio camera in the Blender project (az 0.902, elev 31.9°), long lens.
const CAM_AZIMUTH = 0.902;
const CAM_ELEVATION = 0.557;
const CAM_FOV = 26;
const CAM_CLIP = { near: 0.05, far: 8 };
const TAN_HALF_FOV = Math.tan((CAM_FOV * Math.PI) / 360);

// Orthonormal camera basis in world space (fixed: azimuth and elevation never change, so the
// model cannot "spin" while the camera moves).
const CAM_BASIS = (() => {
  const ce = Math.cos(CAM_ELEVATION);
  const dir = [Math.cos(CAM_AZIMUTH) * ce, Math.sin(CAM_ELEVATION), Math.sin(CAM_AZIMUTH) * ce];
  const fwd = [-dir[0], -dir[1], -dir[2]];
  let right = [fwd[1] * 0 - fwd[2] * 1, fwd[2] * 0 - fwd[0] * 0, fwd[0] * 1 - fwd[1] * 0];
  const rl = Math.hypot(right[0], right[1], right[2]) || 1;
  right = [right[0] / rl, right[1] / rl, right[2] / rl];
  const up = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ];
  return { dir, fwd, right, up };
})();

/**
 * SAFE AREA (desktop). The hero stage is full-width (1440:900), so the solver may use the whole
 * height — but never the left column where the copy lives.
 *
 *   left   47.5 % of vw + 16 px  (the copy column lives left of this)
 *   right  vw − 3 %
 *   top/bottom  3 % inset inside the *visible* stage
 */
const SAFE = {
  leftFrac: 0.475,
  leftGap: 16,
  rightFrac: 0.03,
  vertFrac: 0.03,
  safety: 0.97,          // keep 3 % off the bounds so nothing sits on the line
};
const MOBILE_BAND = [0.60, 0.68]; // mobile model centre band (matches the Figma composition)
const SAMPLE_STEP = 4;     // frame sampling stride for the exploded envelope

// Animation windows
// animStart is the only timing constant that is not part of the reference: it holds the closed
// pose until the first caption is on screen (see docs/3d-animation-spec.md §4.1). The beat
// table itself is untouched — the whole 300-frame clip is just played inside a slightly later
// window, so the caption/detail beats line up (frame 95 lands on caption 02 at p 0.34).
const DESKTOP = { animStart: 0.12, animEnd: 0.9, exitStart: 0.9, exitEnd: 1.0 };
const MOBILE = { animStart: 0.12, animEnd: 0.97, exitStart: 1.01, exitEnd: 1.01 };

const SHADOW_CASTERS = /^(Insole_Top|Insole_Midsole|Insole_Bottom|PCB)$/;
const GROUND_Y = 0.0195;
const SHADOW_OPACITY = 0.34;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** Reference-video frame for a normalised animation progress. */
function beatFrame(p) {
  const t = clamp01(p);
  for (let i = 1; i < BEATS.length; i++) {
    if (t <= BEATS[i][0]) {
      const [p0, f0] = BEATS[i - 1];
      const [p1, f1] = BEATS[i];
      return lerp(f0, f1, p1 === p0 ? 0 : (t - p0) / (p1 - p0));
    }
  }
  return BEATS[BEATS.length - 1][1];
}

/**
 * Contact shadow strength per reference frame. The insole sits on the ground while it is
 * closed; once the layers open, the stack is airborne and a full-strength shadow reads as a
 * second, solid copy of the model. So it fades back to a faint grounding while opened.
 */
function shadowEnvelope(frame) {
  if (frame <= 8) return 1;
  if (frame < 40) return lerp(1, 0.24, smoothstep((frame - 8) / 32));
  if (frame < 266) return 0.24;
  if (frame < 300) return lerp(0.24, 1, smoothstep((frame - 266) / 34));
  return 1;
}

const _proj = { minX: 0, maxX: 0, minY: 0, maxY: 0 };

/**
 * Project the 8 corners of a world-space Box3 through the rig into NDC.
 * `state` = { d, u, v } — distance and look-at offset in the camera plane.
 */
function projectBoxNdc(box, state, aspect, out = _proj) {
  const { dir, fwd, right, up } = CAM_BASIS;
  const tx = right[0] * state.u + up[0] * state.v;
  const ty = right[1] * state.u + up[1] * state.v;
  const tz = right[2] * state.u + up[2] * state.v;
  const px = tx + dir[0] * state.d;
  const py = ty + dir[1] * state.d;
  const pz = tz + dir[2] * state.d;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < 8; i++) {
    const wx = i & 1 ? box.max.x : box.min.x;
    const wy = i & 2 ? box.max.y : box.min.y;
    const wz = i & 4 ? box.max.z : box.min.z;
    const vx = wx - px;
    const vy = wy - py;
    const vz = wz - pz;
    const depth = vx * fwd[0] + vy * fwd[1] + vz * fwd[2];
    const safeDepth = depth < 1e-3 ? 1e-3 : depth;
    const nx = (vx * right[0] + vy * right[1] + vz * right[2]) / (safeDepth * TAN_HALF_FOV * aspect);
    const ny = (vx * up[0] + vy * up[1] + vz * up[2]) / (safeDepth * TAN_HALF_FOV);
    if (nx < minX) minX = nx;
    if (nx > maxX) maxX = nx;
    if (ny < minY) minY = ny;
    if (ny > maxY) maxY = ny;
  }

  out.minX = minX;
  out.maxX = maxX;
  out.minY = minY;
  out.maxY = maxY;
  return out;
}

/**
 * Smallest distance at which the box's *vertical* projection fits [yMin, yMax] (NDC) for a
 * given look-at offset. Used as a floor while the assembly is opening: the footbed lifts
 * within the first 50 frames, much faster than any hand-tuned dolly, so the height is fitted
 * from the measured pose instead of a magic constant. The horizontal bleed of the closed
 * insole (the Figma composition) is deliberately not constrained.
 */
function heightFitSilhouette(parts, state, aspect, yMin, yMax) {
  const b = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
  let d = state.d;
  for (let i = 0; i < 3; i++) {
    projectVerticesNdc(parts, { u: state.u, v: state.v, d }, aspect, SILHOUETTE_STRIDE_FAST, b);
    const height = b.maxY - b.minY;
    const allowed = yMax - yMin;
    if (height <= allowed * 1.0005) break;
    d *= height / allowed;
  }
  return d;
}

/**
 * Project a camera-space slab {x0,x1,y0,y1,z0,z1} (right / up / forward extents of the whole
 * exploded sequence, unioned over all sampled frames) into NDC.
 *
 * This is the *actual* silhouette envelope of every frame — unlike a world-space AABB it does
 * not contain the empty corners of a diagonal assembly, so the open state can use the full
 * height of the stage instead of ~2/3 of it.
 */
function projectSlabNdc(slab, state, aspect, out = _proj) {
  const invX = 1 / (TAN_HALF_FOV * aspect);
  const invY = 1 / TAN_HALF_FOV;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < 8; i++) {
    const x = i & 1 ? slab.x1 : slab.x0;
    const y = i & 2 ? slab.y1 : slab.y0;
    const z = i & 4 ? slab.z1 : slab.z0;
    const depth = z + state.d;
    const sd = depth < 1e-3 ? 1e-3 : depth;
    const nx = (x - state.u) * invX / sd;
    const ny = (y - state.v) * invY / sd;
    if (nx < minX) minX = nx;
    if (nx > maxX) maxX = nx;
    if (ny < minY) minY = ny;
    if (ny > maxY) maxY = ny;
  }
  out.minX = minX;
  out.maxX = maxX;
  out.minY = minY;
  out.maxY = maxY;
  return out;
}

/**
 * Iteratively solve { d, u, v } so that the projected box fits `target`
 * ({ cx, cy, halfW, halfH } in NDC) and is centred on it.
 */
function solveInto(measureFn, aspect, target, seed) {
  let d = seed ? seed.d : 1;
  let u = seed ? seed.u : 0;
  let v = seed ? seed.v : 0;
  const b = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
  for (let i = 0; i < 40; i++) {
    measureFn({ d, u, v }, aspect, b);
    const scale = Math.max(
      (b.maxX - b.minX) / (2 * target.halfW),
      (b.maxY - b.minY) / (2 * target.halfH),
      1e-3,
    );
    d = clamp(d * scale, 0.2, 8);
    const ex = (b.minX + b.maxX) / 2 - target.cx;
    const ey = (b.minY + b.maxY) / 2 - target.cy;
    u += ex * d * TAN_HALF_FOV * aspect;
    v += ey * d * TAN_HALF_FOV;
  }
  return { u, v, d };
}

/**
 * Fit the *painted* silhouette: every Nth vertex of the current pose, projected. Used for the
 * closed state, where the conservative AABB would waste ~30 % of the frame.
 */
function projectVerticesNdc(parts, state, aspect, stride, out = _proj) {
  const { dir, fwd, right, up } = CAM_BASIS;
  const tx = right[0] * state.u + up[0] * state.v;
  const ty = right[1] * state.u + up[1] * state.v;
  const tz = right[2] * state.u + up[2] * state.v;
  const px = tx + dir[0] * state.d;
  const py = ty + dir[1] * state.d;
  const pz = tz + dir[2] * state.d;
  const kx = 1 / (TAN_HALF_FOV * aspect);
  const ky = 1 / TAN_HALF_FOV;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let p = 0; p < parts.length; p++) {
    const part = parts[p];
    const m = part.object.matrixWorld.elements;
    const arr = part.positions.array;
    const n = part.positions.count;
    for (let i = 0; i < n; i += stride) {
      const ix = i * 3;
      const x = arr[ix];
      const y = arr[ix + 1];
      const z = arr[ix + 2];
      const vx = m[0] * x + m[4] * y + m[8] * z + m[12] - px;
      const vy = m[1] * x + m[5] * y + m[9] * z + m[13] - py;
      const vz = m[2] * x + m[6] * y + m[10] * z + m[14] - pz;
      const depth = vx * fwd[0] + vy * fwd[1] + vz * fwd[2];
      const sd = depth < 1e-3 ? 1e-3 : depth;
      const nx = (vx * right[0] + vy * right[1] + vz * right[2]) * kx / sd;
      const ny = (vx * up[0] + vy * up[1] + vz * up[2]) * ky / sd;
      if (nx < minX) minX = nx;
      if (nx > maxX) maxX = nx;
      if (ny < minY) minY = ny;
      if (ny > maxY) maxY = ny;
    }
  }
  out.minX = minX;
  out.maxX = maxX;
  out.minY = minY;
  out.maxY = maxY;
  return out;
}

// ---------------------------------------------------------------------------------------------
export async function initInsole3D(options = {}) {
  const canvas = options.canvas;
  const posterEl = options.poster || null;
  const reducedOverride = typeof options.reducedMotion === 'boolean' ? options.reducedMotion : null;
  const dracoPath = options.dracoDecoderPath || DEFAULT_DRACO_PATH;

  const api = {
    setProgress: () => {},
    resize: () => {},
    dispose: () => {},
    setActive: () => {},
    measure: () => null,
    ready: false,
    breakpoint: options.breakpoint === 'mobile' ? 'mobile' : 'desktop',
    reducedMotion: false,
    error: null,
  };

  if (!canvas || typeof canvas.getContext !== 'function') {
    api.error = 'no-canvas';
    return api;
  }

  const motionQuery = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(REDUCED_QUERY) : null;
  const mobileQuery = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(MOBILE_QUERY) : null;
  let reducedMotion = reducedOverride !== null ? reducedOverride : !!(motionQuery && motionQuery.matches);
  let explicitBreakpoint = options.breakpoint === 'desktop' || options.breakpoint === 'mobile';
  if (!explicitBreakpoint && mobileQuery) api.breakpoint = mobileQuery.matches ? 'mobile' : 'desktop';
  api.reducedMotion = reducedMotion;

  // ---------------------------------------------------------------- state
  let progress = 0;
  let active = true;
  let inView = true;
  let dirty = true;
  let rafId = 0;
  let disposed = false;
  let contextLost = false;
  let mixer = null;
  let action = null;
  let clipDuration = CLIP_DURATION;
  let width = 1;
  let height = 1;
  let bufferW = 0;
  let bufferH = 0;

  const rig = { u: 0, v: 0, d: 1 };
  const target = new THREE.Vector3();
  const dirVec = new THREE.Vector3(
    Math.cos(CAM_AZIMUTH) * Math.cos(CAM_ELEVATION),
    Math.sin(CAM_ELEVATION),
    Math.sin(CAM_AZIMUTH) * Math.cos(CAM_ELEVATION),
  );
  const rightVec = new THREE.Vector3();
  const upVec = new THREE.Vector3();
  const fwdVec = new THREE.Vector3();

  // ---------------------------------------------------------------- DOM helpers
  const setPosterVisible = (visible) => {
    if (!posterEl || !posterEl.style) return;
    posterEl.style.opacity = visible ? '1' : '0';
  };

  const showCanvas = (visible) => {
    canvas.style.opacity = visible ? '1' : '0';
  };

  // ---------------------------------------------------------------- WebGL probe
  let renderer = null;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) throw new Error('no-webgl');
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
  } catch (err) {
    api.error = 'no-webgl';
    return api;
  }

  // ---------------------------------------------------------------- renderer + scene
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CAM_FOV, 1, CAM_CLIP.near, CAM_CLIP.far);
  const root = new THREE.Group();

  let keyLight = null;
  let envRT = null;
  let groundMat = null;

  function buildRenderer() {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, api.breakpoint === 'mobile' ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
  }

  /**
   * Baked room lighting. Rebuildable: a lost WebGL context takes the PMREM render target with
   * it, so the environment is regenerated when the context comes back.
   */
  function buildEnvironment() {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const next = pmrem.fromScene(new RoomEnvironment(), 0.04);
    if (envRT) envRT.dispose();
    envRT = next;
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.45;
    pmrem.dispose();
  }

  function buildScene() {
    scene.add(root);

    buildEnvironment();

    keyLight = new THREE.DirectionalLight(0xfff6ec, 1.5);
    keyLight.position.set(0.5, 0.7, 0.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(api.breakpoint === 'mobile' ? 1024 : 2048, api.breakpoint === 'mobile' ? 1024 : 2048);
    keyLight.shadow.camera.near = 0.1;
    keyLight.shadow.camera.far = 3;
    keyLight.shadow.camera.left = -0.6;
    keyLight.shadow.camera.right = 0.6;
    keyLight.shadow.camera.top = 0.6;
    keyLight.shadow.camera.bottom = -0.6;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.28);
    fill.position.set(-0.5, 0.4, -0.3);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xbfd8ff, 0.75);
    rim.position.set(-0.35, 0.3, -0.6);
    scene.add(rim);

    groundMat = new THREE.ShadowMaterial({ color: 0x000000, opacity: SHADOW_OPACITY });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = GROUND_Y;
    ground.receiveShadow = true;
    ground.name = '__ground';
    scene.add(ground);

    // Camera basis, fixed for the whole sequence (no clock, no sway).
    // dirVec points from the look-at point towards the camera; the view direction is -dirVec.
    camera.up.set(0, 1, 0);
    dirVec.normalize();
    fwdVec.copy(dirVec).negate();
    rightVec.crossVectors(fwdVec, camera.up).normalize();
    if (rightVec.lengthSq() < 1e-6) rightVec.set(1, 0, 0);
    upVec.crossVectors(rightVec, fwdVec).normalize();
  }

  // ---------------------------------------------------------------- model
  let model = null;
  const materials = new Set();
  const geometries = new Set();
  const casters = [];

  function isShadowCaster(obj) {
    let node = obj;
    for (let i = 0; i < 3 && node; i++) {
      if (node.name && SHADOW_CASTERS.test(node.name)) return true;
      node = node.parent;
    }
    return false;
  }

  async function loadModel() {
    const draco = new DRACOLoader().setDecoderPath(dracoPath);
    const loader = new GLTFLoader().setDRACOLoader(draco);
    try {
      const gltf = await new Promise((resolve, reject) => {
        loader.load(MODEL_URL, resolve, undefined, reject);
      });

      model = gltf.scene;
      model.traverse((obj) => {
        if (!obj.isMesh) return;
        geometries.add(obj.geometry);
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (!m) continue;
          materials.add(m);
          // Opacity is animated during the desktop exit; pre-set transparency once so the
          // shader is never recompiled mid-scroll. At opacity 1 the result is unchanged.
          m.transparent = true;
          m.depthWrite = true;
        }
        const caster = isShadowCaster(obj);
        obj.castShadow = caster;
        obj.receiveShadow = caster;
        if (caster) casters.push(obj);
      });
      root.add(model);

      // One mixer for the whole assembly: the 84 reference clips all cover the same 0→12.5 s
      // window and each drives one node, so their tracks merge into a single clip.
      const tracks = gltf.animations.flatMap((c) => c.tracks);
      const merged = new THREE.AnimationClip('insole', CLIP_DURATION, tracks);
      mixer = new THREE.AnimationMixer(model);
      action = mixer.clipAction(merged);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();
      return true;
    } catch (err) {
      api.error = 'model-load-failed';
      return false;
    } finally {
      draco.dispose();
    }
  }

  // ---------------------------------------------------------------- sizing
  function measure() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width || canvas.clientWidth || 1));
    height = Math.max(1, Math.round(rect.height || canvas.clientHeight || 1));
  }

  // ------------------------------------------------- model bounds / framing
  // Per-mesh local bounding boxes are collected once; every later measurement transforms
  // their 8 corners (≈660 points), which is far cheaper than re-reading 56 k vertices.
  const partBoxes = [];
  const parts = []; // { object, positions } — vertex refs for the painted-silhouette measure
  const _corner = new THREE.Vector3();
  const _box = new THREE.Box3();
  let explodedState = null; // { u, v, d } solved for the current canvas + viewport
  let closedState = null; // desktop CLOSED state solved from the painted silhouette
  let closedInfo = null; // last closed fit (QA / docs)
  const currentBox = new THREE.Box3(); // world box of the pose currently applied

  function collectPartBoxes() {
    partBoxes.length = 0;
    parts.length = 0;
    model.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
      const box = obj.geometry.boundingBox;
      if (!box || box.isEmpty()) return;
      partBoxes.push({ object: obj, box });
      const positions = obj.geometry.attributes && obj.geometry.attributes.position;
      if (positions && positions.array) parts.push({ object: obj, positions });
    });
  }

  /** Union of the 8 transformed corners of every part → world AABB of the current pose. */
  function measureWorldBox(out) {
    out.makeEmpty();
    for (let i = 0; i < partBoxes.length; i++) {
      const part = partBoxes[i];
      const m = part.object.matrixWorld;
      const b = part.box;
      for (let c = 0; c < 8; c++) {
        _corner
          .set(c & 1 ? b.max.x : b.min.x, c & 2 ? b.max.y : b.min.y, c & 4 ? b.max.z : b.min.z)
          .applyMatrix4(m);
        out.expandByPoint(_corner);
      }
    }
    return out;
  }

  function frameTime(frame) {
    return Math.min(clipDuration - 1e-4, (frame * clipDuration) / 300);
  }

  function poseAt(frame) {
    if (mixer) mixer.setTime(frameTime(frame));
    root.updateMatrixWorld(true);
  }

  /**
   * World-space AABB of the whole assembly over the animation (every SAMPLE_STEP frames).
   * The exploded camera state is derived from this once, so the widest moment of the sequence
   * is guaranteed to fit — nothing is hardcoded to 1440 px.
   */
  const explodedSlab = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, z0: Infinity, z1: -Infinity };
  const _slabTmp = { x0: 0, x1: 0, y0: 0, y1: 0, z0: 0, z1: 0 };

  /** Union the camera-space extents of every part of the current pose into `slab`. */
  function accumulateSlab(slab, out) {
    const { right, up, fwd } = CAM_BASIS;
    out.x0 = Infinity; out.x1 = -Infinity;
    out.y0 = Infinity; out.y1 = -Infinity;
    out.z0 = Infinity; out.z1 = -Infinity;
    for (let p = 0; p < parts.length; p++) {
      const part = parts[p];
      const m = part.object.matrixWorld.elements;
      const arr = part.positions.array;
      const n = part.positions.count;
      const stride = Math.max(1, Math.floor(n / 64)); // every part contributes ~64 samples
      for (let i = 0; i < n; i += stride) {
        const ix = i * 3;
        const x = arr[ix];
        const y = arr[ix + 1];
        const z = arr[ix + 2];
        const wx = m[0] * x + m[4] * y + m[8] * z + m[12];
        const wy = m[1] * x + m[5] * y + m[9] * z + m[13];
        const wz = m[2] * x + m[6] * y + m[10] * z + m[14];
        const cxx = wx * right[0] + wy * right[1] + wz * right[2];
        const cyy = wx * up[0] + wy * up[1] + wz * up[2];
        const czz = wx * fwd[0] + wy * fwd[1] + wz * fwd[2];
        if (cxx < out.x0) out.x0 = cxx;
        if (cxx > out.x1) out.x1 = cxx;
        if (cyy < out.y0) out.y0 = cyy;
        if (cyy > out.y1) out.y1 = cyy;
        if (czz < out.z0) out.z0 = czz;
        if (czz > out.z1) out.z1 = czz;
      }
    }
    slab.x0 = Math.min(slab.x0, out.x0);
    slab.x1 = Math.max(slab.x1, out.x1);
    slab.y0 = Math.min(slab.y0, out.y0);
    slab.y1 = Math.max(slab.y1, out.y1);
    slab.z0 = Math.min(slab.z0, out.z0);
    slab.z1 = Math.max(slab.z1, out.z1);
    return slab;
  }

  /**
   * Camera-space envelope of the whole 300-frame sequence (sampled every SAMPLE_STEP frames).
   * Cheap: ~84 parts x ~64 samples x 75 frames.
   */
  function sampleExplodedSlab() {
    explodedSlab.x0 = Infinity; explodedSlab.x1 = -Infinity;
    explodedSlab.y0 = Infinity; explodedSlab.y1 = -Infinity;
    explodedSlab.z0 = Infinity; explodedSlab.z1 = -Infinity;
    for (let f = 1; f <= 300; f += SAMPLE_STEP) {
      poseAt(f);
      root.updateMatrixWorld(true);
      accumulateSlab(explodedSlab, _slabTmp);
    }
    poseAt(300);
    root.updateMatrixWorld(true);
    accumulateSlab(explodedSlab, _slabTmp);
    poseAt(1);
    root.updateMatrixWorld(true);
    return explodedSlab;
  }

  /**
   * Canvas rect in pinned viewport coordinates (invariant to page scroll after the
   * sticky media layer unpins at the bottom of the sequence).
   */
  function pinnedCanvasRect() {
    const rect = canvas.getBoundingClientRect();
    const stage = typeof canvas.closest === 'function' ? canvas.closest('.sequence__media') : null;
    const stageRect = stage ? stage.getBoundingClientRect() : null;
    const top = stageRect ? rect.top - stageRect.top : rect.top;
    const left = stageRect ? rect.left - stageRect.left : rect.left;
    return {
      left,
      right: left + rect.width,
      top,
      bottom: top + rect.height,
      width: rect.width,
      height: rect.height,
    };
  }

  /**
   * Safe rectangle in viewport px: the visible stage minus the left copy column, with the
   * margins from SAFE. Everything the solver does derives from this — nothing is tied to 1440.
   */
  function safeRect() {
    const rect = pinnedCanvasRect();
    const vw = window.innerWidth || document.documentElement.clientWidth || rect.right;
    const vh = window.innerHeight || document.documentElement.clientHeight || rect.bottom;
    const visLeft = Math.max(rect.left, 0);
    const visRight = Math.min(rect.right, vw);
    const visTop = Math.max(rect.top, 0);
    const visBottom = Math.min(rect.bottom, vh);
    const stageH = Math.max(1, visBottom - visTop);

    let left;
    let right;
    let top;
    let bottom;
    let cx;

    if (api.breakpoint === 'mobile') {
      // Mobile keeps the Figma composition: 4 % margins inside the 470 x 360 stage and the
      // model centred in the same 0.60-0.68 band as before (its position must not move).
      const mx = 0.04 * vw;
      const my = 0.04 * vh;
      left = Math.max(visLeft, mx);
      right = Math.min(visRight, vw - mx);
      top = Math.max(visTop, my);
      bottom = Math.min(visBottom, vh - my);
      cx = clamp((left + right) / 2, MOBILE_BAND[0] * vw, MOBILE_BAND[1] * vw);
    } else {
      // Desktop: hard 47.5 % + 16 px bound (the copy column), 3 % off the vertical edges.
      left = Math.max(visLeft, SAFE.leftFrac * vw + SAFE.leftGap);
      right = Math.min(visRight, vw - SAFE.rightFrac * vw);
      top = visTop + SAFE.vertFrac * stageH;
      bottom = visBottom - SAFE.vertFrac * stageH;
      cx = (left + right) / 2;
    }

    return {
      left, right, top, bottom,
      cx,
      cy: (top + bottom) / 2,
      width: Math.max(1, right - left),
      height: Math.max(1, bottom - top),
      visLeft, visRight, visTop, visBottom,
      vw, vh,
      rect,
      aspect: rect.width / Math.max(1, rect.height),
    };
  }

  /** Fit target for the EXPLODED state: the whole safe rectangle, centred in it. */
  function fitTarget() {
    const safe = safeRect();
    const rect = safe.rect;
    const halfWpx = Math.max(24, (safe.width / 2) * SAFE.safety);
    const halfHpx = Math.max(24, (safe.height / 2) * SAFE.safety);
    const cxc = rect.left + rect.width / 2;
    const cyc = rect.top + rect.height / 2;
    const halfW = rect.width / 2;
    const halfH = rect.height / 2;
    return {
      aspect: safe.aspect,
      target: {
        cx: (safe.cx - cxc) / halfW,
        cy: (cyc - safe.cy) / halfH,
        halfW: halfWpx / halfW,
        halfH: halfHpx / halfH,
      },
      px: { ax0: safe.left, ax1: safe.right, ay0: safe.top, ay1: safe.bottom, cx: safe.cx, cy: safe.cy },
      vw: safe.vw,
      vh: safe.vh,
    };
  }

  /**
   * Target rect for the CLOSED state (NDC, relative to the canvas centre): the safe area from
   * safeRect(), horizontally centred on it and vertically at CLOSED_FIT.centreY (clamped so the
   * silhouette stays inside the safe area). Maximises size.
   */
  function closedFitTarget() {
    const safe = safeRect();
    const rect = safe.rect;
    const cx = safe.cx;
    const cy = clamp(CLOSED_FIT.centreY * safe.vh, safe.top, safe.bottom);
    const halfWpx = Math.max(24, (safe.width / 2) * CLOSED_FIT.fill);
    const halfHpx = Math.max(24, Math.min(cy - safe.top, safe.bottom - cy) * CLOSED_FIT.fill);
    const cxc = rect.left + rect.width / 2;
    const cyc = rect.top + rect.height / 2;
    const halfW = rect.width / 2;
    const halfH = rect.height / 2;
    return {
      aspect: safe.aspect,
      target: { cx: (cx - cxc) / halfW, cy: (cyc - cy) / halfH, halfW: halfWpx / halfW, halfH: halfHpx / halfH },
      px: { left: safe.left, right: safe.right, top: safe.top, bottom: safe.bottom, cx, cy, halfW: halfWpx, halfH: halfHpx },
    };
  }

  /**
   * Solve the CLOSED camera state from the painted silhouette (desktop only — the mobile stage
   * keeps its Figma framing verbatim).
   */
  function solveClosedState() {
    if (api.breakpoint === 'mobile' || !parts.length) {
      closedState = null;
      closedInfo = null;
      return;
    }
    const fit = closedFitTarget();
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    root.scale.setScalar(1);
    poseAt(1);
    root.updateMatrixWorld(true);
    const seed = closedState || CLOSED.desktop;
    const state = solveInto(
      (st, a, out) => projectVerticesNdc(parts, st, a, SILHOUETTE_STRIDE, out),
      fit.aspect,
      fit.target,
      seed,
    );
    // The vertical centre is a preference, not a hard rule: if the fitted silhouette would
    // leave the visible box, re-solve centred inside it instead.
    const probe = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
    projectVerticesNdc(parts, state, fit.aspect, SILHOUETTE_STRIDE, probe);
    const rect = pinnedCanvasRect();
    const cyCanvas = rect.top + rect.height / 2;
    const halfH = rect.height / 2;
    const y0 = cyCanvas - probe.maxY * halfH;
    const y1 = cyCanvas - probe.minY * halfH;
    const safe = safeRect();
    let final = state;
    if (y0 < safe.top - 0.5 || y1 > safe.bottom + 0.5) {
      const cy = safe.cy;
      const half = (safe.height / 2) * CLOSED_FIT.fill;
      const retry = { ...fit, target: { ...fit.target, cy: (cyCanvas - cy) / halfH, halfH: half / halfH } };
      final = solveInto(
        (st, a, out) => projectVerticesNdc(parts, st, a, SILHOUETTE_STRIDE, out),
        fit.aspect,
        retry.target,
        state,
      );
    }
    closedState = final;
    closedInfo = { ...fit, state: { ...final } };
  }

  /** Solve the EXPLODED camera state for the current canvas / viewport. */
  function refreshFraming() {
    if (!model || !partBoxes.length) return;
    const fit = fitTarget();
    const seed = explodedState || { u: CLOSED[api.breakpoint].u, v: CLOSED[api.breakpoint].v, d: CLOSED[api.breakpoint].d };
    explodedState = solveInto(
      (st, a, out) => projectSlabNdc(explodedSlab, st, a, out),
      fit.aspect,
      fit.target,
      seed,
    );
    solveClosedState();
  }

  /** Camera for a rig state. */
  function setCamera(u, v, d) {
    rig.u = u;
    rig.v = v;
    rig.d = d;
    target.copy(rightVec).multiplyScalar(u).addScaledVector(upVec, v);
    camera.position.copy(target).addScaledVector(dirVec, d);
    camera.lookAt(target);
  }

  /**
   * Camera as a pure function of progress: closed framing → exploded framing → closed.
   * Returns the "openness" (0 = closed framing, 1 = exploded framing).
   */
  function applyRig(p) {
    const closed = closedState || CLOSED[api.breakpoint];
    const windows = RIG[api.breakpoint];
    if (!explodedState) {
      setCamera(closed.u, closed.v, closed.d);
      return 0;
    }
    const outT = smoothstep(clamp01((p - windows.out[0]) / Math.max(1e-4, windows.out[1] - windows.out[0])));
    const dT = smoothstep(clamp01((p - windows.dIn[0]) / Math.max(1e-4, windows.dIn[1] - windows.dIn[0])));
    const panT = smoothstep(clamp01((p - windows.panIn[0]) / Math.max(1e-4, windows.panIn[1] - windows.panIn[0])));
    const keep = 1 - outT;
    const openD = dT * keep;
    const openPan = panT * keep;
    if (openD <= 0 && openPan <= 0) {
      setCamera(closed.u, closed.v, closed.d);
      return 0;
    }
    // Distance interpolates in log space (even-feeling dolly), the pan is linear.
    const d = closed.d * Math.pow(explodedState.d / closed.d, openD);
    const u = lerp(closed.u, explodedState.u, openPan);
    const v = lerp(closed.v, explodedState.v, openPan);
    setCamera(u, v, d);
    return Math.max(openD, openPan);
  }

  function applyExit(p) {
    const cfg = api.breakpoint === 'mobile' ? MOBILE : DESKTOP;
    let e = 0;
    if (p > cfg.exitStart && cfg.exitEnd > cfg.exitStart) {
      e = smoothstep(clamp01((p - cfg.exitStart) / (cfg.exitEnd - cfg.exitStart)));
    }
    if (e <= 0) {
      root.position.set(0, 0, 0);
      root.rotation.set(0, 0, 0);
      root.scale.setScalar(1);
      for (const m of materials) if (m.opacity !== 1) m.opacity = 1;
      return 0;
    }
    // Leaves the composition: to the right, back (away from the viewer), slightly up,
    // turned a little and scaled down while fading out. The camera never moves for this.
    root.position
      .copy(rightVec)
      .multiplyScalar(0.42 * e)
      .addScaledVector(dirVec, 0.34 * e)
      .addScaledVector(upVec, 0.06 * e);
    root.rotation.set(0.12 * e, -0.5 * e, 0.1 * e);
    root.scale.setScalar(1 - 0.24 * e);
    const opacity = 1 - e;
    for (const m of materials) m.opacity = opacity;
    return e;
  }

  let lastFrame = 1;
  let lastOpen = 0;

  function applyProgress(p) {
    const cfg = api.breakpoint === 'mobile' ? MOBILE : DESKTOP;
    let frame = 1;
    if (!reducedMotion) {
      const span = Math.max(1e-4, cfg.animEnd - cfg.animStart);
      const pAnim = clamp01((p - cfg.animStart) / span);
      frame = beatFrame(pAnim);
    }
    if (mixer && action) mixer.setTime(frameTime(frame));
    const open = applyRig(reducedMotion ? 0 : p);
    // While the assembly is on stage, guarantee its height stays inside the visible canvas.
    // (Skipped during the exit: the model is supposed to leave.)
    const stage = !reducedMotion && p < (api.breakpoint === 'mobile' ? MOBILE.exitStart : DESKTOP.exitStart);
    if (stage && parts.length) {
      root.updateMatrixWorld(true);
      const rect = pinnedCanvasRect();
      const vw = window.innerWidth || rect.right;
      const vh = window.innerHeight || rect.bottom;
      const cyc = rect.top + rect.height / 2;
      const halfH = rect.height / 2;
      const visTop = Math.max(rect.top, 0);
      const visBottom = Math.min(rect.bottom, vh);
      if (visBottom > visTop && rect.width > 1 && rect.height > 1) {
        const inset = SAFE.vertFrac * (visBottom - visTop);
        const yMax = (cyc - (visTop + inset)) / halfH;
        const yMin = (cyc - (visBottom - inset)) / halfH;
        const floor = heightFitSilhouette(parts, rig, rect.width / Math.max(1, rect.height), yMin, yMax);
        if (floor > rig.d * 1.002) setCamera(rig.u, rig.v, floor);
      }
    }
    const exit = applyExit(reducedMotion ? 0 : p);
    lastFrame = frame;
    lastOpen = open;
    // Contact shadow: fades while the stack is airborne and again — faster — while the model
    // leaves the composition, so it never reads as a dark blob trailing behind the model.
    if (groundMat) {
      groundMat.opacity = SHADOW_OPACITY * Math.min(shadowEnvelope(frame), (1 - exit) * (1 - exit));
    }
    for (let i = 0; i < casters.length; i++) casters[i].castShadow = exit < 0.55;
  }

  /**
   * QA helper: projected bounding box of the pose at progress `p`, in viewport pixels and in
   * fractions of the viewport. Used by the visual tests; it does not touch the rendered frame.
   */
  api.measure = (p = progress) => {
    if (!model || !partBoxes.length) return null;
    const saved = progress;
    const value = clamp01(Number.isFinite(p) ? p : 0);
    applyProgress(value);
    root.updateMatrixWorld(true);
    measureWorldBox(currentBox);
    const rect = pinnedCanvasRect();
    const vw = window.innerWidth || rect.right;
    const vh = window.innerHeight || rect.bottom;
    const b = projectBoxNdc(currentBox, rig, rect.width / Math.max(1, rect.height), { minX: 0, maxX: 0, minY: 0, maxY: 0 });
    const cxc = rect.left + rect.width / 2;
    const cyc = rect.top + rect.height / 2;
    const x0 = cxc + b.minX * (rect.width / 2);
    const x1 = cxc + b.maxX * (rect.width / 2);
    const y0 = cyc - b.maxY * (rect.height / 2);
    const y1 = cyc - b.minY * (rect.height / 2);
    const vis = {
      x0: Math.max(rect.left, 0),
      x1: Math.min(rect.right, vw),
      y0: Math.max(rect.top, 0),
      y1: Math.min(rect.bottom, vh),
    };
    // True painted silhouette (every Nth vertex), which is what the eye — and the poster —
    // see. The AABB above is the conservative bound used by the exploded fit.
    const sb = projectVerticesNdc(parts, rig, rect.width / Math.max(1, rect.height), SILHOUETTE_STRIDE, {
      minX: 0, maxX: 0, minY: 0, maxY: 0,
    });
    const sx0 = cxc + sb.minX * (rect.width / 2);
    const sx1 = cxc + sb.maxX * (rect.width / 2);
    const sy0 = cyc - sb.maxY * (rect.height / 2);
    const sy1 = cyc - sb.minY * (rect.height / 2);
    const out = {
      p: value,
      frame: lastFrame,
      open: lastOpen,
      distance: rig.d,
      u: rig.u,
      v: rig.v,
      box: { x0, x1, y0, y1 },
      pct: { x0: x0 / vw, x1: x1 / vw, y0: y0 / vh, y1: y1 / vh, w: (x1 - x0) / vw, h: (y1 - y0) / vh },
      silhouette: { x0: sx0, x1: sx1, y0: sy0, y1: sy1, w: sx1 - sx0, h: sy1 - sy0 },
      silhouettePct: {
        x0: sx0 / vw, x1: sx1 / vw, y0: sy0 / vh, y1: sy1 / vh,
        w: (sx1 - sx0) / vw, h: (sy1 - sy0) / vh,
        cx: (sx0 + sx1) / 2 / vw, cy: (sy0 + sy1) / 2 / vh,
      },
      visible: vis,
      clip: {
        left: x0 < vis.x0 - 0.5,
        right: x1 > vis.x1 + 0.5,
        top: y0 < vis.y0 - 0.5,
        bottom: y1 > vis.y1 + 0.5,
      },
      silhouetteClip: {
        left: sx0 < vis.x0 - 0.5,
        right: sx1 > vis.x1 + 0.5,
        top: sy0 < vis.y0 - 0.5,
        bottom: sy1 > vis.y1 + 0.5,
      },
      closedFit: closedInfo
        ? { px: closedInfo.px, state: closedInfo.state, breakpoint: api.breakpoint }
        : null,
    };
    applyProgress(saved);
    return out;
  };

  // ---------------------------------------------------------------- render loop
  function renderNow() {
    if (!renderer || !model || contextLost || disposed) return;
    try {
      applyProgress(progress);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (bufferW !== width || bufferH !== height) {
        renderer.setSize(width, height, false);
        bufferW = width;
        bufferH = height;
      }
      renderer.render(scene, camera);
    } catch (err) {
      // A broken GL context must never surface as an uncaught error: show the poster instead.
      api.error = 'render-failed';
      api.ready = false;
      contextLost = true;
      showCanvas(false);
      setPosterVisible(true);
      return;
    }
    if (!api.ready) {
      api.ready = true;
      api.error = null;
      showCanvas(true);
      // Fade the poster out only after a real frame exists.
      if (posterEl) setPosterVisible(false);
    }
  }

  function tick() {
    rafId = 0;
    if (!dirty) return;
    dirty = false;
    renderNow();
  }

  function requestRender() {
    dirty = true;
    if (rafId || !active || !inView || contextLost || disposed) return;
    rafId = requestAnimationFrame(tick);
  }

  // ---------------------------------------------------------------- observers
  let ro = null;
  let io = null;

  function onResize() {
    if (disposed) return;
    const box = canvas.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    measure();
    if (!explicitBreakpoint && mobileQuery) {
      const next = mobileQuery.matches ? 'mobile' : 'desktop';
      if (next !== api.breakpoint) {
        api.breakpoint = next;
        if (renderer) {
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, next === 'mobile' ? 1.5 : 2));
          if (keyLight) {
            const size = next === 'mobile' ? 1024 : 2048;
            keyLight.shadow.mapSize.set(size, size);
            if (keyLight.shadow.map) {
              keyLight.shadow.map.dispose();
              keyLight.shadow.map = null;
            }
          }
        }
      }
    }
    refreshFraming();
    requestRender();
  }

  function onContextLost(event) {
    event.preventDefault();
    contextLost = true;
    api.error = 'context-lost';
    // Any successful render after `webglcontextrestored` restores the canvas on its own.
    api.ready = false;
    dirty = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    showCanvas(false);
    setPosterVisible(true);
  }

  function onContextRestored() {
    contextLost = false;
    try {
      if (renderer) buildEnvironment();
    } catch (err) {
      api.error = 'env-restore-failed';
    }
    requestRender();
  }

  // ---------------------------------------------------------------- boot
  try {
    buildRenderer();
    buildScene();
  } catch (err) {
    api.error = api.error || 'renderer-failed';
    if (renderer) {
      try { renderer.dispose(); } catch (e) { /* ignore */ }
      renderer = null;
    }
    return api;
  }

  measure();
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  bufferW = width;
  bufferH = height;
  applyProgress(0);
  showCanvas(false);

  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);

  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(onResize);
    ro.observe(canvas);
  }
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) inView = entry.isIntersecting;
        if (inView) requestRender();
      },
      { rootMargin: '250px' },
    );
    io.observe(canvas);
  } else if (typeof window !== 'undefined') {
    window.addEventListener('resize', onResize);
  }

  const loaded = await loadModel();
  if (!loaded) {
    showCanvas(false);
    setPosterVisible(true);
    api.ready = false;
    return api;
  }

  // Bake the assembly's world bounds over the whole clip and solve the exploded framing for
  // this canvas / viewport. Cheap (≈660 transformed points per sampled frame) and done once.
  collectPartBoxes();
  sampleExplodedSlab();
  refreshFraming();

  // First frame at the caller's current progress (0 until told otherwise).
  renderNow();

  // ---------------------------------------------------------------- public methods
  api.setProgress = (value) => {
    if (disposed) return;
    const p = Number.isFinite(value) ? clamp01(value) : 0;
    if (p === progress) return;
    progress = p;
    requestRender();
  };

  api.resize = () => onResize();

  api.setActive = (value) => {
    active = !!value;
    if (active) requestRender();
  };

  api.dispose = () => {
    if (disposed) return;
    disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (ro) ro.disconnect();
    if (io) io.disconnect();
    if (typeof window !== 'undefined') window.removeEventListener('resize', onResize);
    canvas.removeEventListener('webglcontextlost', onContextLost, false);
    canvas.removeEventListener('webglcontextrestored', onContextRestored, false);
    if (mixer) {
      mixer.stopAllAction();
      if (model) mixer.uncacheRoot(model);
      mixer = null;
      action = null;
    }
    for (const g of geometries) g.dispose();
    geometries.clear();
    for (const m of materials) {
      // Textures are owned by the GLB; dispose them with the material.
      for (const key of Object.keys(m)) {
        const value = m[key];
        if (value && value.isTexture) value.dispose();
      }
      m.dispose();
    }
    materials.clear();
    scene.traverse((obj) => {
      if (!obj.isMesh) return;
      if (obj.geometry) obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) if (m && !materials.has(m)) m.dispose?.();
    });
    if (envRT) {
      envRT.dispose();
      envRT = null;
    }
    if (renderer) {
      renderer.dispose();
      renderer.forceContextLoss?.();
      renderer = null;
    }
    scene.environment = null;
    scene.clear();
    model = null;
    showCanvas(false);
    setPosterVisible(true);
    api.ready = false;
  };

  if (motionQuery && typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', (event) => {
      reducedMotion = reducedOverride !== null ? reducedOverride : event.matches;
      api.reducedMotion = reducedMotion;
      requestRender();
    });
  }

  return api;
}
