import { OrthographicCamera, PerspectiveCamera, Vector3, WebGLRenderer } from 'three';
import layout from '../data/graybox_layout.json';
import { buildStore, LAYER_PLAYER, LAYER_WORLD } from './builder.js';
import { Player } from './player.js';

const canvas = document.getElementById('view');
const hud = document.getElementById('hud');
const startScreen = document.getElementById('start');

const renderer = new WebGLRenderer({ canvas, antialias: true, reverseDepthBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const store = buildStore(layout);
const scene = store.root;
scene.background = store.background;
console.log(`Gray box built: ${store.stats.boxes} boxes, ${store.stats.products} products, ${store.stats.pegBays} peg hook bays.`);

// Top-down overview, entrance at the bottom of the screen.
const o = layout.overview;
const overview = new OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
overview.layers.enable(LAYER_WORLD);
overview.layers.enable(LAYER_PLAYER);
overview.position.set(o.center[0], o.height, o.center[2]);
overview.up.set(0, 0, 1);
overview.lookAt(o.center[0], 0, o.center[2]);

const player = new Player({
  spawn: layout.player.spawn,
  facingDegrees: layout.player.facing_degrees,
  colliders: store.colliders,
  overview,
});
scene.add(player.object);

// A free camera for fixed viewpoints: add ?shot=<name> to the URL (see SHOTS below).
const shotCamera = new PerspectiveCamera(75, 1, 0.1, 400);
shotCamera.layers.enable(LAYER_WORLD);
shotCamera.layers.enable(2);

const SHOTS = {
  '1_parking': [[12, 1.65, -9], [18, 2.5, 10]],
  '2_entrance': [[12, 1.65, 1.5], [20, 1.4, 20]],
  '3_aisle': [[5.8, 1.65, 10.5], [5.8, 1.2, 30]],
  '4_front': [[12, 1.65, 9.5], [4, 0.8, 3]],
  '5_window': [[27, 1.65, 7], [27, 3, -60]],
  '6_shelf_close': [[7.6, 1.5, 14.5], [6.1, 1.2, 17.5]],
  '7_lot': [[-2, 4, -38], [12, 0, -5]],
  '8_employee_lot': [[-25, 4, -4], [-10, 0, 20]],
};
if (store.pegBays.length) {
  const pb = store.pegBays[Math.min(5, store.pegBays.length - 1)];
  SHOTS['6b_peg_hooks'] = [pb.clone().add(new Vector3(-0.1, 0, -1.2)).toArray(), pb.clone().add(new Vector3(1, -0.15, 0)).toArray()];
}

const shotName = new URLSearchParams(location.search).get('shot');
let fixedCamera = null;
if (shotName === 'overview') {
  fixedCamera = overview;
} else if (SHOTS[shotName]) {
  shotCamera.position.set(...SHOTS[shotName][0]);
  shotCamera.lookAt(...SHOTS[shotName][1]);
  fixedCamera = shotCamera;
}
if (fixedCamera) startScreen.classList.add('hidden');

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  const aspect = w / h;
  for (const cam of [player.camera, shotCamera]) {
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
  }
  const half = o.size / 2;
  overview.left = -half * aspect;
  overview.right = half * aspect;
  overview.top = half;
  overview.bottom = -half;
  overview.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---------------------------------------------------------------- input

const locked = () => document.pointerLockElement === canvas;
const active = () => locked() || player.dragLook;

function capture() {
  startScreen.classList.add('hidden');
  try {
    const result = canvas.requestPointerLock();
    if (result && result.catch) result.catch(() => { player.dragLook = true; });
  } catch {
    player.dragLook = true;
  }
}

startScreen.addEventListener('click', capture);
canvas.addEventListener('click', () => { if (!fixedCamera && !active()) capture(); });
document.addEventListener('pointerlockerror', () => { player.dragLook = true; });
document.addEventListener('pointerlockchange', () => {
  if (!locked() && !player.dragLook && !fixedCamera) startScreen.classList.remove('hidden');
});
document.addEventListener('mousemove', (e) => {
  if (locked() || (player.dragLook && e.buttons & 1)) player.look(e.movementX, e.movementY);
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Tab') e.preventDefault();
  if (e.repeat) return;
  player.pressed.add(e.code);
  if (e.code === 'Tab') player.toggleView();
  else if (e.code === 'KeyT') player.toggleStopwatch();
  else if (e.code === 'Escape' && player.dragLook) {
    player.dragLook = false;
    startScreen.classList.remove('hidden');
  }
});
window.addEventListener('keyup', (e) => player.pressed.delete(e.code));
window.addEventListener('blur', () => player.pressed.clear());

// ---------------------------------------------------------------- loop

let last = performance.now();
let fps = 0;
let hudAt = 0;

renderer.setAnimationLoop((now) => {
  const dt = Math.min((now - last) / 1000, 1 / 20);
  last = now;
  fps = fps * 0.9 + (dt > 0 ? 1 / dt : 0) * 0.1;
  if (!fixedCamera && active()) player.update(dt);
  renderer.render(scene, fixedCamera ?? player.activeCamera);
  if (now - hudAt > 250) {
    hudAt = now;
    const p = player.position;
    hud.textContent =
      `${Math.round(fps)} fps   x ${p.x.toFixed(1)}  z ${p.z.toFixed(1)}   stopwatch ${player.timer.toFixed(1)} s${player.timing ? ' (running)' : ''}\n` +
      'WASD/arrows move · Shift run · Tab top-down view · T stopwatch · Esc free mouse';
  }
});

window.bopis = { player, scene, store, renderer };
