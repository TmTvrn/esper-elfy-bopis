// Measures how heavy the gray box is to draw, without needing a fast graphics card.
// Stands at every viewpoint in views.json, spins a full turn, and reports for each one:
//   cpu ms    time the game's own code takes per frame (simulation + telling the renderer what to draw)
//   calls     draw calls per frame        tris   triangles per frame
//   fps       fully drawn frames per second with the refresh-rate cap off. Without a graphics card the
//             browser draws on the processor, so a real card will be much faster than this number.
// Run with: npm run build && npm run bench        (add --webgl to force WebGL 2, --size=1280x720 for a window size)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { layout } from '../data/layout/index.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const [width, height] = (args.find((a) => a.startsWith('--size='))?.slice(7) ?? '320x180').split('x').map(Number);
const query = args.includes('--webgl') ? '?renderer=webgl' : '';
const PORT = 4179;
const FRAMES = 180; // one full turn per viewpoint

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
const browser = await chromium.launch({
  args: ['--disable-frame-rate-limit', '--disable-gpu-vsync', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'],
});
try {
  const page = await browser.newPage({ viewport: { width, height } });
  for (let tries = 0; ; tries++) {
    try { await page.goto(`http://localhost:${PORT}/${query}`); break; } catch (e) { if (tries > 40) throw e; await page.waitForTimeout(250); }
  }
  await page.waitForFunction(() => window.bopis);
  const { rows, lost } = await page.evaluate(measure, { views: layout.views, frames: FRAMES });
  const backend = await page.evaluate(() => (window.bopis.renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2'));
  console.log(`${backend}, ${width}x${height}, ${FRAMES} frames per viewpoint, refresh cap off\n`);
  console.log('viewpoint       cpu ms avg   cpu ms worst   calls     tris   fps avg   fps worst 1%');
  for (const r of rows) {
    console.log([r.name.padEnd(14), r.cpuAvg.toFixed(2).padStart(11), r.cpuMax.toFixed(2).padStart(14), String(r.calls).padStart(7),
      String(r.tris).padStart(8), r.fpsAvg.toFixed(0).padStart(9), r.fpsLow.toFixed(0).padStart(14)].join(' '));
  }
  if (lost) console.log('\nThe WebGPU device was lost during the run, so the fps columns are not reliable. Use --webgl here.');
  const worst = rows.reduce((a, b) => (b.cpuAvg > a.cpuAvg ? b : a));
  console.log(`\nHeaviest viewpoint for the game's own code: ${worst.name}, ${worst.cpuAvg.toFixed(2)} ms of a 16.7 ms frame at 60 fps.`);
} finally {
  await browser.close();
  server.kill();
}

// Runs in the page.
async function measure({ views, frames }) {
  const { player, loop, renderer, cameras } = window.bopis;
  cameras.active = cameras.eyes;
  const tick = loop.tick.bind(loop);
  let cpu = 0;
  loop.tick = (now) => { const t = performance.now(); tick(now); cpu = performance.now() - t; };
  // Wait until the graphics side has really finished the frame, so the fps column counts drawn frames
  // and not just frames handed over.
  const { device, gl } = renderer.backend;
  const pixel = new Uint8Array(4);
  let lost = false; // the processor-drawn WebGPU in a headless browser can drop its device
  const drawn = async () => {
    if (device) await device.queue.onSubmittedWorkDone().catch(() => { lost = true; });
    else gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  };
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const rows = [];
  for (const [name, view] of Object.entries(views)) {
    const [x, y, z] = view.from;
    if (y > 3) continue; // skip the bird's-eye shots; the player never stands there
    Object.assign(player, { x, z, prevX: x, prevZ: z, pitch: 0 });
    const startYaw = Math.atan2(-(view.to[0] - x), -(view.to[2] - z));
    for (let i = 0; i < 20; i++) await nextFrame(); // settle
    const cpus = [];
    const gaps = [];
    let calls = 0;
    let tris = 0;
    let last = performance.now();
    for (let i = 0; i < frames; i++) {
      player.yaw = startYaw + (i / frames) * Math.PI * 2;
      await nextFrame();
      await drawn();
      const now = performance.now();
      gaps.push(now - last);
      last = now;
      cpus.push(cpu);
      const info = renderer.info.render;
      calls = Math.max(calls, info.drawCalls ?? info.calls ?? 0);
      tris = Math.max(tris, info.triangles ?? 0);
    }
    gaps.sort((a, b) => a - b);
    const sum = (list) => list.reduce((a, b) => a + b, 0);
    rows.push({
      name, calls, tris,
      cpuAvg: sum(cpus) / frames,
      cpuMax: Math.max(...cpus),
      fpsAvg: 1000 / (sum(gaps) / frames),
      fpsLow: 1000 / gaps[Math.floor(frames * 0.99)],
    });
  }
  return { rows, lost };
}
