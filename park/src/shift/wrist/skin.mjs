// The glass itself. dress(element) lays a drawn pane behind the element's content and keeps it the element's size.
// Nothing here blurs what is behind it: over a moving scene that costs too much. Depth, inner light and rim are painted.
import {corners, ring, smooth, SHAPES} from './shapes.mjs'
import {everyFrame, calm, Spring} from './motion.mjs'

const NS = 'http://www.w3.org/2000/svg'
let made = 0
export const svg = (tag, attrs = {}, html) => {
  const e = document.createElementNS(NS, tag)
  for (const k in attrs) e.setAttribute(k, attrs[k])
  if (html != null) e.innerHTML = html
  return e
}
const skins = new WeakMap()
const watcher =
  typeof ResizeObserver === 'undefined'
    ? null
    : new ResizeObserver(list => {
        for (const {target} of list) skins.get(target)?.fit()
      })

/**
 * shape: a name in SHAPES or a shape of your own. flat: no highlight and no light on the floor of the glass, for wells and quiet rows.
 * lift: how high it floats, which its shadow tells. 1 rests on what is below, 2 floats over the park, 3 is raised over everything.
 * The colors come from CSS: --a, --b, --c for the body, --rim-a and --rim-b for the edge, --deep for the shade; --body is its strength.
 * Returns {shape(next), morph(next), fit(), path, painted}: set painted(path) to hear of every change; morph flows from one shape into the next; the same skin is returned when the element is already dressed.
 */
export function dress(el, {shape = 'pod', flat = false, lift = 1} = {}) {
  if (skins.has(el)) return skins.get(el)
  const id = 'dw' + ++made,
    s = svg('svg', {class: 'dw-skin' + (flat ? ' flat' : lift > 1 ? ' lift' + lift : ''), 'aria-hidden': 'true'})
  s.innerHTML = `<defs><linearGradient id="${id}b" x1="0" y1="0" x2=".12" y2="1"><stop offset="0" class="ga"/><stop offset=".5" class="gb"/><stop offset="1" class="gc"/></linearGradient>${
    flat
      ? ''
      : `<radialGradient id="${id}f" cx=".5" cy="1.02" r=".62" fx=".42"><stop offset="0" class="gf"/><stop offset="1" class="gf0"/></radialGradient>`
  }<linearGradient id="${id}r" x1=".1" y1="0" x2=".3" y2="1"><stop offset="0" class="ra"/><stop offset=".45" class="rm"/><stop offset="1" class="rb"/></linearGradient><linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ha"/><stop offset="1" class="hb"/></linearGradient><clipPath id="${id}c"><path/></clipPath></defs><path class="body" fill="url(#${id}b)"/>${
    flat
      ? ''
      : `<g clip-path="url(#${id}c)"><path class="floor" fill="url(#${id}f)"/><path class="depth"/><path class="wall"/><path class="gleam" fill="url(#${id}h)"/><path class="caustic"/></g>`
  }<path class="rim" stroke="url(#${id}r)"/>`
  el.classList.add('dw-dressed')
  el.prepend(s)
  const all = [...s.querySelectorAll('path')],
    [clip, body] = all,
    q = n => s.querySelector('.' + n),
    parts = {floor: q('floor'), depth: q('depth'),
      wall: q('wall'), rim: q('rim'), gleam: q('gleam'), caustic: q('caustic')}
  let w = 0,
    h = 0,
    flow = null // {from, rim, k}: on the way from another shape
  const rings = () => [ring(w, h, shape), ring(w, h, shape, -0.8)],
    between = (P, Q, k) => (P ? Q.map(([x, y], i) => [P[i][0] + (x - P[i][0]) * k, P[i][1] + (y - P[i][1]) * k]) : Q),
    paint = () => {
      let [out, rim] = rings()
      if (flow) {
        out = between(flow.from, out, flow.k.at)
        rim = between(flow.rim, rim, flow.k.at)
        flow.now = [out, rim]
      }
      const d = (skin.path = smooth(out))
      for (const p of [clip, body, parts.depth, parts.wall, parts.floor]) p?.setAttribute('d', d)
      parts.rim.setAttribute('d', smooth(rim))
      skin.painted?.(d)
    }
  const skin = {
    path: '',
    el,
    get name() {
      return shape
    },
    fit(force) {
      const W = el.offsetWidth,
        H = el.offsetHeight
      if (!W || !H || (!force && W === w && H === h)) return
      w = W
      h = H
      s.setAttribute('viewBox', `0 0 ${w} ${h}`)
      if (flow) flow.from = flow.rim = null
      paint()
      if (parts.gleam) {
        const [g, c] = light(w, h, shape)
        parts.gleam.setAttribute('d', g)
        parts.caustic.setAttribute('d', c)
      }
    },
    shape(next) {
      shape = next
      skin.fit(true)
    },
    /** Flows into another shape; with reduced motion it simply takes it. */
    morph(next, kind = 'press') {
      if (next === shape) return
      if (!w || calm()) return skin.shape(next)
      const [from, rim] = flow?.now || rings(),
        running = !!flow
      shape = next
      flow = {from, rim, k: new Spring(0, kind)}
      flow.k.to = 1
      if (!running)
        everyFrame(dt => {
          const on = flow.k.step(dt) && el.isConnected
          if (!on) flow = null
          paint()
          return on
        })
    },
  }
  skins.set(el, skin)
  watcher?.observe(el)
  skin.fit()
  return skin
}
export const skinOf = el => skins.get(el)

/** The window's reflection near the top, and the thread of light that water throws on the floor of the glass. */
function light(w, h, shape) {
  const least = Math.min(w, h),
    S = SHAPES[shape] || shape,
    [l, r] = corners(S, least).map(v => Math.min(least * 0.5, v)),
    g = Math.min(5, least * 0.07), // the gap between edge and reflection
    deep = Math.min(least * 0.4, 30),
    x0 = l * 0.42 + g,
    x1 = w - r * 0.5 - g
  const gleam = `M${x0} ${g + l * 0.24}C${l * 0.7 + g} ${g + 1} ${l + g} ${g} ${l + w * 0.12} ${g}L${w - r - g} ${g}C${w - r * 0.7} ${g} ${x1} ${g + r * 0.1} ${x1} ${g + r * 0.26}C${w * 0.8} ${deep * 0.62} ${w * 0.45} ${deep * 0.55} ${l * 0.8 + g} ${deep * 0.95}C${x0 + l * 0.1} ${deep} ${x0 - 2} ${deep * 0.8} ${x0} ${g + l * 0.24}Z`
  // The ripple keeps in the empty strip under the last line. Low glass and round buttons have no such strip.
  if (h < 48 || (h < 160 && w < h * 1.5)) return [gleam, '']
  const y = h - Math.min(S.bow ?? 0, least * 0.08) - Math.max(2.5, Math.min(5, least * 0.02)),
    a = Math.min(2.4, least * 0.018)
  let c = `M${w * 0.16} ${y}`
  const n = Math.max(2, Math.round((w * 0.62) / 46)),
    step = (w * 0.62) / n
  for (let i = 0; i < n; i++)
    c += `q${(step * 0.5).toFixed(1)} ${(i % 2 ? a : -a) * (1 + (i % 3) * 0.4)} ${step.toFixed(1)} ${i % 2 ? a * 0.3 : 0}`
  return [gleam, c]
}
