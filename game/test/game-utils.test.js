import assert from 'node:assert/strict';
import test from 'node:test';
import { EventBus } from '../src/core/events.js';
import { CollisionWorld } from '../src/game/collision-world.js';
import { createRoutePlanner } from '../src/game/route.js';
import { approach, pickSite, scanTarget } from '../src/game/stations.js';
import { Stopwatch } from '../src/game/stopwatch.js';
import { AreaSystem } from '../src/game/systems/area-system.js';
import { HudSystem } from '../src/game/systems/hud-system.js';
import { ShiftSystem } from '../src/game/systems/shift-system.js';
import { StopwatchSystem } from '../src/game/systems/stopwatch-system.js';
import { ZoneMap } from '../src/game/zone-map.js';
import { BINDINGS } from '../src/input/bindings.js';
import { Keyboard } from '../src/input/keyboard.js';

test('CollisionWorld ignores low floor markings, respects ceiling height, and does not teleport on zero delta', () => {
  const solids = [
    { minX: 0, maxX: 5, minY: 0, maxY: 0.04, minZ: 0, maxZ: 5 }, // floor marking <= STEP_HEIGHT
    { minX: 0, maxX: 5, minY: 2.4, maxY: 4, minZ: 0, maxZ: 5 }, // overhead header above player height
    { minX: 10, maxX: 12, minY: 0, maxY: 2, minZ: 0, maxZ: 2 }, // wall
  ];
  const world = new CollisionWorld(solids);

  const walker = { x: 1, y: 0, z: 1 };
  world.slide(walker, 2, 1, 0.25, 1.8);
  assert.deepEqual(walker, { x: 3, y: 0, z: 2 });

  // Pure-Z slide while already slightly overlapping the left face of [10, 12] must not teleport to x > 12.
  const overlapping = { x: 9.8, y: 0, z: 1 };
  world.slide(overlapping, 0, 0.05, 0.25, 1.8);
  assert.equal(overlapping.x, 9.8);
  assert.equal(overlapping.z, -0.251);
});

test('Stopwatch toggles cleanly and ignores non-positive or non-finite dt', () => {
  const sw = new Stopwatch();
  sw.advance(5);
  assert.equal(sw.seconds, 0);

  sw.toggle();
  assert.equal(sw.running, true);
  sw.advance(1.5);
  for (const bad of [0, -2, NaN, Infinity, -Infinity, undefined]) sw.advance(bad);
  assert.equal(sw.seconds, 1.5);

  sw.toggle();
  assert.equal(sw.running, false);
  sw.advance(3);
  assert.equal(sw.seconds, 1.5);

  sw.toggle();
  assert.equal(sw.running, true);
  assert.equal(sw.seconds, 0);
});

test('StopwatchSystem advances on fixedUpdate and toggles on bus action', () => {
  const bus = new EventBus();
  const stopwatch = new Stopwatch();
  const system = new StopwatchSystem({ stopwatch, bus });

  system.fixedUpdate(1);
  assert.equal(stopwatch.seconds, 0);
  bus.emit('action', 'toggleStopwatch');
  system.fixedUpdate(0.5);
  assert.equal(stopwatch.seconds, 0.5);
  bus.emit('action', 'other');
  assert.equal(stopwatch.running, true);
});

test('ZoneMap picks the smallest containing zone and filters by elevation', () => {
  const map = new ZoneMap([
    { name: 'Store', kind: 'path', x0: 0, z0: 0, x1: 80, z1: 50 },
    { name: 'Plush', kind: 'department', x0: 1, z0: 9, x1: 8, z1: 20, y: 0 },
    { name: 'Upper Deck', kind: 'feature', x0: 1, z0: 9, x1: 8, z1: 20, y: 4 },
  ]);
  assert.equal(map.zoneAt(4, 14, 0)?.name, 'Plush');
  assert.equal(map.zoneAt(4, 14, 4)?.name, 'Upper Deck');
  assert.equal(map.zoneAt(4, 14, 2)?.name, 'Store');
  assert.equal(map.zoneAt(30, 30, 0)?.name, 'Store');
  assert.equal(map.zoneAt(-5, -5, 0), null);
});

