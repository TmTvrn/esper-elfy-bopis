// Route planner on the real layout. Run with: node --test test/
import assert from 'node:assert/strict';
import test from 'node:test';
import { layout } from '../data/layout/index.js';
import { buildWorld } from '../src/world/build-world.js';
import { CollisionWorld } from '../src/game/collision-world.js';
import { PLAYER } from '../src/game/player-state.js';
import { createRoutePlanner } from '../src/game/route.js';

const world = buildWorld(layout);
const route = createRoutePlanner(world);
const STOPS = [{ x: 15, z: -8 }, { x: 15, z: 6 }, { x: 35, z: 51.4 }, { x: 63.4, z: 6.1 }, { x: 71, z: -1 }];

// Walk the route with the game's own collision and check the body never gets stuck.
function walk(from, pts) {
  const body = { x: from.x, y: 0, z: from.z };
  const collision = new CollisionWorld(world.solids);
  for (const p of pts) {
    for (let i = 0; i < 2000 && Math.hypot(p.x - body.x, p.z - body.z) > 1e-3; i++) {
      const d = Math.hypot(p.x - body.x, p.z - body.z), s = Math.min(d, 0.1) / d;
      const bx = body.x, bz = body.z;
      collision.slide(body, (p.x - bx) * s, (p.z - bz) * s, PLAYER.halfWidth, PLAYER.height);
      assert.ok(Math.hypot(body.x - bx, body.z - bz) > 1e-4, `stuck at ${body.x.toFixed(2)}, ${body.z.toFixed(2)}`);
    }
  }
  return body;
}

test('visits every stop of the drive-up run, through doorways and around shelving', () => {
  for (let k = 1; k < STOPS.length; k++) {
    const from = STOPS[k - 1], to = STOPS[k];
    const t = performance.now();
    const pts = route(from, to);
    const ms = performance.now() - t;
    assert.ok(pts.length > 0, `no route ${k}`);
    assert.deepEqual(pts.at(-1), to, 'ends exactly at the goal');
    assert.notDeepEqual(pts[0], from, 'does not repeat the start');
    let prev = from;
    for (const p of pts) { assert.ok(route.canSee(prev.x, prev.z, p.x, p.z), 'each leg is in plain sight'); prev = p; }
    const end = walk(from, pts);
    assert.ok(Math.hypot(end.x - to.x, end.z - to.z) < 1e-3);
    console.log(`leg ${k}: ${pts.length} waypoints, ${ms.toFixed(1)} ms`);
  }
});

test('reuses the route while the player follows it, replans when they leave it', () => {
  const from = STOPS[1], to = STOPS[2];
  const first = route(from, to);
  const mid = { x: (from.x + first[0].x) / 2, z: (from.z + first[0].z) / 2 };
  let t = performance.now();
  assert.deepEqual(route(mid, to), first, 'halfway along the first leg the rest is unchanged');
  const cached = performance.now() - t;
  const along = route(first[0], to);
  assert.deepEqual(along, first.slice(1), 'standing on a waypoint drops it');
  t = performance.now();
  const off = route({ x: 76, z: 25 }, to);
  assert.ok(off.length && off.at(-1).x === to.x);
  console.log(`cached ${cached.toFixed(2)} ms, replan ${(performance.now() - t).toFixed(1)} ms`);
});

test('straight shot needs no search; blocked or impossible points give an empty route', () => {
  assert.deepEqual(route({ x: 15, z: -8 }, { x: 15, z: -4 }), [{ x: 15, z: -4 }]);
  assert.deepEqual(route({ x: 15, z: -8 }, { x: 5, z: 0 }), [], 'inside the front wall');
  assert.deepEqual(route({ x: 15, z: -8 }, { x: 500, z: 500 }), [], 'off the map');
});

test('the narrow passage behind Video Games still guides a player back out', () => {
  const goal = STOPS[1];
  for (const start of [{ x: 78.25, z: 19.751 }, { x: 79.749, z: 18.5 }]) {
    const points = route(start, goal);
    assert.ok(points.length);
    const end = walk(start, points);
    assert.ok(Math.hypot(end.x - goal.x, end.z - goal.z) < 1e-3);
  }
});
