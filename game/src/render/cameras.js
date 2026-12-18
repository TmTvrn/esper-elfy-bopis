// Cameras other than the player's eyes: the top-down overview and the fixed viewpoints listed in
// the layout's views file (add ?shot=<name> to the URL).

import { OrthographicCamera, PerspectiveCamera } from 'three';
import { LAYER_CEILING, LAYER_PLAYER, LAYER_WORLD } from './layers.js';

const NEAR = 0.1;
const FAR = 500;
export const FIELD_OF_VIEW = 75;

/** A first-person style camera that sees the world and the ceiling. */
export function makeEyeCamera() {
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, NEAR, FAR);
  camera.layers.enable(LAYER_WORLD);
  camera.layers.enable(LAYER_CEILING);
  return camera;
}

/** Looks straight down, entrance at the bottom of the screen. Shows the player, hides the ceiling. */
export function makeOverviewCamera({ center, size, height }) {
  const camera = new OrthographicCamera(-1, 1, 1, -1, NEAR, FAR);
  camera.layers.enable(LAYER_WORLD);
  camera.layers.enable(LAYER_PLAYER);
  camera.position.set(center[0], height, center[2]);
  camera.up.set(0, 0, 1);
  camera.lookAt(center[0], 0, center[2]);
  camera.userData.size = size;
  return camera;
}

/** The camera for a named view, or null when there is no such view. */
export function makeShotCamera(views, name) {
  if (!name || !views || !Object.hasOwn(views, name)) return null;
  const view = views[name];
  if (!view) return null;
  const camera = makeEyeCamera();
  camera.position.set(...view.from);
  camera.lookAt(...view.to);
  return camera;
}

export function resizeCamera(camera, aspect) {
  if (!Number.isFinite(aspect) || aspect <= 0) return;
  if (camera.isOrthographicCamera) {
    const half = camera.userData.size / 2;
    Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half, bottom: -half });
  } else {
    camera.aspect = aspect;
  }
  camera.updateProjectionMatrix();
}
