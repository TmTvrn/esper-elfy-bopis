import assert from 'node:assert/strict';
import test from 'node:test';
import { EventBus } from '../src/core/events.js';
import { MovementSystem } from '../src/game/systems/movement-system.js';
import { Keyboard } from '../src/input/keyboard.js';
import { BINDINGS } from '../src/input/bindings.js';
import { Controls } from '../src/input/controls.js';

test('menu keeps Tab, arrows turn without moving, pause clears held keys', () => {
  const bus = new EventBus(), target = new EventTarget();
  const keyboard = new Keyboard(target, BINDINGS, bus);
  const controls = new Controls(keyboard, { active: true, enabled: true });
  const player = { x: 0, z: 0, yaw: 0 };
  const system = new MovementSystem({ player, controls, bus });
  const press = code => target.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { code }));
  assert.equal(press('Tab'), true);
  bus.emit('control:active', true);
  assert.equal(press('Tab'), false);
  press('ArrowLeft');
  system.fixedUpdate(0.25);
  assert.ok(player.yaw > 0);
  assert.equal(player.x, 0);
  assert.equal(player.z, 0);
  press('KeyW');
  assert.equal(controls.intent().z, -1);
  bus.emit('control:active', false);
  assert.equal(controls.intent().z, 0);
  assert.equal(controls.intent().turn, 0);
});
