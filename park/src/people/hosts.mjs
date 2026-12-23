// A host in each land that had none, doing that land's own job. They step about, work, and wave back when touched.
// All original little aliens.
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {runNearCamera} from '../motion/near-camera.mjs'
import {model} from '../motion/machine-kit.mjs'
import {cue} from '../sound/index.mjs'
import {ease01} from '../core/math.mjs'
import {addTouchable} from '../core/touchables.mjs'
import {LANDS} from '../core/lands.mjs'

const INK = '#171522'

// [land, level, x, north, way they look (0 south), kind, name, line]
const HOSTS = [
  ['pipe', '0', -19.4, 24, 1, 'fitter', 'Pipe fitter', 'One more turn and the goo behaves.'],
  ['tide', '0', -32.6, 44.4, 0, 'keeper', 'Lagoon keeper', 'I skim the lagoon so the lights can see themselves.'],
  ['orchard', '0', 30, 26, 3, 'steward', 'Tumble steward', 'Shoes off, hops on. I will watch the hoop.'],
  ['dig', '0', -18.3, 67, 1, 'usher', 'Grin usher', 'This way. I have the lamp, you have the nerve.'],
  ['collect', '1', -2, 61.8, 0, 'appraiser', 'Appraiser', 'Hmm. A fine one. Turn it to the light.'],
  ['paper', '2', -8.8, 9.2, 0, 'folder', 'Paper folder', 'Crease twice and it wants to fly.'],
  ['orchard', '2', 23.8, 32.8, 3, 'gardener', 'Gardener', 'Every seed here gets a name before lunch.'],
  // the one on the rail platform, seeing the trains off
  ['yard', '0', 66.6, 11, 1, 'porter', 'Platform porter', 'Mind the lit line. The next one is always worth the wait.'],
]
const SKIN = {
  fitter: '#c9f0d0',
  keeper: '#9fd8ff',
  steward: '#ffd9a8',
  usher: '#d8c4ff',
  appraiser: '#f4b8cf',
  folder: '#ffe59a',
  gardener: '#b8e89a',
  porter: '#a8e4d8',
}

