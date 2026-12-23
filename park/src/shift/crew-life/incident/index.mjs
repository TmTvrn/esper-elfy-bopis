// Somebody was hit at full speed: the ambulance threads in, a crowd with cameras gathers and blocks the way,
// the stretcher goes badly, everybody leaves, and Gutter sweeps. About 25 seconds; you keep moving throughout.
import * as T from 'three'
import {createAmbulance, createStretcher, createBeacon} from './ambulance.mjs'
import {createFigure} from '../figures/index.mjs'
import {person, free} from '../../stage/stage-kit.mjs'
import {smooth} from '../../sim/routes.mjs'
import {makeRng} from '../../../../../game/src/core/rng.js'

// seconds from the hit
const AT = {arrive: 4.5, out: 4.5, reach: 6.5, lift: 8.6, slip: 10.2, again: 12.2, walk: 14, load: 17.5, leave: 19.5, gone: 25}
const CROWD = 9,
  ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)),
  mix = (a, b, t) => a + (b - a) * t
const bearing = (from, to) => Math.atan2(to.x - from.x, to.z - from.z)

export function createIncidents({scene, world, still, sound, crew, crash}) {
  let live = null
  const floorY = l => world.levels[l] + 0.05

  function open(e, day) {
    close()
    const l = day.me.l,
      nav = world.nav[l],
      rng = makeRng(e.id * 977 + (day.options.seed || 1)),
      at = nav.stand(e.x, e.z, 3) || [e.x, e.z],
      spot = {x: at[0], z: at[1]},
      y = floorY(l)
    // the ambulance comes along real floor from as far off as there is within reach
    const F = nav.field([[spot.x, spot.z]])
    let start = null,
      best = 0
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2 + rng.next(),
        q = nav.stand(spot.x + Math.sin(a) * 24, spot.z + Math.cos(a) * 24, 4)
      if (!q) continue
      const d = F[nav.at(...q)]
      if (d < Infinity && d > best && d < 60) {
        best = d
        start = q
      }
    }
    start ||= [spot.x + 8, spot.z]
    const traced = nav.trace(F, start[0], start[1], 90),
      path = traced.length > 1 ? smooth(nav, traced) : [start, [spot.x, spot.z]]
    // it stops a little short of the patient
    const way = measure(path, 1.9)

    const root = new T.Group()
    root.name = 'incident'
    scene.add(root)
    const ambulance = createAmbulance(),
      stretcher = createStretcher(),
      beacon = createBeacon()
    beacon.group.position.set(spot.x, y, -spot.z)
    stretcher.visible = false
    root.add(ambulance.group, stretcher, beacon.group)
    const medics = [0, 1].map(i => {
      const m = createFigure('medic', {still, seed: i})
      m.group.visible = false
      root.add(m.group)
      return m
    })
    // the patient: a crew member as themselves, anybody else one of the park's travellers
    const own = crew?.members.get(e.who)
    let patient, figure
    if (own) {
      figure = createFigure(own.id, {still, seed: 3})
      patient = figure.group
      crew.send(own.id, true)
    } else patient = person(e.id * 5 + 2, 'stand')
    patient.visible = false
    root.add(patient)

    const [wx, wz] = way.at(0.9),
      door = bearing(spot, {x: wx, z: wz})
    const crowd = [],
      spark = new T.SpriteMaterial({map: star(), transparent: true, depthWrite: false, blending: T.AdditiveBlending})
    for (let i = 0, tries = 0; i < CROWD && tries < 60; tries++) {
      // nobody stands where the ambulance comes in
      const a = door + 0.55 + rng.next() * (Math.PI * 2 - 1.1),
        r = 2.1 + rng.next() * 1.5,
        q = nav.stand(spot.x + Math.sin(a) * r, spot.z + Math.cos(a) * r, 0.6)
      if (!q || Math.hypot(q[0] - spot.x, q[1] - spot.z) < 1.7 || crowd.some(c => Math.hypot(c.to.x - q[0], c.to.z - q[1]) < 0.75)) continue
      const to = {x: q[0], z: q[1]},
        out = bearing(spot, to),
        far = nav.stand(to.x + Math.sin(out) * 5, to.z + Math.cos(out) * 5, 3) || q,
        g = person(Math.floor(rng.next() * 997), i % 2 ? 'look' : 'stand')
      g.visible = false
      root.add(g)
      const at = crowd.length
      crowd.push({
        g,
        to,
        from: {x: far[0], z: far[1]},
        x: far[0],
        z: far[1],
        come: 1 + rng.next() * 3.5,
        go: AT.leave - 1 + rng.next() * 3,
        walked: 0,
        snap: 2.6 + rng.next() * 3.5,
        lit: 0,
        flash: new T.Sprite(spark),
        block: {id: 'crowd' + i, l, x: far[0], z: far[1], r: 0.34},
      })
      crowd[at].flash.visible = false
      root.add(crowd[at].flash)
      i++
    }

    live = {e, t: 0, l, y, spot, way, root, ambulance, stretcher, beacon, medics, patient, figure, crowd, spark, rng, own, said: new Set()}
    live.siren = sound?.hold('siren', {x: start[0], z: start[1], l})
    live.noise = sound?.hold('crowd', {x: spot.x, z: spot.z, l})
    sound?.play('gasp', {x: spot.x, z: spot.z, l})
  }

  const once = (name, fn) => {
    if (!live.said.has(name)) {
      live.said.add(name)
      fn()
    }
  }
  function block(day, b, on) {
    const i = day.standing?.indexOf(b) ?? -1
    if (on && i < 0) day.standing?.push(b)
    if (!on && i >= 0) day.standing.splice(i, 1)
  }
  function place(o, x, z, yaw, lift = 0) {
    o.position.set(x, live.y + lift, -z)
    if (yaw != null) o.rotation.set(0, Math.PI - yaw, 0)
  }

  function step(day, dt) {
    const s = live,
      t = (s.t += dt),
      {spot} = s,
      seen = day.me.l === s.l
    s.root.visible = seen

    // ---- the ambulance ----
    const flyIn = ease(t / AT.arrive),
      flyOut = ease((t - AT.leave) / (AT.gone - AT.leave)),
      along = t < AT.leave ? flyIn : 1 - flyOut
    const [ax, az, ayaw] = s.way.at(along),
      moving = t < AT.arrive || t > AT.leave,
      high = t > AT.leave ? ease((t - AT.leave - 2.5) / 3) * 7 : 0
    place(s.ambulance.group, ax, az, t > AT.leave ? ayaw + Math.PI : t < AT.arrive - 0.6 ? ayaw : bearing({x: ax, z: az}, spot), high)
    s.ambulance.frame(t, moving, still)
    s.beacon.frame(t, still, Math.hypot(day.me.x - spot.x, day.me.z - spot.z))
    s.beacon.group.visible = t < AT.leave
    if (moving) s.siren?.set({x: ax, z: az})
    if (t > AT.arrive) once('quiet', () => s.siren?.stop())
    if (t > AT.leave) once('wail', () => (s.siren2 = sound?.hold('siren', {x: ax, z: az, l: s.l})))
    s.siren2?.set({x: ax, z: az})

    // ---- the two medics, the stretcher and the patient ----
    const [hx, hz] = [ax + (spot.x - ax) * 0.3, az + (spot.z - az) * 0.3],
      side = bearing({x: hx, z: hz}, spot),
      px = Math.cos(side),
      pz = -Math.sin(side)
    // where the stretcher is: by the door, by the patient, and back
    const go = t < AT.walk ? ease((t - AT.out) / (AT.reach - AT.out)) : 1 - ease((t - AT.walk) / (AT.load - AT.walk)),
      sx = mix(hx, spot.x + px * 0.55, go),
      sz = mix(hz, spot.z + pz * 0.55, go),
      lifted = t > AT.walk ? 0.55 : mix(0.55, 0.22, ease((t - AT.reach) / 0.6)) + ease((t - AT.lift) / 0.7) * 0.33
    const out = t > AT.out && t < AT.load + 0.8
    s.stretcher.visible = out
    place(s.stretcher, sx, sz, side, lifted)
    // slipping off: it tips
    const slip = t > AT.slip && t < AT.again ? Math.sin(ease((t - AT.slip) / 0.5) * Math.PI) : 0
    s.stretcher.rotation.z = slip * 0.55
    s.medics.forEach((m, i) => {
      const end = i ? -1 : 1,
        mx = sx + Math.sin(side) * 0.95 * end,
        mz = sz + Math.cos(side) * 0.95 * end
      m.group.visible = out
      const busy = t > AT.reach && t < AT.walk
      m.place(mx, mz, bearing({x: mx, z: mz}, {x: sx, z: sz}), s.y)
      m.state.speed = busy || t > AT.load ? 0 : 1.6
      m.state.dist += m.state.speed * dt
      m.set({act: busy && (t < AT.lift || slip > 0) ? 'work' : 'carry', mood: slip > 0.1 ? 'shock' : 'calm'})
      m.frame(dt)
      m.group.position.y = s.y + (still ? 0 : slip * Math.abs(Math.sin(t * 14)) * 0.08)
    })

    // the body the crash left lying there is ours now
    if (t > AT.out + 0.5 && !s.own) once('collect', () => crash?.()?.collect?.(s.e.x, s.e.z))
    const p = s.patient
    p.visible = t > AT.out + 0.5 && t < AT.load + 0.3
    if (p.visible) {
      let x = spot.x,
        z = spot.z,
        lift = 0.14,
        flat = 1,
        roll = 0
      if (t > AT.lift && t < AT.slip) {
        const k = ease((t - AT.lift) / 0.8)
        x = mix(spot.x, sx, k)
        z = mix(spot.z, sz, k)
        lift = mix(0.14, lifted + 0.2, k) + Math.sin(k * Math.PI) * 0.5
      } else if (t >= AT.slip && t < AT.again) {
        // off the far side, a bounce, and a polite wait to be collected
        const k = Math.min(1, (t - AT.slip) / 0.55),
          b = t - AT.slip - 0.55
        x = sx + px * 0.95 * ease(k)
        z = sz + pz * 0.95 * ease(k)
        lift = mix(lifted + 0.2, 0.14, k * k) + (b > 0 && b < 0.45 ? Math.sin((b / 0.45) * Math.PI) * 0.25 : 0)
        roll = ease(k) * Math.PI * 2
      } else if (t >= AT.again) {
        const k = ease((t - AT.again) / 0.9)
        x = mix(sx + px * 0.95, sx, k)
        z = mix(sz + pz * 0.95, sz, k)
        lift = mix(0.14, lifted + 0.2, k) + Math.sin(k * Math.PI) * 0.7
        // sitting up to wave at the cameras
        flat = 1 - 0.75 * ease((t - AT.walk - 0.6) / 0.6) + 0.75 * ease((t - AT.load + 1) / 0.5)
      }
      // lying back along the stretcher, head toward the first medic
      p.position.set(x + Math.sin(side + Math.PI) * 0.6 * flat, live.y + lift, -(z + Math.cos(side + Math.PI) * 0.6 * flat))
      p.rotation.set((Math.PI / 2) * flat * 0.96, Math.PI - side, still ? 0 : roll, 'YXZ')
      if (s.figure) {
        s.figure.state.t += dt
        s.figure.set({mood: slip ? 'shock' : flat < 0.6 ? 'glad' : 'flat', act: flat < 0.6 ? 'wave' : 'idle'})
        const keep = p.position.clone(),
          turn = p.rotation.clone()
        s.figure.frame(dt)
        p.position.copy(keep)
        p.rotation.copy(turn)
      }
    }
    if (t > AT.lift) once('lift', () => sound?.play('gasp', {x: spot.x, z: spot.z, l: s.l}))
    if (t > AT.slip) once('slip', () => sound?.play('gasp', {x: spot.x, z: spot.z, l: s.l}))

    // ---- the crowd ----
    for (const c of s.crowd) {
      const inK = ease((t - c.come) / 1.8),
        outK = ease((t - c.go) / 2.6),
        x = mix(mix(c.from.x, c.to.x, inK), c.from.x, outK),
        z = mix(mix(c.from.z, c.to.z, inK), c.from.z, outK),
        d = Math.hypot(x - c.x, z - c.z)
      c.x = x
      c.z = z
      c.walked += d
      const on = t > c.come && outK < 1
      c.g.visible = on
      c.lit -= dt
      c.flash.visible = on && c.lit > 0 && !still
      block(day, c.block, on && inK > 0.6 && outK < 0.4)
      if (!on) continue
      c.block.x = x
      c.block.z = z
      const hop = !still && t > AT.slip && t < AT.slip + 0.8 ? Math.abs(Math.sin((t - AT.slip) * 8 + c.come)) * 0.1 : 0
      place(c.g, x, z, outK > 0 ? bearing(spot, {x, z}) : bearing({x, z}, spot), hop)
      c.g.walk(c.walked, Math.min(1, d / dt))
      c.snap -= dt
      if (c.snap <= 0 && inK >= 1 && outK <= 0) {
        // everyone takes pictures at their own pace
        c.snap = 1.4 + s.rng.next() * 3.5
        c.lit = 0.12
        c.flash.position.set(x + (spot.x - x) * 0.2, live.y + 1.15, -(z + (spot.z - z) * 0.2))
        c.flash.scale.setScalar(0.45 + s.rng.next() * 0.25)
        sound?.play('camera', {x, z, l: s.l})
      }
    }
    if (t > AT.leave) once('hush', () => s.noise?.stop())
    if (t > AT.walk) once('sweep', () => crew?.sweep(spot, s.l))
    if (t >= AT.gone) close(day)
  }

  function close(day) {
    const s = live
    if (!s) return
    live = null
    s.siren?.stop()
    s.siren2?.stop()
    s.noise?.stop()
    for (const c of s.crowd) if (day) block(day, c.block, false)
    for (const c of s.crowd) free(c.g)
    if (s.own) crew?.send(s.own.id, false)
    if (s.figure) s.figure.dispose()
    else free(s.patient)
    for (const m of s.medics) m.dispose()
    s.ambulance.dispose()
    s.beacon.dispose()
    s.stretcher.traverse(o => o.isMesh && o.geometry.dispose())
    s.spark.map.dispose()
    s.spark.dispose()
    scene.remove(s.root)
  }

  return {
    open,
    fixed(day, dt) {
      if (live) step(day, dt)
    },
    get live() {
      return live
    },
    end: close,
  }
}

/** A path as a function of 0..1, stopping `short` meters before its end: [x, z, yaw of travel]. */
function measure(path, short) {
  const L = [0]
  for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]))
  const total = Math.max(0.01, L.at(-1) - short)
  return {
    at(k) {
      const d = k * total
      let i = 1
      while (i < path.length - 1 && L[i] < d) i++
      const a = path[i - 1],
        b = path[i],
        q = Math.min(1, Math.max(0, (d - L[i - 1]) / (L[i] - L[i - 1] || 1)))
      return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, Math.atan2(b[0] - a[0], b[1] - a[1])]
    },
  }
}

function star() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d'),
    g = x.createRadialGradient(32, 32, 1, 32, 32, 20)
  g.addColorStop(0, '#fff')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 64, 64)
  x.fillStyle = '#fff'
  for (const [w, h] of [[60, 3], [3, 60]])
    x.fillRect(32 - w / 2, 32 - h / 2, w, h)
  return new T.CanvasTexture(c)
}
