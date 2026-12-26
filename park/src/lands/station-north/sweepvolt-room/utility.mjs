// Utility zone along the north wall: (1) Heavy Brass Utility Sink with glazed
// seafoam-cream tiled backsplash, swan-neck faucet, twin cross-handles & lower
// supply shelf, (2) Neat Mop/Broom/Tool Pegboard Wall with mounted cleaning
// gear, (3) Rolling yellow wringer mop bucket, and (4) Wet Floor A-frame sign.
import {Set3, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'

export const ready = true

export function build() {
  const s = new Set3('utility')

  // ── 1. HEAVY BRASS UTILITY SINK & TILED BACKSPLASH (north wall x = +1.05, z = +0.44) ──
  const kx = 1.05, kz = 0.44
  // Glazed ceramic industrial subway-tile backsplash grid mounted on north wall (z = 0.80)
  s.add('brass', block(1.64, 1.06, 0.04, 0.008), {at: [kx, 1.48, 0.82], a: '#d8a440', b: '#785014'})
  const tileTints = ['#dceee8', '#c8e4de', '#e6f2ec', '#b8dcd6']
  for (let col = 0; col < 7; col++) {
    for (let row = 0; row < 5; row++) {
      s.add('ceramic', block(0.205, 0.175, 0.032, 0.006), {
        at: [kx - 0.66 + col * 0.22, 1.08 + row * 0.195, 0.80],
        a: '#ffffff', b: '#527472', tint: tileTints[(col * 3 + row) % tileTints.length],
      })
    }
  }
  // Wall-mounted amber-teal detergent dispenser above left side of sink
  s.add('enamel', block(0.14, 0.24, 0.10, 0.018), {at: [kx - 0.56, 1.56, 0.74], a: '#2e6a74', b: '#163840'})
  s.add('brass', turned([[0.018, 0], [0.018, 0.05]], 6), {at: [kx - 0.56, 1.39, 0.72], a: '#e6b84c'})

  // Four heavy cast-iron/steel tubular sink legs touching y = 0 + lower supply shelf at y = 0.24
  for (const lx of [-0.54, 0.54]) {
    for (const lz of [-0.26, 0.26]) {
      s.add('steel', turned([[0.032, 0], [0.026, 0.86]], 8), {
        at: [kx + lx, 0, kz + lz], a: '#3c4656', b: '#1c222e', smooth: 40,
      })
      s.add('brass', turned([[0.046, 0], [0.046, 0.035]], 8), {at: [kx + lx, 0, kz + lz], a: '#d8a440'})
    }
  }
  // Lower slatted steel utility shelf holding detergent jugs & folded shop towels
  s.add('steel', block(1.12, 0.035, 0.54, 0.008), {at: [kx, 0.24, kz], a: '#4a5568', b: '#242a36'})
  // Two chunky industrial cleaning detergent jugs (aqua & amber) + folded cream shop towels
  for (const [jx, jcol, jb] of [[-0.32, '#44b8c8', '#1e5c68'], [-0.08, '#eab43c', '#886214']]) {
    s.add('resin', block(0.17, 0.28, 0.14, 0.025), {at: [kx + jx, 0.40, kz], a: jcol, b: jb})
    s.add('resin', turned([[0.038, 0], [0.038, 0.06]], 8), {at: [kx + jx, 0.54, kz], a: '#f0f4f8'})
  }
  for (let i = 0; i < 3; i++) {
    s.add('cloth', block(0.28, 0.042, 0.24, 0.012), {
      at: [kx + 0.28, 0.28 + i * 0.044, kz], a: i === 1 ? '#58a8b4' : '#e8dec8', b: '#6e6456',
    })
  }

  // Deep heavy brushed-brass industrial slop sink basin (rim at y = 0.94)
  s.add('brass', block(1.22, 0.05, 0.64, 0.012), {at: [kx, 0.62, kz], a: '#c69438', b: '#6e4812', wear: 0.24}) // bottom
  s.add('brass', block(1.24, 0.34, 0.055, 0.012), {at: [kx, 0.78, kz - 0.30], a: '#d8a440', b: '#784e14', wear: 0.22}) // front wall
  s.add('brass', block(1.24, 0.34, 0.055, 0.012), {at: [kx, 0.78, kz + 0.30], a: '#d8a440', b: '#784e14', wear: 0.22}) // back wall
  for (const sx of [-0.59, 0.59]) {
    s.add('brass', block(0.055, 0.34, 0.64, 0.012), {at: [kx + sx, 0.78, kz], a: '#d8a440', b: '#784e14', wear: 0.22})
  }
  // Gleaming shallow water surface + brass drain grate inside sink basin
  s.add('water', block(1.10, 0.014, 0.52, 0.003), {at: [kx, 0.655, kz], a: '#58b4c4', b: '#225464'})
  s.add('steel', turned([[0.065, 0], [0.065, 0.016]], 10), {at: [kx, 0.648, kz], a: '#424c5c'})
  // Heavy P-trap drain pipe under sink
  s.add('brass', tube([[kx, 0.60, kz], [kx, 0.42, kz], [kx, 0.42, 0.80]], 0.036, {n: 8, steps: 10}), {
    a: '#c89638', b: '#6c4814', smooth: 40,
  })
  // Tall brass swan-neck faucet + twin cross-handles
  s.add('brass', tube([
    [kx, 0.94, kz + 0.26], [kx, 1.32, kz + 0.26], [kx, 1.44, kz + 0.14], [kx, 1.32, kz + 0.02],
  ], 0.024, {n: 8, steps: 16}), {a: '#ecc054', b: '#825614', smooth: 45})
  for (const hx of [-0.16, 0.16]) {
    s.add('brass', turned([[0.028, 0], [0.022, 0.08]], 8), {at: [kx + hx, 0.94, kz + 0.26], a: '#e6b84c', smooth: 40})
    s.add('enamel', block(0.09, 0.022, 0.022, 0.005), {
      at: [kx + hx, 1.03, kz + 0.26], a: hx < 0 ? '#d8483c' : '#3e84c8',
    })
  }

  // ── 2. NEAT MOP / BROOM / TOOL PEGBOARD WALL (north wall x = +2.55, z = +0.80) ──
  const px = 2.55, pz = 0.80
  // Framed warm birch-wood pegboard with brass edge trim
  s.add('brass', block(1.42, 1.56, 0.04, 0.008), {at: [px, 1.58, pz + 0.01], a: '#d8a440', b: '#764e14'})
  s.add('wood', block(1.34, 1.48, 0.036, 0.008), {at: [px, 1.58, pz - 0.01], a: '#c69866', b: '#78522c', wear: 0.16})
  // Horizontal steel tool-hanger rail across upper pegboard
  s.add('steel', block(1.24, 0.055, 0.06, 0.008), {at: [px, 2.08, pz - 0.04], a: '#465062', b: '#222834'})

  // Two long-handled mops (aqua & cream microfiber heads) + wide angled deck broom + squeegee
  const tools = [
    {dx: -0.48, col: '#64d2cc', b: '#287474', type: 'mop'},
    {dx: -0.22, col: '#f2e6cc', b: '#9a8c72', type: 'mop'},
    {dx: 0.08, col: '#c88844', b: '#6e4418', type: 'broom'},
    {dx: 0.36, col: '#2c3442', b: '#161a22', type: 'squeegee'},
  ]
  for (const t of tools) {
    // Wooden handle hanging neatly from tool rail
    s.add('wood', turned([[0.016, 0], [0.016, 1.38]], 6), {at: [px + t.dx, 0.86, pz - 0.08], a: '#b87c48', b: '#663c1c'})
    s.add('brass', ball(0.026, 1), {at: [px + t.dx, 2.24, pz - 0.08], a: '#e6b84c'})
    if (t.type === 'mop') {
      s.add('cloth', turned([[0.09, 0], [0.11, 0.12], [0.045, 0.24]], 10), {
        at: [px + t.dx, 0.66, pz - 0.08], a: t.col, b: t.b, smooth: 40,
      })
    } else if (t.type === 'broom') {
      s.add('wood', block(0.28, 0.055, 0.065, 0.010), {at: [px + t.dx, 0.84, pz - 0.08], a: '#8c542c'})
      s.add('cloth', block(0.30, 0.16, 0.055, 0.010), {at: [px + t.dx, 0.74, pz - 0.08], a: t.col, b: t.b})
    } else {
      s.add('brass', block(0.32, 0.04, 0.035, 0.008), {at: [px + t.dx, 0.86, pz - 0.08], a: '#e2b24a'})
      s.add('enamel', block(0.34, 0.06, 0.018, 0.004), {at: [px + t.dx, 0.82, pz - 0.08], a: '#38c8d8'})
    }
  }
  // Coiled aqua wash-down hose hung on a brass wall hook cleanly beside the pegboard (x = px + 0.62)
  s.add('brass', turned([[0.05, 0], [0.05, 0.12]], 8), {at: [px + 0.60, 1.62, pz - 0.06], turn: [PI / 2, 0, 0], a: '#e2b24a'})
  for (let i = 0; i < 3; i++) {
    s.add('enamel', ring(0.15 + i * 0.020, 0.015, {n: 16, m: 6}), {
      at: [px + 0.60, 1.48, pz - 0.08 - i * 0.020], a: '#38b6c8', b: '#185c68', smooth: 45,
    })
  }

  // ── 3. ROLLING YELLOW WRINGER MOP BUCKET (floor below pegboard, x = +2.48, z = -0.10) ──
  const bx = 2.48, bz = -0.10, bYaw = -0.35
  s.add('enamel', block(0.42, 0.34, 0.34, 0.025), {at: [bx, 0.22, bz], turn: [0, bYaw, 0], a: '#f0be36', b: '#9c7014'})
  s.add('steel', block(0.22, 0.18, 0.28, 0.016), {at: [bx - 0.08, 0.44, bz + 0.04], turn: [0, bYaw, 0], a: '#384252'})
  s.add('steel', tube([[bx - 0.08, 0.52, bz + 0.04], [bx - 0.26, 0.72, bz - 0.02]], 0.014, {n: 6, steps: 3, straight: true}), {
    a: '#a8b4c4',
  })
  for (const cx of [-0.15, 0.15]) {
    for (const cz of [-0.12, 0.12]) {
      s.add('resin', ball(0.036, 1), {at: [bx + cx, 0.036, bz + cz], a: '#1c2028'})
    }
  }

  // ── 4. FOLDING YELLOW "WET FLOOR" CAUTION A-FRAME SIGN (clean inverted-V meeting at top hinge, x = +0.55, z = -0.92) ──
  const wx = 0.55, wz = -0.92, wYaw = 0.55
  const halfSpread = 0.072 // panel center offset so tops meet cleanly at y = 0.58 and feet rest on y = 0
  for (const sgn of [-1, 1]) {
    const off = sgn * halfSpread
    s.add('enamel', block(0.32, 0.60, 0.022, 0.008), {
      at: [wx + Math.sin(wYaw) * off, 0.295, wz + Math.cos(wYaw) * off],
      turn: [-sgn * 0.22, wYaw, 0], a: '#f4c63c', b: '#9e7416',
    })
  }
  // Top hinge cap joining both A-frame panels cleanly at y = 0.59
  s.add('steel', block(0.32, 0.036, 0.042, 0.008), {at: [wx, 0.585, wz], turn: [0, wYaw, 0], a: '#262c38'})
  // Dark caution diamond emblem on camera-facing (-off) side of A-frame
  s.add('steel', block(0.13, 0.13, 0.012, 0.004), {
    at: [wx - Math.sin(wYaw) * 0.085, 0.34, wz - Math.cos(wYaw) * 0.085],
    turn: [0.22, wYaw, PI / 4], a: '#222630',
  })

  return {group: s.finish(), tick: () => {}}
}