function figure(kind, L) {
  const skin = SKIN[kind],
    coat = L.wall[2],
    dark = mix(coat, INK, 0.35),
    trim = L.metal[0],
    apron = mix(L.wall[0], '#ffffff', 0.55)
  const body = model(b => {
    for (const x of [-0.14, 0.14]) {
      b.ball(0.11, x, 0.07, 0.03, {c: dark, s: [1, 0.65, 1.35], detail: 1})
      b.cyl(0.05, 0.24, x, 0.22, 0, {c: dark, n: 6})
    }
    b.lathe([[0.3, 0.3], [0.33, 0.46], [0.27, 0.72], [0.17, 0.96], [0.1, 1]], 0, 0, 0, {c: [dark, coat], n: 12})
    b.ring(0.318, 0.019, 0, 0.5, 0, {c: trim, rx: PI / 2, m: 4, n: 24})
    b.chamfer(0.3, 0.34, 0.05, 0, 0.56, -0.28, {c: apron, r: 0.02})
    // from behind: apron strings crossed over the back and tied in a bow, and a bag for the job on a belt
    for (const q of [-1, 1]) {
      b.bar([[q * 0.12, 0.965, 0.08], [q * 0.1, 0.9, 0.18], [0, 0.74, 0.275], [-q * 0.16, 0.56, 0.275]], 0.014, {c: apron, n: 4})
      b.bar([[0, 0.5, 0.335], [q * 0.1, 0.565, 0.325], [q * 0.14, 0.485, 0.31], [0, 0.5, 0.335]], 0.016, {c: apron, n: 4})
      b.bar([[0, 0.5, 0.335], [q * 0.075, 0.35, 0.34]], 0.013, {c: apron, n: 4})
    }
    b.ball(0.026, 0, 0.5, 0.345, {c: trim, detail: 0})
    b.chamfer(0.1, 0.17, 0.2, -0.33, 0.44, 0.09, {c: ['#7a4526', '#a8663a'], r: 0.03, ry: 0.2})
    b.box(0.11, 0.07, 0.21, -0.335, 0.505, 0.09, {c: '#8d5a2b', ry: 0.2, bevel: 0.01})
    b.ball(0.018, -0.395, 0.47, 0.08, {c: trim, detail: 0})
  })
  const head = model(b => {
    b.ball(0.27, 0, 0.17, 0, {c: [mix(skin, INK, 0.18), skin], detail: 2, s: [1.12, 0.95, 1]})
    for (const x of [-0.11, 0.11]) {
      b.ball(0.085, x, 0.22, -0.22, {c: '#ffffff', glow: true, detail: 1, s: [1, 1.1, 0.5]})
      b.ball(0.042, x, 0.215, -0.265, {c: INK, glow: true, detail: 1, s: [1, 1.1, 0.4]})
      b.ball(0.014, x + 0.015, 0.235, -0.285, {c: '#ffffff', glow: true, detail: 0})
    }
    b.bar([[-0.07, 0.08, -0.25], [0, 0.055, -0.265], [0.07, 0.08, -0.25]], 0.012, {c: INK, n: 4})
    for (const s of [-1, 1]) {
      b.bar([[s * 0.1, 0.4, 0], [s * 0.19, 0.56, 0], [s * 0.25, 0.6, -0.04]], 0.018, {c: skin, n: 5})
      b.ball(0.045, s * 0.25, 0.6, -0.04, {c: '#ffd54a', glow: true, detail: 1})
    }
    // a cap for the job
    if (kind === 'fitter') {
      b.lathe([[0.27, 0.34], [0.22, 0.44], [0, 0.48]], 0, 0, 0, {c: trim, n: 12})
    }
    if (kind === 'gardener' || kind === 'keeper') {
      b.lathe([[0.46, 0.32], [0.24, 0.38], [0.16, 0.5], [0, 0.52]], 0, 0, 0, {c: apron, n: 14})
    }
    if (kind === 'porter') {
      b.cyl(0.2, 0.13, 0, 0.44, 0, {c: coat, n: 12})
      b.cyl(0.24, 0.025, 0, 0.38, -0.03, {c: trim, n: 14})
    }
    if (kind === 'usher') {
      b.cyl(0.15, 0.14, 0, 0.45, 0, {c: coat, n: 12})
      b.ring(0.155, 0.015, 0, 0.4, 0, {c: trim, rx: PI / 2, m: 4, n: 14})
    }
    if (kind === 'appraiser') {
      b.ring(0.095, 0.016, 0.11, 0.22, -0.27, {c: trim, m: 5, n: 14})
      b.bar([[0.2, 0.2, -0.26], [0.27, 0.0, -0.2]], 0.008, {c: trim, n: 4})
    }
  })
  // an arm hangs from its shoulder, hand at the end; what it holds is drawn at the hand
  const arm = (side, held) =>
    model(b => {
      b.ball(0.075, 0, 0, 0, {c: coat, detail: 1})
      b.bar([[0, 0, 0], [side * 0.08, -0.17, -0.02], [side * 0.09, -0.34, -0.08]], 0.045, {c: coat, n: 6})
      b.ball(0.065, side * 0.09, -0.36, -0.09, {c: skin, detail: 1})
      held?.(b, side * 0.09, -0.36, -0.09)
    })
  const held = {
    fitter: (b, x, y, z) => {
      b.bar([[x, y + 0.05, z], [x, y - 0.36, z - 0.04]], 0.028, {c: '#aab4c2', n: 6})
      b.ring(0.085, 0.03, x, y - 0.43, z - 0.04, {c: '#aab4c2', arc: tau * 0.72, m: 5, n: 12})
    },
    keeper: (b, x, y, z) => {
      b.bar([[x, y + 0.5, z], [x, y - 0.34, z - 0.5]], 0.018, {c: '#8d5a2b', n: 6})
      b.ring(0.17, 0.016, x, y - 0.36, z - 0.66, {c: trim, rx: PI / 2, m: 4, n: 14})
      b.lathe([[0.16, 0], [0.1, -0.1], [0, -0.13]], x, y - 0.36, z - 0.66, {c: '#9eeee4', n: 10})
    },
    steward: (b, x, y, z) => {
      b.ring(0.3, 0.028, x, y - 0.24, z - 0.06, {c: '#ff7fb4', m: 5, n: 20})
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6
        b.ball(0.04, x + 0.3 * cos(a), y - 0.24 + 0.3 * sin(a), z - 0.06, {c: '#ffd54a', detail: 0})
      }
    },
    usher: (b, x, y, z) => {
      b.bar([[x, y, z], [x, y - 0.1, z]], 0.01, {c: trim, n: 4})
      b.cyl(0.08, 0.035, x, y - 0.11, z, {c: trim, n: 8})
      b.cyl(0.065, 0.15, x, y - 0.2, z, {c: '#ffdf8a', glow: true, n: 8})
      b.cyl(0.085, 0.035, x, y - 0.29, z, {c: trim, n: 8})
    },
    appraiser: (b, x, y, z) => {
      b.ball(0.1, x, y + 0.1, z, {c: ['#7a5cd6', '#c9b2ff'], detail: 0})
      b.ball(0.03, x + 0.05, y + 0.16, z - 0.06, {c: '#ffffff', glow: true, detail: 0})
    },
    folder: (b, x, y, z) => {
      b.tri([x - 0.1, y, z - 0.05], [x + 0.1, y + 0.02, z - 0.1], [x, y + 0.16, z - 0.08], {c: '#fff4da'})
      b.tri([x + 0.1, y + 0.02, z - 0.1], [x - 0.1, y, z - 0.05], [x, y + 0.16, z - 0.08], {c: '#e9dcc0'})
    },
    porter: (b, x, y, z) => {
      b.bar([[x, y + 0.06, z], [x, y - 0.34, z - 0.02]], 0.016, {c: '#8d5a2b', n: 5})
      b.ring(0.11, 0.02, x, y - 0.44, z - 0.02, {c: trim, m: 5, n: 14})
      b.cyl(0.095, 0.02, x, y - 0.44, z - 0.02, {c: '#6dff8c', glow: true, rx: PI / 2, n: 14})
    },
    gardener: (b, x, y, z) => {
      b.cyl(0.11, 0.18, x, y - 0.12, z, {c: ['#2f8f74', '#58b886'], n: 10})
      b.ring(0.08, 0.016, x, y, z, {c: trim, arc: PI, m: 4, n: 10})
      b.bar([[x, y - 0.14, z - 0.08], [x, y - 0.05, z - 0.27]], 0.022, {c: '#58b886', n: 5})
      b.ball(0.035, x, y - 0.04, z - 0.29, {c: trim, detail: 0})
    },
  }[kind]
  return {body, head, left: arm(-1), right: arm(1, held)}
}

