// Keyboard and mouse. Click captures the mouse; if the browser refuses, hold the button and drag to look.

const KEYS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  run: ['ShiftLeft', 'ShiftRight'],
};

export class Input {
  /** `on` holds callbacks: look(dx, dy), toggleView(), toggleStopwatch(), activeChanged(active). */
  constructor(canvas, startScreen, on) {
    this.canvas = canvas;
    this.pressed = new Set();
    this.dragLook = false;
    this.enabled = true;

    const setActive = (active) => {
      startScreen.classList.toggle('hidden', active || !this.enabled);
      on.activeChanged?.(active);
    };
    const capture = () => {
      if (!this.enabled || this.active) return;
      const fallBack = () => { this.dragLook = true; setActive(true); };
      try {
        const result = canvas.requestPointerLock();
        if (result?.catch) result.catch(fallBack);
      } catch {
        fallBack();
      }
    };

    startScreen.addEventListener('click', capture);
    canvas.addEventListener('click', capture);
    document.addEventListener('pointerlockerror', () => { this.dragLook = true; setActive(true); });
    document.addEventListener('pointerlockchange', () => setActive(this.active));
    document.addEventListener('mousemove', (e) => {
      if (this.locked || (this.dragLook && e.buttons & 1)) on.look(e.movementX, e.movementY);
    });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Tab') e.preventDefault();
      if (e.repeat) return;
      this.pressed.add(e.code);
      if (e.code === 'Tab') on.toggleView();
      else if (e.code === 'KeyT') on.toggleStopwatch();
      else if (e.code === 'Escape' && this.dragLook) { this.dragLook = false; setActive(false); }
    });
    window.addEventListener('keyup', (e) => this.pressed.delete(e.code));
    window.addEventListener('blur', () => this.pressed.clear());
  }

  get locked() { return document.pointerLockElement === this.canvas; }
  get active() { return this.locked || this.dragLook; }

  isDown(action) {
    return KEYS[action].some((code) => this.pressed.has(code));
  }

  /** Movement as { x, z }: right and back are positive. */
  get move() {
    return {
      x: (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0),
      z: (this.isDown('back') ? 1 : 0) - (this.isDown('forward') ? 1 : 0),
    };
  }
}
