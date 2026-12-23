// The day as a vine across the top. A seed of light travels along it; what is behind it glows in the colors of the hours already spent.
import {make, numeral} from './kit.mjs'
import {svg} from './skin.mjs'

// Where the phases begin, as parts of the day; the buds on the vine.
const BUDS = [0.24, 0.42, 0.52, 0.9]
const W = 440,
  D = `M10 14C${W * 0.24} 56 ${W * 0.76} 56 ${W - 10} 14`
export function createSunArc() {
  const el = make('div', 'sun'),
    s = svg('svg', {viewBox: `0 0 ${W} 66`, 'aria-hidden': 'true'}),
    clock = numeral('8:00'),
    phase = make('small')
  s.innerHTML = `<defs><linearGradient id="dwsun"><stop offset="0" stop-color="#ff9fb5"/><stop offset=".3" stop-color="#ffe07a"/><stop offset=".62" stop-color="#ffb23c"/><stop offset=".85" stop-color="#ff7d6b"/><stop offset="1" stop-color="#9a7bff"/></linearGradient><radialGradient id="dwseed"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#ffe9a3"/><stop offset="1" stop-color="#ffb52e"/></radialGradient></defs>
<path class="shade" d="${D}"/><path class="tube" d="${D}"/><path class="spent" d="${D}" pathLength="100"/><path class="shine" d="${D}" transform="translate(0 -2.4)"/><g class="buds"></g><g class="seed"><circle class="halo" r="15"/><path d="M0-11C5-6 8-2 8 2.5A8 8 0 0 1-8 2.5C-8-2-5-6 0-11Z" fill="url(#dwseed)" stroke="#fff" stroke-width="1.8"/><circle cx="-2.500" cy="1" r="1.8" fill="#fff"/></g>`
  el.append(s, make('div', 'time', [clock, phase]))
  const path = s.querySelector('.tube'),
    spent = s.querySelector('.spent'),
    seed = s.querySelector('.seed')
  let was = -1,
    long = 0
  const at = k => {
    long ||= path.getTotalLength()
    return path.getPointAtLength(long * k)
  }
  s.querySelector('.buds').innerHTML = BUDS.map(k => {
    const p = at(k)
    return `<path transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})" d="M-4.500 0C-4 5-2 8 0 10C2 8 4 5 4.5 0C3-3-3-3-4.500 0Z"/>`
  }).join('')
  return {
    el,
    read(v) {
      clock.dw.set(v.clock)
      if (phase.textContent !== v.phase.name) phase.textContent = v.phase.name
      const k = Math.round(v.sun * 400) / 400
      if (k === was) return
      was = k
      const p = at(k)
      spent.setAttribute('stroke-dasharray', `${k * 100} 200`)
      seed.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`
    },
    event(e) {
      if (e.kind === 'phase') {
        el.classList.remove('bloom')
        void el.offsetWidth
        el.classList.add('bloom')
      }
    },
  }
}
