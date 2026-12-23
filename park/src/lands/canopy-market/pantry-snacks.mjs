// The snack gondola of Pantry Row (Products 80-87): Thrum honey, Void Snacks puffs and Zoomchews under a teal hood with a
// pennant rail, facing south into the through lane. Coordinates: x, height, north in plan metres. Presentation only.
// Clearances: the lane stays 1.9 m wide, the lintel over it starts 3.15 m above the floor, and every piece is more than
// 21 m from the spring.
import * as T from 'three'
import {canvasMaterials} from '../../core/canvas-material.mjs'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import curlLabelArt from '../../../assets/logos/curlcrop-label.png?inline'
import voidOnion from '../../../assets/logos/voidsnacks-onion.png?inline'
import voidBeet from '../../../assets/logos/voidsnacks-beet.png?inline'
import voidCheeze from '../../../assets/logos/voidsnacks-cheeze.png?inline'
import zoomWrappers from '../../../assets/logos/zoomchews-wrappers.png?inline'
import {requestRedraw} from '../../core/redraw.mjs'
import {tau} from '../../core/math.mjs'

const PI = Math.PI,
  INK = '#231d40',
  IVORY = '#fff2cd',
  PLUM = '#9b4964',
  TEAL = '#36ae97',
  ORANGE = '#ff964d',
  DARK = '#3a2230'
const Y1 = ctx.D.levels['1'] + 0.08
const W = -PI / 2 // sign angle that faces the authored front

// A frame places geometry authored around a local origin (front faces -x, back +x, lz across) at plan (nx, nz) turned phi
// radians anticlockwise seen from above. phi PI/2 faces south: world x = nx - lz, world z = nz + lx.
function frame(nx, nz, phi) {
  const c = cos(phi),
    s = sin(phi),
    qY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), phi)
  const P = (lx, lz) => [nx + lx * c - lz * s, nz + lx * s + lz * c]
  const put = (kind, x, y, z, w, h, d, col, rx = 0, ry = 0, rz = 0, lit = false) => {
    const [X, Z] = P(x, z)
    const ql = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz))
    ctx.put(kind, X, y, Z, w, h, d, col, qY.clone().multiply(ql), 0, 0, lit)
  }
  const box = (x, y, z, w, h, d, col, rx, ry, rz, lit) => put('box', x, y, z, w, h, d, col, rx, ry, rz, lit)
  const beam = (a, b, r, col, lit = false) => {
    const [x1, z1] = P(a[0], a[2]),
      [x2, z2] = P(b[0], b[2])
    ctx.beam([x1, a[1], z1], [x2, b[1], z2], r, col, lit)
  }
  const tube = (pts, r, col, lit = false) =>
    ctx.tube(
      pts.map(([x, y, z]) => {
        const [X, Z] = P(x, z)
        return [X, y, Z]
      }),
      r,
      col,
      lit,
      true,
    )
  const sign = (str, x, y, z, w, h, col, angle, fg) => {
    const [X, Z] = P(x, z)
    ctx.sign(str, X, y, Z, w, h, col, angle + phi, fg)
  }
  const col = (x, y, z, r, h, c, lit = false) => put('post', x, y + h / 2, z, r, h, r, c, 0, 0, 0, lit) // y is the bottom
  const discX = (x, y, z, r, t, c, lit = false) => put('post', x, y, z, r, t, r, c, 0, 0, PI / 2, lit) // disc facing the front
  const ball = (x, y, z, rx, ry, rz, c, lit = false, kind = 'seed') => put(kind, x, y, z, rx, ry, rz, c, 0, 0, 0, lit)
  // a torus mesh facing the front: ring(x,y,z, radius, tube, colour, scaleAcross, scaleUp, arc); roll turns it in its plane
  const ring = (x, y, z, R, tb, c, sx = 1, sy = 1, arc = tau, opts = {}) => {
    const o = new T.Mesh(
      new T.TorusGeometry(R, tb, 6, 14, arc),
      new T.MeshStandardMaterial({
        color: c,
        flatShading: true,
        transparent: !!opts.glass,
        opacity: opts.glass ? 0.72 : 1,
        emissive: opts.lit ? c : '#000000',
        emissiveIntensity: opts.lit ? 0.55 : 0,
      }),
    )
    const [X, Z] = P(x, z)
    o.position.copy(V(X, y, Z))
    o.rotation.order = 'YXZ'
    o.rotation.y = (PI / 2) * (opts.edge ? 1 : 1) + phi * 1
    o.rotation.z = opts.roll || 0
    o.scale.set(sx, sy, 1)
    ctx.groups.details1.add(o)
  }
  // a flat canvas plate for logos that need more than one colour
  const plate = (key, cw, ch, draw, x, y, z, w, h, angle = W) => {
    const [X, Z] = P(x, z),
      o = new T.Mesh(new T.PlaneGeometry(w, h), canvasMat(key, cw, ch, draw))
    o.position.copy(V(X, y, Z))
    o.rotation.y = angle + phi
    ctx.groups.details1.add(o)
  }
  const mesh = (o, x, y, z) => {
    const [X, Z] = P(x, z)
    o.position.copy(V(X, y, Z))
    o.rotation.y += phi
    ctx.groups.details1.add(o)
    return o
  }
  return {put, box, beam, tube, sign, col, discX, ball, ring, plate, mesh, P, phi}
}

// ---- canvas plates ----------------------------------------------------------------------------------------------
const canvasMat = canvasMaterials()
// F1 / F2 preview art (astra/art-room-45-proofs, reversible test): downscaled cut-outs, never stretched
const texCache = new Map()

function artTex(url) {
  if (!texCache.has(url)) {
    const t = new T.TextureLoader().load(url, requestRedraw)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    texCache.set(url, t)
  }
  return texCache.get(url)
}
const FONT = '900 %px "Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif'

