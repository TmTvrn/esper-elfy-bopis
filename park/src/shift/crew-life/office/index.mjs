// The office, after closing: the talk, a form for each ambulance, the bill, the write-up and, at worst, the door.
import {openScreen, createSurface, make, button, bubble, skinOf, numeral, showMore, voice, addCss} from '../../wrist/kit.mjs'
import {TALK, WRITE_UP, WHY_EXTRA, INCIDENT_FORM, BILL_NOTES, BILL_TITLES, LET_GO, REHIRE} from '../lines-office.mjs'
import {threeExcuses, reactionTo} from '../excuses.mjs'
import {createOffice} from './set.mjs'
import {hold} from '../scene.mjs'
import {makeRng} from '../../../core/seeded-rng.mjs'
import {CSS} from './style.mjs'
import {folder, STAMP} from './folder.mjs'
import {thicken, bubbles} from '../../wrist/thick-glass.mjs'
import {ribbon, ring} from '../../wrist/shapes.mjs'

const HOUR = 19.3, // the day is over, whatever the park's clock says; the result that follows has the same light
  LONG = {r: [0.5, 0.5, 0.5, 0.5], bow: 0},
  // Light runs along the wall of a long glass in a few streaks, and one large glint sits at its upper left: [how far in, width, from, how long, color]
  streaks = list => (w, h, u) =>
    list.map(([deep, wide, from, long, c]) => `<path class="gleam ${c}" d="${ribbon(ring(w, h, LONG, -deep * u), ring(w, h, LONG, -(deep + 8) * u), wide * u, from, long)}"/>`).join('') + `<ellipse class="gleam white" rx="${8 * u}" ry="${4.6 * u}" transform="translate(${h * 0.146 + 9 * u} ${h * 0.146 + 6 * u}) rotate(-38)"/>`,
  WET = streaks([[4, 5, 0.03, 0.2, 'blue'], [4, 5, 0.52, 0.26, 'blue'], [3, 2.6, 0.95, 0.24, 'white'], [5, 2.6, 0.3, 0.1, 'white'], [3, 3.2, 0.44, 0.12, 'white'], [7, 2.2, 0.62, 0.2, 'white'], [8, 2, 0.1, 0.16, 'white'], [5, 3, 0.86, 0.08, 'white']]),
  HONEY = streaks([[10, 3.4, 0.05, 0.3, 'white'], [11, 3, 0.55, 0.2, 'gold'], [10, 3.4, 0.8, 0.1, 'white'], [14, 2.4, 0.4, 0.12, 'gold']]),
  // a little air in both ends of the glass
  drops = (w, h, u) => bubbles([[w - h * 0.42, h * 0.3, 4 * u], [w - h * 0.27, h * 0.42, 2.4 * u], [w - h * 0.36, h * 0.72, 3.4 * u], [h * 0.36, h * 0.7, 3 * u]]),
  air = (w, h, u) => bubbles([[w - 24 * u, h * 0.36, 3.4 * u], [w - 16 * u, h * 0.52, 2 * u], [w - 21 * u, h * 0.72, 2.8 * u]]),
  TICK = '<svg class="cl-box" viewBox="0 0 22 22" aria-hidden="true"><path d="M4 11.500 9.500 17.500C11.500 11 16 4 23 -1"/></svg>',
  STAR = '<svg class="cl-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.200 14.900 8.600 21.900 9.400 16.700 14.100 18.100 21 12 17.500 5.900 21 7.300 14.100 2.100 9.400 9.100 8.600Z"/></svg>'

