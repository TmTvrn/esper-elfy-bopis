import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Order } from '../src/game/order.js';

const START = { phase: 'shelf', elapsed: 0, pickupElapsed: 0, shopperWon: false, mistakes: 0 };
const state = (o) => ({
  phase: o.phase, elapsed: o.elapsed, pickupElapsed: o.pickupElapsed,
  shopperWon: o.shopperWon, mistakes: o.mistakes,
});
const ticks = (o, dt, n) => { for (let i = 0; i < n; i++) o.tick(dt); };

test('defaults and constructor options', () => {
  const o = new Order();
  assert.equal(o.raceSeconds, 12);
  assert.equal(o.pickupSeconds, 30);
  assert.deepEqual(state(o), START);
  const c = new Order({ raceSeconds: 4, pickupSeconds: 8 });
  assert.equal(c.raceSeconds, 4);
  assert.equal(c.pickupSeconds, 8);
  assert.equal(new Order({ raceSeconds: 5 }).pickupSeconds, 30);
});

test('happy path: shelf -> stage -> bay -> complete', () => {
  const o = new Order();
  o.tick(1);
  assert.equal(o.scan('shelf'), 'correct');
  assert.equal(o.phase, 'stage');
  assert.equal(o.scan('stage'), 'correct');
  assert.equal(o.phase, 'bay');
  o.tick(2);
  assert.equal(o.scan('bay'), 'complete');
  assert.deepEqual(state(o), { phase: 'complete', elapsed: 3, pickupElapsed: 2, shopperWon: false, mistakes: 0 });
});

test('correct early shelf scan prevents the shopper, even after raceSeconds', () => {
  const o = new Order({ raceSeconds: 4 });
  o.tick(1);
  assert.equal(o.scan('shelf'), 'correct');
  ticks(o, 1, 10);
  assert.equal(o.shopperWon, false);
  assert.equal(o.phase, 'stage');
});

test('shopper takes the last unit at raceSeconds only while in shelf phase', () => {
  const o = new Order({ raceSeconds: 4 });
  ticks(o, 1, 3);
  assert.equal(o.shopperWon, false);
  assert.equal(o.phase, 'shelf');
  o.tick(2); // overshoots the boundary
  assert.equal(o.shopperWon, true);
  assert.equal(o.phase, 'reserve');
  assert.equal(o.scan('reserve'), 'correct');
  assert.equal(o.phase, 'stage');
  ticks(o, 1, 5);
  assert.equal(o.phase, 'stage');
});

test('boundary: tick landing exactly on raceSeconds counts for the shopper', () => {
  const o = new Order({ raceSeconds: 4 });
  ticks(o, 0.5, 8);
  assert.equal(o.elapsed, 4);
  assert.equal(o.shopperWon, true);
  assert.equal(o.phase, 'reserve');
  // scan arrives after that tick but before any further tick: too late
  assert.equal(o.scan('shelf'), 'empty');
  assert.equal(o.phase, 'reserve');
  assert.equal(o.mistakes, 0);
});

test('boundary: a scan just before the boundary wins', () => {
  const o = new Order({ raceSeconds: 4 });
  ticks(o, 0.25, 15); // 3.75
  assert.equal(o.scan('shelf'), 'correct');
  o.tick(0.25); // reaches 4
  assert.equal(o.shopperWon, false);
  assert.equal(o.phase, 'stage');
});

test('scan applies the race check before handling', () => {
  const o = new Order({ raceSeconds: 8 });
  o.tick(4);
  o.raceSeconds = 4; // boundary already reached, no tick since
  assert.equal(o.scan('shelf'), 'empty');
  assert.equal(o.shopperWon, true);
  assert.equal(o.phase, 'reserve');
});

test("'empty' on shelf after loss, no penalty, repeatable", () => {
  const o = new Order({ raceSeconds: 1 });
  o.tick(1);
  assert.equal(o.scan('shelf'), 'empty');
  assert.equal(o.scan('shelf'), 'empty');
  assert.equal(o.mistakes, 0);
  assert.equal(o.phase, 'reserve');
  o.scan('reserve');
  assert.equal(o.scan('shelf'), 'empty'); // still lost, still no penalty
  assert.equal(o.mistakes, 0);
  assert.equal(o.phase, 'stage');
});

test('early reserve is ignored and not penalized', () => {
  const o = new Order();
  assert.equal(o.scan('reserve'), 'ignored');
  assert.deepEqual(state(o), START);
  o.scan('shelf');
  assert.equal(o.scan('reserve'), 'ignored');
  assert.equal(o.phase, 'stage');
  assert.equal(o.mistakes, 0);
});

test('decoy is penalized only in shelf phase', () => {
  const o = new Order({ raceSeconds: 1 });
  assert.equal(o.scan('decoy'), 'wrong');
  assert.equal(o.scan('decoy'), 'wrong');
  assert.equal(o.mistakes, 2);
  assert.equal(o.phase, 'shelf');
  o.tick(1); // reserve
  assert.equal(o.scan('decoy'), 'ignored');
  o.scan('reserve'); // stage
  assert.equal(o.scan('decoy'), 'ignored');
  o.scan('stage'); // bay
  assert.equal(o.scan('decoy'), 'ignored');
  assert.equal(o.mistakes, 2);
  assert.equal(o.phase, 'bay');
});

