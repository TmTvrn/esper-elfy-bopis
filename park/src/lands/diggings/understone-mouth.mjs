// The rock lip and south jamb of the Understone mouth, its outer layer of ledges and boulders, the hidden-workshop badge on
// the roof face and the warm night lamps. The badge is an original shield: no lettering or mark from any reference.
import * as T from 'three'
import {V, ctx} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {Y0, ROCK2, UNDER, CLEFT, pool, disc} from './understone-kit.mjs'

const PI = Math.PI

// The badge: an original tall shield (chamfered shoulders, like the reference's outline) holding a layered rock arch, a lit
// segmented door with four amber slots, and two lamps. No mountains, trees or garage lettering; the words are our own.
let badgeMat

function badge() {
  if (badgeMat) return badgeMat
  const W = 512,
    H = 640,
    cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const a = cv.getContext('2d')
  const shield = (ins, col) => {
    a.fillStyle = col
    a.beginPath()
    a.moveTo(ins + 70, ins)
    a.lineTo(W - ins - 70, ins)
    a.lineTo(W - ins, ins + 90)
    a.lineTo(W - ins, H - ins - 120)
    a.lineTo(W / 2 + ins * 0.4, H - ins)
    a.lineTo(W / 2 - ins * 0.4, H - ins)
    a.lineTo(ins, H - ins - 120)
    a.lineTo(ins, ins + 90)
    a.closePath()
    a.fill()
  }
  a.clearRect(0, 0, W, H)
  shield(6, '#efe0c0')
  shield(26, '#15172b')
  // sky-less cave scene: warm back wall and the lit door
  a.save()
  a.beginPath()
  a.moveTo(70, 150)
  a.lineTo(W - 70, 150)
  a.lineTo(W - 70, 420)
  a.lineTo(70, 420)
  a.closePath()
  a.clip()
  a.fillStyle = '#3a2a3e'
  a.fillRect(60, 140, W - 120, 290)
  a.fillStyle = '#e6a45c'
  a.fillRect(150, 250, 212, 170) // glowing door
  a.fillStyle = '#fff0c2'
  for (let i = 0; i < 4; i++) a.fillRect(160 + i * 50, 262, 42, 26) // four slim amber slots
  a.fillStyle = '#b9763c'
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) a.fillRect(160 + c * 50, 298 + r * 40, 42, 32)
  // layered rock arch: stacked slabs leaning inwards
  const slab = (x, y, w, h, c, sk) => {
    a.fillStyle = c
    a.beginPath()
    a.moveTo(x, y + h)
    a.lineTo(x + sk, y)
    a.lineTo(x + w + sk, y)
    a.lineTo(x + w, y + h)
    a.closePath()
    a.fill()
  }
  const L = ['#2a2740', '#3a3552', '#4b4466', '#5b527a']
  for (let i = 0; i < 5; i++) {
    slab(78 + i * 14, 372 - i * 58, 70, 58, L[i % 4], -10)
    slab(W - 78 - i * 14 - 70, 372 - i * 58, 70, 58, L[(i + 2) % 4], 10)
  }
  for (let i = 0; i < 4; i++) slab(150 + i * 8, 160 + i * 14, 212 - i * 16, 50, L[(i + 1) % 4], 0)
  a.restore()
  // lamps
  for (const x of [112, 400]) {
    a.fillStyle = '#0c0c14'
    a.fillRect(x - 4, 236, 8, 26)
    a.beginPath()
    a.moveTo(x - 22, 262)
    a.lineTo(x + 22, 262)
    a.lineTo(x + 10, 240)
    a.lineTo(x - 10, 240)
    a.closePath()
    a.fill()
    a.fillStyle = '#ffd27a'
    a.beginPath()
    a.arc(x, 268, 9, 0, PI * 2)
    a.fill()
  }
  // our own lettering, kept small
  a.fillStyle = '#efe0c0'
  a.textAlign = 'center'
  a.font = 'bold 58px sans-serif'
  a.fillText('CLEFT BENCH', W / 2, 482, 420)
  a.fillStyle = '#e6762f'
  a.fillRect(70, 498, 90, 5)
  a.fillRect(W - 160, 498, 90, 5)
  a.fillStyle = '#ffcf86'
  a.font = 'bold 26px sans-serif'
  a.fillText('WORK ROOM · UNDER THE LIP', W / 2, 540, 400)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return (badgeMat = new T.MeshBasicMaterial({map: t, transparent: true, side: T.DoubleSide}))
}

