import assert from 'node:assert/strict';
import test from 'node:test';
import { layout } from '../data/layout/index.js';
import { buildWorld } from '../src/world/build-world.js';
import { createWorldScene } from '../src/render/world-view.js';
import { createStoreLook } from '../src/render/store-look.js';

test('vertex tint reuses the instanced store and restores gray exploration exactly', () => {
  const world = buildWorld(layout);
  const scene = createWorldScene(world);
  const boxes = scene.getObjectByName('Products').children;
  const before = boxes.map(box => box.instanceColor);
  const look = createStoreLook(scene);
  look(true);
  assert.equal(boxes.reduce((n, box) => n + box.count, 0), world.stats.products);
  for (const box of boxes) {
    assert.ok(box.material.vertexColors);
    assert.equal(box.geometry.getAttribute('color').count, box.geometry.getAttribute('position').count);
    assert.ok(box.instanceColor.array.every(Number.isFinite));
  }
  look(false);
  boxes.forEach((box, i) => {
    assert.equal(box.instanceColor, before[i]);
    assert.equal(box.material.vertexColors, false);
  });
});
