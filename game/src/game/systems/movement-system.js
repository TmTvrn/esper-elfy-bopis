import { PLAYER, clampPitch, resetMotion } from '../player-state.js';

const TURN_RAMP_SECONDS = 0.16;
const TURN_TAP_SCALE = 0.3;
const TURN_HOLD_SPAN = 0.7;
const LEVEL_RATE = 24;
const LEVEL_EPSILON = 0.001;
const ACCEL_RATE = 28;
const BRAKE_RATE = 48;
const STOP_SPEED = 0.006;
const CONTACT_EPSILON = 1e-7;

// A tap turns a few degrees. Hold through 160 ms to look around quickly.
// Signed duration resets on direction change so reversing feels like a new press.
function held(previous, direction, dt) {
  if (!direction) return 0;
  return direction * (dt + (previous * direction > 0 ? Math.abs(previous) : 0));
}

function angularStep(time, speed, dt) {
  const a = Math.min(1, Math.abs(time) / TURN_RAMP_SECONDS);
  return Math.sign(time) * speed * dt * (TURN_TAP_SCALE + TURN_HOLD_SPAN * a * a * (3 - 2 * a));
}

function aim(p, input, dt) {
  const gain = input.precise ? PLAYER.precisionLook : 1;
  p.turnHeld = held(p.turnHeld, input.turn, dt);
  p.tiltHeld = held(p.tiltHeld, input.tilt, dt);
  p.yawStep = angularStep(p.turnHeld, PLAYER.turnSpeed * gain, dt);
  p.yaw += p.yawStep;
  if (input.tilt) p.leveling = false;
  const before = p.pitch;
  if (p.leveling) {
    p.pitch *= Math.exp(-LEVEL_RATE * dt);
    if (Math.abs(p.pitch) < LEVEL_EPSILON) { p.pitch = 0; p.leveling = false; }
  } else if (input.tilt) {
    p.pitch = clampPitch(before + angularStep(p.tiltHeld, PLAYER.tiltSpeed * gain, dt));
  }
  p.pitchStep = before === p.pitch ? 0 : p.pitch - before;
}

export class MovementSystem {
  constructor({ player, controls, collision, bus, onMove }) {
    Object.assign(this, { player, controls, collision, onMove });
    resetMotion(player);
    bus.on('control:active', active => { if (!active) resetMotion(player); });
    bus.on('action', action => { if (action === 'level' && controls.active) player.leveling = true; });
    bus.on('look', ({ dx, dy }) => {
      if (controls.active) player.look(dx, dy, controls.intent().precise ? PLAYER.precisionLook : 1);
    });
  }

  fixedUpdate(dt) {
    const p = this.player;
    if (!this.controls.active) return resetMotion(p);
    p.prevX = p.x;
    p.prevY = p.y;
    p.prevZ = p.z;
    const input = this.controls.intent();
    aim(p, input, dt);
    const length = Math.hypot(input.x, input.z);
    if (!length && !p.sideSpeed && !p.backSpeed) return;

    // Smooth velocity in the player's local axes. A mouse turn steers the
    // full stride immediately. A released key coasts only 7 cm at walking pace.
    const speed = input.precise ? PLAYER.precisionSpeed : input.run ? PLAYER.runSpeed : PLAYER.walkSpeed;
    const scale = speed / Math.max(1, length);
    const side = input.x * scale, back = input.z * scale;
    const braking = !length || side * p.sideSpeed + back * p.backSpeed < 0;
    const rate = braking ? BRAKE_RATE : ACCEL_RATE;
    const blend = -Math.expm1(-rate * dt);
    // Integrate the exponential over this step rather than using its end speed.
    const sx = side * dt + (p.sideSpeed - side) * blend / rate;
    const sz = back * dt + (p.backSpeed - back) * blend / rate;
    p.sideSpeed += (side - p.sideSpeed) * blend;
    p.backSpeed += (back - p.backSpeed) * blend;
    if (!length && Math.hypot(p.sideSpeed, p.backSpeed) < STOP_SPEED) p.sideSpeed = p.backSpeed = 0;

    const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
    const dx = sx * cos + sz * sin, dz = -sx * sin + sz * cos;
    this.collision.slide(p, dx, dz, PLAYER.halfWidth, PLAYER.height);

    // Keep momentum parallel to a shelf. Drop only the component blocked
    // by contact so turning away never releases a stored burst of speed.
    const blockX = Math.abs(p.x - p.prevX - dx) > CONTACT_EPSILON;
    const blockZ = Math.abs(p.z - p.prevZ - dz) > CONTACT_EPSILON;
    if (blockX || blockZ) {
      const vx = blockX ? 0 : p.sideSpeed * cos + p.backSpeed * sin;
      const vz = blockZ ? 0 : -p.sideSpeed * sin + p.backSpeed * cos;
      p.sideSpeed = vx * cos - vz * sin;
      p.backSpeed = vx * sin + vz * cos;
    }
    this.onMove?.(p);
  }
}