export function buildJambAndRoof(cave) {
  const {put} = ctx
  const {B, slab, seam, rock} = cave
  // ===== South jamb: x -7 to -1, z 56.15 to 56.98, six strata up to the roof at y 2.80 (west faces step out as they rise).
  const T_ = [0.5, 0.4, 0.55, 0.35, 0.5, 0.42]
  const WEST = [-5.6, -5.9, -5.7, -6.2, -6.0, -6.4]
  let y = Y0
  T_.forEach((t, i) => {
    slab(WEST[i], -1.0, 56.15, 56.68 - randomAt(i) * 0.025, y, t, rock(i), 0.018)
    seam(WEST[i], -1.0, 56.15, 56.71, y + t)
    y += t
  })
  // toe boulders break up the foot
  for (const [x, z, r, h] of [[-6.1, 56.62, 0.62, 0.34], [-5.2, 56.6, 0.4, 0.24], [-3.0, 56.64, 0.3, 0.22], [-6.4, 56.68, 0.28, 0.2]])
    put('stone', x, Y0 + h * 0.55, z, r, h, r * 0.85, rock(Math.floor(x * 9)), randomAt(x) * 0.5, randomAt(z) * 3, randomAt(x + z) * 0.4)

  // ===== Roof (the lip): west of the screen it reaches z 61.5 so it swallows the SD/E run; east of the screen it stays at z 60.
  // Bottom of the lowest layer is y 2.80 and nothing hangs lower than 2.62 over the lane.
  const R = [[2.8, 0.4, -6.8, -1.0], [3.2, 0.42, -6.5, -1.5], [3.62, 0.43, -6.1, -2.6], [4.05, 0.42, -5.5, -3.6]]
  R.forEach(([ry, t, xw, xe], i) => {
    const zs = [[56.15, 57.6], [57.6, 59.3], [59.3, 61.3 + i * 0.14]]
    zs.forEach(([za, zb], k) => {
      const wx = k === 1 ? (i === 0 ? -6.8 : -6.5) : xw - (randomAt(i * 5 + k) - 0.5) * 0.7 // each segment juts out by a different amount: ragged front edge
      slab(wx, -4.1, za, zb, ry, t, rock(i + 20 + k))
      seam(wx, -4.1, za, zb, ry + t)
    })
    slab(-4.15, xe, 56.15, 60.0, ry, t, rock(i + 30)) // east half, over the lobby, closed by the screen
    seam(-4.15, xe, 56.15, 60.0, ry + t)
  })
  // crest boulders along the top, kept under the S5 ceiling (5.1)
  for (const [x, z, rx, ry2, rz, h] of [
    [-4.8, 58.3, 0.95, 0.42, 1.1, 0.38],
    [-5.0, 60.4, 0.7, 0.35, 0.9, 0.3],
    [-3.6, 57.4, 0.8, 0.3, 0.8, 0.28],
    [-4.0, 60.6, 0.55, 0.4, 0.7, 0.5],
  ])
    put('stone', x, 4.47 + ry2 * 0.3, z, rx, ry2, rz, rock(Math.floor(z * 5)), 0.1, randomAt(x) * 3, 0.1)
  // underside: dark, so the lit lamps and slots read against it
  B(-3.9, 2.785, 58.1, 5.8, 0.03, 3.8, UNDER)
}

