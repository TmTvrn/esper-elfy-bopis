// Starts the gray box: build the world from the layout file, then run the walk-around loop.

import { Scene, WebGLRenderer } from 'three';
import layout from '../data/graybox_layout.json';
import { Hud } from './game/hud.js';
import { Input } from './game/input.js';
import { Player } from './game/player.js';
import { makeOverview, makeShot, resizeCamera } from './game/views.js';
import { buildStore } from './world/store.js';

const canvas = document.getElementById('view');
const startScreen = document.getElementById('start');

const renderer = new WebGLRenderer({ canvas, antialias: true, reverseDepthBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const store = buildStore(layout);
const scene = new Scene();
scene.background = store.background;
scene.add(store.root);
const { departments, fixtures, products, solids } = store.stats;
console.log(`Gray box built: ${departments} departments, ${fixtures} fixture boxes, ${products} product boxes, ${solids} solids.`);

const player = new Player({
  spawn: layout.player.spawn,
  facingDegrees: layout.player.facing_degrees,
  colliders: store.colliders,
  grayValue: layout.palette.player,
});
scene.add(player.object);

const overview = makeOverview(layout.overview);
const shot = makeShot(layout.views, new URLSearchParams(location.search).get('shot'), overview);
let camera = shot ?? player.camera;

const hud = new Hud(document.getElementById('hud'), store.zones);
const input = new Input(canvas, startScreen, {
  look: (dx, dy) => player.look(dx, dy),
  toggleView: () => { if (!shot) camera = camera === overview ? player.camera : overview; },
  toggleStopwatch: () => player.toggleStopwatch(),
});
if (shot) {
  input.enabled = false;
  startScreen.classList.add('hidden');
}

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  const aspect = window.innerWidth / window.innerHeight;
  for (const cam of new Set([player.camera, overview, camera])) resizeCamera(cam, aspect);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
renderer.setAnimationLoop((now) => {
  const dt = Math.min((now - last) / 1000, 1 / 20);
  last = now;
  if (input.enabled && input.active) player.update(dt, input.move, input.isDown('run'));
  renderer.render(scene, camera);
  hud.update(now, dt, player);
});

// For scripted checks from the browser console.
window.bopis = { layout, store, scene, player, input, renderer };
