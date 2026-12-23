// The open Doodlevolt case of drawing tools (products 298-300) in the print shop, level 0.
import dvLid from '../../../assets/logos/doodlevolt-lid.jpg?inline' // 2.44:1
import {F0, bolt, header} from '../../props/wall-display-kit.mjs'

const PI = Math.PI

function dvSwatch(a, W, H, kind) {
  a.fillStyle = '#0f0f14'
  a.fillRect(0, 0, W, H)
  if (kind === 'crown') {
    a.strokeStyle = '#ffcf1a'
    a.lineWidth = H * 0.07
    a.lineCap = 'round'
    a.lineJoin = 'round'
    a.beginPath()
    a.moveTo(W * 0.3, H * 0.7)
    a.lineTo(W * 0.3, H * 0.3)
    a.lineTo(W * 0.4, H * 0.5)
    a.lineTo(W * 0.5, H * 0.2)
    a.lineTo(W * 0.6, H * 0.5)
    a.lineTo(W * 0.7, H * 0.3)
    a.lineTo(W * 0.7, H * 0.7)
    a.closePath()
    a.stroke()
  } else if (kind === 'check') {
    bolt(a, W * 0.5, H * 0.5, H * 0.9, '#ff8a1a', null)
    a.strokeStyle = '#ff8a1a'
    a.lineWidth = H * 0.06
    a.lineCap = 'round'
    a.beginPath()
    a.moveTo(W * 0.2, H * 0.5)
    a.lineTo(W * 0.35, H * 0.72)
    a.lineTo(W * 0.8, H * 0.25)
    a.stroke()
  } else {
    a.fillStyle = '#1d3fd0'
    a.fillRect(0, H * 0.1, W, H * 0.8)
    a.strokeStyle = '#f0f0f0'
    a.lineWidth = H * 0.07
    a.lineCap = 'round'
    for (let i = 0; i < 5; i++) {
      a.beginPath()
      a.moveTo(W * 0.1, H * (0.3 + i * 0.1))
      a.quadraticCurveTo(W * 0.5, H * (0.2 + i * 0.12), W * 0.92, H * (0.35 + i * 0.09))
      a.stroke()
    }
  }
}

export function buildDoodlevoltCase(kit) {
  const {disp, lvl} = kit
  const DOODLE = {x: -12.05, z: 54.56, face: 'S'}
  lvl('toys30')
  {
    const d = disp(DOODLE.x, DOODLE.z, DOODLE.face, F0 - 0.16)
    const BK = '#121218',
      GOLD = '#d4a21a'
    d.b(0, 0.4, 0, 1.34, 0.8, 0.62, '#2c2c36')
    d.b(0, 0.4, 0.62, 1.4, 0.86, 0.05, '#1b1b24') // counter plinth
    d.b(0, 0.81, 0.2, 1.4, 0.02, 0.04, '#ffcf1a', true)
    // open case: tray flat on the counter, lid standing up behind with the logo inside
    d.b(0, 0.4, 0.67, 1.28, 0.6, 0.1, BK)
    d.b(0, 0.4, 0.77, 1.2, 0.5, 0.02, '#22222c')
    d.b(0, 0.12, 0.77, 1.28, 0.04, 0.62, BK)
    d.pl2(dvLid, 0, 0.145, 1.08, 1.22, 0.5)
    for (const a of [-0.45, 0.45]) d.b(a, 0.13, 0.77, 0.1, 0.05, 0.03, GOLD) // hinges
    for (const [a, c] of [[-0.58, '#ec3f9a'], [0.58, '#2e6af0']]) {
      d.b(a, 0.16, 1.32, 0.1, 0.05, 0.08, c)
    } // torn paper corners
    d.b(-0.6, 0.7, 0.78, 0.07, 0.07, 0.01, '#25a2f4')
    d.b(0.6, 0.7, 0.78, 0.07, 0.07, 0.01, '#2cbf4a')
    // slots in the tray, one per tool
    for (const y of [0.2, 0.4, 0.6]) d.b(-0.22, y + 0.1, 0.78, 0.74, 0.14, 0.012, '#0a0a0e')
    // crayon: paper wrap, cone tip, volt inlay
    d.bm(-0.55, 0.3, 0.82, -0.12, 0.3, 0.82, 0.034, GOLD)
    d.bm(-0.12, 0.3, 0.82, -0.03, 0.3, 0.82, 0.034, '#c98f12')
    d.s('spire', -0.0, 0.3, 0.82, 0.034, 0.09, 0.034, '#b07a10', false, [0, 0, -PI / 2])
    d.bm(-0.5, 0.3, 0.857, -0.2, 0.3, 0.857, 0.01, '#ff8a1a', true)
    // marker: gold barrel, black grip, orange chisel tip, cap clip
    d.bm(-0.55, 0.5, 0.82, -0.12, 0.5, 0.82, 0.032, GOLD)
    d.bm(-0.12, 0.5, 0.82, -0.02, 0.5, 0.82, 0.032, '#14101e')
    d.b(0.04, 0.5, 0.8, 0.08, 0.05, 0.04, '#ff8a1a')
    d.b(-0.4, 0.5, 0.855, 0.2, 0.012, 0.012, '#ffcf1a', true)
    d.bm(-0.55, 0.5, 0.82, -0.5, 0.5, 0.82, 0.037, '#9a6f10')
    // brush: wooden handle with a hole, silver ferrule, white bristles
    d.bm(-0.55, 0.7, 0.82, -0.2, 0.7, 0.82, 0.026, '#c68b4a')
    d.bm(-0.2, 0.7, 0.82, -0.1, 0.7, 0.82, 0.03, '#c8ced6')
    d.b(-0.04, 0.7, 0.795, 0.1, 0.05, 0.05, '#f4f4f0')
    d.s('seed', -0.5, 0.7, 0.82, 0.018, 0.018, 0.018, '#14101e')
    // torn swatches on the right (flush on inner tray top 0.79)
    for (const [i, k] of [[0, 'crown'], [1, 'check'], [2, 'wash']])
      d.fl('dvsw' + k, 256, 128, (a, w, h) => dvSwatch(a, w, h, k), 0.48, 0.2 + i * 0.2 + 0.1, 0.794, 0.34, 0.14, 0)
    // three strokes rise out of the tool tips, like a drawing taking off
    d.tb([[-0.02, 0.3, 0.85], [0.05, 0.3, 1.02], [-0.1, 0.28, 1.16], [0.08, 0.25, 1.3], [0.0, 0.22, 1.44]], 0.024, '#ffcf1a', true, true)
    d.tb(
      [[0.02, 0.5, 0.85], [0.08, 0.46, 1.0], [0.0, 0.4, 1.08], [0.1, 0.34, 1.18], [0.02, 0.3, 1.28], [0.12, 0.26, 1.36]],
      0.024,
      '#ff8a1a',
      true,
      false,
    )
    d.tb([[0.1, 0.7, 0.85], [0.2, 0.6, 0.98], [0.34, 0.52, 1.08], [0.3, 0.4, 1.22], [0.18, 0.34, 1.34]], 0.03, '#2e6af0', true, true)
    d.pl(
      'dvplate',
      640,
      110,
      (a, w, h) => header(a, w, h, 'THREE STROKE KIT', '#ffcf1a', '#121218', '#ec3f9a', 'CRAYON  MARKER  BRUSH'),
      0,
      0.812,
      0.45,
      0.9,
      0.15,
    )
  }
}