// What stands beside them.
function stall(kind, L) {
  if (kind === 'folder')
    return model(b => {
      const w = L.wall[1]
      b.chamfer(0.9, 0.05, 0.5, 0, 0.72, -0.52, {c: '#c98f55', r: 0.015})
      for (const x of [-0.38, 0.38]) for (const z of [-0.72, -0.34]) b.box(0.05, 0.7, 0.05, x, 0.35, z, {c: w})
      for (const [x, c] of [[-0.28, '#ff8f6b'], [0.02, '#fff4da'], [0.28, '#6fd6c4']]) {
        b.tri([x - 0.09, 0.76, -0.46], [x + 0.09, 0.76, -0.5], [x, 0.9, -0.54], {c})
        b.tri([x + 0.09, 0.76, -0.5], [x - 0.09, 0.76, -0.46], [x, 0.9, -0.54], {c})
      }
    })
  if (kind === 'gardener')
    return model(b => {
      for (const [x, s, c] of [[-0.55, 1, '#ffd0ec'], [0.6, 0.75, '#c9b2ff']]) {
        b.lathe([[0.1, 0], [0.16, 0.22], [0.18, 0.24]], x, 0, -0.15, {c: L.metal[0], n: 10})
        b.ball(0.17 * s, x, 0.34, -0.15, {c: ['#1c6660', '#58b886'], detail: 1})
        b.ball(0.06 * s, x, 0.34 + 0.17 * s, -0.17, {c, detail: 0})
      }
    })
  if (kind === 'fitter')
    return model(b => {
      b.cyl(0.09, 0.62, 0.6, 0.31, -0.1, {c: L.metal[1], n: 10})
      b.ring(0.17, 0.03, 0.6, 0.68, -0.1, {c: '#ff6a5c', rx: PI / 2, m: 5, n: 14})
      b.box(0.3, 0.03, 0.03, 0.6, 0.68, -0.1, {c: '#ff6a5c'})
      b.box(0.03, 0.03, 0.3, 0.6, 0.68, -0.1, {c: '#ff6a5c'})
    })
  if (kind === 'porter')
    return model(b => {
      b.cyl(0.035, 1.25, 0.62, 0.62, 0, {c: '#1a9196', n: 8})
      b.bar([[0.62, 1.22, 0], [0.62, 1.28, -0.2]], 0.018, {c: '#f0bd55', n: 5})
      b.lathe([[0.1, 0], [0.08, 0.05], [0.05, 0.13], [0.001, 0.15]], 0.62, 1.1, -0.2, {c: '#f0bd55', n: 12})
      b.ball(0.025, 0.62, 1.09, -0.2, {c: '#8c3f30', detail: 0})
    })
  return null
}

