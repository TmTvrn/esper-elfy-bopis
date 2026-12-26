// Green paneled shop fronts with white frames, round/arched glowing windows, striped awning, flower boxes, pink glazed-ceramic smiling ticket booth, right hook board (hats/scarves/bag), and plush burgundy benches.
import {Set3, T, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {BENCH_BURGUNDY, BLOSSOM_PINK, BLUE_CLOTH, BOOTH_PINK, BRASS_GOLD, COAT_ORANGE, COAT_YELLOW, CREAM_CLOTH, EYE_DARK, GREEN_DARK, GREEN_ENAMEL, LAMP_WARM, LEAF_VINE, PLUM_ENAMEL, STONE_TRIM, WOOD_SHOP} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('shops')
  leftShopFronts(s)
  pinkTicketBooth(s)
  rightWallAndHooks(s)
  plushBenches(s)
  return {group: s.finish()}
}

function leftShopFronts(s) {
  // Green paneled shop fronts with cream/white frames, recessed warm windows, brass armillary displays, striped awning & flower boxes (D2-G5)
  const m = frameAt(9.2, -3.55, 0, 0.65, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  put('enamel', block(6.8, 3.6, 0.85, 0.04).translate(0, 1.8, 0), {...GREEN_ENAMEL})
  put('stone', block(7.0, 0.24, 0.98, 0.03).translate(0, 3.55, 0.04), {...STONE_TRIM})
  for (const wx of [-2.05, 0.0, 2.05]) {
    put('stone', block(1.52, 2.05, 0.14, 0.03).translate(wx, 1.72, 0.44), {...STONE_TRIM})
    // Recessed warm wood interior instead of blown-out white rectangle!
    put('wood', block(1.32, 1.82, 0.16, 0.02).translate(wx, 1.72, 0.45), {...WOOD_SHOP})
    put('lamp', block(1.18, 0.14, 0.12, 0.02).translate(wx, 2.52, 0.52), {...LAMP_WARM})
    put('stone', block(0.08, 1.82, 0.08, 0.01).translate(wx, 1.72, 0.54), {...STONE_TRIM})
    put('stone', block(1.32, 0.08, 0.08, 0.01).translate(wx, 1.72, 0.54), {...STONE_TRIM})
    put('brass', ring(0.32, 0.035, {n: 12, m: 5}).translate(wx, 1.85, 0.56), {...BRASS_GOLD})
    put('wood', block(1.36, 0.34, 0.36, 0.02).translate(wx, 0.72, 0.56), {...WOOD_SHOP})
    for (const dx of [-0.38, 0, 0.38]) {
      put('cloth', ball(0.2, 1).translate(wx + dx, 0.96, 0.56), {...LEAF_VINE})
      put('cloth', ball(0.14, 1).translate(wx + dx, 1.05, 0.62), {...BLOSSOM_PINK})
    }
  }
  // Striped burgundy-and-cream fabric awning on the far-left bay
  for (let i = 0; i < 6; i++) {
    put('cloth', block(0.34, 0.08, 0.95, 0.015).rotateX(0.32).translate(-2.9 + i * 0.34, 2.95, 0.82), {...(i % 2 === 0 ? BENCH_BURGUNDY : CREAM_CLOTH)})
  }

  // Distant Collectors' Quarter warm shopfront backdrop seen through the Sky Gate arch (closes horizon behind the guests!)
  const bm = frameAt(14.6, 0.4, 0, -0.15, 1)
  const putB = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(bm), opt)
  putB('enamel', block(9.5, 4.2, 0.6, 0.04).translate(0, 2.1, 0), {...GREEN_DARK})
  putB('stone', block(9.6, 0.24, 0.72, 0.03).translate(0, 4.15, 0.05), {...STONE_TRIM})
  for (const bx of [-2.8, -0.8, 1.2, 3.2]) {
    putB('stone', block(1.4, 2.2, 0.14, 0.03).translate(bx, 1.5, 0.32), {...STONE_TRIM})
    putB('wood', block(1.2, 2.0, 0.16, 0.02).translate(bx, 1.5, 0.33), {...WOOD_SHOP})
    putB('lamp', block(1.0, 0.24, 0.12, 0.02).translate(bx, 2.25, 0.38), {...LAMP_WARM})
  }
}

