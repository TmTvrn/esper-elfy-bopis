// Where the thumb buttons lie.
// [action, icon, class, x, y]: where the middle of the button is, in pixels from the lower right corner. Between two of them lie at least
// 8 pixels of nothing (a test counts them), and all stay under 260, because the cars that arrive are shown above.
export const DISC = {main: 72, big: 66, small: 48}
export const BUTTONS = [
  ['use', 'hand', 'main', 108, 48],
  ['scan', 'scan', 'big', 180, 84],
  ['run', 'runner', 'big', 46, 98],
  ['bell', 'bell', 'big', 116, 132],
  ['ping', 'ping', 'small', 38, 166],
  ['cart', 'cart', 'small', 92, 198],
  ['cuff', 'orders', 'small', 152, 192],
  ['sorry', 'hourglass', 'small', 208, 152],
  ['pause', 'pause', 'small', 38, 232],
]
