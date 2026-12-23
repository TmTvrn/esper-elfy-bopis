// A small message board. Parts of the game announce things ("the player pressed Tab", "the player
// walked into Plush") and other parts listen, without knowing about each other.

export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  /** Listen for an event. Returns a function that stops listening. */
  on(type, listener) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(listener);
    return () => this.listeners.get(type)?.delete(listener);
  }

  emit(type, payload) {
    const listeners = this.listeners.get(type);
    if (!listeners) return;
    for (const listener of [...listeners]) listener(payload);
  }
}
