/**
 * InovaSole / SoleSens — asset equivalence proof.
 *
 * Compares assets/models/source/SoleSens_insole.glb (untouched reference) with
 * assets/models/insole-optimized.glb on everything the animation depends on:
 *
 *  A. clip inventory        84 clips, 86 channels, same names, same target nodes/paths
 *  B. keyframes             300 keys per sampler, identical times, identical values
 *                           (exact float32 equality - quantisation never touches animation)
 *  C. duration              first/last keyframe time, max clip duration
 *  D. start/end pose        local TRS and composed world matrices at frame 1 and 300
 *  E. intermediate pose     world matrices at every beat frame (50/95/100/172/215/250/290)
 *  F. geometry              triangle/vertex counts per primitive + world-space bounding box
 *                           of every mesh at frame 1 and 300 (quantised positions are
 *                           decoded through the node transform, exactly like the GPU does)
 *  G. materials             per-node material appearance (base colour / roughness / metalness),
 *                           the single documented transmission fix, and no transmission left
 *
 * Exit code 0 = all checks pass.
 *
 * Requirements (run from a folder that has the deps):
 *   npm i @gltf-transform/core@4 @gltf-transform/extensions@4 draco3d
 *   INOVASOLE_ROOT=/path/to/InovaSole-Web node verify-insole.mjs
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.INOVASOLE_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SRC = resolve(ROOT, 'assets/models/source/SoleSens_insole.glb');
const OPT = resolve(ROOT, 'assets/models/insole-optimized.glb');

const BEAT_FRAMES = [1, 50, 95, 100, 172, 215, 250, 290, 300];
const POS_TOL = 2e-5; // 0.02 mm
const POSE_TOL = 1e-6;

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
});

const results = [];
const check = (name, ok, detail) => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

// ------------------------------------------------------------------ helpers
const ELEM = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const NORM_DIV = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };

/** Raw accessor values, de-normalised when the accessor is quantised. */
function readAccessor(acc) {
  const raw = acc.getArray();
  const n = ELEM[acc.getType()];
  if (!raw) throw new Error('accessor without array: ' + acc.getName());
  if (!acc.getNormalized?.()) return { data: raw, n };
  const div = NORM_DIV[acc.getComponentType()];
  const out = new Float32Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw[i] / div;
  return { data: out, n };
}

const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

function mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[0 * 4 + r] * b[c * 4 + 0] + a[1 * 4 + r] * b[c * 4 + 1] + a[2 * 4 + r] * b[c * 4 + 2] + a[3 * 4 + r] * b[c * 4 + 3];
  return o;
}

function trsToMat(t, q, s) {
  const [x, y, z, w] = q;
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  const [sx, sy, sz] = s;
  return [
    (1 - (yy + zz)) * sx, (xy + wz) * sx, (xz - wy) * sx, 0,
    (xy - wz) * sy, (1 - (xx + zz)) * sy, (yz + wx) * sy, 0,
    (xz + wy) * sz, (yz - wx) * sz, (1 - (xx + yy)) * sz, 0,
    t[0], t[1], t[2], 1,
  ];
}

const xform = (m, p) => [
  m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
  m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
  m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
];

/** Build node index/parent maps, channel lookup and static TRS for a document. */
function analyse(doc) {
  const root = doc.getRoot();
  const nodes = root.listNodes();
  const parent = new Map();
  const nodeName = new Map();
  nodes.forEach((n) => {
    nodeName.set(n, n.getName());
    for (const c of n.listChildren()) parent.set(c, n);
  });
  // animated channels keyed by "nodeName/property"
  const clips = root.listAnimations().map((clip) => {
    const channels = clip.listChannels().map((ch) => {
      const s = ch.getSampler();
      const input = s.getInput();
      const output = s.getOutput();
      const times = input.getArray();
      const values = output.getArray();
      return {
        node: ch.getTargetNode()?.getName(),
        path: ch.getTargetPath(),
        interpolation: s.getInterpolation(),
        keyCount: input.getCount(),
        times: Float64Array.from(times),
        values: Float32Array.from(values),
        width: ELEM[output.getType()],
      };
    });
    const t0 = Math.min(...channels.map((c) => c.times[0]));
    const t1 = Math.max(...channels.map((c) => c.times[c.times.length - 1]));
    return { name: clip.getName(), channels, t0, t1 };
  });
  return { doc, root, nodes, parent, nodeName, clips, nodeByObj: new Map(nodes.map((n) => [n, n])) };
}

