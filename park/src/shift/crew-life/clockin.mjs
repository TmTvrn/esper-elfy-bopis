// Seven thirty in the crew hall: who is in and who is not, Ottaline's two lines, the cuff on its stand, a cart to choose.
import * as T from 'three'
import {openScreen, pane, pod, make, button, badge, drop, dress, voice, showMore, addCss} from '../wrist/kit.mjs'
import {PEOPLE, IDS} from './people.mjs'
import {BRIEF} from './lines-manager.mjs'
import {AWAY, CARTS, ROSTER} from './lines-clockin.mjs'
import {portraits} from './portraits.mjs'
import {hold} from './scene.mjs'

const CSS = `
.cl-roster{position:absolute;right:max(var(--s-16),3vw);inset-block:var(--s-16);margin-block:auto;height:fit-content;max-height:calc(100dvh - 2*var(--s-16));width:min(max(440px,calc(470*var(--u))),48vw);display:flex;flex-direction:column;animation:dwin var(--open) both}
.cl-roster .cl-page{min-height:0;display:grid;gap:var(--s-24);margin:0 calc(-1*var(--s-6))}
.cl-roster .dw-actions{flex-direction:column}
.cl-people{display:grid;grid-template-columns:1fr 1fr;gap:var(--s-12);margin-top:var(--s-16)}
.cl-who{display:flex;gap:var(--s-8);align-items:center;position:relative;min-width:0}
.cl-who img{width:calc(48*var(--u));height:calc(48*var(--u));border-radius:40% 46% 42% 48%;background:radial-gradient(circle at 40% 30%,#fff,var(--face));flex:none}
.cl-who b,.cl-cart b{display:block;font:var(--f-label)}
.cl-who.out img{filter:grayscale(1);opacity:.55}.cl-who.out b{color:var(--dim)}
.cl-who .dw-badge{position:absolute;left:calc(1*var(--u));top:calc(14*var(--u));rotate:-9deg;padding:var(--s-2) var(--s-12)}
.cl-brief{padding:var(--s-12) var(--s-20)}
.cl-carts{display:grid;grid-template-columns:1fr 1fr;gap:var(--s-8);margin-top:var(--s-8)}
.cl-pick{font:var(--f-label)}
.cl-cart{display:flex;align-items:center;gap:var(--s-8);padding:var(--s-8) var(--s-16) calc(var(--s-8) + var(--sink));min-height:var(--touch)}
.cl-cart b,.cl-cart small{display:block}.cl-cart b{font:var(--f-small)}
@media(pointer:coarse){.cl-roster .dw-key{display:none}}
@media(max-height:520px){.cl-roster{width:min(calc(676px + 60px*(var(--size) - 1)),81vw);padding:var(--s-20) var(--s-32)}.cl-roster .cl-page{gap:var(--s-16)}.cl-roster .dw-actions{margin-top:var(--s-12)}
.cl-people{grid-template-columns:repeat(3,auto);justify-content:space-between;margin-top:var(--s-8);gap:var(--s-8) var(--s-12)}.cl-who img{width:40px;height:40px}.cl-who .dw-badge{top:8px;left:-6px}
.cl-brief{padding-block:var(--s-8)}.cl-pick{display:none}.cl-carts{grid-template-columns:repeat(4,auto);margin:0}.cl-cart{padding-inline:var(--s-12);gap:var(--s-6)}}
@media(max-width:700px){.cl-roster{inset:auto var(--s-8) var(--s-8);width:auto;max-height:66dvh}.cl-people{grid-template-columns:1fr 1fr}.cl-carts{grid-template-columns:1fr 1fr}}
`
const EYE = {x: -50.2, y: 1.85, z: 25.4},
  LOOK = {x: -49.2, y: 1.15, z: 31.6}

