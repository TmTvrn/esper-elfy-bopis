// Focus in one place. Keyboard, mouse, touch and gamepad all move the same ring, and the ring is a drop of water: its front
// runs ahead, its back catches up. Newest screen first: only the one on top listens.
import {everyFrame, calm, Spring} from './motion.mjs'
import {ring, smooth, POINTS} from './shapes.mjs'
import {skinOf, svg} from './skin.mjs'
import {voice} from './voice.mjs'

const SPAN = 1.05 // how much farther a thing off to the side counts than one straight ahead
const stack = []
const KEYS = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
  Enter: 'ok',
  NumpadEnter: 'ok',
  Space: 'ok',
  KeyE: 'ok',
  Escape: 'back',
  Backspace: 'back',
  PageUp: 'prev',
  PageDown: 'next',
}
const WAY = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]}

const seen = e => {
  const r = e.getBoundingClientRect()
  return r.width > 2 && r.height > 2 && !e.disabled && getComputedStyle(e).visibility !== 'hidden'
}
/**
 * root: the .dew element whose buttons can be reached. back(): what Escape or B does; false lets the key go on.
 * keys: false when somebody else sends the keys through act(). first: what is lit at the start.
 * Returns {act('up'|'down'|'left'|'right'|'ok'|'back'|'prev'|'next'), to(element), quiet(on), end(), at}
 */
