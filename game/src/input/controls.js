// Movement reads the same intent from the keyboard and optional touch stick.

export class Controls {
  constructor(keyboard, pointerLook) {
    this.keyboard = keyboard;
    this.pointerLook = pointerLook;
    this.stick = { x: 0, z: 0 };
    this.current = { x: 0, z: 0, turn: 0, tilt: 0, run: false, precise: false };
  }

  /** True while the player is in control. */
  get active() {
    return this.pointerLook.enabled && this.pointerLook.active;
  }

  /** Movement as x (right is positive) and z (back is positive), plus whether to run. */
  intent() {
    const k = this.keyboard;
    this.current.x = (k.isHeld('right') ? 1 : 0) - (k.isHeld('left') ? 1 : 0);
    this.current.z = (k.isHeld('back') ? 1 : 0) - (k.isHeld('forward') ? 1 : 0);
    if (this.pointerLook.mode === 'touch' && !this.current.x && !this.current.z) {
      this.current.x = this.stick.x;
      this.current.z = this.stick.z;
    }
    this.current.turn = Number(k.isHeld('turnLeft')) - Number(k.isHeld('turnRight'));
    this.current.tilt = Number(k.isHeld('lookUp')) - Number(k.isHeld('lookDown'));
    this.current.run = k.isHeld('run');
    this.current.precise = k.isHeld('precise');
    return this.current;
  }
}
