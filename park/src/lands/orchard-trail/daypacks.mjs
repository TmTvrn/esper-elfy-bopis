// The backpack nook on the Attic plaza (Ravine Club, Packier, ZipZap camp goods), and the daypack the orchard atrium shares.
import {PI, frame, FY, slab, plate, GOLD, AMB} from './camp-kit.mjs'
import {ctx, sin} from '../../core/scene-context.mjs'
import {orientation} from '../../core/orientation.mjs'

// ---------------------------------------------------------------------------------------------------------------------
// 126-128 PACKIER and 134-136 RAVINE CLUB daypack line, 153-154 ZIPZAP CAMP GOODS. A backpack nook on the Attic plaza just
//   south of the Mudberry yard, between the Ridge screen (x 20.6-21.25) and the Stem & Soil stone, opening north.
//   Plinth x 21.45-22.85, z 36.5-37.5: hero Ravine Club daypack on the upper step, a smaller rust pack and the Packier P pack
//   on the lower step. The pack front keeps #134's signature: a cobalt river that is also the zipper, from a dark arch to the pull.
//   The ZipZap fold-out campsite hangs on the east face of the Ridge screen (x 21.3, z 37.0-38.4, y +1.1..+2.0), facing east.
// ---------------------------------------------------------------------------------------------------------------------
// The #134 Ravine Club daypack, shared with the garden seat's trail-wall camp: body, lower pocket, olive base, handle, straps,
// side pockets, strata ridges, the cobalt river that is also the zipper (dark arch to pull) and the little river patch. s scales the pack;
// a is the plan yaw as sign() uses it (PI faces north, -PI/2 faces west).
export function daypack(x, y, z, s, c1, c2, c3, A = PI) {
  const {put, tube} = ctx,
    RIV = '#1f7ad8'
  const L = frame(x, y, z, A),
    W = (u, v) => 0.2 * s * Math.sqrt(Math.max(0, 1 - (u / (0.3 * s)) ** 2 - ((v - 0.5 * s) / (0.45 * s)) ** 2))
  put('round', ...L(0, 0.5 * s, 0), 0.3 * s, 0.45 * s, 0.2 * s, c1, 0, A, 0)
  put('round', ...L(0, 0.22 * s, 0.1 * s), 0.26 * s, 0.19 * s, 0.13 * s, c2, 0, A, 0)
  put('round', ...L(0, 0.07 * s, 0.02 * s), 0.28 * s, 0.08 * s, 0.19 * s, c3, 0, A, 0)
  tube([L(-0.08 * s, 0.9 * s, 0), L(-0.08 * s, 1.03 * s, 0), L(0.08 * s, 1.03 * s, 0), L(0.08 * s, 0.9 * s, 0)], 0.018 * s, c3, false, true)
  for (const k of [-1, 1]) {
    tube(
      [L(k * 0.13 * s, 0.85 * s, -0.15 * s), L(k * 0.2 * s, 0.5 * s, -0.27 * s), L(k * 0.12 * s, 0.1 * s, -0.17 * s)],
      0.022 * s,
      c3,
      false,
      true,
    )
    put('round', ...L(k * 0.3 * s, 0.27 * s, 0), 0.06 * s, 0.15 * s, 0.13 * s, c3, 0, A, 0)
  }
  for (const [v0, k] of [[0.74, 0], [0.58, 1], [0.4, 2]]) {
    const pts = []
    for (let i = 0; i <= 6; i++) {
      const u = (-0.24 + i * 0.08) * s,
        v = (v0 + 0.04 * sin(i * 1.1 + k * 2)) * s
      pts.push(L(u, v, W(u, v) + 0.01 * s))
    }
    tube(pts, 0.013 * s, k === 2 ? '#c0561f' : '#f08a3c', false, true)
  }
  const rv = [[-0.12, 0.83], [0.06, 0.73], [-0.09, 0.62], [0.08, 0.5], [0.15, 0.36], [0.2, 0.23]].map(([u, v]) => L(u * s, v * s, W(u * s, v * s) + 0.014 * s))
  tube(rv, 0.019 * s, RIV, false, true)
  put('round', ...L(-0.13 * s, 0.85 * s, W(-0.13 * s, 0.85 * s) + 0.01 * s), 0.045 * s, 0.05 * s, 0.01 * s, '#14142a', 0, A, 0) // the dark arch the river leaves
  put('box', ...L(0.2 * s, 0.2 * s, W(0.2 * s, 0.2 * s) + 0.025 * s), 0.03 * s, 0.055 * s, 0.012 * s, '#c9ccd2', 0, A, 0) // zipper pull
  tube(
    [L(0.2 * s, 0.19 * s, W(0.2 * s, 0.2 * s) + 0.03 * s), L(0.22 * s, 0.1 * s, W(0.2 * s, 0.2 * s) + 0.05 * s)],
    0.007 * s,
    '#efe0c0',
    false,
    true,
  )
  put('round', ...L(-0.08 * s, 0.12 * s, 0.19 * s), 0.05 * s, 0.03 * s, 0.01 * s, '#8a8a2a', 0, A, 0) // the little river patch
}

