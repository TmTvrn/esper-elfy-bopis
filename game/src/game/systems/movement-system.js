// Walks the player: reads what the controls ask for and moves the player through the solid world.

import { PLAYER } from '../player-state.js';

export class MovementSystem {
  constructor({ player, controls, collision, bus }) {
    Object.assign(this, { player, controls, collision });
    bus.on('look', ({ dx, dy }) => player.look(dx, dy));
  }

  fixedUpdate(dt) {
    const p = this.player;
    p.prevX = p.x;
    p.prevZ = p.z;
    if (!this.controls.active) return;
    const intent = this.controls.intent();
    if (intent.turn) p.yaw += intent.turn * 2.1 * dt;
    if (intent.x === 0 && intent.z === 0) return;

    // Turn the "right / back" intent by the way the player faces, at walking or running speed.
    const length = Math.hypot(intent.x, intent.z);
    const speed = (intent.run ? PLAYER.runSpeed : PLAYER.walkSpeed) / length;
    const sin = Math.sin(p.yaw);
    const cos = Math.cos(p.yaw);
    const dx = (intent.x * cos + intent.z * sin) * speed * dt;
    const dz = (-intent.x * sin + intent.z * cos) * speed * dt;
    this.collision.slide(p, dx, dz, PLAYER.halfWidth, PLAYER.height);
  }
}
