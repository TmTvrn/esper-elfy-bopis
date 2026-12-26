// Opal Atelier jewelry counter — topY=0.82, plaqueY=0.61, railY=0.42 aligned
// directly to target.webp outlines, with proud ivory GLASS GROVE and deep-teal
// VIRELIGHT brass nameplates, four-pointed stars, and worn brass foot rail.
import {Set3, block, turned, slab, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('counter')

  const cx = 1.94
  const topY = 0.82
  const lenZ = 6.20
  const midZ = -0.25

  s.add('wood', block(0.98, topY - 0.05, lenZ, 0.015), {
    at: [cx, (topY - 0.05) / 2, midZ], a: '#521f38', b: '#2a0d1c', along: 'z',
  })
  s.add('wood', block(1.04, 0.10, lenZ + 0.04, 0.015), {
    at: [cx - 0.02, 0.05, midZ], a: '#2a101e', b: '#180812', along: 'z',
  })

  // Warm antique-bronze stone countertop slab + beveled brass bullnose lip
  s.add('stone', block(1.08, 0.052, lenZ + 0.08, 0.014), {
    at: [cx - 0.02, topY - 0.026, midZ], a: '#b4926c', b: '#785838', k: [0.22],
  })
  s.add('brass', block(0.068, 0.068, lenZ + 0.10, 0.018), {
    at: [1.41, topY - 0.032, midZ], a: '#e6b84e', b: '#845816', wear: 0.28,
  })
  s.add('brass', block(0.036, 0.024, lenZ + 0.06, 0.008), {
    at: [1.445, topY - 0.082, midZ], a: '#cfa03c', b: '#744a12', wear: 0.16,
  })
  s.add('wood', block(0.04, 0.04, lenZ, 0.01), {
    at: [1.445, 0.46, midZ], a: '#622442', b: '#341022', along: 'z',
  })

  // ── Inlaid Brass-Framed Nameplates on Counter Front (y = 0.61) ──
  const plaqueY = 0.61
  const plaque = (w, h, zPos, fieldMat, fieldLook) => {
    const hw = w / 2, hh = h / 2, c = 0.042
    const outer = slab([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c],
    ], 0.030, 0.008)
    s.add('brass', outer, {
      at: [1.445, plaqueY, zPos], turn: [0, -PI / 2, 0], a: '#ecc054', b: '#805414', wear: 0.16,
    })
    const iw = hw - 0.028, ih = hh - 0.028, ic = 0.030
    const inner = slab([
      [-iw + ic, -ih], [iw - ic, -ih], [iw, -ih + ic], [iw, ih - ic],
      [iw - ic, ih], [-iw + ic, ih], [-iw, ih - ic], [-iw, -ih + ic],
    ], 0.016, 0.004)
    s.add(fieldMat, inner, {
      at: [1.422, plaqueY, zPos], turn: [0, -PI / 2, 0], ...fieldLook,
    })
  }

  plaque(1.04, 0.20, -1.68, 'ivory', {a: '#f0e2c8', b: '#c2ac8a'})
  s.add('brass', lettering('GLASS GROVE', 0.090, 0.014, {thick: 0.16, thin: 0.08, gap: 0.08}).geo, {
    at: [1.404, plaqueY - 0.045, -1.68], turn: [0, -PI / 2, 0], a: '#4a2e14', b: '#221206',
  })

  plaque(1.02, 0.21, -0.24, 'enamel', {a: '#0c484c', b: '#062428'})
  s.add('brass', lettering('VIRELIGHT', 0.096, 0.016, {thick: 0.17, thin: 0.085, gap: 0.10}).geo, {
    at: [1.402, plaqueY - 0.048, -0.24], turn: [0, -PI / 2, 0], a: '#fce078', b: '#a8781c', wear: 0.10,
  })

  plaque(0.84, 0.195, 0.94, 'ivory', {a: '#e4d8ea', b: '#a4b4c8'})
  for (let i = -2; i <= 2; i++) {
    s.add('brass', block(0.012, 0.13, 0.014, 0.004), {
      at: [1.406, plaqueY, 0.94 + i * 0.13], turn: [0.35 + i * 0.15, 0, 0], a: '#ecc056', b: '#885e18',
    })
  }

  for (const sz of [-0.92, 0.38]) {
    s.add('brass', star(0.080, 0.020, 0.022, 4), {
      at: [1.420, plaqueY, sz], turn: [0, -PI / 2, 0], a: '#f8d264', b: '#94661a', wear: 0.12,
    })
  }

  // ── Worn Brass Foot Rail along Counter Bottom Front (y = 0.42) ──
  const railY = 0.42
  const railX = 1.32
  s.add('brass', turned([[0.024, 0], [0.024, lenZ]], 10), {
    at: [railX, railY, midZ - lenZ / 2], turn: [PI / 2, 0, 0], a: '#eab84e', b: '#7c5218', wear: 0.35, smooth: 45,
  })
  for (const bz of [-2.2, -1.05, 0.45, 1.65]) {
    s.add('brass', turned([[0.036, 0], [0.036, 0.03], [0.020, 0.06], [0.020, 0.14], [0.034, 0.16]], 10), {
      at: [1.45, railY, bz], turn: [0, 0, PI / 2], a: '#d4a23c', b: '#704814', wear: 0.25, smooth: 40,
    })
    s.add('brass', turned([[0.022, 0], [0.022, railY]], 8), {
      at: [railX, 0, bz], a: '#c89634', b: '#684212', wear: 0.30, smooth: 40,
    })
  }

  return {group: s.finish(), tick: () => {}}
}
