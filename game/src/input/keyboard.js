// Turns key presses into actions using the bindings. Press actions go out on the bus as 'action'.

export class Keyboard {
  constructor(target, bindings, bus) {
    this.bindings = bindings;
    this.down = new Set();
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
      if (event.code === 'Tab') event.preventDefault(); // keep focus in the game
      if (event.repeat) return;
      this.down.add(event.code);
      const action = pressByCode.get(event.code);
      if (action) bus.emit('action', action);
    });
    target.addEventListener('keyup', (event) => this.down.delete(event.code));
    target.addEventListener('blur', () => this.down.clear());
  }

  isHeld(action) {
    for (const code of this.bindings.hold[action]) if (this.down.has(code)) return true;
    return false;
  }
}