export function createFocus(root, {back, first, keys = true, shape} = {}) {
  let at = null,
    place = 0, // where it stands among the others
    byHand = false, // the ring shows once the keys or the pad are used, or on hover
    off = false
  const ringOf = drawRing(root)
  const all = () => [...root.querySelectorAll('button,[data-focus]')].filter(e => !e.closest('[inert]') && seen(e))
  function to(e, {silent, soft} = {}) {
    if (!e || e === at) return
    at?.removeAttribute('data-lit')
    at?.dispatchEvent(new CustomEvent('dw:unlit', {bubbles: true}))
    at = e
    place = Math.max(0, all().indexOf(e))
    e.setAttribute('data-lit', '')
    if (!soft) {
      e.focus?.({preventScroll: true})
      e.scrollIntoView?.({block: 'nearest', inline: 'nearest', behavior: calm() ? 'auto' : 'smooth'})
    }
    e.dispatchEvent(new CustomEvent('dw:lit', {bubbles: true}))
    ringOf.to(e, shape)
    if (!silent) {
      const list = all()
      voice('tick', {at: list.indexOf(e) / Math.max(1, list.length - 1)})
    }
  }
  function step(way) {
    const gone = at && (!at.isConnected || !seen(at))
    if (gone) at = null
    const list = all()
    // What was lit has left: its neighbor takes over, not the top of the page.
    if (!at) return to(gone ? list[Math.min(place, list.length - 1)] : first?.isConnected ? first : list[0])
    // A slider keeps left and right for itself.
    if (at.dwStep && (way === 'left' || way === 'right')) return at.dwStep(way === 'left' ? -1 : 1)
    const a = at.getBoundingClientRect(),
      [ux, uy] = WAY[way],
      ax = a.x + a.width / 2,
      ay = a.y + a.height / 2
    let best = null,
      low = Infinity
    for (const e of list) {
      if (e === at) continue
      const b = e.getBoundingClientRect(),
        // measured from the edge we leave to the nearest edge of the other
        ahead = ux ? (ux > 0 ? b.x - a.right : a.x - b.right) : uy > 0 ? b.y - a.bottom : a.y - b.bottom,
        center = (b.x + b.width / 2 - ax) * ux + (b.y + b.height / 2 - ay) * uy
      if (center <= 1 || ahead < -Math.min(a[ux ? 'width' : 'height'], b[ux ? 'width' : 'height']) * 0.5) continue
      const aside = ux
          ? Math.max(0, b.y - a.bottom, a.y - b.bottom) * 2 + Math.abs(b.y + b.height / 2 - ay) * 0.3
          : Math.max(0, b.x - a.right, a.x - b.right) * 2 + Math.abs(b.x + b.width / 2 - ax) * 0.3,
        cost = Math.max(0, ahead) + aside * SPAN
      if (cost < low) {
        low = cost
        best = e
      }
    }
    best ? to(best) : ringOf.nudge(ux, uy)
  }
  /** The page before or after, where there are tabs: the shoulders of a pad. */
  function turn(d) {
    const bar = [...root.querySelectorAll('.dw-tabs')].find(e => e.dw?.step && seen(e))
    if (!bar) return false
    bar.dw.step(d)
    // What was lit went with its page, or was the tab of it: the new tab is lit.
    if (!at?.isConnected || !seen(at) || bar.contains(at)) to(bar.querySelector('[aria-selected=true]'), {silent: true})
    return true
  }
  function act(a) {
    if (waiting) return (waiting(null), true) // a pad cannot be the new key
    if (off) return false
    if (a === 'prev' || a === 'next') return turn(a === 'prev' ? -1 : 1)
    if (WAY[a]) {
      byHand = true
      ringOf.show(true)
      step(a)
      return true
    }
    if (a === 'ok') {
      if (!at) return (step('down'), true)
      at.classList.add('dw-squeeze')
      at.dwPress?.(true)
      setTimeout(
        e => {
          e.classList.remove('dw-squeeze')
          e.dwPress?.(false)
        },
        90,
        at,
      )
      at.click()
      return true
    }
    if (a === 'back') return back ? back() !== false : false
    return false
  }
  const me = {
    act,
    to,
    step,
    get at() {
      return at
    },
    /** Hold still while something else is on top, or while a launch plays. */
    quiet(on) {
      off = on
      ringOf.show(!on && byHand)
    },
    refresh: () => ringOf.to(at, shape),
    end() {
      const i = stack.indexOf(me)
      if (i >= 0) stack.splice(i, 1)
      root.removeEventListener('pointerover', over)
      root.removeEventListener('focusin', into)
      ringOf.end()
    },
    keys,
    hears: () => !off && root.isConnected,
  }
  const over = e => {
    if (e.pointerType === 'touch') return
    const b = e.target.closest?.('button,[data-focus]')
    if (b && root.contains(b) && !b.disabled) {
      ringOf.show(true)
      to(b, {soft: true})
    }
  }
  const into = e => {
    const b = e.target.closest?.('button,[data-focus]')
    if (b) to(b, {silent: true, soft: true})
  }
  root.addEventListener('pointerover', over)
  root.addEventListener('focusin', into)
  stack.push(me)
  if (first) {
    ringOf.show((byHand = !matchMedia('(pointer:coarse)').matches))
    requestAnimationFrame(() => first.isConnected && to(first, {silent: true}))
  }
  return me
}
export const topFocus = () => stack.findLast(f => f.hears())

let waiting = null
/** The next key pressed goes to fn(code) and nowhere else; fn(null) when Escape, a pad or a click called it off. */
export function nextKey(fn) {
  waiting?.(null)
  const mine = code => {
    waiting = null
    removeEventListener('pointerdown', drop, true)
    fn(code)
  }
  const drop = () => mine(null)
  waiting = mine
  addEventListener('pointerdown', drop, true)
}

