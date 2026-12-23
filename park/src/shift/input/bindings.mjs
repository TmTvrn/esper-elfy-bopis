// Which keys do what. The game asks about actions ("run", "toggleView"), never about keys,
// so keys can be changed here (or made remappable later) without touching the game.

export const BINDINGS = {
  // Held: true for as long as a key is down.
  hold: {
    forward: ['KeyW', 'ArrowUp'],
    back: ['KeyS', 'ArrowDown'],
    left: ['KeyA'],
    right: ['KeyD'],
    turnLeft: ['ArrowLeft', 'KeyJ'],
    turnRight: ['ArrowRight', 'KeyL'],
    lookUp: ['KeyI'],
    lookDown: ['KeyK'],
    run: ['ShiftLeft', 'ShiftRight'],
    precise: ['KeyZ'],
  },
  // Pressed: announced once each time a key goes down.
  press: {
    scan: ['KeyE', 'Space'],
    level: ['KeyR'],
    captureMouse: ['KeyP'],
    fullscreen: ['Enter'],
    slowerLook: ['Minus', 'NumpadSubtract'],
    fasterLook: ['Equal', 'NumpadAdd'],
    mute: ['KeyM'],
    toggleColor: ['KeyV'],
    toggleView: ['Tab'],
    toggleStopwatch: ['KeyT'],
    releaseMouse: ['Escape'],
  },
};
