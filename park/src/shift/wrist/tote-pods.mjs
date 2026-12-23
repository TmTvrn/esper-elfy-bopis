// Four pods on a vine, one for each tote on the cart. They fill as the order fills, swell and glow as its promise runs out, and sweat
// when something frozen inside is getting warm. The card beside them says what to look for next, for the most urgent of them.
import {make, dress, toy, landMark, calm, TOTE} from './kit.mjs'
import {shapePath} from './shapes.mjs'
import {svg} from './skin.mjs'
import {Spring} from './motion.mjs'

const W = 66,
  H = 82,
  GAP = 12,
  SOON = 60, // seconds left: the pod says so
  LAST = 25, // seconds left: it cannot be missed
  WIDE = 4 * (W + GAP) - GAP
export const mmss = s => {
  const t = Math.max(0, Math.ceil(Math.abs(s)))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}
/** The tone of a time that runs out: nothing yet, a hint of coral, and coral. */
export const dueTone = left => (left < LAST ? 't-alarm bold' : left < SOON ? 't-alarm' : '')
/** A small pill with the time that is left. set(seconds, tone) writes only what is new. */
export function duePill() {
  const el = make('span', 'due')
  let was = null
  return {
    el,
    set(left, tone = dueTone(left)) {
      const now = left == null ? '' : (left < 0 ? '\u2212' : '') + mmss(left)
      if (now + tone === was) return
      was = now + tone
      el.textContent = now
      el.className = 'due ' + tone
      el.hidden = !now
    },
  }
}
const BUD = shapePath(W, H, 'bud'),
  WAVE = `M0 6Q${W / 4} -2 ${W / 2} 6T${W} 6T${W * 1.5} 6T${W * 2} 6V${H + 20}H0Z`

