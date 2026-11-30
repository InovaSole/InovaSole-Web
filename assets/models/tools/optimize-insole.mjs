/**
 * InovaSole / SoleSens — web-asset optimiser.
 *
 * Input : assets/models/source/SoleSens_insole.glb   (byte-identical copy of the Blender export)
 * Output: assets/models/insole-optimized.glb
 *
 * What it changes, and why:
 *
 *  1. textures      – the two normal-map PNGs (foam_normal 546 kB, leather_normal 415 kB) are
 *                     re-encoded as 512 px WebP (EXT_texture_webp). They only need to survive
 *                     at ~1000 px on screen, and the insole covers about half of that.
 *  2. transmission  – KHR_materials_transmission on mat_26 (flex PCB, factor 0.12) is removed.
 *                     In three.js a single transmission material forces a full-screen
 *                     transmission render target every frame. The original tint is kept and
 *                     roughness is lifted slightly so the flex reads as a matte laminate.
 *  3. dedup/prune   – removes duplicated accessors and materials, and unused buffer views.
 *  4. Draco         – KHR_draco_mesh_compression on the 181 mesh primitives only.
 *
 * What it deliberately does NOT touch:
 *  - animation data. All 84 clips, 86 channels, 300 keyframes each, LINEAR interpolation,
 *    times and values stay float32 and bit-identical to the reference (Draco does not encode
 *    animation at all — this is the reason Draco was chosen over meshopt, whose embedding
 *    quantises rotation keyframes to int16).
 *  - geometry is not decimated, no primitive/mesh/material is dropped, the embossed SoleSens
 *    logo mesh stays (it is the brand element in the hero).
 *
 * Position quantisation is 16 bit per mesh volume (~5 µm at insole scale), normals 12 bit,
 * UVs 16 bit — below the precision anyone can see at the sizes this is rendered at.
 *
 * Requirements (the repo does not vendor node_modules):
 *   npm i @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 \
 *         draco3d sharp
 *   INOVASOLE_ROOT=/path/to/InovaSole-Web node optimize-insole.mjs
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, draco, textureCompress } from '@gltf-transform/functions';
import draco3d from 'draco3d';
import sharp from 'sharp';
import { statSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.INOVASOLE_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SRC = resolve(ROOT, 'assets/models/source/SoleSens_insole.glb');
const OUT = resolve(ROOT, 'assets/models/insole-optimized.glb');

const TARGET = 1_500_000; // target; hard ceiling is 2 MB
const DRACO_OPTIONS = {
  method: 'edgebreaker',
  encodeSpeed: 5,
  decodeSpeed: 5,
  quantizationVolume: 'mesh',
  quantizePosition: 16,
  quantizeNormal: 12,
  quantizeTexcoord: 16,
};

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
});

const doc = await io.read(SRC);
const root = doc.getRoot();
const srcBytes = statSync(SRC).size;
const srcAnim = root.listAnimations().length;
console.log('source:', SRC);
console.log('source bytes:', srcBytes.toLocaleString(), '| clips:', srcAnim);

// ---------------------------------------------------------------- 1. textures
await doc.transform(
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 88, effort: 6 }),
);

// ------------------------------------------------- 2. material: kill transmission
for (const material of root.listMaterials()) {
  const ext = material.getExtension('KHR_materials_transmission');
  if (!ext) continue;
  console.log(`  transmission -> opaque: ${material.getName()} (factor ${ext.getTransmissionFactor?.()})`);
  material.setRoughnessFactor(Math.min(1, Math.max(0.5, material.getRoughnessFactor() ?? 0.5)));
  material.setMetallicFactor(0);
  material.setExtension('KHR_materials_transmission', null);
}
doc.disposeExtension('KHR_materials_transmission');

// ------------------------------------------------------------- 3. cleanup stage
await doc.transform(dedup(), prune({ keepLeaves: true, keepAttributes: true, keepIndices: true }));

// ------------------------------------------------------------------ 4. Draco
await doc.transform(draco(DRACO_OPTIONS));

await io.write(OUT, doc);
const bytes = statSync(OUT).size;

const check = await io.read(OUT);
const root2 = check.getRoot();
const summary = {
  sourceBytes: srcBytes,
  outputBytes: bytes,
  ratio: +(bytes / srcBytes).toFixed(3),
  targetBytes: TARGET,
  underTarget: bytes <= TARGET,
  clips: root2.listAnimations().length,
  materials: root2.listMaterials().length,
  meshes: root2.listMeshes().length,
  primitives: root2.listMeshes().reduce((n, m) => n + m.listPrimitives().length, 0),
  textures: root2.listTextures().map((t) => t.getMimeType()),
  extensionsUsed: [...new Set(root2.listExtensionsUsed().map((e) => e.extensionName))],
  extensionsRequired: [...new Set(root2.listExtensionsRequired().map((e) => e.extensionName))],
  usesTransmission: root2.listMaterials().some((m) => !!m.getExtension('KHR_materials_transmission')),
};
console.log(JSON.stringify(summary, null, 1));
console.log('wrote', OUT);
