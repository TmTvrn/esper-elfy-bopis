// Keeps the drawing surface and the cameras fitted to the window.

const MAX_PIXEL_RATIO = 2;

export function fitToWindow(renderer, cameras, maxPixelRatio = MAX_PIXEL_RATIO) {
  const fit = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (!width || !height) return;
    renderer.setPixelRatio?.(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    renderer.setSize(width, height, false);
    cameras.resize(width / height);
  };
  window.addEventListener('resize', fit);
  fit();
  return () => window.removeEventListener('resize', fit);
}
