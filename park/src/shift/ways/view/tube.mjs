// The stations and what goes through them: a capsule that leaves up the glass and one that drops in at the bench.
import * as T from 'three'
import './fittings.mjs'
import {PIPE} from './fittings.mjs'
import {piece, plate, free, ease, INK, CREAM, MINT} from '../../stage/stage-kit.mjs'

const UP = 0.75, // seconds from hatch to ceiling
  DOWN = 0.9,
  REST = 1.22 // where a capsule waits, over the floor

export function createTubeView(kit, world, tube) {
  const root = new T.Group(),
    stations = new Map(),
    flights = []
  root.name = 'ways | tube'
  for (const s of tube.stations) {
    const g = piece('ways_tube'),
      capsule = piece('ways_capsule'),
      bench = s.id === 'bench'
    g.position.set(s.x, world.levels[s.l] + 0.06, -s.z)
    g.rotation.y = -s.yaw
    const sign = plate(bench ? 'TUBE  IN' : 'PARCEL TUBE', 0.62, 0.15, {bg: INK, fg: bench ? CREAM : MINT, px: 320, size: 0.66})
    sign.position.set(0, 1.52, -0.17)
    sign.rotation.y = Math.PI
    capsule.position.y = REST
    capsule.visible = !bench
    g.add(sign, capsule)
    root.add(g)
    stations.set(s.id, {s, g, capsule, waiting: 0})
  }
  kit.scene.add(root)
  let from = null // the station the last pack went into

  function event(e) {
    if (e.kind !== 'tube') return
    const bench = stations.get('bench')
    if (e.state === 'sent' && from) {
      flights.push({st: from, t: 0, up: true})
    }
    if (e.state === 'there' && bench) flights.push({st: bench, t: 0, up: false})
  }
  function frame(day, dt) {
    const {me} = day
    let near = 2.2
    for (const st of stations.values()) {
      st.g.visible = st.s.l === me.l
      const d = st.s.l === me.l ? Math.hypot(st.s.x - me.x, st.s.z - me.z) : 9
      if (st.s.id !== 'bench' && d < near) {
        near = d
        from = st
      }
    }
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i],
        c = f.st.capsule
      f.t += dt
      c.visible = true
      if (f.up) {
        // a breath, then away: slow to leave and quick to vanish
        const k = Math.min(1, f.t / UP)
        c.position.y =
          REST - (k < 0.25 ? Math.sin((k / 0.25) * Math.PI) * 0.07 : 0) + Math.pow(Math.max(0, k - 0.2) / 0.8, 2.4) * (PIPE.to - REST)
        c.scale.set(1, 1 + Math.max(0, k - 0.4), 1)
        if (k === 1) {
          c.position.y = REST
          c.scale.set(1, 1, 1)
          c.visible = false
          flights.splice(i, 1)
          f.st.back = 2.5
        }
      } else {
        const k = Math.min(1, f.t / DOWN),
          fall = Math.min(1, k / 0.7),
          hop = k > 0.7 ? Math.sin(((k - 0.7) / 0.3) * Math.PI) * 0.11 * (1 - ease((k - 0.7) / 0.3) * 0.4) : 0
        c.position.y = PIPE.to - (PIPE.to - REST) * fall * fall + hop
        if (k === 1) flights.splice(i, 1) // and waits there until the order is packed
      }
      if (kit.still && f.t > 0.05) f.t = UP + DOWN
    }
    for (const st of stations.values()) if (st.back > 0 && (st.back -= dt) <= 0) st.capsule.visible = true // the next empty one drops down
    const bench = stations.get('bench')
    if (
      bench?.capsule.visible &&
      !flights.some(f => f.st === bench) &&
      !day.orders.some(o => o.state === 'carted' && o.bag?.some(b => b.tube))
    )
      bench.capsule.visible = false
  }
  return {
    event,
    frame,
    dispose() {
      free(root)
      root.removeFromParent()
    },
  }
}
