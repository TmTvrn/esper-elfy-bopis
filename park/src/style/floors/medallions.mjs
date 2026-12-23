// The round emblem of a land in its floor.
import {rr, circ, open, cos, sin, poly, painter, star, texture, nightly, envMap, SHEEN, landOf} from './surface-paint.mjs'
import {SECTORS, LANDS} from '../../core/lands.mjs'
import {mix} from '../../core/prop-kit.mjs'
import * as T from 'three'
import {batch} from './batching.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {PI, tau} from '../../core/math.mjs'

// ---------------------------------------------------------------- medallions
const EMBLEM = {
  tide(g, L, {petals, drop, ringsAt}) {
    ringsAt([150, 126], L.water, 5)
    petals(8, 150, 44, L.floor[1], L.floor[3])
    petals(8, 100, 30, L.leaf[2], L.floor[3], PI / 8)
    drop(78, L.water)
  },
  star(g, L, {fill, ring, st}) {
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        fill(rr(256 + (s < 0 ? -200 + i * 18 : 50), 232 + i * 26, 150 - i * 18, 17, 9), L.metal[0])
      }
    ring(150, 6)
    fill(st(8, 150, 52, 0), L.metal[0])
    fill(st(8, 104, 40, PI / 8), L.wall[1])
    fill(st(4, 86, 18, 0), '#ffe8ad')
    fill(circ(256, 256, 24), L.wall[0])
  },
  pipe(g, L, {fill, ring, line}) {
    ring(168, 26, L.metal[1])
    ring(168, 8, L.metal[0])
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6
      line(open([[256, 256], [256 + 165 * cos(a), 256 + 165 * sin(a)]]), L.metal[0], 26)
    }
    fill(circ(256, 256, 56), L.metal[0])
    fill(circ(256, 256, 30), L.floor[2])
    fill(circ(256, 256, 13), L.pop)
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12 + 0.26
      fill(circ(256 + 196 * cos(a), 256 + 196 * sin(a), 9), '#f0c090')
    }
  },
  dig(g, L, {fill, line}) {
    ;['#8a4a78', '#e98f62', '#ffd9a8', '#6b43a5', '#55e0d2', '#3d2768'].forEach((c, i) => {
      const p = []
      for (let k = 0; k <= 40; k++) {
        const a = (k * tau) / 40,
          r = 205 - i * 19 + 9 * sin(a * 5 + i) + 6 * sin(a * 9)
        p.push([256 + r * cos(a), 256 + r * sin(a)])
      }
      fill(poly(p), c)
    })
    for (const [a, l, w, c] of [
      [-PI / 2, 120, 38, '#c98bff'],
      [-0.6, 92, 30, '#8a5ad0'],
      [-2.5, 100, 32, '#9d6ae0'],
      [0.9, 70, 26, '#55e0d2'],
      [2.3, 78, 28, '#c98bff'],
    ]) {
      const P = (u, v) => [256 + cos(a) * u - sin(a) * v, 256 + sin(a) * u + cos(a) * v]
      fill(poly([P(0, -w), P(l * 0.75, -w * 0.7), P(l, 0), P(0, 0)]), c)
      fill(poly([P(0, 0), P(l, 0), P(l * 0.75, w * 0.7), P(0, w)]), '#4a2a7a')
      line(open([P(0, 0), P(l, 0)]), '#f0dcff', 4)
    }
  },
  yard(g, L, {fill, ring, line}) {
    ring(170, 30, '#2a2f38')
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24
      line(open([[256 + 150 * cos(a), 256 + 150 * sin(a)], [256 + 190 * cos(a), 256 + 190 * sin(a)]]), '#8a5340', 14)
    }
    ring(182, 7, '#dfe8ee')
    ring(158, 7, '#dfe8ee')
    for (const d of [-26, 26])
      line(open([[96, 256 + d], [416, 256 + d]]), '#dfe8ee', 10)
    fill(circ(256, 256, 80), L.metal[0])
    ring(80, 8, L.floor[3])
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8
      fill(circ(256 + 56 * cos(a), 256 + 56 * sin(a), 9), '#ffcf6e')
    }
    fill(circ(256, 256, 30), L.floor[3])
    fill(circ(256, 256, 12), L.pop)
  },
  market(g, L, {fill, ring, line}) {
    for (let i = 0; i < 14; i++) {
      const a = (i * tau) / 14,
        p = new Path2D()
      p.arc(256 + 160 * cos(a), 256 + 160 * sin(a), 38, 0, tau)
      fill(p, i % 2 ? L.wall[1] : L.wall[2])
      line(p, L.metal[0], 6)
    }
    fill(circ(256, 256, 154), '#fff0d0')
    fill(circ(256, 256, 138), L.leaf[2])
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8
      line(open([[256, 256], [256 + 138 * cos(a), 256 + 138 * sin(a)]]), '#fff0d0', 8)
      fill(circ(256 + 88 * cos(a + PI / 8), 256 + 88 * sin(a + PI / 8), 13), '#5a2440')
    }
    fill(circ(256, 256, 34), '#fff0d0')
    fill(circ(256, 256, 16), L.pop)
  },
  clock(g, L, {fill, ring, line, st}) {
    const p = []
    for (let i = 0; i < 20; i++) {
      const q = (i * tau) / 20,
        d = tau / 20
      for (const [f, r] of [[0, 170], [0.15, 204], [0.5, 204], [0.65, 170]])
        p.push([256 + r * cos(q + f * d), 256 + r * sin(q + f * d)])
    }
    fill(poly(p), L.metal[0])
    fill(circ(256, 256, 146), L.wall[0])
    const m = new Path2D()
    m.arc(256, 256, 124, 0.7, tau - 0.7)
    m.arc(318, 256, 100, tau - 0.95, 0.95, true)
    m.closePath()
    fill(m, '#f3e6c0')
    line(m, L.metal[0], 7)
    fill(st(6, 58, 26, 0), L.pop)
    fill(circ(286, 256, 22), L.metal[0])
    ring(146, 9, L.metal[0])
  },
  collect(g, L, {fill, ring, line, petals}) {
    petals(10, 196, 54, L.wall[1], L.metal[0])
    fill(circ(256, 256, 128), L.wall[0])
    ring(128, 8, L.metal[0])
    for (let i = -3; i <= 3; i++) {
      const d = i * 40,
        e = Math.sqrt(122 * 122 - d * d)
      line(open([[256 + d * 1.41 - e * 0.71, 256 - d * 0.0 - e * 0.71]]), L.metal[1], 1)
      for (const s of [-1, 1])
        line(open([[256 + (d - e) * 0.707, 256 + s * (-d - e) * 0.707], [256 + (d + e) * 0.707, 256 + s * (-d + e) * 0.707]]), L.leaf[1], 6)
    }
    const o = new Path2D()
    o.ellipse(256, 256, 46, 70, 0, 0, tau)
    fill(o, L.glow)
    line(o, L.metal[0], 10)
    fill(circ(256, 256, 20), L.pop)
  },
  midway(g, L, {fill, ring, line, st}) {
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16
      fill(
        poly([[256, 256], [256 + 196 * cos(a), 256 + 196 * sin(a)], [256 + 196 * cos(a + tau / 16), 256 + 196 * sin(a + tau / 16)]]),
        i % 2 ? L.seat[0] : '#f4dcc0',
      )
    }
    ring(196, 10, L.floor[3])
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24
      fill(circ(256 + 176 * cos(a), 256 + 176 * sin(a), 9), '#fff0b0')
    }
    fill(circ(256, 256, 96), L.wall[0])
    ring(96, 9, L.pop)
    fill(st(5, 78, 32, 0), L.floor[3])
    fill(circ(256, 256, 20), L.seat[0])
  },
  paper(g, L, {fill, ring, line}) {
    ring(176, 30, L.wall[1])
    for (let i = 0; i < 40; i++) {
      const a = (i * tau) / 40
      line(open([[256 + 164 * cos(a), 256 + 164 * sin(a)], [256 + 190 * cos(a + 0.08), 256 + 190 * sin(a + 0.08)]]), L.wall[2], 6)
    }
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5 - PI / 2,
        P = (q, r) => [256 + r * cos(q), 256 + r * sin(q)]
      fill(poly([[256, 256], P(a - PI / 5, 66), P(a, 156)]), '#f3e2bd')
      fill(poly([[256, 256], P(a, 156), P(a + PI / 5, 66)]), '#e8482f')
    }
    fill(circ(256, 256, 22), L.metal[0])
  },
  cloud(g, L, {fill, ring, line, st}) {
    fill(circ(256, 256, 196), '#33264f')
    for (const [x, y, r] of [[150, 330, 52], [215, 345, 66], [290, 338, 58], [355, 326, 44]])
      fill(circ(x, y, r), '#f2dfd0')
    fill(rr(140, 336, 232, 46, 23), '#f2dfd0')
    const m = new Path2D()
    m.arc(240, 220, 108, 0.5, tau - 1.25)
    m.arc(290, 188, 86, tau - 1.45, 0.85, true)
    m.closePath()
    fill(m, L.metal[0])
    fill(st(4, 34, 8, 0), L.glow)
    for (const [x, y] of [[352, 246], [190, 108], [398, 188]])
      fill(circ(x, y, 9), L.pop)
    ring(184, 6, L.metal[0])
  },
  orchard(g, L, {fill, ring, line, petals}) {
    fill(circ(256, 256, 190), L.wall[0])
    petals(6, 184, 50, L.leaf[0], L.leaf[1])
    petals(6, 128, 40, L.leaf[1], '#c8f0b0', PI / 6)
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6
      line(open([[256, 256], [256 + 170 * cos(a), 256 + 170 * sin(a)]]), '#c8f0b0', 4)
    }
    fill(circ(256, 256, 66), L.seat[0])
    ring(66, 8, L.metal[0])
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5
      fill(circ(256 + 30 * cos(a), 256 + 30 * sin(a), 17), L.leaf[2])
    }
    fill(circ(256, 256, 14), L.glow)
  },
  crew(g, L, {fill, ring, line}) {
    const c = [L.metal[0], L.pop, '#7fc58a', '#c9dde0']
    for (let i = 0; i < 4; i++) {
      const x = i % 2 ? 266 : 112,
        y = i > 1 ? 266 : 112
      fill(rr(x, y, 134, 134, 38), c[i])
      fill(circ(x + 67, y + 67, 22), L.wall[0])
    }
    fill(circ(256, 256, 56), L.wall[0])
    ring(56, 10, '#fff0c8')
    fill(circ(256, 256, 22), L.metal[0])
  },
  under(g, L, {fill, ring, line}) {
    const c = [SECTORS.north, SECTORS.spine, SECTORS.south, SECTORS.spur]
    for (let i = 0; i < 4; i++) {
      const a = -PI / 2 + (i * PI) / 2,
        p = new Path2D()
      p.moveTo(256, 256)
      p.arc(256, 256, 190, a - PI / 4 + 0.03, a + PI / 4 - 0.03)
      p.closePath()
      fill(p, c[i])
      const P = (r, q) => [256 + r * cos(a + q), 256 + r * sin(a + q)]
      fill(poly([P(172, 0), P(116, 0.24), P(134, 0), P(116, -0.24)]), '#fff4dc')
    }
    fill(circ(256, 256, 88), L.floor[2])
    ring(88, 9, L.metal[0])
    fill(circ(256, 256, 34), L.glow)
  },
}
const medals = {}

