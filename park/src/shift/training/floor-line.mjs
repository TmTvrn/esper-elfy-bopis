// A relaxed day lays the brass line to the next shelf, bench or bay.
import {showway} from '../show-the-way.mjs'

export function createFloorLine(scene, world) {
  const way = showway({scene, chip: false})
  let at = ''
  return {
    frame(day, now, wanted) {
      const t = wanted ? day.target?.() : null,
        key = t ? `${t.l}:${t.x.toFixed(1)}:${t.z.toFixed(1)}` : ''
      if (key !== at) {
        at = key
        if (t) way.set({l: t.l, x: t.x, z: t.z, name: t.name})
        else way.clear()
      }
      if (t) way.update({world, me: day.me, out: {built: () => true}}, now)
    },
    remove: () => way.dispose(),
  }
}
