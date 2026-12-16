// What the player is asking for right now, whatever device it came from. Movement reads this,
// so a gamepad or touch stick can be added later without changing the game.

export class Controls {
  constructor(keyboard, pointerLook) {
    this.keyboard = keyboard;
    this.pointerLook = pointerLook;
    this.current = { x: 0, z: 0, turn: 0, tilt: 0, run: false, precise: false };
  }

  /** True while the player is in control (locked or free mouse look). */
  get active() {
    return this.pointerLook.enabled && this.pointerLook.active;
  }

  /** Movement as x (right is positive) and z (back is positive), plus whether to run. */
  intent() {
    const k = this.keyboard;
    this.current.x = (k.isHeld('right') ? 1 : 0) - (k.isHeld('left') ? 1 : 0);
    this.current.z = (k.isHeld('back') ? 1 : 0) - (k.isHeld('forward') ? 1 : 0);
    this.current.turn = Number(k.isHeld('turnLeft')) - Number(k.isHeld('turnRight')) || this.pointerLook.edgeTurn || 0;
    this.current.tilt = Number(k.isHeld('lookUp')) - Number(k.isHeld('lookDown')) || this.pointerLook.edgeTilt || 0;
    this.current.run = k.isHeld('run');
    this.current.precise = k.isHeld('precise');
    return this.current;
  }
}
