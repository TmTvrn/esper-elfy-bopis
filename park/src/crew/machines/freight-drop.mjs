// Freight coming down through the dock roof, between the trains that cross under it.
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'
import {mix, PI, sin} from '../../core/prop-kit.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {add, at, model} from '../../motion/machine-kit.mjs'
import {clearance, LAMPS, LAMP_Y, HOLD, CLEAR} from '../../building/freight-crossing.mjs'
import {ease, hue} from './freight-paint.mjs'

const BED = {x0: -60, x1: -46.4, z: 77.3, y: 0.5}

export function runFreightDrop(moves) {
  const track = (moves.freight = clearance(moves.trains))
  // The two lamps: one bar each, seen from both sides, lying for hold and standing for lower.
  runNearCamera(
    'drop lamps',
    '0',
    () => {
      if (!track) return null
      const paint = new T.MeshBasicMaterial({color: HOLD}),
        hold = new T.Color(HOLD),
        clear = new T.Color(CLEAR),
        geo = new T.BoxGeometry(0.5, 0.095, 0.236)
      const bars = LAMPS.map(([x, lz, ang]) => {
        const g = new T.Group(),
          bar = new T.Mesh(geo, paint)
        g.rotation.y = ang
        g.add(bar)
        at(add('0', g, 'drop lamp'), x, ctx.P.levels['0'] + 0.03 + LAMP_Y, lz)
        return bar
      })
      return t => {
        const k = track.at(t).lamp
        paint.color.lerpColors(hold, clear, k)
        for (const b of bars) b.rotation.z = (k * PI) / 2
      }
    },
    [-72, 74, 75],
  )
  runNearCamera(
    'freight hatch',
    '0',
    () => {
      const {x0, x1, z, y} = BED,
        TOP = 13.4,
        PERIOD = 90
      // The roller bed the pallet lands on, running east to the racks.
      const bed = model(b => {
        const L = x1 - x0 + 1.8,
          cx = (x0 + x1) / 2
        for (const s of [-0.66, 0.66]) {
          b.box(L, 0.12, 0.08, cx, y - 0.04, z + s, {c: '#ff9a52', bevel: 0.02})
          for (let x = x0 - 0.6; x < x1 + 0.8; x += 2.1) b.box(0.1, y - 0.1, 0.1, x, (y - 0.1) / 2, z + s, {c: '#2c4560'})
        }
        for (let x = x0 - 0.75; x < x1 + 0.8; x += 0.34) b.cyl(0.055, 1.24, x, y - 0.04, z, {c: '#b7bfc7', rx: PI / 2, n: 7})
        b.box(0.12, 0.34, 1.44, x1 + 0.92, y + 0.05, z, {c: '#ffd54a', bevel: 0.03})
      })
      add('0', bed, 'roller bed')
      const load = model(b => {
        b.box(1.3, 0.12, 1.1, 0, 0.06, 0, {c: '#a8703f'})
        for (const s of [-0.45, 0, 0.45]) b.box(0.14, 0.07, 1.12, s, 0.03, 0, {c: '#6d4a2d'})
        for (const [x, yy, zz, c] of [
          [-0.33, 0.36, -0.27, 0],
          [0.33, 0.36, -0.27, 4],
          [-0.33, 0.36, 0.27, 6],
          [0.33, 0.36, 0.27, 9],
          [-0.16, 0.8, 0, 1],
          [0.34, 0.76, 0.02, 3],
        ]) {
          const k = hue(c),
            h = yy > 0.5 ? 0.36 : 0.46
          b.chamfer(0.6, h, 0.5, x, yy, zz, {c: [mix(k, '#171522', 0.25), k], r: 0.04})
          b.box(0.62, 0.05, 0.52, x, yy + 0.06, zz, {c: '#fff4da'})
          b.box(0.16, 0.1, 0.01, x, yy - 0.08, zz - 0.26, {c: '#fff4da'})
        }
        b.box(1.34, 0.03, 0.08, 0, 1.02, 0, {c: '#ffd54a'})
      })
      add('0', load, 'freight pallet')
      // The Tanglefin's line: a tendril tip with four coral straps, on a cable from the roof.
      const hook = model(b => {
        b.ball(0.2, 0, 0, 0, {c: ['#b94a86', '#ff7fb4'], detail: 1})
        b.ring(0.2, 0.075, 0, -0.14, 0, {c: '#ff8fc0', rx: 0.5, n: 12, m: 5})
        b.ring(0.11, 0.045, 0.07, -0.3, 0, {c: '#ffb0d0', rx: PI / 2, n: 10, m: 5})
        for (const s of [-1, 1])
          for (const v of [-1, 1])
            b.bar([[0, -0.2, 0], [s * 0.56, -0.98, v * 0.44]], 0.022, {c: '#ff6a5c', n: 4, smooth: false})
      })
      add('0', hook, 'tanglefin hook')
      const cable = add(
        '0',
        new T.Mesh(
          new T.CylinderGeometry(0.035, 0.05, 1, 6).translate(0, 0.5, 0),
          new T.MeshStandardMaterial({color: '#d86a9e', roughness: 0.5}),
        ),
        'tanglefin line',
      )
      const HANG = 1.2 // hook above the pallet's foot when the straps are tight
      return t => {
        // The drop starts when the track has been clear for three seconds, and never while a coach is near (building/freight-crossing.mjs).
        const now = track?.at(t),
          u = now ? now.u : (t + 7) % PERIOD,
          wait = u >= 60 && !!now
        // 0-14 down, 14-17 let go, 17-32 the empty line goes up; 18-44 the rollers take the pallet to the racks.
        // From 60 on the next pallet hangs in the hatch and waits for the lamp.
        let hy = y + HANG,
          py = y,
          px = x0,
          scale = 1
        if (u < 14) {
          const k = ease(u / 14)
          hy = TOP + (y + HANG - TOP) * k
          py = hy - HANG
        } else if (u < 17) {
          hy = y + HANG
        } else if (u < 32) {
          hy = y + HANG + (TOP - y - HANG) * ease((u - 17) / 15)
        } else hy = TOP
        if (u >= 18) {
          px = x0 + (x1 - x0) * ease((u - 18) / 26)
        }
        if (u >= 46) {
          const k = ease((u - 46) / 5)
          px = x1 + 1.3 * k
          py = y + 0.9 * k
          scale = 1 - 0.94 * ease((u - 49) / 3)
        }
        if (wait) {
          hy = TOP + 2.6 * (1 - ease((u - 60) / 6))
          py = hy - HANG
          px = x0
          scale = 1
        }
        const sway = u < 14 ? 0.09 * sin(u * 1.4) * (1 - u / 14) : wait ? 0.05 * sin(t * 0.9) * ease(now.next / 3) : 0
        load.visible = u < 52 || wait
        load.position.set(px + sway, py, -z)
        load.scale.setScalar(scale)
        hook.position.set(x0 + sway, hy, -z)
        hook.visible = cable.visible = u < 33 || wait
        cable.position.set(x0 + sway, hy, -z)
        cable.scale.y = Math.max(0.01, TOP - hy)
      }
    },
    [-54, 75, 45],
  )
}
