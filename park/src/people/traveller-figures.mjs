// The models of the crowd: seven small travellers, each as an adult and a child, plus the same folk in crew uniform.
// Each pose is one model in the prop kit, called guest_<species>_<age>_<pose> or crew_<role>_<pose>.
import * as T from 'three'
import {builder, define, geometry} from '../core/prop-kit.mjs'
import {seams} from './dress.mjs'
import './person-shaders.mjs' // every person needs the shaders that read its flags
import {V3, PAL, sculptor, shoe, mitten} from './traveller-sculpt.mjs'
import {HEADS} from './traveller-heads.mjs'
import {buildSeatedLap, buildLowerGarment, buildUpperGarment} from './traveller-garments.mjs'

export const STRIDE = {}

function person(name, fn) {
  let tags
  define(name, b => {
    tags = fn(b)
  })
  const g = geometry(name).solid,
    c = g.attributes.color.array,
    pos = g.attributes.position.array,
    n = c.length / 3
  const k = new Float32Array(n * 3),
    limb = new Float32Array(n * 2)
  for (let i = 0; i < n; i++) {
    k[3 * i] = Math.abs(c[3 * i] - c[3 * i + 1]) > 1e-4 || Math.abs(c[3 * i + 1] - c[3 * i + 2]) > 1e-4 ? 1 : 0
    k[3 * i + 2] = 1
  }
  for (const t of tags.list)
    for (let i = t.from * 3; i < t.to * 3; i++) {
      if (t.type === 'head') k[3 * i + 1] = 1 + t.pivot
      else {
        const w = Math.min(1, Math.max(0, (t.top - pos[3 * i + 1]) / (t.top - t.end)))
        limb[2 * i + (t.type === 'leg' ? 0 : 1)] = t.side * w * t.reach
      }
    }
  g.setAttribute('aPerson', new T.BufferAttribute(k, 3))
  g.setAttribute('aLimb', new T.BufferAttribute(limb, 2))
  seams(g)
  STRIDE[name] = tags.stride
}

// Three dark, five middle, four light, so neighbours still differ in grayscale.
export const TINTS = [
  '#c22a5c',
  '#3a5fd0',
  '#16767d',
  '#f5763c',
  '#a783ee',
  '#25b08a',
  '#f074a4',
  '#c8941c',
  '#fff2c8',
  '#ffd650',
  '#a9f3d2',
  '#bcdcff',
]

// Heights are in metres to the top of the crest; `rig()` turns adult proportions into a child's.
export const SPECIES = [
  {key: 'finn', name: 'Finback', skin: '#7f9ff0', belly: '#c4d6ff', crest: '#3f3fa0', scarf: '#b8456e', iris: '#ff9a5c', bar: true},
  {key: 'frill', name: 'Fanfrill', skin: '#d9a0d8', belly: '#f2d2ec', crest: '#8d3c8c', scarf: '#2f8a8f', iris: '#ffe36a'},
  {key: 'plume', name: 'Longneck', skin: '#c49cf0', belly: '#e8d4ff', crest: '#6d3f9e', scarf: '#e2a23c', iris: '#8ff7ff'},
  {key: 'pod', name: 'Sproutling', skin: '#a5dc62', belly: '#e6f6b0', crest: '#2f8f5c', scarf: '#d9632f', iris: '#fff06a'},
  {key: 'trine', name: 'Three-eye', skin: '#66d8c8', belly: '#c4f5e8', crest: '#8a3fa8', scarf: '#e8c45a', iris: '#fff3a0'},
  {key: 'shell', name: 'Shellback', skin: '#ffc06a', belly: '#ffe2b0', crest: '#96405c', scarf: '#3d7f55', iris: '#aef7d0'},
  {key: 'peak', name: 'Peakhood', skin: '#4a2c68', belly: '#6b4590', crest: '#ffb64a', scarf: '#c94a3c', iris: '#ffe45c'},
]
const bySp = Object.fromEntries(SPECIES.map(s => [s.key, s]))

