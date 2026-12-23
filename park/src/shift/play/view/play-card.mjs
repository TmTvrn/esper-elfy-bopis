// The glass of a break: the slip that lists what there is to do, the clock of a run, and the result.
import {addPlayStyle} from './play-style.mjs'

const el = (cls, html = '') => {
  const e = document.createElement('div')
  e.className = 'pl ' + cls
  e.innerHTML = html
  e.hidden = true
  document.body.append(e)
  return e
}
/** 75.4 -> '1:15.4', 9.2 -> '9.2' */
export const seconds = t => (t < 60 ? t.toFixed(1) : `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`)
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`
export const shown = (spot, v) => (v == null ? '' : spot.unit === 's' ? seconds(v) : String(v))

/** on(word): a button was pressed: 'spot:board', 'back', 'again', 'done'. */
export function createPlayCard(on) {
  addPlayStyle()
  const list = el('pl-card pl-break'),
    say = el('pl-card pl-say'),
    run = el('pl-card pl-run'),
    lights = el('pl-lights', '<i></i><i></i><i></i>'),
    end = el('pl-card pl-end')
  let flash = null,
    sayTimer = 0
  const written = new Map()
  const write = (node, html) => {
    if (written.get(node) === html) return
    written.set(node, html)
    node.innerHTML = html
  }
  for (const node of [list, end])
    node.addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-do]')
      if (!b) return
      e.preventDefault()
      e.stopPropagation()
      on(b.dataset.do)
    })
  return {
    /** v: null to put it away, or {left, length, rows:[{spot, best, stamp, key}], back: key}. */
    list(v) {
      list.hidden = !v
      if (!v) return
      const rows = v.rows
        .map(
          ({spot, best, stamp, key}) =>
            `<button class="pl-row" data-do="spot:${spot.id}"><kbd>${key}</kbd><span>${spot.name}<small>${spot.where}</small></span><em>${
              best == null ? '' : 'Best ' + shown(spot, best)
            }</em>${stamp ? '<b class="pl-stamp">&#10040;</b>' : ''}</button>`,
        )
        .join('')
      write(
        list,
        `<h3>Lunch break <b class="${v.left <= 20 ? 'soon' : ''}">${clock(v.left)}</b></h3><div class="pl-bar"><i style="width:${Math.round(
          (100 * v.left) / v.length,
        )}%"></i></div>${rows}<button class="pl-row pl-back" data-do="back"><kbd>${v.back}</kbd><span>Clock back in</span></button>`,
      )
    },
    say(text, seconds = 0) {
      clearTimeout(sayTimer)
      say.hidden = !text
      if (!text) return
      write(say, text)
      if (seconds) sayTimer = setTimeout(() => (say.hidden = true), seconds * 1000)
    },
    /** v: null, or {time, delta, gate, gates, lap, laps}. */
    run(v) {
      run.hidden = !v
      if (!v) return
      const d =
        v.delta == null
          ? ''
          : `<span class="d ${v.delta <= 0 ? 'good' : 'bad'}">${v.delta <= 0 ? '−' : '+'}${Math.abs(v.delta).toFixed(1)}</span>`
      write(
        run,
        `<div class="t">${seconds(v.time)}</div><div class="sub"><span>Gate ${v.gate} of ${v.gates}</span>${
          v.laps > 1 ? `<span>Lap ${v.lap} of ${v.laps}</span>` : ''
        }${d}</div>`,
      )
    },
    lights(n) {
      lights.hidden = !n
      for (const [i, l] of [...lights.children].entries()) l.classList.toggle('on', i < n)
    },
    flash(text) {
      flash?.remove()
      flash = el('pl-flash')
      flash.textContent = text
      flash.hidden = false
      setTimeout(flash.remove.bind(flash), 950)
    },
    /** A white blink while you are taken somewhere. */
    blink() {
      const f = el('pl-fade')
      f.hidden = false
      setTimeout(() => f.remove(), 500)
    },
    /** v: null, or {title, big, lines:[], seal, again, done}. */
    end(v) {
      end.hidden = !v
      written.delete(end)
      if (!v) return
      write(
        end,
        `<h2>${v.title}</h2><div class="big">${v.big}</div>${v.lines.map(l => `<p>${l}</p>`).join('')}${
          v.seal ? `<div class="seal">${v.seal}</div>` : ''
        }<div class="row"><button data-do="again"><kbd>${v.again}</kbd> Again</button><button data-do="done"><kbd>${v.done}</kbd> Done</button></div>`,
      )
    },
    remove() {
      clearTimeout(sayTimer)
      for (const n of [list, say, run, lights, end]) n.remove()
      flash?.remove()
    },
  }
}
