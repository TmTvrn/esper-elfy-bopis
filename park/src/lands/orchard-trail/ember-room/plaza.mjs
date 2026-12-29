// Covered dusk glass-roof plaza backdrop: twilight dusk sky cyclorama, steel-and-brass conservatory rafters
// & peaked greenhouse pyramid, hanging lanterns, coral umbrella, lamp post, glowing park shops, Wonder Wheel, and alien guests.
import {Set3, T, block, turned, tube, ring, ball, leaf} from '../../../style/pbr/kit.mjs'
import {pt, FACE_YAW} from './frame.mjs'

export const ready = true

function alienGuest(s, r, d, bodyCol, cloakCol, skinCol, eyes = 2) {
  s.add('cloth', turned([[0.22, 0.06], [0.20, 0.45], [0.16, 0.88], [0.10, 1.02]], 8), {
    at: pt(r, 0, d),
    a: cloakCol,
    b: bodyCol,
    smooth: 36,
  })
  s.add('skin', ball(0.15, 1), {at: pt(r, 1.18, d), a: skinCol, smooth: 38})
  for (let i = 0; i < eyes; i++) {
    const ex = eyes === 1 ? 0 : (i - (eyes - 1) / 2) * 0.08
    s.add('eye', ball(0.032, 1), {at: pt(r + ex, 1.20, d - 0.13), a: '#fff6d6'})
    s.add('eye', ball(0.018, 1), {at: pt(r + ex, 1.20, d - 0.155), a: '#1e1c2b'})
  }
}

function skyBand(s, w, h, d, at, color, rx = 0) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({color}))
  m.position.set(...at)
  m.rotation.set(rx, FACE_YAW, 0)
  s.own(m)
}