// one row of glossy bubble letters, each its own colour (Void Snacks logo, Studio #30 / Products #83)
function bubbleRow(a, text, colors, cx, cy, size, maxW) {
  a.font = FONT.replace('%', size)
  a.textBaseline = 'middle'
  a.textAlign = 'left'
  a.lineJoin = 'round'
  const ws = [...text].map(ch => a.measureText(ch).width + size * 0.02),
    tot = ws.reduce((p, q) => p + q, 0),
    k = Math.min(1, maxW / tot)
  let x = cx - (tot * k) / 2
  ;[...text].forEach((ch, i) => {
    a.save()
    a.translate(x, cy)
    a.scale(k, 1)
    a.lineWidth = size * 0.2
    a.strokeStyle = '#0a0414'
    a.strokeText(ch, 0, 0)
    a.fillStyle = colors[i % colors.length]
    a.fillText(ch, 0, 0)
    a.fillStyle = 'rgba(255,255,255,.55)'
    a.beginPath()
    a.arc(size * 0.12, -size * 0.22, size * 0.045, 0, tau)
    a.fill()
    a.restore()
    x += ws[i] * k
  })
}

function voidLogo(a, w, h) {
  a.fillStyle = '#0d0618'
  a.fillRect(0, 0, w, h)
  a.fillStyle = '#7fd01c' // slime blobs and drips round the letters
  for (const [x, y, r] of [[34, 70, 22], [470, 84, 24], [120, 18, 14], [400, 20, 16], [60, 270, 20], [250, 290, 14], [450, 266, 22]]) {
    a.beginPath()
    a.arc(x, y, r, 0, tau)
    a.fill()
  }
  for (const x of [150, 262, 350, 420]) {
    a.fillRect(x, 230, 9, 50)
    a.beginPath()
    a.arc(x + 4, 282, 8, 0, tau)
    a.fill()
  }
  a.fillStyle = '#ff8a1f'
  a.beginPath()
  a.arc(24, 170, 13, 0, tau)
  a.fill()
  a.fillStyle = '#2a8cff'
  a.beginPath()
  a.arc(492, 176, 12, 0, tau)
  a.fill()
  bubbleRow(a, 'VOID', ['#a23cf0', '#ff8a1f', '#8fe01c', '#2a8cff'], w / 2, 100, 150, w * 0.84)
  bubbleRow(a, 'SNACKS', ['#ee2b2b', '#2a8cff', '#8fe01c', '#ff8a1f', '#a23cf0', '#ee2b2b'], w / 2, 218, 104, w * 0.88)
}

function thrumPlate(a, w, h) {
  a.fillStyle = '#f2dcaa'
  a.fillRect(0, 0, w, h)
  a.strokeStyle = '#d8a838'
  a.lineWidth = 6
  a.strokeRect(8, 8, w - 16, h - 16)
  // the emblem from the Thrum mark: a honey drop between two translucent loops, a thread of honey below
  a.strokeStyle = '#7fbcbc'
  a.lineWidth = 7
  for (const s of [-1, 1]) {
    a.beginPath()
    a.ellipse(128 + s * 58, 84, 50, 30, s * -0.25, 0, tau)
    a.stroke()
  }
  a.fillStyle = '#f0a020'
  a.beginPath()
  a.moveTo(128, 34)
  a.quadraticCurveTo(168, 96, 128, 124)
  a.quadraticCurveTo(88, 96, 128, 34)
  a.fill()
  a.fillStyle = '#d9760f'
  a.fillRect(112, 76, 32, 6)
  a.fillStyle = '#5a1230'
  a.font = '700 112px Georgia,"Times New Roman",serif'
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  if (a.letterSpacing !== undefined) a.letterSpacing = '12px'
  a.fillText('THRUM', w * 0.68, h * 0.52, w * 0.58)
}

// ---- Thrum (Products #80 logo, #81 vials / bottle / lid, Studio #94 creature) ------------------------------------
const HONEY = '#f0a020',
  HONEY2 = '#d9760f',
  CREAM = '#f3e3b8',
  GOLD = '#d8a838',
  MAROON = '#5a1230'

function vialH(F, x, y, z, c, s = 1, lit = true) {
  const {col, put} = F
  col(x, y, z, 0.02 * s, 0.09 * s, c, lit)
  put('spire', x, y + 0.09 * s + 0.025 * s, z, 0.02 * s, 0.05 * s, 0.02 * s, c, 0, 0, 0, lit)
  col(x, y + 0.135 * s, z, 0.007 * s, 0.012 * s, GOLD)
}

function thrumBottle(F, lz, y0) {
  const {put, col, ball, ring, sign} = F
  col(0, y0, lz, 0.11, 0.018, GOLD) // brass foot
  ball(0, y0 + 0.15, lz, 0.1, 0.13, 0.1, HONEY, false) // honey in the belly
  ball(0, y0 + 0.285, lz, 0.075, 0.06, 0.075, '#f6dd9c') // clear shoulder
  put('spire', 0, y0 + 0.4, lz, 0.07, 0.14, 0.07, '#f6dd9c') // the teardrop taper
  col(0, y0 + 0.42, lz, 0.032, 0.07, '#f6dd9c')
  col(0, y0 + 0.47, lz, 0.044, 0.035, GOLD) // neck and brass collar
  // bow-loop lid from #81: two gold loops and a finial
  for (const s of [-1, 1]) ring(0, y0 + 0.53, lz + s * 0.055, 0.04, 0.007, GOLD, 1.15, 0.8, tau, {roll: s * 0.3})
  put('spire', 0, y0 + 0.58, lz, 0.012, 0.05, 0.012, GOLD)
  // cream oval label with the honey drop
  ball(-0.098, y0 + 0.14, lz, 0.012, 0.075, 0.062, CREAM)
  ball(-0.108, y0 + 0.15, lz, 0.008, 0.026, 0.017, HONEY)
  for (const s of [-1, 1]) ring(-0.11, y0 + 0.15, lz + s * 0.026, 0.022, 0.003, '#7fbcbc', 1, 0.7)
  sign('Thrum', -0.108, y0 + 0.09, lz, 0.1, 0.03, CREAM, W, MAROON)
  for (let i = 0; i < 5; i++) ball(-0.075, y0 + 0.26 + i * 0.02, lz + (i % 2 ? 0.012 : -0.012), 0.005, 0.005, 0.005, GOLD, true) // golden bubbles in the neck
}