// Adult body: hip, shoulder and head height; head radii; cloak radii at hem, waist, shoulder; leg spread; eye size.
const BODY = {
  finn: {hip: 0.74, sh: 1.2, neck: 1.27, hy: 1.46, r: [0.215, 0.205, 0.215], hem: 0.33, waist: 0.22, top: 0.22, leg: 0.12, eye: 0.074},
  frill: {hip: 0.68, sh: 1.1, neck: 1.16, hy: 1.36, r: [0.255, 0.195, 0.21], hem: 0.36, waist: 0.23, top: 0.22, leg: 0.13, eye: 0.074},
  plume: {hip: 0.8, sh: 1.21, neck: 1.28, hy: 1.59, r: [0.15, 0.16, 0.165], hem: 0.25, waist: 0.15, top: 0.17, leg: 0.09, eye: 0.064},
  pod: {hip: 0.5, sh: 0.86, neck: 0.93, hy: 1.1, r: [0.3, 0.245, 0.27], hem: 0.42, waist: 0.4, top: 0.29, leg: 0.17, eye: 0.092},
  trine: {hip: 0.74, sh: 1.18, neck: 1.25, hy: 1.42, r: [0.2, 0.19, 0.19], hem: 0.29, waist: 0.18, top: 0.21, leg: 0.11, eye: 0.058},
  shell: {hip: 0.62, sh: 1.04, neck: 1.1, hy: 1.29, r: [0.21, 0.19, 0.22], hem: 0.34, waist: 0.27, top: 0.23, leg: 0.15, eye: 0.07},
  peak: {hip: 0.68, sh: 1.12, neck: 1.18, hy: 1.38, r: [0.21, 0.21, 0.2], hem: 0.35, waist: 0.22, top: 0.22, leg: 0.12, eye: 0.068},
}

// Children have their own proportions: larger rounder heads, shorter round bodies, bigger feet.
function rig(sp, age) {
  const A = BODY[sp]
  if (age === 'adult') return {...A, child: false, k: 1, w: 1, h: 1}
  const k = 0.62,
    w = 0.72,
    h = 0.86 // larger child head relative to body
  const hip = A.hip * 0.52,
    sh = A.sh * 0.55,
    neck = A.neck * 0.56,
    hr = A.r.map(v => v * h)
  const hy = neck + (A.hy - A.neck) * (sp === 'plume' ? 0.52 : sp === 'trine' ? 0.75 : 0.85)
  return {
    hip,
    sh,
    neck,
    hy,
    r: hr,
    hem: A.hem * w * 1.04,
    waist: A.waist * w * 1.08,
    top: A.top * w * 1.02,
    leg: A.leg * w,
    eye: A.eye * 0.96,
    child: true,
    k,
    w,
    h,
  }
}

const PANTS = {
  finn: '#e3c58e',
  frill: '#46618f',
  shell: '#c89a62',
  trine: '#3a2f56',
}

