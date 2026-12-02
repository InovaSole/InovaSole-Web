/**
 * SoleSens — capture the CLOSED camera from the running module.
 *
 * The closed framing is solved at runtime by js/insole-3d.js from the real media box (it is no
 * longer a hardcoded Figma constant), so the poster must be rendered with exactly the numbers
 * the module computes. This tool boots the module in headless Chromium at the two reference
 * viewports, reads `api.measure(0)`, converts {u, v, d} into a Blender-ready camera and writes
 * assets/models/tools/poster-camera.json.
 *
 * Usage (needs playwright-core + a Chromium build):
 *   node assets/models/tools/capture-closed-camera.mjs
 *
 * Then:
 *   Blender -b copy.blend --python assets/models/tools/render-poster.py -- <outdir> desktop
 *   Blender -b copy.blend --python assets/models/tools/render-poster.py -- <outdir> mobile
 *   node assets/models/tools/make-poster.mjs <outdir>/insole-poster-raw-desktop.png desktop
 *   node assets/models/tools/make-poster.mjs <outdir>/insole-poster-raw-mobile.png mobile
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = process.env.INOVASOLE_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OUT = resolve(ROOT, 'assets/models/tools/poster-camera.json');
const CHROME =
  process.env.CHROME_PATH ||
  (process.env.HOME +
    '/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');

// Must match js/insole-3d.js
const CAM_AZIMUTH = 0.902;
const CAM_ELEVATION = 0.557;
const CAM_FOV = 26;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.json': 'application/json',
};

const PAGE = `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;background:#000;overflow:hidden}
#media{position:absolute;left:0;top:50%;width:100%;aspect-ratio:1440/900;transform:translateY(-50%);overflow:hidden}
#gl{position:absolute;inset:0;width:100%;height:100%;display:block}
@media (max-width:767px){#media{left:-56px;top:36.2222%;width:470px;height:360px;aspect-ratio:auto;transform:none}}
</style></head><body><div id="media"><canvas id="gl"></canvas></div>
<script type="importmap">{ "imports": {
  "three": "https://unpkg.com/three@0.169.0/build/three.module.js",
  "three/addons/": "https://unpkg.com/three@0.169.0/examples/jsm/"
} }</script>
<script type="module">
import { initInsole3D } from '/js/insole-3d.js';
const mobile = window.matchMedia('(max-width: 767px)').matches;
const api = await initInsole3D({ canvas: document.getElementById('gl'), breakpoint: mobile ? 'mobile' : 'desktop' });
const m = api.measure(0);
window.__cam = { u: m.u, v: m.v, d: m.distance, silhouettePct: m.silhouettePct };
window.__ready = true;
</script></body></html>`;

const server = createServer(async (req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/__capture.html') {
    res.writeHead(200, { 'content-type': MIME['.html'] });
    res.end(PAGE);
    return;
  }
  const path = normalize(join(ROOT, url));
  if (!path.startsWith(ROOT)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const basis = (() => {
  const ce = Math.cos(CAM_ELEVATION);
  const dir = [Math.cos(CAM_AZIMUTH) * ce, Math.sin(CAM_ELEVATION), Math.sin(CAM_AZIMUTH) * ce];
  const fwd = [-dir[0], -dir[1], -dir[2]];
  let right = [fwd[1] * 0 - fwd[2] * 1, fwd[2] * 0 - fwd[0] * 0, fwd[0] * 1 - fwd[1] * 0];
  const rl = Math.hypot(...right);
  right = right.map((n) => n / rl);
  const up = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ];
  return { dir, fwd, right, up };
})();

function toCamera(state, aspect) {
  const { dir, fwd, right, up } = basis;
  const target = [0, 1, 2].map((i) => right[i] * state.u + up[i] * state.v);
  const camera = [0, 1, 2].map((i) => target[i] + dir[i] * state.d);
  const r4 = (a) => a.map((n) => +n.toFixed(4));
  return {
    fovDeg: CAM_FOV,
    aspect: +aspect.toFixed(4),
    distance: +state.d.toFixed(4),
    u: +state.u.toFixed(4),
    v: +state.v.toFixed(4),
    target: r4(target),
    camera: r4(camera),
    forward: r4(fwd),
    up: r4(up),
    right: r4(right),
    silhouettePct: {
      x0: +state.silhouettePct.x0.toFixed(4),
      x1: +state.silhouettePct.x1.toFixed(4),
      y0: +state.silhouettePct.y0.toFixed(4),
      y1: +state.silhouettePct.y1.toFixed(4),
    },
  };
}

const browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=metal'] });
const out = { _comment: 'Generated by capture-closed-camera.mjs — closed (p=0) framing, glTF space.' };
for (const [name, w, h, aspect] of [
  ['desktop', 1440, 900, 1440 / 900],
  ['mobile', 390, 844, 470 / 360],
]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${port}/__capture.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__ready, null, { timeout: 120000 });
  const cam = await page.evaluate(() => window.__cam);
  out[name] = toCamera(cam, aspect);
  console.log(name, JSON.stringify(out[name]));
  await page.close();
}
await browser.close();
server.close();

writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log('written', OUT);
