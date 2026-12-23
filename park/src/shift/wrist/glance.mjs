// In play: the little that is always on glass, and the rest that comes only when it matters. It reads the day ten times a second
// and writes to the page only what is different from last time.
import {make, dress, addCss} from './kit.mjs'
import {place, placesRoot, touchPlaces} from './places.mjs'
import {glanceCss} from './glance-style.mjs'
import {createSunArc} from './sun-arc.mjs'
import {createScore} from './score.mjs'
import {createTotePods, dueTone} from './tote-pods.mjs'
import {createOffers} from './offers.mjs'
import {createCurb} from './curb.mjs'
import {createChargeTube} from './charge-tube.mjs'
import {createNotes} from './notes.mjs'
import {createPalm} from './palm.mjs'
import {createSonar} from './sonar.mjs'
import {icon} from './icons.mjs'
import {promptWords} from './prompt-words.mjs'

const READ_EVERY = 0.1, // seconds between two looks at the day
  FAST = 2.2 // at this speed the middle of the picture belongs to the road
/** keyFor(action): what to press, for the device last used. face(id): a picture of a colleague. touch(): are thumbs on the glass. act(name, value): to the day. raise(): opens the cuff. sonar: {scene, cam, spotOf(line), level()} or nothing without a park. */
export function createGlance({keyFor, still, sonar, hour, face, touch = () => false, act = () => {}, raise}) {
  addCss('dw-glance-css', glanceCss)
  const inPlace = {
      sun: createSunArc(),
      score: createScore(),
      offer: createOffers({keyFor, raise}),
      shelf: createTotePods({still}),
      arrivals: createCurb({still}),
      talk: createNotes({keyFor, face, raise}),
      choice: createPalm({act, keyFor}),
    },
    pieces = Object.values(inPlace),
    tube = createChargeTube({still}),
    prompt = make('div', 'prompt', [make('span', 'dw-key'), make('b', 'spot'), make('span', 'what', [make('b'), make('span', 'rest')])]),
    pinger = make('div', 'pinger', {
      html: `<svg viewBox="0 0 60 60"><circle class="groove" cx="30" cy="30" r="25"/><circle class="level" cx="30" cy="30" r="25" pathLength="100" stroke-dasharray="100 200" transform="rotate(-90 30 30)"/></svg>${icon('ping')}<span class="dw-key"></span>`,
    })
  dress(prompt, {shape: 'pod', lift: 2})
  dress(pinger, {shape: 'bead', lift: 2})
  inPlace.offer.el.classList.add('t-frost') // new, not an emergency
  const spots = {...Object.fromEntries(Object.entries(inPlace).map(([k, p]) => [k, p.el])), charge: tube.el, ping: pinger, prompt},
    away = Object.entries(spots).map(([name, el]) => place(name, el, {hour})).concat(place('prompt', inPlace.talk.answer, {hour})),
    root = placesRoot(),
    ping = createSonar({...sonar, root, still})
  touchPlaces(!!touch())
  const level = pinger.querySelector('.level'),
    pingKey = pinger.querySelector('.dw-key'),
    [capKey, spot, what, rest] = ['.dw-key', '.spot', '.what b', '.rest'].map(q => prompt.querySelector(q))
  let wait = 0,
    view = null,
    said = '',
    loud = '',
    ready = null
  const read = day => {
    view = day.view()
    root.dw.light()
    touchPlaces(!!touch())
    for (const p of pieces) p.read?.(view)
    // One strong movement at a time, for whatever is lost first. Everything else that is urgent holds still and keeps its color.
    const totes = view.orders.filter(o => o.tote >= 0 && dueTone(o.left).includes('bold')).map(o => o.left),
      tote = totes.length ? Math.min(...totes) : null,
      car = inPlace.arrivals.late,
      most =
        car != null && !(tote < car && tote != null) ? 'car' : tote != null ? 'tote' : view.hand?.kind === 'pack' && view.cart.lit >= 0 ? 'lit' : ''
    if (most !== loud) {
      loud = most
      loud ? (root.dataset.loud = loud) : delete root.dataset.loud
    }
    const p = view.drive.speed > FAST ? null : view.prompt,
      now = p ? p.verb + '|' + p.text + '|' + keyFor('use') : ''
    if (now !== said) {
      said = now
      prompt.classList.toggle('on', !!p)
      if (p) {
        capKey.textContent = keyFor('use')
        const w = promptWords(p)
        spot.textContent = w.spot
        what.textContent = w.verb
        rest.textContent = w.rest && ' ' + w.rest
      }
    }
    const r = Math.round(view.ping.ready * 50) / 50
    if (r !== ready) {
      level.style.strokeDashoffset = 100 * (1 - r)
      pinger.classList.toggle('full', r >= 1)
      if (r >= 1 && ready != null) {
        pinger.classList.remove('again')
        void pinger.offsetWidth
        pinger.classList.add('again')
      }
      ready = r
      pingKey.textContent = keyFor('ping')
    }
  }
  const me = {
    root,
    get view() {
      return view
    },
    frame(day, dt, now) {
      if ((wait -= dt) <= 0) {
        wait = READ_EVERY
        read(day)
      }
      for (const p of pieces) p.frame?.(dt, view)
      tube.frame(dt, day.live?.() || view.drive)
      ping.frame(day, dt, now)
    },
    event(e, day) {
      for (const p of pieces) p.event?.(e, day)
      tube.event(e)
      ping.event(e, day)
      wait = 0
    },
    /** While the cuff is up the rest steps back. */
    dim(on) {
      root.classList.toggle('behind', on)
    },
    end() {
      ping.end()
      root.classList.remove('behind')
      root.hidden = false
      for (const go of away) go()
    },
  }
  return me
}
