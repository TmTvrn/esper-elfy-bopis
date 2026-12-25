// Grin Theatre — the green sewn sock puppet peeking in from the right wing,
// with mismatched button eyes, crooked zipper grin, leaf-patterned patched shirt,
// living tick() animation, and his smaller faded-blue friend peeking behind the arch.
import {Set3, T, PI, tube, ball, ring, block} from '../../../style/pbr/kit.mjs'
import {GOLD} from './looks.mjs'
import {
  buildStuffedNeck,
  buildSewnSeam,
  buildButtonEye,
  buildZipperMouth,
  makeLeafShirtMaterial,
} from './puppet/shapes.mjs'

export const ready = true

const GREEN_FELT = {a: '#7d8a3c', b: '#3c4420', c: '#a4b25c'}
const BLUE_FELT = {a: '#5d7c98', b: '#2c3e52', c: '#8eabbe'}
const BUTTON_TAN = {a: '#e2a858', b: '#6e4218', c: '#fae0a4', wear: 0.3}
const THREAD_DARK = {a: '#2c1e16', b: '#140c08', c: '#4a3628'}
const ZIP_DARK = {a: '#1e080a', b: '#0a0204', c: '#481418', wear: 0.1}
const ZIP_STEEL = {a: '#e8e2d8', b: '#78726a', c: '#fffaf0', wear: 0.2}
const PATCH_OCHRE = {a: '#c48c42', b: '#6e481a', c: '#e8b870'}

// Pivot near his hidden shoulder behind the right side of the arch so he leans out naturally
const PIVOT = [4.35, 1.30, -11.05]

