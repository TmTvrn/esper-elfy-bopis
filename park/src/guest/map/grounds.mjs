// The places out of doors that the park map can send you to, from the site plan and the shore.
import {inBox} from '../park-plan.mjs'

export function createGrounds({ctx, plan: {P, D}, shore}) {
  const outdoors = w => w.level === '0' && !w.cut && !w.whole && !(D.floors?.['0'] || []).some(b => inBox(b, w.x, w.z))
  const named = name => {
    for (const g of Object.values(ctx.groups)) for (const o of g.children) if (o.name === name) return [o.position.x, -o.position.z]
  }
  function grounds() {
    const S = D.site || {},
      mid = ([x0, x1, z0, z1]) => [(x0 + x1) / 2, (z0 + z1) / 2],
      out = []
    const add = (name, x, z, tx, tz, view) => out.push({name, x, z, tx, tz, view})
    if (S.Walk) add('Covered walk', ...mid(S.Walk), 0, 10)
    add('Front plaza', -17, -25, -8, -10)
    add('Front garden', 13, -23, 13, -14)
    if (S.Motor) add('Parking', ...mid(S.Motor), (S.Motor[0] + S.Motor[1]) / 2, 0)
    if (S.Dock) add('Arrival dock', ...mid(S.Dock), 30, 0)
    if (S.Road) add('Crew road', -86, (S.Road[2] + S.Road[3]) / 2, -150, (S.Road[2] + S.Road[3]) / 2)
    const rail = P.platforms?.RAIL
    if (rail) add('Rail garden', (rail[0] + rail[1]) / 2 - 5, (rail[2] + rail[3]) / 2, rail[1], (rail[2] + rail[3]) / 2)
    if (shore) {
      const [bx, bz] = shore.beach,
        p = shore.pier,
        l = shore.lookout.at,
        w = shore.walk[Math.floor(shore.walk.length * 0.45)]
      add('Beach', bx - 3, bz + 1, bx + 6, bz - 6)
      add('Pier', (p.from[0] + p.to[0]) / 2, (p.from[1] + p.to[1]) / 2, ...p.to)
      add('Ferry landing', p.head[0] - 4, p.head[1] - 3, ...p.head)
      add('Lake shore walk', w[0], w[1], w[0] + 4, w[1] - 12)
      add('Lake lookout', l[0], l[1], l[0], l[1] + 20)
    }
    for (const [key, name] of [['Great Wheel', 'Great Wheel'], ['Tide Ring · boats', 'Tide Ring']]) {
      const at = named(key)
      if (at) add(name, ...at, ...at, 'bayWhole')
    }
    return out
  }
  return {outdoors, named, grounds}
}
