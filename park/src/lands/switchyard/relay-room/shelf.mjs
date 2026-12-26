// Long model-kit display shelf with yellow/violet zigzag base, pixel-face kit boxes, unfolding instruction scroll, hero shelf-top models & half-painted hand on stick.
import {Set3, T, V, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {cog, sheet} from '../../../style/pbr/parts.mjs'
import {BRASS, BRIGHT_GOLD, ENAMEL_NAVY, LAMP_WARM, NEON_CYAN, NEON_PINK, PAPER_SCROLL, ROBOT_BLACK, ROBOT_BLUE, ROBOT_ORANGE, ROBOT_PINK, ROBOT_PURPLE, ROBOT_RED, ROBOT_TEAL, ROBOT_WHITE, ROBOT_YELLOW, SLATE_DARK, STEEL_WORN} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true
const {sin} = Math

export function build() {
  const s = new Set3('shelf')
  const sm = frameAt(4.45, 1.55, 0, -0.26, 1.04)
  shelfUnit(s, sm)
  kitBoxes(s, sm)
  instructionScroll(s, sm)
  heroModels(s, sm)
  halfPaintedHand(s, sm)
  return {group: s.finish()}
}

function shelfUnit(s, sm) {
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(sm), opt)
  // Main 4.8m long steel & violet display cabinet with 3 shelves
  put('steel', block(4.9, 1.48, 0.92, 0.03).translate(0, 0.74, 0), {...ROBOT_PURPLE})
  for (const sy of [0.22, 0.68, 1.1, 1.5]) {
    put('brass', block(5.0, 0.07, 0.98, 0.015).translate(0, sy, 0.02), {...BRASS})
  }
  // Bold yellow-and-magenta zigzag trim blocks along the shelf base!
  for (let i = -9; i <= 9; i++) {
    const col = i % 2 === 0 ? ROBOT_YELLOW : ROBOT_PINK
    put('enamel', block(0.22, 0.18, 0.06, 0.01).rotateZ(i % 2 === 0 ? 0.55 : -0.55).translate(i * 0.24, 0.11, 0.49), {...col})
  }
}

function kitBoxes(s, sm) {
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(sm), opt)
  const palette = [ROBOT_YELLOW, ROBOT_PINK, ROBOT_BLUE, ROBOT_PURPLE, ROBOT_ORANGE, ROBOT_TEAL, ROBOT_RED]
  for (let i = 0; i < 11; i++) {
    const bx = -2.15 + i * 0.43
    const look = palette[i % palette.length]
    put('enamel', block(0.38, 0.38, 0.42, 0.015).translate(bx, 0.44, 0.28), {...look})
    put('enamel', block(0.24, 0.24, 0.02, 0.004).translate(bx, 0.44, 0.5), {...ENAMEL_NAVY})
    put('lamp', block(0.14, 0.04, 0.025, 0.004).translate(bx, 0.48, 0.508), {...(i % 2 ? NEON_CYAN : LAMP_WARM)})
  }
  for (let i = 0; i < 8; i++) {
    const bx = -2.0 + i * 0.58
    put('enamel', block(0.52, 0.28, 0.38, 0.015).translate(bx, 0.86, 0.28), {...palette[(i + 2) % palette.length]})
  }
  for (let i = 0; i < 10; i++) {
    const bx = -2.1 + i * 0.46
    put('glass', block(0.4, 0.28, 0.34, 0.015).translate(bx, 1.28, 0.3), {a: '#d8f0f8', b: '#78a8bc', c: '#ffffff', k: [0.22, 0, 0, 0]})
    put('enamel', block(0.26, 0.16, 0.2, 0.02).translate(bx, 1.25, 0.28), {...palette[(i + 4) % palette.length]})
  }
}

