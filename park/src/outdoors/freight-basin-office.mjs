// Freight Basin: the harbour office.
import {OFX, OFZ, pad, put, ST, TIM, CREAM, box, slab, beam, AMB, CORAL, sign, X1, Z1, QY, MINT, tube} from './freight-basin-kit.mjs'
import {cos, sin} from '../core/scene-context.mjs'
import {tau} from '../core/math.mjs'

export function office() {
  const x = OFX,
    z = OFZ,
    y = 0.02
  // Flush stone plaza slab meeting the east quay apron (x -109.6, y 0.02) so the office sits solidly above ground
  pad([-109.6, 90, 8.2, 15], -0.24, 0.26, '#8c7ea5')
  put('flute', x, 0.26, z, 4.15, 0.56, 4.15, ST[2])
  put('post', x, 0.62, z, 3.45, 0.2, 3.45, ST[4])
  put('post', x, y + 1.05, z, 3.3, 1.0, 3.3, '#2f9a86')
  put('post', x, y + 2.5, z, 3.2, 1.9, 3.2, '#f2dcb2')
  put('post', x, y + 3.5, z, 3.38, 0.14, 3.38, TIM[1])
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8 + tau / 16
    put('box', x + 3.2 * cos(a), y + 2.4, z + 3.2 * sin(a), 0.1, 0.95, 1.0, '#2a2c50', 0, a)
    put('box', x + 3.12 * cos(a), y + 2.4, z + 3.12 * sin(a), 0.06, 1.1, 1.15, CREAM, 0, a)
  }
  // Four consistent 0.175 m risers from the quay slab (y 0.02, rooted to -0.04) up to a flush 0.98 m door landing (y 0.72), with solid handrails
  const yBot = -0.04
  for (let i = 0; i < 3; i++) {
    const top = y + (i + 1) * 0.175,
      h = top - yBot,
      sx = -111.5 + i * 0.36
    box(sx, yBot + h / 2, z, 0.36, h, 1.8, TIM[1])
    box(sx - 0.15, top + 0.006, z, 0.065, 0.014, 1.76, CREAM)
  }
  // Top landing tucked flush into the door threshold (x -110.60..-109.62, top y 0.72)
  {
    const top = y + 0.7,
      h = top - yBot
    box(-110.11, yBot + h / 2, z, 0.98, h, 1.8, TIM[1])
    box(-110.57, top + 0.006, z, 0.065, 0.014, 1.76, CREAM)
    box(x - 3.34, top + 0.01, z, 0.14, 0.025, 1.5, CREAM)
  }
  // Solid sloped cheek stringers and continuous dual handrails (clear width 1.64 m >= 1.1 m)
  for (const s of [-1, 1]) {
    const rz = z + s * 0.86
    slab('x', -111.68, -110.6, z + s * 0.9, 0.08, 0.22, 0.74, 0.28, TIM[0])
    box(-110.11, 0.35, z + s * 0.9, 0.98, 0.78, 0.08, TIM[0])
    const posts = [[-111.64, yBot, 1.06], [-110.96, 0.3, 1.44], [-110.56, 0.68, 1.66], [-109.76, 0.68, 1.66]]
    for (const [px, py0, py1] of posts) beam([px, py0, rz], [px, py1, rz], 0.04, TIM[0])
    put('seed', -111.64, 1.09, rz, 0.06, 0.06, 0.06, AMB)
    put('seed', -110.56, 1.69, rz, 0.055, 0.055, 0.055, AMB)
    beam([-111.64, 1.06, rz], [-110.56, 1.66, rz], 0.04, CREAM)
    beam([-110.56, 1.66, rz], [-109.76, 1.66, rz], 0.04, CREAM)
    beam([-111.64, 0.62, rz], [-110.56, 1.22, rz], 0.028, TIM[3])
    beam([-110.56, 1.22, rz], [-109.76, 1.22, rz], 0.028, TIM[3])
  }
  box(x - 3.24, y + 1.76, z, 0.18, 2.12, 1.4, CORAL)
  box(x - 3.34, y + 2.08, z, 0.03, 0.94, 1.12, '#2a2c50')
  box(x - 3.38, y + 1.65, z - 0.58, 0.065, 0.35, 0.055, AMB)
  put('dome', x, y + 3.55, z, 4.2, 1.9, 4.2, CORAL)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    beam([x + 4.15 * cos(a), y + 3.6, z + 4.15 * sin(a)], [x, y + 5.45, z], 0.07, CREAM)
  }
  put('post', x, y + 6.2, z, 1.3, 1.4, 1.3, '#f2dcb2')
  put('post', x, y + 6.25, z, 1.36, 0.5, 1.36, '#2a2c50')
  put('dome', x, y + 6.9, z, 1.7, 1.0, 1.7, '#5a58a8')
  put('spire', x, y + 8.3, z, 0.12, 1.6, 0.12, CREAM)
  put('seed', x, y + 9.2, z, 0.22, 0.22, 0.22, AMB, 0, 0, 0, true)
  // awning over the quay door, in coral and cream stripes
  for (let i = 0; i < 5; i++) slab('x', x - 5.4, x - 3.2, z - 1.6 + i * 0.8, 0.8, y + 2.65, y + 3.28, 0.06, i % 2 ? CORAL : CREAM)
  for (const dz of [-2, 2]) beam([x - 5.3, -0.05, z + dz], [x - 5.3, y + 2.7, z + dz], 0.07, TIM[1])
  for (let i = 0; i < 2; i++) box(x - 4.4, 0.24, z + 1.8 - i * 3.6, 1.3, 0.48, 0.7, TIM[2]) // benches seated flush on quay slab
  put('post', x - 5.6, 0.4, z - 2.6, 0.45, 0.8, 0.45, '#5b4a82')
  put('post', x - 5.6, 0.8, z - 2.6, 0.5, 0.08, 0.5, AMB)
  box(x - 5.38, y + 2.98, z, 0.08, 0.69, 2.88, TIM[0])
  sign('Berth office', x - 5.43, y + 2.99, z, 2.8, 0.62, '#251e40', -Math.PI / 2, AMB)
  // signal mast on the quay edge with port and starboard lights and a pennant, wired back to the office roof and a grounded anchor
  const mx = X1 + 0.9,
    mz = Z1 - 6.5
  beam([mx, QY - 0.05, mz], [mx, 11.4, mz], 0.2, CREAM)
  for (let i = 0; i < 4; i++) put('post', mx, QY + 1.5 + i * 2.4, mz, 0.26, 0.3, 0.26, i % 2 ? CORAL : TIM[2])
  beam([mx, 8.4, mz - 1.8], [mx, 8.4, mz + 1.8], 0.09, CREAM)
  put('seed', mx, 8.4, mz - 1.9, 0.26, 0.3, 0.26, CORAL, 0, 0, 0, true)
  put('seed', mx, 8.4, mz + 1.9, 0.26, 0.3, 0.26, MINT, 0, 0, 0, true)
  put('seed', mx, 11.65, mz, 0.46, 0.5, 0.46, '#ffdba0', 0, 0, 0, true)
  put('dome', mx, 11.95, mz, 0.7, 0.32, 0.7, CORAL)
  put('tri', mx + 0.9, 10.3, mz, 1.0, 2.0, 0.04, CORAL, 0, 0, Math.PI / 2)
  tube([[mx, 10.8, mz], [x - 2.6, y + 5.6, z + 1.6]], 0.025, CREAM)
  box(-107.2, 0.08, 110.2, 0.7, 0.46, 0.7, ST[2])
  beam([-107.2, -0.15, 110.2], [-107.2, 0.62, 110.2], 0.07, '#3b3358')
  tube([[mx, 10.8, mz], [-107.2, 0.54, 110.2]], 0.025, CREAM)
}
