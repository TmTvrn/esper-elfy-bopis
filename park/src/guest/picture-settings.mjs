// Picture quality in the More panel: left to the machine or fixed by hand, and the fast picture with its note.
import {byId} from './html.mjs'

export function createPictureSettings({park, query, moreButton}) {
  // picture quality: left to the machine, or fixed by hand
  const PICTURE = 'wonder-wheel-picture'
  function picture(value) {
    park.tune?.set(value === '' ? undefined : +value)
    for (const o of byId('picture').children) o.setAttribute('aria-pressed', String(o.dataset.tune === value))
  }
  byId('picture').addEventListener('click', e => {
    const b = e.target.closest('button')
    if (!b) return
    picture(b.dataset.tune)
    try {
      localStorage.setItem(PICTURE, b.dataset.tune)
    } catch {}
  })
  if (!query.has('still'))
    try {
      const v = localStorage.getItem(PICTURE)
      if (v) picture(v)
    } catch {}
  if (window.parkLight) picture('4') // opened on a small device
  const fast = byId('fast'),
    note = byId('fastnote')
  const fastShows = () => {
    const f = park.fast
    fast.hidden = !f
    if (f) fast.setAttribute('aria-pressed', String(!!f()))
  }
  fast.onclick = () => {
    park.fast?.(!park.fast())
    fastShows()
    note.hidden = true
  }
  moreButton.addEventListener('click', fastShows)
  fastShows()
  let noteTime = 0
  addEventListener('park-fast', () => {
    fastShows()
    note.hidden = false
    clearTimeout(noteTime)
    noteTime = setTimeout(() => {
      note.hidden = true
    }, 12000)
  })
  byId('fullpicture').onclick = () => {
    park.fast?.(false)
    fastShows()
    note.hidden = true
  }
}
