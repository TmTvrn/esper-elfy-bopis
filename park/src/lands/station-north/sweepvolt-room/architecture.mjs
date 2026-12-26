// Receiving Dock — SweepVolt Station architecture: industrial epoxy-concrete
// dock floor with expansion joints, crisp yellow/charcoal hazard bay striping,
// raised rubber floor-care mat & wheel stop, riveted steel & slate-navy bay
// walls, structural I-beam columns with hazard bumper guards, roll-up receiving
// dock bay door on the west wall, overhead steel trusses, color-coded service
// pipes with brass valves, and caged warm dock work-lamps.
import {Set3, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'

export const ready = true

export function build() {
  const s = new Set3('architecture')

  // ── 1. Industrial Epoxy-Concrete Receiving Hall Floor with Expansion Seams ──
  const tileW = 1.65, tileD = 1.65
  for (let ix = -2; ix <= 4; ix++) {
    for (let iz = -5; iz <= 0; iz++) {
      const alt = (ix + iz) % 2 === 0
      s.add('resin', block(tileW - 0.018, 0.10, tileD - 0.018, 0.008), {
        at: [ix * tileW + 0.6, -0.05, iz * tileD + 0.15],
        a: '#ffffff', b: '#2b303a', tint: alt ? '#565d6a' : '#4e5562', wear: 0.22,
      })
    }
  }
  // Subfloor under expansion joints
  s.add('steel', block(13.0, 0.08, 11.2, 0.01), {at: [1.5, -0.10, -3.6], a: '#262b34', b: '#161920'})

  // Painted yellow safety aisle boundary line running east-west in front of the bay
  s.add('enamel', block(9.2, 0.008, 0.09, 0.002), {at: [1.1, 0.004, -1.28], a: '#f0be38', b: '#9a7218'})
  // Diagonal yellow/charcoal hazard floor striping framing the SweepVolt scrubber bay (x = -2.65 .. -0.15, z = -0.82 .. +0.68)
  s.add('enamel', block(2.62, 0.008, 1.58, 0.003), {at: [-1.40, 0.004, -0.07], a: '#242934', b: '#141820'})
  for (let i = 0; i < 11; i++) {
    const sx = -2.56 + i * 0.23
    s.add('enamel', block(0.11, 0.011, 0.14, 0.002), {
      at: [sx, 0.006, -0.78], turn: [0, 0.42, 0], a: '#f2c23a', b: '#a47818',
    })
  }
  for (let i = 0; i < 6; i++) {
    const sz = -0.64 + i * 0.24
    for (const bx of [-2.64, -0.16]) {
      s.add('enamel', block(0.14, 0.011, 0.11, 0.002), {
        at: [bx, 0.006, sz], turn: [0, 0.42, 0], a: '#f2c23a', b: '#a47818',
      })
    }
  }
  // Raised dark-rubber floor-care bay mat + heavy yellow wheel stop
  s.add('resin', block(2.26, 0.026, 1.28, 0.008), {at: [-1.40, 0.013, -0.04], a: '#2a313e', b: '#161b24'})
  s.add('enamel', block(0.16, 0.075, 1.12, 0.014), {at: [-2.38, 0.056, -0.04], a: '#f2c23a', b: '#9c7016'})

  // ── 2. Receiving Hall NW Corner Walls (North wall z=+0.85, West wall x=-3.35 extending cleanly to z=-8.2) ──
  s.add('steel', block(10.8, 1.26, 0.18, 0.012), {at: [1.8, 0.63, 0.92], a: '#3b4454', b: '#222834', wear: 0.18})
  s.add('enamel', block(10.8, 2.95, 0.18, 0.012), {at: [1.8, 2.72, 0.94], a: '#4a5568', b: '#2c3444', wear: 0.14})
  s.add('enamel', block(10.7, 0.065, 0.21, 0.008), {at: [1.8, 1.26, 0.90], a: '#eab836', b: '#8e6814'})

  // Extended West wall (x = -3.35, spanning z = -8.4 .. +0.95 — completely eliminates open sky on right edge!)
  s.add('steel', block(0.18, 1.26, 9.6, 0.012), {at: [-3.42, 0.63, -3.75], a: '#3b4454', b: '#222834', wear: 0.18})
  s.add('enamel', block(0.18, 2.95, 9.6, 0.012), {at: [-3.44, 2.72, -3.75], a: '#4a5568', b: '#2c3444', wear: 0.14})
  s.add('enamel', block(0.21, 0.065, 9.5, 0.008), {at: [-3.40, 1.26, -3.75], a: '#eab836', b: '#8e6814'})

  // Industrial Roll-Up Receiving Dock Bay Door on the west wall (z = -4.2 .. -6.6)
  const dz0 = -5.4
  s.add('enamel', block(0.16, 3.15, 2.58, 0.014), {at: [-3.34, 1.575, dz0], a: '#eab836', b: '#8e6814'})
  for (let i = 0; i < 12; i++) {
    s.add('steel', block(0.12, 0.21, 2.34, 0.008), {
      at: [-3.30, 0.14 + i * 0.24, dz0], a: i % 2 === 0 ? '#5c6678' : '#505a6c', b: '#2a303c', wear: 0.20,
    })
  }
  // Glowing green dock-bay status beacon beside roll-up door
  s.add('steel', block(0.12, 0.26, 0.14, 0.012), {at: [-3.30, 2.35, dz0 + 1.48], a: '#28303c'})
  s.add('lamp', ball(0.048, 1), {at: [-3.22, 2.35, dz0 + 1.48], a: '#68ff9e', smooth: 40})

  // ── 3. Structural Steel I-Beam Columns with Yellow/Black Hazard Bumper Guards ──
  // Positioned cleanly between bays so zero columns obstruct the SWEEPVOLT overhead badge!
  const cols = [[-3.22, 0.72], [0.16, 0.78], [3.58, 0.76], [-3.22, -2.85], [-3.22, -6.95]]
  for (const [cx, cz] of cols) {
    s.add('steel', block(0.24, 4.1, 0.24, 0.016), {at: [cx, 2.05, cz], a: '#384152', b: '#1c222e', wear: 0.22})
    for (let k = 0; k < 5; k++) {
      s.add('enamel', block(0.27, 0.20, 0.27, 0.010), {
        at: [cx, 0.12 + k * 0.21, cz],
        a: k % 2 === 0 ? '#f0be38' : '#222630',
        b: k % 2 === 0 ? '#987016' : '#12151c',
      })
    }
  }

  // ── 4. Exposed Overhead Steel Ceiling Beams & Industrial Roof Deck ──
  s.add('steel', block(11.4, 0.16, 10.2, 0.01), {at: [1.6, 4.05, -3.8], a: '#242a36', b: '#141820'})
  for (const bz of [0.65, -1.15, -2.95, -4.75, -6.55]) {
    s.add('steel', block(11.2, 0.22, 0.18, 0.015), {at: [1.6, 3.82, bz], a: '#3a4354', b: '#1e2430'})
  }
  for (const bx of [-3.22, 0.16, 3.58]) {
    s.add('steel', block(0.18, 0.22, 9.8, 0.015), {at: [bx, 3.82, -3.8], a: '#3a4354', b: '#1e2430'})
  }

  // ── 5. Color-Coded Industrial Service Pipes, Brass Flanges & Pressure Gauges ──
  const pipeSpecs = [
    {y: 3.38, col: '#d87634', b: '#783814', r: 0.055}, // warm copper/orange hot water line
    {y: 3.18, col: '#3a78b8', b: '#1c3e68', r: 0.048}, // cobalt cold wash line
    {y: 2.98, col: '#e2b63c', b: '#7e5e14', r: 0.036}, // safety yellow air/power conduit
  ]
  for (const p of pipeSpecs) {
    s.add('enamel', tube([[-3.25, p.y, 0.72], [5.2, p.y, 0.72]], p.r, {n: 8, steps: 6, straight: true}), {
      a: p.col, b: p.b, smooth: 45,
    })
    s.add('enamel', tube([[-3.25, p.y, 0.72], [-3.25, p.y, -8.2]], p.r, {n: 8, steps: 6, straight: true}), {
      a: p.col, b: p.b, smooth: 45,
    })
    s.add('brass', ball(p.r * 1.45, 1), {at: [-3.25, p.y, 0.72], a: '#dfb048', b: '#7a5414', smooth: 40})
    for (const fx of [-1.8, 0.9, 2.7]) {
      s.add('brass', turned([[p.r * 1.45, -0.03], [p.r * 1.45, 0.03]], 8), {
        at: [fx, p.y, 0.72], turn: [0, 0, PI / 2], a: '#dfb048', b: '#7a5414', smooth: 40,
      })
    }
  }
  // Vertical brass valve riser dropping behind the utility sink (x = 1.15)
  s.add('brass', tube([[1.15, 3.18, 0.76], [1.15, 1.35, 0.76]], 0.032, {n: 8, steps: 4, straight: true}), {
    a: '#d8a440', b: '#764e14', smooth: 40,
  })
  s.add('enamel', ring(0.085, 0.016, {n: 12, m: 5}), {at: [1.15, 2.22, 0.68], a: '#d4443c', b: '#721c18', smooth: 40})

  // ── 6. Warm Overhead Caged Industrial Dock Work-Lamps ──
  for (const lx of [-1.35, 1.55]) {
    const lz = -0.25
    s.add('steel', turned([[0.018, 0], [0.018, 0.68]], 6), {at: [lx, 3.16, lz], a: '#3a4354'})
    s.add('brass', turned([[0.06, 0], [0.075, 0.08], [0.045, 0.14]], 10), {at: [lx, 3.14, lz], a: '#e2b24a', smooth: 40})
    s.add('enamel', turned([[0.32, 0], [0.24, 0.12], [0.08, 0.22]], 14), {
      at: [lx, 2.96, lz], a: '#24585c', b: '#122e34', smooth: 45,
    })
    s.add('lamp', ball(0.11, 2), {at: [lx, 2.94, lz], a: '#ffe29c', smooth: 45})
    s.add('brass', ring(0.145, 0.010, {n: 12, m: 4}), {at: [lx, 2.86, lz], turn: [PI / 2, 0, 0], a: '#dfb048'})
  }
  // West wall warm industrial sconce lamp above the alien cargo crates
  s.add('brass', tube([[-3.32, 2.48, -1.65], [-2.96, 2.48, -1.65]], 0.022, {n: 6, steps: 3, straight: true}), {a: '#dfb048'})
  s.add('enamel', turned([[0.18, 0], [0.13, 0.09], [0.05, 0.15]], 12), {at: [-2.96, 2.34, -1.65], a: '#24585c', smooth: 45})
  s.add('lamp', ball(0.08, 1), {at: [-2.96, 2.30, -1.65], a: '#ffdf94', smooth: 45})

  return {group: s.finish(), tick: () => {}}
}
