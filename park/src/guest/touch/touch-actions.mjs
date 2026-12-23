// What happens when you touch a thing: one function for each kind in touch-kinds.mjs.
import * as T from 'three'
import {cue} from '../../sound/index.mjs'
import {LINES} from './greetings.mjs'
import {PRIZES} from './capsule-prizes.mjs'
import {part, at, drop, creature, P, INK, WATER} from './touch-models.mjs'
import {LANDS} from '../../core/lands.mjs'

const sin = Math.sin,
  PI = Math.PI,
  ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k)),
  swell = (k, a = 0.12, b = 0.82) => Math.min(ease(k / a), ease((1 - k) / (1 - b)))

/** run: borrow-and-move.mjs; card: the words on screen; sit, zoomIn: seat-camera.mjs; sing: the geode's singing stones; park(): the running park. */
export function createActions({run, card, sit, zoomIn, sing, work, park}) {
  let prize = (Math.random() * 24) | 0
  return {
    own(t) {
      const said = t.act()
      if (said) card(said.title, said.text, 4)
    },
    bin(t) {
      cue('tap_thud')
      card(t.name, 'In it goes. Thank you.', 3)
      run(
        t,
        1.6,
        (stage, body) => {
          const y = t.local.max.y * 0.74,
            ray = new T.Raycaster(),
            from = new T.Vector3(0, y, t.local.max.z + 1).applyMatrix4(t.matrix),
            dir = new T.Vector3(0, 0, -1).transformDirection(t.matrix)
          stage.updateMatrixWorld(true)
          ray.set(from, dir)
          const hit = ray.intersectObjects(body.children, false)[0]
          const z = (hit ? t.local.max.z + 1 - hit.distance / stage.scale.z : t.local.max.z) + 0.012
          const flap = new T.Group()
          at(flap, 0, y + 0.07, z)
          flap.add(
            part('flap', b => {
              b.chamfer(0.26, 0.13, 0.016, 0, -0.065, 0, {c: '#4a4368', r: 0.006})
              b.box(0.2, 0.012, 0.01, 0, -0.11, -0.012, {c: P[1]})
            }),
          )
          const wrap = part('wrapper', b => {
            drop(b, 0.055, P[4], {s: [1, 0.6, 0.8]})
            for (const s of [-1, 1]) b.box(0.035, 0.045, 0.01, s * 0.066, 0, 0, {c: P[1], rz: s * 0.5})
          })
          stage.add(flap, wrap)
          return (k, s) => {
            const f = ease(s / 0.55)
            at(wrap, 0, y + 0.36 - f * f * 0.38, z + 0.14 - f * 0.17)
            wrap.rotation.set(s * 5, s * 3, 0)
            wrap.visible = s < 0.55
            flap.rotation.x =
              s < 0.3
                ? 0
                : 0.95 * sin(Math.min(1, (s - 0.3) / 0.5) * PI) + (s > 0.8 ? 0.18 * sin((s - 0.8) * 16) * Math.max(0, 1.5 - s) : 0)
            body.rotation.z = s > 0.5 && s < 1.1 ? 0.025 * sin((s - 0.5) * 22) * (1.1 - s) : 0
          }
        },
        true,
      )
    },
    water(t) {
      cue('tap_pour')
      card(t.name, 'Cold, clear and free.', 3)
      run(t, 3, stage => {
        const x = 0.37,
          curve = new T.QuadraticBezierCurve3(new T.Vector3(x, 1.07, -0.05), new T.Vector3(x, 1.28, 0.04), new T.Vector3(x, 0.95, 0.12))
        const jet = new T.Mesh(
          new T.TubeGeometry(curve, 14, 0.012, 5),
          new T.MeshBasicMaterial({color: '#c9f6ff', transparent: true, opacity: 0.75}),
        )
        stage.add(jet)
        const drops = Array.from({length: 9}, () => part('drop', b => drop(b, 0.018, WATER, {glow: true})))
        stage.add(...drops)
        return (k, s) => {
          const w = swell(k, 0.08, 0.9)
          jet.geometry.setDrawRange(0, Math.floor(Math.min(1, s / 0.2) * 14) * 30)
          jet.visible = k < 0.92
          drops.forEach((d, i) => {
            const u = (s * 2.2 + i / 9) % 1
            curve.getPoint(u, d.position)
            d.position.x += sin(i * 7) * 0.008
            d.scale.setScalar(Math.max(0.001, w * (0.6 + 0.5 * u)))
          })
        }
      })
    },
    wash(t) {
      cue('tap_foam')
      card(t.name, 'Lather, rinse, shake. Fresh hands.', 3.5)
      run(t, 3.2, stage => {
        const drops = Array.from({length: 8}, () => part('drop', b => drop(b, 0.018, WATER, {glow: true})))
        const foam = Array.from({length: 12}, () => part('foam', b => drop(b, 0.035, '#ffffff', {detail: 1})))
        stage.add(...drops, ...foam)
        return (k, s) => {
          const w = swell(k, 0.08, 0.85)
          drops.forEach((d, i) => {
            const u = (s * 2.6 + i / 8) % 1
            at(d, 0.4 + sin(i * 9) * 0.006, 1.04 - u * u * 0.27, 0)
            d.scale.set(w * 0.7 + 0.001, w * 1.5 + 0.001, w * 0.7 + 0.001)
          })
          foam.forEach((f, i) => {
            const a = i * 2.4,
              r = 0.05 + (i % 3) * 0.035,
              g = swell((k - i * 0.025) / (1 - i * 0.025), 0.3, 0.7)
            at(f, 0.4 + r * Math.cos(a), 0.8 + (i % 4) * 0.018 + k * 0.05 * (i % 2), 0.03 + r * sin(a) * 0.6)
            f.scale.setScalar(Math.max(0.001, g * (0.5 + (i % 3) * 0.3)))
          })
        }
      })
    },
    tray(t) {
      cue('tap_slide')
      card(t.name, 'Racked. The crew will take it from here.', 3)
      run(t, 2.2, stage => {
        const tray = part('tray', b => {
          b.chamfer(0.6, 0.026, 0.44, 0, 0, 0, {c: P[0], r: 0.008})
          for (const s of [-1, 1]) b.chamfer(0.6, 0.03, 0.024, 0, 0.02, s * 0.21, {c: P[7], r: 0.007})
          b.cyl(0.045, 0.09, -0.14, 0.06, 0, {c: P[7], n: 7})
          b.chamfer(0.18, 0.04, 0.14, 0.12, 0.035, 0.02, {c: '#c9a06a', r: 0.012})
        })
        stage.add(tray)
        return (k, s) => {
          const f = ease(s / 1.1)
          at(tray, t.local.min.x + 0.46, 1.16, (t.local.max.z + 0.45) * (1 - f))
          tray.scale.setScalar(Math.max(0.001, Math.min(1, s * 6, (1 - k) * 5)))
        }
      })
    },
    clock(t) {
      const time = work?.on && work.shift ? work.shift.clock() : '10:08',
        hour = parseInt(time) % 12 || 12
      cue('tap_chime')
      for (let i = 0; i < hour; i++) setTimeout(() => cue('tap_stroke'), 1500 + i * 560)
      card(t.name, `Park time is ${time}.`, 4)
      run(t, 1.8, stage => {
        // rings of sound leave the dial
        const rings = Array.from({length: 3}, () =>
          part('peal', b => b.ring(0.42, 0.012, 0, 0, 0, {c: '#ffe29a', glow: true, m: 3, n: 24})),
        )
        stage.add(...rings)
        return k =>
          rings.forEach((r, i) => {
            const u = k * 1.6 - i * 0.25
            r.visible = u > 0 && u < 1
            at(r, 0, 2.52, 0.16)
            r.scale.setScalar(1 + Math.max(0, u) * 0.55)
          })
      })
    },
    map(t) {
      cue('tap_paper')
      if (park()?.map) park().map()
      else
        card(
          t.name,
          `You are on ${{B: 'the Underway', 0: 'Station level', 1: 'Loop level', 2: 'Attic level', G: 'the Grin'}[t.level] || 'the park floor'}.`,
          4,
        )
    },
    song(t) {
      cue('tap_song')
      card(t.name, 'Listen: the whole vault answers.', 4)
      const p = t.mid
      sing(p.x, p.y, -p.z)
      run(
        t,
        2.4,
        (stage, body) => k => {
          body.scale.setScalar(1 + 0.012 * sin(k * 60) * (1 - k))
          body.rotation.y = 0.02 * sin(k * 44) * (1 - k)
        },
        true,
      )
    },
    bell(t) {
      cue('bell')
      card(t.name, 'Ting! Someone will look up and smile.', 3)
      run(
        t,
        1.8,
        (stage, body) => k => {
          body.rotation.z = 0.06 * sin(k * 34) * (1 - k) * (1 - k)
        },
        true,
      )
    },
    planter(t) {
      cue('tap_rustle')
      card(t.name, 'Something in the leaves says hello.', 3.5)
      run(
        t,
        2.8,
        (stage, body) => {
          // it peeks from whatever is just above the soil, near the front edge
          const ray = new T.Raycaster(),
            down = new T.Vector3(0, -1, 0).transformDirection(t.matrix),
            front = Math.min(0.22, t.local.max.z * 0.6),
            pal = creature()
          stage.add(pal)
          stage.updateMatrixWorld(true)
          ray.set(new T.Vector3(0, 0.8, front).applyMatrix4(t.matrix), down)
          const hit = ray.intersectObjects(body.children, false)[0]
          const soil = hit ? 0.8 - hit.distance / stage.scale.y : 0.55
          return (k, s) => {
            const shake = Math.max(0, 1 - s / 1.1)
            body.rotation.z = 0.035 * sin(s * 31) * shake
            body.rotation.x = 0.02 * sin(s * 23) * shake
            const up = Math.min(ease((s - 0.6) / 0.4), ease((2.6 - s) / 0.35))
            pal.visible = up > 0
            at(pal, 0, soil - 0.13 + up * 0.25, front)
            pal.rotation.y = 0.4 * sin(s * 4)
          }
        },
        true,
      )
    },
    stamp(t) {
      const land = t.prop.split('_')[1]
      cue('tap_thud')
      card(t.name, `Stamped: ${LANDS[land].name}.`, 3.5)
      park()?.passport?.add?.('stamp', land)
      if (t.arm)
        run(
          t.arm,
          1.3,
          (stage, body) => {
            const rings = Array.from({length: 2}, () =>
              part('inkring', b => b.ring(0.09, 0.008, 0, 0, 0, {c: '#b9a4ff', glow: true, rx: PI / 2, m: 3, n: 20})),
            )
            stage.add(...rings)
            const hy = 0.91,
              hz = -0.11 // the arm's hinge, in the thing's own space
            return (k, s) => {
              const a =
                0.42 *
                (s < 0.22
                  ? ease(s / 0.22)
                  : s < 0.4
                    ? 1
                    : 1 - ease((s - 0.4) / 0.35) + (s < 1 ? 0.07 * sin((s - 0.4) * 22) * Math.max(0, 1 - s) : 0))
              body.rotation.x = a
              body.position.set(0, hy - (hy * Math.cos(a) - hz * sin(a)), hz - (hy * sin(a) + hz * Math.cos(a)))
              rings.forEach((r, i) => {
                const u = (s - 0.22 - i * 0.14) / 0.7
                r.visible = u > 0 && u < 1
                at(r, 0, 0.9 + Math.max(0, u) * 0.05, 0.05)
                r.scale.setScalar(0.6 + Math.max(0, u) * 1.9)
              })
            }
          },
          true,
        )
    },
    fig(t) {
      park()?.passport?.add?.('friend', t.slug)
      cue('tap_hop')
      card(t.name, LINES[t.slug] || 'Hello!', 4.5)
      run(
        t,
        1.1,
        (stage, body) => {
          const high = Math.min(0.16, (t.local.max.y - t.local.min.y) * 0.12)
          return k => {
            const u = (k * 2) % 1
            body.position.y = high * sin(u * PI) * (k < 0.5 ? 1 : 0.55)
            const sq = k < 1 && (u < 0.12 || u > 0.88) ? 0.035 : 0
            body.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5)
          }
        },
        true,
      )
    },
    label(t) {
      cue('tap_paper')
      card(t.name, `${t.title}. ${t.words && t.words !== t.name ? t.words : 'On show in the park.'}`, 5)
    },
    seat(t) {
      sit(t)
    },
    capsule(t) {
      const [name, model] = PRIZES[(prize = (prize + 7) % PRIZES.length)]
      cue('tap_capsule')
      card(`You got: ${name}`, `Prize ${prize + 1} of ${PRIZES.length}.`, 5.5)
      park()?.passport?.add?.('prize', prize + 1)
      run(t, 5, stage => {
        const z = t.local.max.z,
          shell = (top, c) => b => {
            b.lathe(
              top
                ? [[0.09, 0], [0.08, 0.05], [0.05, 0.078], [0.001, 0.09]]
                : [[0.001, -0.09], [0.05, -0.078], [0.08, -0.05], [0.09, 0]],
              0,
              0,
              0,
              {c, n: 10},
            )
            b.ring(0.09, 0.007, 0, 0, 0, {c: P[7], rx: PI / 2, m: 3, n: 10})
          }
        const ball = new T.Group(),
          lower = part('capsule_low', shell(false, P[6])),
          upper = part('capsule_top', shell(true, P[4])),
          inside = part('prize_' + name, model)
        ball.add(lower, upper)
        stage.add(ball, inside)
        return (k, s) => {
          const f = ease(s / 1.2),
            bounce = Math.abs(sin(Math.min(1, s / 1.2) * PI * 2)) * 0.06 * (1 - f)
          at(ball, 0.02, Math.max(0.09, 0.34 - f * f * 1.2) + bounce, z + f * 0.42)
          lower.rotation.x = upper.rotation.x = s < 1.2 ? f * PI * 4 : 0
          const open = ease((s - 1.5) / 0.5)
          upper.position.set(open * 0.15, open * 0.13, 0)
          upper.rotation.z = -open * 1.9
          const up = ease((s - 1.8) / 0.7),
            fade = ease((s - 4.5) / 0.5)
          inside.visible = s > 1.7
          at(inside, 0.02, 0.05 + up * 1.05, z + 0.42)
          inside.rotation.y = Math.max(0, s - 2) * 1.6
          inside.scale.setScalar(Math.max(0.001, 1.6 * (1 - fade)))
          ball.scale.setScalar(Math.max(0.001, 1 - fade))
        }
      })
    },
    scope(t) {
      zoomIn(t)
    },
    radio(t) {
      cue('tap_click')
      card(t.name, 'Channel clear. All stations quiet.', 3)
    },
    kit(t) {
      cue('mop')
      card(t.name, 'Cloths folded, spray full, sign ready.', 3)
    },
    aid(t) {
      cue('tap_click')
      card(
        t.name,
        t.crew
          ? 'Sealed and checked. Call a marshal in an emergency.'
          : /^aed/.test(t.prop)
            ? 'A heart starter and two soft pads, charged and ready. In an emergency, call a marshal.'
            : 'Bandages, plasters and a cool pack, all in their places. For anything bigger, call a marshal.',
        3.5,
      )
      run(t, 3, stage => {
        // the box on the right swings open over its contents, and shuts again; nothing leaves it
        const aed = t.prop.startsWith('aed_'),
          tray = part(aed ? 'aid_heart' : 'aid_box', b => {
            b.chamfer(0.31, 0.31, 0.008, 0, 0, 0, {c: '#fff1cc', r: 0.002})
            b.box(0.29, 0.012, 0.02, 0, -0.02, -0.012, {c: INK})
            if (aed) {
              b.chamfer(0.17, 0.11, 0.03, 0, 0.07, -0.018, {c: P[1], r: 0.012})
              for (const s of [-1, 1]) {
                b.chamfer(0.09, 0.1, 0.018, s * 0.066, -0.09, -0.012, {c: '#ffffff', r: 0.006})
                b.bar([[s * 0.066, -0.04, -0.016], [s * 0.03, 0.015, -0.02]], 0.006, {c: INK, n: 4, seg: 3})
              }
              b.ball(0.012, 0.1, 0.11, -0.014, {c: '#8dffb0', glow: true, detail: 0})
            } else {
              for (const [x, c] of [[-0.09, '#ffffff'], [0, P[2]], [0.09, '#ffffff']])
                b.cyl(0.036, 0.09, x, 0.07, -0.022, {c, n: 10})
              for (const [x, c] of [[-0.085, P[0]], [0, P[1]], [0.085, P[6]]])
                b.chamfer(0.072, 0.12, 0.02, x, -0.092, -0.014, {c, r: 0.006})
            }
          })
        const hinge = new T.Group(),
          lid = part(aed ? 'aid_heartlid' : 'aid_lid', b => {
            const green = '#3f9d6c'
            b.chamfer(0.34, 0.34, 0.018, 0.17, 0, 0, {c: green, r: 0.006})
            b.box(0.3, 0.3, 0.004, 0.17, 0, 0.012, {c: '#e9f7ee'})
            for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0]])
              b.chamfer(x ? 0.075 : 0.05, y ? 0.075 : 0.05, 0.006, 0.17 + x * 0.055, y * 0.055, -0.012, {c: '#fff8e8', r: 0.002})
          })
        const x = 0.235,
          y = 1.3
        at(tray, x, y, 0.172)
        at(hinge, x - 0.17, y, 0.208)
        hinge.add(lid)
        stage.add(tray, hinge)
        return (k, s) => {
          const o = Math.min(ease((s - 0.15) / 0.5), ease((2.8 - s) / 0.45))
          hinge.rotation.y = -2 * o
        }
      })
    },
    cartwash(t) {
      cue('tap_foam')
      card(t.name, 'Wheels rinsed. Mind the wet floor.', 3)
    },
  }
}