function thrumCreature(F, lz, y0) {
  const {put, ball, beam, ring, box} = F
  const PEACH = '#f5a878',
    BROWN = '#35211a'
  // dark fuzzy body, honey sac, peach head with three dark eyes and the crescent notch
  ball(0.04, y0 + 0.17, lz, 0.1, 0.09, 0.09, BROWN)
  ball(-0.02, y0 + 0.07, lz + 0.07, 0.07, 0.09, 0.07, '#ffb02a', true) // the sac, glowing amber
  ball(-0.06, y0 + 0.065, lz + 0.07, 0.012, 0.04, 0.035, '#ffe09a', true)
  ball(-0.07, y0 + 0.27, lz, 0.07, 0.07, 0.07, PEACH)
  for (const [dz, dy] of [[-0.028, 0.0], [0.028, 0.0], [0, 0.032]])
    ball(-0.135, y0 + 0.275 + dy, lz + dz, 0.008, 0.011, 0.011, '#14101f')
  for (const s of [-1, 1]) put('spire', -0.07, y0 + 0.345, lz + s * 0.04, 0.02, 0.055, 0.02, PEACH, 0, 0, -s * 0.5)
  // four see-through wings with holes (rings), the big pair up and back, the small pair low
  for (const s of [-1, 1]) {
    ring(0.0, y0 + 0.36, lz + s * 0.17, 0.1, 0.007, '#cfe9ef', 1.2, 0.62, tau, {glass: true, roll: s * 0.35})
    ring(0.0, y0 + 0.17, lz + s * 0.15, 0.075, 0.006, '#cfe9ef', 1.1, 0.55, tau, {glass: true, roll: -s * 0.4})
    ring(0.0, y0 + 0.36, lz + s * 0.17, 0.107, 0.004, GOLD, 1.2, 0.62, tau, {roll: s * 0.35})
  }
  // honey tendrils trailing down to two trumpet flowers
  for (const s of [-1, 1]) {
    beam([-0.09, y0 + 0.2, lz + s * 0.02], [-0.19, y0 + 0.08, lz + s * 0.12], 0.007, '#ffb02a', true)
    beam([-0.19, y0 + 0.08, lz + s * 0.12], [-0.26, y0 + 0.04, lz + s * 0.34], 0.007, '#ffb02a', true)
    put('flute', -0.26, y0 + 0.02, lz + s * 0.38, 0.09, 0.1, 0.09, '#f6cf9a', 0, 0, 0) // open trumpet flower
    ball(-0.26, y0 + 0.075, lz + s * 0.38, 0.045, 0.012, 0.045, '#ffd070', true)
    ball(-0.26, y0 + 0.01, lz + s * 0.38, 0.01, 0.02, 0.01, '#ffb02a', true) // a drip
  }
  for (const dz of [-0.06, 0.0, 0.06]) beam([-0.08, y0 + 0.2, lz + dz], [-0.12, y0 + 0.05, lz + dz * 1.8], 0.005, '#ffb02a', true)
}

function thrum(F, lz0, lz1, B) {
  const {box, put, col, ball, sign, plate} = F
  const lc = (lz0 + lz1) / 2,
    w = lz1 - lz0 - 0.06
  for (const y of [0.35, 0.7]) box(-0.02, B + y, lc, 0.4, 0.03, w, '#c3ccd6')
  box(0.235, B + 0.75, lc, 0.01, 0.9, w, '#fbe9bd', 0, 0, 0, true) // warm lit back
  // middle shelf: hero bottle in the centre, honey vials on both sides
  thrumBottle(F, lc, B + 0.716)
  // Shelf-edge name tags, readable at 0.6 m and from the lane (the bottle's own 10 cm label is a hero detail only)
  for (const [y, str, tw] of [[0.7, 'Thrum honey', 0.46], [0.35, 'Vials · jars', 0.4]]) {
    box(-0.226, B + y, lc, 0.012, 0.052, tw + 0.04, GOLD)
    sign(str, -0.2325, B + y, lc, tw, 0.04, CREAM, W, MAROON)
  }
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) vialH(F, -0.04, B + 0.716, lc + s * (0.24 + i * 0.06), [HONEY, '#ffb02a', HONEY2, '#ffc531'][i % 4], 1.0)
  // lower shelf: one cream riser carrying the three #81 vials, faces forward (they used to stand inside a solid case, buried), and the two gold-lid
  // jars grouped side by side next to it. The open-door wedge that hid the front is gone.
  const sh = B + 0.35 + 0.016,
    rz = lc - 0.33
  box(-0.05, sh + 0.03, rz, 0.2, 0.06, 0.4, CREAM)
  box(-0.05, sh + 0.065, rz, 0.2, 0.01, 0.42, '#e4cc98')
  ;[['#f4a0b4', -0.12], ['#ffc531', 0], ['#f06a1a', 0.12]].forEach(([c, dz]) => vialH(F, -0.08, sh + 0.07, rz + dz, c, 1.05))
  for (const dz of [0.1, 0.32]) {
    const z = lc + dz
    col(-0.05, sh, z, 0.075, 0.1, HONEY2)
    col(-0.05, sh + 0.1, z, 0.08, 0.025, GOLD)
    ball(-0.05, sh + 0.145, z, 0.015, 0.018, 0.015, GOLD)
    box(-0.125, sh + 0.055, z, 0.004, 0.07, 0.09, CREAM)
  }
  // creature on the hood, header plate above
  thrumCreature(F, lc, B + 1.45)
  plate('snk-thrum', 512, 150, thrumPlate, 0.118, B + 2.2, lc, Math.min(w, 1.3), 0.36)
}