/** Local matrix of a node at frame f (1-based frame, keyframes are per-frame 1..300). */
function localMatrixAt(ctx, node, frame) {
  let t = node.getTranslation();
  let q = node.getRotation();
  let s = node.getScale();
  const name = node.getName();
  for (const clip of ctx.clips) {
    for (const ch of clip.channels) {
      if (ch.node !== name) continue;
      const idx = Math.min(ch.keyCount - 1, Math.max(0, frame - 1));
      const o = idx * ch.width;
      if (ch.path === 'translation') t = [ch.values[o], ch.values[o + 1], ch.values[o + 2]];
      else if (ch.path === 'rotation') q = [ch.values[o], ch.values[o + 1], ch.values[o + 2], ch.values[o + 3]];
      else if (ch.path === 'scale') s = [ch.values[o], ch.values[o + 1], ch.values[o + 2]];
    }
  }
  return trsToMat(t, q, s);
}

function worldMatrixAt(ctx, node, frame, cache = new Map()) {
  if (cache.has(node)) return cache.get(node);
  const local = localMatrixAt(ctx, node, frame);
  const p = ctx.parent.get(node);
  const m = p ? mul(worldMatrixAt(ctx, p, frame, cache), local) : local;
  cache.set(node, m);
  return m;
}

// ------------------------------------------------------------------ load both
const src = analyse(await io.read(SRC));
const opt = analyse(await io.read(OPT));
console.log(`reference: ${SRC}`);
console.log(`optimised: ${OPT}\n`);

// --------------------------------------------------- A. clip inventory
check(
  'A1 clip count',
  src.clips.length === opt.clips.length && src.clips.length === 84,
  `${src.clips.length} vs ${opt.clips.length}`,
);
check(
  'A2 channel count',
  src.clips.reduce((n, c) => n + c.channels.length, 0) === opt.clips.reduce((n, c) => n + c.channels.length, 0),
  `${src.clips.reduce((n, c) => n + c.channels.length, 0)} channels`,
);
const namesA = src.clips.map((c) => c.name).join('|');
const namesB = opt.clips.map((c) => c.name).join('|');
check('A3 clip names identical', namesA === namesB);
const targetsA = src.clips.flatMap((c) => c.channels.map((ch) => `${ch.node}:${ch.path}`)).join('|');
const targetsB = opt.clips.flatMap((c) => c.channels.map((ch) => `${ch.node}:${ch.path}`)).join('|');
check('A4 channel targets identical', targetsA === targetsB);
const interpA = new Set(src.clips.flatMap((c) => c.channels.map((ch) => ch.interpolation)));
const interpB = new Set(opt.clips.flatMap((c) => c.channels.map((ch) => ch.interpolation)));
check('A5 interpolation identical', [...interpA].join() === [...interpB].join(), [...interpA].join());

// --------------------------------------------------- B. keyframes
let keyMismatch = 0;
let valueMismatch = 0;
let maxValueDelta = 0;
let keyCountTotal = 0;
for (let i = 0; i < src.clips.length; i++) {
  const a = src.clips[i].channels;
  const b = opt.clips[i].channels;
  for (let j = 0; j < a.length; j++) {
    if (a[j].keyCount !== b[j].keyCount) keyMismatch++;
    keyCountTotal += a[j].keyCount;
    if (a[j].times.length !== b[j].times.length) { keyMismatch++; continue; }
    for (let k = 0; k < a[j].times.length; k++) {
      if (a[j].times[k] !== b[j].times[k]) keyMismatch++;
    }
    if (a[j].values.length !== b[j].values.length) { valueMismatch++; continue; }
    for (let k = 0; k < a[j].values.length; k++) {
      const d = Math.abs(a[j].values[k] - b[j].values[k]);
      if (d > 0) valueMismatch++;
      if (d > maxValueDelta) maxValueDelta = d;
    }
  }
}
check('B1 keyframe counts/times identical', keyMismatch === 0, `${keyCountTotal} keys compared`);
check('B2 keyframe values identical (float32 exact)', valueMismatch === 0, `max |delta| = ${maxValueDelta}`);

// --------------------------------------------------- C. duration
const durA = Math.max(...src.clips.map((c) => c.t1));
const durB = Math.max(...opt.clips.map((c) => c.t1));
const startA = Math.min(...src.clips.map((c) => c.t0));
const startB = Math.min(...opt.clips.map((c) => c.t0));
check(
  'C1 duration / first key',
  Math.abs(durA - durB) < 1e-9 && Math.abs(startA - startB) < 1e-9 && Math.abs(durA - 12.5) < 1e-6,
  `t0 ${startA} -> ${startB}, t1 ${durA} -> ${durB} (${keyCountTotal / 86} keys/channel)`,
);

