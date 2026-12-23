// The glass of a break: the slip that lists what there is to do, the clock of a run, and the result.
import {addPlayStyle} from './play-style.mjs'
import {createEndCard} from './end-card.mjs'
import {createRunPlate} from './run-plate.mjs'
import {button, calm, createSurface, icon, list as rowsOf, make, meter, numeral, place, pod, row} from '../../wrist/kit.mjs'

/** Every time of a break is seconds with one decimal and its unit: 75.42 -> '75.4 s'. */
export const seconds = t => t.toFixed(1) + ' s'
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

/** on(word): a button was pressed: 'spot:board', 'back', 'again', 'done'. */
export function createPlayCard(on) {
  const over = createSurface({cls: 'pl-layer over'}) // what stands free over the park
  addPlayStyle()
  const time = numeral('0:00'),
    watch = pod(time, {cls: 'clock', tag: 'span', flat: true}),
    bar = meter({tone: 'good', label: 'How much of the break is left'}),
    heading = make('div', 'heading', 'Your best'),
    games = rowsOf([]),
    leave = button({label: 'Clock back in', key: 'F', cls: 'leave'}),
    list = pod([make('div', 'head', [make('h3', '', 'Lunch break'), watch]), bar, heading, games, leave], {shape: 'pane', cls: 'pl-slip', lift: 2}),
    words = make('span'),
    say = pod(words, {cls: 'dw-pod pl-say', lift: 2}),
    lights = pod([make('i'), make('i'), make('i')], {cls: 'pl-lights', lift: 2}),
    end = createEndCard(on),
    plate = createRunPlate()
  over.append(lights)
  leave.dataset.do = 'back'
  leave.tabIndex = -1
  for (const e of [list, say, lights]) e.hidden = true
  // The slip and the line under the clock take a place among the cuff's glass, so nothing lies on anything else.
  const leaves = [[list, 'task'], [say, 'banner']].map(([node, at]) => place(at, node))
  let flash = null,
    sayTimer = 0,
    built = '',
    said = ''
  list.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-do]')
    if (!b) return
    e.preventDefault()
    e.stopPropagation()
    on(b.dataset.do)
  })
  const line = (word, key, rest) => {
    const e = row({art: make('span', 'dw-key', key), press: () => {}, ...rest})
    e.dataset.do = word
    e.tabIndex = -1 // the break hears the keys itself
    return e
  }
  return {
    /** v: null to put it away, or {left, length, rows:[{spot, best, stamp, key}], back: key}. */
    list(v) {
      list.hidden = !v
      if (!v) return
      const late = v.left <= 20
      time.dw.set(clock(v.left))
      for (const c of ['t-sap', 'bold']) watch.classList.toggle(c, late)
      bar.dw.set(Math.round((100 * v.left) / v.length) / 100, late ? 'sap' : 'good')
      const now = JSON.stringify([v.back, v.rows.map(r => [r.spot.id, r.best, r.stamp, r.key])])
      if (now === built) return
      built = now
      heading.hidden = v.rows.every(r => r.best == null)
      leave.querySelector('.dw-key').textContent = v.back
      games.replaceChildren(
        ...v.rows.map(({spot, best, stamp, key}) =>
          line('spot:' + spot.id, key, {
            title: spot.name,
            text: spot.where,
            end: best != null && [
              stamp && {html: icon('star')},
              make('b', '', spot.unit === 's' ? best.toFixed(1) : String(best)),
              make('small', spot.unit, spot.unit),
            ],
          }),
        ),
      )
    },
    say(text, seconds = 0) {
      clearTimeout(sayTimer)
      say.hidden = !text
      if (!text) return
      if (text !== said) words.innerHTML = (said = text).replace(/<kbd>(.*?)<\/kbd>/g, '<span class="dw-key">$1</span>')
      if (seconds) sayTimer = setTimeout(() => (say.hidden = true), seconds * 1000)
    },
    run: plate.set,
    lights(n) {
      lights.hidden = !n
      lights.querySelectorAll('i').forEach((l, i) => l.classList.toggle('on', i < n))
    },
    flash(text) {
      flash?.remove()
      over.append((flash = make('div', 'pl-flash', text)))
      setTimeout(flash.remove.bind(flash), 950)
    },
    /** A pale blink while you are taken somewhere; without motion there is none. */
    blink() {
      if (calm()) return
      const f = make('div', 'pl-fade')
      over.append(f)
      setTimeout(() => f.remove(), 500)
    },
    end: end.set,
    remove() {
      clearTimeout(sayTimer)
      end.remove()
      for (const leave of leaves) leave()
      plate.remove()
      over.dw.end()
    },
  }
}