// ---- Void Snacks (Products #83 logo, #84 packs, Studio #30 pouches) ---------------------------------------------
const FLAV = [
  // [name, foil, dark band, snack colour, snack]
  ['Cosmic Onion', '#7fd01c', '#2f6a08', '#a6e83a', 'ring'],
  ['Nebula Beet', '#7a2fd0', '#34146a', '#b47cff', 'wedge'],
  ['Solar Cheeze', '#ff8a1f', '#9a4206', '#ffae45', 'crescent'],
]

function snack(F, kind, x, y, z, s, c) {
  const {put, ring} = F
  if (kind === 'ring') ring(x, y, z, 0.05 * s, 0.017 * s, c, 1, 1, tau, {lit: true})
  else if (kind === 'wedge') put('tri', x, y, z, 0.1 * s, 0.09 * s, 0.022 * s, c, 0, PI / 2, 0, true)
  else ring(x, y, z, 0.045 * s, 0.02 * s, c, 1, 1, 4.2, {lit: true, roll: 0.9})
}
const PFACE = [voidOnion, voidBeet, voidCheeze],
  PFACE_W = 159,
  PFACE_H = 256 // runtime copies, 159 x 256 px each

function pouch(F, lz, y, fl, s, named) {
  const {box, put, plate, sign, col} = F
  const [name, foil, dark, sn, kind] = FLAV[fl],
    w = 0.34 * s,
    h = 0.5 * s,
    d = 0.06
  box(-0.04, y + h / 2, lz, d, h, w, foil) // foil body
  box(-0.04, y + h - 0.03 * s, lz, d + 0.004, 0.045 * s, w, dark) // zip seal
  box(-0.04, y + 0.012, lz, d + 0.004, 0.024, w, dark) // bottom weld
  for (const sz of [-1, 1]) box(-0.04, y + h / 2, lz + sz * (w / 2 - 0.006), d + 0.004, h, 0.012, dark) // gusset edges
  if (named) {
    // F1: the aligned pouch face (logo, snack and flavour name in one cut-out) with 15 mm of plain foil each side
    const fw = w - 0.03,
      fh = (fw * PFACE_H) / PFACE_W,
      o = new T.Mesh(new T.PlaneGeometry(fw, fh), new T.MeshBasicMaterial({map: artTex(PFACE[fl]), transparent: true, alphaTest: 0.05}))
    o.rotation.y = W
    F.mesh(o, -0.0735, y + h / 2, lz)
  } else {
    plate('snk-void', 512, 300, voidLogo, -0.0725, y + h * 0.64, lz, w * 0.82, (w * 0.82 * 300) / 512)
    snack(F, kind, -0.075, y + h * 0.2, lz, s * 0.8, sn)
  }
}

function voidSnacks(F, lz0, lz1, B) {
  const {box, put, col, ball, sign, plate, ring} = F
  const lc = (lz0 + lz1) / 2,
    w = lz1 - lz0 - 0.06
  for (const y of [0.45, 0.85, 1.2]) box(-0.02, B + y, lc, 0.4, 0.03, w, '#c3ccd6')
  box(0.235, B + 0.88, lc, 0.01, 0.8, w, '#2a1544') // dark purple back, like the logo field
  for (const y of [0.45, 0.85, 1.2]) box(-0.2, B + y + 0.012, lc, 0.012, 0.012, w, '#a23cf0', 0, 0, 0, true) // glowing shelf edges
  // Align each printed hero with its stock pair and tasting tub. Leave finger
  // space beside the dividers and headroom under the top shelf.
  FLAV.forEach(([name, foil, dark, sn, kind], f) => {
    const z = lc + (1 - f) * 0.5
    pouch(F, z, B + 1.216, f, 1, true)
    for (const side of [-1, 1]) pouch(F, z + side * 0.118, B + 0.866, f, 0.61, false)
    col(-0.04, B + 0.466, z, 0.12, 0.09, '#1a0d2e')
    col(-0.04, B + 0.556, z, 0.125, 0.014, foil, true)
    // Stagger the shapes in two rows to keep the silhouettes distinct.
    for (const [dx, dz] of [[-0.05, -0.065], [-0.05, 0.065], [0.045, 0]])
      snack(F, kind, -0.04 + dx, B + (kind === 'wedge' ? 0.57 : 0.622), z + dz, 0.85, sn)
    box(-0.18, B + 0.51, z, 0.035, 0.09, 0.38, dark)
    sign(name, -0.199, B + 0.51, z, 0.36, 0.075, dark, W, '#fff2cd')
  })
  sign('Chips · chews · nibbles', -0.325, B + 1.8, lc, w, 0.07, '#1f6f60', W, '#fff2cd')
  // header: the logo, with slime drips either side
  plate('snk-void', 512, 300, voidLogo, 0.118, B + 2.2, lc, 0.62, (0.62 * 300) / 512)
  for (const s of [-1, 1]) {
    col(-0.0, B + 2.0, lc + s * 0.5, 0.03, 0.25, '#8fe01c', true)
    ball(-0.0, B + 1.99, lc + s * 0.5, 0.045, 0.04, 0.045, '#8fe01c', true)
    ball(-0.0, B + 2.4, lc + s * 0.62, 0.05, 0.05, 0.05, s > 0 ? '#ff8a1f' : '#2a8cff', true)
  }
}

// ---- Zoomchews (Products #85 design, #86 mouth, #87 foil wrappers) ---------------------------------------------------
// The lower jaw is the display rail: a heavy lime smile-curve with ten foil candies hanging in a row from it. The upper lip,
// white teeth and a swirl eye frame it from behind, a pink tongue lolls on the counter.
const LIME = '#8ee02a',
  MAGENTA = '#a3235f',
  PINK = '#ff6fb0',
  FOIL = '#d6dde8',
  PURP = '#5b1f9e'
