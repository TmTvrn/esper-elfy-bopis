// Where everything is put together. Each piece is built here and handed what it needs; nothing
// below this file reaches out for its own dependencies.

import { layout } from '../data/layout/index.js';
import { FixedLoop } from './app/loop.js';
import { EventBus } from './core/events.js';
import { CollisionWorld } from './game/collision-world.js';
import { PlayerState } from './game/player-state.js';
import { Stopwatch } from './game/stopwatch.js';
import { AreaSystem } from './game/systems/area-system.js';
import { HudSystem } from './game/systems/hud-system.js';
import { MovementSystem } from './game/systems/movement-system.js';
import { RenderSystem } from './game/systems/render-system.js';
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
import { createWorldScene } from './render/world-view.js';
import { Hud } from './ui/hud.js';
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
  const startScreen = new StartScreen(document.getElementById('start'), pointerLook, bus);
  if (fixed) {
    pointerLook.enabled = false;
    startScreen.setHidden(true);
  }

  // The systems, in the order they run each step and each frame.
  const stopwatch = new Stopwatch();
  const areas = new AreaSystem({ player, zoneMap: new ZoneMap(world.zones), bus });
  const loop = new FixedLoop().add(
    new MovementSystem({ player, controls, collision: new CollisionWorld(world.solids), bus }),
    new StopwatchSystem({ stopwatch, bus }),
    areas,
    new RenderSystem({ renderer, scene, cameras, player, playerView, bus }),
    new HudSystem({ hud: new Hud(document.getElementById('hud')), player, areas, stopwatch, backendName }),
  );
  renderer.setAnimationLoop((now) => loop.tick(now));

  const s = world.stats;
  console.log(`Gray box built on ${backendName}: ${s.departments} departments, ${s.fixtures} fixture boxes, ${s.products} product boxes, ${s.solids} solids.`);
  // For scripted checks from the browser console.
  window.bopis = { layout, world, scene, player, controls, cameras, renderer, bus, loop };
}

start().catch((error) => {
  console.error(error);
  document.getElementById('hud').textContent = `The gray box could not start: ${error.message}`;
});
