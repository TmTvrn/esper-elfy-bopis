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

test('free mouse look works without a button when the browser has no pointer lock API', () => {
  const { pointer, canvas, doc, moves, actions } = rig();
  fire(doc, 'mousemove', { movementX: 12, movementY: 9 });
  pointer.capture();
  fire(doc, 'mousemove', { movementX: 21, movementY: -9, buttons: 0 });
  fire(canvas, 'mousedown', { button: 0 });
  fire(doc, 'mousemove', { movementX: 7, movementY: 6, buttons: 0 });
  assert.equal(fire(canvas, 'wheel', { deltaX: 3, deltaY: -1, deltaMode: 1 }), false);
  assert.equal(fire(canvas, 'wheel', { ctrlKey: true, deltaX: 10, deltaY: 10 }), true);
  assert.deepEqual(moves, [{ dx: 21, dy: -9 }, { dx: 7, dy: 6 }, { dx: 48, dy: -16 }]);
  assert.deepEqual(actions, ['scan']);
});

test('a rejected mouse lock allows immediate aim, retries on walking and never double-starts', async () => {
  const { pointer, canvas, doc, moves, actions, active, press } = rig();
  let count = 0;
  canvas.requestPointerLock = () => {
    if (++count === 1) return Promise.reject(new DOMException('No focus', 'WrongDocumentError'));
    doc.pointerLockElement = canvas;
    fire(doc, 'pointerlockchange');
  };
  pointer.capture();
  await Promise.resolve();
  fire(doc, 'pointerlockerror');
  fire(doc, 'mousemove', { buttons: 0, movementX: 2, movementY: -4 });
  press('KeyW');
  assert.equal(pointer.locked, true);
  fire(doc, 'mousemove', { buttons: 0, movementX: 54, movementY: 7 });
  fire(canvas, 'mousedown', { button: 0 });
  assert.equal(count, 2);
  assert.deepEqual(active, [true]);
  assert.deepEqual(actions, ['scan']);
  assert.deepEqual(moves, [{ dx: 2, dy: -4 }, { dx: 54, dy: 7 }]);
});

test('coordinate-only mouse input resets when leaving, pausing or resuming', () => {
  const { pointer, canvas, doc, moves, press } = rig();
  const move = (clientX, clientY) => fire(doc, 'mousemove', { clientX, clientY, buttons: 0 });
  canvas.requestPointerLock = () => fire(doc, 'pointerlockerror');
  pointer.capture();
  move(20, 10);
  move(32, 20);
  fire(canvas, 'mouseleave');
  move(500, 500);
  press('Escape');
  move(300, 400);
  pointer.capture();
  move(100, 180);
  move(95, 187);
  assert.deepEqual(moves, [{ dx: 12, dy: 10 }, { dx: -5, dy: 7 }]);
});

test('edges never spin the camera and crossing out and back cannot teleport the aim', () => {
  const { pointer, win, doc, canvas, controls, moves } = rig();
  Object.assign(win, { innerWidth: 1200, innerHeight: 800 });
  pointer.capture();
  const move = (clientX, clientY) => fire(doc, 'mousemove', { clientX, clientY, buttons: 0 });
  move(1198, 5);
  assert.equal(controls.intent().turn, 0);
  assert.equal(controls.intent().tilt, 0);
  fire(canvas, 'mouseleave');
  fire(doc, 'mousemove', { clientX: 1, clientY: 400, movementX: -1197, movementY: 395 });
  move(7, 404);
  fire(win, 'resize');
  move(1000, 500);
  assert.deepEqual(moves, [{ dx: 6, dy: 4 }]);
  assert.equal(controls.intent().turn, 0);
  pointer.release();
  pointer.capture();
  assert.equal(controls.intent().turn, 0);
});

test('P can retry capture after denial without restarting, scanning or causing a center jump', () => {
  const { pointer, canvas, doc, active, press, moves, actions } = rig();
  let attempts = 0;
  canvas.requestPointerLock = () => {
    if (++attempts < 3) return fire(doc, 'pointerlockerror');
    doc.pointerLockElement = canvas;
    fire(doc, 'pointerlockchange');
  };
  pointer.capture();
  press('KeyW');
  press('KeyD');
  assert.equal(attempts, 2);
  press('KeyP');
  assert.equal(pointer.locked, true);
  fire(doc, 'mousemove', { movementX: 840, movementY: -350 });
  fire(doc, 'mousemove', { movementX: 20, movementY: 3 });
  assert.deepEqual(moves, [{ dx: 20, dy: 3 }]);
  assert.deepEqual(actions, ['captureMouse']);
  assert.deepEqual(active, [true]);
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

// W0 M03: players keep this exact key and value format. A rename needs a
// read-old/write-new migration.
test('look sensitivity is saved as a whole-number string under bopis.lookPercent', () => {
  const storage = new Map();
  const { pointer, press } = rig(storage);
  pointer.capture();
  press('Equal');
  assert.deepEqual([...storage], [['bopis.lookPercent', '110']]);
  for (const [saved, loaded] of [['150', 150], ['40', 40], ['200', 200], ['39', 100], ['201', 100], ['abc', 100]]) {
    assert.equal(rig(new Map([['bopis.lookPercent', saved]])).pointer.percent, loaded, saved);
  }
  assert.equal(rig(new Map([['lookPercent', '150']])).pointer.percent, 100);
});

test('opting into touch leaves the pointer free and skips synthetic scans', () => {
  const { pointer, controls, canvas, doc, win, active, moves, actions, press } = rig();
  let locks = 0;
  canvas.requestPointerLock = () => { locks++; fire(doc, 'pointerlockerror'); };
  pointer.preferTouch = true;
  pointer.capture();
  pointer.capture();
  assert.equal(pointer.mode, 'touch');
  assert.equal(controls.active, true);
  fire(canvas, 'mousedown', { button: 0 });
  fire(doc, 'mousemove', { movementX: 6, movementY: 5 });
  pointer.look(32, -9);
  assert.deepEqual(moves, [{ dx: 32, dy: -9 }]);
  assert.deepEqual(actions, []);
  controls.stick.x = 0.2;
  controls.stick.z = -0.7;
  assert.equal(controls.intent().x, 0.2);
  assert.equal(controls.intent().z, -0.7);
  press('KeyW');
  assert.equal(controls.intent().x, 0);
  assert.equal(controls.intent().z, -1);
  assert.equal(locks, 0);
  fire(win, 'blur');
  assert.equal(controls.intent().z, 0);
  assert.deepEqual(active, [true, false]);

  // A subsequent order starts on the regular control path.
  pointer.preferTouch = false;
  pointer.capture();
  assert.equal(locks, 1);
  assert.equal(pointer.mode, 'free');
  assert.equal(controls.intent().x, 0);
  fire(canvas, 'mousedown', { button: 0 });
  assert.deepEqual(actions, ['scan']);
});
