// Set 27 · Foam egg — soft padded 5-segment rolling egg with pinched seams, a snug stitched mint patch on the shoulder, and a cute pressed-in face on the front.
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const CORAL = '#ee8664'
const PEACH = '#f6ad82'
const SEAM_DARK = '#c86248'
const PATCH_MINT = '#62c49c'
const STITCH = '#f4ebd4'
const FACE_IN = '#7c342a'
const CHEEK = '#f26c78'

// Padded 5-segment foam egg built directly with pinched seam grooves & outward CCW normals!
function paddedEgg(b) {
  const N = 10 // 5 fat padded lobes, 5 pinched seam creases alternating
  const rings = [
    {y: 0.0, r: 0.0},
    {y: 0.03, r: 0.15},
    {y: 0.14, r: 0.255},
    {y: 0.30, r: 0.285},
    {y: 0.48, r: 0.242},
    {y: 0.62, r: 0.15},
    {y: 0.68, r: 0.0},
  ]
  const pt = (ri, i) => {
    const a = (i / N) * PI * 2
    const seam = i % 2 === 1 ? 0.90 : 1.035 // pinched seam crease vs puffed lobe!
    const rad = rings[ri].r * seam
    const z = cos(a) * rad * 0.94
    const x = sin(a) * rad
    return [x, rings[ri].y, z]
  }
  const quad = (p0, p1, p2, p3, c) => {
    b.tri(p0, p1, p2, {c})
    b.tri(p0, p2, p3, {c})
  }
  for (let ri = 0; ri < rings.length - 1; ri++) {
    for (let i = 0; i < N; i++) {
      const ni = (i + 1) % N
      const lobe = Math.floor(i / 2)
      const base = lobe % 2 === 0 ? CORAL : PEACH
      const shadeAmt = ri < 2 ? -0.14 : ri > 4 ? 0.08 : 0.0
      const col = shadeAmt < 0 ? shaded(base, -shadeAmt) : shadeAmt > 0 ? sunlit(base, shadeAmt) : base
      const p00 = pt(ri, i), p01 = pt(ri, ni)
      const p10 = pt(ri + 1, i), p11 = pt(ri + 1, ni)
      if (ri === 0) {
        b.tri(p00, p10, p11, {c: shaded(col, 0.1)})
      } else if (ri === rings.length - 2) {
        b.tri(p00, p10, p01, {c: sunlit(col, 0.1)})
      } else {
        quad(p00, p10, p11, p01, col)
      }
    }
  }
}

export default b => {
  // 1. Padded 5-segment egg body with pinched vertical seams (100 tris!)
  paddedEgg(b)

  // 2. Soft cream seam buttons at top & bottom poles (24 tris)
  b.box(0.068, 0.022, 0.068, 0, 0.674, 0, {c: STITCH, ry: PI / 4})
  b.box(0.08, 0.018, 0.08, 0, 0.01, 0, {c: SEAM_DARK, ry: PI / 4})

  // 3. Cute face pressed snugly into the front (-z) side (72 tris)
  for (const s of [-1, 1]) {
    b.box(0.056, 0.036, 0.022, s * 0.082, 0.37, -0.236, {c: FACE_IN, ry: s * 0.32, rz: -s * 0.12})
    b.box(0.052, 0.03, 0.02, s * 0.13, 0.30, -0.228, {c: CHEEK, ry: s * 0.48})
  }
  // Pressed-in curved smile (2 angled segments)
  b.box(0.062, 0.02, 0.02, -0.026, 0.255, -0.248, {c: FACE_IN, rz: -0.25})
  b.box(0.062, 0.02, 0.02, 0.026, 0.255, -0.248, {c: FACE_IN, rz: 0.25})

  // 4. Snug sewn mint-teal foam patch with cream stitch ticks hugging the back-right shoulder (60 tris)
  b.at(0.142, 0.43, 0.128, 0.78, () => {
    b.box(0.155, 0.125, 0.024, 0, 0, 0, {c: PATCH_MINT, rx: -0.38})
    for (const [sx, sy] of [[-0.062, 0.044], [0.062, 0.044], [-0.062, -0.044], [0.062, -0.044]]) {
      b.box(0.03, 0.014, 0.016, sx, sy, 0.012, {c: STITCH, rx: -0.38, rz: 0.5})
    }
  })
}
