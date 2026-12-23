// The show control room (x -57.5..-54, z 31..37): desks, monitor wall, show clock and flight cases.
import {ctx, cos, sin, V} from '../../core/scene-context.mjs'
import {INK, SIG, GREEN, AMBER, mixc, RED, STEEL, IVORY, PLUM2, PI, HAZ} from '../room-kit.mjs'
import {randomAt} from '../../core/random.mjs'
import * as T from 'three'

export function buildShowControlRoom({rect, Y, bx, dot, cyl, put, sign, box, beam}) {
  // =====================================================================================================
  // LOOP: CTRL SHOW CONTROL (x -57.5..-54, z 31..37)    indigo and signal cyan
  // =====================================================================================================
  if (!ctx.P.streets) {
    // the present plan draws this room in park/crew-show.mjs
    rect([-57.5, 31], [-54, 37], Y, '#2c3550', 0.012)
    rect([-57.4, 31], [-57.0, 37], Y + 0.012, INK, 0.006)
    // monitor wall: backing, 3 rows by 5 columns of lit screens, the centre pair joined into one big overview
    bx(-57.5, -57.36, Y + 0.6, Y + 3.95, 31.3, 36.7, INK)
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 5; c++) {
        const z0 = 31.4 + c * 1.0,
          y0 = Y + 0.8 + r * 0.84
        const big = r === 1 && c === 2
        if (r === 1 && c === 3) continue
        const zz1 = z0 + 0.93 + (big ? 1.0 : 0)
        bx(-57.36, -57.3, y0, y0 + 0.74, z0, zz1, '#11101f')
        const col = [SIG, GREEN, AMBER, '#ff6fb3', '#9aa8ff', SIG][Math.floor(randomAt(r * 7 + c * 3) * 6)]
        bx(-57.3, -57.275, y0 + 0.05, y0 + 0.69, z0 + 0.05, zz1 - 0.05, big ? '#1f3a58' : mixc(col, '#102030', 0.45), true)
        if (big) {
          for (let k = 0; k < 5; k++)
            bx(
              -57.275,
              -57.26,
              y0 + 0.12 + 0.1 * k,
              y0 + 0.17 + 0.1 * k,
              z0 + 0.2,
              z0 + 0.2 + 0.4 + 0.3 * randomAt(k + 3),
              k % 2 ? SIG : AMBER,
              true,
            )
          for (let k = 0; k < 4; k++) bx(-57.275, -57.26, y0 + 0.1, y0 + 0.58, z0 + 1.1 + 0.2 * k, z0 + 1.15 + 0.2 * k, GREEN, true)
        } else
          for (let k = 0; k < 3; k++)
            bx(
              -57.275,
              -57.26,
              y0 + 0.1 + 0.18 * k,
              y0 + 0.14 + 0.18 * k,
              z0 + 0.12,
              z0 + 0.12 + 0.3 + 0.45 * randomAt(r * 11 + c * 5 + k),
              col,
              true,
            )
      }
    // status lights across the top, a stack tower, on-air lamp
    const stat = [GREEN, GREEN, GREEN, AMBER, GREEN, GREEN, RED, GREEN, GREEN, AMBER, GREEN, GREEN, GREEN, SIG, GREEN]
    stat.forEach((c, i) => dot(-57.28, Y + 3.7, 31.5 + i * 0.3, 0.07, c, true))
    cyl(-54.35, Y, Y + 1.5, 31.4, 0.03, STEEL)
    bx(-54.5, -54.2, Y, Y + 0.05, 31.25, 31.55, INK)
    for (const [i, c] of [GREEN, AMBER, RED].entries()) put('seed', -54.35, Y + 1.62 + 0.2 * i, 31.4, 0.1, 0.1, 0.1, c, 0, 0, 0, true)
    bx(-55.2, -53.9, Y + 3.0, Y + 3.35, 31.05, 31.15, INK)
    sign('Show live', -54.55, Y + 3.18, 31.04, 1.1, 0.28, '#7a1d2f', 0, '#ffe3d0')
    // console desk: centre bank plus two angled wings, fader bank, buttons, two desk screens
    bx(-56.2, -55.3, Y + 0.7, Y + 0.76, 32.3, 35.7, '#3a4a8c')
    bx(-56.2, -55.68, Y, Y + 0.7, 32.3, 35.7, INK)
    for (const z of [32.36, 35.64]) bx(-55.68, -55.34, Y, Y + 0.7, z - 0.04, z + 0.04, INK)
    bx(-56.24, -56.2, Y + 0.12, Y + 0.62, 32.4, 35.6, '#1b1a33')
    bx(-56.26, -56.2, Y + 0.62, Y + 0.7, 32.3, 35.7, SIG, true)
    for (const s of [-1, 1]) {
      const cz = s < 0 ? 31.9 : 36.1
      box(-55.75, Y + 0.35, cz, 0.9, 0.7, 0.9, INK, 0, s * 0.5, 0)
      box(-55.75, Y + 0.73, cz, 0.9, 0.06, 0.9, '#3a4a8c', 0, s * 0.5, 0)
    }
    for (let i = 0; i < 12; i++) {
      const z = 32.5 + i * 0.26
      bx(-55.95, -55.5, Y + 0.76, Y + 0.775, z - 0.02, z + 0.02, '#11101f')
      bx(
        -55.84 + 0.28 * ((i * 5) % 3) * 0.3 - 0.1,
        -55.8 + 0.28 * ((i * 5) % 3) * 0.3 - 0.1,
        Y + 0.775,
        Y + 0.83,
        z - 0.04,
        z + 0.04,
        i % 4 === 0 ? AMBER : IVORY,
      )
    }
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 8; j++)
        bx(
          -55.42 - i * 0.1,
          -55.37 - i * 0.1,
          Y + 0.76,
          Y + 0.79,
          32.5 + j * 0.35,
          32.5 + j * 0.35 + 0.2,
          [SIG, GREEN, AMBER, RED][(i + j) % 4],
          true,
        )
    put('seed', -55.55, Y + 0.82, 35.45, 0.06, 0.04, 0.06, INK)
    put('seed', -55.55, Y + 0.82, 32.4, 0.06, 0.04, 0.06, INK)
    for (const z of [33.1, 34.9]) {
      bx(-56.12, -56.08, Y + 0.76, Y + 1.3, z - 0.3, z + 0.3, INK)
      bx(-56.08, -56.06, Y + 0.8, Y + 1.26, z - 0.26, z + 0.26, '#1f3a58', true)
    }
    for (const z of [32.9, 34.0, 35.1]) {
      cyl(-55.36, Y, Y + 0.4, z, 0.03, STEEL)
      put('post', -55.36, Y + 0.42, z, 0.24, 0.07, 0.24, PLUM2)
      bx(-55.16, -55.08, Y + 0.5, Y + 0.95, z - 0.2, z + 0.2, PLUM2)
      for (let k = 0; k < 5; k++)
        beam([-55.36, Y + 0.04, z], [-55.36 + 0.22 * cos(k * 1.26), Y + 0.01, z + 0.22 * sin(k * 1.26)], 0.014, STEEL)
    }
    // glazed gallery wall on the east, with a clear door opening at the south end
    const glassM = new T.MeshBasicMaterial({color: '#9eeee4', transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide})
    const gl = new T.Mesh(new T.BoxGeometry(0.04, 2.2, 2.7), glassM)
    gl.position.copy(V(-54.04, Y + 1.9, 35.35))
    ctx.group('crewfit1').add(gl)
    for (const z of [34, 36.7]) bx(-54.08, -54.0, Y + 0.8, Y + 3.0, z - 0.03, z + 0.03, SIG)
    bx(-54.08, -54.0, Y + 0.78, Y + 0.82, 34, 36.7, SIG)
    bx(-54.08, -54.0, Y + 2.98, Y + 3.02, 34, 36.7, SIG)
  }
}