// ---- one figure ----
// uni: false for guests, or crew role string ('picker'|'clerk'|'stocker'|'cleaner'|'host'|'driver'|'technician').
function figure(b, sp, age, pose, uni) {
  const d = bySp[sp],
    R = rig(sp, age),
    ch = R.child,
    S = sculptor(b, ch)
  const s = ch ? 0.66 : 1
  const cloth = uni ? PAL.MIST : PAL.CLOTH,
    fold = uni ? PAL.MISTD : PAL.FOLD,
    under = uni ? PAL.MISTU : PAL.UNDER,
    trim = uni ? PAL.ORANGE : PAL.GOLD
  const sit = pose === 'sit',
    kneel = pose === 'kneel',
    walk = pose === 'walk1' ? 1 : pose === 'walk2' ? -1 : 0
  const stride = walk * (ch ? 0.14 : 0.23) * (sp === 'pod' ? 0.7 : 1)
  const pants = uni ? PAL.MISTU : PANTS[sp]
  const strides = sit || kneel || walk ? 0 : (ch ? 0.17 : 0.27) * (sp === 'pod' ? 0.72 : 1)

  const hipY = sit ? 0.55 : kneel ? R.hip * 0.62 : R.hip - (walk ? 0.012 : 0),
    dy = hipY - R.hip,
    back = sit ? -0.04 : 0
  const lean = {push: 0.15, lift: 0.17, mop: 0.2, kneel: 0.3, walk1: 0.06, walk2: 0.06, reach: -0.03, serve: 0.05, tug: -0.02}[pose] || 0
  const body = new T.Matrix4()
    .makeTranslation(0, R.hip + dy, back)
    .multiply(new T.Matrix4().makeRotationX(lean))
    .multiply(new T.Matrix4().makeTranslation(0, -R.hip, 0))
  const up = v => v.clone().applyMatrix4(body)

  // ---- legs and sculpted boots (closed at hip so steps never open holes) ----
  const bootW = (sp === 'pod' ? 0.064 : sp === 'frill' ? 0.076 : 0.068) * (ch ? 0.84 : 1)
  const bootL = (sp === 'pod' ? 0.82 : 1) * (ch ? 0.76 : 1)
  const legR = 0.052 * s * (sp === 'pod' ? 1.25 : sp === 'frill' ? 1.28 : sp === 'plume' ? 0.84 : 1.05)
  const legSeg = ch ? 4 : 5

  for (const side of [-1, 1])
    S.tag({type: 'leg', side, top: R.hip * 0.82, end: ch ? 0.13 : 0.17, reach: strides}, () => {
      const x = side * R.leg * (walk ? 0.86 : 1),
        thighCol = pants || under,
        shinCol = pants || PAL.INK
      if (sit) {
        // Hips on the seat, thighs forward, sculpted bent knees over the edge, shins down to exact foot positions.
        const hipPt = V3(x, 0.535, -0.02),
          knee = V3(x, 0.525, ch ? 0.27 : 0.42),
          foot = ch ? V3(x, 0.17, 0.33) : V3(x, 0.1, 0.47)
        S.tube([hipPt, knee], [legR * 1.85, legR * 1.4], legSeg, thighCol, [true, true])
        S.tube([knee.clone().add(V3(0, -0.015, -0.01)), V3(x, foot.y, foot.z - 0.01)], [legR * 1.32, legR * 1.02], legSeg, shinCol, [true, false])
        shoe(S, x, foot.y - 0.1 * (ch ? 0.8 : 1), foot.z, bootW, bootL, trim, 0, PAL.BOOT, ch)
      } else if (kneel) {
        if (side < 0) {
          const knee = V3(x, 0.1, 0.14)
          S.tube([V3(x, hipY + 0.02, -0.03), knee], [legR * 1.8, legR * 1.42], legSeg, thighCol, [true, true])
          S.tube([knee, V3(x, 0.085, -0.3 * s)], [legR * 1.32, legR * 0.98], 4, shinCol, [true, false])
          if (uni === 'stocker') S.box(V3(x, 0.09, 0.21), [0.062, 0.065, 0.038], PAL.ORANGE, PAL.STEELD, PAL.ORANGED)
          shoe(S, x, 0, -0.34 * s, bootW, bootL, trim, 0, PAL.BOOT, ch)
        } else {
          const knee = V3(x * 1.14, hipY * 0.96, 0.33 * s)
          S.tube([V3(x, hipY + 0.02, 0), knee], [legR * 1.85, legR * 1.45], legSeg, thighCol, [true, true])
          S.tube([knee, V3(x * 1.14, 0.1, 0.34 * s)], [legR * 1.32, legR * 1.0], 4, shinCol, [true, false])
          if (uni === 'stocker') S.box(V3(x * 1.14, hipY * 0.95, 0.41 * s), [0.062, 0.068, 0.036], PAL.ORANGE, PAL.STEELD, PAL.ORANGED)
          shoe(S, x * 1.14, 0, 0.36 * s, bootW, bootL, trim, 0, PAL.BOOT, ch)
        }
      } else {
        const f = side * stride,
          liftY = walk && side * walk < 0 ? (ch ? 0.035 : 0.055) : 0,
          kneeY = R.hip * 0.48,
          kneeZ = f * 0.55 + (walk ? 0.028 * s : 0.01 * s)
        // Closed hip cap at R.hip + 0.02 so walking shader gait never exposes a hip gap
        const pts = pants ? [V3(x, R.hip + 0.02 * s, 0), V3(x, kneeY, kneeZ), V3(x, liftY + 0.1 * s, f - 0.015)] : [V3(x, R.hip + 0.02 * s, 0), V3(x, liftY + 0.1 * s, f - 0.015)]
        const rad = pants ? [legR * 1.82, legR * 1.48, legR * 1.06] : [legR * 1.25, legR * 0.96]
        S.tube(pts, rad, pants ? legSeg : 4, pants || PAL.INK, [true, false])
        if (uni === 'stocker') {
          S.box(V3(x, kneeY, kneeZ + legR * 1.48), [0.058, 0.068, 0.032], PAL.ORANGE, PAL.STEELD, PAL.ORANGED)
        }
        shoe(S, x, liftY, f, bootW, bootL, trim, liftY * 0.5, PAL.BOOT, ch)
      }
    })

  // ---- lower garment / seated lap ----
  buildSeatedLap(S, R, sp, d, uni, sit)
  buildLowerGarment(S, R, sp, d, uni, {sit, kneel, stride, dy})

  // ---- upper torso, garment, back design & crew gear ----
  S.within(body, () => {
    buildUpperGarment(S, R, sp, d, uni, sit)
  })

  // ---- neck & head ----
  const pitch =
    {
      look: -0.36,
      reach: pose === 'reach' && sp === 'peak' ? -0.3 : -0.16,
      kneel: -0.05,
      mop: 0.08,
      lift: -0.06,
      carry: 0.02,
      wave: -0.04,
      tug: -0.3,
    }[pose] || 0
  const yaw = {tug: 0.55, wave: 0.1, look: -0.12, serve: 0.08}[pose] || 0
  const H = V3(0, R.hy, sp === 'shell' ? R.top * 0.5 : sp === 'plume' ? 0.07 : 0.015)

  S.within(body, () => {
    if (sp === 'plume') {
      const nSeg = ch ? 5 : 6
      S.tube(
        [
          V3(0, R.sh - 0.04 * s, -0.005),
          V3(0, R.neck + (R.hy - R.neck) * 0.34, -0.046 * s),
          V3(0, R.neck + (R.hy - R.neck) * 0.68, 0.012 * s),
          V3(0, R.hy - R.r[1] * 0.58, H.z - 0.012),
        ],
        [0.072 * s, 0.056 * s, 0.052 * s, 0.06 * s],
        nSeg,
        (i, j, n) => (j === 0 || j === n - 1 ? d.belly : d.skin),
        [true, true],
      )
    }
    if (sp === 'shell') {
      S.tube(
        [V3(0, R.neck - 0.08 * s, -0.01), V3(0, R.hy - 0.05 * s, H.z - 0.03)],
        [0.11 * s, 0.098 * s],
        5,
        (i, j, n) => (j === 0 || j === n - 1 ? d.belly : d.skin),
        [true, true],
      )
    }
    S.tag({type: 'head', pivot: H.z}, () =>
      S.pose(V3(0, R.neck, 0), pitch - lean * 0.7, yaw, V3(0, 0, 0), () =>
        HEADS[sp](S, H, R.r, d, R, {crewRole: uni || null}),
      ),
    )
  })

  // ---- arms & sculpted mittens (closed at shoulders so swinging never opens holes) ----
  const armR = 0.064 * s * (sp === 'plume' ? 0.84 : sp === 'pod' ? 1.12 : sp === 'frill' ? 1.08 : 1)
  const L = (R.sh - R.hip) * 1.12 + 0.08 * s
  const shX = sp === 'pod' ? R.top * 1.02 : sp === 'frill' ? R.top * 1.04 : R.top * 0.9
  const swings = pose === 'stand'
  const armSeg = ch ? 4 : 5

  function arm(side, hand, bendOut = 1, elbowAt, handMode = 'open') {
    S.tag({type: 'arm', side, top: R.sh - 0.07 * s, end: R.hip * 0.95, reach: swings ? 0.2 * s : 0}, () => {
      const a = up(V3(side * (shX - 0.018 * s), R.sh - 0.07 * s, 0)),
        m = a.clone().add(hand).multiplyScalar(0.5),
        gap = a.distanceTo(hand)
      const bend = Math.sqrt(Math.max(0, L * L - gap * gap)) * 0.34 + 0.012
      const e = elbowAt || m.clone().add(V3(side * 0.55 * bendOut, -0.3, -0.75).normalize().multiplyScalar(bend))
      const w = e.clone().lerp(hand, 0.82)
      const cuffEnd = e.clone().lerp(hand, 0.93)

      const isTech = uni === 'technician',
        isClerk = uni === 'clerk',
        isCleaner = uni === 'cleaner',
        isShell = sp === 'shell'

      if (isTech) {
        const roll0 = a.clone().lerp(e, 0.85),
          roll1 = e.clone().lerp(hand, 0.14)
        S.tube([a, roll0], [armR * 1.08, armR * 1.18], armSeg, cloth, [true, false])
        S.tube([roll0, e, roll1], [armR * 1.38, armR * 1.48, armR * 1.34], armSeg, i => (i ? PAL.ORANGE : PAL.MISTL), [true, true])
        S.tube([e, w], [armR * 0.88, armR * 0.78], armSeg, d.skin, [false, true])
        mitten(S, e, hand, side, armR * 0.84, d.skin, d.belly, handMode, ch)
      } else if (isCleaner) {
        const gloveStart = e.clone().lerp(hand, 0.15)
        S.tube([a, e], [armR * 1.1, armR * 1.14], armSeg, PAL.MISTU, [true, true])
        S.tube([gloveStart, w, cuffEnd], [armR * 1.34, armR * 1.08, armR * 1.0], armSeg, i => (i ? PAL.GLOVE : PAL.GLOVED), [true, true])
        mitten(S, e, hand, side, armR * 0.94, PAL.GLOVE, PAL.GLOVED, handMode, ch)
      } else if (isClerk) {
        const cStart = e.clone().lerp(hand, 0.54),
          cMid = e.clone().lerp(hand, 0.78)
        S.tube([a, e, cStart], [armR * 1.1, armR * 1.12, armR * 1.16], armSeg, i => (i ? fold : cloth), [true, false])
        S.tube([cStart, cMid, cuffEnd], [armR * 1.58, armR * 1.65, armR * 1.48], armSeg, i => (i ? PAL.ORANGE : PAL.CREAM), [true, true])
        mitten(S, e, hand, side, armR * 0.86, d.skin, d.belly, handMode, ch)
      } else {
        const foreW = isShell ? 1.48 : sp === 'plume' ? 1.12 : sp === 'finn' ? 1.08 : 1.24
        const elbowW = isShell ? 1.34 : sp === 'plume' ? 1.0 : 1.14
        S.tube([a, e, w], [armR * 1.06, armR * elbowW, armR * foreW], armSeg, i => (i ? fold : cloth), [true, false])
        S.tube([w, cuffEnd], [armR * (foreW + 0.08), armR * (foreW + 0.1)], armSeg, trim, [false, true])
        mitten(S, e, hand, side, armR * (isShell ? 1.0 : 0.86), d.skin, d.belly, handMode, ch)
      }
    })
  }

  const hang = (side, f = 0, out = 0) =>
    V3(side * (R.hem * (sp === 'pod' ? 0.98 : 0.82) + out), (R.hip + dy) * (sp === 'pod' ? 1.0 : 0.95), f + 0.03)

  const basket = (C, w) => {
    const y = C.y
    S.loft(
      [
        {x: C.x, f: C.z, y: y - w * 1.08, rx: w * 0.72, rz: w * 0.56},
        {x: C.x, f: C.z, y: y - w * 0.1, rx: w, rz: w * 0.78},
        {x: C.x, f: C.z, y, rx: w * 1.08, rz: w * 0.84},
      ],
      5,
      (i, j) => (i ? PAL.GOLD : j % 2 ? '#b9773a' : '#93572a'),
      [true, false],
    )
    S.loft([{x: C.x, f: C.z, y: y - w * 0.06, rx: w * 0.96, rz: w * 0.74}, {x: C.x, f: C.z, y: y - w * 0.04, rx: 0, rz: 0}], 5, PAL.BOOT)
    for (const [dx, dz, c, h] of [
      [-0.35, 0.06, '#5fe0e8', 0.6],
      [0.32, -0.06, '#ff77a8', 0.58],
    ])
      S.blob(V3(C.x + dx * w, y + w * h * 0.28, C.z + dz * w), [w * 0.3, w * h * 0.58, w * 0.3], 4, 1, c)
    S.tube(
      [V3(C.x - w, y, C.z), V3(C.x - w * 0.55, y + w * 1.1, C.z), V3(C.x + w * 0.55, y + w * 1.1, C.z), V3(C.x + w, y, C.z)],
      [0.014, 0.014, 0.014, 0.014],
      3,
      PAL.BRONZE,
      false,
    )
  }

  const carton = (C, w, h, dp) => {
    S.box(C, [w / 2, h / 2, dp / 2], '#c98a4a', '#eab572', '#a96c34', '#7d4a22')
    const x = w * 0.09,
      y = h / 2 + 0.004,
      z = dp / 2 + 0.004
    S.quad(V3(C.x - x, C.y - y, C.z + z), V3(C.x + x, C.y - y, C.z + z), V3(C.x + x, C.y + y, C.z + z), V3(C.x - x, C.y + y, C.z + z), '#35c2b4')
    S.quad(V3(C.x - x, C.y + y, C.z + z), V3(C.x + x, C.y + y, C.z + z), V3(C.x + x, C.y + y, C.z - z), V3(C.x - x, C.y + y, C.z - z), '#35c2b4')
  }

  const front = R.top * 0.8 + 0.1 * s
  if (pose === 'stand') {
    arm(-1, hang(-1, 0.02))
    arm(1, hang(1, 0.02))
  } else if (walk) {
    for (const side of [-1, 1]) arm(side, hang(side, -side * walk * 0.24 * s, 0).add(V3(0, side * walk < 0 ? 0.02 : 0.07 * s, 0)))
  } else if (pose === 'sit') {
    if (uni) {
      for (const side of [-1, 1]) arm(side, V3(side * 0.17, 0.9, 0.4), 1, null, 'push')
    } else for (const side of [-1, 1]) arm(side, V3(side * 0.11 * s, 0.67, ch ? 0.2 : 0.27), 1.3)
  } else if (pose === 'look') {
    arm(1, up(V3(shX + 0.2 * s, R.sh + 0.3 * s, 0.42 * s)), 0.4)
    arm(-1, hang(-1, 0.03))
  } else if (pose === 'tug') {
    arm(1, V3(0.37, 0.8, 0.04), 0.3, null, 'grip')
    arm(-1, hang(-1, 0.03))
  } else if (pose === 'carry') {
    const w = sp === 'pod' ? 0.17 : 0.15,
      c = V3(0.06, R.hip + 0.14, R.waist + w * 0.62)
    basket(c, w)
    arm(-1, V3(c.x - w * 0.94, c.y - 0.01, c.z - 0.01), 1.2, null, 'grip')
    arm(1, V3(c.x + w * 0.94, c.y - 0.01, c.z - 0.01), 1.2, null, 'grip')
  } else if (pose === 'push') {
    // Keep hands exactly on the trolley bar at y = 1.0 m, z = 0.42 m ahead!
    for (const side of [-1, 1]) arm(side, V3(side * 0.2, 1.0, 0.42), 1.1, null, 'push')
  } else if (pose === 'reach') {
    if (sp === 'peak') {
      arm(1, V3(0.3, R.sh + 0.62, 0.26), 0.5, null, 'grip')
      S.tube([V3(0.3, R.sh + 0.6, 0.27), V3(0.3, R.sh + 0.82, 0.33)], [0.02, 0.02], 5, PAL.MISTU)
      S.blob(V3(0.3, R.sh + 0.85, 0.34), [0.05, 0.05, 0.05], 6, 1, PAL.ORANGE)
      arm(-1, V3(-0.2, R.hip + 0.22, 0.3))
    } else {
      arm(1, V3(0.2, 1.5, 0.45), 0.6, null, 'grip')
      arm(-1, hang(-1, 0.04))
    }
  } else if (pose === 'serve') {
    arm(1, V3(0.16, 1.02, 0.46), 0.8, null, 'grip')
    arm(-1, V3(-0.2, 0.95, 0.28), 1, null, 'grip')
    carton(V3(0.16, 1.13, 0.48), 0.15, 0.13, 0.12)
  } else if (pose === 'wave') {
    arm(1, V3(shX + 0.34, R.hy + 0.12, 0.1), 1, V3(shX + 0.29, R.sh - 0.12, 0.05), 'wave')
    arm(-1, hang(-1, 0.05))
  } else if (pose === 'kneel') {
    carton(V3(0, 0.25, 0.66), 0.3, 0.24, 0.24)
    arm(-1, V3(-0.16, 0.29, 0.66), 1.3, null, 'grip')
    arm(1, V3(0.16, 0.29, 0.66), 1.3, null, 'grip')
  } else if (pose === 'lift') {
    const c = V3(0, R.hip + 0.22, front + 0.2)
    carton(c, 0.4, 0.28, 0.3)
    arm(-1, V3(-0.21, c.y - 0.05, c.z), 1.3, null, 'grip')
    arm(1, V3(0.21, c.y - 0.05, c.z), 1.3, null, 'grip')
  } else if (pose === 'mop') {
    const a = V3(0.16, 1.12, 0.2),
      c = V3(-0.14, 0.1, 0.82),
      P = t => a.clone().lerp(c, t)
    S.tube([P(-0.14), c], [0.018, 0.018], 5, '#d9b27a')
    S.tube([V3(c.x - 0.19, 0.065, c.z), V3(c.x + 0.19, 0.065, c.z)], [[0.085, 0.05], [0.085, 0.05]], 6, PAL.MISTU)
    S.tube([V3(c.x - 0.18, 0.022, c.z), V3(c.x + 0.18, 0.022, c.z)], [[0.11, 0.022], [0.11, 0.022]], 6, '#e8f6ff')
    arm(1, P(0.02), 1.1, null, 'grip')
    arm(-1, P(0.3), 0.9, null, 'grip')
  }
  return {list: S.list, stride: strides}
}

