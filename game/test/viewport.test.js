import assert from 'node:assert/strict';
import test from 'node:test';
import { fitToWindow } from '../src/ui/viewport.js';

function withFakeWindow({ innerWidth = 1280, innerHeight = 800, devicePixelRatio = 2 }, fn) {
  const listeners = new Map();
  const prev = globalThis.window;
  const fakeWindow = {
    innerWidth,
    innerHeight,
    devicePixelRatio,
    addEventListener(type, handler) { listeners.set(type, [...(listeners.get(type) ?? []), handler]); },
    removeEventListener(type, handler) {
      listeners.set(type, (listeners.get(type) ?? []).filter((h) => h !== handler));
    },
    trigger(type) { for (const handler of listeners.get(type) ?? []) handler(); },
    listenerCount(type) { return (listeners.get(type) ?? []).length; },
  };
  globalThis.window = fakeWindow;
  try {
    return fn(fakeWindow);
  } finally {
    if (prev === undefined) delete globalThis.window;
    else globalThis.window = prev;
  }
}

function fakeTargets(initialRatio = 1) {
  let pixelRatio = initialRatio;
  const sizes = [];
  const aspects = [];
  return {
    renderer: {
      setPixelRatio(r) { pixelRatio = r; },
      getPixelRatio() { return pixelRatio; },
      setSize(w, h, updateStyle) { sizes.push([w, h, updateStyle]); },
    },
    cameras: { resize(aspect) { aspects.push(aspect); } },
    sizes,
    aspects,
  };
}

test('W0-1 fitToWindow caps public pixel ratio at 2, sizes renderer/cameras, and cleans up resize listener', () => {
  withFakeWindow({ innerWidth: 1200, innerHeight: 600, devicePixelRatio: 3 }, (win) => {
    const { renderer, cameras, sizes, aspects } = fakeTargets(1);
    const stop = fitToWindow(renderer, cameras);
    assert.equal(renderer.getPixelRatio(), 2);
    assert.deepEqual(sizes, [[1200, 600, false]]);
    assert.deepEqual(aspects, [2]);
    assert.equal(win.listenerCount('resize'), 1);

    stop();
    assert.equal(win.listenerCount('resize'), 0);
  });
});

test('W0-1 M55: fitToWindow honours a caller maxPixelRatio on startup and resize', () => {
  withFakeWindow({ innerWidth: 1280, innerHeight: 800, devicePixelRatio: 2 }, (win) => {
    const { renderer, cameras } = fakeTargets(2);
    const stop = fitToWindow(renderer, cameras, 1);
    assert.equal(renderer.getPixelRatio(), 1);

    win.innerWidth = 1440;
    win.innerHeight = 900;
    win.trigger('resize');
    assert.equal(renderer.getPixelRatio(), 1);
    stop();
  });

  withFakeWindow({ innerWidth: 1280, innerHeight: 800, devicePixelRatio: 2 }, (win) => {
    const { renderer, cameras } = fakeTargets(1);
    const stop = fitToWindow(renderer, cameras, 1.5);
    assert.equal(renderer.getPixelRatio(), 1.5);

    win.devicePixelRatio = 1;
    win.trigger('resize');
    assert.equal(renderer.getPixelRatio(), 1);
    stop();
  });
});

test('W0-1 M55: omitting maxPixelRatio (undefined) preserves public default cap of 2', () => {
  withFakeWindow({ innerWidth: 1280, innerHeight: 800, devicePixelRatio: 3 }, (win) => {
    const { renderer, cameras } = fakeTargets(1);
    const stop = fitToWindow(renderer, cameras, undefined);
    assert.equal(renderer.getPixelRatio(), 2);

    win.innerWidth = 1440;
    win.trigger('resize');
    assert.equal(renderer.getPixelRatio(), 2);
    stop();
  });
});
