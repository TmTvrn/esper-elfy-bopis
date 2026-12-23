// Every screen of the device, without the park.
//   node tools/day-shot.mjs out.jpg --lab wrist --do "lab.cuff(20)"
// lab.kit(hour, 1 stuff | 2 pieces) · play(hour, 'calm' | 'rush') · cuff(hour, page) · home(hour) · settings(hour) · result(hour, score) · behind(url): a picture to lay it on
import layout from '../../../data/layout.json'
import {lettering} from '../../style/lettering.mjs'
import {labPieces} from './lab-pieces.mjs'
import {labToys} from './lab-toys.mjs'
import {fakeView} from './fake-day.mjs'
import {createGlance} from './glance.mjs'
import {portraits} from '../crew-life/portraits.mjs'
import {createLessonCard} from '../training/lesson-card.mjs'
import {createCuff} from './cuff.mjs'
import {createHome} from './home/home.mjs'
import {openCatalog} from './catalog.mjs'
import {openResult} from './result.mjs'
import {openSettings} from './settings-screen.mjs'
import {everyFrame} from './motion.mjs'

// The crew has its own portraits, as in the park; the people made up for this page have drawn ones, and strangers none.
const drawn = color =>
    `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 90'><rect width='90' height='90' fill='%23314a86'/><ellipse cx='45' cy='58' rx='32' ry='38' fill='%23${color}'/><circle cx='35' cy='44' r='6'/><circle cx='56' cy='44' r='6'/></svg>`,
  FACES = Object.fromEntries(
    Object.entries({ferro: 'ff8f7a', ona: '62d6b4', bix: 'c7a4ff', prell: 'f08a5c', dov: 'a9b8c8'}).map(([id, c]) => [id, drawn(c)]),
  ),
  face = id => portraits()[id] || FACES[id.split(',')[0].toLowerCase()]
