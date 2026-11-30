/**
 * InovaSole / SoleSens — camera calibration + framing proof.
 *
 * Loads assets/models/insole-optimized.glb, poses it at the animation beat frames, projects
 * every vertex through exactly the camera model implemented in js/insole-3d.js and
 *
 *   1. solves the camera distance and framing offset that reproduce the Figma product image
 *      (silhouette 57.2 % of the box width, centred at 51.3 % / 60.1 % of the box) for the
 *      desktop (999x785) and mobile (470x360) boxes,
 *   2. prints the baked extent table (half-width / half-height / centre-up per beat frame)
 *      that the module uses to keep the exploded state inside the box,
 *   3. proves that no beat frame clips the box, and prints the dolly range.
 *
 * Figma measurements (source of truth):
 *   desktop rect 24:7472  x=691.146 y=-68 w=999 h=785 in a 1440x900 hero
 *   mobile frame 12:6759  x=-56      y=326 w=470 h=360 in a 390x844 hero
 *   Both use the same image (hash 434c58b3…, "preview_closed-removebg-preview").
 *   Insole silhouette inside those boxes, measured from the Figma exports:
 *     desktop: x 227..798, y 322..622  (of 999x785)  -> 57.2 % wide, 38.2 % tall, centre 51.3 % / 60.1 %
 *     mobile : x 110..372, y 148..285  (of 470x360)  -> 55.8 % wide, 38.1 % tall, centre 51.3 % / 60.1 %
 *
 * Requirements:
 *   npm i @gltf-transform/core@4 @gltf-transform/extensions@4 draco3d
 *   INOVASOLE_ROOT=/path/to/InovaSole-Web node frame-analysis.mjs
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';
import { resolve, dirname } from 'node:path';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.INOVASOLE_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OPT = resolve(ROOT, 'assets/models/insole-optimized.glb');

// ---------------------------------------------------------------- camera spec
const CAM = {
  azimuth: 0.902,     // rad — from the studio camera in the .blend
  elevation: 0.557,   // rad (31.9°) — from the studio camera
  fovDeg: 26,         // vertical fov; 26° ≈ 49 mm, close to the ortho reference, mild perspective
};
const FIGMA = {
  silhouetteWidth: 0.572,   // fraction of the box width the closed insole occupies
  silhouetteHeight: 0.382,  // fraction of the box height (only used as a sanity check)
  centreX: 0.513,           // fraction of the box width
  centreY: 0.601,           // fraction of the box height (from the top)
};
const BOXES = {
  desktop: { w: 999, h: 785 },
  mobile: { w: 470, h: 360 },
};
const FIT = { x: 0.94, y: 0.94 };   // what the exploded state may occupy of the half-extent
const BEATS = [
  [1, 'closed'],
  [50, 'top layer lifted'],
  [95, 'PCB out'],
  [100, 'PCB turned'],
  [172, 'components spilled'],
  [215, 'components settle'],
  [250, 'PCB returning'],
  [290, 'closing'],
  [300, 'closed again'],
];

// ---------------------------------------------------------------- glb loading
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
});
const doc = await io.read(OPT);
const root = doc.getRoot();
const nodes = root.listNodes();
const parent = new Map();
for (const n of nodes) for (const c of n.listChildren()) parent.set(c, n);

const ELEM = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const NORM_DIV = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };
const readAccessor = (acc) => {
  const raw = acc.getArray();
  if (!acc.getNormalized?.()) return raw;
  const div = NORM_DIV[acc.getComponentType()];
  const out = new Float32Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw[i] / div;
  return out;
};
const mul = (a, b) => {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
const trsToMat = (t, q, s) => {
  const [x, y, z, w] = q;
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  return [
    (1 - (yy + zz)) * s[0], (xy + wz) * s[0], (xz - wy) * s[0], 0,
    (xy - wz) * s[1], (1 - (xx + zz)) * s[1], (yz + wx) * s[1], 0,
    (xz + wy) * s[2], (yz - wx) * s[2], (1 - (xx + yy)) * s[2], 0,
    t[0], t[1], t[2], 1,
  ];
};
const xform = (m, p) => [
  m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
  m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
  m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
];

const tracks = [];
for (const clip of root.listAnimations()) {
  for (const ch of clip.listChannels()) {
    const s = ch.getSampler();
    tracks.push({
      node: ch.getTargetNode()?.getName(),
      path: ch.getTargetPath(),
      width: ELEM[s.getOutput().getType()],
      values: s.getOutput().getArray(),
    });
  }
}
function localMatrixAt(node, frame) {
  let t = node.getTranslation(), q = node.getRotation(), s = node.getScale();
  for (const tr of tracks) {
    if (tr.node !== node.getName()) continue;
    const o = (frame - 1) * tr.width;
    if (tr.path === 'translation') t = [tr.values[o], tr.values[o + 1], tr.values[o + 2]];
    else if (tr.path === 'rotation') q = [tr.values[o], tr.values[o + 1], tr.values[o + 2], tr.values[o + 3]];
    else if (tr.path === 'scale') s = [tr.values[o], tr.values[o + 1], tr.values[o + 2]];
  }
  return trsToMat(t, q, s);
}
function worldMatrixAt(node, frame, cache = new Map()) {
  if (cache.has(node)) return cache.get(node);
  const local = localMatrixAt(node, frame);
  const p = parent.get(node);
  const m = p ? mul(worldMatrixAt(p, frame, cache), local) : local;
  cache.set(node, m);
  return m;
}
function worldPoints(frame, stride = 1) {
  const cache = new Map();
  const pts = [];
  for (const node of nodes) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const wm = worldMatrixAt(node, frame, cache);
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      const data = readAccessor(pos);
      for (let i = 0; i < pos.getCount(); i += stride) pts.push(xform(wm, [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]));
    }
  }
  return pts;
}

// ---------------------------------------------------------------- camera model
const tanH = Math.tan((CAM.fovDeg * Math.PI) / 360);
const dir = [Math.cos(CAM.azimuth) * Math.cos(CAM.elevation), Math.sin(CAM.elevation), Math.sin(CAM.azimuth) * Math.cos(CAM.elevation)];
const fwd = [-dir[0], -dir[1], -dir[2]];
let right = [fwd[1] * 0 - fwd[2] * 1, fwd[2] * 0 - fwd[0] * 0, fwd[0] * 1 - fwd[1] * 0];
const rlen = Math.hypot(...right);
right = right.map((v) => v / rlen);
const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];

/** Camera-space extents of a point cloud, relative to the world point `centre`. */
function cameraExtents(pts, centre) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of pts) {
    const v = [p[0] - centre[0], p[1] - centre[1], p[2] - centre[2]];
    const x = v[0] * right[0] + v[1] * right[1] + v[2] * right[2];
    const y = v[0] * up[0] + v[1] * up[1] + v[2] * up[2];
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return { x0, x1, y0, y1, hw: (x1 - x0) / 2, hh: (y1 - y0) / 2, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

/** Exact perspective projection of a point cloud; returns NDC bounds. */
function ndcBounds(pts, aspect, distance, target) {
  const cam = [target[0] + dir[0] * distance, target[1] + dir[1] * distance, target[2] + dir[2] * distance];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, behind = 0;
  for (const p of pts) {
    const v = [p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]];
    const z = v[0] * fwd[0] + v[1] * fwd[1] + v[2] * fwd[2];
    if (z <= 0.01) { behind++; continue; }
    const x = (v[0] * right[0] + v[1] * right[1] + v[2] * right[2]) / (z * tanH * aspect);
    const y = (v[0] * up[0] + v[1] * up[1] + v[2] * up[2]) / (z * tanH);
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  return { minX, maxX, minY, maxY, behind, w: maxX - minX, h: maxY - minY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
}

// ---------------------------------------------------------------- solve framing
const closedPts = worldPoints(1, 1);
const closedExt = cameraExtents(closedPts, [0, 0, 0]);
console.log(
  'closed silhouette (camera space, m): hw', closedExt.hw.toFixed(4), 'hh', closedExt.hh.toFixed(4),
  'cx', closedExt.cx.toFixed(4), 'cy', closedExt.cy.toFixed(4),
);

const wanted = {
  cx: (FIGMA.centreX - 0.5) * 2,   // NDC x of the silhouette centre
  cy: (0.5 - FIGMA.centreY) * 2,   // NDC y (NDC is +up)
  hw: FIGMA.silhouetteWidth,       // NDC half-width  (= fraction of the box width)
  hh: FIGMA.silhouetteHeight,      // NDC half-height (= fraction of the box height)
};

const solution = {};
for (const [name, box] of Object.entries(BOXES)) {
  const aspect = box.w / box.h;
  // Start from the width constraint, then iterate on the *measured* projection so the
  // perspective magnification is included exactly.
  let distance = closedExt.hw / (wanted.hw * tanH * aspect);
  let offx = 0;
  let offy = 0;
  const targetOf = () => {
    const u = closedExt.cx + offx;
    const v = closedExt.cy + offy;
    return [right[0] * u + up[0] * v, right[1] * u + up[1] * v, right[2] * u + up[2] * v];
  };
  let b = null;
  for (let i = 0; i < 8; i++) {
    b = ndcBounds(closedPts, aspect, distance, targetOf());
    distance *= (b.w / 2) / wanted.hw;
    offx += (b.cx - wanted.cx) * distance * tanH * aspect;
    offy += (b.cy - wanted.cy) * distance * tanH;
  }
  b = ndcBounds(closedPts, aspect, distance, targetOf());
  solution[name] = { aspect, distance, offx, offy };
  const t = targetOf();
  console.log(
    `\n--- ${name} box ${box.w}x${box.h} (aspect ${aspect.toFixed(4)})\n` +
    `  closed distance ${distance.toFixed(4)} m, look-at [${t.map((v) => v.toFixed(4)).join(', ')}], framing offset dx ${offx.toFixed(4)} / dy ${offy.toFixed(4)} m\n` +
    `  closed NDC x[${b.minX.toFixed(3)}, ${b.maxX.toFixed(3)}] y[${b.minY.toFixed(3)}, ${b.maxY.toFixed(3)}]` +
    `  -> width ${((b.w / 2) * 100).toFixed(1)} % of the box (Figma ${(wanted.hw * 100).toFixed(1)} %),` +
    ` height ${((b.h / 2) * 100).toFixed(1)} % (Figma crop ${(wanted.hh * 100).toFixed(1)} %),` +
    ` centre ${((b.cx / 2 + 0.5) * 100).toFixed(1)} % / ${((0.5 - b.cy / 2) * 100).toFixed(1)} %` +
    ` (Figma ${(FIGMA.centreX * 100).toFixed(1)} % / ${(FIGMA.centreY * 100).toFixed(1)} %)`,
  );
}

// ---------------------------------------------------------------- baked camera table
// The module interpolates this table linearly; nothing is computed at runtime that could
// drift. For every sample frame we store:
//   [frame, u, v, distDesktop, distMobile]
//   u/v  = look-at offset in the camera plane, along `right` and `up` (metres)
//   dist = camera distance that keeps the silhouette inside FIT (>= the closed framing)
const SAMPLES = [];
for (let f = 1; f <= 300; f += 5) SAMPLES.push(f);
if (SAMPLES[SAMPLES.length - 1] !== 300) SAMPLES.push(300);

function targetFor(ext, name) {
  const u = ext.cx + solution[name].offx;
  const v = ext.cy + solution[name].offy;
  return [
    right[0] * u + up[0] * v,
    right[1] * u + up[1] * v,
    right[2] * u + up[2] * v,
  ];
}

/** Exact distance at which the worst vertex hits `FIT`. */
function requiredDistance(pts, aspect, target) {
  let lo = 0.2, hi = 4.0;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const b = ndcBounds(pts, aspect, mid, target);
    const m = Math.max(Math.abs(b.minX), Math.abs(b.maxX), Math.abs(b.minY), Math.abs(b.maxY));
    if (m > FIT.x) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

const pointsByFrame = new Map();
const extentsByFrame = new Map();
for (const f of SAMPLES) {
  const pts = worldPoints(f, 3);
  pointsByFrame.set(f, pts);
  extentsByFrame.set(f, cameraExtents(pts, [0, 0, 0]));
}

const rows = [];
for (const f of SAMPLES) {
  const ext = extentsByFrame.get(f);
  const pts = pointsByFrame.get(f);
  const u = +(ext.cx + solution.desktop.offx).toFixed(4);
  const v = +(ext.cy + solution.desktop.offy).toFixed(4);
  const tD = targetFor(ext, 'desktop');
  const tM = targetFor(ext, 'mobile');
  const dD = Math.max(solution.desktop.distance, requiredDistance(pts, solution.desktop.aspect, tD));
  const dM = Math.max(solution.mobile.distance, requiredDistance(pts, solution.mobile.aspect, tM));
  rows.push([f, u, v, +dD.toFixed(4), +dM.toFixed(4)]);
}

// ---------------------------------------------------------------- verification
const lerpRow = (frame) => {
  let a = rows[0], b = rows[rows.length - 1];
  for (let i = 0; i < rows.length - 1; i++) {
    if (frame >= rows[i][0] && frame <= rows[i + 1][0]) { a = rows[i]; b = rows[i + 1]; break; }
  }
  const t = b[0] === a[0] ? 0 : (frame - a[0]) / (b[0] - a[0]);
  return [
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
    a[3] + (b[3] - a[3]) * t,
    a[4] + (b[4] - a[4]) * t,
  ];
};

let fail = 0;
let worstAll = 0;
let worstFrame = 0;
let worstLayout = '';
for (const name of Object.keys(BOXES)) {
  const s = solution[name];
  const col = name === 'desktop' ? 2 : 3;
  let dMin = Infinity, dMax = 0, worst = 0, worstF = 0;
  for (let f = 1; f <= 300; f++) {
    const row = lerpRow(f);
    const u = row[0], v = row[1], d = row[col];
    dMin = Math.min(dMin, d); dMax = Math.max(dMax, d);
    const target = [
      right[0] * u + up[0] * v,
      right[1] * u + up[1] * v,
      right[2] * u + up[2] * v,
    ];
    const b = ndcBounds(worldPoints(f, 3), s.aspect, d, target);
    const m = Math.max(Math.abs(b.minX), Math.abs(b.maxX), Math.abs(b.minY), Math.abs(b.maxY));
    if (m > worst) { worst = m; worstF = f; }
    if (m > worstAll) { worstAll = m; worstFrame = f; worstLayout = name; }
    if (m > 1.0) { fail++; if (fail < 4) console.log(`  [${name}] frame ${f} overflow`, b.minX.toFixed(3), b.maxX.toFixed(3), b.minY.toFixed(3), b.maxY.toFixed(3)); }
    if (f === 1) console.log(`  [${name}] closed NDC x[${b.minX.toFixed(3)},${b.maxX.toFixed(3)}] y[${b.minY.toFixed(3)},${b.maxY.toFixed(3)}] -> width ${((b.w / 2) * 100).toFixed(1)} %, centre ${(b.cx * 50 + 50).toFixed(1)} % / ${(50 - b.cy * 50).toFixed(1)} %`);
  }
  console.log(`  [${name}] distance ${dMin.toFixed(4)} .. ${dMax.toFixed(4)} m (${((dMax / dMin - 1) * 100).toFixed(1)} % dolly), worst |NDC| ${worst.toFixed(3)} @ frame ${worstF}`);
}
console.log(fail === 0 ? 'RESULT: no frame of the 300-frame sequence leaves the box in either layout.' : `RESULT: ${fail} clipping frames (worst ${worstAll.toFixed(3)} @ ${worstFrame} ${worstLayout})`);

console.log('\n// ---- paste into js/insole-3d.js (generated) ----');
console.log('const CAM_TABLE = [');
for (const r of rows) console.log('  [' + r.join(', ') + '],');
console.log('];');
console.log(`// azimuth ${CAM.azimuth} rad, elevation ${CAM.elevation} rad, fov ${CAM.fovDeg} deg`);
console.log(`// desktop closed distance ${solution.desktop.distance.toFixed(4)} m, mobile closed distance ${solution.mobile.distance.toFixed(4)} m`);
console.log(`// framing offsets: dx ${solution.desktop.offx.toFixed(4)} / ${solution.mobile.offx.toFixed(4)} m, dy ${solution.desktop.offy.toFixed(4)} / ${solution.mobile.offy.toFixed(4)} m`);

// ---- poster camera for render-poster.py (same numbers, Blender-ready) ----
const d = solution.desktop;
const u = closedExt.cx + d.offx;
const v = closedExt.cy + d.offy;
const target = [right[0] * u + up[0] * v, right[1] * u + up[1] * v, right[2] * u + up[2] * v];
const camPos = [target[0] + dir[0] * d.distance, target[1] + dir[1] * d.distance, target[2] + dir[2] * d.distance];
const poster = {
  _comment: 'Generated by assets/models/tools/frame-analysis.mjs — p=0 (closed) framing in glTF/model space. Used by render-poster.py and js/insole-3d.js.',
  fovDeg: CAM.fovDeg,
  aspect: d.aspect,
  distance: +d.distance.toFixed(4),
  target: target.map((n) => +n.toFixed(4)),
  camera: camPos.map((n) => +n.toFixed(4)),
  forward: fwd.map((n) => +n.toFixed(4)),
  up: up.map((n) => +n.toFixed(4)),
  right: right.map((n) => +n.toFixed(4)),
};
writeFileSync(resolve(ROOT, 'assets/models/tools/poster-camera.json'), JSON.stringify(poster, null, 2) + '\n');
console.log('\nposter camera written to assets/models/tools/poster-camera.json');
console.log(JSON.stringify(poster, null, 1));
