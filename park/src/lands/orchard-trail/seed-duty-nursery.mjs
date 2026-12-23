// The Seed Duty nursery table in front of the lowest terrace.
import {FY, STONE, BRASS, PI} from './terrace-palette.mjs'

export function buildSeedDutyNursery({shade, put, loft, gold, sun, terraPot, line, beam, sign, bean, gem, green, glow}) {
  // 4. SEED DUTY: a nursery table in front of the lowest terrace. A shield-shaped green sign with a brass sprout roundel and
  //    a red "Seed duty" ribbon; terracotta pots with colorful alien seedlings; stacked spare pots; painted floor contact shadow;
  //    and a faceted Pod Guard seed sprite on the run (merged into grove to save 4 tube draw calls).
  //    The armoured Pod Guard himself stands in the A4 north bay (art-garden.mjs); this piece carries the rest of the scene.
  // =====================================================================================================================
  {
    const tx = 8.9,
      tz = 47.05,
      ty = FY + 0.72,
      ly = 0.72
    shade([tx, 0.006, tz], 1.06, 0.56, '#4d2336')
    put('box', tx, ty - 0.03, tz, 1.7, 0.07, 0.7, STONE[2])
    put('box', tx, ty + 0.01, tz, 1.74, 0.03, 0.74, BRASS)
    for (const [sx, sz] of [[-0.75, -0.28], [0.75, -0.28], [-0.75, 0.28], [0.75, 0.28]]) {
      put('box', tx + sx, FY + 0.34, tz + sz, 0.1, 0.68, 0.1, '#6a4a2a')
      shade([tx + sx, 0.008, tz + sz], 0.12, 0.12, '#3c1a2d')
      loft(
        [[0, 0.075, gold], [0.08, 0.075, '#a35927'], [0.11, 0.068, sun]].map(([dy, r, c]) => [[tx + sx, dy, tz + sz], r, r, c]),
        6,
      )
    }
    put('box', tx, FY + 0.16, tz, 1.5, 0.05, 0.6, '#6a4a2a')
    // Lower nursery shelf: stacked terracotta pots & a copper watering flask.
    for (const [dx, dz, r, v] of [[-0.48, -0.06, 0.085, 0], [-0.26, 0.08, 0.08, 1], [0.12, -0.04, 0.09, 3], [0.44, 0.06, 0.08, 2]])
      terraPot(tx + dx, 0.185, tz + dz, r, v)
    loft(
      [[0.19, 0.09, '#8d3f2e'], [0.26, 0.11, '#d4733d'], [0.36, 0.07, gold], [0.42, 0.04, sun]].map(([y, r, c]) => [[tx - 0.06, y, tz + 0.12], r, r, c]),
      8,
    )
    line([[tx - 0.02, 0.28, tz + 0.12], [tx + 0.14, 0.34, tz + 0.12], [tx + 0.2, 0.38, tz + 0.12]], 0.016, gold, 4)
    // Tabletop bevelled seedling propagation tray with 6 detailed terracotta pots & colorful alien sprouts.
    put('box', tx + 0.06, ty + 0.05, tz, 1.22, 0.08, 0.52, '#5d4129')
    for (let i = 0; i < 6; i++) {
      const px = tx - 0.42 + i * 0.19,
        pz = tz + (i % 2 ? 0.11 : -0.11)
      terraPot(px, ly + 0.088, pz, 0.068, i % 4)
    }
    // Shield sign on two posts: dark green shield with faceted brass rim, the sprout roundel and the red ribbon.
    for (const dx of [-0.68, 0.68]) beam([tx + dx, FY + 0.7, tz + 0.3], [tx + dx, FY + 2.3, tz + 0.3], 0.03, '#4a3a22')
    put('box', tx, FY + 1.9, tz + 0.28, 1.5, 0.62, 0.06, '#1f5a3b')
    put('box', tx, FY + 1.9, tz + 0.25, 1.58, 0.7, 0.05, BRASS)
    put('tri', tx, FY + 1.43, tz + 0.28, 1.2, 0.5, 0.06, '#1f5a3b', 0, 0, PI)
    put('tri', tx, FY + 1.41, tz + 0.25, 1.3, 0.56, 0.05, BRASS, 0, 0, PI)
    put('post', tx, FY + 1.66, tz + 0.2, 0.2, 0.03, 0.2, BRASS, PI / 2)
    put('post', tx, FY + 1.66, tz + 0.18, 0.16, 0.03, 0.16, '#1f5a3b', PI / 2)
    put('seed', tx, FY + 1.62, tz + 0.16, 0.012, 0.05, 0.012, '#6aa84a')
    put('round', tx - 0.045, FY + 1.72, tz + 0.16, 0.05, 0.012, 0.03, '#8fc04b', 0, 0, 0.5)
    put('round', tx + 0.045, FY + 1.72, tz + 0.16, 0.05, 0.012, 0.03, '#8fc04b', 0, 0, -0.5)
    sign('Seed duty', tx, FY + 1.95, tz + 0.2, 1.2, 0.28, '#b3232f', 0, '#f6e7c8')
    sign('Pod guard', tx, FY + 2.2, tz + 0.2, 0.9, 0.2, '#1f5a3b', 0, '#e8c25a')
    // Upgraded faceted Pod Guard seed sprite mid-stride on the table's east end (with twin leaf ears, brass sash badge and contact shadow).
    const sx = tx + 0.66,
      sz = tz - 0.02
    bean([sx, ly + 0.028, sz], 0.62, 0.145, true)
    // Tiny dark-green & brass Pod Guard duty sash on the sprite's chest.
    gem([sx + 0.03, ly + 0.16, sz - 0.11], 0.042, 0.042, 0.024, green, 6, gold)
    gem([sx + 0.03, ly + 0.16, sz - 0.125], 0.02, 0.02, 0.015, sun, 5)
    glow(tx, FY + 0.05, tz, 1.2)
  }
}
