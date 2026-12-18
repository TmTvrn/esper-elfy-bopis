// Creates the renderer. WebGPU when the browser has it, WebGL 2 otherwise: three.js picks, and the
// rest of the game never needs to know which one it got. Add ?renderer=webgl to the URL to force WebGL.

import { WebGPURenderer } from 'three/webgpu';

const MAX_PIXEL_RATIO = 2;

export async function createRenderer(canvas, { forceWebGL = false, onDeviceLost } = {}) {
  const renderer = new WebGPURenderer({ canvas, antialias: true, forceWebGL, powerPreference: 'high-performance' });
  const handleLoss = (info) => {
    console.error('Graphics device lost:', info);
    onDeviceLost?.(info);
  };
  const onContextLost = (event) => {
    event.preventDefault();
    handleLoss(event);
  };
  canvas?.addEventListener?.('webglcontextlost', onContextLost);
  renderer.onDeviceLost = handleLoss;
  await renderer.init();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
  const dispose = () => {
    canvas?.removeEventListener?.('webglcontextlost', onContextLost);
    renderer.setAnimationLoop(null);
    renderer.dispose?.();
  };
  return { renderer, backendName: renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2', dispose };
}