export function build() {
  const s = new Set3('plaza')

  // === LUMINOUS TWILIGHT DUSK SKY CYCLORAMA BEHIND CONSERVATORY ===
  skyBand(s, 36, 7.5, 0.2, pt(0, 7.8, 15.8), '#3b4f9e')
  skyBand(s, 36, 3.8, 0.2, pt(0, 4.4, 15.6), '#5d5ca8')
  skyBand(s, 36, 2.6, 0.2, pt(0, 2.2, 15.4), '#a86e96')
  // Overhead twilight-blue sky visible through the conservatory glass rafters
  skyBand(s, 26, 0.2, 18, pt(0, 6.2, 7.5), '#364b96')

  // === COVERED CONSERVATORY GLASS ROOFS & PEAKED GREENHOUSE PYRAMID ===
  const roofY = 4.45
  for (let i = -3; i <= 3; i++) {
    const rr = i * 1.38
    s.add('steel', block(0.11, 0.14, 11.5, 0.015), {
      at: pt(rr, roofY + Math.abs(i) * 0.10, 6.2),
      turn: [0.06, FACE_YAW, 0],
      a: '#3e3954',
      b: '#211d30',
      wear: 0.25,
    })
  }
  for (let j = 0; j < 5; j++) {
    const dd = 2.4 + j * 2.1
    s.add('brass', block(11.5, 0.12, 0.12, 0.014), {
      at: pt(0, roofY + 0.08, dd),
      turn: [0, FACE_YAW, 0],
      a: '#785a42',
      wear: 0.3,
    })
  }
  // Peaked conservatory glass pyramid on the upper right
  const GR = 4.4
  const GD = 9.5
  const peak = pt(GR, 6.45, GD)
  for (const [dr, dd] of [[-1.6, -1.4], [1.6, -1.4], [1.6, 1.4], [-1.6, 1.4]]) {
    s.add('brass', tube([pt(GR + dr, 4.3, GD + dd), peak], 0.065, {n: 6, steps: 2}), {a: '#8c6d4e'})
  }
  s.add('glass', turned([[2.1, 0], [0.02, 2.15]], 4), {
    at: pt(GR, 4.3, GD),
    turn: [0, FACE_YAW + Math.PI / 4, 0],
    a: '#6c82b8',
    k: [0.35],
  })

  // Hanging warm brass pendant lanterns & trailing conservatory vines
  const pendants = [
    [-1.45, 3.48, 4.4],
    [-0.95, 3.68, 6.5],
    [1.35, 3.58, 5.2],
    [2.35, 3.45, 6.4],
    [-2.55, 3.30, 5.8],
  ]
  for (const [lr, ly, ld] of pendants) {
    s.add('steel', tube([pt(lr, roofY, ld), pt(lr, ly + 0.18, ld)], 0.012, {n: 5, steps: 2}), {a: '#383245'})
    s.add('lamp', turned([[0.09, 0], [0.11, 0.10], [0.08, 0.20], [0, 0.24]], 8), {
      at: pt(lr, ly, ld),
      a: '#ffd266',
      k: [2.0],
      smooth: 36,
    })
  }
  for (let i = -3; i <= 3; i++) {
    s.add('leaf', leaf(0.45, 0.22, 0.35, 5), {
      at: pt(i * 1.15, 3.82, 5.8),
      turn: [0.4, FACE_YAW + i * 0.5, 0.3],
      a: '#4b7d38',
      b: '#2b4d20',
    })
  }

  // === CORAL-PINK SCALLOPED UMBRELLA ON THE MID-LEFT ===
  const UR = -2.15
  const UD = 6.20
  s.add('brass', turned([[0.045, 0], [0.04, 2.55]], 8), {at: pt(UR, 0, UD), a: '#8c6638', smooth: 34})
  s.add('cloth', turned([[1.22, 0], [0.98, 0.22], [0.48, 0.45], [0, 0.56]], 12), {
    at: pt(UR, 2.48, UD),
    a: '#eb6c78',
    b: '#b84254',
    wear: 0.2,
    smooth: 38,
  })
  s.add('lamp', ball(0.11, 1), {at: pt(UR, 2.28, UD), a: '#ffcf66', k: [1.6], smooth: 36})

  // === ORNATE PURPLE & BRASS PLAZA LAMP POST ON MID-LEFT ===
  const PR = -2.18
  const PD = 4.65
  s.add('paintedWood', turned([[0.22, 0], [0.18, 0.25], [0.085, 0.38], [0.072, 1.55], [0.11, 1.62]], 8), {
    at: pt(PR, 0, PD),
    a: '#573673',
    b: '#361f4a',
    smooth: 36,
  })
  s.add('brass', turned([[0.13, 0], [0.15, 0.24], [0.18, 0.30], [0, 0.42]], 8), {
    at: pt(PR, 1.62, PD),
    a: '#d9a441',
    smooth: 36,
  })
  s.add('lamp', turned([[0.10, 0.04], [0.11, 0.20]], 8), {at: pt(PR, 1.64, PD), a: '#ffd666', k: [2.1], smooth: 36})

  // === DISTANT COVERED PLAZA SHOP FRONTS & GLOWING ARCHED WINDOWS (full left-to-right sweep!) ===
  const shops = [
    [-6.2, 8.6, 2.8, 3.4, '#362852'],
    [-3.6, 9.4, 2.8, 3.4, '#3d2c57'],
    [-0.8, 10.4, 2.8, 3.4, '#42305c'],
    [2.1, 9.8, 2.6, 3.4, '#3b2b54'],
    [4.4, 8.8, 2.4, 3.4, '#3f2e59'],
  ]
  for (const [sr, sd, sw, sh, sc] of shops) {
    s.add('paintedWood', block(sw, sh, 0.8, 0.04), {
      at: pt(sr, sh / 2, sd),
      turn: [0, FACE_YAW, 0],
      a: sc,
      b: '#241838',
      wear: 0.2,
    })
    for (const wx of [-0.55, 0.55]) {
      s.add('lamp', block(0.68, 0.92, 0.06, 0.015), {
        at: pt(sr + wx, 1.55, sd - 0.42),
        turn: [0, FACE_YAW, 0],
        a: '#ffb454',
        k: [1.45],
      })
      s.add('brass', block(0.76, 0.08, 0.12, 0.01), {
        at: pt(sr + wx, 2.05, sd - 0.45),
        turn: [0, FACE_YAW, 0],
        a: '#c98e3e',
      })
    }
  }

  // === DISTANT WONDER WHEEL SILHOUETTE AGAINST DUSK SKY ===
  const WR = 2.35
  const WY = 4.95
  const WD = 13.6
  s.add('brass', ring(1.85, 0.075, {n: 20, m: 6}), {
    at: pt(WR, WY, WD),
    turn: [0, FACE_YAW + 0.15, 0],
    a: '#a884c4',
    smooth: 36,
  })
  s.add('brass', ring(1.35, 0.045, {n: 16, m: 5}), {
    at: pt(WR, WY, WD),
    turn: [0, FACE_YAW + 0.15, 0],
    a: '#c49ee0',
    smooth: 36,
  })
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    s.add('steel', tube([pt(WR, WY, WD), pt(WR + Math.cos(a) * 1.85, WY + Math.sin(a) * 1.85, WD)], 0.028, {n: 4, steps: 2}), {
      a: '#8c6ca8',
    })
  }

  // === CHARMING ALIEN GUESTS STROLLING IN THE MID-GROUND ===
  alienGuest(s, -2.65, 5.55, '#a82838', '#d94448', '#5c4b75', 2)
  alienGuest(s, -2.35, 6.45, '#cfa042', '#ede0c4', '#72b89c', 2)
  alienGuest(s, 1.95, 6.85, '#47366e', '#c9447a', '#6b8ce0', 1)
  alienGuest(s, 3.20, 6.20, '#2a596e', '#a83459', '#52b894', 3)

  return {group: s.finish(), tick: () => {}}
}
