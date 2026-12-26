// Dual Skyway launch gates (LOW LANE & HIGH LANE) with glowing cyan rollers, amber headlights, pistons, LAP 13 dot-matrix board, start-light tree, toolboxes, and prominent winged pink racer.
import {Set3, block, turned, tube, slab, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'

export const ready = true

const DOT_FONT = {
  L: ['1000', '1000', '1000', '1000', '1000', '1000', '1111'],
  A: ['0110', '1001', '1001', '1111', '1001', '1001', '1001'],
  P: ['1110', '1001', '1001', '1110', '1000', '1000', '1000'],
  ' ': ['00', '00', '00', '00', '00', '00', '00'],
  '1': ['010', '110', '010', '010', '010', '010', '111'],
  '3': ['1110', '0001', '0001', '0110', '0001', '0001', '1110'],
}

export function build() {
  const s = new Set3('gates')

  const redBody = {a: '#c6382c', b: '#481410', c: '#e85a40', rough: 0.32, wear: 0.45, coat: 0.48}
  const orangeTop = {a: '#f47224', b: '#6c260c', c: '#ffa844', rough: 0.3, wear: 0.4, coat: 0.55}
  const navySide = {a: '#2c3d68', b: '#12182c', c: '#4c66a0', rough: 0.36, wear: 0.38, coat: 0.32}
  const darkMetal = {a: '#404a5e', b: '#181c28', c: '#707e98', rough: 0.38, wear: 0.4}
  const brass = {a: '#e0a448', b: '#5e3814', c: '#ffe898', rough: 0.26, wear: 0.38}
  const cyanGlow = {a: '#1ec8ff', b: '#0a6ea8', c: '#a8f4ff', k: [1.35], rough: 0.22}
  const amberGlow = {a: '#ffb82c', b: '#b85c0c', c: '#fff4b8', k: [1.9], rough: 0.2}
  const creamText = {a: '#f8f0dc', b: '#aa9e82', c: '#ffffff', rough: 0.32, wear: 0.15, coat: 0.25}

  const lane = (cx, label, high) => {
    const h = high ? 0.90 : 0.72
    const w = 0.88
    const len = 3.85
    const zFront = -2.25
    const zMid = zFront - len / 2

    s.add('enamel', block(w, h, len, 0.03), {at: [cx, h / 2, zMid], ...navySide})
    s.add('steel', block(w + 0.08, 0.08, len + 0.1, 0.015), {at: [cx, 0.04, zMid], ...darkMetal})
    for (const side of [-1, 1]) {
      s.add('enamel', block(0.18, h - 0.06, 0.56, 0.025), {at: [cx + side * (w / 2 - 0.09), h / 2 + 0.02, zFront - 0.22], ...redBody})
      s.add('enamel', block(0.14, 0.11, len + 0.06, 0.02), {at: [cx + side * (w / 2 - 0.07), h + 0.03, zMid], ...orangeTop})
    }
    s.add('steel', block(w - 0.28, 0.05, len - 0.1, 0.01), {at: [cx, h - 0.01, zMid], ...darkMetal})
    s.add('lamp', block(0.09, 0.025, len - 0.35, 0.006), {at: [cx, h + 0.025, zMid - 0.1], ...cyanGlow})

    // Front recessed glowing cyan roller drums + thin dark steel grille dividers
    const rollerCount = high ? 4 : 3
    for (let i = 0; i < rollerCount; i++) {
      const ry = 0.15 + i * 0.112
      s.add('lamp', turned([[0.044, -0.26], [0.044, 0.26]], 12), {
        at: [cx, ry, zFront - 0.03],
        turn: [0, 0, PI / 2],
        smooth: 45,
        ...cyanGlow,
      })
      for (const side of [-1, 1]) {
        s.add('brass', turned([[0.052, -0.024], [0.052, 0.024]], 10), {
          at: [cx + side * 0.25, ry, zFront - 0.03],
          turn: [0, 0, PI / 2],
          smooth: 40,
          ...brass,
        })
      }
    }

    // Front dark angled nameplate with brass bezel & crisp 3D lettering
    const plateY = high ? 0.67 : 0.53
    s.add('brass', block(w - 0.04, 0.21, 0.04, 0.012), {at: [cx, plateY, zFront + 0.05], turn: [-0.24, 0, 0], ...brass})
    s.add('enamel', block(w - 0.10, 0.16, 0.045, 0.008), {at: [cx, plateY, zFront + 0.06], turn: [-0.24, 0, 0], a: '#1c1e2a', b: '#0c0d14', c: '#2e3448', rough: 0.4})
    const {geo} = lettering(label, 0.098, 0.018, {thick: 0.22, thin: 0.11, gap: 0.09})
    s.add('enamel', geo, {at: [cx, plateY - 0.048, zFront + 0.09], turn: [-0.24, 0, 0], ...creamText})

    // Round glowing amber headlights on outer front corners
    const headSide = high ? 1 : -1
    s.add('brass', turned([[0.088, 0], [0.088, 0.06], [0.072, 0.07]], 14), {
      at: [cx + headSide * (w / 2 - 0.09), plateY - 0.12, zFront + 0.04],
      turn: [PI / 2, 0, 0],
      smooth: 45,
      ...brass,
    })
    s.add('lamp', ball(0.065, 2), {
      at: [cx + headSide * (w / 2 - 0.09), plateY - 0.12, zFront + 0.078],
      smooth: 45,
      ...amberGlow,
    })
  }

  lane(-2.86, 'LOW LANE', false)
  lane(-1.90, 'HIGH LANE', true)

  // Glowing cyan chevron stripes on the right flank of HIGH LANE
  for (let i = 0; i < 3; i++) {
    const cz = -2.85 - i * 0.22
    const chev = slab([[0, 0.18], [0.09, 0.18], [0.16, 0], [0.09, -0.18], [0, -0.18], [0.07, 0]], 0.025, 0.005)
    s.add('lamp', chev, {at: [-1.44, 0.46, cz], turn: [0, PI / 2, 0], ...cyanGlow})
  }

  // Heavy hoses & brass piston
  s.add('steel', tube([[-1.44, 0.14, -2.5], [-1.36, 0.12, -2.85], [-1.38, 0.22, -3.2], [-1.44, 0.34, -3.45]], 0.032, {n: 8, steps: 14}), {
    smooth: 45,
    ...darkMetal,
  })
  s.add('brass', turned([[0.072, 0], [0.072, 0.44], [0.046, 0.46], [0.046, 0.72]], 12), {
    at: [-3.36, 0.88, -3.6],
    turn: [-PI / 2, 0, 0],
    smooth: 45,
    ...brass,
  })
  s.add('lamp', ring(0.068, 0.02, {n: 14, m: 6}), {at: [-3.36, 0.88, -3.22], smooth: 45, ...amberGlow})

  // Red pit toolboxes & shop rag beside HIGH LANE
  s.add('enamel', block(0.46, 0.28, 0.28, 0.02), {at: [-1.08, 0.14, -3.02], turn: [0, 0.15, 0], ...redBody})
  s.add('steel', block(0.16, 0.05, 0.03, 0.006), {at: [-1.08, 0.30, -3.02], turn: [0, 0.15, 0], ...darkMetal})
  s.add('enamel', block(0.32, 0.34, 0.26, 0.02), {at: [-1.02, 0.17, -3.55], turn: [0, -0.08, 0], ...redBody})
  s.add('cloth', slab([[-0.10, 0], [0.10, 0], [0.13, -0.22], [-0.08, -0.24]], 0.022, 0.005), {
    at: [-0.95, 0.26, -2.92],
    turn: [0.22, 0.35, 0],
    a: '#d8c49a',
    b: '#7a6646',
    c: '#f0e2c0',
    wear: 0.6,
  })

  // Prominent winged pink racer perched on HIGH LANE (clearly visible above rail in F5!)
  const carAt = [-1.90, 1.08, -3.65]
  const pinkMat = {a: '#f04294', b: '#721448', c: '#ff96ce', rough: 0.22, wear: 0.22, coat: 0.88}
  s.add('enamel', block(0.42, 0.18, 0.72, 0.04), {at: carAt, ...pinkMat})
  s.add('enamel', block(0.28, 0.14, 0.32, 0.035), {at: [carAt[0], carAt[1] + 0.13, carAt[2] - 0.04], ...pinkMat})
  // Swept glowing-accent pink wings
  for (const side of [-1, 1]) {
    s.add('enamel', slab([[0, 0], [side * 0.28, 0.28], [side * 0.18, 0.33], [0, 0.08]], 0.03, 0.006), {
      at: [carAt[0] + side * 0.10, carAt[1] + 0.14, carAt[2] - 0.06],
      turn: [-0.25, 0, 0],
      a: '#ffa8dc',
      b: '#a42870',
      c: '#ffe4f4',
      rough: 0.24,
      coat: 0.75,
    })
  }
  for (const dx of [-0.22, 0.22]) {
    for (const dz of [-0.22, 0.22]) {
      s.add('vinyl', turned([[0.09, -0.04], [0.09, 0.04]], 12), {
        at: [carAt[0] + dx, carAt[1] - 0.03, carAt[2] + dz],
        turn: [0, 0, PI / 2],
        smooth: 45,
        a: '#1e2028',
        b: '#0c0d12',
        c: '#3a3e4c',
        rough: 0.75,
      })
    }
  }

  // Overhead gantry & "LAP 13" dot-matrix scoreboard
  const boardX = -3.12
  const boardY = 2.02
  const boardZ = -4.60
  s.add('steel', block(0.18, 2.2, 0.18, 0.02), {at: [boardX - 0.88, 1.1, boardZ], ...darkMetal})
  s.add('steel', block(0.18, 2.2, 0.18, 0.02), {at: [boardX + 0.88, 1.1, boardZ], ...darkMetal})
  s.add('brass', tube([[boardX - 0.55, boardY - 0.35, boardZ], [boardX, boardY - 0.84, boardZ]], 0.06, {n: 8, straight: true}), {smooth: 40, ...brass})
  s.add('brass', tube([[boardX + 0.55, boardY - 0.35, boardZ], [boardX, boardY - 0.84, boardZ]], 0.06, {n: 8, straight: true}), {smooth: 40, ...brass})
  s.add('brass', block(1.74, 0.74, 0.24, 0.038), {at: [boardX, boardY, boardZ], ...brass})
  s.add('enamel', block(1.54, 0.54, 0.18, 0.015), {at: [boardX, boardY, boardZ + 0.045], a: '#12141c', b: '#06070c', c: '#242836', rough: 0.45})

  // Checkered badge strip on left side of LAP 13 gantry
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 2; c++) {
      const dark = (r + c) % 2 === 0
      s.add('enamel', block(0.08, 0.08, 0.02, 0.003), {
        at: [boardX - 1.02 + c * 0.08, boardY + 0.14 - r * 0.08, boardZ + 0.10],
        a: dark ? '#181a22' : '#f4f0e8',
        b: dark ? '#080a0e' : '#b8b0a0',
        c: dark ? '#343846' : '#ffffff',
      })
    }
  }

  // Brighter dot-matrix "LAP 13" pixels
  const dotMat = {a: '#eeff3c', b: '#a8c814', c: '#ffffcc', k: [2.1], rough: 0.18}
  const text = 'LAP 13'
  const cell = 0.046
  let cols = 0
  for (const ch of text) cols += DOT_FONT[ch][0].length + 1
  cols -= 1
  const startX = boardX - (cols * cell) / 2
  const startY = boardY + (7 * cell) / 2 - cell * 0.5
  let cursor = 0
  for (const ch of text) {
    const rows = DOT_FONT[ch]
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        if (rows[r][c] === '1') {
          s.add('lamp', block(cell * 0.76, cell * 0.76, 0.028, 0.005), {
            at: [startX + (cursor + c + 0.5) * cell, startY - r * cell, boardZ + 0.14],
            ...dotMat,
          })
        }
      }
    }
    cursor += rows[0].length + 1
  }

  // Start-light tree right next to LAP 13
  const treeX = -1.98
  const treeY = 1.82
  const treeZ = -4.46
  s.add('steel', block(0.80, 0.56, 0.20, 0.028), {at: [treeX, treeY, treeZ], ...darkMetal})
  const topLights = ['#ff3428', '#ff8c20', '#ffe434']
  for (let i = 0; i < 3; i++) {
    const lx = treeX - 0.23 + i * 0.23
    s.add('lamp', ball(0.072, 2), {at: [lx, treeY + 0.125, treeZ + 0.10], smooth: 45, a: topLights[i], b: topLights[i], c: '#ffffff', k: [2.0]})
    s.add('lamp', ball(0.072, 2), {at: [lx, treeY - 0.125, treeZ + 0.10], smooth: 45, a: '#38ff56', b: '#10a426', c: '#e0ffe8', k: [2.0]})
  }

  return {group: s.finish(), tick: () => {}}
}
