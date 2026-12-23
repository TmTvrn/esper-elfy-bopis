import assert from 'node:assert/strict';
import test from 'node:test';
import { runGame } from '../src/run.js';
import { flashfold } from '../src/game/stations.js';

function makeElement(id = '', ownerDocument = null) {
  const listeners = new Map();
  return {
    id,
    ownerDocument,
    hidden: false,
    disabled: false,
    checked: false,
    textContent: '',
    innerHTML: '',
    className: '',
    dataset: {},
    style: {},
    classList: { toggle() {}, add() {}, remove() {} },
    addEventListener(type, fn) { listeners.set(type, [...(listeners.get(type) ?? []), fn]); },
    removeEventListener(type, fn) { listeners.set(type, (listeners.get(type) ?? []).filter((f) => f !== fn)); },
    setAttribute() {},
    removeAttribute() {},
    focus() {},
    blur() {},
    querySelector() { return makeElement('', ownerDocument); },
    querySelectorAll() { return []; },
    requestPointerLock() {},
    getBoundingClientRect() { return { left: 0, top: 0, width: 1280, height: 800 }; },
  };
}

function fakeCanvas(onCreate) {
  onCreate();
  const noop = () => {};
  const ctx = {
    fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: '', textBaseline: '',
    fillRect: noop, clearRect: noop, strokeRect: noop, fillText: noop, drawImage: noop,
    beginPath: noop, moveTo: noop, lineTo: noop, closePath: noop, fill: noop, stroke: noop,
    arc: noop, roundRect: noop, save: noop, restore: noop, translate: noop, scale: noop,
    measureText: () => ({ width: 40 }),
  };
  return { width: 0, height: 0, getContext: () => ctx };
}

async function withMinimalDom(fn) {
  const prev = {
    window: globalThis.window,
    document: globalThis.document,
    location: globalThis.location,
    localStorage: globalThis.localStorage,
    AudioContext: globalThis.AudioContext,
  };
  const elements = new Map();
  let canvasCount = 0;
  const winListeners = new Map();
  const docListeners = new Map();
  const fakeWindow = {
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 1,
    addEventListener(t, h) { winListeners.set(t, [...(winListeners.get(t) ?? []), h]); },
    removeEventListener(t, h) { winListeners.set(t, (winListeners.get(t) ?? []).filter((f) => f !== h)); },
  };
  const fakeDocument = {
    defaultView: fakeWindow,
    pointerLockElement: null,
    fullscreenElement: null,
    fullscreenEnabled: false,
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, makeElement(id, fakeDocument));
      return elements.get(id);
    },
    querySelector: () => null,
    createElement: (tag) => (tag === 'canvas' ? fakeCanvas(() => { canvasCount++; }) : makeElement(tag, fakeDocument)),
    addEventListener(t, h) { docListeners.set(t, [...(docListeners.get(t) ?? []), h]); },
    removeEventListener(t, h) { docListeners.set(t, (docListeners.get(t) ?? []).filter((f) => f !== h)); },
    exitPointerLock() {},
  };
  globalThis.window = fakeWindow;
  globalThis.document = fakeDocument;
  globalThis.location = { search: '' };
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  delete globalThis.AudioContext;

  const world = {
    sky: 0.9,
    lights: { ambient: 0.7, sun: 0.3, sun_angle_degrees: [45, 30], fill: 0.1, fill_angle_degrees: [20, -120] },
    fixtures: [],
    products: [],
    specials: [],
    solids: [],
    zones: [],
    stats: { departments: 0, fixtures: 0, products: 0, solids: 0 },
  };
  let animLoop = null;
  let lastOnDeviceLost = null;
  let rendererDisposed = false;
  const createRenderer = async (_canvas, opts) => {
    lastOnDeviceLost = opts?.onDeviceLost ?? null;
    return {
      renderer: {
        setPixelRatio() {},
        setSize() {},
        setAnimationLoop(cb) { animLoop = cb; },
        render() {},
      },
      backendName: 'stub',
      dispose() { rendererDisposed = true; },
    };
  };

  try {
    return await fn({
      createRenderer,
      world,
      byId: (id) => fakeDocument.getElementById(id),
      getCanvasCount: () => canvasCount,
      getAnimLoop: () => animLoop,
      triggerDeviceLost: () => lastOnDeviceLost?.(),
      isRendererDisposed: () => rendererDisposed,
    });
  } finally {
    for (const [key, val] of Object.entries(prev)) {
      if (val === undefined) delete globalThis[key];
      else globalThis[key] = val;
    }
  }
}

test('W0-5 M69: runGame defers ShiftView creation until Order mode starts', async () => {
  await withMinimalDom(async ({ createRenderer, world, getCanvasCount }) => {
    let bus;
    const dispose = await runGame({
      createRenderer,
      world,
      job: flashfold,
      colorBrowse: true,
      setup(ctx) { bus = ctx.bus; },
    });
    assert.equal(getCanvasCount(), 0, 'Explore startup should not construct ShiftView canvases');
    bus.emit('start', { mode: 'browse', practice: false });
    assert.equal(getCanvasCount(), 0, 'Entering Explore browse mode should not construct ShiftView');
    bus.emit('start', { mode: 'order', practice: false });
    assert.ok(getCanvasCount() > 0, 'Starting Order mode should lazily construct ShiftView');
    dispose();
  });
});

test('W0-5 M59: onDeviceLost stops the animation loop and reports error; setup throws clean up renderer', async (t) => {
  t.mock.method(console, 'error', () => {});
  await withMinimalDom(async ({ createRenderer, world, byId, getAnimLoop, triggerDeviceLost }) => {
    const dispose = await runGame({ createRenderer, world, job: flashfold, colorBrowse: true });
    assert.equal(typeof getAnimLoop(), 'function');
    triggerDeviceLost();
    assert.equal(getAnimLoop(), null);
    assert.equal(byId('start').hidden, false);
    assert.match(byId('brief').textContent, /Graphics device was lost/);
    assert.equal(byId('browse').disabled, true);
    dispose();
  });

  await withMinimalDom(async ({ createRenderer, world, isRendererDisposed }) => {
    await assert.rejects(() => runGame({
      createRenderer,
      world,
      job: flashfold,
      setup() { throw new Error('boom'); },
    }), /boom/);
    assert.equal(isRendererDisposed(), true);
  });
});
