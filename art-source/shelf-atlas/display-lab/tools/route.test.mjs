import { stops } from '../floor/site.js';
import { tour } from '../floor/tour.js';

import assert from 'node:assert/strict';
import test from 'node:test';
import { EventBus } from '../../../../archive/gray-store/src/core/events.js';
import { CollisionWorld } from '../../../../archive/gray-store/src/game/collision-world.js';
import { PLAYER, PlayerState } from '../../../../archive/gray-store/src/game/player-state.js';
import { approach, distance, scanTarget } from '../../../../archive/gray-store/src/game/stations.js';
import { MovementSystem } from '../../../../archive/gray-store/src/game/systems/movement-system.js';
import { ShiftSystem } from '../../../../archive/gray-store/src/game/systems/shift-system.js';
import { buildFloor, exhibits, SPAWN, viewPoint } from '../floor/plan.js';
import { maxGrade,rampPoint } from '../floor/curve.js';
import { STEP, ramps, run, rampAt } from '../floor/levels.js';

const { world, bays, job } = buildFloor();
const solids = [...world.solids, job.display].map(s => ({ ...s }));
const collision = new CollisionWorld(solids);

function walkFromEntrance() {
  const bus = new EventBus(), player = new PlayerState(SPAWN);
  const controls = { active: true, intent: () => ({ x: 0, z: -1, run: true }) };
  const move = new MovementSystem({ player, controls, collision, bus, onMove: world.onMove });
  const shift = new ShiftSystem({ world: { solids }, player, controls, bus, job });
  const landings = [player.y];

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
        // Vertical travel is continuous and only the ramps cross the atrium.
        const rise = Math.abs(player.y - player.prevY);
        assert.ok(rise <= PLAYER.runSpeed * dt * maxGrade + 1e-7, 'vertical jump on route to ' + name);
        if (player.y > 0 && Math.abs(player.x) < 10.8 && player.z > 6 && player.z < 26) {
          const deck=player.y===STEP && Math.abs(player.x)<=2.00001 && player.z>=23.15;
          assert.ok(rampAt(player)||deck, 'walked over the open well toward ' + name);
        }
        if (player.y % STEP === 0 && player.y !== landings.at(-1)) landings.push(player.y);
        if (shift.active && !shift.path.length) assert.fail('lost guidance at ' + [player.x, player.y, player.z]);
      }
      assert.ok(Math.abs(player.y - point.y) < 0.001, 'wrong level at waypoint to ' + name);
    }
    assert.ok(distance(player, goal) < 0.001, 'missed ' + name);
    assert.ok(Math.abs(player.y - (goal.y ?? 0)) < 0.001, 'wrong level at ' + name);
  }

  function scan(id) {
    walk(approach(id, job.stations), id);
    const { nx, nz } = job.stations[id];
    player.yaw = Math.atan2(nx, nz);
    assert.equal(scanTarget(player, solids, job.stations), id);
    bus.emit('action', 'scan');
    shift.fixedUpdate(1 / 60);
  }
  return { bus, shift, player, move, walk, scan, landings };
}

test('Explore shortcuts place the player clear of every display and exhibit', () => {
  const hall = new CollisionWorld(world.solids.map(s => ({...s})));
  for (const bay of bays) {
    const position = viewPoint(bay);
    hall.slide(position, 0, 0, PLAYER.halfWidth, PLAYER.height);
    assert.deepEqual(position, viewPoint(bay), bay.id);
  }
});

test('walk all 47 displays on three floors with the order fixture in place', () => {
  assert.equal(bays.length, 47);
  assert.equal(new Set(bays.map(b => b.id)).size, 47);
  const { walk, landings } = walkFromEntrance();
  for (const bay of bays) walk(viewPoint(bay, 2.12), 'display ' + bay.id);
  assert.deepEqual(landings, [0, STEP, 2 * STEP]);
});

for (const key of ['rail', 'fort']) {
  const { title, x, y, z } = exhibits.find(e => e.name === key);
  test(`walk straight under ${title} in both directions`, () => {
    const { walk, player, move } = walkFromEntrance();
    const clearance = 1.75; // Beyond both support shelves, including the player's width.
    walk({ x, y, z: z - clearance }, title);
    // Hold forward through the opening so routing around a blocked bridge cannot pass.
    for (const direction of [1, -1]) {
      player.yaw = direction > 0 ? Math.PI : 0;
      for (let i = 0; i < 60 && direction * (player.z - z) < clearance; i++) {
        move.fixedUpdate(1 / 60);
        assert.ok(Math.abs(player.x - x) < 0.001, 'pushed sideways under ' + title);
        assert.equal(player.y, y, 'changed floors under ' + title);
      }
      assert.ok(direction * (player.z - z) >= clearance, 'blocked under ' + title);
    }
  });
}

