// Where everything is put together. Each piece is built here and handed what it needs; nothing
// below this file reaches out for its own dependencies.

import { layout } from '../data/layout/index.js';
import { FixedLoop } from './core/loop.js';
import { EventBus } from './core/events.js';
import { CollisionWorld } from './game/collision-world.js';
import { PlayerState } from './game/player-state.js';
import { flashfold } from './game/stations.js';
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

// Supply a floor and its game systems at the entry point. The production build
// only imports the standard layout, renderer and order.
export async function runGame({ createRenderer, world = buildWorld(layout), job = flashfold,
  otherArt, setup, views = layout.views, colorBrowse = false, maxPixelRatio }) {
  const query = new URLSearchParams(location.search);
  const canvas = document.getElementById('view');
  if (!canvas) throw new Error('Missing #view canvas.');
  const bus = new EventBus();
  const cleanups = [];

  const rendererParam = query.get('renderer');
  if (rendererParam && rendererParam !== 'webgl' && rendererParam !== 'webgpu') {
    console.warn(`Unknown renderer "${rendererParam}". Expected "webgl" or "webgpu".`);
  }
  const lookParam = query.get('look');
  if (lookParam && lookParam !== 'color' && lookParam !== 'gray') {
    console.warn(`Unknown look "${lookParam}". Expected "color" or "gray".`);
  }

  // The world: data first, then something to draw it with.
  let renderer, backendName, disposeRenderer, pointerLook;
  const dispose = () => {
    renderer?.setAnimationLoop?.(null);
    for (const fn of cleanups) fn?.();
    cleanups.length = 0;
    disposeRenderer?.();
  };
  ({ renderer, backendName, dispose: disposeRenderer } = await createRenderer(canvas, {
    forceWebGL: rendererParam === 'webgl',
    onDeviceLost: () => {
      renderer?.setAnimationLoop?.(null);
      if (pointerLook) {
        pointerLook.enabled = false;
        pointerLook.release();
      }
      startError(new Error('Graphics device was lost. Reload to continue.'));
    },
  }));
  try {
    const scene = createWorldScene(world);

    // The player and the cameras.
    const spawn = world.spawn ?? layout.player;
    const player = new PlayerState(spawn);
    const playerView = new PlayerView(layout.palette.player);
    scene.add(playerView.object);
    const overview = makeOverviewCamera(layout.overview);
    const shotName = query.get('shot');
    const fixed = shotName === 'overview' ? overview : makeShotCamera(views, shotName);
    if (shotName && !fixed) console.warn(`Unknown shot "${shotName}".`);
    const cameras = new CameraDirector({ eyes: playerView.camera, overview, fixed });
    cleanups.push(fitToWindow(renderer, cameras, maxPixelRatio));

    // Input and on-screen text.
    const keyboard = new Keyboard(window, BINDINGS, bus);
    pointerLook = new PointerLook(canvas, bus);
    const controls = new Controls(keyboard, pointerLook);
    const hud = document.getElementById('hud');
    const start = document.getElementById('start');
    const baseline = new CollisionWorld(world.solids);
    const movement = new MovementSystem({ player, controls, collision: baseline, bus });
    movement.onMove = world.onMove;
    const loop = new FixedLoop().add(movement);
    if (fixed) {
      if ((lookParam ?? (colorBrowse ? 'color' : 'gray')) === 'color') createStoreLook(scene)(true);
      pointerLook.enabled = false;
      if (start) start.hidden = true;
      if (hud) hud.hidden = false;
    } else {
      const artEl = document.querySelector('.hero img');
      await Promise.allSettled([artEl?.decode?.(), otherArt?.decode?.()]);
      const art = artEl?.naturalWidth > 0 ? artEl : null;
      const safeOtherArt = otherArt ? (otherArt.naturalWidth > 0 ? otherArt : null) : undefined;
      const audio = createScanAudio();
      let muted = false;
      cleanups.push(bus.on('action', name => {
        if (name !== 'mute' || !controls.active) return;
        muted = !muted;
        audio.setMuted(muted);
        bus.emit('audio:muted', muted);
      }));
      cleanups.push(bus.on('sound', id => audio.play(id)));
      cleanups.push(() => audio.dispose());

      const applyLook = createStoreLook(scene);
      let color = false;
      cleanups.push(bus.on('action', action => {
        if (action === 'toggleColor') applyLook(color = !color);
      }));
      // Each collision grid owns its query stamps. Keep exploration and fixed shots unchanged.
      const solids = [...world.solids, job.display].map(s => ({ ...s }));
      const collision = new CollisionWorld(solids);
      const shift = new ShiftSystem({ world: { solids }, player, controls, bus, job,
        canScan: () => cameras.active === cameras.eyes });
      let shiftView = null;
      const ensureShiftView = () => {
        if (!shiftView) shiftView = new ShiftView({ scene, shift, bus, art, otherArt: safeOtherArt });
        return shiftView;
      };
      const shiftViewSlot = { frame() { shiftView?.frame(); } };
      const ticket = new OrderHud({ shift, cameras, bus });
      const startScreen = new StartScreen(start, pointerLook, bus, audio);
      cleanups.push(() => shiftView?.dispose(), () => ticket.dispose(), () => startScreen.dispose());
      cleanups.push(bus.on('start', ({ mode, practice }) => {
        Object.assign(player, new PlayerState(spawn));
        cameras.active = playerView.camera;
        color = mode === 'order' || colorBrowse;
        applyLook(color);
        movement.collision = mode === 'order' ? collision : baseline;
        if (hud) hud.hidden = mode === 'order';
        if (mode === 'order') {
          ensureShiftView();
          shift.start(practice);
        } else {
          shift.active = false;
        }
      }));
      loop.add(shift, shiftViewSlot, ticket);
    }

    setup?.({ renderer, scene, world, player, cameras, controls, bus, loop });
    // The systems, in the order they run each step and each frame.
    const stopwatch = new Stopwatch();
    const areas = new AreaSystem({ player, zoneMap: new ZoneMap(world.zones), bus });
    loop.add(
      new StopwatchSystem({ stopwatch, bus }),
      areas,
      new RenderSystem({ renderer, scene, cameras, player, playerView, bus }),
      new HudSystem({ hud: new Hud(hud), player, areas, stopwatch, backendName, pointerLook }),
    );
    renderer.setAnimationLoop((now) => {
      if (!start || start.hidden) loop.tick(now);
      else loop.reset();
    });

    const s = world.stats;
    console.log(`Gray box built on ${backendName}: ${s.departments} departments, ${s.fixtures} fixture boxes, ${s.products} product boxes, ${s.solids} solids.`);
    // For scripted checks from the browser console.
    window.bopis = { layout, world, scene, player, controls, cameras, renderer, bus, loop };
    return dispose;
  } catch (error) {
    dispose();
    throw error;
  }
}

export function startError(error) {
  console.error(error);
  const message = error?.message ?? String(error);
  const start = document.getElementById('start');
  const brief = document.getElementById('brief');
  const begin = document.getElementById('begin');
  const browse = document.getElementById('browse');
  if (start) start.hidden = false;
  if (brief) brief.textContent = `The store could not start: ${message}`;
  if (begin) {
    begin.disabled = true;
    begin.textContent = 'Unavailable';
  }
  if (browse) browse.disabled = true;
}
