// Turns key presses into actions using the bindings. Press actions go out on the bus as 'action'.

export class Keyboard {
  constructor(target, bindings, bus) {
    this.bindings = bindings;
    this.down = new Set();
    const holds = new Set(Object.values(bindings.hold).flat());
    const pressByCode = new Map();
    for (const [action, codes] of Object.entries(bindings.press)) {
      for (const code of codes) pressByCode.set(code, action);
    }

    let active = false;
    bus.on('control:active', value => {
      active = value;
      if (!active) this.down.clear();
    });
    target.addEventListener('keydown', (event) => {
      if (!active || event.metaKey || event.altKey || event.ctrlKey) return;
      const action = pressByCode.get(event.code);
      if (!action && !holds.has(event.code)) return;
      // Space, Tab and arrows should never operate a still-focused menu button.
      event.preventDefault();
      if (event.repeat) return;
      if (holds.has(event.code)) this.down.add(event.code);
      if (action) bus.emit('action', action);
    });
    target.addEventListener('keyup', (event) => this.down.delete(event.code));
    target.addEventListener('blur', () => this.down.clear());
  }

  isHeld(action) {
    const codes = this.bindings.hold[action];
    if (!codes) return false;
    for (const code of codes) if (this.down.has(code)) return true;
    return false;
  }
}
