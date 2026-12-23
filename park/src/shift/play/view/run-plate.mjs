// The clock of a timed run, on the plate all break games share: the time, the gate, the lap and how you stand against your best.
import {createSurface, pod, make, numeral, addCss} from '../../wrist/kit.mjs'
import {addPlayStyle} from './play-style.mjs'
import {keepHour, words} from './glass.mjs'

const CSS = `
.pl-run{padding:var(--s-12) var(--s-32) var(--s-16);gap:var(--s-4);min-width:calc(300*var(--u))}
.pl-run .big .dw-num{font:var(--f-sign)}
.pl-run .big .dw-num>span:last-child>i{transition:none} /* tenths are too quick to roll */
.pl-run .facts{display:flex;align-items:center;gap:var(--s-16);white-space:nowrap;font:var(--f-small);font-variant-numeric:tabular-nums}
.pl-run .facts :empty{display:none}
.pl-gap{font:var(--f-label);font-variant-numeric:tabular-nums}
.pl-gap.new{animation:pl-lit var(--jelly)}
@media (max-height:500px){.pl-run{padding-inline:var(--s-40)}.pl-run .big .dw-num{font:var(--f-hero)}}
`
const written = t => (t < 60 ? t.toFixed(1) : `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`)

export function createRunPlate() {
  const root = createSurface({cls: 'pl-layer top'})
  addPlayStyle()
  addCss('pl-run-css', CSS)
  const time = numeral('0.0'),
    gate = make('span'),
    lap = make('span'),
    lead = make('span'),
    // how you stand has a glass of its own, so the clock never changes its size
    gap = pod(lead, {cls: 'dw-pod pl-gap', lift: 2}),
    light = keepHour(root)
  root.append(pod([make('div', 'big', time), make('div', 'facts', [gate, lap])], {shape: 'pane', cls: 'pl-plate pl-run', lift: 2}), gap)
  root.hidden = true
  gap.hidden = true
  return {
    /** v: null, or {time, delta, gate, gates, lap, laps}. */
    set(v) {
      root.hidden = !v
      if (!v) return
      light()
      time.dw.set(written(v.time))
      words(gate, `Gate ${v.gate} of ${v.gates}`)
      words(lap, v.laps > 1 ? `Lap ${v.lap} of ${v.laps}` : '')
      const d = v.delta == null ? '' : `${v.delta <= 0 ? '−' : '+'}${Math.abs(v.delta).toFixed(1)}`
      gap.hidden = !d
      if (!d || d === lead.textContent) return
      lead.textContent = d
      gap.className = 'dw-pod dw-dressed pl-gap bold ' + (v.delta <= 0 ? 't-good' : 't-sap')
      void gap.offsetWidth
      gap.classList.add('new')
    },
    remove: () => root.dw.end(),
  }
}
