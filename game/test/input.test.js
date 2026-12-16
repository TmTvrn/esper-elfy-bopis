import assert from 'node:assert/strict';
import test from 'node:test';
import { EventBus } from '../src/core/events.js';
import { BINDINGS } from '../src/input/bindings.js';
import { Controls } from '../src/input/controls.js';
import { Keyboard } from '../src/input/keyboard.js';
import { PointerLook } from '../src/input/pointer-look.js';

function fire(target, type, fields = {}) {
  const event = new Event(type, { cancelable: true });
  for (const [name, value] of Object.entries(fields)) Object.defineProperty(event, name, { value });
  return target.dispatchEvent(event);
}

function rig(storage = new Map()) {
  const win = new EventTarget(), doc = new EventTarget(), canvas = new EventTarget();
  win.localStorage = { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) };
  canvas.ownerDocument = doc;
  doc.defaultView = win;
  doc.exitPointerLock = () => { doc.pointerLockElement = null; fire(doc, 'pointerlockchange'); };
  const bus = new EventBus();
  const keys = new Keyboard(win, BINDINGS, bus);
  const pointer = new PointerLook(canvas, bus), controls = new Controls(keys, pointer);
  const moves = [], actions = [], active = [];
  bus.on('look', event => moves.push(event));
  bus.on('action', event => actions.push(event));
  bus.on('control:active', event => active.push(event));
  const press = code => fire(win, 'keydown', { code });
  return { canvas, doc, win, pointer, controls, moves, actions, active, press };
}

test('click scans, a drag only looks, trackpad pan works and pinch zoom is untouched', () => {
  const { pointer, canvas, doc, moves, actions } = rig();
  pointer.capture(); // missing pointer lock API
  const down = () => fire(canvas, 'mousedown', { clientX: 20, clientY: 10, button: 0 });
  const up = () => fire(doc, 'mouseup', { target: canvas, button: 0 });
  down();
  up();
  down();
  fire(doc, 'mousemove', { clientX: 32, clientY: 20, buttons: 1 });
  up();
  assert.equal(fire(canvas, 'wheel', { deltaX: 3, deltaY: -1, deltaMode: 1 }), false);
  assert.equal(fire(canvas, 'wheel', { ctrlKey: true, deltaX: 10, deltaY: 10 }), true);
  assert.deepEqual(moves, [{ dx: 12, dy: 10 }, { dx: 48, dy: -16 }]);
  assert.deepEqual(actions, ['scan']);
});

test('locked look stops on blur, clears held keys and announces pause once', () => {
  const { pointer, canvas, doc, win, controls, moves, actions, active, press } = rig();
  canvas.requestPointerLock = () => { doc.pointerLockElement = canvas; fire(doc, 'pointerlockchange'); };
  assert.equal(press('Space'), true);
  pointer.capture();
  press('KeyW');
  press('KeyZ');
  press('KeyI');
  assert.equal(controls.intent().precise, true);
  assert.equal(controls.intent().tilt, 1);
  assert.equal(press('Space'), false);
  fire(canvas, 'mousedown', { button: 0 });
  fire(doc, 'mousemove', { movementX: 50, movementY: 3 });
  fire(win, 'blur');
  fire(doc, 'mousemove', { movementX: 8, movementY: 5 });
  assert.deepEqual(moves, [{ dx: 50, dy: 3 }]);
  assert.deepEqual(actions, ['scan', 'scan']);
  assert.deepEqual(active, [true, false]);
  assert.equal(controls.active, false);
  assert.equal(controls.intent().z, 0);
});

test('a delayed pointer lock rejection cannot reopen a paused session', async () => {
  const { pointer, canvas, win, active } = rig();
  canvas.requestPointerLock = () => Promise.reject(Error('unavailable'));
  pointer.capture();
  fire(win, 'blur');
  await Promise.resolve();
  assert.deepEqual(active, [false]);
  assert.equal(pointer.active, false);
});

test('sensitivity stays within bounds and persists across sessions', () => {
  const storage = new Map();
  const { pointer, press } = rig(storage);
  pointer.capture();
  for (let i = 0; i < 20; i++) press('Equal');
  assert.equal(pointer.percent, 200);
  for (let i = 0; i < 20; i++) press('Minus');
  assert.equal(rig(storage).pointer.percent, 40);
});