const CAP = {use: 'E', cuff: 'Tab', ping: 'F'}
const page = document.body.style
page.background = 'linear-gradient(#8fc4d8,#5b8fa8)'
const shown = []
const clean = () => {
  for (const s of shown.splice(0)) s()
}
/** A day that stands still but tells what it is asked. */
const day = mood => {
  const v = fakeView(mood)
  return {t: 0, me: {l: '0'}, v, view: () => v}
}
window.lab = {
  ready: lettering,
  shown,
  behind(url) {
    page.background = `center/cover url("${url}")`
  },
  kit(hour = 11, sheet = 1) {
    clean()
    shown.push(labPieces(hour, sheet))
  },
  /** extra: parts of the view to set, for example {hand: {...}}. */
  play(hour = 11, mood = 'rush', extra, touch = false) {
    clean()
    const d = day(mood),
      seen = d.view,
      g = createGlance({keyFor: a => CAP[a] || a, hour, sonar: {}, face, touch: () => touch}),
      stop = everyFrame((dt, now) => {
        d.t += dt
        d.view = () => ({...seen.call(d), ...extra})
        g.frame(d, dt, now)
      })
    shown.push(() => {
      stop()
      g.end()
    })
    return Object.assign((window.lab.now = {g, d}), {toString: () => 'ok'}) && undefined
  },
  /** The fullest the screen can get: a lesson, five cars, three speakers, a flash order and a prompt or a question. */
  full(hour = 11, touch = false, asks = false) {
    const still = {vehicle: 'cart', speed: 0, top: 9, charge: 0, boost: 0, line: false, drift: 0},
      v = fakeView('rush'),
      cars = v.orders.filter(o => o.car || o.near != null),
      choice = {
        title: 'Which tote?',
        options: ['Tote 1, Ozzil', 'Tote 2, Miri & Pock', 'Tote 3, Quill', 'Tote 4, Bao Bao'].map((label, id) => ({id, label})),
      }
    this.play(
      hour,
      'rush',
      {
        drive: still,
        orders: [...v.orders, {...cars[0], no: 9001, tote: -1}].filter(o => o.tote !== 3),
        ...(asks ? {choice} : {prompt: {verb: 'Hand the bags to', text: 'Professor Hob, bay C'}}),
      },
      touch,
    )
    const card = createLessonCard({label: () => 'Space', face}),
      {g, d} = window.lab.now
    shown.push(card.remove)
    card.show({who: 'Ottaline', say: 'Do not push it. Ride it.', text: 'Clock in at the machine to get your cuff.', action: 'x'})
    for (const e of [
      {from: 'gutter', name: 'Gutter', text: 'It is on your cuff. Thank you.'},
      {from: 'brightly', name: 'Mr. Brightly', text: 'Welcome, star! Your score is on your wrist. It is always on your wrist.'},
      {from: 'gutter', name: 'Gutter', text: 'Cart is full to the lamp. Take one of mine?', reply: [{id: 'y', label: 'Yes'}]},
    ])
      g.event({kind: 'message', ...e}, d)
  },
  /** Which pieces on the glass touch each other, or leave the screen. An empty list is right. */
  meets() {
    const seen = [
        ...document.querySelectorAll('.score,.lesson.on,.offers.on,.next.on,.pods,.sun,.prompt.on,.hand.on,.ask.on,.car,.note,.pinger'),
      ]
        .map(e => [e, e.getBoundingClientRect()])
        .filter(([e, r]) => r.width && getComputedStyle(e).opacity > 0.1),
      bad = []
    seen.forEach(([a, r], i) => {
      if (r.left < -1 || r.top < -4 || r.bottom > innerHeight + 1 || (r.right > innerWidth + 1 && !a.matches('.car')))
        bad.push(a.className + ' leaves')
      for (const [b, q] of seen.slice(i + 1))
        if (
          Math.min(r.right, q.right) - Math.max(r.left, q.left) > 2 &&
          Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 2 &&
          !a.contains(b) &&
          !b.contains(a)
        )
          bad.push(`${a.className} x ${b.className}`)
    })
    return bad
  },
  cuff(hour = 11, at = 'orders', mood = 'calm', touch = false) {
    clean()
    const v = fakeView(mood),
      c = createCuff({
        hour,
        ask: {act: (...a) => console.info('act', ...a), keyFor: a => CAP[a] || '', touch: () => touch, portrait: face},
        map: {
          ctx: {D: layout, P: layout, groups: {}},
          where: () => ({l: '0', x: -18, z: 12, yaw: 0.7}),
          bays: layout.jobs.filter(j => j.kind === 'bay').map((j, i) => ({tag: 'ABCDEFGH'[i], l: '0', x: j.x, z: j.z})),
        },
      })
    v.cart = {...v.cart, held: false, l: '0', x: 12, z: 30} // left somewhere, so that its pin shows
    c.raise(v, at)
    const stop = everyFrame(dt => c.frame(dt, v))
    shown.push(() => {
      stop()
      c.end()
    })
    window.lab.now = {c, v}
  },
  home(hour = 9, boot = false) {
    clean()
    const h = createHome({
      hour,
      boot,
      open: id => (console.info('open', id), undefined),
      leave() {},
      week: () => ({day: 2}),
      tags: () => ({spree: 'Best 48', shift: 'Best 91'}),
    })
    shown.push(() => h.close())
    window.lab.now = h
  },
  catalog(hour = 11) {
    clean()
    const s = openCatalog({hour})
    shown.push(() => s.close())
  },
  settings(hour = 11) {
    clean()
    const s = openSettings({hour})
    shown.push(() => s.close())
  },
  /** extra: parts of the summary to set, for example {letGo: true}. */
  result(hour = 19.4, score = 84, extra = {}, friday = false) {
    clean()
    const s = {
        name: 'Tuesday',
        weekday: 1,
        score,
        orders: 14,
        handed: 12,
        onTime: 10,
        late: 2,
        lost: 2,
        wrong: score < 60 ? 3 : 0,
        bumped: 3,
        bill: 41,
        spree: 23.5,
        metres: 4120,
        moments: [
          {clock: '9:12', text: 'Hesper’s order, from your cuff to the shelf in 74 seconds'},
          {clock: '13:40', text: 'You met a pyramid of tins at full speed'},
          {clock: '17:05', text: 'Little Onk drew a picture of you. The cart is very good'},
        ],
        gifts: [{name: 'a shell that hums'}],
        cleared: score > 80,
        earned: {kind: 'key', name: 'the key to the Underway'},
        writeUp: score < 50 ? {step: 2, name: 'Written warning', why: `A Smile Score of ${score}`} : null,
        best: {old: 60, better: score > 60},
        ...extra,
      },
      next = friday ? [{label: 'To the carts', icon: 'spree'}, {label: 'On to the next week', icon: 'week'}] : [{label: 'Clock in tomorrow', icon: 'week'}],
      r = openResult(s, [...next, {label: 'Go home', icon: 'home'}], {hour})
    shown.push(() => r.close())
  },
}
labToys()
lettering.then(() => window.lab.kit())
