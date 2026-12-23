// Stacked pallets, the Quantum Cookies master case and the small fork robot in the receiving bay.
import {cos, sin} from '../../../core/scene-context.mjs'
import {requestRedraw} from '../../../core/redraw.mjs'
import quantumCarton from '../../../../assets/logos/quantum-carton.png?inline'
import * as T from 'three'
import {addScaled} from '../../../core/points.mjs'
import {tau} from '../../../core/math.mjs'

export function buildReceivingPallets({
  e,
  sun,
  quad,
  paper,
  ink,
  block,
  navy,
  tri,
  shade,
  both,
  ocean,
  aqua,
  steel,
  gold,
  bar,
  mix,
  badgeZ,
  drum,
  rose,
  glowDisc,
  tone,
  plum,
  badge,
  orange,
  mint,
  orb,
  cream,
  pipe,
  I1,
  sky,
  lime,
  G,
}) {
  // ======================================================================================================
  // 2. RIGHT FOREGROUND STACKED PALLETS, QUANTUM COOKIES MASTER CASE & TINY YELLOW AUTONOMOUS PALLET/FORK-BOT
  // ======================================================================================================
  const cv = document.createElement('canvas')
  cv.width = 512
  cv.height = 340
  const a2 = cv.getContext('2d'),
    bg = a2.createLinearGradient(0, 0, 512, 340)
  bg.addColorStop(0, '#141a5c')
  bg.addColorStop(0.6, '#1c2060')
  bg.addColorStop(1, '#0e1240')
  a2.fillStyle = bg
  a2.fillRect(0, 0, 512, 340)
  function spot(u, v, r, c) {
    a2.fillStyle = c
    a2.beginPath()
    a2.arc(u, v, r, 0, tau)
    a2.fill()
  }
  for (let i = 0; i < 46; i++) spot(e.rnd(i) * 512, e.rnd(i + 71) * 340, 1.2 + (i % 4) * 1, i % 5 ? sun : '#9cfaff')
  // C2-r3 Quantum Cookies: the approved navy carton art, its three clear windows backed here by painted cookies (turquoise, raspberry, tangerine).
  const QW = [
      [0.52, 0.164, 0.299, 0.287, '#1fb0a0', '#8ff0df'],
      [0.258, 0.53, 0.289, 0.261, '#c4175f', '#ff7aa8'],
      [0.783, 0.53, 0.275, 0.253, '#f39a2b', '#ffcf6a'],
    ],
    qs = 340 / 347,
    qw = 384 * qs,
    qx = (512 - qw) / 2
  function qWindows() {
    for (const [fx, fy, fw, fh, c, l] of QW) {
      const u = qx + fx * qw,
        v = fy * 340,
        rx = (fw * qw) / 2,
        ry = (fh * 340) / 2
      a2.fillStyle = '#14184a'
      a2.beginPath()
      a2.ellipse(u, v, rx, ry, 0, 0, tau)
      a2.fill()
      a2.fillStyle = c
      a2.beginPath()
      a2.ellipse(u, v, rx * 0.92, ry * 0.92, 0, 0, tau)
      a2.fill()
      a2.strokeStyle = l
      a2.lineWidth = 5
      a2.beginPath()
      for (let j = 0; j < 70; j++) {
        const r = j / 70
        a2.lineTo(u + rx * 0.8 * r * cos(j * 0.32), v + ry * 0.8 * r * sin(j * 0.32))
      }
      a2.stroke()
      for (let k = 0; k < 5; k++) spot(u + rx * 0.55 * cos(k * 1.3 + fx * 9), v + ry * 0.55 * sin(k * 1.3 + fx * 9), 3.2, '#fff06a')
    }
  }
  qWindows()
  const qimg = new Image()
  qimg.onload = () => {
    a2.drawImage(qimg, qx, 0, qw, 340)
    tex.needsUpdate = true
    requestRedraw()
  }
  qimg.src = quantumCarton
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const packets = [],
    packetUV = []
  function wrapper(x, y, z, w, h) {
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      packets.push(x, y + h * (v - 0.5), -z - w * (u - 0.5))
      packetUV.push(u, v)
    }
  }
  function ticket(x, y, z, w = 0.32, h = 0.23) {
    quad([x, y - h / 2, z - w / 2], [x, y + h / 2, z - w / 2], [x, y + h / 2, z + w / 2], [x, y - h / 2, z + w / 2], paper)
    for (let j = 0; j < 14; j++) {
      const u = z + w * (j - 7) * 0.057,
        d = w * (j % 3 ? 0.016 : 0.042)
      quad(
        [x + 0.003, y - 0.07 * h, u],
        [x + 0.003, y + 0.34 * h, u],
        [x + 0.003, y + 0.34 * h, u + d],
        [x + 0.003, y - 0.07 * h, u + d],
        ink,
      )
    }
    for (let i = 0; i < 2; i++) block(x + 0.003, y - h * (0.22 + 0.12 * i), z - 0.05 * w, 0.005, h * 0.055, (0.67 - i * 0.22) * w, navy)
  }
  function ticketZ(x, y, z, w = 0.34, h = 0.24, dir = -1) {
    quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], paper)
    for (let j = 0; j < 13; j++) {
      const u = x + w * (j - 6.5) * 0.06,
        d = w * (j % 3 ? 0.018 : 0.04)
      quad(
        [u, y - 0.06 * h, z + dir * 0.003],
        [u + d, y - 0.06 * h, z + dir * 0.003],
        [u + d, y + 0.34 * h, z + dir * 0.003],
        [u, y + 0.34 * h, z + dir * 0.003],
        ink,
      )
    }
    for (let i = 0; i < 2; i++)
      block(x - 0.04 * w, y - h * (0.22 + 0.12 * i), z + dir * 0.004, (0.65 - i * 0.22) * w, h * 0.055, 0.005, navy)
  }
  // Three framed handling pictograms (up-arrows, fragile chalice, umbrella) on carton front (+x).
  function pictograms(x, y, z) {
    for (let idx = 0; idx < 3; idx++) {
      const cz = z + idx * 0.155
      block(x, y, cz, 0.008, 0.16, 0.132, ink)
      block(x + 0.003, y, cz, 0.008, 0.138, 0.11, '#e2a366')
      if (idx === 0) {
        for (const s of [-0.024, 0.024]) {
          block(x + 0.007, y - 0.012, cz + s, 0.008, 0.07, 0.014, ink)
          tri([x + 0.012, y + 0.052, cz + s], [x + 0.012, y + 0.014, cz + s - 0.022], [x + 0.012, y + 0.014, cz + s + 0.022], ink)
        }
        block(x + 0.007, y - 0.052, cz, 0.008, 0.012, 0.082, ink)
      } else if (idx === 1) {
        block(x + 0.007, y + 0.026, cz, 0.008, 0.044, 0.054, ink)
        block(x + 0.007, y - 0.018, cz, 0.008, 0.046, 0.014, ink)
        block(x + 0.007, y - 0.048, cz, 0.008, 0.012, 0.058, ink)
      } else {
        tri([x + 0.012, y + 0.052, cz], [x + 0.012, y + 0.006, cz - 0.046], [x + 0.012, y + 0.006, cz + 0.046], ink)
        block(x + 0.007, y - 0.02, cz, 0.008, 0.052, 0.014, ink)
        block(x + 0.007, y - 0.046, cz + 0.012, 0.008, 0.012, 0.026, ink)
      }
    }
  }
  function shipment(x, z, y, type, strap) {
    const top = y + 1.395
    if (y < 1) shade(x, z, 0.99, 0.79, y + 0.006)
    // Full depth slatted timber pallet leaving two clean fork-entry channels.
    for (const k of [-1, 0, 1]) block(x, y + 0.058, z + k * 0.43, 1.17, 0.116, 0.11, '#633143', '#cd7b40')
    for (let i = -2; i <= 2; i++) {
      block(x + 0.236 * i, y + 0.137, z, 0.22, 0.042, 1, '#9d5734', '#ffbe68')
      for (const sz of [-0.42, 0.42]) block(x + 0.236 * i, y + 0.159, z + sz, 0.024, 0.006, 0.024, ink)
    }
    if (type === 'frost') {
      block(x, y + 0.562, z, 1.14, 0.812, 0.95, '#14386d', '#11b8bc', 0.071)
      block(x, y + 0.97, z, 1.17, 0.153, 0.98, '#7ed4e2', '#f3ffff', 0.084)
      for (const s of both) {
        block(x, y + 0.55, z + s * 0.382, 1.174, 0.76, 0.056, ocean, aqua)
        block(x, y + 0.881, z + s * 0.306, 1.215, 0.186, 0.084, navy, steel)
        block(x + 0.614, y + 0.873, z + s * 0.306, 0.038, 0.075, 0.064, gold, sun)
        for (const t of both) block(x + t * 0.54, y + 0.56, z + s * 0.45, 0.12, 0.82, 0.12, navy, steel, 0.03)
      }
      for (let i = 0; i < 6; i++) {
        const t = (i * tau) / 6,
          p = [x + 0.585, y + 0.562, z],
          q = addScaled(p, [0, 0.24 * sin(t), 0.24 * cos(t)])
        bar(p, q, 0.018, paper)
        for (const s of both) bar(mix(p, q, 0.63), addScaled(q, [0, 0.064 * cos(t) * s, -0.064 * sin(t) * s]), 0.012, paper)
      }
      badgeZ(x, y + 0.56, z - 0.48, 0.11, -1)
      for (const a of [-1, 0, 1])
        for (const b of both) {
          drum(x + a * 0.31, y + 1.178, z + b * 0.182, 0.148, 0.265, a === 1 ? gold : '#ff8833', 1, 6)
          drum(x + a * 0.31, y + 1.33, z + b * 0.182, 0.094, 0.076, rose, 1, 6)
        }
      glowDisc(x + 0.52, y + 1.22, z, 0.46, 0.22, 0, sun, 0.2)
      for (const s of both) {
        block(x, y + 1.194, z + s * 0.35, 1.036, 0.05, 0.048, gold, sun)
        block(x + s * 0.489, y + 1.194, z, 0.052, 0.05, 0.74, gold, sun)
        for (const t of both) block(x + s * 0.49, y + 1.22, z + t * 0.35, 0.048, 0.355, 0.048, sun)
      }
      return
    }
    const cookie = type === 'cookies',
      split = y + (cookie ? 0.928 : 0.756)
    block(x, (y + 0.158 + split) / 2, z, 1.14, split - y - 0.158, 0.939, '#b46b44', '#ffbd72', 0.028)
    block(x, split, z, 1.185, 0.084, 0.982, strap, tone(strap, 1.58))
    for (const s of both) for (const t of both) block(x + s * 0.556, split, z + t * 0.442, 0.11, 0.134, 0.136, '#db6c1a', sun, 0.028)
    if (cookie) {
      block(x, split + 0.335, z, 1.11, 0.59, 0.934, '#5f156f', '#b72ac2')
      block(x, split + 0.61, z, 1.04, 0.06, 0.86, ink, '#2b0d42') // dark carton interior recess around foil packets
      wrapper(x + 0.562, split + 0.335, z, 0.918, 0.583)
      for (const s of both) {
        block(x, split + 0.321, z + s * 0.472, 1.13, 0.559, 0.022, '#d88448', '#ffc375')
        bar([x, split + 0.6, z + s * 0.467], [x, split + 0.842, z + s * 0.582], 0.013, '#ffba76', 0.535)
        bar([x + s * 0.553, split + 0.61, z], [x + s * 0.632, split + 0.712, z], 0.014, '#ea965c', 0.468)
      }
      ticketZ(x + 0.18, split + 0.34, z - 0.486, 0.42, 0.26, -1)
      badgeZ(x + 0.04, y + 0.66, z - 0.475, 0.105, -1)
      for (let j = 0; j < 3; j++)
        for (let k = -1; k <= 1; k++) {
          const u = x + 0.351 - j * 0.339,
            v = split + 0.675 + j * 0.05,
            w = z + k * 0.286
          block(u, v, w, 0.144, 0.23, 0.258, plum, '#ef5cf4', 0.026)
          wrapper(u + 0.075, v, w, 0.244, 0.204)
          block(u, v + 0.132, w, 0.058, 0.038, 0.256, rose, '#ff9efe')
        }
      badge(x + 0.58, y + 0.725, z + 0.075, 0.1)
      ticket(x + 0.58, y + 0.56, z - 0.238, 0.256, 0.278)
      pictograms(x + 0.574, y + 0.345, z + 0.06)
      // Cute tiny yellow autonomous pallet/fork-bot rolling cleanly beside the pallet margin!
      const m = x + 0.383,
        n = z - 0.789
      shade(m, n, 0.48, 0.4)
      // Four chunky violet-indigo wheels with bright silver rims & axle caps + compact fenders.
      for (const u of both)
        for (const v of both) {
          drum(m + 0.145 * u, y + 0.103, n + 0.135 * v, 0.103, 0.104, ink, 0, 8)
          drum(m + 0.21 * u, y + 0.103, n + 0.135 * v, 0.064, 0.034, steel, 0, 8)
          drum(m + 0.228 * u, y + 0.103, n + 0.135 * v, 0.028, 0.018, sun, 0, 6)
          block(m + 0.145 * u, y + 0.21, n + 0.135 * v, 0.11, 0.035, 0.18, navy, plum)
        }
      // Twin compact steel pallet fork-tines tucked along the lower front chassis facing the skid.
      block(m, y + 0.13, n + 0.19, 0.34, 0.06, 0.06, navy, steel)
      for (const u of [-0.105, 0.105]) block(m + u, y + 0.056, n + 0.28, 0.046, 0.024, 0.28, steel, paper)
      // Sunny yellow chamfered body with glowing cyan charge bar, winged badge & corner rivets.
      block(m, y + 0.286, n, 0.405, 0.218, 0.355, orange, gold, 0.052)
      block(m + 0.205, y + 0.22, n, 0.022, 0.034, 0.22, aqua, mint)
      badge(m + 0.212, y + 0.292, n, 0.072)
      badgeZ(m, y + 0.292, n - 0.184, 0.064, -1)
      // Swivel neck & chunky beveled screen head with glowing cream eyes, mint smile & beacon antenna.
      drum(m, y + 0.418, n, 0.1, 0.092, navy)
      block(m, y + 0.515, n + 0.058, 0.29, 0.182, 0.31, orange, sun, 0.042)
      block(m + 0.138, y + 0.52, n + 0.058, 0.052, 0.14, 0.276, navy, ink, 0.025)
      for (const k of both) {
        const ex = m + 0.172,
          ey = y + 0.54,
          ez = n + 0.058 + 0.076 * k
        orb(ex, ey, ez, 0.016, 0.029, 0.025, cream, '#ffffff', 6)
        glowDisc(ex + 0.008, ey, ez, 0.05, 0.05, 0, '#fff8c0', 0.45)
      }
      pipe([[m + 0.174, y + 0.506, n + 0.012], [m + 0.174, y + 0.486, n + 0.058], [m + 0.174, y + 0.506, n + 0.104]], 0.011, mint)
      drum(m, y + 0.525, n - 0.128, 0.021, 0.3, ink)
      orb(m, y + 0.695, n - 0.128, 0.056, 0.068, 0.056, gold, '#ffffff', 7)
      glowDisc(m + 0.01, y + 0.695, n - 0.128, 0.14, 0.14, 0, sun, 0.48)
      // Two-segment articulated navy/steel arm with round elbow & gripper pressing curled barcode ticket.
      const sh = [m + 0.115, y + 0.362, n + 0.13],
        el = [m + 0.275, y + 0.402, n + 0.275],
        wr = [x + 0.642, y + 0.528, z - 0.268]
      bar(sh, el, 0.034, navy)
      drum(...el, 0.048, 0.055, gold, 0, 6)
      bar(el, wr, 0.03, steel)
      block(x + 0.626, y + 0.534, z - 0.263, 0.086, 0.09, 0.152, plum, steel, 0.018)
      bar([x + 0.582, y + 0.429, z - 0.239], [x + 0.634, y + 0.358, z - 0.239], 0.008, paper, 0.12)
      return
    }
    const icy = type === 'ice' || type === 'cold',
      c = icy ? '#5884ac' : '#cf7244',
      hi = icy ? '#e7ffff' : '#ffcf86'
    block(x, (split + 0.042 + top) / 2, z, 1.145, top - split - 0.042, 0.945, c, hi, 0.032)
    block(x, top - 0.052, z, 1.158, 0.1, 0.964, icy ? ocean : '#de9956', hi, 0.045)
    for (const s of both) {
      block(x, (top + y + 0.158) / 2, z + s * 0.315, 1.188, top - y - 0.158, 0.062, icy ? steel : orange, icy ? paper : gold)
      block(x + 0.598, split + 0.136, z + s * 0.315, 0.042, 0.078, 0.088, navy, steel)
      block(x + s * 0.36, (top + y + 0.158) / 2, z, 0.056, top - y - 0.158, 0.976, icy ? aqua : rose, icy ? mint : orange)
    }
    block(x, top - 0.0265, z, 0.145, 0.055, 0.976, strap)
    ticket(x + 0.584, top - 0.305, z)
    ticketZ(x - 0.14, top - 0.3, z - 0.48, 0.3, 0.2, -1)
    badge(x + 0.583, y + 0.472, z, 0.126)
    badgeZ(x + 0.18, y + 0.472, z - 0.478, 0.11, -1)
    for (let k = 0; k < 6; k++) block(x + 0.06 * k - 0.28, top - 0.279, z - 0.48, 0.025, 0.164, 0.009, ink)
  }
  shipment(-49.9, 73.6, I1, 'cookies', '#783fd1')
  shipment(-52.9, 73.6, I1, 'frost', '#67dfff')
  shipment(-55.9, 73.6, I1, 'ice', gold)
  shipment(-55.9, 76.6, I1, 'tall', gold)
  shipment(-55.9, 76.6, I1 + 1.395, 'ice', gold)
  shipment(-52.9, 76.6, I1, 'cold', '#74e4ff')
  shipment(-49.9, 76.6, I1, 'cargo', '#7151e3')
  shipment(-63.7, 76.95, I1, 'cargo', gold)
  shipment(-62.2, 76.95, I1, 'ice', '#69dcff')

  // Individual carton character: every load gets its own colour code, hand-holes, stencils and stickers (all inside the pallet footprint).
  const stick = [mint, rose, sky, lime, orange, sun, aqua, '#c9a2ff']
  const loads = [
    [-52.9, 73.6, I1, 'frost'],
    [-55.9, 73.6, I1, 'ice'],
    [-55.9, 76.6, I1, 'tall'],
    [-55.9, 76.6, I1 + 1.395, 'ice'],
    [-52.9, 76.6, I1, 'cold'],
    [-49.9, 76.6, I1, 'cargo'],
    [-63.7, 76.95, I1, 'cargo'],
    [-62.2, 76.95, I1, 'ice'],
  ]
  loads.forEach(([x, z, y, type], i) => {
    const c = stick[i % stick.length],
      c2 = stick[(i * 3 + 2) % stick.length]
    if (type === 'frost') {
      for (const t of both) block(x + 0.6, y + 0.56, z + t * 0.2, 0.02, 0.1, 0.12, c2, tone(c2, 1.3), 0.02) // latch tags
      block(x + 0.6, y + 0.38, z, 0.02, 0.07, 0.7, ink, navy) // stencilled temperature rail
      for (let k = 0; k < 5; k++) block(x + 0.612, y + 0.38, z - 0.26 + k * 0.13, 0.008, 0.05, 0.05, k % 2 ? sun : mint)
      return
    }
    const top = y + 1.395,
      mid = y + (type === 'tall' ? 0.62 : 0.7)
    // hand-holes with a lip on the north/south faces, and a hazard-coloured edge guard
    for (const s of both)
      for (const q of [-0.2, 0.2]) {
        block(x + q, mid + 0.22, z + s * 0.486, 0.2, 0.07, 0.012, ink, navy, 0.02)
        block(x + q, mid + 0.185, z + s * 0.49, 0.22, 0.014, 0.012, tone(c, 0.9), c)
      }
    // stencil arrow and tape cross on the east face, a coloured corner sticker and a stamp
    const sx = x + 0.592
    tri([sx, mid - 0.05, z - 0.3], [sx, mid - 0.22, z - 0.36], [sx, mid - 0.22, z - 0.24], c2)
    block(sx, mid - 0.3, z - 0.3, 0.01, 0.1, 0.045, c2)
    for (const t of [-1, 1])
      bar([sx, mid + 0.34, z + 0.12 * t + 0.05], [sx, mid + 0.12, z + 0.12 * t + 0.05 + t * 0.0], 0.018, tone(paper, 0.95), 0.003)
    drum(sx + 0.004, mid + 0.34, z + 0.34, 0.09, 0.012, c, 0, 6)
    drum(sx + 0.012, mid + 0.34, z + 0.34, 0.052, 0.012, ink, 0, 6)
    drum(sx + 0.02, mid + 0.34, z + 0.34, 0.026, 0.008, c2, 0, 6)
    if (i % 2)
      for (let k = 0; k < 4; k++) block(sx + 0.003, mid - 0.46 + k * 0.06, z + 0.28, 0.008, 0.032, 0.22 - 0.03 * k, k % 2 ? c : ink) // hazard ladder
    // top flap: a coloured label and a handling arrow strip
    block(x - 0.2, top + 0.006, z + (i % 2 ? 0.22 : -0.22), 0.28, 0.014, 0.2, c, tone(c, 1.25), 0.01)
    for (let k = 0; k < 3; k++) block(x - 0.2, top + 0.016, z + (i % 2 ? 0.22 : -0.22) - 0.06 + k * 0.06, 0.2, 0.006, 0.025, ink)
    if (type === 'cargo' && i === 5) {
      // one stamped-open flap with a loose foil pack
      block(x + 0.45, top + 0.16, z - 0.2, 0.34, 0.012, 0.4, '#c98a56', paper, 0.01)
      block(x + 0.2, top + 0.05, z + 0.3, 0.2, 0.035, 0.16, '#5f156f', tone('#5f156f', 1.6), 0.01)
    }
  })
  const labels = new T.BufferGeometry()
  labels.setAttribute('position', new T.Float32BufferAttribute(packets, 3))
  labels.setAttribute('uv', new T.Float32BufferAttribute(packetUV, 2))
  const print = new T.Mesh(labels, new T.MeshBasicMaterial({map: tex}))
  print.name = 'Quantum Cookies · master case and packets'
  G.add(print)
  return {ticket}
}
