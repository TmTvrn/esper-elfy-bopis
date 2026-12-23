// The clock of a timed run, in the cuff's own glass: the time, the gate, the lap and how you stand against your best.
import {createSurface, pane, make, numeral, badge, addCss, fill} from '../../wrist/kit.mjs'

const CSS = `
.pl-hud{position:fixed;left:0;right:0;top:calc(12*var(--u));z-index:30;display:flex;justify-content:center;pointer-events:none}
.pl-hud .dw-pane.pl-plate{width:auto;min-width:calc(230*var(--u));display:flex;flex-direction:column;align-items:center;
  padding:calc(8*var(--u)) calc(30*var(--u)) calc(12*var(--u))}
.pl-plate .dw-num{font-size:calc(40*var(--t))}
.pl-plate .facts{display:flex;align-items:center;gap:calc(10*var(--u));white-space:nowrap}
`
const written = t => (t < 60 ? t.toFixed(1) : `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`)

export function createRunPlate() {
  addCss('pl-hud-css', CSS)
  const root = createSurface({cls: 'pl-hud'}),
    time = numeral('0.0'),
    gate = make('small'),
    lap = make('small'),
    gap = make('span'),
    plate = pane([time, make('div', 'facts', [gate, lap, gap])], 'pl-plate')
  root.append(plate)
  root.hidden = true
  let said = null,
    lit = 0
  return {
    /** v: null, or {time, delta, gate, gates, lap, laps}. */
    set(v) {
      root.hidden = !v
      if (!v) return
      if (!lit++ % 120) root.dw.light() // the park's hour moves on
      time.dw.set(written(v.time))
      gate.textContent = `Gate ${v.gate} of ${v.gates}`
      lap.textContent = v.laps > 1 ? `Lap ${v.lap} of ${v.laps}` : ''
      const d = v.delta == null ? '' : `${v.delta <= 0 ? '−' : '+'}${Math.abs(v.delta).toFixed(1)}`
      if (d === said) return
      said = d
      gap.replaceChildren()
      if (d) fill(gap, badge(d, v.delta <= 0 ? 'good' : 'alarm'))
    },
    remove: () => root.dw.end(),
  }
}
