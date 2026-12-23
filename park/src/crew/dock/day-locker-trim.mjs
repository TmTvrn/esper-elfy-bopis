// Guest locker hall: parcel doors with a lit scan window and teal rails on the day lockers in reach.
import {ctx} from '../../core/scene-context.mjs'

export function buildDayLockerTrim({use}) {
  // Guest locker hall (c19, blockout rotation 2): the 60 day lockers and the 12 parcel holds shared one checker of doors, so the
  // BOPIS hold read as just a short bank. Parcel doors get one butter-yellow skin with a lit scan window, an amber header and a gold
  // pickup apron; the day bank gets teal rails around the 0.4-1.2 m rows that a child or wheelchair user can reach.
  {
    use('shell0')
    const b60 = [8.2, 0.2, 6, 0.55],
      b12 = [15, 0.2, 3, 0.55],
      zf = 0.2 + 0.55 // plan footprints in D.items (HELP room); door faces look north at z .75
    // In the new plan the bank stands in two halves of thirty, so each half has its own rails.
    const n60 = ctx.P.streets ? 2 : 1,
      w60 = b60[2] / n60
    for (let i = 0; i < n60; i++)
      for (const yy of [0.4, 1.2]) ctx.box(b60[0] + w60 * (i + 0.5), yy, zf + 0.045, w60 - 0.03, 0.045, 0.03, '#2fb7b0', 0, 0, 0, true)
    for (let i = 0; i < n60; i++)
      for (const xx of [b60[0] + w60 * i + 0.015, b60[0] + w60 * (i + 1) - 0.015])
        ctx.box(xx, 0.8, zf + 0.045, 0.04, 0.84, 0.03, '#2fb7b0', 0, 0, 0, true)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 2; j++) {
        const o = (i + 0.5) / 6,
          cx = b12[0] + b12[2] * o,
          cy = ((j + 0.5) * 1.4) / 2,
          dw = b12[2] / 6 - 0.07
        ctx.box(cx, cy, zf + 0.04, dw, 0.7 - 0.07, 0.02, '#f7cf4a')
        ctx.box(cx, cy + 0.2, zf + 0.05, dw * 0.7, 0.11, 0.012, '#2a2242') // ink backing so the scan window keeps contrast in grayscale (C37)
        ctx.box(cx, cy + 0.2, zf + 0.056, dw * 0.62, 0.07, 0.012, '#6ff0e6', 0, 0, 0, true)
        ctx.box(cx + dw * 0.34, cy - 0.12, zf + 0.056, 0.05, 0.14, 0.016, '#2a2242')
      }
    ctx.box(b12[0] + b12[2] / 2, 1.46, zf + 0.03, b12[2] + 0.1, 0.1, 0.1, '#e8942c')
    ctx.box(b12[0] + b12[2] / 2, 0.7, zf + 0.047, b12[2] - 0.02, 0.03, 0.012, '#e8942c')
    ctx.box(b12[0] + b12[2] / 2, 0.012, zf + 0.55, b12[2] + 0.1, 0.02, 1.0, '#f4c24a', 0, 0, 0, true)
    ctx.box(b12[0] + b12[2] / 2, 0.016, zf + 1.1, b12[2] + 0.1, 0.02, 0.08, '#e8942c', 0, 0, 0, true)
  }
}