test('wrongBay is penalized only in bay phase', () => {
  const o = new Order({ raceSeconds: 1 });
  assert.equal(o.scan('wrongBay'), 'ignored'); // shelf
  o.tick(1);
  assert.equal(o.scan('wrongBay'), 'ignored'); // reserve
  o.scan('reserve');
  assert.equal(o.scan('wrongBay'), 'ignored'); // stage
  assert.equal(o.mistakes, 0);
  o.scan('stage');
  assert.equal(o.scan('wrongBay'), 'wrong');
  assert.equal(o.mistakes, 1);
  assert.equal(o.phase, 'bay');
});

test('out-of-order scans never advance', () => {
  const o = new Order();
  assert.equal(o.scan('stage'), 'ignored');
  assert.equal(o.scan('bay'), 'ignored');
  assert.deepEqual(state(o), START);
  o.scan('shelf');
  assert.equal(o.scan('bay'), 'ignored');
  assert.equal(o.scan('shelf'), 'ignored'); // already picked, shopper never won
  assert.equal(o.phase, 'stage');
  o.scan('stage');
  assert.equal(o.scan('stage'), 'ignored');
  assert.equal(o.scan('shelf'), 'ignored');
  assert.equal(o.phase, 'bay');
  assert.equal(o.mistakes, 0);
});

test('stage starts the curbside clock; it runs only in bay', () => {
  const o = new Order({ raceSeconds: 2 });
  o.tick(4); // shopper wins, reserve
  o.scan('reserve');
  o.tick(1); // stage
  assert.equal(o.pickupElapsed, 0);
  o.scan('stage');
  assert.equal(o.pickupElapsed, 0);
  o.tick(0.5);
  o.tick(0.25);
  assert.equal(o.pickupElapsed, 0.75);
  assert.equal(o.elapsed, 5.75);
});

test('late pickup is allowed and pickupElapsed is kept', () => {
  const o = new Order({ pickupSeconds: 2 });
  o.scan('shelf');
  o.scan('stage');
  o.tick(4);
  assert.equal(o.pickupElapsed, 4);
  assert.equal(o.phase, 'bay');
  assert.equal(o.scan('bay'), 'complete');
  assert.equal(o.pickupElapsed, 4);
});

test('pause: no ticks means nothing changes', () => {
  const o = new Order({ raceSeconds: 4 });
  o.tick(2);
  const before = state(o);
  assert.deepEqual(state(o), before);
  o.tick(2);
  assert.equal(o.shopperWon, true);
});

test('non-positive, NaN and infinite dt are ignored', () => {
  const o = new Order({ raceSeconds: 4 });
  o.tick(1);
  for (const dt of [0, -1, -0.5, NaN, Infinity, -Infinity, undefined, '1']) o.tick(dt);
  assert.deepEqual(state(o), { ...START, elapsed: 1 });
  o.scan('shelf');
  o.scan('stage');
  o.tick(NaN);
  o.tick(-2);
  assert.equal(o.pickupElapsed, 0);
});

test('frozen after completion: ticks change nothing', () => {
  const o = new Order({ raceSeconds: 4 });
  o.scan('shelf');
  o.scan('stage');
  o.tick(1);
  o.scan('bay');
  const done = state(o);
  ticks(o, 4, 5);
  assert.deepEqual(state(o), done);
  assert.equal(o.shopperWon, false);
});

test("'complete' once, then every scan is ignored", () => {
  const o = new Order();
  o.scan('decoy');
  o.scan('shelf');
  o.scan('stage');
  o.scan('wrongBay');
  assert.equal(o.mistakes, 2);
  assert.equal(o.scan('bay'), 'complete');
  const done = state(o);
  for (const id of ['bay', 'bay', 'shelf', 'decoy', 'reserve', 'stage', 'wrongBay', 'nope']) {
    assert.equal(o.scan(id), 'ignored');
  }
  assert.deepEqual(state(o), done);
});

test('unknown ids are ignored', () => {
  const o = new Order();
  for (const id of ['nope', '', undefined, null, 42, 'SHELF']) {
    assert.equal(o.scan(id), 'ignored');
  }
  assert.deepEqual(state(o), START);
});

test('reset restores the start state and keeps custom seconds', () => {
  const o = new Order({ raceSeconds: 2, pickupSeconds: 6 });
  o.scan('decoy');
  o.tick(2);
  o.scan('reserve');
  o.scan('stage');
  o.tick(1);
  o.scan('bay');
  o.reset();
  assert.deepEqual(state(o), START);
  assert.equal(o.raceSeconds, 2);
  assert.equal(o.pickupSeconds, 6);
  o.tick(2); // race works again after reset
  assert.equal(o.shopperWon, true);
});
