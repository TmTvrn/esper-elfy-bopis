// What the player looks like and where their eyes are. Follows the player's state each frame,
// easing between simulation steps so motion stays smooth at any screen refresh rate.

import { BoxGeometry, Group, Mesh, MeshLambertMaterial } from 'three';
import { PLAYER } from '../game/player-state.js';
import { makeEyeCamera } from './cameras.js';
import { grayColor } from './gray.js';
import { LAYER_PLAYER } from './layers.js';

export class PlayerView {
  constructor(gray) {
    this.object = new Group();
    this.object.name = 'Player';

    const size = PLAYER.halfWidth * 2;
    const body = new Mesh(new BoxGeometry(size, PLAYER.height, size), new MeshLambertMaterial({ color: grayColor(gray) }));
    body.position.y = PLAYER.height / 2;
    body.layers.set(LAYER_PLAYER); // seen by the overview camera, not by your own eyes
    this.object.add(body);

    this.camera = makeEyeCamera();
    this.camera.position.y = PLAYER.eyeHeight;
    this.object.add(this.camera);
  }

  /** `alpha` is how far the frame is between the last two simulation steps (0 to 1). */
  sync(state, alpha) {
    this.object.position.set(
      state.prevX + (state.x - state.prevX) * alpha,
      state.prevY + (state.y - state.prevY) * alpha,
      state.prevZ + (state.z - state.prevZ) * alpha,
    );
    // Interpolate just the keyboard rotation. Pointer input stays one-to-one
    // with the latest mouse event even on a frame with no simulation step.
    this.object.rotation.y = state.yaw - (1 - alpha) * state.yawStep;
    this.camera.rotation.x = state.pitch - (1 - alpha) * state.pitchStep;
  }
}