export function buildShowControlClock({group, bx, dot, sign, beam}) {
  // CTRL SHOW CONTROL (L1): a show clock hung over the monitor wall and flight cases in the corner
  // ---------------------------------------------------------------------------------------------------
  group('crewfit1')
  if (!ctx.P.streets) {
    const Yc = 6.08
    bx(-57.5, -57.3, Yc + 3.98, Yc + 4.72, 32.7, 35.3, INK)
    bx(-57.3, -57.28, Yc + 4.0, Yc + 4.7, 32.75, 35.25, '#11101f')
    const seg = {0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg'}
    const yb = Yc + 4.12,
      t = 0.04,
      h = 0.2,
      w = 0.22,
      p = h + t
    const digit = (d, zc) => {
      const P = {
        a: [0, yb + 2 * p, 1],
        g: [0, yb + p, 1],
        d: [0, yb, 1],
        f: [-w / 2, yb + 1.5 * p, 0],
        b: [w / 2, yb + 1.5 * p, 0],
        e: [-w / 2, yb + 0.5 * p, 0],
        c: [w / 2, yb + 0.5 * p, 0],
      }
      for (const k of seg[d]) {
        const [dz, y, hor] = P[k]
        bx(
          -57.28,
          -57.265,
          y - (hor ? t / 2 : p / 2),
          y + (hor ? t / 2 : p / 2),
          zc + dz - (hor ? w / 2 + t / 2 : t / 2),
          zc + dz + (hor ? w / 2 + t / 2 : t / 2),
          AMBER,
          true,
        )
      }
    }
    digit(1, 33.35)
    digit(9, 33.72)
    digit(3, 34.38)
    digit(0, 34.75)
    dot(-57.268, yb + 0.5 * p, 34.05, 0.026, AMBER, true)
    dot(-57.268, yb + 1.5 * p, 34.05, 0.026, AMBER, true)
    sign('Show clock', -57.28, Yc + 4.82, 34.0, 1.1, 0.2, INK, PI / 2, SIG)
    beam([-57.42, Yc + 4.72, 32.8], [-57.42, Yc + 5.2, 32.8], 0.012, INK)
    beam([-57.42, Yc + 4.72, 35.2], [-57.42, Yc + 5.2, 35.2], 0.012, INK)
    // flight cases: black with chrome corners and a yellow stencil bar, stacked in the south-west corner
    for (const [x, z, y, w, d, h] of [
      [-56.85, 31.55, 0, 0.9, 0.55, 0.6],
      [-56.8, 31.55, 0.6, 0.8, 0.5, 0.45],
      [-57.05, 32.2, 0, 0.45, 0.55, 0.5],
    ]) {
      bx(x - w / 2, x + w / 2, Yc + y, Yc + y + h, z - d / 2, z + d / 2, '#1d1c2c')
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          bx(
            x + sx * (w / 2) - 0.03,
            x + sx * (w / 2) + 0.03,
            Yc + y,
            Yc + y + h,
            z + (sz * d) / 2 - 0.03,
            z + (sz * d) / 2 + 0.03,
            '#c9d0da',
          )
      bx(x - w / 2 + 0.06, x + w / 2 - 0.06, Yc + y + h * 0.45, Yc + y + h * 0.45 + 0.05, z + d / 2, z + d / 2 + 0.012, HAZ)
    }
  }
}