function instructionScroll(s, sm) {
  // Unfolding cream paper assembly instructions cascading cleanly over the shelf lips all the way onto the floor!
  const g = sheet((u, v) => {
    const x = -0.82 + (u - 0.5) * 0.56
    if (v < 0.62) {
      const t = v / 0.62
      return [x, 1.54 - t * 1.48, 0.58 + 0.06 * sin(t * PI * 2)]
    }
    const t = (v - 0.62) / 0.38
    return [x, 0.05 - t * 0.03, 0.62 + t * 1.18]
  }, 6, 18)
  s.add('paper', g.applyMatrix4(sm), {side: 'both', smooth: 45, ...PAPER_SCROLL})
  for (const [y, z, col] of [[1.1, 0.64, ROBOT_BLUE], [0.55, 0.63, ROBOT_RED], [0.05, 1.18, ROBOT_BLUE]]) {
    s.add('enamel', block(0.32, 0.18, 0.02, 0.004).translate(-0.82, y, z).applyMatrix4(sm), {...col})
  }
}

function heroModels(s, sm) {
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(sm), opt)

  // 1. Orange wheeled robot with smiling screen (far left of shelf)
  put('enamel', block(0.46, 0.38, 0.38, 0.05).translate(-1.85, 1.82, 0), {...ROBOT_ORANGE})
  put('enamel', block(0.28, 0.22, 0.04, 0.01).translate(-1.85, 1.84, 0.19), {...ENAMEL_NAVY})
  put('lamp', block(0.18, 0.04, 0.02, 0.004).translate(-1.85, 1.86, 0.215), {...LAMP_WARM})
  for (const dx of [-0.16, 0.16]) put('steel', turned([[0.12, -0.06], [0.12, 0.06]], 12).rotateX(PI / 2).translate(-1.85 + dx, 1.62, 0.14), {...SLATE_DARK})

  // 2. White ball eye-robot perched atop pink stepped plinth!
  for (let i = 0; i < 3; i++) put('enamel', block(0.68 - i * 0.16, 0.11, 0.56 - i * 0.12, 0.02).translate(-1.05, 1.58 + i * 0.11, 0), {...ROBOT_PINK})
  put('ceramic', ball(0.22, 3).translate(-1.05, 2.22, 0), {smooth: 60, ...ROBOT_WHITE})
  put('enamel', turned([[0.12, 0], [0.12, 0.06]], 14).rotateX(PI / 2).translate(-1.05, 2.24, 0.18), {...ENAMEL_NAVY})
  put('lamp', ring(0.085, 0.02, {n: 14, m: 6}).translate(-1.05, 2.24, 0.24), {...NEON_PINK})
  put('brass', tube([[-1.05, 1.88, 0], [-1.05, 2.02, 0]], 0.03, {n: 6, straight: true}), {...BRASS})

  // 3. Dark red gear cube
  put('enamel', block(0.36, 0.42, 0.36, 0.03).translate(-0.35, 1.74, 0), {...ROBOT_RED})
  put('brass', cog(0.14, {teeth: 8, deep: 0.03}).translate(-0.35, 1.74, 0.19), {...BRASS})

  // 4. Teal toy car with yellow hubcaps
  put('enamel', block(0.64, 0.24, 0.38, 0.05).translate(0.32, 1.72, 0.04), {...ROBOT_TEAL})
  put('enamel', block(0.36, 0.18, 0.34, 0.04).translate(0.28, 1.9, 0.04), {...ROBOT_TEAL})
  for (const dx of [-0.2, 0.2]) {
    put('steel', turned([[0.13, -0.05], [0.13, 0.05]], 12).rotateX(PI / 2).translate(0.32 + dx, 1.64, 0.22), {...SLATE_DARK})
    put('brass', turned([[0.07, -0.06], [0.07, 0.06]], 10).rotateX(PI / 2).translate(0.32 + dx, 1.64, 0.22), {...BRIGHT_GOLD})
  }

  // 5. Purple toy truck with big yellow wheels
  put('enamel', block(0.66, 0.38, 0.44, 0.05).translate(1.06, 1.82, 0.04), {...ROBOT_PURPLE})
  for (const dx of [-0.2, 0.2]) {
    put('steel', turned([[0.16, -0.06], [0.16, 0.06]], 12).rotateX(PI / 2).translate(1.06 + dx, 1.66, 0.24), {...SLATE_DARK})
    put('brass', turned([[0.095, -0.07], [0.095, 0.07]], 10).rotateX(PI / 2).translate(1.06 + dx, 1.66, 0.24), {...BRIGHT_GOLD})
  }

  // 6. Big black-and-gold hero robot with glowing cyan smiling screen & articulated arms!
  const rx = 1.88
  put('enamel', block(0.68, 0.36, 0.48, 0.08).translate(rx, 1.72, 0.02), {...ROBOT_BLACK})
  for (const dx of [-0.26, 0.26]) put('brass', turned([[0.16, -0.08], [0.16, 0.08]], 14).rotateX(PI / 2).translate(rx + dx, 1.68, 0.22), {...BRIGHT_GOLD})
  put('enamel', turned([[0.28, 1.86], [0.3, 2.26], [0.22, 2.34]], 14).translate(rx, 0, 0.02), {smooth: 45, ...ROBOT_BLACK})
  put('brass', turned([[0.26, 2.32], [0.28, 2.66], [0.2, 2.74], [0, 2.76]], 16).translate(rx, 0, 0.02), {smooth: 50, ...BRIGHT_GOLD})
  put('enamel', ball(0.21, 2).scale(1.12, 0.85, 0.65).translate(rx, 2.52, 0.16), {smooth: 50, ...ENAMEL_NAVY})
  // Smiling cyan face on screen
  put('lamp', tube([[rx - 0.1, 2.48, 0.3], [rx, 2.43, 0.31], [rx + 0.1, 2.48, 0.3]], 0.018, {n: 6}), {...NEON_CYAN})
  for (const dx of [-0.07, 0.07]) put('lamp', ball(0.028, 1).translate(rx + dx, 2.56, 0.3), {...NEON_CYAN})
  // Articulated arms reaching up!
  put('enamel', tube([[rx - 0.28, 2.22, 0.04], [rx - 0.52, 2.32, 0.08], [rx - 0.72, 2.22, 0.1]], 0.065, {n: 8}), {...ROBOT_BLUE})
  put('brass', tube([[rx + 0.28, 2.22, 0.04], [rx + 0.45, 2.34, 0.08]], 0.065, {n: 8}), {...BRIGHT_GOLD})
}

