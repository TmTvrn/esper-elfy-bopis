// Rift Echo Drums: three leaf-skin drums split from one stone.
import {cos, sin} from '../../core/scene-context.mjs'

export function buildRiftDrums(kit) {
  const {sign, beam, frame, Y1, tau, LIME, AMETH, COB, plate, spiralShell, pt, face, join, wire, gold, silver, PI} = kit
  // RIFT ECHO DRUMS (Studio #67, rebuilt): three inset drums split from one stone. Leaf-membrane skins with lime ripples, an amethyst rim on the
  // centre drum, the wordmark carved into the split stone behind with lime light in the crack. No chrome, no script, nothing like the old lettering.
  // Station at (-10.5, 65.0), facing south. Plinth 1.8 x 0.8 m, x -11.4..-9.6, z 64.6..65.4, top y 6.58. West of the east run L2/E (x -8.2): 1.4 m aisle.
  // Drums tilt back 30 degrees so the skins face a cart at 1.03 m. Centre drum 0.56 m across (1.6x), flanks 0.40 m.
  // =====================================================================================================
  {
    const f = frame(-10.5, Y1, 65.0, -PI / 2)
    const STONE = '#dcd4c6',
      DSTONE = '#9d9491',
      SLAB = '#c4bdd4'
    // Stepped architectural plinth with recessed dark-plum kick and chamfered cream counter lip
    f.part('box', 0, 0.045, 0, 1.88, 0.09, 0.88, '#4e3e58')
    f.part('box', 0, 0.11, 0, 1.84, 0.06, 0.84, DSTONE)
    f.part('box', 0, 0.32, 0, 1.8, 0.48, 0.8, STONE)
    for (const s of [-1, 1]) f.part('box', s * 0.86, 0.32, 0.39, 0.1, 0.48, 0.05, '#ede6d9')
    f.part('box', 0, 0.545, 0, 1.76, 0.024, 0.76, '#62526d')
    f.part('box', 0, 0.572, 0, 1.84, 0.036, 0.84, '#f3ede1')
    f.part('box', 0, 0.415, 0.402, 1.62, 0.024, 0.008, LIME, 0, 0, true)
    sign('Echo Drums', ...f.at(0, 0.24, 0.402), 1.1, 0.16, STONE, f.ry, '#3a2f48')
    // the split stone behind: two faceted chamfered slabs leaning apart, a zigzag of lime light in the crack, one word cut across both halves
    for (const s of [-1, 1]) {
      f.part('box', s * 0.46, 1.3, -0.37, 0.84, 1.44, 0.12, SLAB, -s * 0.045)
      f.part('box', s * 0.86, 1.28, -0.37, 0.08, 1.24, 0.15, '#d9d2e6', -s * 0.045)
      f.part('stone', s * 0.49, 2, -0.37, 0.41, s < 0 ? 0.21 : 0.12, 0.06, SLAB)
      // Sculpted chamfered rock shoulder & angled crown bevel in baked mesh
      const ou = s * 0.89,
        inU = s * 0.09
      face(
        pt(f.at(ou, 0.62, -0.31), '#dfd8ec'),
        pt(f.at(ou * 0.95, 1.86, -0.31), '#ede8f6'),
        pt(f.at(ou * 1.04, 1.76, -0.43), '#7d7392'),
        pt(f.at(ou * 1.04, 0.62, -0.43), '#6a607e'),
      )
      face(
        pt(f.at(ou * 0.95, 1.86, -0.31), '#ede8f6'),
        pt(f.at(s * 0.48, 2.14, -0.31), '#f4f0fa'),
        pt(f.at(s * 0.48, 2.14, -0.43), '#8d82a4'),
        pt(f.at(ou * 1.04, 1.76, -0.43), '#7d7392'),
      )
      face(
        pt(f.at(s * 0.48, 2.14, -0.31), '#f4f0fa'),
        pt(f.at(inU, 2.04, -0.31), '#d8ff72'),
        pt(f.at(inU, 2.04, -0.43), '#6a7c4a'),
        pt(f.at(s * 0.48, 2.14, -0.43), '#8d82a4'),
      )
    }
    const crack = [[0, 0.62], [-0.05, 0.97], [0.06, 1.22], [-0.04, 1.43], [0.05, 1.79], [-0.025, 2.02]]
    for (let i = 1; i < crack.length; i++) {
      const [u, h] = crack[i - 1],
        [x, y] = crack[i]
      beam(f.at(u, h, -0.305), f.at(x, y, -0.305), 0.026, LIME, true)
      // Soft acid-lime glow spilling from the crack across the inner monolith bevels
      face(
        pt(f.at(u - 0.11, h, -0.302), '#b6ff1f', 1, 0),
        pt(f.at(u, h, -0.302), '#dcff66', 1, 0.52),
        pt(f.at(x, y, -0.302), '#dcff66', 1, 0.52),
        pt(f.at(x - 0.11, y, -0.302), '#b6ff1f', 1, 0),
      )
      face(
        pt(f.at(u, h, -0.302), '#dcff66', 1, 0.52),
        pt(f.at(u + 0.11, h, -0.302), '#b6ff1f', 1, 0),
        pt(f.at(x + 0.11, y, -0.302), '#b6ff1f', 1, 0),
        pt(f.at(x, y, -0.302), '#dcff66', 1, 0.52),
      )
    }
    // One whole word on the camera-side slab (the east slab leaves the frame at both eye heights), a bevelled italic cut with a lime under-glow,
    // and a bar-graph of lime pulses carved into the other slab so the crack still divides two finished faces.
    plate(...f.at(-0.45, 1.6, -0.306), 0.8, 0.3, f.ry, 'rift-word', (a, cw, ch) => {
      a.font = `italic 900 ${Math.round(ch * 0.8)}px sans-serif`
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      const x = cw / 2,
        y = ch / 2 + 3,
        mw = cw * 0.92
      a.fillStyle = LIME
      a.fillText('RIFT', x + 7, y + 9, mw)
      a.fillStyle = '#fffdf0'
      a.fillText('RIFT', x - 4, y - 4, mw)
      const g = a.createLinearGradient(0, 0, 0, ch)
      g.addColorStop(0, '#5a4780')
      g.addColorStop(1, '#140d26')
      a.fillStyle = g
      a.fillText('RIFT', x, y, mw)
      a.strokeStyle = '#e8ff7a'
      a.lineWidth = 2
      a.strokeText('RIFT', x - 1, y - 1, mw)
    })
    plate(...f.at(0.45, 1.6, -0.306), 0.56, 0.3, f.ry, 'rift-bars', (a, cw, ch) => {
      const hs = [0.3, 0.55, 0.85, 0.5, 1, 0.65, 0.35, 0.7, 0.4]
      hs.forEach((k, i) => {
        const w = cw / hs.length,
          h = ch * 0.78 * k
        a.fillStyle = '#2a2040'
        a.fillRect(i * w + w * 0.2 + 4, ch * 0.9 - h + 4, w * 0.6, h)
        a.fillStyle = i % 3 === 1 ? '#ff8ad8' : LIME
        a.fillRect(i * w + w * 0.2, ch * 0.9 - h, w * 0.6, h)
      })
    })
    f.part('box', -0.46, 1.03, -0.3, 0.7, 0.025, 0.006, DSTONE)
    f.part('box', 0.46, 1.03, -0.3, 0.7, 0.025, 0.006, DSTONE)
    // the one stone the drums are split from, then the drums on the 30 degree plane (exact count: 3 drums)
    f.part('stone', 0, 0.6, -0.12, 0.92, 0.1, 0.28, DSTONE)
    const y = f.plane(0, 0.62, 0.06, -0.52)
    // Inset leaf membranes with sculpted polygonal stone cradle housings.
    // The three rings follow the bowl curvature, widening from black centre to violet and lime rims.
    const drum = (a, b, r, rim) => {
      y.p('round', a, b, -0.05, r + 0.06, 0.13, r + 0.06, '#887388', 0, false, PI / 2)
      // Faceted angular stone bezel collar cradling the drum bowl
      const collar = (rad, d, c) =>
        Array.from({length: 10}, (_, i) => {
          const t = (i * tau) / 10 + 0.18
          return pt(y.P(a + rad * cos(t), b + rad * sin(t), d), c, 0.78 + 0.18 * sin(t))
        })
      join(collar(r * 1.26, -0.07, '#6e627e'), collar(r * 1.16, 0.04, '#cbc4d8'))
      join(collar(r * 1.16, 0.04, '#cbc4d8'), collar(r * 1.06, 0.065, '#988da6'))
      const loop = (radius, d, c) =>
        Array.from({length: 24}, (_, i) => {
          const t = (i * tau) / 24
          return pt(y.P(a + r * radius * cos(t), b + r * radius * sin(t), d), c, 0.74 + 0.21 * sin(t) + 0.12 * sin(3 * t))
        })
      const profile = [
        [0, 0.083, '#100f20'],
        [0.29, 0.087, '#111127'],
        [0.32, 0.09, '#e5ff3d'],
        [0.35, 0.092, '#3a3950'],
        [0.53, 0.1, '#201f32'],
        [0.56, 0.106, '#c4ff2e'],
        [0.59, 0.108, '#49454b'],
        [0.76, 0.117, '#41374d'],
        [0.79, 0.12, '#dcff22'],
        [0.82, 0.121, '#2d2136'],
        [0.9, 0.124, '#100c1d'],
        [0.95, 0.144, '#f5e4ff'],
        [1, 0.138, rim],
        [1.045, 0.118, rim],
        [1.055, 0.078, '#4b3658'],
        [1.08, -0.014, '#302b40'],
      ]
      let prev
      for (const [radius, d, c] of profile) {
        const next = loop(radius, d, c)
        if (prev) join(prev, next)
        prev = next
      }
    }
    drum(0, 0.32, 0.28, AMETH)
    drum(-0.62, 0.2, 0.2, '#918194')
    drum(0.62, 0.2, 0.2, '#918194')
    // Sculpted drumstick rack along the front lip, beyond the tilted drum faces.
    f.part('box', -0.34, 0.598, 0.31, 0.72, 0.024, 0.18, '#4c3750')
    f.part('box', -0.34, 0.606, 0.395, 0.72, 0.028, 0.018, '#d69b4e')
    for (let k = 0; k < 2; k++) {
      const v = 0.27 + k * 0.078
      wire([f.at(-0.65, 0.635, v), f.at(-0.04, 0.635, v)], 0.015, silver)
      wire([f.at(-0.25, 0.635, v), f.at(-0.03, 0.635, v)], 0.02, gold)
      f.part('round', -0.668, 0.636, v, 0.046, 0.043, 0.043, LIME)
      f.part('seed', -0.668, 0.658, v, 0.018, 0.012, 0.018, '#eaff8a', 0, 0, true)
      for (const u of [-0.49, -0.12]) f.part('box', u, 0.607, v, 0.042, 0.052, 0.075, '#5b4558')
    }
    y.p('box', -0.34, 0.24, -0.02, 0.03, 0.52, 0.08, LIME, 0, true)
    y.p('box', 0.34, 0.24, -0.02, 0.03, 0.52, 0.08, LIME, 0, true)
    // Tiny brass tuning fork & glowing lime rhythm-stone on the front-right counter corner
    f.part('box', 0.76, 0.606, 0.28, 0.12, 0.032, 0.1, '#3a2848')
    wire([f.at(0.76, 0.62, 0.28), f.at(0.76, 0.69, 0.28)], 0.009, gold)
    wire(
      [f.at(0.73, 0.77, 0.28), f.at(0.735, 0.7, 0.28), f.at(0.76, 0.685, 0.28), f.at(0.785, 0.7, 0.28), f.at(0.79, 0.77, 0.28)],
      0.009,
      gold,
    )
    f.part('stone', 0.62, 0.615, 0.28, 0.055, 0.04, 0.045, '#5e347a')
    f.part('seed', 0.62, 0.636, 0.28, 0.032, 0.012, 0.026, LIME, 0, 0, true)
    // snap-on dock for Echo Mix on the front right of the plinth, with a mini shell snapped in
    f.part('post', 0.62, 0.3, 0.405, 0.1, 0.03, 0.1, '#8a8aa8', 0, PI / 2)
    f.part('band', 0.62, 0.3, 0.425, 0.1, 0.1, 0.3, COB, 0, 0, true)
    const dk = f.plane(0.62, 0.3, 0.43, 0)
    spiralShell(dk, 0, 0, 0.01, 0.5)
  }

  // =====================================================================================================
}