// --------------------------------------------------- D/E. poses
function poseDelta(frame) {
  const cacheA = new Map();
  const cacheB = new Map();
  const mapA = new Map(src.nodes.map((n) => [n.getName(), n]));
  const mapB = new Map(opt.nodes.map((n) => [n.getName(), n]));
  let worst = 0;
  let worstNode = '';
  for (const [name, na] of mapA) {
    const nb = mapB.get(name);
    if (!nb) { worst = Infinity; worstNode = name + ' (missing)'; break; }
    const ma = worldMatrixAt(src, na, frame, cacheA);
    const mb = worldMatrixAt(opt, nb, frame, cacheB);
    for (let k = 0; k < 16; k++) {
      const d = Math.abs(ma[k] - mb[k]);
      if (d > worst) { worst = d; worstNode = name; }
    }
  }
  return { worst, worstNode };
}
let poseWorst = 0;
let poseWorstNode = '';
for (const f of [1, 300]) {
  const { worst, worstNode } = poseDelta(f);
  if (worst > poseWorst) { poseWorst = worst; poseWorstNode = worstNode; }
  check(`D${f === 1 ? '1 start' : '2 end'} pose (frame ${f})`, worst < POSE_TOL, `max |Δworld matrix| = ${worst.toExponential(2)} (${worstNode})`);
}
let beatWorst = 0;
for (const f of BEAT_FRAMES) beatWorst = Math.max(beatWorst, poseDelta(f).worst);
check('E1 intermediate beat poses', beatWorst < POSE_TOL, `frames ${BEAT_FRAMES.join(',')}, max |Δ| = ${beatWorst.toExponential(2)}`);

// --------------------------------------------------- F. geometry
/**
 * Stable label for a mesh node: gltf-transform splits "node with mesh + children" into
 * parent (animated, keeps the name) + child (holds the mesh + quantisation volume).
 * Key primitives by nearest named ancestor + primitive index.
 */
function labelOf(node, parents) {
  let n = node;
  while (n) {
    if (n.getName()) return n.getName();
    n = parents.get(n);
  }
  return node.getMesh()?.getName() || 'unnamed';
}

/** Per primitive: counts, zero-area triangles and world-space bounds at `frame`. */
function primStats(ctx, frame) {
  const cache = new Map();
  const out = new Map();
  for (const node of ctx.nodes) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const label = labelOf(node, ctx.parent);
    const wm = worldMatrixAt(ctx, node, frame, cache);
    mesh.listPrimitives().forEach((prim, pi) => {
      const pos = prim.getAttribute('POSITION');
      const { data } = readAccessor(pos);
      const idx = prim.getIndices()?.getArray();
      const back = (i) => [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
      let zeroArea = 0;
      let min = [Infinity, Infinity, Infinity];
      let max = [-Infinity, -Infinity, -Infinity];
      const nTris = idx ? idx.length / 3 : pos.getCount() / 3;
      for (let t = 0; t < nTris; t++) {
        const ia = idx ? idx[t * 3] : t * 3;
        const ib = idx ? idx[t * 3 + 1] : t * 3 + 1;
        const ic = idx ? idx[t * 3 + 2] : t * 3 + 2;
        if (ia === ib || ib === ic || ia === ic) { zeroArea++; continue; }
        const pa = back(ia), pb = back(ib), pc = back(ic);
        const ux = pb[0] - pa[0], uy = pb[1] - pa[1], uz = pb[2] - pa[2];
        const vx = pc[0] - pa[0], vy = pc[1] - pa[1], vz = pc[2] - pa[2];
        const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
        if (Math.hypot(cx, cy, cz) === 0) zeroArea++;
      }
      for (let i = 0; i < pos.getCount(); i++) {
        const p = xform(wm, [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]);
        for (let k = 0; k < 3; k++) {
          if (p[k] < min[k]) min[k] = p[k];
          if (p[k] > max[k]) max[k] = p[k];
        }
      }
      out.set(`${label}#${pi}`, { verts: pos.getCount(), tris: nTris, zeroArea, min, max });
    });
  }
  return out;
}

const statsA = primStats(src, 1);
const statsB = primStats(opt, 1);
check('F1 primitive count', statsA.size === statsB.size, `${statsA.size} vs ${statsB.size}`);

let triA = 0, triB = 0, vertA = 0, vertB = 0, zeroA = 0, unexplained = 0;
for (const [key, a] of statsA) {
  const b = statsB.get(key);
  if (!b) { unexplained += Infinity; continue; }
  triA += a.tris; triB += b.tris; vertA += a.verts; vertB += b.verts; zeroA += a.zeroArea;
  if (b.tris > a.tris) unexplained += b.tris - a.tris;                 // Draco must never add faces
  if (a.tris - b.tris > a.zeroArea) unexplained += (a.tris - b.tris) - a.zeroArea; // only zero-area faces may go
}
check(
  'F2 triangles preserved except zero-area faces',
  unexplained === 0,
  `${triA} -> ${triB} tris, ${zeroA} zero-area triangles in source (all from the embossed logo text mesh), ${triA - triB} dropped`,
);
check(
  'F3 vertex count (encoder may re-split seams, must not grow)',
  vertB <= vertA,
  `${vertA} -> ${vertB} vertices`,
);

