// Sky Gate guests & street musician: foreground-left purple lute player with lantern & open coin case on a rug; foreground-right orange parent + green one-eyed child on shoulders, tiny lilac child, tall long-beaked yellow-coat guest; background strolling guests.
import {Set3, T, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {BENCH_BURGUNDY, BLUE_CLOTH, BOOTH_PINK, BRASS_GOLD, COAT_ORANGE, COAT_YELLOW, CREAM_CLOTH, EYE_DARK, GREEN_DARK, GREEN_ENAMEL, JEWEL_PINK, LAMP_WARM, PLUM_ENAMEL, SKIN_GREEN, SKIN_LILAC, SKIN_PURPLE, WOOD_SHOP} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('guests')
  streetMusician(s)
  foregroundRightGuests(s)
  midgroundGuests(s)
  return {group: s.finish()}
}

function streetMusician(s) {
  // Foreground-left purple alien street musician facing 3/4 toward camera playing a lute on a stool over a rug + lantern + open coin case (F1-H3)!
  const m = frameAt(3.15, -1.75, 0, -0.35, 0.92)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Woven burgundy-and-gold rug on the wet tiles
  put('cloth', block(1.65, 0.025, 1.15, 0.008).translate(0.32, 0.014, 0.05), {...BENCH_BURGUNDY})
  put('brass', block(1.5, 0.028, 1.0, 0.006).translate(0.32, 0.015, 0.05), {...BRASS_GOLD})
  put('cloth', block(1.36, 0.03, 0.86, 0.006).translate(0.32, 0.016, 0.05), {...PLUM_ENAMEL})

  // Wooden stool & seated purple musician facing 3/4 toward viewer!
  put('wood', block(0.42, 0.06, 0.36, 0.015).translate(-0.18, 0.46, 0), {...WOOD_SHOP})
  for (const sx of [-0.34, -0.02]) put('wood', block(0.05, 0.46, 0.05, 0.01).translate(sx, 0.23, 0), {...WOOD_SHOP})
  put('cloth', turned([[0.22, 0.46], [0.24, 0.88], [0.16, 1.06]], 10).translate(-0.18, 0, 0), {smooth: 40, ...GREEN_ENAMEL})
  // Purple axolotl-like smiling head with swept frills, eyes & feathered cap
  put('skin', ball(0.2, 2).scale(1.1, 0.92, 1.0).translate(-0.18, 1.24, 0.02), {smooth: 50, ...SKIN_PURPLE})
  for (const ex of [-0.07, 0.07]) put('eye', ball(0.036, 1).translate(-0.18 + ex, 1.27, 0.2), {...EYE_DARK})
  put('cloth', turned([[0.24, 0], [0.18, 0.14], [0, 0.18]], 10).rotateZ(0.2).translate(-0.22, 1.38, 0), {...PLUM_ENAMEL})
  for (const fx of [-0.22, 0.22]) put('skin', block(0.14, 0.06, 0.05, 0.02).rotateZ(fx > 0 ? 0.3 : -0.3).translate(-0.18 + fx, 1.22, 0), {...JEWEL_PINK})
  // Wooden lute held across the front of his lap
  put('wood', ball(0.18, 2).scale(1.15, 0.85, 0.55).translate(-0.04, 0.84, 0.24), {smooth: 40, ...COAT_YELLOW})
  put('wood', block(0.46, 0.05, 0.04, 0.01).rotateZ(0.45).translate(0.18, 0.98, 0.24), {...WOOD_SHOP})

  // Warm glowing brass lantern sitting beside the stool!
  put('brass', turned([[0.11, 0], [0.1, 0.06], [0.09, 0.28], [0.11, 0.34], [0, 0.38]], 8).translate(0.28, 0.03, 0.26), {...BRASS_GOLD})
  put('lamp', ball(0.08, 1).translate(0.28, 0.18, 0.26), {...LAMP_WARM})

  // Open green velvet-lined instrument case filled with odd shiny coins!
  put('enamel', block(0.58, 0.14, 0.38, 0.025).translate(0.74, 0.1, 0.12), {...GREEN_DARK})
  put('cloth', block(0.52, 0.12, 0.32, 0.015).translate(0.74, 0.13, 0.12), {...BENCH_BURGUNDY})
  put('enamel', block(0.58, 0.34, 0.08, 0.025).rotateX(-0.22).translate(0.74, 0.32, -0.08), {...GREEN_DARK})
  for (const [cx, cz, look] of [[-0.14, 0.02, BRASS_GOLD], [0.0, -0.04, LAMP_WARM], [0.14, 0.04, BRASS_GOLD], [0.04, 0.08, JEWEL_PINK]]) {
    put('brass', ball(0.052, 1).scale(1, 0.35, 1).translate(0.74 + cx, 0.19, 0.12 + cz), {...look})
  }
}

