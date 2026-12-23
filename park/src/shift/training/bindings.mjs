// What a day at work can be told to do, and by which key, mouse button, gamepad button or touch button.
// Plain data: the input reads it, prompts name keys from it, the settings screen changes the keys.

// key: codes of KeyboardEvent.code. mouse and pad: button numbers (pad follows the standard layout). touch: the word on screen.
export const ACTIONS = {
  forward: {name: 'Go forward', keys: ['KeyW', 'ArrowUp'], held: true},
  back: {name: 'Go back, brake', keys: ['KeyS', 'ArrowDown'], held: true},
  left: {name: 'Go left', keys: ['KeyA'], held: true},
  right: {name: 'Go right', keys: ['KeyD'], held: true},
  turnLeft: {name: 'Turn left', keys: ['ArrowLeft', 'KeyJ'], held: true},
  turnRight: {name: 'Turn right', keys: ['ArrowRight', 'KeyL'], held: true},
  lookUp: {name: 'Look up', keys: ['KeyI'], held: true},
  lookDown: {name: 'Look down', keys: ['KeyK'], held: true},
  run: {name: 'Run, or kick off and ride', keys: ['ShiftLeft', 'ShiftRight'], pad: [10], touch: 'Ride', held: true},
  drift: {name: 'Drift while riding', keys: ['Space'], pad: [5], touch: 'Drift', held: true},
  slow: {name: 'Go slowly', keys: ['KeyZ'], held: true},
  use: {name: 'Use', keys: ['KeyE'], mouse: [0], pad: [0], touch: 'Use'},
  scan: {name: 'Scan', keys: ['KeyF'], pad: [2], touch: 'Scan'},
  bell: {name: 'Ring the bell', keys: ['KeyB'], mouse: [2], pad: [4], touch: 'Bell'},
  ping: {name: 'Ping the shelf', keys: ['KeyQ'], mouse: [1], pad: [3], touch: 'Ping'},
  cuff: {name: 'Look at the cuff', keys: ['Tab'], pad: [8], touch: 'Cuff'},
  cart: {name: 'Take or leave the cart', keys: ['KeyC'], pad: [1], touch: 'Cart'},
  choice1: {name: 'Choice 1', keys: ['Digit1', 'Numpad1'], pad: [12]},
  choice2: {name: 'Choice 2', keys: ['Digit2', 'Numpad2'], pad: [15]},
  choice3: {name: 'Choice 3', keys: ['Digit3', 'Numpad3'], pad: [13]},
  choice4: {name: 'Choice 4', keys: ['Digit4', 'Numpad4'], pad: [14]},
  sorry: {name: 'Five more minutes', keys: ['KeyG'], pad: [11], touch: '+5'},
  level: {name: 'Look straight ahead', keys: ['KeyR']},
  mute: {name: 'Sound on or off', keys: ['KeyM']},
  pause: {name: 'Pause', keys: ['Escape'], pad: [9], touch: 'Pause', fixed: true},
}
export const DEVICES = ['keys', 'pad', 'touch']

// What is written on each pad, by family; '' is any other pad, whose four buttons are shown by where they lie. pad-marks.mjs draws the signs.
const CROSS = ['⇡', '⇣', '⇠', '⇢'],
  PAD_NAMES = {
    xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', ...CROSS],
    playstation: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', ...CROSS],
    nintendo: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '-', '+', 'LS', 'RS', ...CROSS],
    '': ['◒', '◑', '◐', '◓', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'LS', 'RS', ...CROSS],
  }
export const padMark = (button, family = '') => (PAD_NAMES[family] || PAD_NAMES[''])[button] || ''
// The shoulders turn pages while a screen is up. They cannot be changed, so they are no actions; on the keyboard the ping key goes on.
const TURNS = {prev: 4, next: 5}
const KEY_NAMES = {
  Space: 'Space',
  Tab: 'Tab',
  Escape: 'Esc',
  ShiftLeft: 'Shift',
  ShiftRight: 'Shift',
  ControlLeft: 'Ctrl',
  ControlRight: 'Ctrl',
  AltLeft: 'Alt',
  AltRight: 'Alt',
  Enter: 'Enter',
  Backspace: 'Backspace',
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
  Minus: '-',
  Equal: '=',
  Comma: ',',
  Period: '.',
  Slash: '/',
  Semicolon: ';',
  Quote: "'",
  Backquote: '`',
  Backslash: '\\',
  BracketLeft: '[',
  BracketRight: ']',
}
export const keyName = code => KEY_NAMES[code] || code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ')

/** The keys of each action, with the player's own choices `own` ({action: code}) in front. */
export function keysFor(own = {}) {
  const taken = new Set(Object.values(own)),
    out = {}
  for (const [id, a] of Object.entries(ACTIONS)) out[id] = own[id] ? [own[id]] : a.keys.filter(k => !taken.has(k))
  return out
}
/** May `code` be given to `action`? Esc stays the way out, and the meta keys belong to the browser. */
export const canBind = (action, code) => !ACTIONS[action]?.fixed && code !== 'Escape' && !/^(Meta|OS|F\d)/.test(code)

/** The player's choices after giving `code` to `action`: whoever had it takes the old key in exchange. */
export function rebind(own, action, code) {
  const now = keysFor(own),
    next = {...own, [action]: code}
  for (const [id, keys] of Object.entries(now))
    if (id !== action && keys.includes(code)) {
      const swap = now[action]?.[0]
      if (swap) next[id] = swap
      else delete next[id]
    }
  return next
}

const MOVE = {keys: 'W A S D', pad: 'Left stick', touch: 'Stick'}
const LOOK = {keys: 'Mouse', pad: 'Right stick', touch: 'Drag'}
/** What a prompt writes for an action on the device last touched: 'E', 'A' or 'Use'. family: whose pad it is. */
export function labelFor(action, device = 'keys', own = {}, family = 'xbox') {
  if (action in TURNS) {
    if (device === 'pad') return padMark(TURNS[action], family)
    return device === 'keys' && action === 'next' ? labelFor('ping', device, own) : ''
  }
  if (action === 'look') return LOOK[device]
  if (action === 'move') {
    if (device !== 'keys') return MOVE[device]
    const k = keysFor(own)
    return ['forward', 'left', 'back', 'right'].map(id => keyName(k[id][0] || '?')).join(' ')
  }
  const a = ACTIONS[action]
  if (!a) return ''
  if (device === 'pad') {
    if (action === 'run') return padMark(7, family)
    return a.pad ? padMark(a.pad[0], family) : ''
  }
  if (device === 'touch') return a.touch || ''
  const code = keysFor(own)[action]?.[0]
  return code ? keyName(code) : ''
}
