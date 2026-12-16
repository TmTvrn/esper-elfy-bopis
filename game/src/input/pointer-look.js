// Prefer unlimited relative motion. In a browser that denies pointer lock,
// the same mouse movements still turn the camera without holding a button.
const SENSITIVITY = 'bopis.lookPercent';

// Without pointer lock the physical cursor can hit the edge of the window.
// Continue turning there until the cursor moves back or leaves the canvas.
function edge(position, size) {
  if (!(position >= 0 && position < size)) return 0;
  return position < 12 ? 1 : position >= size - 12 ? -1 : 0;
}

function loadSensitivity(win) {
  try {
    const value = Number(win.localStorage.getItem(SENSITIVITY));
    if (value >= 40 && value <= 200) return value;
  } catch { /* Storage is optional. */ }
  return 100;
}

export class PointerLook {
  constructor(canvas, bus) {
    this.canvas = canvas;
    this.doc = canvas.ownerDocument;
    this.win = this.doc.defaultView;
    this.bus = bus;
    this.enabled = true;
    this.mode = 'idle';
    this.request = 0;
    this.percent = loadSensitivity(this.win);

    this.doc.addEventListener('pointerlockerror', () => this.useFreeLook());
    this.doc.addEventListener('pointerlockchange', () => {
      if (this.locked) {
        if (this.mode === 'idle') return this.doc.exitPointerLock();
        const starting = !this.active;
        this.mode = 'locked';
        if (starting) bus.emit('control:active', true);
      } else if (this.mode === 'locked') this.release();
    });
    this.win.addEventListener('blur', () => this.release());
    this.doc.addEventListener('visibilitychange', () => { if (this.doc.hidden) this.release(); });

    canvas.addEventListener('mousedown', event => {
      if (!this.active || event.button !== 0 || event.ctrlKey) return;
      this.retryLock();
      bus.emit('action', 'scan');
    });
    this.win.addEventListener('keydown', event => {
      if (!event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey &&
          ['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(event.code)) this.retryLock();
    });
    this.doc.addEventListener('mousemove', event => {
      if (!this.active) return;
      if (this.locked) return this.look(event.movementX, event.movementY);
      const { clientX: x, clientY: y } = event;
      // Some embedded browsers only report client coordinates. Discard
      // the baseline on re-entry so crossing the window never snaps the view.
      const dx = event.movementX || (x - this.lastX);
      const dy = event.movementY || (y - this.lastY);
      this.lastX = x;
      this.lastY = y;
      this.look(Number.isFinite(dx) ? dx : 0, Number.isFinite(dy) ? dy : 0);
    });
    canvas.addEventListener('mouseleave', () => { this.lastX = this.lastY = undefined; });

    // Two-finger panning works even when Chrome refuses pointer lock.
    // Preserve pinch-to-zoom and browser shortcuts.
    canvas.addEventListener('wheel', event => {
      if (!this.active || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 200 : 1;
      this.look(event.deltaX * unit, event.deltaY * unit);
    }, { passive: false });

    bus.on('action', action => {
      if (action === 'releaseMouse') this.release();
      if (this.active && (action === 'slowerLook' || action === 'fasterLook')) {
        this.percent = Math.min(200, Math.max(40, this.percent + (action === 'slowerLook' ? -10 : 10)));
        try { this.win.localStorage.setItem(SENSITIVITY, String(this.percent)); } catch { /* Session only. */ }
        bus.emit('sensitivity', this.percent);
      }
    });
  }

  get locked() { return this.doc.pointerLockElement === this.canvas; }
  get active() { return this.mode === 'locked' || this.mode === 'free'; }
  get edgeTurn() { return this.mode === 'free' ? edge(this.lastX, this.win.innerWidth) : 0; }
  get edgeTilt() { return this.mode === 'free' ? edge(this.lastY, this.win.innerHeight) : 0; }

  look(dx, dy) {
    if ((!dx && !dy) || !Number.isFinite(dx) || !Number.isFinite(dy)) return;
    const scale = this.percent / 100;
    this.bus.emit('look', { dx: dx * scale, dy: dy * scale });
  }

  release() {
    if (this.mode === 'idle') return;
    this.mode = 'idle';
    this.lastX = this.lastY = undefined;
    if (this.locked) this.doc.exitPointerLock();
    this.bus.emit('control:active', false);
  }

  capture() {
    if (!this.enabled || this.mode !== 'idle') return;
    this.mode = 'pending';
    this.retried = false;
    this.canvas.focus?.({ preventScroll: true });
    this.requestLock();
  }

  // A tab regaining focus or just released with Escape can fail its first
  // request. Try once on the next play gesture without interrupting input.
  retryLock() {
    if (this.mode !== 'free' || this.retried) return;
    this.retried = true;
    this.requestLock();
  }

  requestLock() {
    if (!this.canvas.requestPointerLock) return this.useFreeLook();
    const request = ++this.request;
    try {
      // Older browsers return void and report failure via pointerlockerror.
      this.canvas.requestPointerLock()?.catch(() => {
        if (request === this.request) this.useFreeLook();
      });
    } catch { this.useFreeLook(); }
  }

  useFreeLook() {
    if (!this.enabled || this.mode !== 'pending') return;
    this.mode = 'free';
    this.bus.emit('control:active', true);
  }
}