export function buildEmblem(cave) {
  const {groups} = ctx
  const {B} = cave
  // ===== Emblem: slab frame on the roof face, original badge on it, two lit slots below as eye-lamps.
  B(-6.51, 3.85, 58.5, 0.06, 1.42, 1.28, '#1a1726') // dark frame flush with the rock face (x -6.50)
  B(-6.53, 3.85, 58.5, 0.02, 1.3, 1.16, '#e6a45c', 0, 0, 0, true) // warm halo behind the badge
  const bd = new T.Mesh(new T.PlaneGeometry(0.9, 1.12), badge())
  bd.position.copy(V(-6.555, 3.85, 58.5))
  bd.rotation.y = -PI / 2
  groups.cave0.add(bd)
}

export function buildOuterStrata(cave) {
  const {put} = ctx
  const {B, nextStratum} = cave
  // ===== Second geological layer (N10): stepped outer basalt/limestone strata ledges, recessed shadow clefts, and grounded
  // base boulders framing the Understone threshold from standing & cart eye while keeping LANE [57.0, 60.0], clear headroom
  // (>= 2.54 m existing lintel / new overhead y >= 2.68 -> >= 2.60 m clear), SD/E (x -5.2..-4.6, z 59.25..61.25),
  // S4 (z <= 56.0), Bolt Crew (z >= 60.43), and the Fossil Dig excavator skull (x -8.85..-6.20, y 3.50..5.20, z 61.50..64.10) completely clear.
  const cleft = (x0, x1, z0, z1, y, t = 0.08) => B((x0 + x1) / 2, y + t / 2, (z0 + z1) / 2, x1 - x0, t, z1 - z0, CLEFT)
  const ledge = (x0, x1, z0, z1, y, t, col, tilt = 0.014) => {
    const j = nextStratum()
    B(
      (x0 + x1) / 2,
      y + t / 2,
      (z0 + z1) / 2,
      x1 - x0,
      t,
      z1 - z0,
      col,
      (randomAt(j) - 0.5) * tilt,
      (randomAt(j + 5) - 0.5) * tilt * 1.2,
      (randomAt(j + 11) - 0.5) * tilt,
      false,
    )
  }
  const boulder = (x, z, rx, ry, rz, col, seed = 0) => {
    put(
      'stone',
      x,
      Y0 + ry * 0.56,
      z,
      rx,
      ry,
      rz,
      col,
      (randomAt(seed + 1) - 0.5) * 0.32,
      randomAt(seed + 2) * PI * 2,
      (randomAt(seed + 3) - 0.5) * 0.28,
    )
  }

  // N10.1 South outer buttress cheek (x -7.08..-5.88, z 56.06..56.90): staggered against inner south jamb, recessed around barn lamp (-6.1, 2.28, 56.78)
  ledge(-7.08, -5.88, 56.08, 56.86, Y0, 0.36, ROCK2[0]) // basalt foot plinth
  cleft(-6.92, -5.92, 56.14, 56.78, 0.44, 0.08)
  ledge(-6.98, -5.88, 56.06, 56.9, 0.52, 0.28, ROCK2[3]) // cantilevered limestone shelf (cart eye)
  ledge(-6.78, -5.88, 56.08, 56.86, 0.8, 0.52, ROCK2[1])
  cleft(-6.66, -5.92, 56.14, 56.76, 1.32, 0.08)
  ledge(-6.88, -5.9, 56.06, 56.9, 1.4, 0.26, ROCK2[4]) // pale weathered limestone cornice
  ledge(-6.74, -5.9, 56.08, 56.84, 1.66, 0.36, ROCK2[2])
  ledge(-6.82, -6.34, 56.08, 56.84, 2.02, 0.44, ROCK2[0]) // lamp alcove west cheek (clears dome at x -6.29)
  cleft(-6.86, -5.92, 56.14, 56.76, 2.46, 0.08)
  ledge(-7.02, -5.9, 56.06, 56.9, 2.54, 0.28, ROCK2[3]) // corbelled limestone shoulder into roof arch

  // N10.2 South inner tunnel cheek: mineral-pocket geological frame, main arch pier (x -4.0), and east mouth pier (x -1.2)
  ledge(-5.88, -4.06, 56.5, 56.88, Y0, 0.26, ROCK2[0]) // basal plinth under mineral pocket #1 (y < 0.57)
  cleft(-5.84, -4.1, 56.56, 56.8, 0.34, 0.06)
  ledge(-5.86, -4.08, 56.52, 56.89, 0.4, 0.14, ROCK2[3])
  cleft(-5.86, -4.08, 56.56, 56.8, 2.28, 0.08) // upper brow over mineral pocket #1 (y > 2.21)
  ledge(-5.9, -4.05, 56.5, 56.89, 2.36, 0.24, ROCK2[4])
  ledge(-5.88, -4.06, 56.52, 56.86, 2.6, 0.18, ROCK2[1])
  // South main arch pier directly anchoring the screen-seam lintel (clears tool board at z 57.02 and LANE >= 57.0)
  ledge(-4.14, -3.64, 56.12, 56.9, Y0, 0.5, ROCK2[0])
  cleft(-4.08, -3.7, 56.18, 56.8, 0.58, 0.08)
  ledge(-4.12, -3.66, 56.1, 56.9, 0.66, 0.34, ROCK2[3])
  ledge(-4.1, -3.68, 56.12, 56.87, 1.0, 0.68, ROCK2[1])
  cleft(-4.06, -3.72, 56.18, 56.8, 1.68, 0.08)
  ledge(-4.14, -3.66, 56.1, 56.9, 1.76, 0.32, ROCK2[4])
  ledge(-4.16, -3.64, 56.12, 56.9, 2.08, 0.7, ROCK2[2])
  ledge(-4.4, -3.72, 56.6, 56.91, 2.48, 0.3, ROCK2[0], 0) // corbelled arch bracket under lintel
  // Upper transition band above tool board + east mouth south pier (east of bench x <= -1.55)
  cleft(-3.68, -1.45, 56.52, 56.8, 2.34, 0.07)
  ledge(-3.68, -1.45, 56.46, 56.9, 2.41, 0.25, ROCK2[3])
  ledge(-3.68, -1.45, 56.48, 56.86, 2.66, 0.12, ROCK2[0])
  ledge(-1.48, -0.98, 56.12, 56.9, Y0, 0.56, ROCK2[0])
  cleft(-1.44, -1.02, 56.18, 56.8, 0.64, 0.08)
  ledge(-1.46, -0.98, 56.1, 56.9, 0.72, 0.32, ROCK2[3])
  ledge(-1.44, -1.0, 56.12, 56.86, 1.04, 0.74, ROCK2[1])
  cleft(-1.42, -1.02, 56.18, 56.8, 1.78, 0.08)
  ledge(-1.48, -0.98, 56.1, 56.9, 1.86, 0.3, ROCK2[4])
  ledge(-1.48, -0.96, 56.12, 56.9, 2.16, 0.62, ROCK2[2])

  // N10.3 North main arch pier & screen-edge wrap (x -4.54..-3.72, z 60.015..61.34): clears LANE <= 60.0, SD/E <= -4.60, Bolt Crew >= 60.43
  const northPier = [
    [Y0, 0.56, ROCK2[0], 0],
    [0.64, 0.08, null, 1],
    [0.72, 0.32, ROCK2[4], 0],
    [1.04, 0.68, ROCK2[1], 0],
    [1.72, 0.08, null, 1],
    [1.8, 0.32, ROCK2[3], 0],
    [2.12, 0.7, ROCK2[2], 0],
  ]
  for (const [yp, t, col, isCleft] of northPier) {
    if (isCleft) {
      cleft(-4.48, -4.1, 60.12, 61.28, yp, t)
      cleft(-4.1, -3.78, 60.06, 60.35, yp, t)
    } else {
      ledge(-4.54, -4.1, 60.06, 61.34, yp, t, col, 0.012) // west of screen, east of SD/E (-4.60)
      ledge(-4.14, -3.72, 60.015, 60.38, yp, t, col, 0) // screen-edge return collar (zero z-fight, clears Bolt Crew)
    }
  }
  ledge(-4.4, -3.74, 60.05, 60.38, 2.48, 0.3, ROCK2[0], 0) // north corbelled arch bracket under lintel
  // Upper screen-edge rock cap tying north arch pier into upper roof mass (below S5 ceiling 5.1)
  cleft(-4.12, -3.78, 60.06, 60.34, 2.82, 0.08)
  ledge(-4.14, -3.74, 60.015, 60.36, 2.9, 0.36, ROCK2[4], 0)
  ledge(-4.14, -3.76, 60.02, 60.36, 3.26, 0.54, ROCK2[1], 0)
  cleft(-4.12, -3.78, 60.06, 60.34, 3.8, 0.08)
  ledge(-4.14, -3.74, 60.015, 60.36, 3.88, 0.58, ROCK2[3], 0)

  // N10.4 North cliff staggered outer layer (z 61.38..65.20): lower buttresses x >= -5.62 (below y 2.76), upper ledges x >= -4.88 (clears skull)
  for (const [za, zb, xw] of [[61.38, 62.66, -5.62], [63.42, 64.18, -5.52]]) {
    // brackets existing leaning slabs at z 63.0 and 64.5
    ledge(xw, -4.72, za, zb, Y0, 0.42, ROCK2[0])
    cleft(xw + 0.12, -4.72, za + 0.04, zb - 0.04, 0.5, 0.08)
    ledge(xw - 0.04, -4.72, za, zb, 0.58, 0.28, ROCK2[3])
    ledge(xw + 0.1, -4.72, za, zb, 0.86, 0.68, ROCK2[1])
    cleft(xw + 0.18, -4.72, za + 0.04, zb - 0.04, 1.54, 0.08)
    ledge(xw + 0.02, -4.72, za, zb, 1.62, 0.28, ROCK2[4])
    ledge(xw + 0.14, -4.72, za, zb, 1.9, 0.48, ROCK2[2])
    cleft(xw + 0.2, -4.72, za + 0.04, zb - 0.04, 2.38, 0.08)
    ledge(xw + 0.06, -4.72, za, zb, 2.46, 0.3, ROCK2[0])
  }
  cleft(-4.84, -4.12, 63.35, 64.8, 3.02, 0.08) // upper north cliff ledges: strictly east of -4.90, proud north of inner z1
  ledge(-4.9, -4.12, 63.25, 64.95, 3.1, 0.26, ROCK2[4])
  cleft(-4.84, -4.12, 61.42, 64.35, 4.06, 0.08) // crown step above existing upper stratum (y 4.06)
  ledge(-4.9, -4.12, 61.38, 64.45, 4.14, 0.28, ROCK2[3])
  ledge(-4.84, -4.12, 61.38, 63.95, 4.42, 0.26, ROCK2[1])

  // N10.5 Portal overhanging brow, badge niche & east ceiling threshold (overhead over LANE strictly y >= 2.68 -> >= 2.60 m clear)
  // South flank beside badge (z <= 57.76)
  ledge(-7.1, -5.6, 56.08, 57.74, 2.82, 0.28, ROCK2[0])
  cleft(-6.96, -5.65, 56.14, 57.68, 3.1, 0.09)
  ledge(-7.06, -5.2, 56.06, 57.76, 3.19, 0.29, ROCK2[4])
  ledge(-6.72, -4.85, 56.1, 57.74, 3.48, 0.46, ROCK2[1])
  cleft(-6.58, -4.9, 56.16, 57.68, 3.94, 0.09)
  ledge(-6.68, -4.4, 56.08, 57.76, 4.03, 0.31, ROCK2[3])
  // North flank beside badge (z 59.24..61.26 below y 3.48, z <= 61.10 above -> clears skull at z >= 61.50)
  ledge(-7.02, -5.3, 59.24, 61.26, 2.82, 0.28, ROCK2[0])
  cleft(-6.88, -5.35, 59.28, 61.18, 3.1, 0.09)
  ledge(-6.96, -5.05, 59.24, 61.22, 3.19, 0.29, ROCK2[4])
  ledge(-6.55, -4.75, 59.24, 61.1, 3.48, 0.46, ROCK2[1])
  cleft(-6.42, -4.8, 59.28, 61.02, 3.94, 0.09)
  ledge(-6.48, -4.4, 59.24, 61.1, 4.03, 0.31, ROCK2[3])
  // Sculpted sill brow directly under the badge (y 2.76..3.06, clears north lamp at x -6.2, z 59.7 and badge y >= 3.14)
  cleft(-6.92, -6.56, 57.78, 59.22, 2.76, 0.06)
  ledge(-7.05, -6.54, 57.74, 59.26, 2.82, 0.24, ROCK2[3], 0.01)
  // Crown cornice above the badge (y 4.56..4.90, strictly under S5 ceiling 5.10)
  cleft(-6.1, -4.18, 56.55, 60.75, 4.56, 0.08)
  ledge(-6.28, -4.08, 56.45, 60.85, 4.64, 0.26, ROCK2[4], 0.01)
  // Stepped soffit arch ribs inside the tunnel (y >= 2.68 -> >= 2.60 m clear above Y0, visible from standing & cart artCave)
  cleft(-3.76, -3.7, 56.2, 60.28, 2.7, 0.08)
  ledge(-3.7, -3.36, 56.12, 60.36, 2.69, 0.1, ROCK2[3], 0) // main inner arch rib behind glowing lintel slots
  cleft(-2.46, -2.41, 56.22, 60.22, 2.71, 0.07)
  ledge(-2.41, -2.12, 56.14, 60.28, 2.7, 0.09, ROCK2[1], 0) // mid-tunnel stepped soffit rib
  // Stepped east exit brow protruding cleanly past x -1.0 into Understone (y >= 2.68)
  ledge(-1.32, -0.82, 56.12, 60.36, 2.68, 0.36, ROCK2[0], 0) // east threshold soffit lip (y 2.68..3.04)
  cleft(-1.42, -0.9, 56.18, 60.28, 3.04, 0.08)
  ledge(-1.48, -0.78, 56.1, 60.38, 3.12, 0.3, ROCK2[4], 0) // cantilevered east limestone arch cornice
  ledge(-1.58, -1.02, 56.12, 60.32, 3.42, 0.38, ROCK2[1], 0.01)

  // N10.6 East fin north-east buttress (z >= 60.12: clears LANE <= 60.0 and Amber Forge z <= 58.8) & grounded base boulders
  ledge(-1.18, -0.66, 60.16, 60.86, Y0, 0.64, ROCK2[0])
  cleft(-1.14, -0.72, 60.2, 60.8, 0.72, 0.08)
  ledge(-1.2, -0.64, 60.14, 60.88, 0.8, 0.32, ROCK2[3])
  ledge(-1.16, -0.68, 60.16, 60.84, 1.12, 0.8, ROCK2[1])
  cleft(-1.12, -0.72, 60.2, 60.78, 1.92, 0.08)
  ledge(-1.22, -0.66, 60.12, 60.86, 2.0, 0.82, ROCK2[2])
  // Grounded base boulders: every south stone obeys z + max(rx,rz) <= 56.90 & z - max(rx,rz) >= 56.06;
  // every north/east stone obeys z - max(rx,rz) >= 60.08 and clears SD/E, Bolt Crew, Amber Forge, and skull.
  const baseBoulders = [
    // South outer buttress, under-pocket talus, south arch pier & east mouth foot
    [-7.02, 56.48, 0.42, 0.46, 0.36, ROCK2[0]],
    [-6.62, 56.56, 0.34, 0.32, 0.3, ROCK2[3]],
    [-5.96, 56.6, 0.3, 0.38, 0.28, ROCK2[1]],
    [-5.48, 56.66, 0.24, 0.24, 0.22, ROCK2[0]],
    [-4.46, 56.64, 0.26, 0.28, 0.24, ROCK2[2]],
    [-3.94, 56.58, 0.32, 0.42, 0.28, ROCK2[0]],
    [-3.62, 56.64, 0.24, 0.28, 0.22, ROCK2[3]],
    [-1.24, 56.56, 0.34, 0.4, 0.3, ROCK2[0]],
    [-0.92, 56.62, 0.26, 0.26, 0.22, ROCK2[3]],
    // North arch pier foot (between SD/E x <= -4.60 and Bolt Crew z >= 60.43)
    [-4.34, 60.34, 0.22, 0.34, 0.22, ROCK2[0]],
    [-4.3, 60.88, 0.24, 0.42, 0.24, ROCK2[3]],
    [-3.9, 60.24, 0.16, 0.26, 0.14, ROCK2[1]],
    // North cliff outer talus (z_min >= 61.40, x_min >= -5.98, y_top <= 0.85 << skull 3.50)
    [-5.52, 61.82, 0.42, 0.48, 0.38, ROCK2[0]],
    [-5.64, 62.66, 0.34, 0.34, 0.32, ROCK2[3]],
    [-5.48, 63.76, 0.38, 0.44, 0.34, ROCK2[1]],
    [-5.36, 65.1, 0.36, 0.38, 0.32, ROCK2[2]],
    [-5.18, 66.08, 0.32, 0.3, 0.28, ROCK2[0]],
    // East fin north-east grounding boulders (z_min >= 60.30)
    [-0.62, 60.62, 0.26, 0.34, 0.24, ROCK2[0]],
    [-1.26, 60.52, 0.22, 0.26, 0.2, ROCK2[3]],
  ]
  baseBoulders.forEach(([bx, bz, rx, ry, rz, col], i) => boulder(bx, bz, rx, ry, rz, col, 100 + i * 7))
  // Upper crown limestone accent boulders (y_top <= 5.00 < S5 ceiling 5.10, clear of skull)
  for (const [bx, by, bz, rx, ry, rz, col, ry2] of [
    [-5.75, 4.78, 57.15, 0.58, 0.22, 0.52, ROCK2[3], 1.1],
    [-5.45, 4.76, 60.05, 0.52, 0.2, 0.48, ROCK2[4], 2.4],
    [-4.45, 4.72, 56.95, 0.48, 0.24, 0.44, ROCK2[0], 0.6],
  ])
    put('stone', bx, by, bz, rx, ry, rz, col, 0.06, ry2, -0.05)
}

export function buildNightLamps(cave) {
  const {group, groups} = ctx
  // ===== Night: warm pools and three small point lights, shown with the Night button (shared level 0 group).
  group('night0')
  const nightG = groups.night0
  const spill = (x, y, z, r, rot) => {
    const m = new T.Mesh(disc, pool())
    m.rotation.x = -PI / 2
    m.position.copy(V(x, y, z))
    m.scale.setScalar(r)
    nightG.add(m)
  }
  spill(-8.0, 0.14, 58.3, 2.6)
  spill(-5.8, 0.14, 58.4, 2.4)
  spill(-2.7, 0.14, 58.4, 2.2)
  for (const [x, h, zz, p, rng] of [[-6.1, 2.2, 57.8, 10, 8], [-2.1, 2.0, 57.6, 9, 7], [-7.8, 1.3, 58.4, 7, 7]]) {
    const l = new T.PointLight('#ffb870', p, rng, 2)
    l.position.copy(V(x, h, zz))
    nightG.add(l)
  }
  group('cave0')
}
