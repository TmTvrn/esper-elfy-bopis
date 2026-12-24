// The day as a tube of glass across the top. A small sun travels along it; what is behind it glows in the colors of the hours already spent.
import {make, numeral} from './kit.mjs'
import {svg} from './skin.mjs'

// Where the phases begin, as parts of the day; the drops on the tube.
const BUDS = [0.24, 0.42, 0.52, 0.9]
const W = 440,
  H = 62,
  D = `M10 14C${W * 0.24} 56 ${W * 0.76} 56 ${W - 10} 14`,
  RAYS = Array.from({length: 10}, (_, i) => `<path d="M-2.6-11.500L0-${i % 2 ? 15.5 : 18}L2.6-11.500Z" transform="rotate(${i * 36})"/>`).join('')
export function createSunArc() {
  const el = make('div', 'sun'),
    s = svg('svg', {viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true'}),
    // As large as the tube, so that moving it by a percentage moves the sun along the tube at any size. It is its own layer: the tube is not drawn again.
    seed = make('div', 'seed', {
      html: `<i class="halo"></i><svg viewBox="-20 -20 40 40" aria-hidden="true"><defs><radialGradient id="dwseed" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fffbd8"/><stop offset=".45" stop-color="#ffd84a"/><stop offset="1" stop-color="#ff9d12"/></radialGradient></defs><g fill="#ffcf3f" stroke="#fff3c0" stroke-width=".8" stroke-linejoin="round">${RAYS}</g><circle r="10" fill="url(#dwseed)" stroke="#fffdf0" stroke-width="2"/><ellipse cx="-3" cy="-4.5" rx="3.4" ry="2" transform="rotate(-32 -3 -4.5)" fill="#fff" fill-opacity=".85"/></svg>`,
    }),
    clock = numeral('8:00'),
    phase = make('small')
  s.innerHTML = `<defs><linearGradient id="dwsun"><stop offset="0" stop-color="#ff7f8e"/><stop offset=".22" stop-color="#ffa07c"/><stop offset=".42" stop-color="#ffc24a"/><stop offset=".62" stop-color="#ffab3a"/><stop offset=".85" stop-color="#ff7d6b"/><stop offset="1" stop-color="#9a7bff"/></linearGradient><linearGradient id="dwsky"><stop offset="0" stop-color="#dcf4ff"/><stop offset=".55" stop-color="#a9dcf6"/><stop offset="1" stop-color="#6fcbf2"/></linearGradient></defs>
<path class="air" d="${D}"/><path class="shade" d="${D}"/><path class="rim" d="${D}"/><path class="tube" d="${D}"/><path class="spent" d="${D}" pathLength="100"/><path class="dark" d="${D}" transform="translate(0 3.2)"/><path class="shine" d="${D}" transform="translate(0 -2.6)"/><g class="buds"></g>`
  el.append(make('div', 'arc', [s, seed]), make('div', 'time', [clock, phase]))
  const path = s.querySelector('.tube'),
    spent = s.querySelector('.spent')
  let was = -1,
    long = 0
  const at = k => {
    long ||= path.getTotalLength()
    return path.getPointAtLength(long * k)
  }
  s.querySelector('.buds').innerHTML = BUDS.map(k => {
    const p = at(k)
    return `<path transform="translate(${p.x.toFixed(1)} ${(p.y + 1).toFixed(1)})" d="M-5-2.500C-5-6.5 5-6.5 5-2.500C5 1.5 2.3 5 0 8.500C-2.3 5-5 1.5-5-2.500Z"/>`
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
      seed.style.transform = `translate(${((p.x / W) * 100).toFixed(2)}%,${((p.y / H) * 100).toFixed(2)}%)`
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