test('AreaSystem emits area:changed only on transitions and defaults to Outside', () => {
  const bus = new EventBus();
  const events = [];
  bus.on('area:changed', (zone) => events.push(zone?.name ?? null));
  const player = { x: -5, y: 0, z: -5 };
  const zoneMap = new ZoneMap([{ name: 'Candy', kind: 'feature', x0: 0, z0: 0, x1: 10, z1: 10 }]);
  const areas = new AreaSystem({ player, zoneMap, bus });

  assert.equal(areas.name, 'Outside');
  areas.fixedUpdate();
  assert.deepEqual(events, []);

  player.x = 5;
  player.z = 5;
  areas.fixedUpdate();
  areas.fixedUpdate();
  assert.equal(areas.name, 'Candy');
  assert.deepEqual(events, ['Candy']);

  player.x = 20;
  areas.fixedUpdate();
  assert.equal(areas.name, 'Outside');
  assert.deepEqual(events, ['Candy', null]);
});

test('scanTarget cone and close-range fallback are independent of station order', () => {
  // Player at origin facing +z (yaw = PI => forward is (0, 1)).
  const player = { x: 0, y: 0, z: 0, yaw: Math.PI };
  // Close station at d=0.5 (< 0.85), angled with dot=0.5 (> 0.38, outside 36° cone).
  const closeA = { x: 0.5 * Math.sqrt(3) / 2, z: 0.25, nx: 0, nz: -1 };
  // Far station at d=2.0 (>= 0.85), angled with dot=0.6 (outside 36° cone).
  const farB = { x: 1.6, z: 1.2, nx: 0, nz: -1 };
  // In-cone station at d=1.5, straight ahead (dot=1).
  const directC = { x: 0, z: 1.5, nx: 0, nz: -1 };

  assert.equal(scanTarget(player, [], { farB }), null);
  assert.equal(scanTarget(player, [], { closeA, farB }), 'closeA');
  assert.equal(scanTarget(player, [], { farB, closeA }), 'closeA');
  assert.equal(scanTarget(player, [], { closeA, directC }), 'directC');
  assert.equal(scanTarget(player, [], { directC, closeA }), 'directC');

  // Vertical mismatch > 0.6 m is ignored.
  assert.equal(scanTarget({ ...player, y: 2 }, [], { directC }), null);

  // pickSite & approach preserve geometry and optional elevation.
  const site = pickSite(10, 5, '◆ Alpha', '● Beta');
  assert.equal(site.display.minX, 8.8);
  assert.equal(site.display.maxX, 11.2);
  assert.deepEqual(approach('shelf', site.stations), { x: 10.54, z: 3.35 });
  assert.deepEqual(approach('upper', { upper: { x: 1, y: 3, z: 2, nx: 0, nz: 1 } }), { x: 1, z: 2.85, y: 3 });
});

test('route planner handles empty worlds and non-finite coordinates safely', () => {
  const empty = createRoutePlanner({ solids: [] });
  assert.deepEqual(empty({ x: 0, z: 0 }, { x: 5, z: 5 }), [{ x: 5, z: 5 }]);
  assert.equal(empty.canSee(0, 0, 5, 5), true);
  assert.equal(empty.canSee(NaN, 0, 5, 5), false);
  assert.deepEqual(empty({ x: 0, z: 0 }, { x: NaN, z: 5 }), []);

  const walled = createRoutePlanner({
    solids: [{ minX: 4, maxX: 6, minY: 0, maxY: 2, minZ: 4, maxZ: 6 }],
  });
  assert.equal(walled.canSee(0, 0, NaN, 5), false);
  assert.deepEqual(walled({ x: 0, z: 0 }, { x: NaN, z: 5 }), []);
  assert.deepEqual(walled({ x: Infinity, z: 0 }, { x: 1, z: 1 }), []);
});

test('ShiftSystem initializes fields, guards refresh on complete, and HudSystem/Keyboard handle edge cases', () => {
  const bus = new EventBus();
  const shift = new ShiftSystem({
    world: { solids: [] },
    player: { x: 0, y: 0, z: 0, yaw: 0 },
    controls: { active: true },
    bus,
  });
  assert.equal(shift.until, 0);
  assert.deepEqual(shift.path, []);
  shift.order.phase = 'complete';
  assert.doesNotThrow(() => shift.refresh());

  const lines = [];
  const hud = new HudSystem({
    hud: { show: (arr) => lines.push(arr) },
    player: { x: 1, z: 2, yaw: 0, pitch: 0 },
    areas: { name: 'Outside' },
    stopwatch: new Stopwatch(),
    backendName: 'WebGL 2',
    pointerLook: { active: true, locked: false, mode: 'touch' },
  });
  hud.frame(0, 0, 300);
  hud.frame(0, NaN, 600);
  assert.equal(Number.isFinite(hud.fps), true);
  assert.ok(lines[0].some((l) => l.startsWith('Touch')));

  const kb = new Keyboard(new EventTarget(), BINDINGS, bus);
  assert.equal(kb.isHeld('nonexistentAction'), false);
});
