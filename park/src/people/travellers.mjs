// Places the crowd: single people, and families, friends, pairs, queues and watchers. Models are built once and instanced.
// Neighbours differ in species and in the tint of their cloaks.
import {place, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {seededRandom} from '../core/random.mjs'
import {GUEST_POSES, SPECIES, TINTS} from './traveller-figures.mjs'

const luma = TINTS.map(h => {
  const n = parseInt(h.slice(1), 16)
  return 0.21 * (n >> 16) + 0.72 * ((n >> 8) & 255) + 0.07 * (n & 255)
})

// Species and tint so that no near neighbour matches: fewest clashes wins, ties go to chance.
export function dresser(rnd) {
  const seen = []
  return (x, z, sp, tint) => {
    const near = seen.filter(p => Math.hypot(p.x - x, p.z - z) < 2.6)
    const best = (list, cost) => list.map(v => [cost(v) + rnd(), v]).sort((a, b) => a[0] - b[0])[0][1]
    sp ??= best(
      SPECIES.map(s => s.key),
      k =>
        near.reduce((n, p) => n + (p.sp === k ? 3 / (0.5 + Math.hypot(p.x - x, p.z - z)) : 0), 0) * 3 +
        seen.filter(p => p.sp === k).length * 0.12,
    )
    tint ??= best(
      TINTS.map((_, i) => i),
      i =>
        near.reduce((n, p) => n + (p.tint === i ? 8 : Math.max(0, 1 - Math.abs(luma[p.tint] - luma[i]) / 30) * 2), 0) +
        seen.filter(p => p.tint === i).length * 0.25,
    )
    seen.push({x, z, sp, tint})
    return [sp, tint]
  }
}

function put(level, y, p) {
  const age = p.age === 'child' ? 'child' : 'adult'
  let pose = p.pose || 'stand'
  if (!GUEST_POSES[age].includes(pose)) pose = 'stand'
  const name = `guest_${p.species}_${age}_${pose}`
  // seats and cart handles are fixed heights, so those poses are never rescaled
  place(name, level, p.x, y, p.z, p.ang || 0, pose === 'sit' || pose === 'push' ? 1 : p.s || 1, TINTS[p.tint % 12])
  return {...p, age, pose, name}
}

// spots: [{x,z,ang,pose,age, species?, tint?}] -> the same spots with name, species and tint filled in.
export function crowd(level, y, spots, seed = 1) {
  const rnd = seededRandom(seed),
    dress = dresser(rnd)
  return spots.map(p => {
    const [species, tint] = dress(p.x, p.z, p.species, p.tint)
    return put(level, y, {...p, species, tint, s: p.s ?? 0.96 + rnd() * 0.06})
  })
}

// A ready-made cluster centred on x,z and facing ang. kind: 'family' | 'friends' | 'pair' | 'queue' | 'watching',
// or {type, n, r}. queue: x,z is the head of the line, which runs back from it. watching: x,z is the thing watched
// and the arc stands on the side ang points to, at radius r, facing it.
export function group(level, y, x, z, ang, kind, seed = 1) {
  const {type, n, r} = typeof kind === 'string' ? {type: kind} : kind,
    rnd = seededRandom(seed),
    dress = dresser(rnd),
    out = []
  // local (right, ahead) seen from the group, to park x,z
  const at = (a, f) => [x + a * -cos(ang) + f * sin(ang), z - a * sin(ang) - f * cos(ang)]
  const add = (a, f, turn, pose, age, sp) => {
    const [px, pz] = at(a, f),
      [species, tint] = dress(px, pz, sp)
    out.push(put(level, y, {x: px, z: pz, ang: ang + turn, pose, age, species, tint, s: 0.96 + rnd() * 0.06}))
  }
  const pick = l => l[(rnd() * l.length) | 0]
  if (type === 'family') {
    const sp = pick(SPECIES).key,
      walking = rnd() < 0.5
    add(-0.46, 0, 0, walking ? 'walk1' : 'carry', 'adult', sp)
    add(0.46, -0.05, walking ? 0 : -0.12, walking ? 'walk2' : 'stand', 'adult', sp)
    // the tugger reaches to its own +x, so it stands with that grown-up on its +x side
    const [px, pz] = at(0.46 + 0.64, 0.04),
      [, tint] = dress(px, pz, sp)
    out.push(put(level, y, {x: px, z: pz, ang, pose: 'tug', age: 'child', species: sp, tint, s: 1}))
    add(0.08, 0.62, 0.15, walking ? 'walk2' : 'look', 'child', sp)
    if (n === 3 || (n === undefined && rnd() < 0.5)) add(-0.95, 0.45, 0.25, walking ? 'walk1' : 'stand', 'child', sp)
  } else if (type === 'friends') {
    const k = n || 3 + (rnd() < 0.5)
    for (let i = 0; i < k; i++) {
      const a = (tau * i) / k + rnd() * 0.4,
        R = 0.7
      add(sin(a) * R, cos(a) * R, a + PI, pick(['stand', 'stand', 'carry', 'look']), rnd() < 0.15 ? 'child' : 'adult')
    }
  } else if (type === 'pair') {
    const walking = rnd() < 0.6
    add(-0.4, 0, walking ? 0 : 0.5, walking ? 'walk1' : 'stand', 'adult')
    add(0.4, 0, walking ? 0 : -0.5, walking ? 'walk2' : 'carry', 'adult')
  } else if (type === 'queue') {
    for (let i = 0; i < (n || 5); i++)
      add(
        (rnd() - 0.5) * 0.22,
        -i * 0.82,
        (rnd() - 0.5) * 0.35,
        pick(['stand', 'stand', 'carry', 'push']),
        i && rnd() < 0.22 ? 'child' : 'adult',
      )
  } else if (type === 'watching') {
    const k = n || 6,
      R = r || 2.2,
      span = Math.min(2.4, (k * 0.72) / R)
    for (let i = 0; i < k; i++) {
      const a = -span / 2 + span * (k > 1 ? i / (k - 1) : 0.5) + (rnd() - 0.5) * 0.1,
        q = R + (rnd() - 0.5) * 0.35,
        age = rnd() < 0.3 ? 'child' : 'adult'
      add(sin(a) * q, cos(a) * q, a + PI, pick(age === 'child' ? ['look', 'look', 'stand'] : ['look', 'stand', 'stand', 'carry']), age)
    }
  } else throw Error('No group ' + type)
  return out
}
