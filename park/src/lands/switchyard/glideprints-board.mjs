// The Glideprints hoverboard over its print backdrop on the Skiff Works hover gear stage. Product sheet #386.
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {word, rr, BLACK, FONT, rig, lamp, pool} from '../../props/posed-display-kit.mjs'
import gpArt from '../../../assets/logos/prevn46-glideprints-backdrop.jpg?inline'

const PI = Math.PI
const F0 = ctx.D.levels['0'] + 0.08
const glidePlate = (a, W, H) => {
  a.fillStyle = '#16224a'
  rr(a, 0, 0, W, H, H * 0.2)
  a.fill()
  a.strokeStyle = '#38c8ff'
  a.lineWidth = H * 0.06
  rr(a, H * 0.05, H * 0.05, W - H * 0.1, H - H * 0.1, H * 0.16)
  a.stroke()
  word(a, 'GLIDEPRINTS', W * 0.5, H * 0.4, H * 0.38, '#f6ecd2', null, 0, '900', BLACK)
  word(a, 'hover board', W * 0.5, H * 0.76, H * 0.2, '#ff9a3c', null, 0, '800', FONT)
}

//  #386 GLIDEPRINTS: the hoverboard, filed beside the hover scooter (Vehicles #21, Zoomkin) on the R3 hover gear stage. Level 0,
//  3.2 m north of the stage centre, in front of the north wall. The art is a scooter (stem and bars) banking round a pale ring road;
//  the stem version is already on the stage, so this is the stemless deck in the same livery: black carbon, orange edge lines, white
//  nose lamp, two glowing blue hub rings, and the orange spike trail. Banked 22 degrees over a low plinth, in front of a drawn "print".
export function buildGlideprintsBoard() {
  const {beam} = ctx
  const g = rig('toys40', 33.0, F0, 68.1)
  const {K, M, mesh, plate, ring} = g
  K('box', 0, 0.11, 0, 3.3, 0.22, 1.6, '#1f2433')
  for (const sd of [-1, 1]) {
    K('box', 0, 0.225, sd * 0.79, 3.34, 0.03, 0.05, '#38c8ff', true)
    K('box', sd * 1.645, 0.225, 0, 0.05, 0.03, 1.6, '#38c8ff', true)
  }
  plate('gpprint', 512, 256, gpArt, 0, 1.45, 1.68, 3.7, 1.85, 0)
  M([-1.7, 0, 1.62], [-1.7, 2.4, 1.62], 0.06, '#1f2433')
  M([1.7, 0, 1.62], [1.7, 2.4, 1.62], 0.06, '#1f2433')
  plate('gpplate', 512, 128, glidePlate, 0, 0.12, -0.82, 1.5, 0.3, 0)
  // the board: whole-assembly rig banked and pitched, hovering at u .92
  const b = rig('toys40', 33.0, F0 + 0.92, 68.1, {yaw: 0.12, roll: 0.38, pitch: 0.07, s: 1.0}),
    B = b.K
  B('box', 0, 0, 0, 1.5, 0.09, 0.46, '#17181f')
  B('box', 0.62, 0.0, 0.12, 0.4, 0.09, 0.3, '#17181f', false, 0, 0.55, 0)
  B('box', 0.62, 0, -0.12, 0.4, 0.09, 0.3, '#17181f', false, 0, -0.55, 0) // diamond nose
  B('box', -0.74, 0.06, 0, 0.34, 0.09, 0.44, '#17181f', false, 0, 0, 0.4) // kicked tail
  B('box', -0.05, 0.055, 0, 0.95, 0.02, 0.3, '#2b2d38')
  for (let i = 0; i < 7; i++) B('box', -0.46 + 0.15 * i, 0.07, 0, 0.02, 0.012, 0.3, '#3a3d4c')
  for (const sd of [-1, 1]) {
    B('box', 0, 0.03, sd * 0.225, 1.3, 0.025, 0.03, '#ff7a1a', true)
    B('box', 0.62, 0.03, sd * 0.15, 0.38, 0.025, 0.03, '#ff7a1a', true, 0, sd * 0.55, 0)
  }
  B('box', 0.9, 0.02, 0, 0.1, 0.05, 0.16, '#ffffff', true)
  for (const f of [-0.48, 0.5]) {
    B('post', f, -0.08, 0, 0.2, 0.07, 0.2, '#101018')
    B('post', f, -0.125, 0, 0.16, 0.025, 0.16, '#38c8ff', true)
    b.ring(0.24, f, -0.15, 0, '#38c8ff', 0.012, true, 20)
    b.ring(0.16, f, -0.16, 0, '#7fe0ff', 0.01, true, 16)
  }
  for (let i = 0; i < 6; i++) {
    const len = 0.42 + 0.12 * (i % 3)
    B(
      'spire',
      -0.9 - 0.5 * len,
      0.05 + 0.03 * (i % 3),
      (i - 2.5) * 0.07,
      0.07,
      len,
      0.07,
      ['#ff6a3a', '#ff8a2a', '#ffb547'][i % 3],
      true,
      0,
      0,
      PI / 2 + (i - 2.5) * 0.08,
    )
  }
  // glow rings projected on the plinth under each hub
  for (const f of [-0.48, 0.5]) {
    const [x, , z] = b.W(f, -0.12, 0)
    for (const R of [0.28, 0.42])
      for (let i = 0; i < 24; i++) {
        const a0 = (i * 2 * PI) / 24,
          a1 = ((i + 1) * 2 * PI) / 24
        ctx.group('toys40')
        beam([x + R * cos(a0), F0 + 0.255, z + R * sin(a0)], [x + R * cos(a1), F0 + 0.255, z + R * sin(a1)], 0.012, '#38c8ff', true)
      }
  }
  pool('night0', 33.0, F0 + 0.24, 68.0, 1.6, '#38c8ff', 0.25)
  lamp('night0', 33.0, F0 + 1.6, 67.2, '#7fe0ff', 3, 5)
}
