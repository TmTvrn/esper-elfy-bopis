// Creates the renderer. WebGPU when the browser has it, WebGL 2 otherwise: three.js picks, and the
// rest of the game never needs to know which one it got. Add ?renderer=webgl to the URL to force WebGL.

import { WebGPURenderer } from 'three/webgpu';

const MAX_PIXEL_RATIO = 2;

export async function createRenderer(canvas, { forceWebGL = false } = {}) {
  const renderer = new WebGPURenderer({ canvas, antialias: true, forceWebGL, powerPreference: 'high-performance' });
  await renderer.init();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  return { renderer, backendName: renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2' };
}
