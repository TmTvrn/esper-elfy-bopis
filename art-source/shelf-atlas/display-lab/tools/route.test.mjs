import assert from 'node:assert/strict';
import test from 'node:test';
import { layout } from '../../../../game/data/layout/index.js';
import { EventBus } from '../../../../game/src/core/events.js';
import { CollisionWorld } from '../../../../game/src/game/collision-world.js';
import { PLAYER, PlayerState } from '../../../../game/src/game/player-state.js';
import { approach, distance, scanTarget } from '../../../../game/src/game/stations.js';
import { MovementSystem } from '../../../../game/src/game/systems/movement-system.js';
import { ShiftSystem } from '../../../../game/src/game/systems/shift-system.js';
import { buildFloor } from '../floor/plan.js';

const { world, bays, job } = buildFloor();
const solids = [...world.solids, job.display].map(s => ({ ...s }));
const collision = new CollisionWorld(solids);

function walkFromEntrance() {
  const bus = new EventBus(), player = new PlayerState(layout.player);
  const controls = { active: true, intent: () => ({ x: 0, z: -1, run: true }) };
  const move = new MovementSystem({ player, controls, collision, bus });
  const shift = new ShiftSystem({ world: { solids }, player, controls, bus, job });

  function walk(goal, name) {
    const path = shift.route(player, goal);
    assert.ok(path.length, 'no route to ' + name);
    for (const point of path) {
      for (let steps = 0; distance(player, point) > 0.0001; steps++) {
        assert.ok(steps < 1500, 'blocked walking to ' + name);
        player.yaw = Math.atan2(player.x - point.x, player.z - point.z);
        const dt = Math.min(1 / 60, distance(player, point) / PLAYER.runSpeed);
        move.fixedUpdate(dt);
        shift.fixedUpdate(dt);
      }
    }
    assert.ok(distance(player, goal) < 0.001, 'missed ' + name);
  }

  function scan(id) {
    walk(approach(id, job.stations), id);
    const { nx, nz } = job.stations[id];
    player.yaw = Math.atan2(nx, nz);
    assert.equal(scanTarget(player, solids, job.stations), id);
    bus.emit('action', 'scan');
    shift.fixedUpdate(1 / 60);
  }
  return { bus, shift, walk, scan };
}

test('walk to the center of every display with the order fixture in place', () => {
  assert.equal(bays.length, 24);
  assert.equal(new Set(bays.map(b => b.id)).size, 24);
  const { walk } = walkFromEntrance();
  for (const { id, x, z, ry } of bays) {
    walk({ x: x + 2.15 * Math.sin(ry), z: z + 2.15 * Math.cos(ry) }, 'display ' + id);
  }
});

for (const lose of [false, true]) {
  test('walk order 4472 to handoff via ' + (lose ? 'reserve' : 'the shelf'), () => {
    const { bus, shift, scan } = walkFromEntrance();
    let deliveries = 0;
    bus.on('delivered', () => deliveries++);
    shift.start(false);
    const order = shift.order;
    assert.equal(order.raceSeconds, 18);
    assert.deepEqual(shift.path.at(-1), approach('shelf', job.stations));
    scan('decoy');
    assert.equal(order.mistakes, 1);
    if (lose) shift.fixedUpdate(job.raceSeconds);
    scan('shelf');
    assert.equal(order.shopperWon, lose);
    if (lose) {
      assert.equal(order.phase, 'reserve');
      scan('reserve');
    }
    assert.equal(order.phase, 'stage');
    scan('stage');
    assert.equal(order.phase, 'bay');
    scan('wrongBay');
    assert.equal(order.mistakes, 2);
    scan('bay');
    assert.equal(order.phase, 'complete');
    assert.ok(order.pickupElapsed > 0 && order.pickupElapsed < order.pickupSeconds);
    assert.equal(deliveries, 1);
  });
}