export function packs() {
  const {put, box, tube, beam, sign} = ctx,
    A = PI,
    F = frame(22.15, FY, 36.5, A)
  const OR = '#e8731f',
    RUST = '#9c3a20',
    OLIVE = '#6b6b2f',
    RIV = '#1f7ad8'
  // navy stand, canyon strata bands and the cobalt river down the back panel
  put('box', ...F(0, 1.3, 0.04), 1.4, 2.6, 0.08, '#1b2a4a', 0, A, 0)
  // polish3, grayscale: a pale sand canvas board and cream trim on the stand, behind the packs. The black-outlined cobalt P and the orange packs
  // were dark on dark navy; the pack colours are unchanged, only what they stand against is lighter.
  put('box', ...F(0, 0.87, 0.092), 1.3, 1.14, 0.02, '#e6dab4', 0, A, 0)
  put('box', ...F(0, 1.46, 0.1), 1.34, 0.03, 0.03, '#efe3c4', 0, A, 0)
  for (const sx of [-1, 1]) put('box', ...F(sx * 0.67, 0.87, 0.1), 0.03, 1.2, 0.03, '#efe3c4', 0, A, 0)
  const bands = [[2.3, '#e88a3c'], [2.12, '#d9702a'], [1.94, '#c0561f'], [1.76, RUST], [1.58, '#7a2a1c']]
  bands.forEach(([h, c], k) => {
    const top = []
    for (let i = 0; i <= 12; i++) top.push([-0.66 + i * 0.11, h + 0.07 * sin(i * 0.9 + k * 1.7)])
    slab([[-0.66, 1.45], [0.66, 1.45], ...top.slice().reverse()], 0.03, c, ...F(0, 0, 0.085 + 0.012 * k), A)
  })
  tube([F(0.3, 2.45, 0.14), F(0.05, 2.2, 0.14), F(0.3, 1.95, 0.14), F(-0.1, 1.7, 0.14), F(0.15, 1.5, 0.14)], 0.03, RIV, false, true)
  plate(
    'ravine-logo',
    512,
    200,
    (a, w, h) => {
      a.clearRect(0, 0, w, h)
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillStyle = '#e8731f'
      a.strokeStyle = '#7a2a1c'
      a.lineWidth = 8
      a.font = 'bold 120px Georgia, serif'
      a.strokeText('Ravine', w / 2, 80, 470)
      a.fillText('Ravine', w / 2, 80, 470)
      a.strokeStyle = RIV
      a.lineWidth = 14
      a.lineCap = 'round'
      a.beginPath()
      a.moveTo(40, 120)
      a.bezierCurveTo(150, 70, 250, 170, 330, 120)
      a.bezierCurveTo(400, 80, 440, 110, 480, 70)
      a.stroke()
      a.fillStyle = '#8a8a2a'
      a.strokeStyle = '#4a4a18'
      a.lineWidth = 6
      a.font = 'bold 66px Georgia, serif'
      a.strokeText('CLUB', w / 2, 160, 260)
      a.fillText('CLUB', w / 2, 160, 260)
    },
    ...F(0, 2.35, 0.125),
    1.3,
    0.5,
    A,
    0,
    true,
  )
  // stepped plinth in canyon sandstone
  put('box', ...F(0, 0.11, 0.55), 1.4, 0.22, 0.9, '#c0561f', 0, A, 0)
  put('box', ...F(0, 0.33, 0.45), 1.1, 0.22, 0.55, '#d9702a', 0, A, 0)
  put('box', ...F(0, 0.225, 1.01), 1.42, 0.03, 0.03, GOLD, 0, A, 0)
  daypack(...F(0, 0.44, 0.3), 1.0, OR, RUST, OLIVE)
  daypack(...F(-0.46, 0.22, 0.72), 0.55, RUST, '#7a2a1c', OLIVE)
  // Packier P pack: a cobalt P with a black outline, lime patch, orange strap and buckled pouch
  const P = frame(22.15 - 0.42, FY + 0.22, 36.5 + 0.72, A),
    sc = 0.85,
    [px, , pz] = P(0, 0, 0)
  const Po = [
    [-0.3, 0],
    [-0.02, 0],
    [-0.02, 0.3],
    [0.12, 0.3],
    [0.27, 0.38],
    [0.32, 0.55],
    [0.27, 0.72],
    [0.12, 0.8],
    [-0.22, 0.8],
    [-0.3, 0.74],
  ].map(([u, v]) => [u * sc, v * sc])
  const Ph = [[-0.02, 0.47], [0.08, 0.47], [0.14, 0.55], [0.08, 0.63], [-0.02, 0.63]].map(([u, v]) => [u * sc, v * sc])
  slab(
    Po.map(([u, v]) => [u * 1.09, v * 1.05 - 0.02]),
    0.12,
    '#151518',
    px,
    FY + 0.22,
    pz,
    A,
    Ph.map(([u, v]) => [u * 0.9, v]).reverse(),
  )
  slab(Po, 0.13, '#1f3fd6', px, FY + 0.22, pz, A, Ph.slice().reverse())
  put('tri', ...P(0.15, 0.64, 0.135), 0.12, 0.08, 0.01, '#c8f03a', 0, A, 0.3)
  box(...P(-0.44 * sc, 0.12, 0.06), 0.2, 0.17, 0.06, '#ff7a1a', 0, A, 0)
  for (const du of [-0.04, 0.04]) box(...P(-0.44 * sc + du, 0.15, 0.1), 0.022, 0.05, 0.012, '#151518', 0, A, 0)
  tube([P(-0.44 * sc, 0.2, 0.07), P(-0.4 * sc, 0.5, 0.08), P(-0.14 * sc, 0.52, 0.1), P(0, 0.6, 0.12)], 0.014, '#ff7a1a', false, true)
  box(...P(-0.03, 0.34 * sc, 0.12), 0.05, 0.05, 0.012, '#151518', 0, A, 0)
  plate(
    'packier-name',
    256,
    110,
    (a, w, h) => {
      a.fillStyle = '#ff7a1a'
      a.fillRect(0, 0, w, h)
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.font = 'bold 66px Georgia, serif'
      ;[
        ['P', '#1f3fd6'],
        ['a', '#7a3fd0'],
        ['c', '#2fa84f'],
        ['k', '#f7c21e'],
        ['i', '#d93a8f'],
        ['e', '#1f3fd6'],
        ['r', '#2fa84f'],
      ].forEach(([ch, c], i) => {
        a.fillStyle = c
        a.strokeStyle = '#151518'
        a.lineWidth = 5
        a.strokeText(ch, 28 + i * 33, 56)
        a.fillText(ch, 28 + i * 33, 56)
      })
    },
    ...P(0.1, 0.045, 0.2),
    0.4,
    0.17,
    A,
    -0.5,
  )
  sign('Ravine Club daypacks · Packier', ...F(0, 0.1, 1.03), 1.3, 0.14, '#2a1a3d', A, '#ffe9a8')

  // ---- #153-154 ZipZap fold-out campsite: a navy pouch opened flat like a book, with a zip border, olive carry loops,
  //      a quilted tent, orange sleeping bag, olive bottle, brass compass, three stitched trails, ring trees, a stone arch and pods.
  const Z = frame(21.3, FY + 1.55, 37.7, PI / 2),
    ZA = PI / 2,
    Zp = (k, u, v, w, rx, ry, rz, c, lit = false, rot = 0) => put(k, ...Z(u, v, w), rx, ry, rz, c, 0, ZA, rot, lit)
  Zp('box', 0, 0, 0.005, 1.62, 1.12, 0.02, '#efe3c4') // cream mat behind the navy pouch (grayscale edge)
  Zp('box', 0, 0, 0.02, 1.5, 1.0, 0.04, '#1b2a4a')
  for (const [u, v, w, h] of [[-0.7, 0, 0.02, 0.9], [0.7, 0, 0.02, 0.9]])
    Zp('box', u, v, 0.04, 0.025, h, 0.01, '#efe3c4')
  beam(Z(-0.72, 0.46, 0.045), Z(0.72, 0.46, 0.045), 0.008, '#efe3c4')
  beam(Z(-0.72, -0.46, 0.045), Z(0.72, -0.46, 0.045), 0.008, '#efe3c4')
  Zp('box', 0, 0, 0.045, 0.012, 0.9, 0.01, '#efe3c4') // zip border in cream (was near-black)
  for (const s of [-1, 1]) {
    tube([Z(s * 0.75, 0.3, 0.02), Z(s * 0.88, 0.2, 0.02), Z(s * 0.88, -0.2, 0.02), Z(s * 0.75, -0.3, 0.02)], 0.03, '#7f8a35', false, true)
    Zp('box', s * 0.75, 0.38, 0.05, 0.05, 0.08, 0.02, '#ff7a1a')
  }
  Zp('round', -0.5, 0.04, 0.08, 0.1, 0.25, 0.05, '#f0742a', false, -0.55)
  Zp('round', -0.62, 0.22, 0.09, 0.075, 0.08, 0.045, '#2a62d0') // sleeping bag and blue hood
  Zp('tri', -0.2, 0.12, 0.12, 0.34, 0.24, 0.24, '#1f3f8a')
  Zp('tri', -0.2, 0.12, 0.2, 0.22, 0.17, 0.02, '#efe3c4') // tent: navy roof, cream front
  Zp('post', -0.66, -0.12, 0.08, 0.045, 0.2, 0.045, '#6b7f2a')
  Zp('box', -0.66, -0.14, 0.12, 0.04, 0.05, 0.01, '#ff7a1a') // bottle
  const disc = orientation([0, 0, 1], [1, 0, 0]) // discs standing on the board, facing east
  put('post', ...Z(-0.42, -0.3, 0.07), 0.09, 0.02, 0.09, '#d9a93c', disc)
  put('post', ...Z(-0.42, -0.3, 0.082), 0.075, 0.012, 0.075, '#efe3c4', disc)
  Zp('box', -0.42, -0.3, 0.09, 0.012, 0.07, 0.01, '#d93a2a', false, 0.6) // compass
  tube([Z(-0.5, -0.38, 0.07), Z(-0.56, -0.46, 0.08), Z(-0.62, -0.42, 0.08)], 0.01, '#ff7a1a', false, true)
  for (const [c, pts] of [
    ['#f7c21e', [[-0.36, -0.28], [-0.2, -0.2], [-0.05, -0.12], [0.1, 0.05], [0.26, 0.18]]],
    ['#2a7fd6', [[-0.34, -0.31], [-0.1, -0.28], [0.05, -0.2], [0.2, -0.08], [0.42, 0.0]]],
    ['#ff7a1a', [[-0.34, -0.34], [-0.1, -0.36], [0.1, -0.3], [0.28, -0.22], [0.4, -0.2]]],
  ])
    tube(
      pts.map(([u, v]) => Z(u, v, 0.055)),
      0.009,
      c,
      false,
      true,
    ) // stitched trails
  for (const [u, v] of [[0.3, 0.3], [0.43, 0.34], [0.54, 0.27], [0.42, 0.2]]) {
    put('post', ...Z(u, v, 0.06), 0.075, 0.025, 0.075, '#6b7f2a', disc)
    put('seed', ...Z(u, v, 0.075), 0.03, 0.03, 0.02, AMB, 0, ZA, 0, true)
  } // ring trees with amber beads
  Zp('half', 0.38, -0.04, 0.07, 0.28, 0.28, 0.05, '#8a8a92')
  Zp('half', 0.38, -0.04, 0.09, 0.15, 0.15, 0.05, '#1b2a4a') // stone arch
  for (const [u, v, r] of [[0.2, -0.25, 0.4], [0.34, -0.27, 0], [0.48, -0.24, -0.4]]) {
    Zp('round', u, v, 0.08, 0.07, 0.055, 0.03, '#f0742a', false, r)
    Zp('seed', u, v, 0.1, 0.02, 0.02, 0.015, '#efe3c4')
  } // orange pods with cream beads
  plate(
    'zipzap-name',
    512,
    170,
    (a, w, h) => {
      a.fillStyle = 'rgba(0,0,0,0)'
      a.clearRect(0, 0, w, h)
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.font = 'bold 120px Georgia, serif'
      ;[
        ['Z', '#f0742a'],
        ['i', '#2a62d0'],
        ['p', '#f7c21e'],
        ['Z', '#2fa84f'],
        ['a', '#f0742a'],
        ['p', '#2a62d0'],
      ].forEach(([ch, c], i) => {
        a.fillStyle = c
        a.strokeStyle = '#14201a'
        a.lineWidth = 8
        a.strokeText(ch, 56 + i * 80, 66)
        a.fillText(ch, 56 + i * 80, 66)
      })
      a.fillStyle = '#e8e1c8'
      a.fillRect(120, 118, 280, 42)
      a.fillStyle = '#14201a'
      a.font = 'bold 30px sans-serif'
      a.fillText('CAMP GOODS', w / 2, 140)
    },
    ...Z(0, 0.68, 0.03),
    0.9,
    0.3,
    ZA,
    0,
    true,
  )
}