export function build() {
  const s = new Set3('puppet')

  // 1. Moving Green Sock Puppet (`green_puppet`)
  const pName = 'green_puppet'
  const puppetPart = s.part(pName, PIVOT)
  const loc = (x, y, z = -11.0) => [x - PIVOT[0], y - PIVOT[1], z - PIVOT[2]]

  // 1a. Soft round sock-puppet head at [2.76, 3.00, -11.0] (0.78 m across -> radius 0.40)
  const headAt = loc(2.76, 3.00, -11.0)
  const headGeo = ball(0.40, 2)
  headGeo.scale(1.04, 1.0, 0.96)
  s.add('cloth', headGeo, {into: pName, at: headAt, smooth: 60, ...GREEN_FELT})

  // 1b. Stuffed green felt S-curved neck from head down into his leaf-patterned shirt
  const neckPts = [
    loc(3.00, 2.94, -11.02),
    loc(3.44, 2.76, -11.04),
    loc(3.76, 2.48, -11.04),
    loc(3.84, 2.16, -11.04),
  ]
  const neckCurve = new T.CatmullRomCurve3(neckPts.map(p => new T.Vector3(...p)))
  s.add('cloth', buildStuffedNeck(neckCurve, {steps: 26, ringSegs: 14, rHead: 0.19, rBase: 0.24}), {
    into: pName,
    smooth: 60,
    ...GREEN_FELT,
  })

  // Rough sewn top seam hugging the top of his head and directly along the top of the neck curve
  const seamPts = [
    loc(2.46, 3.24, -10.86),
    loc(2.76, 3.40, -10.94),
    loc(3.02, 3.22, -10.98),
  ]
  for (let i = 1; i <= 5; i++) {
    const u = i / 5
    const c = neckCurve.getPoint(u)
    const tan = neckCurve.getTangent(u).normalize()
    const up = new T.Vector3(-tan.y, tan.x, 0).normalize()
    if (up.y < 0) up.negate()
    const r = 0.19 + (0.24 - 0.19) * u
    seamPts.push([c.x + up.x * r, c.y + up.y * r, c.z])
  }
  for (const g of buildSewnSeam(seamPts, {stitchCount: 15, width: 0.036})) {
    s.add('cloth', g, {into: pName, smooth: 20, ...THREAD_DARK})
  }

  // 1c. Two differently sized button eyes sewn on with crossed dark thread
  const bigEye = buildButtonEye(0.120)
  const bigEyeAt = loc(2.65, 3.04, -10.61)
  const bigEyeTurn = [0.05, -0.26, 0.10]
  s.add('wood', bigEye.button, {into: pName, at: bigEyeAt, turn: bigEyeTurn, smooth: 50, ...BUTTON_TAN})
  for (const th of bigEye.threads) {
    s.add('cloth', th, {into: pName, at: bigEyeAt, turn: bigEyeTurn, smooth: 20, ...THREAD_DARK})
  }

  const smallEye = buildButtonEye(0.084)
  const smallEyeAt = loc(2.38, 3.10, -10.84)
  const smallEyeTurn = [0.04, -1.18, 0.08]
  s.add('wood', smallEye.button, {into: pName, at: smallEyeAt, turn: smallEyeTurn, smooth: 50, ...BUTTON_TAN})
  for (const th of smallEye.threads) {
    s.add('cloth', th, {into: pName, at: smallEyeAt, turn: smallEyeTurn, smooth: 20, ...THREAD_DARK})
  }

  const cheekBtn = buildButtonEye(0.054)
  const cheekAt = loc(3.10, 2.98, -10.76)
  const cheekTurn = [0, 0.65, 0]
  s.add('wood', cheekBtn.button, {into: pName, at: cheekAt, turn: cheekTurn, smooth: 50, ...BUTTON_TAN})
  for (const th of cheekBtn.threads) {
    s.add('cloth', th, {into: pName, at: cheekAt, turn: cheekTurn, smooth: 20, ...THREAD_DARK})
  }

  // 1d. Crooked, slightly open metal zipper mouth (bright steel teeth + brass pull)
  const zip = buildZipperMouth(0.40)
  for (const d of zip.dark) s.add('enamel', d, {into: pName, at: headAt, smooth: 40, ...ZIP_DARK})
  for (const t of zip.teeth) s.add('steel', t, {into: pName, at: headAt, smooth: 35, ...ZIP_STEEL})
  for (const p of zip.pull) s.add('brass', p, {into: pName, at: headAt, smooth: 35, ...GOLD})

  // 1e. Leaf-patterned shirt body peeking clearly from behind the right arch + stitched ochre patch
  const shirtPts = [
    loc(3.78, 2.22, -11.02),
    loc(3.48, 1.92, -10.98),
    loc(3.68, 1.54, -11.02),
    loc(4.36, 1.18, -11.06),
  ]
  const shirtCurve = new T.CatmullRomCurve3(shirtPts.map(p => new T.Vector3(...p)))
  const shirtGeo = buildStuffedNeck(shirtCurve, {steps: 18, ringSegs: 14, rHead: 0.36, rBase: 0.46})
  const shirtMesh = new T.Mesh(shirtGeo, makeLeafShirtMaterial())
  shirtMesh.name = 'leaf_shirt'
  puppetPart.add(shirtMesh)

  // Rolled collar cuff where the green neck emerges from the leaf-patterned shirt
  const collar = ring(0.28, 0.048, {n: 16, m: 6})
  collar.rotateX(PI / 2 - 0.35)
  collar.rotateY(0.35)
  s.add('cloth', collar, {into: pName, at: loc(3.80, 2.20, -11.00), smooth: 60, ...GREEN_FELT})

  // Stitched ochre fabric patch on the visible front of his shirt
  const patchAt = loc(3.46, 1.92, -10.60)
  const patchTurn = [0.05, -0.35, 0.28]
  const patchGeo = block(0.20, 0.16, 0.022, 0.005)
  s.add('cloth', patchGeo, {into: pName, at: patchAt, turn: patchTurn, smooth: 30, ...PATCH_OCHRE})
  for (const [sx, sy] of [[-0.08, 0.06], [0.08, 0.06], [-0.08, -0.06], [0.08, -0.06]]) {
    const st = block(0.032, 0.010, 0.014, 0.002)
    st.translate(sx, sy, 0.012)
    s.add('cloth', st, {into: pName, at: patchAt, turn: patchTurn, smooth: 20, ...THREAD_DARK})
  }

  // 2. Smaller faded-blue friend peeking shyly behind the right end of the arch near [5.6, 1.1, -10.9]
  //    Only head and one button eye (static so we stay comfortably at 10 meshes <= 12 limit)
  const friendAt = [5.62, 1.16, -10.90]
  const friendHead = ball(0.24, 2)
  friendHead.scale(1.02, 1.0, 0.94)
  s.add('cloth', friendHead, {at: friendAt, smooth: 70, ...BLUE_FELT})

  // Sewn top seam on the blue friend's head
  const fSeamPts = [
    [friendAt[0] - 0.18, friendAt[1] + 0.14, friendAt[2] + 0.06],
    [friendAt[0], friendAt[1] + 0.24, friendAt[2] + 0.04],
    [friendAt[0] + 0.18, friendAt[1] + 0.14, friendAt[2] + 0.02],
  ]
  for (const g of buildSewnSeam(fSeamPts, {stitchCount: 7, width: 0.024})) {
    s.add('cloth', g, {smooth: 20, ...THREAD_DARK})
  }

  // His one round button eye sewn with crossed thread
  const fEye = buildButtonEye(0.072)
  const fEyeAt = [friendAt[0] - 0.06, friendAt[1] + 0.06, friendAt[2] + 0.22]
  const fEyeTurn = [-0.08, -0.28, 0.05]
  s.add('wood', fEye.button, {at: fEyeAt, turn: fEyeTurn, smooth: 50, ...BUTTON_TAN})
  for (const th of fEye.threads) {
    s.add('cloth', th, {at: fEyeAt, turn: fEyeTurn, smooth: 20, ...THREAD_DARK})
  }

  const group = s.finish()

  // Living animation: at t = 0 he stands exactly as in target.webp.
  // Slowly leans out to watch the star, tilts curiously, and slips back a little.
  const tick = t => {
    if (t <= 0) {
      puppetPart.rotation.set(0, 0, 0)
      puppetPart.position.set(...PIVOT)
      return
    }
    const ramp = Math.min(1, t / 0.5)
    // Slow playful peek cycle (~6.8 s): lean out toward the star, look, slip back
    const peek = Math.sin(t * 0.92) * ramp
    const look = Math.sin(t * 1.45 + 0.6) * ramp
    puppetPart.rotation.set(0.03 * look, -0.10 * peek, 0.08 * peek)
    puppetPart.position.set(PIVOT[0] - 0.14 * peek, PIVOT[1] + 0.04 * Math.abs(peek), PIVOT[2])
  }

  return {group, tick}
}