// atlas of the ten wrappers, left to right on the master; candy k hangs at the k-th lz from the east, so master index = 9 - k
const ZW_SIZE = [780, 148],
  ZW_M = 0.2 / 144 // atlas px -> metres: a 144 px wrapper is the 0.2 m candy
const ZW_CELLS = [
  [1, 1, 76, 146],
  [80, 2, 74, 144],
  [158, 3, 73, 141],
  [236, 4, 73, 140],
  [314, 4, 74, 139],
  [392, 4, 74, 139],
  [470, 4, 74, 140],
  [548, 2, 74, 143],
  [626, 3, 73, 141],
  [704, 2, 74, 144],
].reverse()

function foilCandy(F, lx, ytop, lz, k) {
  const {put, col, discX, ball, beam} = F
  col(lx, ytop - 0.2, lz, 0.036, 0.1, FOIL) // wrapper body
  // F2: the wrapped-sweet art (crinkled silver foil with the swirl label) as a cut-out in front of the body; hooks and body stay
  {
    const [ox, oy, cw, ch] = ZW_CELLS[k],
      [aw, ah] = ZW_SIZE,
      g = new T.PlaneGeometry(cw * ZW_M, ch * ZW_M),
      uv = g.attributes.uv
    const u0 = ox / aw,
      u1 = (ox + cw) / aw,
      v0 = 1 - (oy + ch) / ah,
      v1 = 1 - oy / ah
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0)
    const o = new T.Mesh(g, new T.MeshBasicMaterial({map: artTex(zoomWrappers), transparent: true, alphaTest: 0.05}))
    o.rotation.y = W
    F.mesh(o, lx - 0.04, ytop - 0.15, lz)
  }
  for (const [y0, dir] of [[ytop - 0.1, 1], [ytop - 0.2, -1]]) {
    // twisted spiral ends
    put('spire', lx, y0 + dir * 0.026, lz, 0.022, 0.05, 0.022, FOIL, dir < 0 ? PI : 0)
    for (let i = 0; i < 3; i++)
      put(
        'band',
        lx,
        y0 + dir * (0.012 + i * 0.014),
        lz,
        0.026 - i * 0.007,
        0.026 - i * 0.007,
        0.026 - i * 0.007,
        '#aab4c4',
        PI / 2,
        0,
        0.5 * i,
      )
  }
  beam([lx, ytop - 0.065, lz], [lx, ytop + 0.0, lz], 0.004, '#e8eaf0') // hanger loop up to the jaw
}

function zoomchews(F, lz0, lz1, B) {
  const {box, put, col, ball, sign, tube, discX, beam} = F
  const lc = (lz0 + lz1) / 2,
    L = lz1 - lz0
  // counter: plum cabinet, ivory top, the name on a purple plate
  box(0, B + 0.375, lc, 0.5, 0.75, L, PLUM)
  box(0, B + 0.77, lc, 0.54, 0.04, L + 0.04, IVORY)
  sign('Zoomchews', -0.255, B + 0.4, lc, L - 0.3, 0.34, PURP, W, '#ffffff')
  box(-0.26, B + 0.15, lc, 0.01, 0.04, L - 0.1, LIME)
  // back: dark panel, the magenta mouth interior, a pink tongue on the counter
  box(0.22, B + 1.15, lc, 0.06, 2.3, L, DARK)
  box(0.18, B + 1.4, lc, 0.03, 0.9, L - 0.2, MAGENTA)
  ball(0.02, B + 0.83, lc, 0.17, 0.05, 0.8, PINK)
  ball(-0.17, B + 0.815, lc, 0.09, 0.03, 0.5, PINK) // tongue, lolling over the counter
  const U = lz => (lz - lc) / ((L - 0.2) / 2) // -1..1 across the mouth
  // swirl eye (the #86 eyeball): white globe, concentric magenta / blue rings, a dark pupil
  ball(0.0, B + 1.68, lc, 0.12, 0.12, 0.12, '#ffffff')
  ;[[0.112, '#e8248c'], [0.088, '#3a6cf0'], [0.064, '#ffffff'], [0.044, '#e8248c']].forEach(([r, c], i) => discX(-0.12 - 0.004 * i, B + 1.68, lc, r, 0.01, c))
  ball(-0.14, B + 1.68, lc + 0.012, 0.014, 0.016, 0.016, '#14101f')
  // upper lip and the lower jaw, one smile each, joined at the cheeks
  const jawY = lz => B + 1.39 + 0.23 * U(lz) ** 2,
    jawX = lz => -0.34 + 0.3 * U(lz) ** 2
  const ends = [lz0 + 0.12, lz1 - 0.12]
  const J = [],
    Up = []
  for (let i = 0; i <= 8; i++) {
    const lz = ends[0] + ((ends[1] - ends[0]) * i) / 8
    J.push([jawX(lz), jawY(lz), lz])
  }
  for (let i = 0; i <= 8; i++) {
    const lz = ends[0] + ((ends[1] - ends[0]) * i) / 8,
      u = U(lz)
    Up.push([-0.08 + 0.04 * u * u, B + 2.2 - 0.58 * u * u, lz])
  }
  tube(J, 0.065, LIME)
  tube(Up, 0.085, LIME)
  for (const [i, s] of [[0, 0], [8, 1]]) {
    const a = J[i],
      b = Up[i]
    tube([a, [(a[0] + b[0]) / 2 - 0.02, (a[1] + b[1]) / 2, a[2]], b], 0.07, LIME)
  } // cheeks
  // upper teeth
  for (let lz = lz0 + 0.3; lz <= lz1 - 0.28; lz += 0.13) {
    const u = U(lz),
      yt = B + 2.2 - 0.58 * u * u - 0.09
    box(-0.09, yt - 0.06, lz, 0.04, 0.12, 0.1, '#ffffff')
  }
  // ten silver foil candies hang from the jaw rail
  for (let i = 0; i < 10; i++) {
    const lz = lz0 + 0.2 + (i * (L - 0.4)) / 9
    foilCandy(F, jawX(lz) + 0.0, jawY(lz) - 0.06, lz, i)
  }
  // a few loose twisted wrappers on the counter and a dispenser tray of spiral sours
  for (const [dz, r] of [[0.7, 0.3], [0.5, -0.2], [-0.55, 0.5]])
    put('post', -0.12, B + 0.835, lc + dz, 0.032, 0.14, 0.032, FOIL, 0, 0, PI / 2 + r)
  sign('Spiral sours · silver wrapped', -0.255, B + 0.62, lc, L - 0.5, 0.08, PURP, W, '#9be21c')
}

