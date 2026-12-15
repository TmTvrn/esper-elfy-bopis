// Mouse look. A click captures the mouse; if the browser refuses, holding the button and dragging
// looks around instead. Sends 'look' with the mouse movement and 'control:active' when it starts or stops.

export class PointerLook {
  constructor(canvas, bus) {
    this.canvas = canvas;
    this.bus = bus;
    this.dragging = false; // the fallback when the mouse can't be captured
    this.enabled = true;

    canvas.addEventListener('click', () => this.capture());
    document.addEventListener('pointerlockerror', () => this.useDragging());
    document.addEventListener('pointerlockchange', () => bus.emit('control:active', this.active));
    window.addEventListener('blur', () => { if (this.active) this.release(); });
    document.addEventListener('mousemove', (event) => {
      if (this.locked || (this.dragging && event.buttons & 1)) bus.emit('look', { dx: event.movementX, dy: event.movementY });
    });
    bus.on('action', (name) => {
      if (name === 'releaseMouse') this.release();
    });
  }

  get locked() { return document.pointerLockElement === this.canvas; }
  get active() { return this.locked || this.dragging; }

  release() {
    this.dragging = false;
    if (this.locked) document.exitPointerLock();
    this.bus.emit('control:active', false);
  }

  capture() {
    if (!this.enabled || this.active) return;
    try {
      const request = this.canvas.requestPointerLock();
      if (request?.catch) request.catch(() => this.useDragging());
    } catch {
      this.useDragging();
    }
  }

  useDragging() {
    if (!this.enabled || this.active) return;
    this.dragging = true;
    this.bus.emit('control:active', true);
  }
}
