// Speeds in metres per second, angles in radians. No camera motion is added to a stride.
export const PLAYER = {
  halfWidth: 0.25,
  height: 1.8,
  eyeHeight: 1.65,
  walkSpeed: 3.25,
  runSpeed: 6.5,
  precisionSpeed: 1.15,
  lookSensitivity: 0.00235,
  precisionLook: 0.4,
  maxPitch: 1.35,
  turnSpeed: 2.85,
  tiltSpeed: 1.7,
};

export function clampPitch(angle) {
  return Math.max(-PLAYER.maxPitch, Math.min(PLAYER.maxPitch, angle));
}

// Both pausing and jumping directly to a display must discard old momentum.
export function resetMotion(p) {
  p.prevX = p.x;
  p.prevY = p.y;
  p.prevZ = p.z;
  p.sideSpeed = p.backSpeed = 0;
  p.turnHeld = p.tiltHeld = 0;
  p.yawStep = p.pitchStep = 0;
  p.leveling = false;
}

const PITCH_LOOK_SCALE = 0.86;

export class PlayerState {
  constructor({ spawn, facing_degrees: facingDegrees }) {
    [this.x, this.y, this.z] = spawn;
    this.yaw = (facingDegrees * Math.PI) / 180;
    this.pitch = 0;
    this.stop();
  }

  stop() { resetMotion(this); }

  look(dx, dy, scale = 1) {
    // Mouse deltas are already integrated by the browser. Don't multiply by dt.
    this.yaw -= dx * PLAYER.lookSensitivity * scale;
    this.pitch = clampPitch(this.pitch - dy * PLAYER.lookSensitivity * scale * PITCH_LOOK_SCALE);
    if (dy) this.leveling = false;
  }
}