// ---- Curlcrop (Products #107; #108 Forest Gut is retired) -------------------------------------------------------------
// Neon's jar, kept: green and gold, the gold spiral on the lid and down the green freshness seal, the seal sliding into the
// U-shaped cutout of the paper wrap. The label is now Local Astra's N6 NB3 lettering panel (logos/curlcrop-label.png, no bottom slogan);
// the cutout, foil seal and lid spiral stay separate geometry. Redrawn: the crisps, now coral, magenta, amber, cream and teal so they read against the green wrap.
// Built as a hero: a 0.5 m clear jar on a round plum plinth at the east end of the snack gondola.
const CG = '#2f4a2a',
  CGOLD = '#e0b040',
  CRISP = ['#ff6a3d', '#e8408a', '#ffb42a', '#f6ecd0', '#2bc4b4']

function spiralMark(a, cx, cy, R, lw) {
  a.strokeStyle = CGOLD
  a.lineWidth = lw
  a.lineCap = 'round'
  a.beginPath()
  for (let t = 0; t <= 3.2 * PI * 2; t += 0.1) {
    const r = (R * t) / (3.2 * PI * 2),
      x = cx + r * cos(t),
      y = cy + r * sin(t)
    t ? a.lineTo(x, y) : a.moveTo(x, y)
  }
  a.stroke()
}
let curlTex

function curlTexture() {
  if (!curlTex) {
    curlTex = new T.TextureLoader().load(curlLabelArt, requestRedraw)
    curlTex.colorSpace = T.SRGBColorSpace
    curlTex.anisotropy = 4
  }
  return curlTex
}

function sealSpiral(a, w, h) {
  a.fillStyle = CG
  a.fillRect(0, 0, w, h)
  spiralMark(a, w / 2, h / 2, w * 0.32, 6)
}

function curlcrop(F, B) {
  const {box, col, discX, mesh, plate, sign} = F,
    phi = F.phi
  const r = 0.24,
    H = 0.5,
    y0 = B + 0.77
  // round plinth
  col(0, B, 0, 0.3, 0.72, PLUM)
  col(0, B + 0.72, 0, 0.31, 0.04, IVORY)
  col(0, B + 0.5, 0, 0.31, 0.04, TEAL)
  sign('Curlcrop', -0.3, B + 0.3, 0, 0.36, 0.12, CG, W, CGOLD)
  // the jar: clear glass (a faint pale cylinder), a gold base ring
  const glass = new T.Mesh(
    new T.CylinderGeometry(r, r, H, 14, 1, true),
    new T.MeshStandardMaterial({
      color: '#cfeee6',
      transparent: true,
      opacity: 0.3,
      side: T.DoubleSide,
      flatShading: true,
      depthWrite: false,
    }),
  )
  mesh(glass, 0, y0 + H / 2, 0)
  col(0, y0 - 0.006, 0, r, 0.012, '#d9efe9')
  // crisps: low-poly spiral arcs in contrasting colours, packed toward the bottom
  {
    const g = new T.TorusGeometry(0.05, 0.021, 5, 8, 4.7),
      m = new T.MeshStandardMaterial({flatShading: true, roughness: 0.9})
    const n = 150,
      im = new T.InstancedMesh(g, m, n),
      d = new T.Object3D(),
      c = new T.Color()
    let seed = 7
    const rnd = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    for (let i = 0; i < n; i++) {
      const a = rnd() * tau,
        rr = Math.sqrt(rnd()) * (r - 0.07),
        h = 0.04 + Math.pow(rnd(), 0.7) * (H * 0.84 - 0.05)
      const [X, Z] = F.P(rr * cos(a), rr * sin(a))
      d.position.copy(V(X, y0 + h, Z))
      d.rotation.set(rnd() * PI, rnd() * PI, rnd() * PI)
      d.scale.setScalar(0.8 + rnd() * 0.4)
      d.updateMatrix()
      im.setMatrixAt(i, d.matrix)
      im.setColorAt(i, c.set(CRISP[i % 5]))
    }
    ctx.groups.details1.add(im)
  }
  // paper wrap: a full strip at the bottom, two arms up either side of a U cutout in front
  const wrapM = new T.MeshStandardMaterial({color: CG, flatShading: true, side: T.DoubleSide, roughness: 0.95})
  const gap = 0.62,
    front = -PI / 2
  mesh(new T.Mesh(new T.CylinderGeometry(r + 0.006, r + 0.006, 0.14, 16, 1, true), wrapM), 0, y0 + 0.19, 0)
  mesh(new T.Mesh(new T.CylinderGeometry(r + 0.006, r + 0.006, 0.1, 16, 1, true, front + gap / 2, tau - gap), wrapM), 0, y0 + 0.31, 0)
  col(0, y0 + 0.26, 0, r + 0.007, 0.004, CGOLD) // gold edge at the cutout floor
  {
    // N6 lettering panel (Products #107, NB3 4K, centre-cropped to the label's 17:15): flat plane over the wrap strip below the cutout
    const lab = new T.Mesh(new T.PlaneGeometry(0.17, 0.15), new T.MeshBasicMaterial({map: curlTexture()}))
    lab.rotation.y = W
    mesh(lab, -(r + 0.016), y0 + 0.19, 0)
  }
  // gold lid and the green seal: over the lid, down the front, ending inside the cutout
  col(0, y0 + H, 0, r + 0.012, 0.07, '#d8a838')
  col(0, y0 + H + 0.07, 0, r + 0.004, 0.012, '#f0c860')
  box(0, y0 + H + 0.0825, 0, 0.12 + r * 2, 0.006, 0.07, CG) // strip across the lid top
  box(-(r + 0.017), y0 + H + 0.035, 0, 0.01, 0.07, 0.07, CG) // down the lid skirt
  box(-(r + 0.002), y0 + (0.27 + H) / 2, 0, 0.008, H - 0.27, 0.07, CG) // down the glass into the cutout
  plate('snk-curl-seal', 128, 128, sealSpiral, -(r + 0.025), y0 + H + 0.035, 0, 0.06, 0.06)
  plate('snk-curl-seal', 128, 128, sealSpiral, -(r + 0.0095), y0 + H - 0.08, 0, 0.06, 0.06)
  {
    const o = new T.Mesh(new T.PlaneGeometry(0.1, 0.1), canvasMat('snk-curl-seal', 128, 128, sealSpiral))
    o.rotation.x = -PI / 2
    mesh(o, 0, y0 + H + 0.087, 0)
  }
}

