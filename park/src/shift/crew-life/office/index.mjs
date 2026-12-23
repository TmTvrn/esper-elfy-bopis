// The office, after closing: the talk, a form for each ambulance, the bill, the write-up and, at worst, the door.
import {openScreen, pane, make, button, addCss} from '../../wrist/kit.mjs'
import {TALK, WRITE_UP, WHY_EXTRA, INCIDENT_FORM, BILL_NOTES, BILL_TITLES, LET_GO, REHIRE} from '../lines-office.mjs'
import {threeExcuses, reactionTo} from '../excuses.mjs'
import {createOffice} from './set.mjs'
import {portraits} from '../portraits.mjs'
import {hold, fit} from '../scene.mjs'
import {makeRng} from '../../../../../game/src/core/rng.js'
import {CSS} from './style.mjs'

export function createOfficeScreen({kit}) {
  let live = null

  function close() {
    if (!live) return
    const s = live
    live = null
    s.screen?.close()
    s.room.dispose()
    s.wall.remove()
    kit.parts.wrist?.hide?.(false)
    s.release()
  }

  /** One card of the talk: what is on it, and the button that goes on. */
  function card(children, first) {
    const s = live
    s.screen?.close()
    const panel = pane(children, 'cl-office')
    s.screen = openScreen({inside: panel, first, back: () => true})
    fit(panel, innerWidth < 700 ? 90 : 16)
  }
  /** punch: the music drops for a beat first. */
  function say(text, mood = 'calm', act = 'idle', punch = false) {
    const s = live
    s.mood = mood
    s.act = act
    s.said.textContent = text
    s.said.classList.remove('in')
    void s.said.offsetWidth
    s.said.classList.add('in')
    if (punch) kit.parts.sound?.play('hush', {seconds: 1.4})
    const secs = kit.parts.sound?.play('speak', {
      who: 'brightly',
      text,
      mood: mood === 'cross' ? 'cross' : mood === 'flat' ? 'flat' : 'happy',
    })
    s.room.boss.say(secs || Math.min(4, 0.4 + text.length * 0.035))
  }

  const next = label => button({label, key: 'Enter', tone: 'action', big: true, press: () => live?.steps.shift()?.()})
  const pick = list => list[Math.floor(live.rng.next() * list.length)]

  function greet() {
    const {summary: r} = live,
      crash = r.incidents.length,
      kind = crash ? 'crash' : r.score >= 85 ? 'great' : r.score >= 60 ? 'good' : 'poor'
    say(pick(TALK[kind]).replace('{n}', crash), crash || kind === 'poor' ? 'flat' : 'glad', kind === 'great' ? 'cheer' : 'idle')
    const stat = (n, words) => make('div', 'cl-stat', [make('b', '', String(n)), make('span', '', words)])
    const go = next('Carry on')
    card(
      [
        make('h2', '', `${r.name}, filed`),
        make('div', 'cl-score', [make('b', '', String(r.score)), make('span', '', 'Smile Score')]),
        make('div', 'cl-stats', [stat(r.onTime, 'on time'), stat(r.late, 'late'), stat(r.lost, 'lost'), stat(r.wrong, 'wrong')]),
        go,
      ],
      go,
    )
  }

  function form(incident) {
    return () => {
      const s = live
      say(`About ${incident.name || 'the guest'}. In your own words, or ours.`, 'flat', 'point')
      let rerolled = false
      const list = make('div', 'cl-excuses')
      const offer = () =>
        list.replaceChildren(
          ...threeExcuses(s.rng).map(e => button({label: e.text, sound: 'toggle', press: () => answer(e), cls: 'cl-excuse'})),
        )
      const other = button({
        label: INCIDENT_FORM.other,
        tone: 'quiet',
        press: () => {
          if (rerolled) return
          rerolled = true
          other.remove()
          offer()
          s.screen.focus.first?.()
        },
      })
      offer()
      card(
        [make('h2', '', INCIDENT_FORM.title), make('p', 'cl-sub', INCIDENT_FORM.sub), make('b', '', INCIDENT_FORM.pick), list, other],
        list.firstChild,
      )
      function answer(e) {
        const before = s.summary.incidents.find(i => i.id === incident.id)?.bill ?? incident.bill
        s.day.act('excuse', {id: incident.id, delta: e.delta})
        s.summary = s.day.summary?.() ?? s.summary
        const after = s.summary.incidents.find(i => i.id === incident.id)?.bill ?? before
        const r = reactionTo(e.delta, s.rng)
        say(r.line, r.mood, r.mood === 'glad' ? 'cheer' : 'idle', true)
        kit.parts.sound?.play('stamp')
        const go = next('Next')
        card(
          [
            make('h2', '', INCIDENT_FORM.title),
            make('p', 'cl-quote', e.text),
            make('div', 'cl-stamp', INCIDENT_FORM.stamp),
            make('p', 'cl-change', [`Charge: ${before} `, make('b', after > before ? 'up' : 'down', `→ ${after}`)]),
            go,
          ],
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
          make('small', '', notes[i % notes.length]),
        ]),
        make('span', '', String(Math.round(row.cost))),
      ])
      e.style.animationDelay = `${0.15 + i * 0.18}s`
      return e
    })
    const go = next('Fine')
    card(
      [
        make('h2', '', 'The bill'),
        make('div', 'cl-bill', lines),
        make('div', 'cl-total', [make('span', '', BILL_TITLES.total), make('b', '', String(r.bill))]),
        make('p', 'cl-sub', BILL_TITLES.take),
        go,
      ],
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
    const go = next(t.sign)
    card(
      [
        make('div', 'cl-paper', [
          make(
            'div',
            'cl-step',
            Array.from({length: 4}, (_, i) => make('i', i < w.step ? 'on' : '')),
          ),
          make('h2', '', t.title),
          make('p', '', t.body),
          make('p', 'cl-sub', `${WHY_EXTRA} ${w.why}.`),
        ]),
        go,
      ],
      go,
    )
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
    s.steps.unshift(() => {})
    const go = button({label: 'Hand back the cuff', key: 'Enter', tone: 'action', big: true, press: gone})
    card([make('h2', '', WRITE_UP[4].title), make('p', '', WRITE_UP[4].body), go], go)
    function story(lines, label, then) {
      s.screen.close()
      s.said.textContent = ''
      const ps = lines.map((t, i) => {
        const p = make('p', '', t)
        p.style.animationDelay = `${0.2 + i * 1.1}s`
        return p
      })
      const btn = button({label, key: 'Enter', tone: 'action', big: true, press: then})
      s.screen = openScreen({inside: make('div', 'cl-story', [...ps, btn]), first: btn, back: () => true})
    }
  }

  function open(day, summary, done) {
    close()
    addCss('cl-office-css', CSS)
    const room = createOffice({still: kit.still, portrait: portraits().brightly, score: summary.score}),
      said = make('div', 'cl-said'),
      wall = make('div', 'dew cl-wall', [said])
    document.body.append(wall)
    kit.parts.wrist?.hide?.(true)
    live = {day, summary, room, wall, said, mood: 'glad', act: 'wave', rng: makeRng((day.options.seed || 1) * 31 + 5), steps: []}
    live.release = hold(kit, dt => {
      if (!live) return
      const narrow = innerWidth < innerHeight
      room.frame(dt, {mood: live.mood, act: live.act, aside: narrow ? 0 : 0.95})
      kit.renderer.render(room.scene, room.cam)
    })
    kit.parts.sound?.mood?.('office')
    const finish = () => {
      const r = live.summary
      close()
      kit.parts.sound?.mood?.(null)
      done(r)
    }
    live.steps = [...live.summary.incidents.slice(0, 3).map(form), bill, writeUp, letGo, finish]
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
