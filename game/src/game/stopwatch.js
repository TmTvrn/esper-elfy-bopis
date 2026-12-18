// A stopwatch for timing walks through the store.

export class Stopwatch {
  constructor() {
    this.running = false;
    this.seconds = 0;
  }

  /** Start from zero, or stop and keep the time. */
  toggle() {
    if (!this.running) this.seconds = 0;
    this.running = !this.running;
  }

  advance(dt) {
    if (!this.running || !Number.isFinite(dt) || dt <= 0) return;
    this.seconds += dt;
  }
}
