// Menus worked without a mouse: the focus moves between what can be pressed, the way a stick points.

const CAN = 'button,input,select,a[href],[tabindex]:not([tabindex="-1"])'
const seen = e => !e.disabled && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'

/** way: 'up'|'down'|'left'|'right'|'ok'. root: the screen on top. */
export function steerFocus(way, root = document.body) {
  const all = [...root.querySelectorAll(CAN)].filter(seen),
    at = all.includes(document.activeElement) ? document.activeElement : null
  if (!all.length) return
  if (!at) return all[0].focus()
  if (way === 'ok') return at.click()
  if (at.type === 'range' && (way === 'left' || way === 'right')) {
    at[way === 'left' ? 'stepDown' : 'stepUp']()
    at.dispatchEvent(new Event('input', {bubbles: true}))
    return
  }
  const from = at.getBoundingClientRect(),
    [dx, dy] = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]}[way]
  let best = null,
    cost = Infinity
  for (const e of all) {
    if (e === at) continue
    const to = e.getBoundingClientRect(),
      x = to.x + to.width / 2 - from.x - from.width / 2,
      y = to.y + to.height / 2 - from.y - from.height / 2,
      ahead = x * dx + y * dy
    if (ahead < 4) continue
    const c = ahead + 2.5 * Math.abs(x * dy - y * dx)
    if (c < cost) [best, cost] = [e, c]
  }
  // At the end of a column, go round to the other end.
  best ||= all[(all.indexOf(at) + (dx + dy > 0 ? 1 : all.length - 1)) % all.length]
  best.focus()
  best.scrollIntoView({block: 'nearest'})
}
