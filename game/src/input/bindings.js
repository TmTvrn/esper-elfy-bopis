// Which keys do what. The game asks about actions ("run", "toggleView"), never about keys,
// so keys can be changed here (or made remappable later) without touching the game.

export const BINDINGS = {
  // Held: true for as long as a key is down.
  hold: {
    forward: ['KeyW', 'ArrowUp'],
    back: ['KeyS', 'ArrowDown'],
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
    run: ['ShiftLeft', 'ShiftRight'],
  },
  // Pressed: announced once each time a key goes down.
  press: {
    scan: ['KeyE'],
    mute: ['KeyM'],
    toggleView: ['Tab'],
    toggleStopwatch: ['KeyT'],
    releaseMouse: ['Escape'],
  },
};
