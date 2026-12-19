// The heartbeat. The simulation advances in fixed steps (the same result on any machine), and
// drawing happens once per screen refresh with `alpha` saying how far between steps the frame is.

export class FixedLoop {
  constructor({ step = 1 / 60, maxStepsPerFrame = 5 } = {}) {
    this.step = step;
    this.maxStepsPerFrame = maxStepsPerFrame;
    this.systems = [];
    this.last = null;
    this.accumulated = 0;
  }

  /** A system may have fixedUpdate(dt), frame(alpha, dt, now), or both. They run in the order added. */
  add(...systems) {
    this.systems.push(...systems);
    return this;
  }

  /** Reset timing state (for example on pause) so resume starts cleanly without backlog. */
  reset() {
    this.last = null;
    this.accumulated = 0;
  }

  /** Call once per animation frame with the time in milliseconds. */
  tick(now) {
    const dt = this.last === null ? 0 : Math.max(0, Math.min((now - this.last) / 1000, 0.25));
    this.last = now;
    this.accumulated += dt;
    let steps = 0;
    while (this.accumulated >= this.step && steps < this.maxStepsPerFrame) {
      for (const system of this.systems) system.fixedUpdate?.(this.step);
      this.accumulated -= this.step;
      steps++;
    }
    if (steps === this.maxStepsPerFrame) this.accumulated = 0; // too far behind: drop the backlog
    const alpha = this.accumulated / this.step;
    for (const system of this.systems) system.frame?.(alpha, dt, now);
  }
}
