// Where everything is put together. Each piece is built here and handed what it needs; nothing
// below this file reaches out for its own dependencies.

import { layout } from '../data/layout/index.js';
import { FixedLoop } from './app/loop.js';
import { EventBus } from './core/events.js';
import { CollisionWorld } from './game/collision-world.js';
import { PlayerState } from './game/player-state.js';
import { display } from './game/stations.js';
import { Stopwatch } from './game/stopwatch.js';
import { AreaSystem } from './game/systems/area-system.js';
import { HudSystem } from './game/systems/hud-system.js';
import { MovementSystem } from './game/systems/movement-system.js';
import { RenderSystem } from './game/systems/render-system.js';
import { ShiftSystem } from './game/systems/shift-system.js';
import { StopwatchSystem } from './game/systems/stopwatch-system.js';
import { ZoneMap } from './game/zone-map.js';
import { BINDINGS } from './input/bindings.js';
import { Controls } from './input/controls.js';
import { Keyboard } from './input/keyboard.js';
import { PointerLook } from './input/pointer-look.js';
import { createRenderer } from './render/backend.js';
import { CameraDirector } from './render/camera-director.js';
import { makeOverviewCamera, makeShotCamera } from './render/cameras.js';
import { PlayerView } from './render/player-view.js';
import { ShiftView } from './render/shift-view.js';
import { createStoreLook } from './render/store-look.js';
import { createWorldScene } from './render/world-view.js';
import { Hud } from './ui/hud.js';
import { OrderHud } from './ui/order-hud.js';
import { createScanAudio } from './ui/scan-audio.js';
import { StartScreen } from './ui/start-screen.js';
import { fitToWindow } from './ui/viewport.js';
import { buildWorld } from './world/build-world.js';

async function start() {
  const query = new URLSearchParams(location.search);
  const canvas = document.getElementById('view');
  const bus = new EventBus();

  // The world: data first, then something to draw it with.
  const world = buildWorld(layout);
  const { renderer, backendName } = await createRenderer(canvas, { forceWebGL: query.get('renderer') === 'webgl' });
  const scene = createWorldScene(world);

  // The player and the cameras.
  const player = new PlayerState(layout.player);
  const playerView = new PlayerView(layout.palette.player);
  scene.add(playerView.object);
  const overview = makeOverviewCamera(layout.overview);
  const shotName = query.get('shot');
  const fixed = shotName === 'overview' ? overview : makeShotCamera(layout.views, shotName);
  const cameras = new CameraDirector({ eyes: playerView.camera, overview, fixed });
  fitToWindow(renderer, cameras);

  // Input and on-screen text.
  const keyboard = new Keyboard(window, BINDINGS, bus);
  const pointerLook = new PointerLook(canvas, bus);
  const controls = new Controls(keyboard, pointerLook);
  const hud = document.getElementById('hud');
  const start = document.getElementById('start');
  const baseline = new CollisionWorld(world.solids);
  const movement = new MovementSystem({ player, controls, collision: baseline, bus });
  const loop = new FixedLoop().add(movement);
  if (fixed) {
    if (query.get('look') === 'color') createStoreLook(scene)(true);
    pointerLook.enabled = false;
    start.hidden = true;
    hud.hidden = false;
  } else {
    const art = document.querySelector('.hero img');
    await art.decode();
    const audio = createScanAudio();
    const applyLook = createStoreLook(scene);
    let color;
    bus.on('action', action => {
      if (action === 'toggleColor') applyLook(color = !color);
    });
    // Each collision grid owns its query stamps. Keep exploration and fixed shots unchanged.
    const solids = [...world.solids, display].map(s => ({ ...s }));
    const collision = new CollisionWorld(solids);
    const shift = new ShiftSystem({ world: { solids }, player, controls, bus });
    const shiftView = new ShiftView({ scene, shift, bus, art });
    const ticket = new OrderHud({ shift, cameras, pointerLook, bus, audio });
    new StartScreen(start, pointerLook, bus, audio);
    bus.on('start', ({ mode, practice }) => {
      Object.assign(player, new PlayerState(layout.player));
      cameras.active = playerView.camera;
      color = mode === 'order';
      applyLook(color);
      movement.collision = mode === 'order' ? collision : baseline;
      hud.hidden = mode === 'order';
      if (mode === 'order') shift.start(practice);
      else shift.active = false;
    });
    loop.add(shift, shiftView, ticket);
  }

  // The systems, in the order they run each step and each frame.
  const stopwatch = new Stopwatch();
  const areas = new AreaSystem({ player, zoneMap: new ZoneMap(world.zones), bus });
  loop.add(
    new StopwatchSystem({ stopwatch, bus }),
    areas,
    new RenderSystem({ renderer, scene, cameras, player, playerView, bus }),
    new HudSystem({ hud: new Hud(hud), player, areas, stopwatch, backendName }),
  );
  renderer.setAnimationLoop((now) => {
    if (start.hidden) loop.tick(now);
    else loop.last = null;
  });

  const s = world.stats;
  console.log(`Gray box built on ${backendName}: ${s.departments} departments, ${s.fixtures} fixture boxes, ${s.products} product boxes, ${s.solids} solids.`);
  // For scripted checks from the browser console.
  window.bopis = { layout, world, scene, player, controls, cameras, renderer, bus, loop };
}

start().catch((error) => {
  console.error(error);
  document.getElementById('brief').textContent = `The store could not start: ${error.message}`;
});