function podOf(i) {
  const el = make('div', 'tote')
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><defs><clipPath id="dwtp${i}"><path d="${BUD}"/></clipPath><linearGradient id="dwtl${i}" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".16" stop-color="${TOTE[i].color}"/><stop offset="1" stop-color="${TOTE[i].color}"/></linearGradient></defs>
<path class="back" d="${BUD}"/><g clip-path="url(#dwtp${i})"><g class="rise"><path class="wave" d="${WAVE}" fill="url(#dwtl${i})"/></g><g class="sweat"><circle cx="14" cy="24" r="3"/><circle cx="50" cy="18" r="2.4"/><circle cx="55" cy="42" r="3.4"/><circle cx="20" cy="52" r="2.2"/></g></g><path class="edge" d="${BUD}"/><path class="gleam" d="M9 30C9 17 17 8 32 7C22 13 17 20 16 32C15 38 9 38 9 30Z"/><g class="tag" transform="translate(${W / 2} 43) scale(1.8) translate(-12 -12)"><path d="${TOTE[i].mark}"/><text x="${[12, 12, 12.8, 9.3][i]}" y="${[18, 16.5, 15.8, 16][i]}">${i + 1}</text></g><path class="drip" d="M${W / 2} ${H}c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10Z"/></svg>`
  const rise = el.querySelector('.rise'),
    left = duePill(),
    level = new Spring(0, 'settle'),
    size = new Spring(0.7, 'jelly')
  el.append(left.el)
  let order = null,
    painted = null,
    scaled = null,
    poured = 0
  const pour = () => {
    poured = 2.2
    el.classList.add('pour')
  }
  return {
    el,
    get order() {
      return order
    },
    /** lit: this tote is where the thing in your hand goes. first: of all totes this one is the most pressing. */
    read(o, {lit, first, drip}) {
      if ((o?.no ?? null) !== (order?.no ?? null)) {
        size.v = o ? 5 : -3
        level.jump(0)
      }
      order = o
      const want = o ? o.lines.reduce((a, l) => a + l.qty, 0) || 1 : 1,
        got = o ? o.lines.reduce((a, l) => a + Math.min(l.got, l.qty), 0) : 0
      level.to = !o ? 0 : o.state === 'packed' ? 1 : 0.1 + 0.9 * (got / want)
      const late = o && o.left < LAST,
        soon = o && o.left < SOON
      size.to = !o ? 0.7 : late ? 1.08 : 1
      const cls = `tote ${o ? 'full' : 'empty'} ${soon ? 'soon' : ''} ${late ? 'late' : ''} ${o?.flash ? 'flash' : ''} ${o?.melt > 0.38 ? 'melt' : ''} ${drip ? 'drip' : ''} ${first ? 'first' : ''} ${poured > 0 ? 'pour' : ''} ${got === want && o ? 'whole' : ''} ${lit ? 'lit' : ''}`
      if (el.className !== cls) el.className = cls
      if (soon) left.set(o.left)
    },
    frame(dt) {
      level.step(dt)
      size.step(dt)
      if (poured > 0 && (poured -= dt) <= 0) el.classList.remove('pour')
      const y = Math.round((H + 4 - level.at * (H - 6)) * 2) / 2,
        s = Math.round(size.at * 200) / 200
      if (y !== painted) rise.setAttribute('transform', `translate(0 ${(painted = y)})`)
      if (s !== scaled) el.style.transform = `scale(${(scaled = s)})`
    },
    kick(v) {
      if (!v) return
      level.v += v
      pour()
    },
  }
}

/** A thin stem from the card down to the pod it speaks for. */
const neckPath = (a, b) => `M${a - 26} 0C${a - 9} 2 ${b - 5} 8 ${b - 4} 22L${b + 4} 22C${b + 5} 8 ${a + 9} 2 ${a + 26} 0Z`
export function createTotePods() {
  const el = make('div', 'totes'),
    vine = svg('svg', {class: 'vine', viewBox: `0 0 ${4 * (W + GAP) + 20} 40`}),
    pods = [0, 1, 2, 3].map(podOf),
    row = make(
      'div',
      'pods',
      pods.map(p => p.el),
    ),
    time = duePill(),
    pic = make('div', 'pic'),
    where = make('div', 'where'),
    card = make('div', 'next', [pic, where]),
    neck = svg('svg', {class: 'neck', viewBox: `0 0 ${WIDE} 50`, preserveAspectRatio: 'none'})
  vine.innerHTML = `<path class="line" d="M2 3C14 14 80 2 130 12S240 22 ${4 * (W + GAP)} 8c10-4 14-8 10-12"/><path class="shine" d="M2 2C14 13 80 1 130 11S240 21 ${4 * (W + GAP)} 7"/>${pods.map((_, i) => `<path class="bulb" d="M${i * (W + GAP) + W / 2 - 7} ${[13, 9, 14, 13][i]}q5 10 3 20h8q-2-10 3-20Z"/>`).join('')}`
  neck.innerHTML = '<path/>'
  dress(card, {shape: 'pane', lift: 2})
  el.append(card, neck, vine, row)
  let shown = null,
    urgent = -1
  const slide = new Spring(0, 'focus')
  let slid = null
  return {
    el,
    read(v) {
      const on = v.orders.filter(o => o.tote >= 0)
      const first = on.reduce((a, o) => (o.left < LAST && !(a?.left <= o.left) ? o : a), null),
        drip = on.reduce((a, o) => (o.melt > 0.72 && !(a?.melt >= o.melt) ? o : a), null)
      for (let i = 0; i < 4; i++) {
        const o = on.find(o => o.tote === i) || null
        pods[i].read(o, {lit: v.hand?.kind === 'pack' && v.cart.lit === i, first: o && o === first, drip: o && o === drip})
      }
      // The next thing: the line the player chose, else the first open line of the most urgent order.
      const o = on.find(o => o.lines.some(l => l.now && l.state === 'open')) || on.find(o => o.lines.some(l => l.state === 'open')),
        l = o && (o.lines.find(l => l.now && l.state === 'open') || o.lines.find(l => l.state === 'open')),
        key = l ? [o.no, l.key, l.got, l.shelf].join() : ''
      card.classList.toggle('on', !!l)
      neck.classList.toggle('on', !!l)
      if (key !== shown) {
        shown = key
        if (l) {
          pic.replaceChildren(toy(l.key), ...(l.qty > 1 ? [make('span', 'many', `${l.got}/${l.qty}`)] : []))
          where.replaceChildren(make('div', 'land', [landMark(l.land), make('b', '', l.shelf), time.el]), make('div', 'name', l.landName))
          calm() || card.animate?.([{transform: 'scale(.96)'}, {transform: 'none'}], {duration: 220, easing: 'ease-out'})
        }
      }
      if (o) {
        time.set(o.left)
        if (o.tote !== urgent) {
          urgent = o.tote
          slide.to = urgent * (W + GAP) + W / 2
          if (slid == null) slide.jump(slide.to)
        }
      }
    },
    event(e) {
      if (e.kind === 'picked') for (const p of pods) if (p.order?.no === (e.order?.no ?? e.order)) p.kick(1.6)
      if (e.kind === 'hit' && e.force !== 'brush') for (const p of pods) p.kick((e.force === 'crash' ? 3 : 1.5) * (p.order ? 1 : 0))
    },
    frame(dt) {
      for (const p of pods) p.frame(dt)
      slide.step(dt)
      const x = Math.round(slide.at * 2) / 2
      if (x !== slid) {
        slid = x
        // The skin between the card and its pod.
        neck.firstChild.setAttribute('d', neckPath(Math.min(WIDE - 70, Math.max(64, x)), x))
      }
    },
  }
}
