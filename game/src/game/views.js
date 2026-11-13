// Cameras other than the player's eyes: the top-down overview and the fixed viewpoints
// listed under "views" in the layout file (add ?shot=<name> to the URL).

import { OrthographicCamera, PerspectiveCamera } from 'three';
import { LAYER_CEILING, LAYER_PLAYER, LAYER_WORLD } from '../world/layers.js';

/** Looks straight down, entrance at the bottom of the screen. Shows the player, hides the ceiling. */
export function makeOverview({ center, size, height }) {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 500);
  camera.layers.enable(LAYER_WORLD);
  camera.layers.enable(LAYER_PLAYER);
  camera.position.set(center[0], height, center[2]);
  camera.up.set(0, 0, 1);
  camera.lookAt(center[0], 0, center[2]);
  camera.userData.size = size;
  return camera;
}

/** The camera for ?shot=<name>, or null when the name is not a view. */
export function makeShot(views, name, overview) {
  if (name === 'overview') return overview;
  const view = views?.[name];
  if (!view) return null;
  const camera = new PerspectiveCamera(75, 1, 0.1, 500);
  camera.layers.enable(LAYER_WORLD);
  camera.layers.enable(LAYER_CEILING);
  camera.position.set(...view.from);
  camera.lookAt(...view.to);
  return camera;
}

export function resizeCamera(camera, aspect) {
  if (camera.isOrthographicCamera) {
    const half = camera.userData.size / 2;
    Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half, bottom: -half });
  } else {
    camera.aspect = aspect;
  }
  camera.updateProjectionMatrix();
}
