import {limb} from 'parts'

const SAND = '#e6b87a'
const SAND_SH = '#c79354'
const SAND_HI = '#f5cfa0'
const SAND_IN = '#7d562b'
const MOAT = '#5cc4d1'
const SHELL = '#d9c5e8'
const SHELL_HI = '#f5edf7'
const FLAG = '#eb594b'
const POLE = '#594230'
const PAIL = '#2ec2a8'
const PAIL_RIM = '#faf5e8'
const SPADE = '#eb594b'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

function crenelTower(b, x, z, r, h, crenels = 6, winAngle = 0) {
  b.cyl(r * 1.12, h, x, h * 0.5, z, {r2: r, n: 8, c: [SAND_SH, SAND]})
  b.cyl(r * 1.10, 0.09, x, h - 0.02, z, {r2: r * 1.14, n: 8, c: SAND_HI})
  for (let i = 0; i < crenels; i++) {
    const a = (i / crenels) * Math.PI * 2
    b.box(r * 0.42, 0.12, r * 0.28, x + Math.cos(a) * r * 0.92, h + 0.08, z + Math.sin(a) * r * 0.92, {c: SAND_HI, ry: -a})
  }
  const wx = x + Math.sin(winAngle) * (r * 0.96)
  const wz = z - Math.cos(winAngle) * (r * 0.96)
  b.box(0.11, 0.24, 0.06, wx, h * 0.62, wz, {c: SAND_IN, ry: winAngle})
}

function gateShell(b, x, y, z, turn = 0) {
  b.at(x, y, z, turn, () => {
    b.box(0.14, 0.04, 0.10, 0, 0.02, 0, {c: SHELL})
    for (const a of [-0.45, 0, 0.45]) {
      b.box(0.055, 0.14, 0.055, Math.sin(a) * 0.06, 0.09, -0.01, {c: a === 0 ? SHELL_HI : SHELL, rz: -a * 0.85, rx: 0.25})
    }
  })
}

