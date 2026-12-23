// "Show the way" on a walk: the brass line on the floor to a place chosen on the map. No job, no clock.
import * as T from 'three'
import {Routes, smooth} from './sim/routes.mjs'

const BRASS = '#ffc44d',
  HALF = 0.11

export function showway({scene, lawn, levelName}) {
  const flat = o =>
    new T.MeshBasicMaterial({
      depthWrite: false,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      side: T.DoubleSide,
      fog: false,
      ...o,
    })
  const line = new T.Mesh(new T.BufferGeometry(), flat({color: BRASS, opacity: 0.85}))
  const spot = new T.Mesh(new T.RingGeometry(0.42, 0.6, 32).rotateX(-Math.PI / 2), flat({color: BRASS}))
  line.frustumCulled = false
  line.renderOrder = spot.renderOrder = 3
  line.visible = spot.visible = false
  scene.add(line, spot)
  const chip = document.createElement('div')
  chip.id = 'guide'
  chip.className = 'glass'
  chip.hidden = true
  chip.innerHTML = '<span role="status"></span><button aria-label="Stop showing the way">×</button>'
  document.body.append(chip)
  let goal = null,
    routes = null,
    world = null,
    field = null,
    at = 0,
    done = 0
  const say = text => {
    const s = chip.firstChild
    if (s.textContent !== text) s.textContent = text
  }
  const floor = (roam, l, x, z) => (l === '0' && !roam.out.built(x, z) ? (roam.out.floor ? roam.out.floor(x, z) : 0) : world.levels[l])
  function clear() {
    goal = null
    clearTimeout(done)
    line.visible = spot.visible = false
    chip.hidden = true
  }
  chip.lastChild.onclick = e => {
    e.currentTarget.blur()
    clear()
  }
  return {
    get goal() {
      return goal
    },
    clear,
    set(g) {
      clear()
      goal = {...g, l: String(g.l)}
      field = null
      at = 0
      chip.hidden = false
      say(`To ${goal.name}`)
    },
    update(roam, now) {
      if (!goal || goal.reached || now - at < 250) return
      at = now
      if (world !== roam.world) {
        world = roam.world
        routes = new Routes(world)
        field = null
      }
      const m = roam.me,
        G = goal,
        name = `To ${G.name}`
      if (!world.nav[G.l]) {
        say(`${name}: no way on foot. Use Jump there on the map.`)
        line.visible = spot.visible = false
        return
      }
      if (m.l === G.l && Math.hypot(m.x - G.x, m.z - G.z) < 2) {
        say(`You are at ${G.name}`)
        G.reached = true
        line.visible = spot.visible = false
        done = setTimeout(clear, 3500)
        return
      }
      if (roam.aboard || m.ramp) return
      field ??= routes.to({l: G.l, x: G.x, z: G.z}, false)
      const g = routes.from(field, {l: m.l, x: m.x, z: m.z}, false)
      if (!g.path.length || !(g.dist < Infinity)) {
        say(`${name}: walk on a little`)
        line.visible = spot.visible = false
        return
      }
      const P = smooth(world.nav[m.l], g.path),
        pos = [],
        ix = []
      let n = 0,
        run = 0,
        seen = 0
      for (let i = 1; i < P.length && run < 34; i++) {
        const [ax, az] = P[i - 1],
          [bx, bz] = P[i],
          d = Math.hypot(bx - ax, bz - az),
          ux = (bx - ax) / (d || 1),
          uz = (bz - az) / (d || 1)
        for (let s = 0; s <= d && run + s < 34; s += 0.3) {
          if (run + s < 0.7) continue
          const x = ax + ux * s,
            z = az + uz * s,
            y = floor(roam, m.l, x, z) + 0.12
          pos.push(x - uz * HALF, y, -(z + ux * HALF), x + uz * HALF, y, -(z - ux * HALF))
          if (n) ix.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2)
          n++
          seen = 1
        }
        run += d
      }
      line.geometry.dispose()
      line.geometry = new T.BufferGeometry()
      line.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      line.geometry.setIndex(ix)
      line.visible = !!seen
      spot.visible = m.l === G.l
      if (spot.visible) spot.position.set(G.x, floor(roam, G.l, G.x, G.z) + 0.13, -G.z)
      const via =
        m.l !== G.l && g.link
          ? `, by the ${g.link.kind === 'lift' ? 'lift' : 'stairs'} to ${levelName[g.link.out] || 'the next floor'}`
          : ''
      const meters = m.l === G.l ? P.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0) : g.dist
      say(`${name} · ${Math.max(1, Math.round(meters))} m${via}`)
    },
  }
}
