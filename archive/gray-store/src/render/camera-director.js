// Decides which camera the game is seen through, and keeps them all fitted to the window.

import { resizeCamera } from './cameras.js';

export class CameraDirector {
  /** `fixed` is a shot camera that locks the view (for ?shot=), or null. */
  constructor({ eyes, overview, fixed = null }) {
    this.eyes = eyes;
    this.overview = overview;
    this.fixed = fixed;
    this.active = fixed ?? eyes;
  }

  toggleOverview() {
    if (this.fixed) return;
    this.active = this.active === this.overview ? this.eyes : this.overview;
  }

  resize(aspect) {
    for (const camera of new Set([this.eyes, this.overview, this.fixed, this.active].filter(Boolean))) {
      resizeCamera(camera, aspect);
    }
  }
}