test('directions remain available across the entrance and exit of each ramp', () => {
  const { shift } = walkFromEntrance();
  for (const r of ramps) {
    const before = r.i ? {...r.low,x:-1.93} : {...r.low,z:5.93};
    const after = r.i ? {...r.high,z:5.93} : {...r.high,x:1.93};
    for (const p of [before, after]) {
      for (const id of ['shelf', 'stage']) {
        assert.ok(shift.route(p, approach(id, job.stations)).length, 'missing route to ' + id + ' at ' + [p.x, p.y, p.z]);
      }
    }
  }
});

test('running sideways into the balcony and ramp rails keeps both feet on the surface', () => {
  const { player, move } = walkFromEntrance();
  for (const r of ramps) {
    for (const sign of [-1, 1]) {
      const mid=rampPoint(r.i,r.i?run-10:10);
      for (const [x, y] of [[sign * 13, r.high.y], [mid.x,mid.y]]) {
        Object.assign(player, new PlayerState({ spawn: [x, y, 16], facing_degrees: sign * 90 }));
        for (let i = 0; i < 60; i++) move.fixedUpdate(1 / 60);
        assert.equal(player.y, y);
        if (x === r.x) assert.equal(rampAt(player), r);
        else assert.ok(Math.abs(player.x) > 10.8);
      }
    }
  }
});

test('the scanner ignores an identical position on a different floor', () => {
  for (const [id, station] of Object.entries(job.stations)) {
    const face = { ...approach(id, job.stations), yaw: Math.atan2(station.nx, station.nz) };
    assert.equal(scanTarget(face, solids, job.stations), id);
    for (const y of [0, STEP, 2 * STEP]) {
      if (y === (face.y ?? 0)) continue;
      assert.equal(scanTarget({ ...face, y }, solids, job.stations), null, id);
    }
  }
});

for (const lose of [false, true]) {
  test('walk order 4472 to handoff via ' + (lose ? 'reserve' : 'the shelf'), t => {
    const { bus, shift, scan, landings } = walkFromEntrance();
    let deliveries = 0;
    bus.on('delivered', () => deliveries++);
    shift.start(false);
    const order = shift.order;
    assert.equal(order.raceSeconds, job.raceSeconds);
    assert.deepEqual(shift.path.at(-1), approach('shelf', job.stations));
    scan('decoy');
    assert.equal(order.mistakes, 1);
    if (lose) shift.fixedUpdate(order.raceSeconds - order.elapsed + 1 / 60);
    scan('shelf');
    const shelfTime = order.elapsed;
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
    assert.deepEqual(landings, [0, STEP, 2 * STEP, STEP, 0]);
    assert.ok(order.pickupElapsed > 0 && order.pickupElapsed < order.pickupSeconds);
    assert.equal(deliveries, 1);
    t.diagnostic(`Shelf ${shelfTime.toFixed(2)} s, handoff ${order.elapsed.toFixed(2)} s, curbside ${order.pickupElapsed.toFixed(2)} s`);
  });
}

test('guidance dots stay on the walking surface, including both ramp transitions', () => {
  const {shift, player}=walkFromEntrance();
  const shelf=approach('shelf',job.stations);
  for (const [from,to] of [[player,shelf],[shelf,approach('stage',job.stations)]]) {
    let a=from;
    for (const b of shift.route(from,to)) {
      for (let i=1;i<25;i++) {
        const p={};
        for (const key of ['x','y','z']) p[key]=a[key]+(b[key]-a[key])*i/25;
        const height=p.y;
        world.onMove(p);
        assert.ok(Math.abs(p.y-height)<.001);
      }
      a=b;
    }
  }
});

test('walk the showroom tour, grounds and crew stops and return to the lobby', () => {
  const {walk} = walkFromEntrance();
  for (const e of exhibits) {
    assert.ok(tour.some(p => p.key === 'island-' + e.name), 'missing tour stop for ' + e.title);
  }
  for (const p of [...tour, ...stops]) {
    const start = {x:p.x,y:p.y ?? 0,z:p.z};
    const end = {...start};
    collision.slide(end,0,0,PLAYER.halfWidth,PLAYER.height);
    assert.deepEqual(end,start,p.name);
    walk(start,p.name);
  }
  walk({x:0,y:0,z:1.6},'lobby');
});