export function createClockIn({kit, crew}) {
  let live = null
  const floor = kit.world.levels['0'] + 0.05

  /** The cuff waiting on its stand beside the machine. */
  function stand() {
    const g = new T.Group(),
      made = []
    const part = (into, geo, material, y = 0) => {
      const m = new T.Mesh(geo, material)
      m.position.y = y
      into.add(m)
      made.push(m)
      return m
    }
    const paint = (color, o) => new T.MeshStandardMaterial({color, roughness: 0.4, ...o}),
      light = color => new T.MeshBasicMaterial({color})
    part(g, new T.CylinderGeometry(0.2, 0.28, 0.06, 20), paint('#3b2560'), 0.03)
    part(g, new T.CylinderGeometry(0.035, 0.05, 1, 10), paint('#e6b44a'), 0.55)
    part(g, new T.CylinderGeometry(0.17, 0.1, 0.07, 20), paint('#5b3fa0'), 1.07)
    const cuff = new T.Group()
    g.add(cuff)
    part(cuff, new T.TorusGeometry(0.1, 0.036, 12, 32), paint('#2fbf9a'))
    part(cuff, new T.SphereGeometry(0.062, 20, 14), light('#bff6ff'), 0.11).scale.set(1.25, 0.6, 1)
    const q = kit.world.nav['0'].stand(-50.3, 29.6, 1.2) || [-50.3, 29.6]
    g.position.set(q[0], floor, -q[1])
    kit.scene.add(g)
    return {
      spin(t) {
        cuff.rotation.y = kit.still ? 0.4 : t * 0.9
        cuff.position.y = 1.3 + (kit.still ? 0 : Math.sin(t * 2) * 0.025)
      },
      end() {
        kit.scene.remove(g)
        for (const m of made) {
          m.geometry.dispose()
          m.material.dispose()
        }
      },
    }
  }

  function brief(day, away) {
    const kind =
      day.view().week.day === 5
        ? 'friday'
        : away.length > 2
          ? 'short'
          : away.includes('pim')
            ? 'noPim'
            : away.includes('pell')
              ? 'noPell'
              : 'full'
    return BRIEF[kind][(day.options.seed || 1) % BRIEF[kind].length]
  }

  function close() {
    if (!live) return
    const s = live
    live = null
    s.screen.close()
    s.prop.end()
    kit.parts.wrist?.hide?.(false)
    s.release()
  }

  function done(day, cart) {
    close()
    if (day.phaseId === 'clockin') day.act('clockIn', {cart})
  }

  function open(day) {
    if (live) return
    addCss('cl-roster-css', CSS)
    const view = day.view(),
      faces = portraits(),
      staff = IDS.map(id => ({id, ...PEOPLE[id], here: id === 'brightly' || !!view.crew.find(c => c.id === id)?.here})),
      two = brief(
        day,
        staff.filter(s => !s.here).map(s => s.id),
      )
    let cart = 0
    // each cart says what it is like, so nobody has to try them all
    const carts = CARTS.map((c, i) => {
        const b = make('button', 'cl-cart', [drop(), make('div', '', [make('b', '', c.name), make('small', '', c.note)])])
        b.type = 'button'
        b.setAttribute('role', 'radio')
        dress(b, {shape: 'slab'})
        b.addEventListener('click', () => {
          voice('toggle')
          choose(i)
        })
        return b
      }),
      choose = i => {
        cart = i
        carts.forEach((b, j) => {
          b.setAttribute('aria-checked', i === j)
          b.classList.toggle('dw-chosen', i === j)
        })
      }
    choose(0)
    const picks = make('div', 'cl-carts', carts)
    picks.setAttribute('role', 'radiogroup')
    picks.setAttribute('aria-label', ROSTER.cart)
    const person = s => {
      const img = make('img')
      img.src = faces[s.id]
      img.alt = ''
      const why = s.here ? s.role : (AWAY[s.id]?.[view.week.day % AWAY[s.id].length] ?? s.role)
      const e = make('div', 'cl-who' + (s.here ? '' : ' out'), [img, make('div', '', [make('b', '', s.name), make('small', '', why)]), !s.here && badge(ROSTER.out, 'alarm')])
      e.style.setProperty('--face', s.color)
      return e
    }
    const go = button({label: ROSTER.go, key: 'Enter', tone: 'action', big: true, press: () => done(day, cart)})
    const panel = pane(
      [
        showMore(
          make('div', 'cl-page', [
            make('div', '', [make('h2', '', `${view.week.name}. ${ROSTER.title}`), make('div', 'cl-people', staff.map(person))]),
            pod(two.map(t => make('p', '', t)), {shape: 'drop', cls: 'cl-brief', flat: true}),
            make('div', '', [make('div', 'cl-pick', ROSTER.cart), picks]),
          ]),
        ),
        make('div', 'dw-actions', go),
      ],
      'cl-roster',
    )
    const screen = openScreen({inside: panel, first: go, back: () => (done(day, cart), true)})
    const prop = stand(),
      at = new T.Vector3()
    kit.parts.wrist?.hide?.(true)
    // Ottaline says her two lines while you read them, one after the other
    const lines = [...two]
    let next = 0.8
    const release = hold(kit, (dt, t) => {
      // clocked in some other way (E at the machine, a bot): the roster gets out of the way
      if (day.phaseId !== 'clockin') return close()
      if (lines.length && t >= next) {
        const text = lines.shift(),
          secs = kit.parts.sound?.play('speak', {who: 'ottaline', text, mood: 'flat'}) || 0.6 + text.length * 0.04
        crew.talk('ottaline', secs)
        next = t + secs + 0.3
      }
      const k = kit.still ? 1 : Math.min(1, t / 2.6),
        e = 1 - (1 - k) ** 3,
        drift = kit.still ? 0 : Math.sin(t * 0.23) * 0.25,
        narrow = innerWidth < 700
      // the panel sits to the right, so the lens looks a little right of the crew
      kit.cam.position.set(EYE.x - 1.6 * (1 - e) + drift, floor + EYE.y + 0.5 * (1 - e), -(EYE.z - 2 * (1 - e)))
      at.set(LOOK.x + (narrow ? -1.6 : 1.7), floor + LOOK.y - (narrow ? 1.2 : 0), -LOOK.z)
      kit.cam.lookAt(at)
      crew.pose(dt)
      prop.spin(t)
      kit.draw()
    })
    live = {screen, prop, release}
  }

  return {
    open,
    close,
    get showing() {
      return !!live
    },
  }
}
