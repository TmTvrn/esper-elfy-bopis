// The crew through the day: at their places, walking between them, a remark as you pass, a word when you bump into one.
// They are drawn people who also block the way (day.standing), so they move on the day's own steps.
import {createFigure} from './figures/index.mjs'
import {PEOPLE, IDS} from './people.mjs'
import {BEATS, MORNING} from './spots.mjs'
import {REMARKS, BUMPED} from './lines-crew.mjs'
import {smooth} from '../sim/routes.mjs'
import {makeRng} from '../../../../game/src/core/rng.js'
import {wrapAngle} from '../../core/math.mjs'

const TUNE = {near: 3.2, facing: 0.9, quiet: 22, again: 70, far: 46, pace: 1.15, body: 0.36, down: 4.2}
const PACE = {gutter: 0.75, pim: 2.1, pell: 1.5, ottaline: 1, desk: 0.7, brightly: 0.95}

export function createCrew({scene, world, still, layout, talk, crash}) {
  const level = '0',
    floor = world.levels[level] + 0.05,
    nav = world.nav[level],
    fields = new Map(),
    members = new Map()
  let rng = makeRng(1),
    quiet = 6,
    said = new Set()

  const route = (from, [x, z]) => {
    const key = x + ',' + z
    let F = fields.get(key)
    if (!F) fields.set(key, (F = nav.field([[x, z]])))
    const path = nav.trace(F, from.x, from.z, 120)
    return path.length ? smooth(nav, path).slice(1) : [[x, z]]
  }
  const floorSpot = (x, z) => nav.stand(x, z, 2) || [x, z]

  function add(id, i, morning) {
    const figure = createFigure(id, {still, seed: i})
    scene.add(figure.group)
    const beats = BEATS[id].map(([x, z, yaw, act, secs]) => {
      const [px, pz] = floorSpot(x, z)
      return {x: px, z: pz, yaw, act, secs}
    })
    const m = {
      ...PEOPLE[id],
      id,
      figure,
      beats,
      at: i % beats.length,
      wait: 3 + i * 1.7,
      here: true,
      out: false,
      warm: 0.5,
      mood: 'calm',
      moodFor: 0,
      cool: 0,
      down: 0,
      flight: null, // the crash part's, while it has this one in the air
      greeted: false,
      block: {id, l: level, x: 0, z: 0, r: TUNE.body},
    }
    const [x, z, yaw] = morning ? MORNING[id] : [beats[m.at].x, beats[m.at].z, beats[m.at].yaw]
    const [px, pz] = floorSpot(x, z)
    figure.place(px, pz, yaw, floor)
    members.set(id, m)
    return m
  }

  const present = m => m.here && !m.out && !m.running
  function block(day, m) {
    const on = present(m) && m.down <= 0,
      i = day.standing?.indexOf(m.block) ?? -1
    m.block.x = m.figure.at.x
    m.block.z = m.figure.at.z
    if (on && i < 0) day.standing?.push(m.block)
    if (!on && i >= 0) day.standing.splice(i, 1)
  }

  const warmth = m => (m.warm > 0.64 ? 'warm' : m.warm < 0.36 ? 'cool' : 'plain')
  function line(m) {
    const table = REMARKS[m.id],
      pool = [...table[warmth(m)], ...(rng.next() < 0.3 ? table.pass : [])].filter(t => !said.has(t))
    if (!pool.length) return null
    const text = pool[Math.floor(rng.next() * pool.length)]
    said.add(text)
    return text
  }
  function speak(m, text, mood) {
    m.mood = mood
    m.moodFor = 4.5
    talk.say({id: m.id, name: m.name, color: m.color, figure: m.figure}, text, mood)
  }

  return {
    members,
    begin(day) {
      rng = makeRng((day.options.seed || 1) * 7 + 3)
      said = new Set()
      const morning = day.phaseId === 'clockin'
      IDS.forEach((id, i) => add(id, i, morning))
      this.roster(day)
    },
    /** Who is in, and what they think of you. */
    roster(day) {
      const crew = day.view().crew
      for (const m of members.values()) {
        const c = crew.find(c => c.id === m.id)
        m.here = m.id === 'brightly' || !!c?.here
        const w = day.week?.crew?.[m.id]
        if (typeof w === 'number') m.warm = w
      }
    },
    /** Morning is over: everyone goes to work. */
    disperse() {
      for (const m of members.values()) {
        m.wait = 0.2 + rng.next() * 2
        m.figure.turn(m.figure.at.yaw)
      }
    },
    fixed(day, dt, eye) {
      const morning = day.phaseId === 'clockin'
      quiet -= dt
      for (const m of members.values()) {
        const f = m.figure
        // out with a bag, or walking home from the bay: the guests part draws that one
        m.running = !!day.runners?.some(r => r.id === m.id && (r.state === 'out' || r.state === 'back'))
        m.cool -= dt
        m.moodFor -= dt
        const seen = present(m) && day.me.l === level && Math.hypot(f.at.x - day.me.x, f.at.z - day.me.z) < TUNE.far
        f.group.visible = seen
        if (!present(m)) {
          ground(m)
          block(day, m)
          continue
        }
        if (m.flight) {
          f.at.x = m.flight.x
          f.at.z = -m.flight.z
          block(day, m)
          continue
        }
        if (m.down > 0) {
          this.tumble(m, dt)
          block(day, m)
          continue
        }
        if (!morning && !f.walking) {
          m.wait -= dt
          const beat = m.beats[m.at]
          f.set({act: beat.act})
          if (m.wait <= 0) {
            m.at = (m.at + 1) % m.beats.length
            const next = m.beats[m.at]
            f.walk(route(f.at, [next.x, next.z]), PACE[m.id], next.yaw)
            m.wait = next.secs * (0.8 + rng.next() * 0.5)
            f.set({act: 'idle'})
          }
        }
        const dx = day.me.x - f.at.x,
          dz = day.me.z - f.at.z,
          d = Math.hypot(dx, dz),
          facing = Math.abs(wrapAngle(Math.atan2(-dx, -dz) - day.me.yaw))
        if (seen && d < TUNE.near && facing < TUNE.facing && !morning && day.me.l === level) {
          if (!m.greeted && m.warm >= 0.36) {
            m.greeted = true
            f.set({act: 'wave'})
            m.wait = Math.max(m.wait, 2)
          }
          if (quiet <= 0 && m.cool <= 0) {
            const text = line(m)
            if (text) {
              speak(m, text, warmth(m) === 'warm' ? 'glad' : warmth(m) === 'cool' ? 'flat' : 'happy')
              quiet = TUNE.quiet
              m.cool = TUNE.again
            }
          }
        }
        // had enough of you: their back, while you are near
        if (warmth(m) === 'cool' && m.moodFor <= 0 && !f.walking && d < TUNE.near && !morning) f.turn(Math.atan2(-dx, -dz))
        if (seen) {
          f.set({mood: m.moodFor > 0 ? m.mood : warmth(m) === 'cool' ? 'flat' : warmth(m) === 'warm' ? 'happy' : 'calm'})
          if (m.id === 'desk') f.set({who: m.who ?? (m.who = 0)})
          f.frame(dt, warmth(m) === 'cool' && m.moodFor <= 0 ? null : {x: day.me.x, z: day.me.z})
        }
        block(day, m)
      }
    },
    /** While the day is held: everybody breathes, blinks and looks at the lens. */
    pose(dt) {
      for (const m of members.values()) {
        if (!present(m)) continue
        m.figure.group.visible = true
        m.figure.set({mood: m.id === 'brightly' ? 'glad' : 'happy', act: m.id === 'brightly' ? 'wave' : 'idle'})
        m.figure.frame(dt)
      }
    },
    talk(id, seconds) {
      const m = members.get(id)
      if (m && present(m)) m.figure.say(seconds)
    },
    /** A cart or a runner met one of them. */
    bumped(day, id, force, speed = 5) {
      const m = members.get(id)
      if (!m || !present(m)) return false
      if (force === 'brush') {
        speak(m, pick(BUMPED[id]), 'cross')
        return true
      }
      m.down = m.downFor = force === 'crash' ? TUNE.down + 1.5 : TUNE.down
      const dx = m.figure.at.x - day.me.x,
        dz = m.figure.at.z - day.me.z
      m.fall = Math.atan2(dx, dz)
      m.figure.set({mood: 'shock', act: 'idle'})
      m.figure.walk([], 1)
      m.figure.frame(0.25) // the face first
      // the real thing, as for any guest; without the engine, or with less motion, they only keel over
      if (!still)
        m.flight =
          crash?.()?.tumble(
            m.figure.group,
            {x: Math.sin(m.fall) * speed, z: Math.cos(m.fall) * speed},
            {tall: m.figure.height, done: () => landed(m)},
          ) ?? null
      return true
    },
    /** Over they go, stars round the head, and up again furious. */
    tumble(m, dt) {
      const f = m.figure
      m.down -= dt
      const t = m.downFor - m.down,
        flat = t < 0.35 ? t / 0.35 : m.down < 0.6 ? Math.max(0, m.down / 0.6) : 1
      f.frame(dt)
      const a = still ? 1.2 : 1.45
      // lean back along the way they were pushed
      f.group.rotation.set(Math.cos(m.fall) * -a * flat, Math.PI - f.at.yaw, Math.sin(m.fall) * a * flat, 'XZY')
      f.group.position.y = floor + Math.sin(Math.min(1, t / 0.5) * Math.PI) * (still ? 0.1 : 0.5) + 0.15 * flat
      if (m.down <= 0) {
        f.group.rotation.set(0, Math.PI - f.at.yaw, 0)
        upAgain(m)
      }
    },
    /** Gutter goes to where the mess is, sweeps, and goes back to the round. */
    sweep(spot, l) {
      const m = members.get('gutter')
      if (!m || !present(m) || l !== level) return
      m.figure.walk(route(m.figure.at, [spot.x, spot.z]), 2.6)
      m.figure.set({act: 'sweep'})
      m.wait = 16
      m.beats[m.at] = {...m.beats[m.at], act: 'sweep'}
    },
    say(id, text, mood = 'happy') {
      const m = members.get(id)
      if (m && present(m) && m.figure.group.visible) speak(m, text, mood)
    },
    send(id, away) {
      const m = members.get(id)
      if (m) m.out = away
    },
    end(day) {
      for (const m of members.values()) {
        ground(m)
        const i = day?.standing?.indexOf(m.block) ?? -1
        if (i >= 0) day.standing.splice(i, 1)
        m.figure.dispose()
      }
      members.clear()
    },
  }
  function upAgain(m) {
    speak(m, pick(BUMPED[m.id]), 'cross')
    m.moodFor = 8
    m.wait = 1.5
    m.warm = Math.max(0, m.warm - 0.06)
  }
  /** On its feet again, where it came down. */
  function landed(m) {
    if (!m.flight) return
    const [x, z] = floorSpot(m.flight.x, -m.flight.z)
    m.flight = null
    m.down = 0
    m.figure.place(x, z, m.fall + Math.PI, floor)
    upAgain(m)
  }
  /** Taken out of the air: the ambulance has them, or the day is over. */
  function ground(m) {
    const {flight} = m
    if (!flight) return
    m.flight = null
    m.down = 0
    flight.end()
  }
  function pick(list) {
    return list[Math.floor(rng.next() * list.length)]
  }
}
