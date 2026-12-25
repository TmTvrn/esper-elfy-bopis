// Two six-sided lanterns, hanging free on curled brass arms beside the pilasters.
import {T, hull, turned, tube, ball, ring, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {D} from './door.mjs'
import {BRASS} from './looks.mjs'

export function lanterns(s) {
  for (const [x, side] of [[-1.03, -1], [1.11, 1]]) {
    const y = 1.75,
      z = -0.04,
      d = {matrix: D},
      brass = (g, o = {}) => s.add('brass', g, {...d, ...BRASS, ...o}),
      at = (g, p, o) => brass(g, {at: p, ...o})
    // the glass body, bulging, lit from inside in hot amber
    s.add('lamp', turned([[0, -0.21], [0.095, -0.2], [0.15, -0.09], [0.158, 0.02], [0.138, 0.12], [0.12, 0.15]], 6), {...d, at: [x, y, z], a: '#ffb400', c: '#ffe04a', k: [1.2]})
    // six cage bars follow the belly, and rings hold them
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU,
        p = (r, h) => [x + r * Math.sin(a), y + h, z + r * Math.cos(a)]
      brass(tube([p(0.1, -0.205), p(0.156, -0.09), p(0.165, 0.02), p(0.145, 0.12), p(0.128, 0.155)], 0.012, {n: 5, straight: true}))
      brass(tube([p(0.19, 0.17), p(0.115, 0.235), p(0.035, 0.29)], 0.01, {n: 5, straight: true}))
    }
    for (const [r, h, t] of [[0.165, 0.02, 0.008], [0.1, -0.205, 0.016]]) at(ring(r, t, {n: 6, m: 5}), [x, y + h, z], {turn: [PI / 2, 0, PI / 6]})
    at(turned([[0.13, 0.135], [0.19, 0.15], [0.19, 0.175], [0.165, 0.19]], 6), [x, y, z])
    at(turned([[0.165, 0.19], [0.11, 0.235], [0.045, 0.28], [0.03, 0.31], [0.042, 0.32], [0, 0.34]], 6), [x, y, z])
    at(turned([[0, -0.3], [0.022, -0.29], [0.012, -0.265], [0.04, -0.245], [0.11, -0.215], [0.11, -0.2], [0.02, -0.19]], 6), [x, y, z])
    at(ball(0.022, 1), [x, y - 0.32, z])
    at(ring(0.028, 0.008, {n: 10, m: 5}), [x, y + 0.36, z])
    // the arm: from the pilaster's outer side, up and over, ending in a curl
    const root = side * 0.91
    brass(tube([[root, 2.02, -0.12], [root + side * 0.04, 2.14, -0.08], [x - side * 0.02, 2.19, z], [x + side * 0.05, 2.16, z], [x + side * 0.02, 2.13, z]], 0.017, {n: 6}))
    brass(tube([[x, 2.175, z], [x, y + 0.385, z]], 0.008, {n: 5, straight: true}))
    brass(tube([[root, 1.86, -0.12], [root + side * 0.07, 1.98, -0.09], [root + side * 0.05, 2.13, -0.08]], 0.01, {n: 5}))
    at(hull([[-0.012, -0.1, -0.05], [0.012, -0.1, -0.05], [-0.012, 0.1, -0.05], [0.012, 0.1, -0.05], [-0.012, -0.07, 0.05], [0.012, -0.07, 0.05], [-0.012, 0.07, 0.05], [0.012, 0.07, 0.05]]), [root, 1.94, -0.13])
  }
}
