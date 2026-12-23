// Pointer lock supplies unlimited relative motion. An embedded browser may
// refuse it, so keep the same button-free aiming inside the available window.
import { BINDINGS } from './bindings.mjs';

const SENSITIVITY = 'bopis.lookPercent';
const MIN_SENSITIVITY = 40;
const MAX_SENSITIVITY = 200;
const DEFAULT_SENSITIVITY = 100;
const SENSITIVITY_STEP = 10;
const WHEEL_LINE_PX = 16;
const WHEEL_PAGE_PX = 200;
const LOCK_JUMP_LIMIT = 240;
const LOCK_TIMEOUT_MS = 1800;
const DEFAULT_RETRY_CODES = new Set(
  ['forward', 'back', 'left', 'right'].flatMap(action => BINDINGS.hold[action] ?? []),
);

function loadSensitivity(win) {
  try {
    const value = Number(win.localStorage.getItem(SENSITIVITY));
    if (value >= MIN_SENSITIVITY && value <= MAX_SENSITIVITY) return value;
  } catch { /* Storage is optional. */ }
  return DEFAULT_SENSITIVITY;
}

export class PointerLook {
  constructor(canvas, bus, retryCodes = DEFAULT_RETRY_CODES) {
    this.canvas = canvas;
    this.doc = canvas.ownerDocument;
    this.win = this.doc.defaultView;
    this.bus = bus;
    this.enabled = true;
    this.mode = 'idle';
    this.preferTouch = false;
    this.percent = loadSensitivity(this.win);

    this.doc.addEventListener('pointerlockerror', () => this.useFreeLook());
    this.doc.addEventListener('pointerlockchange', () => {
      if (this.locked) this.enterLock();
      else if (this.mode === 'locked') this.release();
    });
    this.win.addEventListener('blur', () => this.release());
    this.doc.addEventListener('visibilitychange', () => { if (this.doc.hidden) this.release(); });

    canvas.addEventListener('mousedown', event => {
      // Touch controls own the scan action. Ignore compatibility mouse
      // events synthesized at the end of a drag or a button tap.
      if (!this.active || this.mode === 'touch' || event.button !== 0 || event.ctrlKey) return;
      // A click that relocks the pointer only relocks.
      if (!this.retryLock()) bus.emit('action', 'scan');
    });
    this.win.addEventListener('keydown', event => {
      if (!event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey
          && retryCodes.has(event.code)) this.retryLock();
    });
    this.doc.addEventListener('mousemove', event => this.move(event));
    const reset = () => { this.lastX = this.lastY = undefined; };
    canvas.addEventListener('mouseleave', reset);
    canvas.addEventListener('mouseenter', reset);
    this.win.addEventListener('resize', reset);

    // Two-finger panning works even when Chrome refuses pointer lock.
    // Preserve pinch-to-zoom and browser shortcuts.
    canvas.addEventListener('wheel', event => {
      if (!this.active || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? WHEEL_LINE_PX : event.deltaMode === 2 ? WHEEL_PAGE_PX : 1;
      this.look(event.deltaX * unit, event.deltaY * unit);
    }, { passive: false });

    bus.on('action', action => {
      if (action === 'releaseMouse') this.release();
      if (action === 'captureMouse') this.retryLock(true);
      if (action === 'toggleView') reset();
      if (this.active && (action === 'slowerLook' || action === 'fasterLook')) {
        const delta = action === 'slowerLook' ? -SENSITIVITY_STEP : SENSITIVITY_STEP;
        this.percent = Math.min(MAX_SENSITIVITY, Math.max(MIN_SENSITIVITY, this.percent + delta));
        try { this.win.localStorage.setItem(SENSITIVITY, String(this.percent)); } catch { /* Session only. */ }
        bus.emit('sensitivity', this.percent);
      }
    });
  }

  get locked() { return this.doc.pointerLockElement === this.canvas; }
  get active() { return this.mode === 'locked' || this.mode === 'free' || this.mode === 'touch'; }

  move(event) {
    if (!this.active) return;
    const { movementX: dx, movementY: dy, clientX: x, clientY: y } = event;
    if (this.locked) {
      // Some hosts send a single synthetic jump while recentering the cursor.
      const first = this.firstDelta;
      this.firstDelta = false;
      if (first && Math.hypot(dx, dy) > LOCK_JUMP_LIMIT) return;
      return this.look(dx, dy);
    }
    if (this.mode !== 'free') return;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return this.look(dx, dy);
    // Unlocked movementX can include the whole trip outside the window.
    // Use only consecutive in-window positions, never the cursor's proximity
    // to an edge. Resting the mouse must always stop the camera.
    const lastX = this.lastX, lastY = this.lastY;
    if (x < 0 || y < 0 || x >= this.win.innerWidth || y >= this.win.innerHeight) {
      this.lastX = this.lastY = undefined;
      return;
    }
    this.lastX = x;
    this.lastY = y;
    if (lastX != null) this.look(x - lastX, y - lastY);
  }

  look(dx, dy) {
    if ((!dx && !dy) || !Number.isFinite(dx) || !Number.isFinite(dy)) return;
    const scale = this.percent / 100;
    this.bus.emit('look', { dx: dx * scale, dy: dy * scale });
  }

  release() {
    if (this.mode === 'idle') return;
    this.mode = 'idle';
    this.lastX = this.lastY = undefined;
    this.clearRequest();
    if (this.locked) this.doc.exitPointerLock();
    this.bus.emit('control:active', false);
  }

  capture() {
    if (!this.enabled || this.mode !== 'idle') return;
    if (this.preferTouch) {
      this.mode = 'touch';
      this.canvas.focus?.({ preventScroll: true });
      this.bus.emit('control:active', true);
      return;
    }
    this.mode = 'pending';
    this.retried = false;
    this.requestLock();
  }

  // One automatic retry covers a recent Escape or a tab regaining focus.
  // P allows a deliberate retry after changing browser permissions.
  retryLock(manual = false) {
    if (this.mode !== 'free' || this.pending || (!manual && this.retried)) return false;
    this.retried = true;
    this.requestLock(manual);
    // True while the request is open or once it has locked; false if the
    // browser fell back to free look straight away.
    return Boolean(this.pending) || this.mode === 'locked';
  }

  requestLock(manual = false) {
    this.canvas.focus?.({ preventScroll: true });
    const request = this.pending = { manual };
    if (!this.canvas.requestPointerLock) return this.useFreeLook();
    // Some embedded views expose the API but never answer either way.
    request.timer = setTimeout(() => this.useFreeLook(), LOCK_TIMEOUT_MS);
    try {
      // Older browsers return void and signal the outcome through events.
      const result = this.canvas.requestPointerLock();
      result?.then?.(() => {
        if (this.pending === request && this.locked) this.enterLock();
      }, () => {
        if (this.pending === request) this.useFreeLook();
      });
    } catch { this.useFreeLook(); }
  }

  clearRequest() {
    clearTimeout(this.pending?.timer);
    this.pending = null;
  }

  enterLock() {
    if (this.mode === 'idle') return this.doc.exitPointerLock();
    if (this.mode === 'locked') return;
    const starting = !this.active;
    this.clearRequest();
    this.mode = 'locked';
    this.firstDelta = true;
    if (starting) this.bus.emit('control:active', true);
    this.bus.emit('mouse:mode', this.mode);
  }

  useFreeLook() {
    if (!this.pending || !this.enabled) return;
    const { manual } = this.pending;
    this.clearRequest();
    const starting = !this.active;
    this.mode = 'free';
    if (starting) this.bus.emit('control:active', true);
    if (starting || manual) this.bus.emit('mouse:mode', this.mode);
  }
}