function halfPaintedHand(s, sm) {
  // Half-painted pink-and-white giant robot hand drying on a stick on the far-right end of the shelf!
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(sm), opt)
  const hx = 2.48
  // Drying stick standing on shelf
  put('wood', tube([[hx, 1.54, 0.12], [hx, 2.02, 0.12]], 0.024, {n: 6, straight: true}), {...BRASS})
  // Palm: half white primer (left), half bright glossy pink (right)
  put('ceramic', block(0.18, 0.32, 0.12, 0.03).translate(hx - 0.08, 2.15, 0.12), {...ROBOT_WHITE})
  put('enamel', block(0.18, 0.32, 0.12, 0.03).translate(hx + 0.08, 2.15, 0.12), {...ROBOT_PINK})
  // 5 splayed fingers (3 white, 2 pink!)
  const fingers = [[-0.22, 2.26, 0.55, ROBOT_WHITE], [-0.14, 2.42, 0.25, ROBOT_WHITE], [-0.02, 2.48, 0.05, ROBOT_WHITE], [0.1, 2.44, -0.15, ROBOT_PINK], [0.22, 2.32, -0.38, ROBOT_PINK]]
  for (const [fx, fy, rz, look] of fingers) {
    put('enamel', block(0.075, 0.26, 0.08, 0.025).rotateZ(rz).translate(hx + fx, fy, 0.12), {...look})
  }
}
