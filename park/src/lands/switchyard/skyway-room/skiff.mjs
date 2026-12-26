// Suspended SKIFF WORKS riveted boat hull with weathered red keel, brass porthole, mast, furled sail, coiled rope, pennant line, and 100% crisp proud SKIFF WORKS lettering.
import {Set3, block, hull, turned, tube, slab, ring, rope, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'

export const ready = true

export function build() {
  const s = new Set3('skiff')
  const pivot = s.part('hull', [1.88, 3.58, -5.62])

  const navyHull = {a: '#30466c', b: '#142038', c: '#5474a8', rough: 0.44, wear: 0.48, coat: 0.25}
  const redKeel = {a: '#a83028', b: '#441210', c: '#d44c3c', rough: 0.5, wear: 0.55, coat: 0.22}
  const woodMast = {a: '#a4784a', b: '#4c341a', c: '#d0a472', rough: 0.6, wear: 0.4}
  const sailCloth = {a: '#eee2c8', b: '#a09070', c: '#fffaf0', rough: 0.88, wear: 0.35}
  const brass = {a: '#e0a448', b: '#5e3814', c: '#ffe898', rough: 0.26, wear: 0.35}
  const steel = {a: '#5c667c', b: '#242a38', c: '#92a0ba', rough: 0.38, wear: 0.4}
  const warmGlow = {a: '#ffbc42', b: '#bc5e10', c: '#fff6c8', k: [1.9], rough: 0.2}
  const creamLetters = {a: '#f8f0dc', b: '#a4987c', c: '#ffffff', rough: 0.3, wear: 0.2, coat: 0.25}

  const boatTurn = [0.05, 0.32, 0.22]

  // Suspension cables up to ceiling
  s.add('steel', tube([[0.82, 3.78, -6.05], [0.82, 5.15, -6.05]], 0.022, {n: 6, straight: true}), {smooth: 40, ...steel})
  s.add('steel', tube([[2.82, 4.25, -5.18], [2.82, 5.15, -5.18]], 0.022, {n: 6, straight: true}), {smooth: 40, ...steel})

  // Upper navy riveted hull body (cleaner flat-ish front flank so SKIFF WORKS sits cleanly!)
  s.add('paintedWood', hull([
    [-1.42, 0.34, 0.34], [-1.42, 0.34, -0.34],
    [-1.32, -0.18, 0.28], [-1.32, -0.18, -0.28],
    [0.68, 0.42, 0.42], [0.68, 0.42, -0.42],
    [0.68, -0.18, 0.36], [0.68, -0.18, -0.36],
    [1.58, 0.58, 0.06], [1.58, 0.58, -0.06],
    [1.24, -0.16, 0.10], [1.24, -0.16, -0.10],
  ]), {into: 'hull', turn: boatTurn, along: 'x', k: [0.16], ...navyHull})

  // Lower weathered red keel hull bottom
  s.add('paintedWood', hull([
    [-1.32, -0.18, 0.28], [-1.32, -0.18, -0.28],
    [-1.22, -0.46, 0.14], [-1.22, -0.46, -0.14],
    [0.68, -0.18, 0.36], [0.68, -0.18, -0.36],
    [0.58, -0.48, 0.18], [0.58, -0.48, -0.18],
    [1.24, -0.16, 0.10], [1.24, -0.16, -0.10],
    [1.04, -0.44, 0.04], [1.04, -0.44, -0.04],
  ]), {into: 'hull', turn: boatTurn, along: 'x', k: [0.14], ...redKeel})

  // Cream/wood gunwale rail along top edge of hull
  s.add('wood', block(2.9, 0.09, 0.10, 0.02), {into: 'hull', at: [0.05, 0.44, 0.38], turn: boatTurn, ...woodMast})

  // Brass-rimmed glowing porthole near the bow (right side of hull)
  s.add('brass', ring(0.19, 0.044, {n: 18, m: 8}), {into: 'hull', at: [0.88, 0.18, 0.40], turn: boatTurn, smooth: 45, ...brass})
  s.add('lamp', turned([[0.01, 0], [0.16, 0.02], [0.16, 0.05], [0.01, 0.06]], 14), {
    into: 'hull',
    at: [0.88, 0.18, 0.37],
    turn: [boatTurn[0] + PI / 2, boatTurn[1], boatTurn[2]],
    smooth: 45,
    ...warmGlow,
  })

  // Bow lantern perched on the prow
  s.add('lamp', turned([[0.01, 0], [0.11, 0.05], [0.12, 0.24], [0.01, 0.30]], 10), {
    into: 'hull',
    at: [1.46, 0.84, 0.05],
    smooth: 40,
    ...warmGlow,
  })

  // Wooden mast & cream triangular furled sails
  s.add('wood', turned([[0.055, 0], [0.04, 1.38]], 10), {into: 'hull', at: [0.08, 0.36, 0.0], turn: boatTurn, smooth: 40, ...woodMast})
  s.add('cloth', slab([[0, 0], [0.86, 0.14], [0.08, 0.98]], 0.04, 0.01), {
    into: 'hull',
    at: [0.12, 0.56, 0.04],
    turn: boatTurn,
    ...sailCloth,
  })
  s.add('cloth', slab([[0, 0], [-0.64, 0.08], [-0.04, 0.86]], 0.04, 0.01), {
    into: 'hull',
    at: [0.04, 0.52, 0.04],
    turn: boatTurn,
    ...sailCloth,
  })

  // Coiled mooring rope draped near the bow
  s.add('rope', rope([0.92, 0.44, 0.34], [1.38, 0.65, 0.12], 0.24, 0.028), {into: 'hull', smooth: 45, a: '#c09a60', b: '#5c4420'})

  // Crisp 3D cut capitals: "SKIFF WORKS" cleanly proud of the hull flank (zero clipping!)
  const {geo} = lettering('SKIFF WORKS', 0.23, 0.036, {thick: 0.22, thin: 0.10, gap: 0.09})
  s.add('enamel', geo, {into: 'hull', at: [-0.28, -0.02, 0.54], turn: boatTurn, ...creamLetters})

  return {
    group: s.finish(),
    tick: t => {
      pivot.position.y = 3.58 + Math.sin(t * 1.1 + 1.2) * 0.035
    },
  }
}
