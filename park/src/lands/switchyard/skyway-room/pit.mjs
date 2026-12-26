// Background right pit corner (red tool chest, hanging wrenches, brass rail) AND foreground bottom-right road crate with golden trophy-cup (with striped straw), rag, and spare tire.
import {Set3, block, turned, tube, ring, slab, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('pit')

  const steel = {a: '#525e74', b: '#1e2434', c: '#8a98b6', rough: 0.38, wear: 0.4}
  const redTool = {a: '#cc322c', b: '#4e1210', c: '#f05e4c', rough: 0.32, wear: 0.36, coat: 0.52}
  const brass = {a: '#eab040', b: '#6c4012', c: '#fff4a8', rough: 0.2, wear: 0.22}
  const crateMat = {a: '#464b60', b: '#1a1c28', c: '#727a96', rough: 0.48, wear: 0.52, coat: 0.18}
  const rubber = {a: '#22242d', b: '#0c0d12', c: '#404456', rough: 0.76, wear: 0.45}
  const ragMat = {a: '#d4c09a', b: '#62543a', c: '#f0e0bc', rough: 0.88, wear: 0.68}

  // 1. BACKGROUND RIGHT PIT CORNER
  const cabAt = [2.95, 0.52, -9.2]
  s.add('enamel', block(0.84, 1.04, 0.56, 0.025), {at: cabAt, ...redTool})
  for (let i = 0; i < 5; i++) {
    s.add('steel', block(0.68, 0.038, 0.04, 0.008), {at: [cabAt[0], 0.16 + i * 0.18, cabAt[2] + 0.29], ...steel})
  }
  s.add('steel', block(1.38, 0.86, 0.06, 0.015), {at: [2.68, 1.62, -9.65], a: '#30384c', b: '#141824', c: '#505c7a', rough: 0.52})
  for (let i = 0; i < 5; i++) {
    const wx = 2.24 + i * 0.22
    const wh = 0.26 + (i % 2) * 0.10
    s.add('steel', block(0.042, wh, 0.026, 0.006), {at: [wx, 1.62, -9.59], a: '#c0cce0', b: '#525a6c', c: '#ecf4ff', rough: 0.26})
    s.add('steel', ring(0.042, 0.015, {n: 10, m: 6}), {at: [wx, 1.62 + wh / 2, -9.59], smooth: 40, a: '#c0cce0', b: '#525a6c', c: '#ecf4ff', rough: 0.26})
  }
  for (const bx of [1.45, 2.35]) {
    s.add('brass', turned([[0.045, 0], [0.032, 0.82]], 10), {at: [bx, 0.0, -8.2], smooth: 45, ...brass})
  }
  s.add('brass', tube([[1.42, 0.78, -8.2], [2.38, 0.78, -8.2]], 0.032, {n: 8, straight: true}), {smooth: 45, ...brass})

  // 2. FOREGROUND BOTTOM-RIGHT ROAD CRATE + GOLDEN TROPHY CUP WITH STRAW + RAG + SPARE TIRE (G11-H12)
  const crateAt = [1.34, 0.22, -2.02]
  s.add('enamel', block(0.58, 0.44, 0.46, 0.025), {at: crateAt, turn: [0, -0.20, 0], ...crateMat})
  s.add('steel', block(0.61, 0.055, 0.49, 0.01), {at: [crateAt[0], 0.43, crateAt[2]], turn: [0, -0.20, 0], ...steel})
  s.add('steel', block(0.10, 0.10, 0.03, 0.008), {at: [crateAt[0] - 0.14, 0.24, crateAt[2] + 0.24], turn: [0, -0.20, 0], ...steel})

  const cupAt = [1.20, 0.45, -2.06]
  s.add('brass', turned([
    [0.072, 0.0],
    [0.066, 0.032],
    [0.028, 0.055],
    [0.028, 0.105],
    [0.048, 0.125],
    [0.094, 0.25],
    [0.102, 0.275],
    [0.086, 0.275],
    [0.070, 0.165],
  ], 16), {at: cupAt, smooth: 45, ...brass})
  for (const side of [-1, 1]) {
    s.add('brass', ring(0.055, 0.013, {n: 14, m: 6, arc: PI * 1.15}), {
      at: [cupAt[0] + side * 0.088, cupAt[1] + 0.19, cupAt[2]],
      turn: [0, 0, side > 0 ? -PI / 2 : PI / 2],
      smooth: 45,
      ...brass,
    })
  }
  s.add('brass', star(0.038, 0.017, 0.01, 5), {at: [cupAt[0], cupAt[1] + 0.18, cupAt[2] + 0.09], ...brass})
  s.add('enamel', tube([[cupAt[0] + 0.01, cupAt[1] + 0.19, cupAt[2]], [cupAt[0] + 0.07, cupAt[1] + 0.39, cupAt[2]]], 0.011, {n: 8, straight: true}), {
    smooth: 45,
    a: '#f8f4ec',
    b: '#d82828',
    c: '#ff4848',
    rough: 0.26,
  })
  s.add('enamel', tube([[cupAt[0] + 0.028, cupAt[1] + 0.24, cupAt[2]], [cupAt[0] + 0.055, cupAt[1] + 0.33, cupAt[2]]], 0.0125, {n: 8, straight: true}), {
    smooth: 45,
    a: '#ec2c2c',
    b: '#901414',
    c: '#ff6868',
    rough: 0.26,
  })

  s.add('cloth', slab([[-0.12, 0], [0.12, 0], [0.15, -0.28], [-0.09, -0.30]], 0.025, 0.006), {
    at: [1.36, 0.44, -1.80],
    turn: [0.18, -0.20, 0],
    ...ragMat,
  })

  s.add('vinyl', ring(0.25, 0.105, {n: 18, m: 8}), {
    at: [1.68, 0.38, -2.18],
    turn: [1.12, -0.26, 0.15],
    smooth: 45,
    ...rubber,
  })

  return {group: s.finish(), tick: () => {}}
}
