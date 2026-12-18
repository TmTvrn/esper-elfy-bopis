import assert from 'node:assert/strict';
import test from 'node:test';
import { layout } from '../data/layout/index.js';
import { makeRng } from '../src/core/rng.js';
import { BoxBatch, BOX_STRIDE } from '../src/world/box-batch.js';
import { buildArea } from '../src/world/build-area.js';
import { buildWorld } from '../src/world/build-world.js';
import { FixtureRegistry } from '../src/world/fixture-registry.js';
import { Frame } from '../src/world/frame.js';
import { Palette } from '../src/world/palette.js';
import { WorldBuilder } from '../src/world/world-builder.js';
import { WorldModel } from '../src/world/world-model.js';
import { hanging } from '../src/world/fixtures/hanging.js';
import { playTubes } from '../src/world/fixtures/play-tubes.js';
import { stage } from '../src/world/fixtures/stage.js';
import { stockShelf } from '../src/world/stocking/stock-shelf.js';

test('BoxBatch grows from tiny or zero capacity and clamps sizes and gray values', () => {
  const batch = new BoxBatch(0);
  batch.add(2, 4, 6, 0, 4, 2, 1.5);
  batch.add(0, 0, 0, 1, 1, 1, -0.4);
  batch.add(0, 0, 0, 1, 1, 1, NaN);
  assert.equal(batch.count, 3);
  // First box: center (1, 4, 4), size (2, MIN_SIZE=0.002, 4), gray 1.
  assert.equal(batch.data[0], 1);
  assert.equal(batch.data[1], 4);
  assert.equal(batch.data[2], 4);
  assert.equal(batch.data[3], 2);
  assert.ok(Math.abs(batch.data[4] - 0.002) < 1e-6);
  assert.equal(batch.data[5], 4);
  assert.equal(batch.data[6], 1);
  // Clamped negative and NaN grays -> 0.
  assert.equal(batch.data[BOX_STRIDE + 6], 0);
  assert.equal(batch.data[BOX_STRIDE * 2 + 6], 0);
});

test('Palette resolves numbers, named grays and lists, and throws on unknown names', () => {
  const palette = new Palette({ wall: 0.74, cars: [0.2, 0.4] });
  assert.equal(palette.gray(0.5), 0.5);
  assert.equal(palette.gray('wall'), 0.74);
  assert.deepEqual(palette.list('cars'), [0.2, 0.4]);
  assert.throws(() => palette.gray('missing'), /Unknown gray value "missing"/);
  assert.throws(() => palette.list('wall'), /Unknown gray list "wall"/);
});

test('FixtureRegistry rejects duplicate registrations and unknown lookups', () => {
  const reg = new FixtureRegistry();
  const fn = () => {};
  reg.register('test_box', fn);
  assert.equal(reg.get('test_box'), fn);
  assert.throws(() => reg.register('test_box', fn), /registered twice/);
  assert.throws(() => reg.get('missing'), /Unknown fixture type "missing"/);
});

test('Frame maps along, facing and turned axes accurately and validates directions', () => {
  const model = new WorldModel();
  const builder = new WorldBuilder(model, new Palette({ wall: 0.5 }));

  const fPlusX = Frame.along(builder, 10, 20, '+x');
  assert.equal(fPlusX.x(3, 2), 13);
  assert.equal(fPlusX.z(3, 2), 22);

  const fFacing = Frame.facing(builder, 10, 20, 4, '-z');
  assert.equal(fFacing.x(0, 1), 14);
  assert.equal(fFacing.z(0, 1), 19);

  const fTurned = fPlusX.turned(2, 0, 'left');
  assert.equal(fTurned.x(1, 0), 12);
  assert.equal(fTurned.z(1, 0), 21);

  assert.throws(() => Frame.along(builder, 0, 0, 'north'), /Unknown direction "north"/);
  assert.throws(() => Frame.facing(builder, 0, 0, 1, 'south'), /Unknown facing "south"/);
});

test('buildArea rejects unknown stock profiles and rectangular fixtures normalize swapped corners', () => {
  const makeCtx = () => {
    const model = new WorldModel();
    const palette = new Palette(layout.palette);
    return {
      model,
      b: new WorldBuilder(model, palette),
      rng: makeRng(1),
      cfg: layout.shelving,
      profiles: layout.profiles,
      ceiling: 8,
      palette,
      fixtures: new FixtureRegistry().register('noop', () => null),
    };
  };

  assert.throws(
    () => buildArea(makeCtx(), { name: 'Bad', kind: 'department', profile: 'nope', fixtures: [] }),
    /Unknown stock profile "nope"/,
  );
  assert.throws(
    () => buildArea(makeCtx(), { name: 'BadSpec', kind: 'department', fixtures: [{ type: 'noop', profile: 'nope' }] }),
    /Unknown stock profile "nope"/,
  );

  // Reversed from/to corners produce the same fixture and solid counts without NaN.
  const ctxA = makeCtx();
  const ctxB = makeCtx();
  stage(ctxA, { from: [0, 0], to: [6, 3], band: 3 });
  stage(ctxB, { from: [6, 3], to: [0, 0], band: 3 });
  assert.equal(ctxA.model.fixtures.count, ctxB.model.fixtures.count);
  assert.deepEqual(ctxA.model.solids, ctxB.model.solids);

  hanging(ctxA, { from: [1, 2], to: [3, 4], y: [4, 5] });
  hanging(ctxB, { from: [3, 4], to: [1, 2], y: [5, 4] });
  assert.equal(ctxA.model.fixtures.count, ctxB.model.fixtures.count);

  playTubes(ctxA, { from: [0, 0], to: [4.6, 4.6] });
  playTubes(ctxB, { from: [4.6, 4.6], to: [0, 0] });
  assert.equal(ctxA.model.fixtures.count, ctxB.model.fixtures.count);
  assert.throws(() => playTubes(makeCtx(), { from: [0, 0], to: [4, 4], grid: 0 }), /Invalid play_tubes grid step/);

  // Malformed zero-width/depth profile terminates cleanly without infinite loop or NaN.
  const ctxStock = makeCtx();
  const f = Frame.along(ctxStock.b, 0, 0, '+x');
  stockShelf(f, makeRng(1), {
    a0: 0, run: 2, y: 0.5, bFront: 0, into: 1, depth: 0.5, maxH: 0.4, value: 0.7,
    profile: { w: [0, 0], h: [0.1, 0.2], d: [0.1, 0.2], gap: 0, full: 1, jitter: 0 },
  });
  assert.equal(ctxStock.model.products.count, 0);
});

test('buildWorld is deterministic for the layout seed and contains only finite box data', () => {
  const a = buildWorld(layout);
  const b = buildWorld(layout);
  assert.deepEqual(a.stats, b.stats);
  assert.deepEqual(a.fixtures.data.subarray(0, a.fixtures.count * BOX_STRIDE), b.fixtures.data.subarray(0, b.fixtures.count * BOX_STRIDE));
  assert.deepEqual(a.products.data.subarray(0, a.products.count * BOX_STRIDE), b.products.data.subarray(0, b.products.count * BOX_STRIDE));
  for (let i = 0; i < a.fixtures.count * BOX_STRIDE; i++) assert.ok(Number.isFinite(a.fixtures.data[i]));
  for (let i = 0; i < a.products.count * BOX_STRIDE; i++) assert.ok(Number.isFinite(a.products.data[i]));
});