export default b => {
  // === MOAT WATER RING & CONTINUOUS SCULPTED SAND BERM WITH ONE SLUMPED WALL (floor y = 0.00) ===
  b.cyl(1.58, 0.036, 0, 0.018, 0, {n: 14, c: MOAT})
  b.cyl(1.18, 0.09, 0, 0.045, 0, {r2: 1.10, n: 12, c: [SAND_SH, SAND]})

  // Smooth continuous 12-segment outer sand berm sitting flat on y = 0.00,
  // with vertices 2 & 3 on front-right (+x, -z) SLUMPED low and spilling into the moat!
  const N = 12
  const inner = [], ridge = [], outer = []
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2
    const isSlump = i === 10 || i === 11
    const rIn = isSlump ? 1.16 : 1.38
    const rMid = isSlump ? 1.46 : 1.60
    const rOut = isSlump ? 1.72 : 1.82
    const hMid = isSlump ? 0.095 : 0.22
    inner.push([Math.cos(a) * rIn, 0.0, Math.sin(a) * rIn])
    ridge.push([Math.cos(a) * rMid, hMid, Math.sin(a) * rMid])
    outer.push([Math.cos(a) * rOut, 0.0, Math.sin(a) * rOut])
  }
  for (let i = 0; i < N; i++) {
    const ni = (i + 1) % N
    const isSlump = i === 10 || i === 11 || ni === 10
    const cIn = isSlump ? SAND_SH : SAND
    const cOut = isSlump ? SAND : SAND_HI
    // Inner moat slope (facing inward/upward!)
    quad(b, inner[i], ridge[i], ridge[ni], inner[ni], cIn)
    // Outer beach slope (facing outward/upward!)
    quad(b, ridge[i], outer[i], outer[ni], ridge[ni], cOut)
  }

  // === CENTRAL STORE-IN-SAND KEEP & CRENELATED PARAPETS ===
  b.box(1.56, 0.78, 0.92, 0, 0.39, 0, {c: [SAND_SH, SAND]})
  for (const sz of [-0.40, 0.40]) {
    for (let i = -2; i <= 2; i++) {
      b.box(0.16, 0.12, 0.12, i * 0.28, 0.84, sz, {c: SAND_HI})
    }
  }
  for (const wx of [-0.46, 0.46]) {
    b.box(0.11, 0.20, 0.05, wx, 0.52, -0.455, {c: SAND_IN})
  }

  // === GRAND ARCHED "GREAT DOOR" ON FRONT (-z) WITH SHELL-TOPPED GATE POSTS ===
  b.box(0.36, 0.42, 0.08, 0, 0.29, -0.45, {c: SAND_IN})
  b.cyl(0.18, 0.08, 0, 0.50, -0.45, {n: 8, c: SAND_IN, rx: Math.PI / 2})
  b.box(0.48, 0.07, 0.26, 0, 0.065, -0.58, {c: SAND_HI})
  for (const s of [-1, 1]) {
    b.box(0.18, 0.64, 0.18, s * 0.26, 0.34, -0.52, {c: SAND})
    b.box(0.22, 0.06, 0.22, s * 0.26, 0.68, -0.52, {c: SAND_HI})
    gateShell(b, s * 0.26, 0.71, -0.52, s * 0.15)
  }

  // === BACK DESIGN: CARVED CIRCULAR WONDER WHEEL ROSETTE ON REAR WALL (+z) ===
  b.cyl(0.24, 0.05, 0, 0.44, 0.47, {n: 10, c: SAND_SH, rx: Math.PI / 2})
  b.cyl(0.18, 0.056, 0, 0.44, 0.475, {n: 10, c: SAND_IN, rx: Math.PI / 2})
  for (let i = 0; i < 4; i++) {
    b.box(0.36, 0.028, 0.062, 0, 0.44, 0.478, {c: SAND_HI, rz: (i * Math.PI) / 4})
  }
  b.cyl(0.055, 0.07, 0, 0.44, 0.48, {n: 6, c: SAND_HI, rx: Math.PI / 2})

  // === FOUR CRENELATED SAND TOWERS (NO CONES!) ===
  crenelTower(b, -0.44, -0.10, 0.32, 1.48, 6, 0.3)
  b.cyl(0.022, 0.56, -0.44, 1.74, -0.10, {n: 5, c: POLE})
  b.tri([-0.44, 2.02, -0.10], [-0.44, 1.80, -0.10], [-0.84, 1.92, -0.12], {c: FLAG})
  b.tri([-0.44, 1.80, -0.10], [-0.44, 2.02, -0.10], [-0.84, 1.92, -0.12], {c: '#cf4236'})

  crenelTower(b, 0.18, 0.24, 0.24, 1.18, 5, Math.PI)
  crenelTower(b, 0.78, -0.34, 0.23, 1.12, 5, -0.4)
  crenelTower(b, -0.78, 0.34, 0.25, 1.24, 5, Math.PI + 0.4)

  // === TURQUOISE BEACH PAIL & CORAL SPADE (sitting cleanly on y = 0.00!) ===
  b.at(-1.55, 0, -0.52, 0.3, () => {
    b.cyl(0.16, 0.28, 0, 0.14, 0, {r2: 0.21, n: 8, c: PAIL})
    b.cyl(0.22, 0.032, 0, 0.28, 0, {n: 8, c: PAIL_RIM})
    b.cyl(0.18, 0.04, 0, 0.26, 0, {n: 7, c: SAND_HI})
    limb(b, [[-0.21, 0.27, 0], [-0.14, 0.38, 0.12], [0.14, 0.38, 0.12], [0.21, 0.27, 0]], [0.012, 0.012, 0.012, 0.012], {n: 4, c: PAIL_RIM})
  })
  // Coral spade resting cleanly on outer berm (lowest corner >= 0.00!)
  b.at(1.48, 0.16, -0.62, -0.45, () => {
    b.box(0.18, 0.028, 0.24, 0, -0.02, 0, {c: SPADE, rx: 0.55})
    b.cyl(0.022, 0.42, 0, 0.18, 0.18, {n: 5, c: SPADE, rx: 0.55})
    b.box(0.14, 0.028, 0.032, 0, 0.36, 0.30, {c: PAIL_RIM})
  })
}
