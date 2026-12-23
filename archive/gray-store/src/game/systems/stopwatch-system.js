// Runs the stopwatch and listens for its key.

export class StopwatchSystem {
  constructor({ stopwatch, bus }) {
    this.stopwatch = stopwatch;
    bus.on('action', (name) => { if (name === 'toggleStopwatch') stopwatch.toggle(); });
  }

  fixedUpdate(dt) {
    this.stopwatch.advance(dt);
  }
}
