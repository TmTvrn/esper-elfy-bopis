const CORAL = '#f59c85'
const CORAL_SH = '#de7c64'
const WHITE = '#fcf9f2'
const WHITE_SH = '#e6dfd3'
const LINING = '#f2e4c4'
const POLE = '#d9be96'
const POLE_DARK = '#b0936b'
const BRASS = '#d9a838'
const SHELL = '#4a3d6e'
const SHELL_HI = '#675694'
const FINIAL = '#d6dbe0'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

export default b => {
  // === SHELL-SHAPED WEIGHTED BASE (floor at y = 0.00, 12 fluted ridges/valleys) ===
  const baseTop = [0, 0.22, 0]
  const baseBot = [0, 0.0, 0]
  const shellN = 12
  for (let i = 0; i < shellN; i++) {
    const a0 = (i / shellN) * Math.PI * 2
    const a1 = ((i + 1) / shellN) * Math.PI * 2
    const r0 = i % 2 === 0 ? 0.45 : 0.34
    const r1 = (i + 1) % 2 === 0 ? 0.45 : 0.34
    const h0 = i % 2 === 0 ? 0.14 : 0.08
    const h1 = (i + 1) % 2 === 0 ? 0.14 : 0.08
    const p0t = [Math.cos(a0) * r0, h0, Math.sin(a0) * r0]
    const p1t = [Math.cos(a1) * r1, h1, Math.sin(a1) * r1]
    const p0b = [Math.cos(a0) * (r0 + 0.02), 0, Math.sin(a0) * (r0 + 0.02)]
    const p1b = [Math.cos(a1) * (r1 + 0.02), 0, Math.sin(a1) * (r1 + 0.02)]
    const col = i % 2 === 0 ? SHELL_HI : SHELL
    // Top slopes (CCW from above: a0 -> a1 goes clockwise in XZ viewed from +Y, so baseTop -> p1t -> p0t is CCW!)
    b.tri(baseTop, p1t, p0t, {c: col})
    quad(b, p0t, p1t, p1b, p0b, SHELL)
    b.tri(baseBot, p0b, p1b, {c: '#30274a'})
  }
  b.cyl(0.082, 0.09, 0, 0.225, 0, {r2: 0.065, n: 6, c: BRASS})

  // === LOWER POLE + TILTED BRASS JOINT ===
  b.cyl(0.044, 1.38, 0, 0.94, 0, {n: 6, c: POLE})
  b.cyl(0.064, 0.11, 0, 1.62, 0, {n: 6, c: BRASS})
  b.cyl(0.036, 0.11, 0, 1.64, 0, {n: 5, c: POLE_DARK, rx: Math.PI / 2})

  // === TILTED UPPER POLE, 8 SAGGING PANELS, LINING & THICK SCALLOPED EDGE ===
  const tilt = 0.14
  const pivotY = 1.64
  const tiltPt = ([x, y, z]) => {
    const dy = y - pivotY
    const ny = dy * Math.cos(tilt) - z * Math.sin(tilt)
    const nz = dy * Math.sin(tilt) + z * Math.cos(tilt)
    return [x, pivotY + ny, nz]
  }

  const pLow = tiltPt([0, 1.64, 0])
  const pHi = tiltPt([0, 2.74, 0])
  b.cyl(0.040, 1.12, (pLow[0] + pHi[0]) * 0.5, (pLow[1] + pHi[1]) * 0.5, (pLow[2] + pHi[2]) * 0.5, {n: 6, c: POLE, rx: tilt})
  const hub = tiltPt([0, 2.24, 0])
  b.cyl(0.065, 0.09, hub[0], hub[1], hub[2], {n: 6, c: BRASS, rx: tilt})
  const fin = tiltPt([0, 2.80, 0])
  b.cyl(0.065, 0.14, fin[0], fin[1], fin[2], {r2: 0.008, n: 6, c: FINIAL, rx: tilt})

  // 8 sagging panels + cream inner lining + scalloped edge with thickness
  const N = 8
  const apex = tiltPt([0, 2.74, 0])
  const apexIn = tiltPt([0, 2.67, 0])
  const rMid = 0.85
  const yMid = 2.44
  const rOut = 1.56
  const yOut = 2.09
  const valDrop = 0.20
  const valThick = 0.032

  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2
    const a1 = ((i + 1) / N) * Math.PI * 2
    const am = (a0 + a1) * 0.5
    const col = i % 2 === 0 ? CORAL : WHITE
    const colSh = i % 2 === 0 ? CORAL_SH : WHITE_SH

    // Outer top surface points (sagging gracefully between taut ribs!)
    const mm = tiltPt([Math.cos(am) * (rMid * 0.92), yMid - 0.075, Math.sin(am) * (rMid * 0.92)])
    const o0 = tiltPt([Math.cos(a0) * rOut, yOut, Math.sin(a0) * rOut])
    const o1 = tiltPt([Math.cos(a1) * rOut, yOut, Math.sin(a1) * rOut])
    const om = tiltPt([Math.cos(am) * (rOut * 0.94), yOut - 0.065, Math.sin(am) * (rOut * 0.94)])

    // Top sagging canopy faces (visible from outside/above)
    b.tri(apex, mm, o1, {c: col})
    b.tri(apex, o0, mm, {c: col})
    b.tri(mm, om, o1, {c: col})
    b.tri(mm, o0, om, {c: col})

    // Inner cream lining (visible from underneath)
    const i0 = tiltPt([Math.cos(a0) * (rOut - valThick), yOut - 0.035, Math.sin(a0) * (rOut - valThick)])
    const i1 = tiltPt([Math.cos(a1) * (rOut - valThick), yOut - 0.035, Math.sin(a1) * (rOut - valThick)])
    const im = tiltPt([Math.cos(am) * (rOut * 0.94 - valThick), yOut - 0.095, Math.sin(am) * (rOut * 0.94 - valThick)])
    b.tri(apexIn, im, i0, {c: LINING})
    b.tri(apexIn, i1, im, {c: LINING})

    // Scalloped hanging valance with real thickness
    const v0 = tiltPt([Math.cos(a0) * rOut, yOut - valDrop * 0.42, Math.sin(a0) * rOut])
    const v1 = tiltPt([Math.cos(a1) * rOut, yOut - valDrop * 0.42, Math.sin(a1) * rOut])
    const vm = tiltPt([Math.cos(am) * (rOut * 0.95), yOut - valDrop - 0.05, Math.sin(am) * (rOut * 0.95)])

    const v0i = tiltPt([Math.cos(a0) * (rOut - valThick), yOut - valDrop * 0.42, Math.sin(a0) * (rOut - valThick)])
    const v1i = tiltPt([Math.cos(a1) * (rOut - valThick), yOut - valDrop * 0.42, Math.sin(a1) * (rOut - valThick)])
    const vmi = tiltPt([Math.cos(am) * (rOut * 0.95 - valThick), yOut - valDrop - 0.05, Math.sin(am) * (rOut * 0.95 - valThick)])

    // Outer valance faces (CCW from outside: o1 -> om -> vm -> v1 and om -> o0 -> v0 -> vm)
    quad(b, o1, om, vm, v1, colSh)
    quad(b, om, o0, v0, vm, colSh)
    // Inner valance lining faces (CCW from inside: i0 -> im -> vmi -> v0i and im -> i1 -> v1i -> vmi)
    quad(b, i0, im, vmi, v0i, LINING)
    quad(b, im, i1, v1i, vmi, LINING)
    // Bottom edge thickness rim (CCW from below)
    quad(b, v1, vm, vmi, v1i, colSh)
    quad(b, vm, v0, v0i, vmi, colSh)
  }
}
