// Four glass drops on a stem, one for each tote on the cart. They fill as the order fills, swell and glow as its promise runs out, and sweat
// when something frozen inside is getting warm. The card beside them says what to look for next, for the most urgent of them.
import {make, dress, toy, landMark, calm, TOTE} from './kit.mjs'
import {PILL} from './glance-glass.mjs'
import {svg} from './skin.mjs'
import {Spring} from './motion.mjs'

const W = 70,
  H = 88,
  GAP = 12,
  SOON = 60, // seconds left: the pod says so
  EMPTY = 0.8, // an empty tote is this much smaller
  LAST = 25, // seconds left: it cannot be missed
  WIDE = 4 * (W + GAP) - GAP,
  STEM = 34 // from the card down to the tips of the drops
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
// A drop: a tip that hangs from the stem, and a round belly.
const BUD = 'M35 1.5C36.5 5.5 39.5 7.5 44 9.2C60 15 69 32.5 69 51.5C69 74 55 87 35 87S1 74 1 51.5C1 32.5 10 15 26 9.2C30.5 7.5 33.5 5.5 35 1.5Z',
  WAVE = `M0 6Q${W / 4} -2 ${W / 2} 6T${W} 6T${W * 1.5} 6T${W * 2} 6V${H + 20}H0Z`,
  CREST = WAVE.slice(0, WAVE.indexOf('V'))

/** The light behind the drop and the drop of melt water are pieces of their own, so that they can move without the glass being drawn again. */
function podOf(i) {
  const el = make('div', 'tote'),
    c = TOTE[i].color
  el.style.setProperty('--full', c)
  el.innerHTML = `<i class="glow"></i><svg viewBox="0 0 ${W} ${H}"><defs><clipPath id="dwtp${i}"><path d="${BUD}"/></clipPath><linearGradient id="dwtl${i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="0" class="l0"/><stop offset=".45" class="l1"/><stop offset="1" class="l2"/></linearGradient><linearGradient id="dwta${i}" x2=".25" y2="1"><stop offset="0" class="a0"/><stop offset="1" class="a1"/></linearGradient><linearGradient id="dwtg${i}" x1=".3" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient><radialGradient id="dwts${i}" cx=".5" cy=".5" r=".56"><stop offset=".55" stop-color="#0e2c55" stop-opacity="0"/><stop offset="1" stop-color="#0e2c55" stop-opacity=".18"/></radialGradient></defs>
<path class="back" d="${BUD}" fill="url(#dwta${i})"/><g clip-path="url(#dwtp${i})"><g class="rise"><path class="far" d="${WAVE}" transform="translate(-${W / 2} -4)"/><g class="wave"><path d="${WAVE}" fill="url(#dwtl${i})"/><path class="crest" d="${CREST}"/></g></g><g class="sweat"><circle cx="15" cy="26" r="3"/><circle cx="54" cy="24" r="2.4"/><circle cx="59" cy="46" r="3.4"/><circle cx="16" cy="62" r="2.2"/></g><path class="shade" d="${BUD}" fill="url(#dwts${i})"/><path class="bounce" d="M14 71C22 82 48 82 56 71C50 78 20 78 14 71Z"/></g><path class="edge" d="${BUD}"/><path class="line" d="${BUD}" transform="translate(${W / 2} ${H / 2 + 1}) scale(.915) translate(-${W / 2} -${H / 2})"/><path class="gleam" fill="url(#dwtg${i})" d="M10.5 41C12 28 19 18.5 28 14.5C31 13.5 32 16.5 29.5 18.5C22 24 18.5 31 17.5 41.5C17 46.5 10 46.5 10.5 41Z"/><g class="tag" transform="translate(${W / 2} 49) scale(2.05) translate(-12 -12)"><path d="${TOTE[i].mark}"/><text x="${[12, 12, 12.8, 9.3][i]}" y="${[17.6, 16.4, 15.8, 16][i]}">${i + 1}</text></g></svg><i class="drip"></i>`
  const rise = el.querySelector('.rise'),
    left = duePill(),
    level = new Spring(0, 'settle'),
    size = new Spring(EMPTY, 'jelly')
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
      level.to = !o ? 0 : o.state === 'packed' ? 0.94 : got ? 0.12 + 0.74 * (got / want) : 0 // full still leaves some air, so the surface shows
      const late = o && o.left < LAST,
        soon = o && o.left < SOON
      size.to = !o ? EMPTY : late ? 1.06 : 1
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

/** Where the drops hang, along the stem. */
const PEG = [0, 1, 2, 3].map(i => i * (W + GAP) + W / 2)
/** The card's glass runs down in a point and touches the stem over the drop it speaks for. */
const NECK = 'M-30-6C-16-4-8.5 3-4 12.5Q0 20 4 12.5C8.5 3 16-4 30-6Z',
  SIDES = 'M-36-.8C-18-.6-9 3.5-4.4 13Q0 21 4.4 13C9 3.5 18-.6 36-.8',
  WET = 'M-31-4.4C-15-3.6-6.5 2-2.4 10.5Q0 14.5 2.4 10.5C6.5 2 15-3.6 31-4.4'
export function createTotePods() {
  const el = make('div', 'totes'),
    stem = 'M7 3.5C4 11 11 16 24 17C78 20 120 25 176 24.5S272 21 296 15.5C306 13 311 9 308 3.5',
    // where the stem is, over each drop
    low = [18, 21.5, 24, 19],
    vine = svg('svg', {class: 'vine', viewBox: `0 0 ${WIDE} ${STEM}`}),
    pods = [0, 1, 2, 3].map(podOf),
    row = make(
      'div',
      'pods',
      pods.map(p => p.el),
    ),
    time = duePill(),
    pic = make('div', 'pic'),
    where = make('div', 'where'),
    card = make('div', 'next', [pic, where])
  vine.innerHTML = `<defs><linearGradient id="dwneck" x2="0" y2="1"><stop offset="0" class="n0"/><stop offset="1" class="n1"/></linearGradient></defs><path class="air" d="${stem}"/><path class="dark" d="${stem}"/>${PEG.map((x, i) => `<path class="peg" d="M${x - 5} ${low[i]}Q${x - 2.5} ${low[i] + 5} ${x - 3.5} ${STEM + 5}H${x + 3.5}Q${x + 2.5} ${low[i] + 5} ${x + 5} ${low[i]}Z"/>`).join('')}<path class="line" d="${stem}"/><path class="core" d="${stem}"/><path class="shine" d="${stem}" transform="translate(0 -1.2)"/><g class="neck"><path fill="url(#dwneck)" d="${NECK}"/><path class="sides" d="${SIDES}"/><path class="wet" d="${WET}"/></g>`
  const neck = vine.querySelector('.neck')
  dress(card, {shape: PILL, lift: 2})
  el.append(card, vine, row)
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
          slide.to = PEG[urgent]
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
        neck.style.transform = `translateX(${Math.min(WIDE - 48, Math.max(48, x))}px)`
      }
    },
  }
}
