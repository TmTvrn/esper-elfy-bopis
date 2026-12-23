// Toy display figures placed beside their shelf runs: Split Grins and Madam Lining in the Grin Theatre, Mutation Station and
// Goo Crew at the Goo Sluice, Deep Glow at Understone, Sniffle at the Agate Lagoon. Coordinates: x, height, north (plan metres).
import {placeCast} from '../../people/sculpted-cast.mjs'
import {V, ctx} from '../../core/scene-context.mjs'
import {PI, frame} from '../../people/figure-frame.mjs'
import {shardling, vug} from '../../people/deep-glow-figures.mjs'
import {bubblepox} from '../../people/goo-figures.mjs'
import {sniffle} from '../../people/sniffle-figure.mjs'
import {mutation} from '../../people/mutation-station.mjs'
import {L0, plinth} from './theatre-plinth.mjs'
import {liningCounter} from './madam-lining.mjs'
import {grinCounter} from './split-grins-stand.mjs'

// ================================================================================================================
// DEEP GLOW (Studio 8-10): original mineral creatures. Dame Clast is grouped with the crystal creatures.
// ================================================================================================================

// ================================================================================================================
// GOO CREW / GLOOP LAB (Studio 11, 13): kept with the goo wall at the Goo Sluice.
// ================================================================================================================

// ================================================================================================================
// CABINET 13 (Studio 17, 19): youthful storybook cast. Walnut cupboards, pearl chimes, lilac velvet, gold lining.
// ================================================================================================================

