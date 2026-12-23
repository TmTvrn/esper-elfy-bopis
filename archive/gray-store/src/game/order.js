// One drive-up order: a single FLASHFOLD diamond toy, picked, staged and
// handed off at the bay. Plain numbers and strings, no timers: the game
// calls tick(dt) while play is active and scan(id) when the player scans.
// Phase is the station to scan next: shelf, reserve, stage, bay, complete.
// If the race clock runs out before the shelf scan, the shopper takes the
// last unit and the toy must come from reserve instead.

export class Order {
  constructor({ raceSeconds = 12, pickupSeconds = 30 } = {}) {
    this.raceSeconds = raceSeconds;
    this.pickupSeconds = pickupSeconds;
    this.reset();
  }

  /** Back to the starting state; the time limits are kept. */
  reset() {
    this.phase = 'shelf';
    this.elapsed = 0;
    this.pickupElapsed = 0;
    this.shopperWon = false;
    this.mistakes = 0;
  }

  tick(dt) {
    if (this.phase === 'complete') return;
    if (!Number.isFinite(dt) || dt <= 0) return;
    const atBay = this.phase === 'bay';
    this.elapsed += dt;
    if (atBay) this.pickupElapsed += dt;
    this.#race();
  }

  /** Returns 'correct', 'wrong', 'empty', 'complete' or 'ignored'. */
  scan(id) {
    this.#race();
    const phase = this.phase;
    if (phase === 'complete') return 'ignored';
    switch (id) {
      case 'shelf':
        if (phase === 'shelf') return this.#advance('stage');
        return this.shopperWon ? 'empty' : 'ignored';
      case 'decoy':
        return phase === 'shelf' ? this.#mistake() : 'ignored';
      case 'reserve':
        return phase === 'reserve' ? this.#advance('stage') : 'ignored';
      case 'stage':
        if (phase !== 'stage') return 'ignored';
        this.pickupElapsed = 0;
        return this.#advance('bay');
      case 'bay':
        if (phase !== 'bay') return 'ignored';
        this.phase = 'complete';
        return 'complete';
      case 'wrongBay':
        return phase === 'bay' ? this.#mistake() : 'ignored';
      default:
        return 'ignored';
    }
  }

  #race() {
    if (this.phase === 'shelf' && this.elapsed >= this.raceSeconds) {
      this.shopperWon = true;
      this.phase = 'reserve';
    }
  }

  #advance(next) {
    this.phase = next;
    return 'correct';
  }

  #mistake() {
    this.mistakes += 1;
    return 'wrong';
  }
}