// ---- Rare Candy / Spark Twist (Studio Masters #52, kept; Products #48-49 retired) -------------------------------------
// Astra's display: a clear jar of translucent red-centred twists under a fluted gold lid with candy-wrapper handles at the
// sides, a cream-to-coral marbled label band with a flame cross and a candy emblem, a small red triangle where the lid
// lines up with the flame, and a scalloped red tray with gold trim holding three wrapped sample twists (amber, orange,
// peach, each with a ruby centre). Built as the west bookend of the snack gondola, mirroring the Curlcrop jar at the east
// end, on the same plum plinth. Brand name is Spark Twist only; "Rare Candy" stays unused.
const SPK = {
  gold: '#e8b030',
  gold2: '#f6d070',
  red: '#d9482f',
  ruby: '#d3222a',
  cream: '#fbe3c4',
  peach: '#ffb89a',
  amber: '#ffb52e',
  orange: '#ff7a2b',
}

function sparkLabel(a, w, h) {
  const g = a.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#cfe39a')
  g.addColorStop(0.35, '#fbe3c4')
  g.addColorStop(0.7, '#ffb89a')
  g.addColorStop(1, '#ff7a5a')
  a.fillStyle = g
  a.fillRect(0, 0, w, h)
  a.strokeStyle = 'rgba(255,255,255,.5)'
  a.lineWidth = 5
  for (let k = 0; k < 4; k++) {
    a.beginPath()
    for (let x = 0; x <= w; x += 8) {
      const y = h * (0.2 + k * 0.2) + Math.sin(x / 28 + k) * 7
      x ? a.lineTo(x, y) : a.moveTo(x, y)
    }
    a.stroke()
  }
  const cx = w / 2,
    cy = h / 2
  a.strokeStyle = SPK.gold
  a.lineWidth = 3
  a.beginPath()
  a.arc(cx, cy, h * 0.42, 0, tau)
  a.stroke()
  // flame cross: flames up and down, candy wings left and right, a ruby disc with an eye mark
  a.fillStyle = SPK.red
  for (const sgn of [-1, 1]) {
    a.beginPath()
    a.moveTo(cx - h * 0.1, cy)
    a.quadraticCurveTo(cx - h * 0.14, cy + sgn * h * 0.25, cx, cy + sgn * h * 0.42)
    a.quadraticCurveTo(cx + h * 0.14, cy + sgn * h * 0.25, cx + h * 0.1, cy)
    a.fill()
  }
  a.fillStyle = '#e8553a'
  for (const sgn of [-1, 1]) {
    a.beginPath()
    a.moveTo(cx, cy)
    a.lineTo(cx + sgn * h * 0.4, cy - h * 0.2)
    a.lineTo(cx + sgn * h * 0.4, cy + h * 0.2)
    a.closePath()
    a.fill()
  }
  a.fillStyle = SPK.ruby
  a.beginPath()
  a.arc(cx, cy, h * 0.15, 0, tau)
  a.fill()
  a.strokeStyle = SPK.cream
  a.lineWidth = 3
  a.beginPath()
  a.moveTo(cx, cy - h * 0.09)
  a.lineTo(cx + h * 0.08, cy + h * 0.06)
  a.lineTo(cx - h * 0.08, cy + h * 0.06)
  a.closePath()
  a.stroke()
}

function wrappedTwist(F, x, y, z, c) {
  const {put, ball} = F
  for (const s of [-1, 1]) {
    put('stone', x, y, z + s * 0.058, 0.024, 0.02, 0.04, c, s * 0.5, 0, 0)
    put('spire', x, y, z + s * 0.036, 0.014, 0.02, 0.014, c, (-s * PI) / 2, 0, 0)
  }
  ball(x, y, z, 0.03, 0.03, 0.03, SPK.ruby, true)
}

