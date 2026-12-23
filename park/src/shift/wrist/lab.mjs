// Every screen of the device, without the park.
//   node tools/day-shot.mjs out.jpg --lab wrist --do "lab.cuff(20)"
// lab.kit(hour) · play(hour, 'calm' | 'rush') · cuff(hour, page) · home(hour) · settings(hour) · result(hour, score) · behind(url): a picture to lay it on
import layout from '../../../data/layout.json'
import {lettering} from '../../style/lettering.mjs'
import {labPieces} from './lab-pieces.mjs'
import {labToys} from './lab-toys.mjs'
import {fakeView} from './fake-day.mjs'
import {createGlance} from './glance.mjs'
import {createCuff} from './cuff.mjs'
import {createHome} from './home/home.mjs'
import {openCatalog} from './catalog.mjs'
import {openResult} from './result.mjs'
import {openSettings} from './settings-screen.mjs'
import {everyFrame} from './motion.mjs'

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
  kit(hour = 11) {
    clean()
    shown.push(labPieces(hour))
  },
  /** extra: parts of the view to set, for example {hand: {...}}. */
  play(hour = 11, mood = 'rush', extra) {
    clean()
    const d = day(mood),
      seen = d.view,
      g = createGlance({keyFor: a => CAP[a] || a, hour, sonar: {}}),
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
  cuff(hour = 11, at = 'orders', mood = 'calm') {
    clean()
    const v = fakeView(mood),
      c = createCuff({
        hour,
        ask: {act: (...a) => console.info('act', ...a), keyFor: a => CAP[a] || a},
        map: {
          ctx: {D: layout, P: layout, groups: {}},
          where: () => ({l: '0', x: -18, z: 12, yaw: 0.7}),
          bays: layout.jobs.filter(j => j.kind === 'bay').map((j, i) => ({tag: 'ABCDEFGH'[i], l: '0', x: j.x, z: j.z})),
        },
      })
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
  result(hour = 19.4, score = 84) {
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
      },
      r = openResult(s, [{label: 'Clock in tomorrow', icon: 'week'}, {label: 'Home', icon: 'home'}], {hour})
    shown.push(() => r.close())
  },
}
labToys()
lettering.then(() => window.lab.kit())
