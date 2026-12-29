// Long left demo workbench under SCRAP SNAP, TWIN CLAWS and SALVAGE TRUCK signs: blue pegboard, task lamps, welding robot in framed glass box with sparks, mug of screws, "?" jar, toy trucks.
import {Set3, T, V, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {cog} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {BENCH_WOOD, BOT_LIME, BOT_ORANGE, BOT_TEAL, BRASS, CORE_CYAN, CREAM_LABEL, CRYSTAL_PINK, ENAMEL_NAVY, EYE_DARK, FOUNDRY_RED, HAZARD_YELLOW, LAMP_WARM, LAMP_WHITE, PEGBOARD_BLUE, STEEL_WORN} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('bench')
  const bm = frameAt(4.65, -1.26, 0, 1.54, 1) // runs straight away from camera along the left side
  benchStructure(s, bm)
  pegboardAndSigns(s, bm)
  weldingDiorama(s, bm)
  benchExtras(s, bm)
  demoTrucks(s, bm)
  return {group: s.finish()}
}

function benchStructure(s, bm) {
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(bm), opt)
  // Long 6.8m workshop bench base with steel trim & wooden tabletop (y=0.80 aligns with D1-H6!)
  put('wood', block(6.8, 0.76, 0.92, 0.03).translate(0, 0.38, 0), {...BENCH_WOOD})
  put('wood', block(6.95, 0.07, 1.02, 0.022).translate(0, 0.8, 0.03), {...BENCH_WOOD, along: 'x'})
  put('steel', block(6.98, 0.055, 0.06, 0.01).translate(0, 0.77, 0.52), {...STEEL_WORN})
  // Blue pegboard backsplash rising behind the bench (y=0.84..1.90)
  put('paintedWood', block(6.8, 1.12, 0.12, 0.02).translate(0, 1.38, -0.44), {...PEGBOARD_BLUE})
  // Brass lower rail & little robot-head plaque on the upper wall
  put('brass', block(6.8, 0.06, 0.14, 0.01).translate(0, 1.92, -0.42), {...BRASS})
}

function pegboardAndSigns(s, bm) {
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(bm), opt)
  // 3 clean station signs with hooded white task lamps (zero garbled text: SCRAP SNAP, TWIN CLAWS, SALVAGE TRUCK!)
  const bays = [
    [-2.05, 'SCRAP SNAP', 1.85],
    [-0.05, 'TWIN CLAWS', 1.75],
    [1.85, 'SALVAGE TRUCK', 1.92],
  ]
  for (const [bx, label, w] of bays) {
    put('brass', block(w, 0.3, 0.08, 0.015).translate(bx, 1.66, -0.36), {...BRASS})
    put('enamel', block(w - 0.1, 0.22, 0.1, 0.01).translate(bx, 1.66, -0.35), {...ENAMEL_NAVY})
    const {geo: word} = lettering(label, 0.115, 0.02, {thick: 0.2, thin: 0.09, gap: 0.08})
    put('lamp', word.translate(bx, 1.61, -0.295), {...LAMP_WARM})

    // Hooded steel task lamp arching out above each bay
    put('steel', tube([[bx + 0.52, 1.84, -0.42], [bx + 0.52, 1.96, -0.12], [bx + 0.52, 1.86, 0.06]], 0.02, {n: 6}), {...STEEL_WORN})
    put('steel', turned([[0.2, 0], [0.14, 0.11], [0.05, 0.16]], 12).translate(bx + 0.52, 1.76, 0.06), {...STEEL_WORN})
    put('lamp', ball(0.095, 1).scale(1.1, 0.55, 1.1).translate(bx + 0.52, 1.75, 0.06), {...LAMP_WHITE})

    // Hanging pegboard tools, white peg plates & yellow directional arrow!
    put('enamel', block(0.26, 0.07, 0.03, 0.008).translate(bx, 1.32, -0.36), {...HAZARD_YELLOW})
    put('enamel', turned([[0.09, 0], [0, 0.12]], 3).rotateZ(-PI / 2).translate(bx + 0.14, 1.32, -0.36), {...HAZARD_YELLOW})
    put('paper', block(0.24, 0.26, 0.02, 0.005).translate(bx - 0.42, 1.3, -0.365), {...CREAM_LABEL})
    put('paper', block(0.22, 0.24, 0.02, 0.005).translate(bx + 0.36, 1.32, -0.365), {...CREAM_LABEL})
    for (const dx of [-0.72, 0.62]) {
      put('steel', block(0.05, 0.32, 0.03, 0.01).translate(bx + dx, 1.28, -0.36), {...STEEL_WORN})
    }
  }
}