function medalMaterial(k) {
  if (medals[k]) return medals[k]
  const L = LANDS[k],
    P = painter(512),
    g = P.g,
    h = P.m.getContext('2d')
  const fill = (p, color, kind) => {
    const metal = color === L.metal[0] || color === L.floor[3]
    P.fill(g, false, p, color)
    P.fill(h, true, p, color, kind || (metal ? 'metal' : 'stone'))
    g.save()
    g.clip(p)
    g.translate(3, 3)
    g.strokeStyle = 'rgba(255,240,225,.35)'
    g.lineWidth = 6
    g.stroke(p)
    g.translate(-6, -6)
    g.strokeStyle = 'rgba(16,6,30,.3)'
    g.stroke(p)
    g.restore()
  }
  const line = (p, color, w) => {
    const kind = color === L.metal[0] || color === L.metal[1] || color === L.floor[3] ? 'metal' : 'paint'
    P.line(g, false, p, color, w, kind)
    P.line(h, true, p, color, w, kind)
  }
  const ring = (r, w, color = L.floor[3]) => line(circ(256, 256, r), color, w)
  const petals = (n, R, wide, color, edge, turn = 0) => {
    for (let i = 0; i < n; i++) {
      const a = turn + (i * tau) / n,
        Q = (u, v) => [256 + cos(a) * u - sin(a) * v, 256 + sin(a) * u + cos(a) * v],
        p = new Path2D()
      p.moveTo(256, 256)
      p.bezierCurveTo(...Q(R * 0.3, -wide * 1.2), ...Q(R * 0.8, -wide * 0.8), ...Q(R, 0))
      p.bezierCurveTo(...Q(R * 0.8, wide * 0.8), ...Q(R * 0.3, wide * 1.2), 256, 256)
      fill(p, color)
      line(p, edge, 5)
    }
  }
  const drop = (r, color) => {
    const p = new Path2D()
    p.moveTo(256, 256 - r * 1.25)
    p.bezierCurveTo(256 + r * 0.3, 256 - r * 0.5, 256 + r * 0.8, 256 - r * 0.2, 256 + r * 0.8, 256 + r * 0.25)
    p.arc(256, 256 + r * 0.25, r * 0.8, 0, PI)
    p.bezierCurveTo(256 - r * 0.8, 256 - r * 0.2, 256 - r * 0.3, 256 - r * 0.5, 256, 256 - r * 1.25)
    fill(p, color, 'wet')
    line(p, L.floor[3], 7)
    fill(circ(256 - r * 0.28, 256 + r * 0.1, r * 0.17), '#f0ffff', 'wet')
  }
  const ringsAt = (radii, color, w) => radii.forEach(r => ring(r + 52, w, color))
  const st = (n, R, r, turn) => star(256, 256, n, R, r, turn)
  // Common frame: joint, metal rim, a ring of inlaid points.
  fill(circ(256, 256, 255), L.floor[2], 'joint')
  fill(circ(256, 256, 244), L.metal[0])
  fill(circ(256, 256, 230), L.metal[1], 'metal')
  fill(circ(256, 256, 222), mix(L.floor[0], L.floor[2], 0.45))
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24
    fill(star(256 + 209 * cos(a), 256 + 209 * sin(a), 4, i % 3 ? 7 : 11, 3, a), L.floor[3], 'metal')
  }
  EMBLEM[k](g, L, {fill, line, ring, petals, drop, ringsAt, st})
  const mr = texture(P.m),
    map = texture(P.a, true)
  return (medals[k] = nightly(
    new T.MeshStandardMaterial({
      map,
      roughness: 1,
      metalness: 1,
      roughnessMap: mr,
      metalnessMap: mr,
      envMap: envMap(),
      emissive: '#ffffff',
      emissiveMap: map,
      emissiveIntensity: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: 0,
      polygonOffsetUnits: -6,
    }),
    {sheen: SHEEN[k]},
  ))
}

/** Round inlaid picture of radius r for a crossing. Its top points north. */
export function medallion({land, level = '0', x, z, y = 0, r = 1.2}) {
  const k = landOf(land),
    B = batch(ctx.group('pave' + level), 'medal_' + k, medalMaterial(k), {position: 3, normal: 3, uv: 2}),
    n = 48
  const v = (a, q) => {
    B.data.position.push(x + a * r * cos(q), y + 0.02, -(z + a * r * sin(q)))
    B.data.normal.push(0, 1, 0)
    B.data.uv.push(0.5 + a * 0.5 * cos(q), 0.5 + a * 0.5 * sin(q))
  }
  for (let i = 0; i < n; i++) {
    v(0, 0)
    v(1, (i * tau) / n)
    v(1, ((i + 1) * tau) / n)
  }
  B.flush()
}