export function buildTheatreCast() {
  // ---- SPLIT GRINS pocket (Grin Theatre, level G): south wall z 60.3, aisle north of the plinth stays 2.4 m ---------------
  ctx.group('detailsG')
  grinCounter()
  // ---- Cabinet 13: Madam Lining beside the L1/W run (z 62.5..69.5), run face x -39.05; aisle to the seats x -34.7 ---------
  liningCounter()

  // ---- GOO SLUICE (level 0): east wall, x -29.0..-28.15 ---------------------------------------------------------------
  ctx.group('details0')
  {
    const f = frame(-28.18, L0, 34.5, 0, 1)
    mutation(f)
    // Goo Crew / Gloop Lab stand
    const nz = 37.5,
      ex = -28.18
    ctx.put('box', ex - 0.04, L0 + 1.2, nz, 0.06, 1.8, 1.9, '#12383a', 0, 0, 0, false)
    ctx.sign('Goo Crew', ex - 0.1, L0 + 1.95, nz + 0.5, 0.8, 0.2, '#12383a', -PI / 2, '#d4f06a')
    ctx.sign('Gloop Lab', ex - 0.1, L0 + 1.95, nz - 0.5, 0.8, 0.2, '#12383a', -PI / 2, '#7ee8ff')
    for (const [dz, key] of [[0.5, 'jelly'], [-0.5, 'bubble']]) {
      plinth(ex - 0.38, L0, nz + dz, 0.7, 0.7, 0.4, key === 'jelly' ? '#ff4fa3' : '#3a2a6a', key === 'jelly' ? '#d4f06a' : '#7ee8ff')
      if (key === 'jelly') placeCast(ctx.groups.details0, 'jellykeep', V(ex - 0.38, L0 + 0.424, nz + dz), [0.69, 1.19, 0.69], -PI / 2)
      else bubblepox(frame(ex - 0.38, L0 + 0.4, nz + dz, 0, 1.15))
    }
  }

  // ---- UNDERSTONE: Deep Glow cradle in the south-east pocket (aisle to S5/I stays 4 m, S5/E gap 0.3 m) ----------------
  {
    const x0 = 2.1,
      x1 = 5.4,
      z0 = 57.5,
      cx = (x0 + x1) / 2
    ctx.put('box', cx, L0 + 1.2, z0 + 0.04, x1 - x0, 2.2, 0.06, '#4d4290', 0, 0, 0, true) // lit violet backdrop, so the granite Vug and the cloaked figures read against it
    ctx.sign('Deep Glow', cx, L0 + 2.05, z0 + 0.09, 2.2, 0.4, '#3a2370', PI, '#ffe14a')
    // rock cradle: dark base slab, rough boulders on the rim, crystal clusters at both ends
    plinth(cx, L0, z0 + 0.7, x1 - x0, 1.2, 0.22, '#2b2540', '#6a4ac0')
    for (const [dx, dz, s] of [[-1.5, -0.4, 0.32], [-1.35, 0.45, 0.22], [1.5, -0.35, 0.3], [1.4, 0.5, 0.2], [0, -0.55, 0.2]])
      ctx.put('stone', cx + dx, L0 + 0.22 + s * 0.4, z0 + 0.7 + dz, s, s * 0.8, s, '#3b3550', 0, dx, 0)
    for (const [dx, dz, h] of [[-1.45, -0.1, 0.9], [-1.6, 0.2, 0.6], [1.5, 0.0, 0.8], [1.62, -0.2, 0.55], [1.4, 0.25, 0.5]]) {
      ctx.put('spire', cx + dx, L0 + 0.22 + h / 2, z0 + 0.7 + dz, 0.09, h, 0.09, '#8f45d8', 0, 0, 0, false)
      ctx.put('spire', cx + dx, L0 + 0.22 + h * 0.88, z0 + 0.7 + dz, 0.04, h * 0.25, 0.04, '#7ff0ff', 0, 0, 0, true)
    }
    // facing north, 1.0 m spacing: Shardling, Dame Clast (with the crystal creatures), Vug
    placeCast(ctx.groups.details0, 'dame_clast', V(cx, L0 + 0.244, z0 + 0.7), [0.88, 1.42, 0.96], PI)
    ctx.sign('Dame Clast', cx, L0 + 0.1, z0 + 1.32, 0.8, 0.14, '#3a2370', PI, '#ffe14a')
    for (const [dx, fn, sc, name] of [[-1.0, shardling, 1.1, 'Shardling'], [1.0, vug, 1.1, 'Vug']]) {
      const f = frame(cx + dx, L0 + 0.22, z0 + 0.7, -PI / 2, sc)
      fn(f)
      ctx.sign(name, cx + dx, L0 + 0.1, z0 + 1.32, 0.8, 0.14, '#3a2370', 0, '#ffe14a')
    }
  }

  // ---- AGATE LAGOON: Sniffle's walnut cabinet at the west end of the aisle, facing east -----------------------------------
  {
    const nx = -35.0,
      nz = 48.3
    const walnut = '#4a2d22',
      wl = '#6a4030'
    ctx.put('box', nx - 0.28, L0 + 0.9, nz, 0.06, 1.8, 1.5, walnut, 0, 0, 0, false) // back
    for (const dz of [-1, 1]) ctx.put('box', nx - 0.02, L0 + 0.9, nz + dz * 0.76, 0.5, 1.8, 0.06, wl, 0, 0, 0, false) // sides
    ctx.put('box', nx - 0.02, L0 + 1.83, nz, 0.56, 0.06, 1.62, wl, 0, 0, 0, false)
    ctx.put('box', nx - 0.02, L0 + 0.04, nz, 0.5, 0.08, 1.5, wl, 0, 0, 0, false)
    ctx.put('box', nx - 0.245, L0 + 0.92, nz, 0.012, 1.7, 1.4, '#3d6a85', 0, 0, 0, true) // lit lagoon-blue back so periwinkle Sniffle and the pearls read
    for (let i = 0; i < 7; i++) {
      const a = -PI * 0.4 + (i * PI * 0.8) / 6
      ctx.put(
        'seed',
        nx - 0.05,
        L0 + 1.7 - 0.2 * Math.cos(a * 1.4) + 0.08,
        nz + 0.6 * Math.sin(a),
        0.022,
        0.022,
        0.022,
        '#f4f0e8',
        0,
        0,
        0,
        true,
      ) // pearl chimes
      ctx.beam(
        [nx - 0.05, L0 + 1.78, nz + 0.6 * Math.sin(a)],
        [nx - 0.05, L0 + 1.55 - 0.1 * Math.cos(a * 1.4), nz + 0.6 * Math.sin(a)],
        0.004,
        '#d8d0c0',
      )
    }
    const f = frame(nx, L0 + 0.08, nz, PI, 1.3)
    sniffle(f)
    ctx.sign('Sniffle', nx + 0.2, L0 + 1.95, nz, 0.8, 0.2, '#2a1030', PI / 2, '#d8c8ff')
  }
}