function pinkTicketBooth(s) {
  // Adorable glossy pink glazed-ceramic smiling creature ticket booth right through the center of the Sky Gate (E5-G6)!
  const m = frameAt(9.4, -0.82, 0, -0.18, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  put('ceramic', block(1.22, 1.48, 1.12, 0.12).translate(0, 0.74, 0), {smooth: 35, ...BOOTH_PINK})
  put('ceramic', ball(0.76, 2).scale(1.06, 0.92, 0.96).translate(0, 1.85, 0), {smooth: 50, ...BOOTH_PINK})
  for (const sx of [-0.74, 0.74]) {
    put('ceramic', ball(0.24, 2).scale(0.85, 1.85, 0.8).rotateZ(sx > 0 ? 0.25 : -0.25).translate(sx, 1.62, 0.08), {smooth: 45, ...BOOTH_PINK})
  }
  put('ceramic', turned([[0.82, 0], [0.64, 0.18], [0.22, 0.34], [0, 0.38]], 12).translate(0, 2.42, 0), {smooth: 40, ...BOOTH_PINK})
  for (const ex of [-0.26, 0.26]) {
    put('eye', ball(0.14, 2).translate(ex, 1.98, 0.65), {...EYE_DARK})
    put('lamp', ball(0.045, 1).translate(ex + 0.04, 2.02, 0.77), {...LAMP_WARM})
  }
  put('enamel', ring(0.24, 0.042, {n: 12, m: 5, arc: PI}).rotateZ(PI).translate(0, 1.72, 0.72), {...BENCH_BURGUNDY})
  put('brass', block(0.84, 0.78, 0.14, 0.03).translate(0, 1.06, 0.56), {...BRASS_GOLD})
  put('wood', block(0.68, 0.64, 0.16, 0.02).translate(0, 1.06, 0.57), {...WOOD_SHOP})
  put('lamp', block(0.56, 0.14, 0.12, 0.02).translate(0, 1.3, 0.62), {...LAMP_WARM})
  put('wood', block(1.06, 0.1, 0.36, 0.02).translate(0, 0.68, 0.68), {...WOOD_SHOP})
}

function rightWallAndHooks(s) {
  // Right-side green paneled wall with plum-and-brass hook board (sun hat, scarves, satchel bag) clearly visible in E9-F10!
  const m = frameAt(5.0, 3.25, 0, -0.78, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  put('enamel', block(5.8, 3.6, 0.5, 0.04).translate(0, 1.8, -0.25), {...GREEN_ENAMEL})
  put('stone', block(6.0, 0.26, 0.62, 0.03).translate(0, 3.6, -0.2), {...STONE_TRIM})

  // Plum-violet & brass hook board positioned cleanly in E9-F10
  put('brass', block(2.2, 1.65, 0.1, 0.03).translate(-0.55, 1.55, 0.06), {...BRASS_GOLD})
  put('enamel', block(2.02, 1.46, 0.12, 0.02).translate(-0.55, 1.55, 0.07), {...PLUM_ENAMEL})
  put('cloth', turned([[0.32, 0], [0.28, 0.04], [0.18, 0.16], [0, 0.2]], 10).rotateX(PI / 2).translate(-1.05, 1.9, 0.18), {...CREAM_CLOTH})
  put('cloth', block(0.24, 0.72, 0.06, 0.02).rotateZ(-0.08).translate(-0.62, 1.55, 0.18), {...COAT_ORANGE})
  put('cloth', block(0.26, 0.78, 0.06, 0.02).rotateZ(0.06).translate(-0.32, 1.52, 0.18), {...BLUE_CLOTH})
  put('wood', block(0.46, 0.42, 0.14, 0.03).translate(0.16, 1.6, 0.2), {...COAT_YELLOW})
  put('brass', ring(0.18, 0.025, {n: 10, m: 4, arc: PI}).translate(0.16, 1.84, 0.18), {...BRASS_GOLD})

  // Ornate round cream-and-burgundy medallion frame on the far-right wall
  put('brass', ring(0.58, 0.065, {n: 16, m: 6}).translate(1.65, 1.68, 0.1), {...BRASS_GOLD})
  put('cloth', turned([[0.54, 0], [0.54, 0.06], [0, 0.07]], 16).rotateX(PI / 2).translate(1.65, 1.68, 0.08), {...CREAM_CLOTH})
  put('enamel', block(0.42, 0.56, 0.08, 0.03).translate(1.65, 1.68, 0.14), {...BENCH_BURGUNDY})
}

function plushBenches(s) {
  // Plush burgundy tufted benches with brass frames & studs (foreground-right H11-H12 & midground-left G4)!
  for (const [d, r, yaw] of [[3.05, 2.35, -0.78], [7.2, -2.55, 0.65]]) {
    const m = frameAt(d, r, 0, yaw, 1)
    const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
    // Ornate brass frame & legs
    for (const sx of [-0.62, 0.62]) {
      for (const sz of [-0.24, 0.24]) put('brass', block(0.08, 0.42, 0.08, 0.015).translate(sx, 0.21, sz), {...BRASS_GOLD})
    }
    put('brass', block(1.48, 0.1, 0.62, 0.02).translate(0, 0.42, 0), {...BRASS_GOLD})
    // Plush burgundy seat cushion & tufted backrest
    put('cloth', block(1.42, 0.18, 0.58, 0.06).translate(0, 0.54, 0.02), {smooth: 35, ...BENCH_BURGUNDY})
    put('cloth', block(1.42, 0.62, 0.18, 0.06).rotateX(-0.14).translate(0, 0.9, -0.24), {smooth: 35, ...BENCH_BURGUNDY})
    // Brass stud row along the bench crest
    for (let i = -3; i <= 3; i++) {
      put('brass', ball(0.035, 1).translate(i * 0.2, 1.18, -0.26), {...BRASS_GOLD})
    }
  }
}
