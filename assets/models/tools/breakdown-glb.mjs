// Read-only breakdown of GLB byte usage by category (no external deps).
import { readFileSync } from 'node:fs';
function parseGLB(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const total = dv.getUint32(8, true);
  let off = 12, json = null, bin = null;
  while (off < total) {
    const len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true), start = off + 8;
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(buf.subarray(start, start + len)));
    else if (type === 0x004e4942) bin = buf.subarray(start, start + len);
    off = start + len + ((4 - (len % 4)) % 4);
  }
  return { json, bin };
}
const { json, bin } = parseGLB(readFileSync(process.argv[2]));
const accUse = new Map(); // accessor -> {kind, target}
const mark = (ai, kind) => { if (ai == null) return; const a = accUse.get(ai) || {}; a.kind = kind; accUse.set(ai, a); };
for (const m of json.meshes) for (const p of m.primitives) {
  for (const [k, v] of Object.entries(p.attributes)) mark(v, k);
  mark(p.indices, 'INDICES');
  if (p.targets) for (const t of p.targets) for (const v of Object.values(t)) mark(v, 'MORPH');
}
for (const a of json.animations || []) for (const ch of a.channels) {
  const s = a.samplers[ch.sampler];
  mark(s.input, 'ANIM_TIME'); mark(s.output, 'ANIM_' + ch.target.path.toUpperCase());
}
const byKind = {};
for (const [ai, u] of accUse) {
  const acc = json.accessors[ai];
  const bv = json.bufferViews[acc.bufferView];
  const size = bv.byteLength;
  byKind[u.kind] = (byKind[u.kind] || 0) + size;
}
const usedBV = new Set();
for (const [ai] of accUse) usedBV.add(json.accessors[ai].bufferView);
let imgBytes = 0;
for (const im of json.images || []) if (im.bufferView != null) { imgBytes += json.bufferViews[im.bufferView].byteLength; usedBV.add(im.bufferView); }
let other = 0;
json.bufferViews.forEach((bv, i) => { if (!usedBV.has(i)) other += bv.byteLength; });
console.log(JSON.stringify({ binBytes: bin.length, byKind, imgBytes, unaccountedBufferViews: other, jsonBytes: JSON.stringify(json).length }, null, 1));
// animation sampler stats
const anims = json.animations || [];
const sample = anims[3];
console.log('sample anim', sample.name, JSON.stringify(sample.samplers.map(s => ({
  interp: s.interpolation, inType: json.accessors[s.input].type, inCount: json.accessors[s.input].count,
  outType: json.accessors[s.output].type, outCount: json.accessors[s.output].count,
  inCType: json.accessors[s.input].componentType, outCType: json.accessors[s.output].componentType,
}))));
const keyCounts = new Set();
for (const a of anims) for (const s of a.samplers) keyCounts.add(json.accessors[s.input].count);
console.log('keyCounts', [...keyCounts]);
const interps = new Set(); for (const a of anims) for (const s of a.samplers) interps.add(s.interpolation || 'LINEAR');
console.log('interps', [...interps]);
// root node / scene
console.log('scene nodes', JSON.stringify(json.scenes));
console.log('root nodes', json.nodes.map((n,i)=>[i,n.name,n.mesh,n.children]).slice(0,6));