function weldingDiorama(s, bm) {
  // Foreground SCRAP SNAP bay: framed clear glass welding box with lime robot inside, yellow welding robot sparking outside, and red robot watching!
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(bm), opt)
  const wx = -1.92
  // Framed clear glass display box with 4 steel corner posts & base plate
  put('steel', block(0.76, 0.055, 0.56, 0.012).translate(wx, 0.865, 0.08), {...STEEL_WORN})
  put('steel', block(0.76, 0.03, 0.56, 0.008).translate(wx, 1.35, 0.08), {...STEEL_WORN})
  for (const dx of [-0.36, 0.36]) {
    for (const dz of [-0.26, 0.26]) {
      put('steel', block(0.03, 0.48, 0.03, 0.006).translate(wx + dx, 1.11, 0.08 + dz), {...STEEL_WORN})
    }
  }
  put('glass', block(0.68, 0.44, 0.48, 0.008).translate(wx, 1.11, 0.08), {a: '#d8f4fc', b: '#78b4c8', c: '#ffffff', k: [0.16, 0, 0, 0]})

  // Lime-green robot being assembled inside the glass box
  put('steel', block(0.2, 0.14, 0.18, 0.02).translate(wx, 0.96, 0.08), {...STEEL_WORN})
  put('enamel', block(0.24, 0.2, 0.22, 0.04).translate(wx, 1.11, 0.08), {...BOT_LIME})
  for (const dz of [-0.05, 0.05]) put('lamp', ball(0.032, 1).translate(wx + 0.11, 1.12, 0.08 + dz), {...CORE_CYAN})

  // Yellow welding robot outside the left of the box welding with bright orange-white sparks!
  put('enamel', block(0.24, 0.32, 0.2, 0.04).translate(wx - 0.58, 1.02, 0.08), {...ENAMEL_NAVY})
  put('enamel', block(0.26, 0.24, 0.24, 0.05).translate(wx - 0.58, 1.29, 0.08), {...HAZARD_YELLOW})
  put('enamel', block(0.06, 0.12, 0.16, 0.02).translate(wx - 0.44, 1.29, 0.08), {...EYE_DARK})
  put('lamp', ball(0.038, 1).translate(wx - 0.41, 1.3, 0.04), {...CORE_CYAN})
  put('lamp', ball(0.038, 1).translate(wx - 0.41, 1.3, 0.12), {...CORE_CYAN})
  put('enamel', tube([[wx - 0.48, 1.13, 0.12], [wx - 0.24, 1.16, 0.14]], 0.034, {n: 6, straight: true}), {...HAZARD_YELLOW})
  // Bright welding spark burst!
  put('lamp', ball(0.075, 1).translate(wx - 0.2, 1.15, 0.14), {...LAMP_WHITE})
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2
    put('lamp', block(0.14, 0.018, 0.018, 0.004).rotateZ(a).translate(wx - 0.2, 1.15, 0.14), {...LAMP_WARM})
  }

  // Small red toy robot watching from the right side of the glass box
  put('enamel', block(0.18, 0.2, 0.16, 0.03).translate(wx + 0.54, 0.96, 0.22), {...FOUNDRY_RED})
  put('enamel', block(0.2, 0.17, 0.18, 0.04).translate(wx + 0.54, 1.14, 0.22), {...FOUNDRY_RED})
  put('lamp', ball(0.028, 1).translate(wx + 0.44, 1.15, 0.22), {...LAMP_WARM})
}

