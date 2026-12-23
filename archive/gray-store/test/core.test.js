import assert from 'node:assert/strict';
import test from 'node:test';
import { EventBus } from '../src/core/events.js';
import { rectFrom, unionRect } from '../src/core/rect.js';
import { makeRng } from '../src/core/rng.js';
import { SpatialGrid } from '../src/core/spatial-grid.js';

test('EventBus delivers payloads, supports unsubscribe, and handles mid-emit listener changes', () => {
  const bus = new EventBus();
  const seen = [];
  const offA = bus.on('ping', (v) => {
    seen.push('a:' + v);
    offA();
    bus.on('ping', (late) => seen.push('late:' + late));
  });
  bus.on('ping', (v) => seen.push('b:' + v));

  bus.emit('unregistered', 1);
  bus.emit('ping', 1);
  // Newly added listener must not run during the same emit cycle; b still runs.
  assert.deepEqual(seen, ['a:1', 'b:1']);

  bus.emit('ping', 2);
  assert.deepEqual(seen, ['a:1', 'b:1', 'b:2', 'late:2']);

  // Calling unsubscribe again is a safe no-op.
  offA();
});

test('rect helpers normalize corners and compute unions with missing inputs', () => {
  assert.deepEqual(rectFrom([5, 8], [1, 2]), { x0: 1, z0: 2, x1: 5, z1: 8 });
  assert.deepEqual(rectFrom([-3, 4], [-3, -1]), { x0: -3, z0: -1, x1: -3, z1: 4 });
  assert.equal(unionRect(null, null), null);
  assert.deepEqual(unionRect(null, [1, 2, 3, 4]), [1, 2, 3, 4]);
  assert.deepEqual(unionRect([1, 2, 3, 4], null), [1, 2, 3, 4]);
  assert.deepEqual(unionRect([1, 5, 4, 9], [-2, 6, 3, 12]), [-2, 5, 4, 12]);
});

test('makeRng is deterministic for a given seed and respects range, int and pick bounds', () => {
  const a = makeRng(417);
  const b = makeRng(417);
  for (let i = 0; i < 50; i++) {
    assert.equal(a.next(), b.next());
  }
  const c = makeRng(-1);
  const d = makeRng(0xffffffff);
  assert.equal(c.next(), d.next());

  const rng = makeRng(99);
  const choices = ['x', 'y', 'z'];
  const picked = new Set();
  for (let i = 0; i < 200; i++) {
    const f = rng.range(-2, 3);
    assert.ok(f >= -2 && f < 3);
    const n = rng.int(3, 5);
    assert.ok(Number.isInteger(n) && n >= 3 && n <= 5);
    picked.add(rng.pick(choices));
  }
  assert.deepEqual([...picked].sort(), choices);
});

test('SpatialGrid produces collision-free cell keys across negative and odd coordinates', () => {
  const grid = new SpatialGrid(4);
  const keys = new Set();
  for (let cx = -50; cx <= 50; cx++) {
    for (let cz = -50; cz <= 50; cz++) {
      const k = grid.key(cx, cz);
      assert.equal(keys.has(k), false, `key collision at (${cx}, ${cz})`);
      keys.add(k);
    }
  }
  // Regression for odd-coordinate XOR collision: (-1, 9) vs (1, -9).
  assert.notEqual(grid.key(-1, 9), grid.key(1, -9));
});

test('SpatialGrid deduplicates multi-cell items and never mutates items shared across grids', () => {
  const itemA = Object.freeze({ id: 'a', minX: -2, minZ: -2, maxX: 6, maxZ: 6 });
  const itemB = Object.freeze({ id: 'b', minX: 4, minZ: -36, maxX: 5, maxZ: -35 });
  const g1 = new SpatialGrid(4);
  const g2 = new SpatialGrid(4);

  g1.insert(itemA, itemA.minX, itemA.minZ, itemA.maxX, itemA.maxZ);
  g1.insert(itemB, itemB.minX, itemB.minZ, itemB.maxX, itemB.maxZ);
  g2.insert(itemA, itemA.minX, itemA.minZ, itemA.maxX, itemA.maxZ);

  const out1 = [];
  const out2 = [];
  assert.deepEqual(g1.query(-1, -1, 5, 5, out1), [itemA]);
  assert.deepEqual(g2.query(-1, -1, 5, 5, out2), [itemA]);
  // Querying cell (-1, 9) must not return itemB from cell (1, -9).
  assert.deepEqual(g1.query(-3.5, 36.5, -2.5, 37.5, out1), []);
  assert.equal('gridStamp' in itemA, false);
});
