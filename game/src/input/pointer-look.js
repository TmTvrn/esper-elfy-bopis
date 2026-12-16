// The menu owns focus until capture succeeds or switches to drag mode.
// Drag mode keeps a click available for scanning without requiring mouse lock.
const SENSITIVITY = 'bopis.lookPercent';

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

    this.doc.addEventListener('pointerlockerror', () => this.useDragging());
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
      if (this.dragging) this.drag = { x: event.clientX, y: event.clientY, moved: false };
      else bus.emit('action', 'scan');
    });
    this.doc.addEventListener('mousemove', event => {
      if (this.mode === 'locked') return this.look(event.movementX, event.movementY);
      if (!this.drag) return;
      if (!(event.buttons & 1)) { this.drag = null; return; }
      const dx = event.clientX - this.drag.x, dy = event.clientY - this.drag.y;
      if (!this.drag.moved && Math.hypot(dx, dy) < 4) return;
      this.drag.moved = true;
      this.drag.x = event.clientX;
      this.drag.y = event.clientY;
      this.look(dx, dy);
    });
    this.doc.addEventListener('mouseup', event => {
      if (event.button !== 0 || !this.drag) return;
      if (!this.drag.moved && event.target === canvas) bus.emit('action', 'scan');
      this.drag = null;
    });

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
  get dragging() { return this.mode === 'drag'; }
  get active() { return this.mode === 'locked' || this.dragging; }

  look(dx, dy) {
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
    const scale = this.percent / 100;
    this.bus.emit('look', { dx: dx * scale, dy: dy * scale });
  }

  release() {
    if (this.mode === 'idle') return;
    this.mode = 'idle';
    this.drag = null;
    if (this.locked) this.doc.exitPointerLock();
    this.bus.emit('control:active', false);
  }

  capture() {
    if (!this.enabled || this.mode !== 'idle') return;
    this.mode = 'pending';
    const request = ++this.request;
    try {
      // Older browsers return void and report failure via pointerlockerror.
      this.canvas.requestPointerLock()?.catch(() => {
        if (request === this.request) this.useDragging();
      });
    } catch { this.useDragging(); }
  }

  useDragging() {
    if (!this.enabled || this.mode !== 'pending') return;
    this.mode = 'drag';
    this.bus.emit('control:active', true);
  }
}