if (typeof window !== 'undefined')
  addEventListener(
    'keydown',
    e => {
      if (waiting) {
        e.preventDefault()
        e.stopImmediatePropagation()
        if (!e.repeat) waiting(e.code === 'Escape' ? null : e.code)
        return
      }
      const f = topFocus(),
        a = KEYS[e.code]
      if (e.defaultPrevented || !f?.keys || !a || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
        return
      if (e.repeat && (a === 'ok' || a === 'back')) return e.preventDefault()
      if (f.act(a)) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    },
    true,
  )

/** The ring itself: as many springs as a shape has points. Those that face the way it runs are quicker than those behind. */
function drawRing(root) {
  const s = svg('svg', {class: 'dw-ring', 'aria-hidden': 'true'}),
    lines = ['halo', 'line', 'edge', 'core', 'run'].map(c => s.appendChild(svg('path', {class: c, pathLength: 100}))),
    pts = Array.from({length: POINTS}, () => [new Spring(0, 'focus'), new Spring(0, 'focus')])
  s.style.opacity = 0
  root.append(s)
  let shown = false,
    target = null,
    form = null,
    stop = null,
    placed = false,
    box = null
  const aim = () => {
    if (!target?.isConnected) return false
    const r = target.getBoundingClientRect()
    if (!r.width || !r.height) return true // its screen is not open yet: wait for it
    const key = [r.x, r.y, r.width, r.height].map(v => Math.round(v * 2)).join() + skinOf(target)?.name
    if (key === box) return true
    box = key
    // Fixed children of a transformed parent count from that parent.
    const o = s.getBoundingClientRect(),
      k = r.width / (target.offsetWidth || r.width),
      P = ring(r.width / k, r.height / k, form || target.dwShape || skinOf(target)?.name || 'pod', 5)
    P.forEach(([x, y], i) => {
      pts[i][0].to = r.x - o.x + x * k
      pts[i][1].to = r.y - o.y + y * k
    })
    return true
  }
  const paint = () => {
    const d = smooth(pts.map(([x, y]) => [x.at, y.at]))
    for (const l of lines) l.setAttribute('d', d)
  }
  /** Stands on its target at once, without running there. */
  function land() {
    for (const p of pts) for (const c of p) c.jump(c.to)
    placed = true
    paint()
    s.style.opacity = shown ? 1 : 0
  }
  function follow() {
    stop ??= everyFrame(dt => {
      if (!aim()) {
        s.style.opacity = 0
        stop = null
        return false
      }
      if (!placed) {
        if (box) land()
        return
      }
      let moving = false
      for (const [x, y] of pts) moving = x.step(dt) | y.step(dt) || moving
      if (moving) paint()
      // It keeps looking, at no cost, in case the thing under it moves.
    })
  }
  return {
    to(e, f) {
      target = e
      form = f
      box = null
      if (!e || !aim()) return
      if (!box) return follow()
      if (!placed || calm()) land()
      else {
        let dx = 0,
          dy = 0
        for (const [x, y] of pts) {
          dx += x.to - x.at
          dy += y.to - y.at
        }
        const d = Math.hypot(dx, dy) || 1,
          cx = pts.reduce((a, p) => a + p[0].to, 0) / POINTS,
          cy = pts.reduce((a, p) => a + p[1].to, 0) / POINTS,
          far = Math.max(1, ...pts.map(([x, y]) => Math.hypot(x.to - cx, y.to - cy)))
        for (const [x, y] of pts) {
          const front = (((x.to - cx) * dx + (y.to - cy) * dy) / d / far + 1) / 2 // 1 at the front, 0 at the back
          x.k = y.k = 250 + 430 * front
          x.c = y.c = 25 + 15 * front
        }
      }
      // One glint runs round it and rests at the upper left, where the light comes from.
      if (!calm() && shown) lines[4].animate?.([{strokeDashoffset: 0}, {strokeDashoffset: -100}], {duration: 900, easing: 'cubic-bezier(.2,.7,.2,1)'})
      paint()
      s.style.opacity = shown ? 1 : 0
      follow()
    },
    show(on) {
      shown = on
      s.style.opacity = on && target ? 1 : 0
    },
    /** Nothing lies that way: lean there and come back. */
    nudge(ux, uy) {
      if (calm()) return
      for (const [x, y] of pts) {
        x.v += ux * 260
        y.v += uy * 260
      }
      follow()
    },
    end() {
      stop?.()
      s.remove()
    },
  }
}
