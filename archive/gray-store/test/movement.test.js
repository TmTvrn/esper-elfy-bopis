import assert from 'node:assert/strict';
import test from 'node:test';
import { EventBus } from '../src/core/events.js';
import { CollisionWorld } from '../src/game/collision-world.js';
import { PLAYER, PlayerState } from '../src/game/player-state.js';
import { MovementSystem } from '../src/game/systems/movement-system.js';
import { PlayerView } from '../src/render/player-view.js';

function rig(solids = []) {
  const player = new PlayerState({ spawn: [0, 0, 0], facing_degrees: 0 });
  const input = { x: 0, z: -1 };
  const controls = { active: true, intent: () => input };
  const bus = new EventBus();
  const move = new MovementSystem({ player, controls, collision: new CollisionWorld(solids), bus });
  function tick(steps = 1, dt = 1 / 60) {
    for (let i = 0; i < steps; i++) move.fixedUpdate(dt);
  }
  return { input, player, move, bus, tick };
}

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' vs ' + b);

test('velocity builds on the first tick and stops in under a hand width', () => {
  const { input, player, tick } = rig();
  tick();
  assert.ok(-player.backSpeed > 0 && -player.backSpeed < PLAYER.walkSpeed * 0.5);
  tick(6);
  assert.ok(-player.backSpeed > PLAYER.walkSpeed * 0.95);
  const start = player.z;
  input.z = 0;
  tick(12);
  assert.ok(start - player.z > 0 && start - player.z < 0.08);
  assert.equal(player.backSpeed, 0);
});

test('the same stride covers the same distance diagonally and at different step sizes', () => {
  for (const [mode, speed] of [['run', PLAYER.runSpeed], ['precise', PLAYER.precisionSpeed]]) {
    const straight = rig(), diagonal = rig();
    straight.input[mode] = diagonal.input[mode] = true;
    diagonal.input.x = 1;
    straight.tick(60);
    diagonal.tick(120, 1 / 120);
    near(-straight.player.backSpeed, speed);
    near(-straight.player.z, Math.hypot(diagonal.player.x, diagonal.player.z));
  }
});

test('shelf contact preserves sliding without storing an impulse', () => {
  const { player, tick, input } = rig([{ minX: 0.75, maxX: 1, minY: 0, maxY: 2, minZ: -5, maxZ: 5 }]);
  input.x = 1;
  tick(60);
  near(player.x, 0.75 - PLAYER.halfWidth - 0.001);
  near(player.sideSpeed, 0);
  near(player.backSpeed, -PLAYER.walkSpeed / Math.SQRT2);
  input.x = -1;
  tick();
  assert.ok(player.x < 0.499 && player.z < -2);
});

test('pause and direct position changes clear momentum and interpolation', () => {
  const { bus, player, input, tick } = rig();
  input.turn = 1;
  tick(20);
  bus.emit('control:active', false);
  assert.equal(player.backSpeed, 0);
  assert.equal(player.yawStep, 0);
  player.x = 43;
  player.y = 7;
  player.stop();
  assert.deepEqual([player.prevX, player.prevY, player.prevZ], [43, 7, player.z]);
});

test('keyboard taps are precise, held turns speed up, pointer look is immediate', () => {
  const { input, player, tick, bus } = rig();
  const view = new PlayerView(0.5);
  input.z = 0;
  input.turn = 1;
  tick();
  const tap = player.yaw;
  assert.ok(tap > 0 && tap < 0.02);
  tick(12);
  assert.ok(player.yawStep > 2 * tap);
  const before = player.yaw;
  bus.emit('look', { dx: 50, dy: 2000 });
  view.sync(player, 0);
  near(view.object.rotation.y, before - player.yawStep - 50 * PLAYER.lookSensitivity);
  near(view.camera.rotation.x, -PLAYER.maxPitch);
  bus.emit('action', 'level');
  tick(24);
  assert.equal(player.pitch, 0);
});

test('ramp height uses the resolved position and follows rendering interpolation', () => {
  const { move, player, tick } = rig();
  const view = new PlayerView(0.5);
  move.onMove = p => { p.y = -p.z / 4; };
  tick(30);
  view.sync(player, 0.4);
  assert.ok(player.y > player.prevY);
  near(view.object.position.y, -view.object.position.z / 4);
  near(view.camera.position.y, PLAYER.eyeHeight);
});