export function createOfficeScreen({kit}) {
  let live = null

  function close() {
    if (!live) return
    const s = live
    live = null
    s.screen?.close()
    s.room.dispose()
    s.wall.dw.end()
    kit.parts.wrist?.hide?.(false)
    s.release()
  }

  /** One card of the talk, glass or paper, and under it the button that goes on. */
  function card(e, first) {
    const s = live
    s.screen?.close()
    s.screen = openScreen({inside: e, first, back: () => true, hour: HOUR})
  }
  /** Printed matter: the head stays, the middle scrolls if it must, and what stands under it stays too. */
  const printed = (kind, {tab, top, middle, foot, actions, cls = ''}) =>
    make('div', 'cl-office printed ' + cls, [
      make('div', 'cl-lift', [tab && make('h2', 'cl-tab', tab), make('div', 'cl-paper ' + kind, [top, middle && showMore(middle), foot])]),
      actions && make('div', 'dw-actions', actions),
    ])
  /** punch: the music drops for a beat first. */
  function say(text, mood = 'calm', act = 'idle', punch = false) {
    const s = live
    s.mood = mood
    s.act = act
    s.said?.remove()
    s.said = bubble({text, right: true})
    skinOf(s.said).shape(LONG)
    thicken(s.said, {within: air, over: WET})
    s.wall.append(s.said)
    if (punch) kit.parts.sound?.play('hush', {seconds: 1.4})
    const secs = kit.parts.sound?.play('speak', {
      who: 'brightly',
      text,
      mood: mood === 'cross' ? 'cross' : mood === 'flat' ? 'flat' : 'happy',
    })
    s.room.boss.say(secs || Math.min(4, 0.4 + text.length * 0.035))
  }

  /** The one button under the paper: honey in a wall of blue glass. */
  const onward = (label, press) => {
    const b = button({label, key: 'Enter', tone: 'action', big: true, press, shape: LONG})
    return thicken(b, {within: drops, over: HONEY})
  }
  const next = label => onward(label, () => live?.steps.shift()?.())
  /** What the button under a filed form leads to. Its bill always follows the last one. */
  const ahead = () => (live.steps[0]?.form ? 'Next form' : 'See the bill')
  const pick = list => list[Math.floor(live.rng.next() * list.length)]

  function greet() {
    const {summary: r} = live,
      crash = r.incidents.length,
      kind = crash ? 'crash' : r.score >= 85 ? 'great' : r.score >= 60 ? 'good' : 'poor'
    say(pick(TALK[kind]).replace('{n}', crash), crash || kind === 'poor' ? 'flat' : 'glad', kind === 'great' ? 'cheer' : 'idle')
    const field = (name, value) => make('div', 'cl-field', [make('small', '', name), make('b', '', String(value))])
    const go = next('Carry on')
    const e = printed('filed', {
      cls: 'folder',
      tab: `${r.name}, filed`,
      top: make('div', 'cl-top', [make('div', 'cl-count' + (r.score > 99 ? ' full' : ''), numeral(r.score)), make('b', 'cl-what', 'Smile Score'), {html: STAMP}]),
      middle: make('div', 'cl-middle', make('div', 'cl-fields', [field('On time', r.onTime), field('Late', r.late), field('Lost', r.lost), field('Wrong', r.wrong)])),
      actions: go,
    })
    folder(e.querySelector('.cl-lift'), e.querySelector('.cl-tab'))
    card(e, go)
  }

  /** The head of form 7-B: its name, and its number set as large as the numbers of forms are. */
  function formHead() {
    const words = INCIDENT_FORM.title.split(' '),
      code = words.pop()
    return make('div', 'cl-top', [
      make('div', '', [make('h2', '', words.join(' ')), make('small', '', INCIDENT_FORM.sub)]),
      make('div', 'cl-code', code),
    ])
  }
  /** What the office has filled in already. */
  function known(incident, charge) {
    const field = (name, value) => make('div', 'cl-field', [make('small', '', name), make('b', '', value)])
    return make('div', 'cl-fields', [
      field(INCIDENT_FORM.day, live.summary.name),
      field(INCIDENT_FORM.guest, incident.name || INCIDENT_FORM.unknown),
      field(INCIDENT_FORM.charge, charge),
    ])
  }

  function form(incident) {
    return () => {
      const s = live
      say(`About ${incident.name || 'the guest'}. In your own words, or ours.`, 'flat', 'point')
      let rerolled = false
      const list = make('div', 'cl-excuses')
      const line = e => {
        const b = make('button', 'cl-row cl-excuse', [{html: TICK}, make('span', '', e.text)])
        b.type = 'button'
        b.dwShape = 'slab' // the ring's
        b.addEventListener('click', () => {
          voice('toggle')
          answer(e)
        })
        return b
      }
      const offer = () => list.replaceChildren(...threeExcuses(s.rng).map(line))
      const other = make('button', 'cl-other dw-reach', INCIDENT_FORM.other)
      other.type = 'button'
      other.addEventListener('click', () => {
        if (rerolled) return
        rerolled = true
        voice('confirm')
        other.remove()
        offer()
        s.screen.focus.to(list.firstChild)
      })
      offer()
      const bill = () => s.summary.incidents.find(i => i.id === incident.id)?.bill ?? incident.bill
      card(
        printed('punched', {
          top: formHead(),
          middle: make('div', 'cl-middle', [
            known(incident, String(bill())),
            make('div', 'cl-choose', [make('b', '', INCIDENT_FORM.pick), other]),
            list,
          ]),
        }),
        list.firstChild,
      )
      function answer(e) {
        const before = bill()
        s.day.act('excuse', {id: incident.id, delta: e.delta})
        s.summary = s.day.summary?.() ?? s.summary
        const after = bill()
        const r = reactionTo(e.delta, s.rng)
        say(r.line, r.mood, r.mood === 'glad' ? 'cheer' : 'idle', true)
        kit.parts.sound?.play('stamp')
        const go = next(ahead())
        // the old charge is struck out by hand and the new one written beside it
        const charge = after === before ? String(before) : [make('s', '', String(before)), ' ', make('span', after > before ? 'up' : 'down', String(after))]
        card(
          printed('punched', {
            top: formHead(),
            middle: make('div', 'cl-middle', [
              known(incident, charge),
              make('div', 'cl-excuses', make('div', 'cl-row cl-answer', [{html: TICK}, make('span', '', e.text)])),
              make('div', 'cl-stamp', INCIDENT_FORM.stamp),
            ]),
            actions: go,
          }),
          go,
        )
      }
    }
  }

  function bill() {
    const s = live,
      r = s.summary
    if (!r.bills.length) return s.steps.shift()?.()
    say('And now the fun part. Itemized!', 'glad', 'idle', true)
    // lines of the same thing are added up
    const rows = new Map()
    for (const b of r.bills) {
      const key = (BILL_NOTES[b.what] ? b.what : 'other') + '|' + (b.name || '')
      const row = rows.get(key) ?? {what: b.what, name: b.name, n: 0, cost: 0}
      row.n++
      row.cost += b.cost
      rows.set(key, row)
    }
    const lines = [...rows.values()].map((row, i) => {
      const notes = BILL_NOTES[row.what] || BILL_NOTES.other
      const e = make('div', 'cl-line', [
        make('div', '', [
          make('b', '', `${row.n > 1 ? row.n + ' × ' : ''}${row.name || row.what}`),
          make('span', '', String(Math.round(row.cost))),
        ]),
        make('small', '', notes[i % notes.length]),
      ])
      e.style.setProperty('--i', Math.min(i, 8))
      return e
    })
    const go = next('Fine')
    card(
      printed('roll', {
        cls: 'receipt',
        top: make('div', 'cl-roll-top', [make('h2', '', 'The bill'), make('small', '', `${r.name}, ${r.bills.length} ${r.bills.length === 1 ? 'item' : 'items'}`)]),
        middle: make('div', 'cl-bill', lines),
        foot: [
          make('div', 'cl-total', [make('span', '', BILL_TITLES.total), make('small', '', BILL_TITLES.take), make('b', '', String(r.bill))]),
          make('div', 'cl-bars'),
        ],
        actions: go,
      }),
      go,
    )
  }

  /** The letter: what it is, what it says, why, and the card with its four stamps. The written one has its little star. */
  function letter(t, step, why, go) {
    const steps = Array.from({length: 4}, (_, i) => {
      const e = make('i', i < step ? (i === step - 1 ? 'on new' : 'on') : '', String(i + 1))
      e.style.setProperty('--turn', `${(i * 47) % 30}deg`)
      return e
    })
    card(
      printed('', {
        top: make('div', 'cl-top', [make('h2', '', t.title), step === 2 && {html: STAR}]),
        middle: make('div', 'cl-middle cl-letter', [
          make('p', '', t.body),
          why && make('div', 'cl-field', [make('small', '', WHY_EXTRA), make('b', '', why + '.')]),
          make('div', 'cl-steps', steps),
        ]),
        foot: step < 4 && make('div', 'cl-sign', 'x'),
        actions: go,
      }),
      go,
    )
  }

  function writeUp() {
    const s = live,
      w = s.summary.writeUp
    if (!w) return s.steps.shift()?.()
    const t = WRITE_UP[w.step] ?? WRITE_UP[1],
      last = w.step >= 4
    say(
      last ? 'Please sit down. No, the other down.' : 'This next part is very serious. Watch my face.',
      last ? 'sad' : 'cross',
      'idle',
      true,
    )
    letter(t, w.step, w.why, next(t.sign))
  }

  function letGo() {
    const s = live
    if (!s.summary.letGo) return s.steps.shift()?.()
    say('Goodbye! Truly! Take a mug. Not that mug.', 'sad', 'wave')
    const gone = () => {
      s.wall.classList.add('dark')
      story(LET_GO, 'Come back Monday', () => {
        story(REHIRE, 'Clock in again', () => {
          s.wall.classList.remove('dark')
          live?.steps.shift()?.()
        })
      })
    }
    const go = onward('Hand back the cuff', gone)
    letter(WRITE_UP[4], 4, '', go)
    function story(lines, label, then) {
      s.screen.close()
      s.said?.remove()
      const ps = lines.map((t, i) => {
        const p = make('p', '', t)
        p.style.setProperty('--i', i)
        return p
      })
      const btn = onward(label, then)
      s.screen = openScreen({inside: make('div', 'cl-story', [...ps, btn]), first: btn, back: () => true, hour: HOUR})
    }
  }

  function open(day, summary, done) {
    close()
    addCss('cl-office-css', CSS)
    const room = createOffice({still: kit.still, score: summary.score}),
      wall = createSurface({cls: 'cl-wall', hour: HOUR})
    kit.parts.wrist?.hide?.(true)
    live = {day, summary, room, wall, said: null, mood: 'glad', act: 'wave', rng: makeRng((day.options.seed || 1) * 31 + 5), steps: []}
    live.release = hold(kit, dt => {
      if (!live) return
      const narrow = innerWidth < innerHeight
      room.frame(dt, {mood: live.mood, act: live.act, aside: narrow ? 0 : 0.88})
      kit.renderer.render(room.scene, room.cam)
    })
    kit.parts.sound?.mood?.('office')
    const finish = () => {
      const r = live.summary
      close()
      kit.parts.sound?.mood?.(null)
      done(r)
    }
    live.steps = [...live.summary.incidents.slice(0, 3).map(i => Object.assign(form(i), {form: true})), bill, writeUp, letGo, finish]
    greet()
  }

  return {
    open,
    close,
    get showing() {
      return !!live
    },
  }
}