function foregroundRightGuests(s) {
  // 1. Orange parent carrying a cute GREEN ONE-EYED CHILD on their shoulders (F9-H9)!
  const m1 = frameAt(3.8, 1.0, 0, 2.75, 0.94)
  const put1 = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m1), opt)
  put1('cloth', turned([[0.28, 0.12], [0.3, 0.56], [0.24, 0.95], [0.16, 1.06]], 12), {smooth: 40, ...COAT_ORANGE})
  put1('cloth', ring(0.2, 0.065, {n: 12, m: 5}).rotateX(PI / 2).translate(0, 1.02, 0), {...BENCH_BURGUNDY})
  put1('skin', ball(0.22, 2).scale(1.05, 0.95, 1.0).translate(0, 1.24, 0), {smooth: 45, ...COAT_ORANGE})
  put1('cloth', turned([[0.14, 1.38], [0.16, 1.62], [0.12, 1.72]], 10), {smooth: 35, ...GREEN_ENAMEL})
  put1('skin', ball(0.16, 2).scale(1.12, 0.95, 1.0).translate(0, 1.84, 0), {smooth: 45, ...SKIN_GREEN})
  put1('lamp', ball(0.075, 2).translate(0.04, 1.86, 0.13), {...CREAM_CLOTH})
  put1('eye', ball(0.042, 1).translate(0.04, 1.86, 0.18), {...EYE_DARK})
  put1('skin', tube([[0.12, 1.66, 0], [0.34, 1.78, 0.08]], 0.04, {n: 6, straight: true}), {...SKIN_GREEN})

  // 2. Tiny lilac child in a cream button coat waving up (G10-H10)!
  const m2 = frameAt(3.15, 1.18, 0, 2.85, 0.84)
  const put2 = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m2), opt)
  put2('cloth', turned([[0.22, 0.08], [0.23, 0.44], [0.17, 0.72]], 10), {smooth: 40, ...CREAM_CLOTH})
  put2('skin', ball(0.2, 2).scale(1.12, 0.94, 0.96).translate(0, 0.9, 0), {smooth: 50, ...SKIN_LILAC})
  for (const ex of [-0.14, 0.14]) put2('skin', ball(0.055, 1).translate(ex, 1.06, 0), {...SKIN_LILAC})
  put2('cloth', tube([[0.16, 0.62, 0], [0.28, 0.86, 0.04]], 0.048, {n: 6, straight: true}), {...CREAM_CLOTH})

  // 3. Tall lavender long-beaked guest in a yellow trench coat & plum hat (F11-H11, clear of hook board!)
  const m3 = frameAt(3.2, 1.88, 0, -1.25, 0.96)
  const put3 = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m3), opt)
  for (const lx of [-0.1, 0.1]) put3('skin', turned([[0.055, 0], [0.055, 0.56]], 8).translate(lx, 0, 0), {...SKIN_PURPLE})
  put3('cloth', turned([[0.3, 0.42], [0.24, 0.96], [0.22, 1.38], [0.14, 1.48]], 12), {smooth: 40, ...COAT_YELLOW})
  put3('cloth', ring(0.18, 0.06, {n: 10, m: 5}).rotateX(PI / 2).translate(0, 1.48, 0), {...PLUM_ENAMEL})
  put3('skin', ball(0.2, 2).scale(1.0, 0.96, 1.15).translate(0, 1.72, 0), {smooth: 30, ...SKIN_LILAC})
  put3('skin', turned([[0.09, 0], [0.02, 0.46]], 6).rotateX(PI / 2).translate(0, 1.7, 0.18), {...SKIN_LILAC})
  put3('eye', ball(0.06, 2).translate(0.12, 1.76, 0.14), {...EYE_DARK})
  put3('cloth', turned([[0.22, 0], [0.12, 0.24], [0, 0.28]], 8).rotateX(-0.18).translate(0, 1.88, -0.06), {...PLUM_ENAMEL})
}

function midgroundGuests(s) {
  // Friendly alien guests walking through the Sky Gate portal (F6-G8)
  const crowd = [
    [8.2, -0.05, BLUE_CLOTH, SKIN_GREEN, 0.9],
    [8.5, 0.55, CREAM_CLOTH, SKIN_LILAC, 1.02],
    [10.2, 1.25, COAT_YELLOW, SKIN_LILAC, 0.92],
    [10.4, 1.85, COAT_ORANGE, BOOTH_PINK, 0.94],
  ]
  for (const [d, r, coat, head, sc] of crowd) {
    const m = frameAt(d, r, 0, 0.2, sc)
    const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
    put('cloth', turned([[0.24, 0.16], [0.26, 0.72], [0.18, 1.05]], 10), {smooth: 35, ...coat})
    put('skin', ball(0.19, 2).translate(0, 1.26, 0), {smooth: 45, ...head})
    for (const ex of [-0.07, 0.07]) put('eye', ball(0.04, 1).translate(ex, 1.28, 0.16), {...EYE_DARK})
  }
}
