import assert from 'node:assert/strict'
import test from 'node:test'
import { EventBus } from '../event-bus.mjs'
import { makeRng } from '../seeded-rng.mjs'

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