function benchExtras(s, bm) {
  // Extra storytelling touches on the front corner of the bench: "?" glowing crystal jar, coffee mug full of screws, tray of gears!
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(bm), opt)
  const jx = -2.85
  put('glass', turned([[0.12, 0], [0.12, 0.28], [0.09, 0.32]], 12).translate(jx, 0.84, 0.24), {a: '#e8d0f8', b: '#8858a8', c: '#ffffff', k: [0.3, 0, 0, 0]})
  put('brass', turned([[0.1, 0.31], [0.1, 0.37], [0, 0.38]], 12).translate(jx, 0.84, 0.24), {...BRASS})
  put('lamp', ball(0.085, 1).translate(jx, 0.95, 0.24), {...CRYSTAL_PINK})
  put('paper', block(0.14, 0.16, 0.02, 0.004).translate(jx, 0.99, 0.36), {...CREAM_LABEL})
  put('enamel', ring(0.032, 0.011, {n: 10, m: 6, arc: PI * 1.35}).rotateZ(-0.4).translate(jx, 1.02, 0.375), {...ENAMEL_NAVY})
  put('enamel', block(0.022, 0.036, 0.018, 0.004).translate(jx, 0.975, 0.375), {...ENAMEL_NAVY})
  put('enamel', ball(0.014, 1).translate(jx, 0.94, 0.375), {...ENAMEL_NAVY})

  // Coffee mug full of metallic screws right in front of the jar
  put('ceramic', turned([[0.095, 0], [0.095, 0.18], [0.082, 0.185]], 12).translate(jx + 0.28, 0.84, 0.42), {smooth: 45, ...CREAM_LABEL})
  for (let i = 0; i < 6; i++) {
    put('steel', ball(0.024, 1).translate(jx + 0.25 + (i % 3) * 0.028, 1.03, 0.4 + Math.floor(i / 3) * 0.03), {...STEEL_WORN})
  }
  // Wooden parts tray with blue & yellow gears
  put('wood', block(0.56, 0.07, 0.36, 0.015).translate(-1.22, 0.87, 0.32), {...BENCH_WOOD})
  put('enamel', cog(0.09, {teeth: 8, deep: 0.02}).rotateX(PI / 2).translate(-1.34, 0.92, 0.32), {...PEGBOARD_BLUE})
  put('enamel', cog(0.09, {teeth: 8, deep: 0.02}).rotateX(PI / 2).translate(-1.1, 0.92, 0.32), {...HAZARD_YELLOW})
}

function demoTrucks(s, bm) {
  // Demo toy vehicles lined up under TWIN CLAWS and SALVAGE TRUCK!
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(bm), opt)
  // Yellow Twin Claws crane vehicle (target of the cyan tractor beam!)
  const tx = -0.05
  put('enamel', block(0.86, 0.22, 0.54, 0.04).translate(tx, 1.0, 0.04), {...HAZARD_YELLOW})
  put('enamel', block(0.28, 0.44, 0.26, 0.04).translate(tx, 1.3, 0.02), {...HAZARD_YELLOW})
  put('enamel', block(0.32, 0.16, 0.22, 0.03).translate(tx - 0.26, 1.18, 0.04), {...BOT_ORANGE})
  for (const dx of [-0.28, 0.28]) put('steel', turned([[0.13, -0.05], [0.13, 0.05]], 12).rotateX(PI / 2).translate(tx + dx, 0.95, 0.3), {...ENAMEL_NAVY})

  // Green & blue Salvage Truck further down the bench
  const sx = 1.65
  put('enamel', block(0.82, 0.26, 0.52, 0.04).translate(sx, 1.02, 0.04), {...BOT_LIME})
  put('enamel', block(0.42, 0.26, 0.44, 0.04).translate(sx - 0.16, 1.25, 0.04), {...BOT_TEAL})
  for (const dx of [-0.26, 0.26]) put('steel', turned([[0.13, -0.05], [0.13, 0.05]], 12).rotateX(PI / 2).translate(sx + dx, 0.95, 0.3), {...ENAMEL_NAVY})
}