/** One adult guest as loose geometry with the triangle ranges of head, arms and legs, for a figure that moves its parts. */
export function sculptFigure(sp, pose = 'stand') {
  const b = builder(),
    {list} = figure(b, sp, 'adult', pose, false)
  return {...b.done(false), list, body: BODY[sp], look: bySp[sp]}
}

export const GUEST_POSES = {
  adult: ['stand', 'walk1', 'walk2', 'sit', 'look', 'carry', 'push', 'wave'],
  child: ['stand', 'walk1', 'walk2', 'sit', 'look', 'tug'],
}
for (const {key} of SPECIES)
  for (const age of ['adult', 'child'])
    for (const pose of GUEST_POSES[age]) person(`guest_${key}_${age}_${pose}`, b => figure(b, key, age, pose, false))

const CREW = {
  picker: ['finn', ['stand', 'walk1', 'walk2', 'push', 'reach']],
  clerk: ['frill', ['serve', 'stand']],
  stocker: ['shell', ['kneel', 'lift', 'stand', 'push']],
  cleaner: ['pod', ['mop', 'stand']],
  host: ['plume', ['wave', 'stand']],
  driver: ['trine', ['sit']],
  technician: ['peak', ['reach', 'stand']],
}
for (const [role, [sp, poses]] of Object.entries(CREW))
  for (const pose of poses) person(`crew_${role}_${pose}`, b => figure(b, sp, 'adult', pose, role))
