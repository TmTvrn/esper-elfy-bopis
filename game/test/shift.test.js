import test from 'node:test';
import assert from 'node:assert/strict';
import { layout } from '../data/layout/index.js';
import { buildWorld } from '../src/world/build-world.js';
import { EventBus } from '../src/core/events.js';
import { CollisionWorld } from '../src/game/collision-world.js';
import { PlayerState, PLAYER } from '../src/game/player-state.js';
import { approach, display, distance, scanTarget, stations } from '../src/game/stations.js';
import { ShiftSystem } from '../src/game/systems/shift-system.js';
import { MovementSystem } from '../src/game/systems/movement-system.js';

const world = buildWorld(layout);
world.solids.push(display);
const collision = new CollisionWorld(world.solids);

function run(practice = false, canScan) {
  const bus = new EventBus(), player = new PlayerState(layout.player);
  const controls = { active: true, intent: () => ({ x: 0, z: -1, run: true }) };
  const move = new MovementSystem({ controls, collision, player, bus });
  const shift = new ShiftSystem({ world, player, controls, bus, canScan });
  shift.start(practice);
  function visit(id) {
    const path = shift.route(player, approach(id));
    assert.ok(path.length, 'route to ' + id);
    for (const point of path) {
      for (let steps = 0; distance(player, point) > 0.0001; steps++) {
        assert.ok(steps < 1500, 'collision on route to ' + id);
        player.yaw = Math.atan2(player.x - point.x, player.z - point.z);
        const dt = Math.min(1 / 60, distance(player, point) / PLAYER.runSpeed);
        move.fixedUpdate(dt);
        shift.fixedUpdate(dt);
      }
    }
    const { nx, nz } = stations[id];
    player.yaw = Math.atan2(nx, nz);
    assert.equal(scanTarget(player, world.solids), id);
    bus.emit('action', 'scan');
    shift.fixedUpdate(1 / 60);
  }
  return { shift, visit, bus, controls, player };
}

for (const lose of [false, true]) {
  test('walk order 4471 from the parking lot to handoff via ' + (lose ? 'reserve' : 'shelf'), () => {
    const { shift, visit, bus } = run();
    const o = shift.order;
    let deliveries = 0;
    bus.on('delivered', () => deliveries++);
    visit('decoy');
    assert.equal(o.mistakes, 1);
    if (lose) shift.fixedUpdate(12);
    visit('shelf');
    if (lose) {
      assert.equal(o.phase, 'reserve');
      assert.equal(o.mistakes, 1);
      visit('reserve');
    }
    assert.equal(o.shopperWon, lose);
    assert.equal(o.phase, 'stage');
    visit('stage');
    assert.equal(o.phase, 'bay');
    visit('wrongBay');
    assert.equal(o.mistakes, 2);
    visit('bay');
    assert.equal(o.phase, 'complete');
    assert.ok(o.pickupElapsed > 0 && o.pickupElapsed < 30);
    assert.equal(deliveries, 1);
  });
}

test('practice, pause, fresh restart and wall contact', () => {
  const { shift, visit, bus, controls, player } = run(true);
  shift.fixedUpdate(100);
  assert.equal(shift.order.phase, 'shelf');
  visit('shelf');
  controls.active = false;
  const elapsed = shift.order.elapsed;
  bus.emit('action', 'scan');
  shift.fixedUpdate(10);
  assert.equal(shift.order.elapsed, elapsed);
  assert.equal(shift.pending, false);
  player.z = display.minZ - PLAYER.halfWidth - 0.001;
  shift.start(false);
  assert.equal(shift.order.elapsed, 0);
  assert.equal(shift.order.phase, 'shelf');
  assert.ok(shift.path.length);
});

test('the directory blocks hidden scans and clears queued scans while the order clock runs', () => {
  let directory = false;
  const { shift, bus, player } = run(false, () => !directory);
  bus.on('action', action => { if (action === 'toggleView') directory = !directory; });
  Object.assign(player, approach('shelf'), { yaw: Math.PI });
  assert.equal(scanTarget(player, world.solids), 'shelf');
  bus.emit('action', 'scan');
  bus.emit('action', 'toggleView');
  shift.fixedUpdate(1);
  assert.equal(shift.order.phase, 'shelf');
  bus.emit('action', 'scan');
  shift.fixedUpdate(1);
  assert.equal(shift.order.elapsed, 2);
  bus.emit('action', 'toggleView');
  shift.fixedUpdate(1 / 60);
  assert.equal(shift.order.phase, 'shelf');
  bus.emit('action', 'scan');
  shift.fixedUpdate(1 / 60);
  assert.equal(shift.order.phase, 'stage');
});

test('scanner needs a nearby label on the aisle side with clear sight', () => {
  const player = { x: 61.7, z: 4.5, yaw: -Math.PI / 2 };
  assert.equal(scanTarget(player, []), 'stage');
  assert.equal(scanTarget(player, world.solids), null);
  assert.equal(scanTarget({ x: 15.54, z: 8.2, yaw: 0 }, world.solids), null);
  assert.equal(scanTarget({ x: 15.54, z: 5, yaw: 0 }, world.solids), null);
  assert.equal(scanTarget({ x: 15.54, z: 3, yaw: Math.PI }, world.solids), null);
});