let bboxWorst = 0;
let bboxWorstName = '';
for (const [key, a] of statsA) {
  const b = statsB.get(key);
  if (!b) { bboxWorst = Infinity; bboxWorstName = key; break; }
  for (let k = 0; k < 3; k++) {
    const d = Math.max(Math.abs(a.min[k] - b.min[k]), Math.abs(a.max[k] - b.max[k]));
    if (d > bboxWorst) { bboxWorst = d; bboxWorstName = key; }
  }
}
check('F4 world bounding boxes at frame 1', bboxWorst < POS_TOL, `max |Δ| = ${(bboxWorst * 1000).toFixed(4)} mm (${bboxWorstName})`);

const statsA300 = primStats(src, 300);
const statsB300 = primStats(opt, 300);
let bboxWorst300 = 0;
for (const [key, a] of statsA300) {
  const b = statsB300.get(key);
  if (!b) { bboxWorst300 = Infinity; break; }
  for (let k = 0; k < 3; k++) bboxWorst300 = Math.max(bboxWorst300, Math.abs(a.min[k] - b.min[k]), Math.abs(a.max[k] - b.max[k]));
}
check('F5 world bounding boxes at frame 300', bboxWorst300 < POS_TOL, `max |Δ| = ${(bboxWorst300 * 1000).toFixed(4)} mm`);

// --------------------------------------------------- G. materials
// dedup() merges materials with identical parameters, so compare *appearance per mesh node*
// rather than material names: for every animated node, the list of primitive appearances.
function appearanceIndex(ctx) {
  const cache = new Map();
  const out = new Map();
  for (const node of ctx.nodes) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const list = mesh.listPrimitives().map((prim) => {
      const m = prim.getMaterial();
      const c = m ? m.getBaseColorFactor() : [1, 1, 1, 1];
      return [
        +c[0].toFixed(4), +c[1].toFixed(4), +c[2].toFixed(4), +c[3].toFixed(4),
        +(m?.getRoughnessFactor() ?? 1).toFixed(4),
        +(m?.getMetallicFactor() ?? 1).toFixed(4),
        m?.getExtension('KHR_materials_specular')?.getSpecularFactor?.() ?? null,
        m?.getNormalTexture() ? 1 : 0,
      ].join(',');
    });
    const key = labelOf(node, ctx.parent) + '#' + (out.get(labelOf(node, ctx.parent))?.length ?? 0);
    out.set(key, list);
  }
  return out;
}
const appA = appearanceIndex(src);
const appB = appearanceIndex(opt);
let appDiffs = [];
for (const [key, listA] of appA) {
  const listB = appB.get(key);
  if (!listB) { appDiffs.push(key + ' missing'); continue; }
  for (let i = 0; i < listA.length; i++) if (listA[i] !== listB[i]) appDiffs.push(key + ' prim' + i + ': ' + listA[i] + ' -> ' + listB[i]);
  if (listA.length !== listB.length) appDiffs.push(key + ' prim count ' + listA.length + ' -> ' + listB.length);
}
const documented = appDiffs.filter((d) => d.startsWith('PCB#'));
const unexpected = appDiffs.filter((d) => !d.startsWith('PCB#'));
check(
  'G1 material appearance preserved (dedup merges identical materials)',
  unexpected.length === 0 && documented.length <= 1,
  unexpected.length
    ? `${unexpected.length} unexpected: ${unexpected.slice(0, 3).join(' | ')}`
    : `${appA.size} mesh nodes compared; only the documented PCB change: ${documented.join(' ') || 'none'}`,
);
const anyTransmission = opt.root.listMaterials().some((m) => !!m.getExtension('KHR_materials_transmission'));
const usedExt = [...new Set(opt.root.listExtensionsUsed().map((e) => e.extensionName))];
check('G2 no KHR_materials_transmission in output', !anyTransmission && !usedExt.includes('KHR_materials_transmission'), usedExt.join(', '));
const normalMaps = opt.root.listTextures().filter((t) => t.getURI() || t.getMimeType());
check('G3 textures re-encoded', opt.root.listTextures().every((t) => t.getMimeType() === 'image/webp'), `${opt.root.listTextures().length} textures`);

// --------------------------------------------------- summary
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) {
  console.log('FAILED:', failed.map((f) => f.name).join('; '));
  process.exit(1);
}
console.log('RESULT: the optimised asset is animation-equivalent to the reference.');
