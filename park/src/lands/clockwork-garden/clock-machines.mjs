// The moving parts of the Clock Garden.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {sway} from '../../motion/spring-boats.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {plain, soft, mark, add, hung} from '../../motion/machine-kit.mjs'
import {chime, CHIME} from '../../motion/chime-post.mjs'
import {cueAt} from '../../sound/index.mjs'
import {marbleRuns} from './clock-garden-kit.mjs'

// Clock Garden: the wall pendulum, the crescent moon pendulum, and marbles on the whole run.
export function runClock() {
  const F = 6.08
  runNearCamera('clock pendulums', '1', () => {
    const wall = hung({
      name: 'wall pendulum',
      src: 'artClock',
      box: [-35.4, 45.7, 0.11, 0.36],
      y: [F + 1.22, F + 1.9],
      pivot: [-35.356, F + 1.94, 45.88],
    })
    const moon = hung({
      name: 'moon pendulum',
      src: 'artClock',
      box: [-31.9, 51.08, 0.64, 0.42],
      y: [F + 2.62, F + 3.8],
      pivot: [-31.53, F + 3.98, 51.48],
    })
    if (!wall || !moon) return null
    const a = wall.position.clone(),
      b = moon.position.clone()
    // Both groups already sit on their pivots, so turning them is enough.
    return t => {
      wall.rotation.x = 0.5 * sway(t, 2.2)
      moon.rotation.z = 0.34 * sway(t, 3.6)
    }
  })
  runNearCamera('clock marbles', '1', () => {
    if (marbleRuns.length < 6) return null
    // Three marbles wait at the foot of the chime post. The strike (chime-post.mjs) sends them off one after another. At each
    // wind-up toy the marble stops, gets a push and hops on, and the note is a step higher. They rest in the bowl at the end.
    const legs = [
      marbleRuns[0],
      marbleRuns[1],
      marbleRuns[2],
      marbleRuns[3],
      marbleRuns[5].concat([
        [-26.58, 3.1, 50.85],
        [-26.55, 2.5, 50.62],
        [-26.55, 1.9, 50.4],
        [-26.62, 1.4, 50.28],
        [-26.85, 1.05, 50.3],
        [-27.1, 0.86, 50.45],
      ]),
    ]
    const path = new T.CatmullRomCurve3(
        legs.flat().map(([x, h, z]) => V(x, F + h + 0.15, z)),
        false,
        'centripetal',
      ),
      len = path.getLength(),
      SPEED = 1.7,
      WAIT = 0.75
    const all = legs.flat().length - 1,
      at = []
    let k = 0
    for (const l of legs.slice(0, -1)) {
      k += l.length
      at.push(k - 0.5)
    }
    // length along the run where each toy stands: the joint between two legs
    const N = 400,
      marks = at.map(k => {
        let best = 0,
          q = 1e9
        const p = path.getPoint(k / all)
        for (let i = 0; i <= N; i++) {
          const d = path.getPointAt(i / N).distanceTo(p)
          if (d < q) {
            q = d
            best = (i / N) * len
          }
        }
        return best
      })
    const geo = new T.IcosahedronGeometry(0.13, 1),
      tint = ['#ffc23a', '#4fe3e6', '#ff5f9a'],
      P = new T.Vector3()
    const balls = tint.map((c, i) => add('1', mark(new T.Mesh(geo, soft(c, {emissive: c, emissiveIntensity: 0.35})), 'marble ' + i)))
    const halo = marks.map(d => {
      const o = add(
        '1',
        mark(
          new T.Mesh(
            new T.TorusGeometry(1, 0.05, 5, 24),
            plain('#ffe39a', {transparent: true, depthWrite: false, blending: T.AdditiveBlending}),
          ),
          'toy halo',
        ),
      )
      path.getPointAt(d / len, o.position)
      o.visible = false
      return o
    })
    const foot = i => P.set(CHIME[0] + 0.3 * Math.cos(2.2 + i * 0.8), F + 0.14, -CHIME[1] - 0.3 * Math.sin(2.2 + i * 0.8)),
      total = len / SPEED + WAIT * marks.length
    let told = new Set()
    return t => {
      const s = t - chime.at
      if (s < 0.1) told.clear()
      const lit = marks.map(() => -1)
      balls.forEach((o, i) => {
        const u = s - 0.5 - i * 1.5
        o.scale.setScalar(1)
        if (u < 0 || u > total + 4 || chime.at < 0) {
          o.position.copy(foot(i))
          o.scale.setScalar(u < 0 && chime.at >= 0 ? 1 : Math.min(1, chime.at < 0 ? 1 : (u - total - 4) * 2 + 0.01))
          return
        }
        let d = u * SPEED,
          hop = 0
        for (let j = 0; j < marks.length; j++) {
          const m = marks[j],
            over = (d - m) / SPEED
          if (over < 0) break
          if (over < WAIT) {
            d = m
            hop = 0.16 * Math.sin(Math.min(1, over / WAIT) * Math.PI)
            lit[j] = over / WAIT
            if (!told.has(i + '|' + j)) {
              told.add(i + '|' + j)
              cueAt('step' + (j + 1), marks[j] < 0 ? 0 : halo[j].position.x, halo[j].position.y, -halo[j].position.z, 16, 0.5)
            }
            break
          }
          d -= WAIT * SPEED
        }
        d = Math.min(d, len)
        path.getPointAt(d / len, o.position)
        o.position.y += hop
        if (d >= len) {
          o.position.x += (i - 1) * 0.2
          o.scale.setScalar(Math.min(1, Math.max(0.01, (total + 4 - u) * 2)))
        }
        o.rotation.set(0, 0, -d / 0.13)
      })
      halo.forEach((o, j) => {
        const u = lit[j]
        o.visible = u >= 0
        if (u >= 0) {
          o.scale.setScalar(0.16 + 0.4 * u)
          o.material.opacity = 1 - u
        }
      })
    }
  })
}

// Rare: every other minute the flower clock strikes three, with a ring of light for each stroke.
export function runClockStrike() {
  runNearCamera('clock strike', '1', () => {
    const centre = V(-32.99, ctx.D.levels['1'] + 2.42, 51.25),
      geo = new T.TorusGeometry(1, 0.035, 5, 40)
    const rings = [0, 1, 2].map(() => {
      const o = add(
        '1',
        mark(new T.Mesh(geo, plain('#ffe39a', {transparent: true, depthWrite: false, blending: T.AdditiveBlending})), 'clock strike'),
      )
      o.position.copy(centre)
      o.visible = false
      return o
    })
    return t =>
      rings.forEach((o, i) => {
        const u = ((t - 20 - i * 1.1) % 120) / 1.8,
          on = t >= 20 && u >= 0 && u < 1
        o.visible = on
        if (on) {
          o.scale.setScalar(0.35 + 1.5 * u)
          o.material.opacity = 1 - u
        }
      })
  })
}
