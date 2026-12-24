// A host in each land that had none, doing that land's own job. They step about, work, and wave back when touched.
// All original little aliens.
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import {PI, sin} from '../core/prop-kit.mjs'
import {runNearCamera} from '../motion/near-camera.mjs'
import {cue} from '../sound/index.mjs'
import {ease01} from '../core/math.mjs'
import {addTouchable} from '../core/touchables.mjs'
import {LANDS} from '../core/lands.mjs'
import {HOSTS, PIVOTS, figure, stall, JOB, STEPS} from './host-bodies.mjs'

export function runHosts() {
  const water = new T.InstancedMesh(new T.IcosahedronGeometry(0.022, 0), new T.MeshBasicMaterial({color: '#9fe4ff'}), 8)
  HOSTS.forEach(([land, level, x, z, way, kind, name, line], n) =>
    runNearCamera(
      'host ' + kind,
      level,
      () => {
        const L = LANDS[land],
          y = ctx.D.levels[level] + 0.05,
          face = (way * PI) / 2,
          G = new T.Group(),
          f = figure(kind, L),
          p = PIVOTS[kind],
          me = new T.Group()
        f.head.position.set(...p.head)
        f.left.position.set(...p.left)
        f.right.position.set(...p.right)
        me.add(f.body, f.head, f.left, f.right)
        G.add(me)
        const s0 = stall(kind, L)
        if (s0) G.add(s0)
        G.position.copy(V(x, y, z))
        G.rotation.y = face
        G.name = 'host ' + kind
        G.traverse(o => {
          o.userData.moving = true
        })
        ctx.group('moves' + level).add(G)
        let drops = null
        if (kind === 'gardener') {
          drops = water.clone()
          drops.userData.moving = true
          drops.frustumCulled = false
          me.add(drops)
        }
        let hello = -9,
          now = 0
        addTouchable({
          name,
          verb: 'Say hello',
          level,
          x,
          y,
          z,
          r: 0.9,
          h: 1.6,
          mesh: G,
          act: () => {
            hello = now
            return {title: name, text: line}
          },
        })
        // the bell beside them: ring it and they answer
        if (kind === 'porter')
          addTouchable({
            name: 'Platform bell',
            verb: 'Ring it',
            level,
            x: x - 0.0,
            y,
            z: z - 0.62,
            r: 0.35,
            h: 1.5,
            mesh: G,
            act: () => {
              hello = now
              cue('bell')
              return {title: 'Platform bell', text: 'Ting! The porter looks round and waves.'}
            },
          })
        const M = new T.Matrix4(),
          walk = STEPS[kind]
        return (t, view) => {
          now = t
          const s = t + n * 3.7,
            wave = t - hello < 2.6 && t >= hello
          // out, stop, back, stop
          const c = (s / 14) % 1,
            at = c < 0.2 ? ease01(c / 0.2) : c < 0.5 ? 1 : c < 0.7 ? 1 - ease01((c - 0.5) / 0.2) : 0,
            moving = walk && (c < 0.2 || (c > 0.5 && c < 0.7))
          me.position.x = walk * at
          me.position.y = moving ? 0.035 * Math.abs(sin(s * 7)) : 0
          me.rotation.y = moving ? (c < 0.5 ? PI / 2 : -PI / 2) : 0
          f.head.rotation.set(0, 0.3 * sin(s * 0.43) * sin(s * 0.17), 0)
          f.left.rotation.set(0, 0, -0.1)
          f.right.rotation.set(0, 0, 0.1)
          f.body.position.y = 0.008 * sin(s * 1.9)
          if (moving) {
            f.left.rotation.x = 0.4 * sin(s * 7)
            f.right.rotation.x = kind === 'usher' ? -0.70 : -0.4 * sin(s * 7)
          } else JOB[kind](f, s)
          if (wave) {
            const k = ease01((t - hello) * 4) * ease01((2.6 - (t - hello)) * 4)
            me.rotation.y = 0
            f.left.rotation.set(0, 0, -0.1 - (2.45 + 0.4 * sin(t * 11)) * k)
            f.head.rotation.set(-0.08 * k, 0, 0.1 * sin(t * 5.5) * k)
          }
          if (drops) {
            drops.visible = !moving && !wave && sin(s * 0.9) > 0.45
            if (drops.visible) {
              for (let i = 0; i < 8; i++) {
                const u = (t * 1.6 + i / 8) % 1
                drops.setMatrixAt(i, M.makeTranslation(0.36 + 0.03 * sin(i * 9), 0.55 - 0.48 * u * u, 0.52 + 0.16 * u))
              }
              drops.instanceMatrix.needsUpdate = true
            }
          }
        }
      },
      [x, z, 40],
    ),
  )
}
