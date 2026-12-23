// A gamepad read into plain numbers: round dead zones, gentle middles, and buttons that say when they went down.

export const PAD = {
  dead: 0.14, // the walking stick rests inside this
  lookDead: 0.11,
  edge: 0.94, // full speed a little before the rim
  curve: 1.35, // over 1: finer near the middle
  lookCurve: 2,
  trigger: 0.08,
  yaw: 2.5, // radians a second at full look
  pitch: 1.7,
  boost: 0.55, // extra turn speed after the stick is held at the rim
  boostAfter: 0.22,
}

/** Whose pad it is, by what it calls itself; '' when nobody knows. Only the marks on the screen depend on it. */
export const padFamily = (id = '') =>
  /xbox|xinput|045e/i.test(id)
    ? 'xbox'
    : /054c|dualsense|dualshock|playstation|wireless controller/i.test(id)
      ? 'playstation'
      : /057e|nintendo|switch|joy-?con/i.test(id)
        ? 'nintendo'
        : ''

/** A stick as {x, y}: the dead zone is a circle, and what is left is stretched back to 0..1 and curved. */
export function shape(x = 0, y = 0, dead = PAD.dead, curve = PAD.curve) {
  const r = Math.hypot(x, y)
  if (r <= dead) return {x: 0, y: 0, r: 0}
  const t = Math.min(1, (r - dead) / (PAD.edge - dead)),
    k = t ** curve
  return {x: (x / r) * k, y: (y / r) * k, r: k}
}
const squeeze = v => (v > PAD.trigger ? Math.min(1, (v - PAD.trigger) / (1 - PAD.trigger)) : 0)

/** One reading of a standard-layout pad. `before` is the reading before, for what has just gone down or up. */
export function readPad(pad, before) {
  const axis = i => pad.axes[i] || 0,
    buttons = pad.buttons.map(b => b.pressed || b.value > 0.5),
    move = shape(axis(0), axis(1)),
    look = shape(axis(2), axis(3), PAD.lookDead, PAD.lookCurve),
    brake = squeeze(pad.buttons[6]?.value || 0),
    gas = squeeze(pad.buttons[7]?.value || 0)
  return {
    move,
    look,
    brake,
    gas,
    buttons,
    down: buttons.map((b, i) => b && !before?.buttons[i]),
    used: move.r > 0 || look.r > 0 || gas > 0 || brake > 0 || buttons.some(Boolean),
  }
}
