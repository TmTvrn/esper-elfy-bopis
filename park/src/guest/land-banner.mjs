// The name of a land, in its own letters, as you cross into it.
import {placeName} from '../style/place-names.mjs'
import {voice} from '../style/land-letters.mjs'
import {STORIES} from './land-stories.mjs'
import {element, escapeHtml} from './html.mjs'
import {LANDS} from '../core/lands.mjs'

/** beforeCheck runs with every look at where the visitor is. */
export function createLandBanner({where, landAt, busy, beforeCheck}) {
  const banner = element('div', {id: 'placename', 'aria-live': 'polite'})
  document.body.append(banner)
  let last,
    fade = 0
  setInterval(() => {
    beforeCheck()
    const w = where(),
      land = w.cut || w.whole ? null : landAt(w.level, w.x, w.z) || null
    if (busy() || (document.body.classList.contains('working') && !document.body.classList.contains('strolling'))) {
      last = undefined
      banner.classList.remove('on')
      return
    }
    if (last !== undefined && land && land !== last) {
      const c = LANDS[land]
      const name = placeName(land, w.level),
        v = voice(land, name)
      banner.style.setProperty('--accent', c.glow)
      banner.innerHTML = `<b${v ? ` style="${v.css};font-size:${Math.round((28 * 0.7) / v.cap + 4)}px"` : ''}>${escapeHtml(name)}</b><span>${escapeHtml(STORIES[land] || '')}</span>`
      banner.classList.add('on')
      clearTimeout(fade)
      fade = setTimeout(() => banner.classList.remove('on'), 2200 + 30 * (STORIES[land] || '').length)
    }
    if (land || last === undefined) last = land
  }, 200)
}