// How each one works: s is seconds; arms turn about the shoulder (x forward and up, z out to the side).
const JOB = {
  fitter: (f, s) => {
    f.right.rotation.x = 0.9 + 0.35 * sin(s * 3) * Math.max(0, sin(s * 0.5))
    f.left.rotation.x = 0.5
  },
  keeper: (f, s) => {
    f.right.rotation.x = 0.45 + 0.22 * sin(s * 1.1)
    f.right.rotation.y = 0.45 * sin(s * 0.55)
    f.left.rotation.x = 0.3 + 0.15 * sin(s * 1.1)
  },
  steward: (f, s) => {
    f.right.rotation.x = 0.5
    f.right.rotation.z = 0.25 + 0.1 * sin(s * 1.3)
    f.right.scale.setScalar(1)
    f.left.rotation.z = -0.5 - 0.25 * Math.max(0, sin(s * 1.7))
  },
  usher: (f, s) => {
    f.right.rotation.x = 1.25 + 0.18 * sin(s * 1.4)
    f.left.rotation.x = 0.35
    f.left.rotation.z = -0.7 * ease01(sin(s * 0.6) * 2)
  },
  appraiser: (f, s) => {
    const k = ease01(sin(s * 0.8) * 1.6 + 0.5)
    f.right.rotation.x = 0.6 + 1.15 * k
    f.right.rotation.z = -0.35 * k
    f.head.rotation.x = 0.12 * k
  },
  folder: (f, s) => {
    f.right.rotation.x = 1 + 0.3 * sin(s * 4)
    f.left.rotation.x = 1 + 0.3 * sin(s * 4 + 2)
    f.right.rotation.z = -0.3
    f.left.rotation.z = 0.3
    f.head.rotation.x = 0.18
  },
  // every forty seconds a train leaves: the flag goes up and they see it off
  porter: (f, s) => {
    const go = s % 40,
      k = ease01(go * 2) * ease01((6 - go) * 2)
    f.right.rotation.x = 0.25 + 0.2 * k
    f.right.rotation.z = 0.1 + (2.3 + 0.35 * sin(s * 7)) * k
    f.left.rotation.x = 0.3 * (1 - k)
    f.head.rotation.y = -0.7 * k
  },
  gardener: (f, s) => {
    const k = ease01(sin(s * 0.9) * 2)
    f.right.rotation.x = 0.75 + 0.35 * k
    f.right.rotation.z = 0.15
    f.left.rotation.x = 0.2
  },
}
// they walk a few steps to the side and back; the ones at a table stay
const STEPS = {fitter: 0, keeper: 0.7, steward: 0.5, usher: 0.6, appraiser: 0.35, folder: 0, gardener: 0.8, porter: 0}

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
          me = new T.Group()
        f.head.position.y = 0.98
        f.left.position.set(-0.21, 0.86, 0)
        f.right.position.set(0.21, 0.86, 0)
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
            f.right.rotation.x = kind === 'usher' ? 1.2 : -0.4 * sin(s * 7)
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
                drops.setMatrixAt(i, M.makeTranslation(0.33 + 0.03 * sin(i * 9), 0.66 - 0.55 * u * u, 0.5 + 0.16 * u))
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
