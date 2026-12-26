// Hero SweepVolt SV-42 Floor Scrubber docked in its Charging Cradle + Coiled
// Power Cable + Glowing Overhead SWEEPVOLT Industrial Badge.
import {Set3, block, turned, slab, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'

export const ready = true

export function build() {
  const s = new Set3('scrubber')

  // ── 1. HERO SWEEPVOLT SV-42 FLOOR SCRUBBER (parked on bay mat at x=-1.18, z=-0.02, facing +X/-Z toward aisle) ──
  const sx = -1.18, sz = -0.02, sy = 0.026 // sits flush on top of 0.026 m bay mat
  const yaw = -0.22 // subtle 3/4 heroic angle toward the camera
  const loc = (lx, ly, lz) => [
    sx + Math.cos(yaw) * lx + Math.sin(yaw) * lz,
    sy + ly,
    sz - Math.sin(yaw) * lx + Math.cos(yaw) * lz,
  ]

  // Twin rear heavy rubber drive wheels + front caster wheels resting solidly on sy
  for (const wz of [-0.34, 0.34]) {
    s.add('resin', turned([[0.16, -0.045], [0.16, 0.045]], 14), {
      at: loc(-0.34, 0.16, wz), turn: [PI / 2, yaw, 0], a: '#1e222a', b: '#0e1014', smooth: 45,
    })
    s.add('brass', turned([[0.085, -0.052], [0.085, 0.052]], 10), {
      at: loc(-0.34, 0.16, wz), turn: [PI / 2, yaw, 0], a: '#e6b84c', b: '#7e5414', smooth: 40,
    })
  }
  // Dual counter-rotating front scrubbing brush deck with glowing aqua bristle rims
  for (const bz of [-0.21, 0.21]) {
    s.add('steel', turned([[0.22, 0], [0.22, 0.10], [0.18, 0.14]], 14), {
      at: loc(0.42, 0.05, bz), a: '#424c5e', b: '#222834', smooth: 45,
    })
    s.add('lamp', turned([[0.21, 0], [0.21, 0.042]], 14), {
      at: loc(0.42, 0.008, bz), a: '#6af0ff', smooth: 45,
    })
  }
  // Rear squeegee bar with dark rubber blade
  s.add('steel', block(0.08, 0.06, 0.86, 0.012), {at: loc(-0.62, 0.07, 0), turn: [0, yaw, 0], a: '#707c8e', b: '#3c4452'})
  s.add('resin', block(0.03, 0.05, 0.88, 0.005), {at: loc(-0.65, 0.028, 0), turn: [0, yaw, 0], a: '#1a1e26'})

  // Brushed-steel wrap-around front bumper + dark rubber corner guards
  const bumpPts = [
    loc(0.18, 0.19, -0.44), loc(0.56, 0.19, -0.42), loc(0.72, 0.19, -0.24),
    loc(0.74, 0.19, 0.0),
    loc(0.72, 0.19, 0.24), loc(0.56, 0.19, 0.42), loc(0.18, 0.19, 0.44),
  ]
  s.add('steel', tube(bumpPts, 0.042, {n: 10, steps: 20}), {a: '#b6c2d4', b: '#5a6476', wear: 0.16, smooth: 45})
  for (const gz of [-0.41, 0.41]) {
    s.add('resin', ball(0.062, 1), {at: loc(0.58, 0.19, gz), a: '#20242c', smooth: 40})
  }

  // Sculpted main charcoal-navy scrubber chassis & rounded recovery tank housing
  s.add('enamel', block(1.06, 0.24, 0.72, 0.045), {
    at: loc(0.0, 0.28, 0), turn: [0, yaw, 0], a: '#2e3a4e', b: '#18202c', smooth: 40,
  })
  // Sculpted upper recovery tank dome (charcoal-teal with sleek chamfered top)
  s.add('enamel', block(0.88, 0.40, 0.64, 0.065), {
    at: loc(-0.04, 0.58, 0), turn: [0, yaw, 0], a: '#34465e', b: '#1c2638', smooth: 45,
  })
  // Iconic SweepVolt safety-yellow swoosh accent bands on both sides & nose
  for (const side of [-1, 1]) {
    s.add('enamel', block(0.78, 0.095, 0.04, 0.012), {
      at: loc(0.02, 0.56, side * 0.325), turn: [0, yaw, 0.10], a: '#f4c63c', b: '#9a7216',
    })
    // Glowing electric-cyan side charge-core window strip!
    s.add('lamp', block(0.54, 0.065, 0.035, 0.010), {
      at: loc(0.05, 0.42, side * 0.33), turn: [0, yaw, 0], a: '#5ceeff',
    })
  }
  // Glowing electric-cyan nose headlight bar & circular top recovery-tank energy core
  s.add('lamp', block(0.04, 0.08, 0.46, 0.012), {
    at: loc(0.42, 0.56, 0), turn: [0, yaw, 0], a: '#7ef4ff',
  })
  s.add('steel', turned([[0.18, 0], [0.18, 0.05], [0.14, 0.08]], 14), {
    at: loc(0.02, 0.78, 0), a: '#96a4b8', b: '#485262', smooth: 45,
  })
  s.add('lamp', turned([[0.12, 0], [0.12, 0.03]], 12), {at: loc(0.02, 0.85, 0), a: '#5ceeff', smooth: 45})
  // Crisp centered SV emblem on dark backing plate on the camera-facing (-z local) side of the scrubber
  s.add('steel', block(0.28, 0.13, 0.02, 0.005), {at: loc(0.04, 0.67, -0.332), turn: [0, yaw, 0], a: '#1b2230'})
  const svTag = lettering('SV', 0.090, 0.018, {track: 0.028})
  s.add('lamp', svTag.geo, {
    at: loc(0.04, 0.67, -0.348), turn: [0, yaw + PI, 0], a: '#ffe484',
  })

  // Ergonomic rear push-handle arch + backlit cyan diagnostic control console
  for (const hz of [-0.26, 0.26]) {
    s.add('steel', tube([loc(-0.42, 0.68, hz), loc(-0.62, 0.92, hz), loc(-0.74, 1.04, hz)], 0.022, {n: 8, steps: 10}), {
      a: '#a8b4c6', b: '#4e5868', smooth: 45,
    })
  }
  s.add('resin', tube([loc(-0.74, 1.04, -0.28), loc(-0.74, 1.04, 0.28)], 0.026, {n: 8, steps: 6, straight: true}), {
    a: '#202630', smooth: 40,
  })
  // Console pod + glowing electric-cyan telemetry screen
  s.add('steel', block(0.18, 0.10, 0.34, 0.018), {at: loc(-0.66, 0.98, 0), turn: [0, yaw, 0.42], a: '#364052'})
  s.add('lamp', block(0.12, 0.02, 0.24, 0.005), {at: loc(-0.64, 1.03, 0), turn: [0, yaw, 0.42], a: '#68f2ff'})

  // ── 2. SWEEPVOLT CHARGING CRADLE PEDESTAL & COILED CYAN POWER CABLE (against north wall x=-2.28, z=+0.52) ──
  const cx = -2.28, cz = 0.52
  // Grounded steel-and-yellow docking pedestal
  s.add('steel', block(0.56, 0.10, 0.44, 0.014), {at: [cx, 0.05, cz], a: '#303846', b: '#181c24'})
  s.add('enamel', block(0.46, 1.18, 0.34, 0.024), {at: [cx, 0.68, cz], a: '#2a364a', b: '#161e2c'})
  s.add('enamel', block(0.50, 0.14, 0.38, 0.016), {at: [cx, 1.28, cz], a: '#f0be38', b: '#946e14'})
  // Glowing electric-cyan charge-level bars & voltage ring on pedestal front (-z)
  for (let i = 0; i < 4; i++) {
    s.add('lamp', block(0.24, 0.042, 0.025, 0.006), {at: [cx, 0.78 + i * 0.085, cz - 0.175], a: '#64f2ff'})
  }
  s.add('brass', ring(0.065, 0.014, {n: 12, m: 5}), {at: [cx, 0.56, cz - 0.175], a: '#e6b84c', smooth: 40})
  s.add('lamp', ball(0.040, 1), {at: [cx, 0.56, cz - 0.172], a: '#7ef8ff', smooth: 40})
  // Conduit pipe rising cleanly along the wall BEHIND the signboard to the upper service conduits
  s.add('brass', tube([[cx - 0.16, 1.34, 0.78], [cx - 0.16, 2.98, 0.78]], 0.028, {n: 8, steps: 6}), {
    a: '#dfb048', b: '#785014', smooth: 40,
  })
  // Coiled thick glowing-cyan power cable looping visibly on the camera-facing side from cradle to scrubber port!
  const coilPts = []
  const p0 = [cx + 0.18, 0.56, cz - 0.18]
  const p1 = loc(-0.34, 0.42, -0.34)
  for (let i = 0; i <= 28; i++) {
    const t = i / 28
    const bx = p0[0] + (p1[0] - p0[0]) * t
    const by = p0[1] + (p1[1] - p0[1]) * t - 0.32 * Math.sin(t * PI)
    const bz = p0[2] + (p1[2] - p0[2]) * t - 0.24 * Math.sin(t * PI)
    const coilAmp = 0.055 * Math.sin(t * PI)
    const ang = t * TAU * 4.5
    coilPts.push([bx, Math.max(0.08, by + Math.sin(ang) * coilAmp), bz + Math.cos(ang) * coilAmp])
  }
  s.add('lamp', tube(coilPts, 0.020, {n: 7, steps: 38}), {a: '#48e8ff', smooth: 45})
  // Brass charging plug seated cleanly into scrubber side socket
  s.add('brass', turned([[0.044, 0], [0.038, 0.08]], 8), {
    at: p1, turn: [PI / 2, yaw, 0], a: '#e6b84c', smooth: 40,
  })

  // ── 3. GLOWING OVERHEAD "SWEEPVOLT" INDUSTRIAL BADGE (centered cleanly over SweepVolt bay, 100% unobstructed!) ──
  const bx0 = -1.28, by0 = 2.48, bz0 = 0.72
  // Heavy riveted navy-steel signboard with brass corner bolts & glowing cyan perimeter rim
  s.add('steel', block(2.48, 0.56, 0.12, 0.020), {at: [bx0, by0, bz0], a: '#242e40', b: '#121824'})
  s.add('lamp', block(2.54, 0.62, 0.06, 0.012), {at: [bx0, by0, bz0 + 0.03], a: '#5ceeff'})
  for (const rx of [-1.14, 1.14]) {
    for (const ry of [-0.20, 0.20]) {
      s.add('brass', ball(0.026, 1), {at: [bx0 + rx, by0 + ry, bz0 - 0.065], a: '#e6b84c'})
    }
  }
  // Crisp backlit gold-yellow SWEEPVOLT lettering facing -z toward the camera
  const badge = lettering('SWEEPVOLT', 0.22, 0.034, {track: 0.032})
  s.add('lamp', badge.geo, {at: [bx0, by0 + 0.03, bz0 - 0.065], turn: [0, PI, 0], a: '#ffe278'})
  // Subtle subtitle accent bar beneath lettering
  s.add('lamp', block(1.75, 0.028, 0.02, 0.005), {at: [bx0, by0 - 0.15, bz0 - 0.065], a: '#64f2ff'})

  return {group: s.finish(), tick: () => {}}
}
