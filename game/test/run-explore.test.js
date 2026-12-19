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
  const createRenderer = async () => ({
    renderer: {
      setPixelRatio() {},
      setSize() {},
      setAnimationLoop() {},
      render() {},
    },
    backendName: 'stub',
    dispose() {},
  });

  try {
    return await fn({
      createRenderer,
      world,
      getCanvasCount: () => canvasCount,
    });
  } finally {
    for (const [key, val] of Object.entries(prev)) {
      if (val === undefined) delete globalThis[key];
      else globalThis[key] = val;
    }
  }
}

test('W0-5 today runGame with a job eagerly builds ShiftView canvases before Order mode starts', async () => {
  await withMinimalDom(async ({ createRenderer, world, getCanvasCount }) => {
    let sceneChildren = 0;
    const dispose = await runGame({
      createRenderer,
      world,
      job: flashfold,
      colorBrowse: true,
      setup({ scene }) { sceneChildren = scene.children.length; },
    });
    assert.ok(getCanvasCount() > 0, `expected eager ShiftView canvases, got ${getCanvasCount()}`);
    assert.ok(sceneChildren > 0);
    dispose();
  });
});

test('W0-5 M69: runGame defers ShiftView creation until Order mode starts', { todo: 'M69' }, async () => {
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