function sparkTwist(F, B) {
  const {box, col, put, sign, mesh, plate} = F
  const r = 0.17,
    y0 = B + 0.8,
    H = 0.3
  col(0, B, 0, 0.3, 0.7, PLUM)
  col(0, B + 0.7, 0, 0.32, 0.035, IVORY)
  col(0, B + 0.46, 0, 0.305, 0.04, TEAL)
  sign('Spark Twist', -0.31, B + 0.27, 0, 0.4, 0.11, SPK.red, W, '#fff2dc')
  col(0, B + 0.735, 0, 0.3, 0.03, SPK.red)
  col(0, B + 0.765, 0, 0.305, 0.012, SPK.gold) // scalloped tray, gold trim
  const glass = new T.Mesh(
    new T.CylinderGeometry(r, r * 1.02, H, 12, 1, true),
    new T.MeshStandardMaterial({
      color: '#ffd9cc',
      transparent: true,
      opacity: 0.28,
      side: T.DoubleSide,
      flatShading: true,
      depthWrite: false,
    }),
  )
  mesh(glass, 0, y0 + H / 2, 0)
  col(0, y0 - 0.006, 0, r, 0.012, '#ffe3d6')
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      rr = (i % 3) * 0.04 + 0.02,
      h = 0.03 + (((i * 37) % 10) / 10) * 0.2 // translucent twists with red centres
    put('stone', cos(a) * rr, y0 + h, sin(a) * rr, 0.045, 0.03, 0.03, [SPK.amber, SPK.orange, SPK.peach, SPK.red][i % 4], a, a * 2, 0)
  }
  col(0, y0 + 0.08, 0, r + 0.007, 0.012, SPK.gold)
  col(0, y0 + 0.22, 0, r + 0.007, 0.012, SPK.gold)
  col(0, y0 + 0.09, 0, r + 0.004, 0.13, SPK.cream) // paper label band
  plate('snk-spark-label', 360, 160, sparkLabel, -(r + 0.01), y0 + 0.155, 0, 0.2, 0.115)
  col(0, y0 + H, 0, r + 0.016, 0.065, SPK.gold)
  col(0, y0 + H + 0.065, 0, r + 0.006, 0.012, SPK.gold2) // fluted lid
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    box((r + 0.016) * cos(a), y0 + H + 0.03, (r + 0.016) * sin(a), 0.012, 0.06, 0.012, SPK.gold2, 0, -a, 0)
  } // flutes
  for (const s of [-1, 1]) {
    put('stone', 0, y0 + H + 0.035, s * (r + 0.075), 0.04, 0.028, 0.055, SPK.gold)
    put('spire', 0, y0 + H + 0.035, s * (r + 0.03), 0.02, 0.05, 0.02, SPK.gold2, (-s * PI) / 2, 0, 0)
  } // wrapper handles
  box(-(r + 0.026), y0 + H - 0.015, 0, 0.008, 0.04, 0.04, SPK.red, PI / 4, 0, 0, true) // triangle that lines up with the flame (lit accent)
  for (const [z, c] of [[-0.16, SPK.amber], [0, SPK.orange], [0.16, SPK.peach]])
    wrappedTwist(F, -0.2, B + 0.79, z, c)
}

// ---------------------------------------------------------------------------------------------------------------
export function buildPantrySnacks() {
  const {group, beam, sign, put, box} = ctx
  group('details1')
  const NX = -22.65,
    NZ = 18.75,
    L = 5.1,
    D = 0.5,
    B = Y1
  const F = frame(NX, NZ, PI / 2)
  const bx = F.box
  // lz boundaries (lz = NX - world x): Thrum -2.55..-1.05 (x -20.1..-21.6), Void -1.05..0.55, Zoomchews 0.55..2.55 (x -25.2)
  const T0 = -2.55,
    T1 = -1.05,
    V1 = 0.55,
    Z1 = 2.55
  // shared shell: plum base, dark back, plum end panels and dividers, teal hood over the two shelf sections
  bx(0, B + 0.15, 0, D, 0.3, L, PLUM)
  bx(D / 2 - 0.03, B + 1.0, (T0 + V1) / 2, 0.06, 2.0, V1 - T0, DARK)
  for (const z of [T0 + 0.025, T1, V1]) bx(0, B + 0.95, z, D, 1.9, 0.05, PLUM)
  bx(0, B + 0.9, Z1 - 0.025, D, 1.8, 0.05, PLUM)
  bx(0, B + 1.42, (T0 + T1) / 2, D + 0.06, 0.05, T1 - T0 + 0.04, TEAL) // Thrum hood, the creature stands on it
  bx(0, B + 1.8, (T1 + V1) / 2, D + 0.06, 0.05, V1 - T1 + 0.04, TEAL) // taller hood over the big pouches
  bx(0.14, B + 2.2, (T0 + V1) / 2, 0.04, 0.5, V1 - T0, DARK) // header board
  for (const z of [T0 + 0.03, T1, V1 - 0.03]) bx(0.14, B + 1.85, z, 0.05, 1.1, 0.05, DARK)
  thrum(F, T0, T1, B)
  voidSnacks(F, T1, V1, B)
  zoomchews(F, V1, Z1, B)
  sparkTwist(frame(-26.05, 18.7, PI / 2), B) // Spark Twist jar, west end (Studio #52)
  curlcrop(frame(-19.75, 18.7, PI / 2), B) // Curlcrop jar on its plinth, east end
  // shared identity: pennant rail on short arms over the front edge, teal / ivory / orange pennants, one sign
  {
    const x0 = -25.25,
      x1 = -19.5,
      zr = 18.46,
      y = B + 2.75
    beam([x0, y, zr], [x1, y, zr], 0.035, INK)
    for (const x of [x0, -23.2, -21.6, x1]) {
      beam([x, B, 18.93], [x, y, 18.93], 0.03, INK)
      beam([x, y, 18.93], [x, y, zr], 0.03, INK)
    }
    for (let i = 0; i < 12; i++) {
      const x = x0 + 0.25 + i * 0.46
      put('tri', x, y - 0.3, zr - 0.02, 0.3, 0.3, 0.02, [TEAL, IVORY, ORANGE][i % 3], PI, 0, 0)
    }
    sign('Pantry Row · Snacks', -20.95, y + 0.33, zr - 0.03, 1.9, 0.34, '#7a3a6a', 0, '#ffe7b0')
  }
}
