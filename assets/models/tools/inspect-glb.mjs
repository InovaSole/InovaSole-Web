// Read-only GLB inspector (no external deps). Usage: node inspect-glb.mjs <file.glb>
import { readFileSync } from 'node:fs';

function parseGLB(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const magic = dv.getUint32(0, true);
  if (magic !== 0x46546c67) throw new Error('not a glb');
  const version = dv.getUint32(4, true);
  const total = dv.getUint32(8, true);
  let off = 12;
  let json = null;
  let bin = null;
  while (off < total) {
    const len = dv.getUint32(off, true);
    const type = dv.getUint32(off + 4, true);
    const start = off + 8;
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(buf.subarray(start, start + len)));
    else if (type === 0x004e4942) bin = buf.subarray(start, start + len);
    off = start + len + ((4 - (len % 4)) % 4);
  }
  return { version, json, bin, size: buf.byteLength };
}

const file = process.argv[2];
const buf = readFileSync(file);
const { version, json, size } = parseGLB(buf);

const out = {
  file,
  bytes: size,
  version,
  generator: json.asset?.generator,
  extensionsUsed: json.extensionsUsed || [],
  extensionsRequired: json.extensionsRequired || [],
  counts: {
    scenes: json.scenes?.length || 0,
    nodes: json.nodes?.length || 0,
    meshes: json.meshes?.length || 0,
    materials: json.materials?.length || 0,
    textures: json.textures?.length || 0,
    images: json.images?.length || 0,
    animations: json.animations?.length || 0,
    accessors: json.accessors?.length || 0,
    bufferViews: json.bufferViews?.length || 0,
  },
};

// meshes + primitives + vertex counts
out.meshes = (json.meshes || []).map((m, i) => ({
  i,
  name: m.name,
  prims: m.primitives.map((p) => {
    const pos = p.attributes.POSITION;
    const acc = json.accessors[pos];
    const idx = p.indices != null ? json.accessors[p.indices] : null;
    return {
      mode: p.mode ?? 4,
      verts: acc.count,
      tris: idx ? idx.count / 3 : acc.count / 3,
      material: p.material != null ? (json.materials[p.material]?.name ?? p.material) : null,
      attributes: Object.keys(p.attributes),
    };
  }),
}));

// images
out.images = (json.images || []).map((im, i) => {
  const bv = im.bufferView != null ? json.bufferViews[im.bufferView] : null;
  return { i, name: im.name, mime: im.mimeType, uri: im.uri, bytes: bv?.byteLength ?? null };
});

// materials with notable extensions
out.materials = (json.materials || []).map((m, i) => ({
  i,
  name: m.name,
  alphaMode: m.alphaMode,
  doubleSided: m.doubleSided,
  ext: Object.keys(m.extensions || {}),
  textures: Object.entries(m.pbrMetallicRoughness || {})
    .filter(([k]) => k.toLowerCase().includes('texture'))
    .map(([k, v]) => `${k}->${v.index}`),
  emissive: m.emissiveFactor,
}));

// animations
const anims = (json.animations || []).map((a, i) => {
  let min = Infinity;
  let max = -Infinity;
  const targets = new Set();
  const paths = {};
  for (const ch of a.channels) {
    const s = a.samplers[ch.sampler];
    const inp = json.accessors[s.input];
    if (inp.min) min = Math.min(min, inp.min[0]);
    if (inp.max) max = Math.max(max, inp.max[0]);
    targets.add(ch.target.node);
    paths[ch.target.path] = (paths[ch.target.path] || 0) + 1;
  }
  return { i, name: a.name, channels: a.channels.length, nodes: targets.size, start: min, end: max, dur: max - min, paths };
});
out.animations = anims;
out.animationSummary = {
  count: anims.length,
  minStart: Math.min(...anims.map((a) => a.start)),
  maxEnd: Math.max(...anims.map((a) => a.end)),
  channelTotal: anims.reduce((s, a) => s + a.channels, 0),
};

// node tree (names + transforms at rest)
out.nodes = (json.nodes || []).map((n, i) => ({
  i,
  name: n.name,
  mesh: n.mesh,
  children: n.children,
  t: n.translation,
  r: n.rotation,
  s: n.scale,
}));

console.log(JSON.stringify(out, null, 1));
