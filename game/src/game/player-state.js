// The player as plain numbers: where they are and which way they look. No drawing here.

export const PLAYER = {
  halfWidth: 0.25,
  height: 1.8,
  eyeHeight: 1.65,
  walkSpeed: 3.5,
  runSpeed: 6.0,
  lookSensitivity: 0.0025,
  maxPitch: 1.45,
};

export class PlayerState {
  constructor({ spawn, facing_degrees: facingDegrees }) {
    [this.x, this.y, this.z] = spawn;
    this.prevX = this.x;
    this.prevZ = this.z;
    this.yaw = (facingDegrees * Math.PI) / 180;
    this.pitch = 0;
  }

  look(dx, dy) {
    this.yaw -= dx * PLAYER.lookSensitivity;
    this.pitch = Math.min(Math.max(this.pitch - dy * PLAYER.lookSensitivity, -PLAYER.maxPitch), PLAYER.maxPitch);
  }
}
