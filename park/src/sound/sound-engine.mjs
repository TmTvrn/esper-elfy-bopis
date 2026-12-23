// Plays the park: fades the beds as you walk, places sounds to the side they come from, and takes your footsteps.
import {clamp} from '../core/math.mjs'
import {seededRandom} from '../core/random.mjs'
import {bedBuffers, shotBuffer} from './sound-buffers.mjs'
import {FLOOR_OF, KEYS, corridor, headcount, mix, nearest, plan} from './sound-map.mjs'

// CAP: the most sound nodes alive at once
const FADE = 0.45,
  CAP = 38,
  hyp = Math.hypot
// near sounds set down with source(): how far they carry in metres, seconds between them, loudness beside them
const SPOTS = {
  near_yard: [13, 6, 0.5],
  near_dig: [11, 5, 0.45],
  near_ink: [11, 4, 0.45],
  near_tumble: [11, 6, 0.4],
  near_games: [11, 7, 0.45],
  near_skiff: [12, 8, 0.4],
}

export function engine(ac, dest = ac.destination) {
  const master = ac.createGain()
  master.gain.value = 1
  const tone = ac.createBiquadFilter()
  tone.type = 'highshelf'
  tone.frequency.value = 1500
  master.connect(tone)
  tone.connect(dest)
  const beds = new Map(),
    moving = {},
    pos = {},
    due = {},
    rnd = seededRandom(5)
  let live = 1,
    last = null,
    walked = 0,
    foot = 0,
    dead = false
  const aim = (p, v, snap) => {
    if (snap) {
      p.cancelScheduledValues(0)
      p.setValueAtTime(v, ac.currentTime)
    } else p.setTargetAtTime(v, ac.currentTime, FADE)
  }
  const gainNode = (v = 0) => {
    const g = ac.createGain()
    g.gain.value = v
    live++
    return g
  }
  function start(buf, node, {loop = false, when = 0, rate = 1, offset = 0} = {}) {
    const s = ac.createBufferSource()
    s.buffer = buf
    s.loop = loop
    s.playbackRate.value = rate
    s.connect(node)
    s.start(ac.currentTime + when, offset)
    live++
    return s
  }
  // a bed: two loops into one gain, built when first wanted and dropped once silent
  function bed(name, target, snap) {
    let b = beds.get(name)
    if (!b) {
      if (!target || live + 3 > CAP) return
      b = {g: gainNode(), src: [], quiet: 0}
      b.g.connect(master)
      beds.set(name, b)
      b.ready = bedBuffers(name).then(bufs => {
        if (dead || beds.get(name) !== b) return
        b.src = bufs.map(x =>
          start(x, b.g, {loop: true, offset: snap ? 0 : name.startsWith('last_') ? ac.currentTime % x.duration : rnd() * x.duration}),
        )
      })
    }
    aim(b.g.gain, target, snap)
    if (!target) {
      if (!b.quiet) b.quiet = ac.currentTime + FADE * 7
      else if (ac.currentTime > b.quiet) {
        for (const s of b.src) {
          s.stop()
          s.disconnect()
          live--
        }
        b.g.disconnect()
        live--
        beds.delete(name)
      }
    } else b.quiet = 0
  }
  // one short sound at a gain and a side
  function shot(name, gain = 1, pan = 0, when = 0, rate = 1) {
    if (gain < 0.004 || live + 3 > CAP) return
    return shotBuffer(name).then(buf => {
      if (dead || live + 3 > CAP) return
      const g = gainNode(gain),
        p = ac.createStereoPanner()
      p.pan.value = clamp(pan, -1, 1)
      live++
      g.connect(p)
      p.connect(master)
      const s = start(buf, g, {when, rate})
      s.onended = () => {
        s.disconnect()
        g.disconnect()
        p.disconnect()
        live -= 3
      }
    })
  }
  // a looping sound at a place
  function place(id, name, gain, pan, snap) {
    let m = moving[id]
    if (!m) {
      if (gain < 0.004 || live + 3 > CAP) return
      m = moving[id] = {g: gainNode(), p: ac.createStereoPanner(), quiet: 0}
      live++
      m.g.connect(m.p)
      m.p.connect(master)
      shotBuffer(name).then(buf => {
        if (!dead && moving[id] === m) m.s = start(buf, m.g, {loop: true})
      })
    }
    aim(m.g.gain, gain < 0.004 ? 0 : gain, snap)
    aim(m.p.pan, clamp(pan, -1, 1), snap)
    if (gain < 0.004) {
      if (!m.quiet) m.quiet = ac.currentTime + FADE * 7
      else if (ac.currentTime > m.quiet) {
        if (m.s) {
          m.s.stop()
          m.s.disconnect()
          live--
        }
        m.g.disconnect()
        m.p.disconnect()
        live -= 2
        delete moving[id]
      }
    } else m.quiet = 0
  }
  function update({camera, level: lv = '0', cut = false, focus, night = false, hour = night ? 22 : 14.5} = {}, snap = false) {
    if (dead || !camera) return
    const over = cut || lv === 'all',
      x = over ? (focus?.x ?? camera.x) : camera.x,
      z = over ? (focus?.z ?? camera.z) : camera.z,
      y = camera.y,
      now = ac.currentTime
    lv = String(lv)
    // from far above only the mountain is heard, softly
    const w = lv === 'all' ? {out: 1} : mix(x, z, lv),
      all = over ? 0.4 : 1
    // the hour: morning quicker and brighter, the last hour slower and softer, then the tune they all share
    const when = hour >= 21.75 || hour < 5 ? 'last' : hour >= 18.8 ? 'late' : hour < 11.5 ? 'morning' : 'day',
      [pace, shine] = {morning: [1.09, 3.5], day: [1, 0], late: [0.86, -6], last: [0.8, -4]}[when]
    aim(tone.gain, shine, snap)
    const want = Object.entries(w)
    if (when === 'last') for (const [k, v] of Object.entries(w)) want.push(['last_' + k, v])
    const share = Object.fromEntries(want)
    for (const name of new Set([...Object.keys(share), ...beds.keys()]))
      if (name !== 'murmur') {
        const own = !name.startsWith('last_')
        const b = bed(
          name,
          (share[name] || 0) *
            all *
            (night && (name === 'midway' || name === 'market' || name === 'collect') ? 0.65 : 1) *
            (own && when === 'last' ? 0.3 : 1),
          snap,
        )
        if (own) for (const s of beds.get(name)?.src.slice(1) || []) aim(s.playbackRate, pace, snap)
        if (name === 'under') for (const s of beds.get(name)?.src.slice(0, 1) || []) aim(s.playbackRate, KEYS[corridor(x, z)], snap)
      }
    const people = over || lv === 'all' ? 0 : headcount(x, z, lv)
    // places: nearer is louder, and to the side you turn from it
    const yaw = camera.yaw || 0,
      hear = (p, reach, floor = true) => {
        if (!p || over || (floor && p[3] !== undefined && p[3] !== lv)) return [0, 0]
        const dx = p[0] - x,
          dz = p[2] - z,
          d = hyp(dx, dz, (p[1] - y) * 1.5),
          g = clamp(1 - d / reach)
        return [g * g, d < 0.5 ? 0 : ((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / hyp(dx, dz || 1e-3)) * clamp(d / 4) * 0.9]
      }
    // The falls cover the crowd (guide, section 11): by the ring and along both railings the water is the louder of the two.
    const [fall, side] = hear(plan.spring, 34, false)
    place('spring', 'spring', fall * 1.7, side, snap)
    bed('murmur', people ? clamp(Math.sqrt(people / 30)) * (night ? 0.55 : 0.8) * (1 - Math.min(0.45, fall * 1.3)) : 0, snap)
    place('train', 'train', ...(([g, p]) => [g * 0.9, p])(hear(pos.train, 45, false)), snap)
    place('march', 'march', ...(([g, p]) => [g, p])(hear(pos.march, 40, false)), snap)
    // things that happen now and then, only when near enough to be heard
    const often = (id, p, reach, gap, fn) => {
      const [g, pan] = hear(p, reach)
      if (g < 0.004) {
        delete due[id]
        return
      }
      due[id] ??= now + rnd() * gap * 0.5
      if (now >= due[id]) {
        due[id] = now + gap * (0.7 + rnd() * 0.6)
        fn(g, pan)
      }
    }
    // the Clock Garden's strike is rung by motion/chime-post.mjs, together with its marbles
    often('growl', plan.grin, 24, 11, (g, p) => shot('growl', g * 1.1, p))
    often('till', plan.till, 17, 2.6, (g, p) => shot('till', g * 0.7, p + (rnd() - 0.5) * 0.4, 0, 0.92 + rnd() * 0.16))
    often('puppets', [38.75, 7.3, 15.3, '1'], 9, 3.4, (g, p) => shot('near_chat', g * 0.4, p, 0, 0.9 + rnd() * 0.3))
    const sleeper = [4.9, 2.5, 66.5, '0']
    place('sleeper', 'sleeper', ...(([g, p]) => [g * 0.35, p])(hear(sleeper, 10)), snap)
    often('breath', sleeper, 10, 8, (g, p) => shot('near_breath', g * 0.45, p))
    for (const [id, [reach, gap, loud]] of Object.entries(SPOTS))
      often(id, pos[id], reach, gap, (g, p) => shot(id, g * loud, p, 0, 0.94 + rnd() * 0.12))
    const lift = nearest(plan.lifts, lv, x, z)
    often('lift', lift, 13, 12, (g, p) => shot('lift', g * 0.8, p))
    const wet = nearest(plan.wet, lv, x, z)
    often('drip', wet, 12, 1.7, (g, p) => shot('drip', g * 0.7, p + (rnd() - 0.5) * 0.6, 0, 0.85 + rnd() * 0.3))
    // footsteps: one every 0.72 m walked; jumps between views are not walking
    if (last && !over && last.lv === lv) {
      const d = hyp(x - last.x, z - last.z),
        dt = now - last.now
      if (d > 0.02 && d < Math.max(1.5, dt * 12) && dt > 0 && Math.abs(y - last.y) < 1) {
        walked += d
        let n = 0
        const wetfoot = wet && hyp(wet[0] - x, wet[2] - z) < 3,
          land = Object.entries(w).sort((a, b) => b[1] - a[1])[0]?.[0] || 'out',
          m = wetfoot ? 'wet' : FLOOR_OF[land] || 'stone'
        while (walked > 0.72 && n < 3) {
          walked -= 0.72
          foot ^= 1
          shot('step_' + m, 0.5 + rnd() * 0.15, foot ? 0.12 : -0.12, n * Math.min(0.3, 0.72 / (d / dt)), 0.92 + rnd() * 0.16)
          n++
        }
        if (walked > 0.72) walked = 0
      } else if (d >= 1.5) walked = 0
    }
    last = {x, y, z, lv, now, hear}
  }
  // one sound at a place, once: silent when nobody stands within reach
  const at = (name, p, reach, loud) => {
    if (!last?.hear) return
    const [g, pan] = last.hear(p, reach)
    shot(name, g * loud, pan)
  }
  const stop = () => {
    dead = true
    for (const b of beds.values()) for (const s of b.src) s.stop()
    for (const m of Object.values(moving)) m.s?.stop()
    master.disconnect()
  }
  return {
    update,
    shot,
    at,
    stop,
    master,
    source: (id, x, y, z) => {
      pos[id] = x == null ? null : [x, y, z]
    },
    live: () => live,
    ready: () => Promise.all([...beds.values()].map(b => b.ready)),
  }
}
