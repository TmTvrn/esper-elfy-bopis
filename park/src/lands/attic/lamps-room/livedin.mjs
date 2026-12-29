// Lived-in Attic details — (1) The Folder's Crafting Table (left foreground:
// colored origami sheets, half-made coral kite, finished teal lantern pod, glue
// pot + brush, three-lens brass spectacles, craft stool, floor scraps), (2) The
// Nap Drawer Chest (right foreground: walnut-and-brass chest with mini dome
// lamp, folded blanket, pulled-open drawer with tiny lavender alien sleeper +
// antennae under a 6-patch quilt + bead nightlight), and (3) Cozy reading
// cushion with open storybook, pink alien slippers, and mint ceramic cup.
import {Set3, block, turned, slab, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {gem} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('livedin')

  // ── 1. THE FOLDER'S CRAFTING TABLE (left foreground, x = -2.15, z = 2.35) ──
  const fx = -2.15, fz = 2.35, fYaw = 0.35
  const fLocal = (lx, ly, lz) => [
    fx + Math.cos(fYaw) * lx + Math.sin(fYaw) * lz,
    ly,
    fz - Math.sin(fYaw) * lx + Math.cos(fYaw) * lz,
  ]
  // Beveled warm timber tabletop + 4 splayed dark-plum legs touching y = 0
  s.add('wood', block(0.96, 0.06, 0.68, 0.018), {
    at: fLocal(0, 0.78, 0), turn: [0, fYaw, 0], a: '#b06444', b: '#5a2a24', wear: 0.20,
  })
  for (const sx of [-0.38, 0.38]) {
    for (const sz of [-0.24, 0.24]) {
      s.add('wood', tube([fLocal(sx, 0.76, sz), fLocal(sx * 1.14, 0, sz * 1.14)], 0.028, {n: 6, steps: 4}), {
        a: '#522832', b: '#2c141c', smooth: 40,
      })
    }
  }
  // Small three-legged wooden craft stool tucked beside the crafting table
  const stx = -0.68, stz = 0.28
  s.add('wood', turned([[0.18, 0], [0.18, 0.045], [0.16, 0.055]], 12), {
    at: fLocal(stx, 0.44, stz), a: '#9e5838', b: '#4e2618', smooth: 45,
  })
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094 + 0.4
    s.add('wood', tube([
      fLocal(stx + Math.cos(a) * 0.11, 0.44, stz + Math.sin(a) * 0.11),
      fLocal(stx + Math.cos(a) * 0.16, 0, stz + Math.sin(a) * 0.16),
    ], 0.022, {n: 6, steps: 3}), {a: '#522832', b: '#2c141c', smooth: 40})
  }
  // Stacked colored origami paper sheets
  const sheetTints = ['#f7ead0', '#e8583c', '#f2c867', '#3f74c8']
  for (let i = 0; i < 6; i++) {
    s.add('paper', block(0.26, 0.010, 0.22, 0.002), {
      at: fLocal(-0.28, 0.815 + i * 0.011, 0.10), turn: [0, fYaw + (i % 3 - 1) * 0.12, 0],
      a: '#ffffff', tint: sheetTints[i % sheetTints.length],
    })
  }
  // Half-made coral diamond paper kite
  s.add('paper', slab([[0, 0.16], [0.14, 0], [0, -0.14], [-0.14, 0]], 0.016, 0.004), {
    at: fLocal(0.06, 0.83, -0.02), turn: [PI / 2 - 0.18, fYaw + 0.3, 0], a: '#ffffff', tint: '#f06a48',
  })
  // Finished teal origami lantern pod standing on table
  s.add('crystal', gem(0.085, 0.12, 0.08, 5, 0.02), {
    at: fLocal(0.04, 0.90, 0.20), a: '#ffffff', b: '#388480', tint: '#8fe4dc',
  })
  // Blue ceramic glue pot + wooden brush
  s.add('ceramic', turned([[0.055, 0], [0.065, 0.07], [0.048, 0.10], [0.052, 0.115]], 10), {
    at: fLocal(0.32, 0.81, 0.12), a: '#5c84d6', b: '#2a4688', smooth: 45,
  })
  s.add('wood', tube([fLocal(0.32, 0.88, 0.12), fLocal(0.38, 1.04, 0.16)], 0.009, {n: 5, steps: 3}), {a: '#a8603c'})
  // Three-lens brass alien spectacles resting on front edge of table!
  for (let i = 0; i < 3; i++) {
    s.add('brass', ring(0.036, 0.007, {n: 12, m: 4}), {
      at: fLocal(-0.08 + i * 0.075, 0.822, -0.20), turn: [PI / 2, fYaw, 0], a: '#f0c454', smooth: 40,
    })
  }
  // Colorful paper scraps scattered on the attic floor around the table
  for (let i = 0; i < 10; i++) {
    const a = i * 1.15
    const r = 0.55 + (i % 3) * 0.18
    s.add('paper', block(0.075, 0.006, 0.055, 0.001), {
      at: [fx + Math.cos(a) * r, 0.008, fz + Math.sin(a) * r], turn: [0, i * 0.9, 0],
      a: '#ffffff', tint: sheetTints[i % sheetTints.length],
    })
  }

  // ── 2. THE NAP DRAWER CHEST (right foreground, x = +2.20, z = 2.30) ──
  const nx = 2.20, nz = 2.30, nYaw = -0.45
  const nLocal = (lx, ly, lz) => [
    nx + Math.cos(nYaw) * lx + Math.sin(nYaw) * lz,
    ly,
    nz - Math.sin(nYaw) * lx + Math.cos(nYaw) * lz,
  ]
  // Low plum-and-walnut chest of drawers resting solidly on y = 0
  s.add('paintedWood', block(1.06, 0.08, 0.52, 0.018), {at: nLocal(0, 0.04, 0), turn: [0, nYaw, 0], a: '#3a2560', b: '#22143c'})
  s.add('paintedWood', block(0.98, 0.62, 0.46, 0.02), {at: nLocal(0, 0.39, 0), turn: [0, nYaw, 0], a: '#5a408c', b: '#321e58'})
  // Rich warm walnut tabletop with thin brass molding trim (no blown-out flat yellow slab)
  s.add('wood', block(1.08, 0.055, 0.54, 0.015), {at: nLocal(0, 0.72, 0), turn: [0, nYaw, 0], a: '#6e3e28', b: '#381c12', wear: 0.16})
  s.add('brass', block(1.10, 0.018, 0.56, 0.006), {at: nLocal(0, 0.695, 0), turn: [0, nYaw, 0], a: '#d8a440', b: '#784e14'})
  // Cozy mini brass dome lamp + neatly folded rose-and-cream throw blanket resting on chest top
  s.add('brass', turned([[0.09, 0], [0.05, 0.06], [0.022, 0.20], [0.03, 0.22]], 10), {
    at: nLocal(0.32, 0.745, -0.02), a: '#e2b24a', b: '#7c5214', smooth: 45,
  })
  s.add('lamp', turned([[0.15, 0], [0.13, 0.08], [0.06, 0.14], [0, 0.16]], 12), {
    at: nLocal(0.32, 0.92, -0.02), a: '#ffd88a', smooth: 45,
  })
  s.add('cloth', block(0.36, 0.055, 0.28, 0.018), {
    at: nLocal(-0.22, 0.775, -0.02), turn: [0, nYaw + 0.08, 0], a: '#f0a6c4', b: '#a45478',
  })
  s.add('cloth', block(0.32, 0.045, 0.24, 0.016), {
    at: nLocal(-0.20, 0.822, -0.02), turn: [0, nYaw - 0.06, 0], a: '#fff2d8', b: '#c4a888',
  })
  // Upper closed drawer with twin pink gem knobs
  s.add('paintedWood', block(0.88, 0.22, 0.04, 0.01), {at: nLocal(0, 0.55, 0.23), turn: [0, nYaw, 0], a: '#7c62b8', b: '#483278'})
  for (const gx of [-0.32, 0.32]) {
    s.add('crystal', ball(0.036, 1), {at: nLocal(gx, 0.55, 0.26), a: '#ffd0e6', smooth: 40})
  }
  // Bottom drawer pulled open forward (+z local) revealing tiny lavender alien sleeper!
  const dz = 0.34
  s.add('wood', block(0.86, 0.04, 0.44, 0.008), {at: nLocal(0, 0.13, dz), turn: [0, nYaw, 0], a: '#966034', b: '#523018'})
  for (const sx of [-0.42, 0.42]) {
    s.add('wood', block(0.035, 0.21, 0.44, 0.008), {at: nLocal(sx, 0.22, dz), turn: [0, nYaw, 0], a: '#966034', b: '#523018'})
  }
  s.add('paintedWood', block(0.88, 0.24, 0.04, 0.01), {at: nLocal(0, 0.24, dz + 0.21), turn: [0, nYaw, 0], a: '#7c62b8', b: '#483278'})
  s.add('brass', ring(0.052, 0.012, {n: 12, m: 5}), {at: nLocal(0, 0.26, dz + 0.25), turn: [0, nYaw, 0], a: '#f0c454', smooth: 40})
  // Fluffy cream pillow + tiny sleeping lavender alien head with twin antennae + 6-patch quilt + bead nightlight
  s.add('cloth', ball(0.16, 1), {at: nLocal(-0.24, 0.22, dz), size: [1.0, 0.48, 1.0], a: '#fff3dc', smooth: 45})
  s.add('skin', ball(0.115, 2), {at: nLocal(-0.22, 0.32, dz), a: '#d4c2ff', b: '#8e78c8', smooth: 45})
  // Twin adorable alien antennae bobbing above the sleeper's head
  for (const ax of [-0.05, 0.05]) {
    s.add('skin', tube([nLocal(-0.22 + ax, 0.41, dz), nLocal(-0.24 + ax * 1.8, 0.52, dz + 0.02)], 0.010, {n: 5, steps: 4}), {
      a: '#d4c2ff', b: '#8e78c8',
    })
    s.add('lamp', ball(0.022, 1), {at: nLocal(-0.24 + ax * 1.8, 0.53, dz + 0.02), a: '#ffe49c', smooth: 40})
  }
  const qTints = ['#8fe0cf', '#ffd98c', '#ff9ec4', '#9fb4f0', '#fff3dc', '#c9a4ff']
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 2; j++) {
      s.add('cloth', block(0.155, 0.036, 0.165, 0.008), {
        at: nLocal(0.02 + i * 0.15, 0.30 - i * 0.015, dz - 0.08 + j * 0.17),
        turn: [0, nYaw, -0.08 * i], a: '#ffffff', tint: qTints[(i * 2 + j * 3) % qTints.length],
      })
    }
  }
  // Tiny glowing bead nightlight perched on the drawer corner
  s.add('lamp', ball(0.048, 1), {at: nLocal(0.36, 0.36, dz + 0.14), a: '#ffebb0', smooth: 45})

  // ── 3. COZY READING CUSHION, OPEN BOOK, ALIEN SLIPPERS & MINT CUP (framed cleanly in center-left) ──
  const cx = -0.85, cz = 2.68
  s.add('cloth', ball(0.28, 2), {at: [cx, 0.11, cz], size: [1.2, 0.42, 1.05], a: '#7f8fe0', b: '#4a569e', smooth: 45})
  // Open golden storybook resting on cushion
  for (const sx of [-1, 1]) {
    s.add('paper', block(0.16, 0.016, 0.22, 0.004), {
      at: [cx + sx * 0.075, 0.24, cz], turn: [0, 0.22, -sx * 0.32], a: sx > 0 ? '#f6d274' : '#e4b248',
    })
  }
  // Mint ceramic tea cup beside cushion
  s.add('ceramic', turned([[0.048, 0], [0.058, 0.095], [0.052, 0.11]], 10), {
    at: [cx + 0.38, 0.005, cz + 0.16], a: '#68c8be', b: '#327c78', smooth: 45,
  })
  // Pair of pink alien slippers with twin little pom-antennae
  for (const sx of [-1, 1]) {
    const slx = cx - 0.38 + sx * 0.10, slz = cz + 0.22 + sx * 0.02
    s.add('cloth', block(0.11, 0.045, 0.24, 0.018), {
      at: [slx, 0.025, slz], turn: [0, 0.35, 0], a: '#ff9ec4', b: '#c45e88', smooth: 40,
    })
    s.add('cloth', ball(0.062, 1), {
      at: [slx, 0.06, slz - 0.05], size: [1.0, 0.72, 1.1], a: '#ffd0e2', smooth: 40,
    })
    for (const ax of [-0.025, 0.025]) {
      s.add('cloth', ball(0.018, 1), {at: [slx + ax, 0.115, slz - 0.07], a: '#fff0a8', smooth: 40})
    }
  }

  return {group: s.finish(), tick: () => {}}
}
