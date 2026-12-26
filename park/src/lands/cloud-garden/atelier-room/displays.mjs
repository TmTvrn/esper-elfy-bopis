// Opal Atelier countertop displays — seated on y=0.82 counter with positive
// showcase tilts (+0.62 rad) facing directly toward the camera (-X): gem-blade
// vitrine, proud velvet cushion with priceless earring, hero Virelight medallion
// tray with loupe/tweezers/unfinished ring/burnisher, and right twin alien
// crystal displays (coral-red faceted alien crest totem + teal fluted alien
// opal-fans with pearls — zero Earth animals or shells).
import {Set3, block, turned, slab, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {gem} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('displays')
  const cy = 0.82 // counter top height

  // ── 1. Left Angled Vitrine: 5 Colored Gem Blades + Gold Ring (tilted TOWARD -X camera!) ──
  const lx = 1.66, lz = -1.62
  const lTilt = 0.60 // +Z rotation tilts +Y normal toward -X (camera)!
  // Brass-framed sloped wedge pedestal + deep plum velvet pad facing camera
  s.add('brass', block(0.48, 0.055, 0.72, 0.012), {
    at: [lx, cy + 0.028, lz], a: '#e6b84c', b: '#7c5214', wear: 0.18,
  })
  s.add('wood', block(0.28, 0.22, 0.66, 0.01), {
    at: [lx + 0.10, cy + 0.11, lz], a: '#36142a', b: '#1c0816',
  })
  s.add('velvet', block(0.46, 0.045, 0.66, 0.008), {
    at: [lx, cy + 0.16, lz], turn: [0, 0, lTilt], a: '#4e1a40', b: '#22081c',
  })
  // Brass top & front rim bars framing the tilted velvet tray
  s.add('brass', block(0.026, 0.028, 0.70, 0.006), {
    at: [lx - 0.19, cy + 0.055, lz], a: '#f0c458', b: '#825614',
  })
  s.add('brass', block(0.026, 0.028, 0.70, 0.006), {
    at: [lx + 0.19, cy + 0.285, lz], a: '#f0c458', b: '#825614',
  })
  // Five faceted gem blades lying flat on the tilted velvet, shining straight toward camera
  const bladeTints = ['#48f4e8', '#ffd448', '#ff6c78', '#bc8cff', '#dc98ff']
  bladeTints.forEach((tintCol, i) => {
    const bz = lz - 0.23 + i * 0.095
    s.add('crystal', gem(0.028, 0.13, 0.11, 6, 0.024), {
      at: [lx - 0.025, cy + 0.185, bz], turn: [0.35, 0, lTilt - PI / 2], a: '#ffffff', b: '#383058', tint: tintCol,
    })
    s.add('brass', ring(0.026, 0.006, {n: 10, m: 4}), {
      at: [lx - 0.035, cy + 0.175, bz - 0.01], turn: [0.35, 0, lTilt - PI / 2], a: '#f4ca5c', b: '#8e6218',
    })
  })
  // Chunky gold band ring resting on the right end of the tilted velvet
  s.add('brass', ring(0.048, 0.017, {n: 16, m: 6}), {
    at: [lx - 0.035, cy + 0.17, lz + 0.23], turn: [PI / 2, 0, lTilt], a: '#f8d264', b: '#946818', smooth: 45,
  })

  // ── 2. Proud Velvet Cushion Pedestal with Priceless Single Earring ──
  const ex = 1.90, ez = -0.94
  s.add('wood', block(0.28, 0.22, 0.30, 0.015), {
    at: [ex, cy + 0.11, ez], a: '#422228', b: '#241016', along: 'y',
  })
  s.add('brass', block(0.30, 0.028, 0.32, 0.008), {
    at: [ex, cy + 0.225, ez], a: '#e6b84c', b: '#825614',
  })
  s.add('velvet', block(0.24, 0.095, 0.26, 0.036), {
    at: [ex, cy + 0.28, ez], a: '#5a1a46', b: '#280820', smooth: 40,
  })
  s.add('brass', ring(0.115, 0.009, {n: 16, m: 5}), {
    at: [ex, cy + 0.28, ez], turn: [PI / 2, 0, 0], a: '#f4ca5c', b: '#906418', smooth: 40,
  })
  s.add('brass', tube([
    [ex + 0.02, cy + 0.31, ez - 0.065],
    [ex + 0.02, cy + 0.56, ez - 0.065],
    [ex + 0.02, cy + 0.62, ez],
    [ex + 0.02, cy + 0.56, ez + 0.065],
    [ex + 0.02, cy + 0.31, ez + 0.065],
  ], 0.011, {n: 6, steps: 12}), {a: '#f6ce62', b: '#8e6218', smooth: 40})
  s.add('crystal', gem(0.048, 0.082, 0.092, 6, 0.015), {
    at: [ex + 0.01, cy + 0.46, ez], size: [0.6, 1.0, 0.85], a: '#ffffff', b: '#8c28a8', tint: '#ff9ae4',
  })
  s.add('lamp', gem(0.024, 0.040, 0.045, 6), {
    at: [ex + 0.01, cy + 0.46, ez], a: '#ffd8f8',
  })
  s.add('brass', turned([[0.032, 0], [0.032, 0.014], [0.008, 0.02], [0.008, 0.14], [0.02, 0.15]], 8), {
    at: [ex - 0.16, cy, ez - 0.02], a: '#ecc054', b: '#8a5c16', smooth: 40,
  })

  // ── 3. Center Hero VIRELIGHT Medallion Tray & Jeweler's Tools (tilted TOWARD -X camera!) ──
  const vx = 1.68, vz = -0.22
  const tilt = 0.62 // +Z rotation tilts +Y normal toward -X (camera) so full sunburst faces viewer!
  const nx = -Math.sin(tilt), ny = Math.cos(tilt) // outward surface normal of tilted tray
  const tx = Math.cos(tilt), ty = Math.sin(tilt)  // upslope tangent along tray

  s.add('brass', block(0.56, 0.055, 1.14, 0.014), {
    at: [vx, cy + 0.028, vz], a: '#e6b84c', b: '#7c5214', wear: 0.20,
  })
  s.add('wood', block(0.32, 0.28, 1.08, 0.01), {
    at: [vx + 0.12, cy + 0.14, vz], a: '#163034', b: '#0a181c',
  })
  s.add('velvet', block(0.58, 0.048, 1.06, 0.01), {
    at: [vx, cy + 0.19, vz], turn: [0, 0, tilt], a: '#14484c', b: '#082024',
  })
  // Brass protective front rail arching cleanly around the Virelight tray
  s.add('brass', tube([
    [vx - 0.26, cy + 0.03, vz - 0.56],
    [vx - 0.26, cy + 0.34, vz - 0.56],
    [vx - 0.26, cy + 0.36, vz - 0.48],
    [vx - 0.26, cy + 0.36, vz + 0.48],
    [vx - 0.26, cy + 0.34, vz + 0.56],
    [vx - 0.26, cy + 0.03, vz + 0.56],
  ], 0.012, {n: 8, steps: 18}), {a: '#f0c458', b: '#885c16', wear: 0.22, smooth: 45})

  // Helper: place point at (u upslope, v right along Z, h above velvet surface)
  const onTray = (u, v, h) => [
    vx + tx * u + nx * (0.024 + h),
    cy + 0.19 + ty * u + ny * (0.024 + h),
    vz + v,
  ]

  // Hero Round Teal Medallion with Engraved Gold Bezel & 16 Sculpted Golden Sunburst Rays
  // Turned bezel lies cleanly in XZ plane, so turn: [0, 0, tilt] tilts it 100% flush onto the tray!
  s.add('brass', turned([[0.235, 0], [0.235, 0.036], [0.192, 0.036], [0.192, 0.016], [0, 0.016]], 24), {
    at: onTray(0.02, -0.05, 0.004), turn: [0, 0, tilt], a: '#f4c85a', b: '#8a5c14', wear: 0.14, smooth: 45,
  })
  s.add('enamel', turned([[0.192, 0], [0.192, 0.028], [0, 0.028]], 22), {
    at: onTray(0.02, -0.05, 0.008), turn: [0, 0, tilt], a: '#0b3238', b: '#05161a', smooth: 40,
  })
  // Central crisp faceted teal emerald-opal cabochon (no glare washout!)
  s.add('crystal', gem(0.095, 0.052, 0.015, 10, 0.014), {
    at: onTray(0.02, -0.05, 0.036), turn: [0, 0, tilt], a: '#ffffff', b: '#0a7a80', tint: '#1ce8d4',
  })
  // 16 radiating golden sunburst spokes lying cleanly on the tilted medallion plane
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * PI * 2
    const rMid = 0.142
    s.add('brass', block(0.012, 0.016, 0.098, 0.002), {
      at: onTray(0.02 + Math.sin(a) * rMid, -0.05 + Math.cos(a) * rMid, 0.032),
      turn: [0, a, tilt], a: '#fce078', b: '#9a6e18',
    })
  }
  // Delicate dangling gold chain loop off the right side of the medallion
  s.add('brass', tube([
    onTray(0.06, 0.17, 0.02),
    onTray(-0.02, 0.25, 0.015),
    onTray(-0.12, 0.20, 0.015),
    onTray(-0.08, 0.12, 0.018),
  ], 0.007, {n: 6, steps: 10}), {a: '#f2c658', b: '#8e6016', smooth: 40})

  // Jeweler's Loupe (open brass double-ring magnifier on left of Virelight tray)
  s.add('brass', turned([[0.052, 0], [0.052, 0.028], [0.040, 0.032], [0, 0.032]], 14), {
    at: onTray(-0.06, -0.36, 0.005), turn: [0, 0, tilt], a: '#ecc054', b: '#825614', smooth: 40,
  })
  s.add('glass', turned([[0.042, 0], [0.042, 0.020], [0, 0.022]], 12), {
    at: onTray(-0.06, -0.36, 0.025), turn: [0, 0, tilt], a: '#c8f0ff', smooth: 40,
  })
  s.add('brass', turned([[0.050, 0], [0.050, 0.016], [0, 0.016]], 14), {
    at: onTray(-0.13, -0.29, 0.005), turn: [0, 0, tilt], a: '#e2b248', b: '#7a5014', smooth: 40,
  })

  // Jeweler's Setting Tweezers, Unfinished Ring Mount & Burnisher (right side of tray)
  s.add('steel', block(0.012, 0.008, 0.25, 0.002), {
    at: onTray(0.08, 0.32, 0.012), turn: [0.18, 0.35, tilt], a: '#d4dce6', b: '#687484',
  })
  s.add('steel', block(0.012, 0.008, 0.25, 0.002), {
    at: onTray(0.06, 0.34, 0.012), turn: [0.18, 0.26, tilt], a: '#d4dce6', b: '#687484',
  })
  s.add('steel', turned([[0.046, 0], [0.046, 0.035], [0.032, 0.035], [0.032, 0]], 10), {
    at: onTray(-0.04, 0.34, 0.010), turn: [0, 0, tilt], a: '#d4dae2', b: '#6a707c',
  })
  s.add('crystal', gem(0.024, 0.018, 0.012, 6), {
    at: onTray(-0.10, 0.42, 0.014), a: '#ffffff', b: '#0c888c', tint: '#36f0dc',
  })
  s.add('wood', turned([[0.014, 0], [0.018, 0.08], [0.012, 0.15], [0, 0.16]], 8), {
    at: onTray(-0.18, 0.24, 0.015), turn: [PI / 2, 0.12, 0], a: '#9e6032', b: '#522c14', smooth: 40,
  })
  s.add('brass', turned([[0.008, 0], [0.008, 0.12], [0.003, 0.14], [0, 0.14]], 8), {
    at: onTray(-0.18, 0.12, 0.015), turn: [PI / 2, 0.12, 0], a: '#ecc054', b: '#8a5c16', smooth: 40,
  })

  // ── 4. Right Twin Brass-Framed Display Cases (100% ALIEN — zero Earth horses or shells!) ──
  const vitrineFrame = (cx0, cz0, w, h) => {
    const hw = w / 2
    s.add('brass', block(w + 0.02, 0.022, w + 0.02, 0.005), {
      at: [cx0, cy + h, cz0], a: '#e6b84c', b: '#825614',
    })
    for (const dx of [-hw, hw]) {
      for (const dz of [-hw, hw]) {
        s.add('brass', block(0.014, h, 0.014, 0.003), {
          at: [cx0 + dx, cy + h / 2, cz0 + dz], a: '#e2b24a', b: '#7c5214',
        })
      }
    }
  }

  // Case A: Coral-red faceted ALIEN CREST-TOTEM sculpture on glowing crystal cluster
  const r1x = 1.90, r1z = 0.58
  s.add('brass', turned([[0.21, 0], [0.21, 0.055], [0.19, 0.075], [0, 0.075]], 18), {
    at: [r1x, cy, r1z], a: '#e6b84c', b: '#825614', smooth: 40,
  })
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2
    s.add('crystal', gem(0.038, 0.16 + (i % 2) * 0.05, 0.01, 6, 0.03), {
      at: [r1x + Math.cos(a) * 0.11, cy + 0.13, r1z + Math.sin(a) * 0.11],
      turn: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25], a: '#ffffff', b: '#b874a8', tint: '#ffe0f0',
    })
  }
  const totem = slab([
    [-0.14, 0.00], [0.14, 0.00], [0.19, 0.22], [0.13, 0.38],
    [0.22, 0.50], [0.06, 0.56], [-0.04, 0.48], [-0.16, 0.54],
    [-0.19, 0.34], [-0.12, 0.16],
  ], 0.16, 0.028)
  s.add('resin', totem, {
    at: [r1x, cy + 0.12, r1z], turn: [0, -PI / 2 + 0.28, 0], a: '#f45a60', b: '#941e2a',
  })
  s.add('brass', gem(0.038, 0.10, 0.02, 5), {
    at: [r1x - 0.06, cy + 0.48, r1z - 0.06], turn: [0.3, 0, 0.4], a: '#f4ca5c', b: '#8c6018',
  })
  s.add('crystal', gem(0.042, 0.052, 0.052, 6), {
    at: [r1x - 0.085, cy + 0.40, r1z + 0.02], a: '#ffffff', b: '#d47428', tint: '#ffe888',
  })
  vitrineFrame(r1x, r1z, 0.44, 0.64)

  // Case B: Twin TEAL FLUTED ALIEN OPAL-FANS cradling luminous pearls (zero Earth shells!)
  const r2x = 1.94, r2z = 1.06
  s.add('brass', turned([[0.21, 0], [0.21, 0.055], [0.19, 0.075], [0, 0.075]], 18), {
    at: [r2x, cy, r2z], a: '#e6b84c', b: '#825614', smooth: 40,
  })
  for (const [fy, sc] of [[cy + 0.16, 1.05], [cy + 0.40, 0.94]]) {
    for (let k = -3; k <= 3; k++) {
      const ang = k * 0.29
      const len = (0.22 - Math.abs(k) * 0.015) * sc
      s.add('crystal', gem(0.032 * sc, len, 0.02, 4, 0.01), {
        at: [r2x + 0.02, fy + Math.cos(ang) * len * 0.45, r2z + Math.sin(ang) * len * 0.45],
        turn: [ang, 0, -0.22], a: '#ffffff', b: '#127c88', tint: '#4aece8',
      })
    }
    s.add('ivory', ball(0.052 * sc, 2), {
      at: [r2x - 0.04, fy + 0.02, r2z], a: '#fff8ec', smooth: 45,
    })
    s.add('brass', ring(0.054 * sc, 0.011, {n: 12, m: 5}), {
      at: [r2x - 0.04, fy + 0.01, r2z], turn: [PI / 2, 0, 0], a: '#f4ca5c', b: '#8e6218', smooth: 40,
    })
  }
  vitrineFrame(r2x, r2z, 0.44, 0.64)

  return {group: s.finish(), tick: () => {}}
}
