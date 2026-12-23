// All views of the park, by id. Call this after the regions are set: a camera follows the room it looks at.
import {movePoint} from '../../core/relocation.mjs'
import {modelledViews} from './modelled-views.mjs'
import {presentViews, reaimed} from './present-views.mjs'
import {levels} from './tours.mjs'
import {default as D} from '../../../data/modelled-rooms.json'

// One cutaway from above for each level.
const deckViews = () =>
  Object.fromEntries(
    Object.entries(levels).map(([k, name]) => {
      const b = k === 'G' ? [-30, 1.5, 70] : k === '2' ? [0, 12, 28] : [-14, D.levels[k], 40]
      return [
        'deck' + k,
        [
          name,
          k,
          [b[0] + (k === 'G' ? 7 : 22), b[1] + (k === 'G' ? 34 : k === '2' ? 96 : 123), b[2] - (k === 'G' ? 13 : 49)],
          b,
          55,
          'Cutaway    /    Drag to orbit. Scroll to inspect.',
        ],
      ]
    }),
  )

export function collectViews() {
  const views = {...modelledViews, ...deckViews()}
  for (const v of Object.values(views))
    if (v[1] !== 'all') {
      const {l, pts} = movePoint(v[1], v[3], v[2])
      v[1] = l
      v[3] = pts[0]
      v[2] = pts[1]
    }
  Object.assign(views, presentViews)
  for (const [id, at, to, name, words] of reaimed) {
    const v = views[id]
    v[2] = at
    v[3] = to
    if (name) {
      v[0] = name
      v[5] = words
    }
  }
  return views
}
