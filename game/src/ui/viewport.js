// Keeps the drawing surface and the cameras fitted to the window.

export function fitToWindow(renderer, cameras) {
  const fit = () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    cameras.resize(window.innerWidth / window.innerHeight);
  };
  window.addEventListener('resize', fit);
  fit();
}
