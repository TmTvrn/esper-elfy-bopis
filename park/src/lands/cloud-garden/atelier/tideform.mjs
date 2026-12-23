// The Tideform table with its three lit rune rings and iron-arm sign, just north of the atelier doorway. Product sheet #193.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../../core/scene-context.mjs'
import {requestRedraw} from '../../../core/redraw.mjs'
import tideformDial from '../../../../assets/logos/tideform-dial.jpg?inline'
import {GOLD, PLUM2, CREAM} from './palette.mjs'

const PI = Math.PI

export function buildTideformTable(FY) {
  const {put} = ctx
  const TX = 37.3,
    TZ = 36.3,
    TY = FY,
    TB = '#6a3f24',
    TB2 = '#8a5a34',
    IRON = '#23262c',
    BRASS = '#c9a24a',
    CY2 = '#38e6ff'
  const cv = document.createElement('canvas')
  cv.width = cv.height = 256
  const c2 = cv.getContext('2d')
  c2.fillStyle = '#14171c'
  c2.fillRect(0, 0, 256, 256)
  c2.strokeStyle = '#38e6ff'
  c2.fillStyle = '#38e6ff'
  c2.shadowColor = '#38e6ff'
  c2.shadowBlur = 10
  c2.lineWidth = 5
  c2.lineCap = 'round'
  c2.beginPath()
  c2.moveTo(128, 28)
  c2.bezierCurveTo(100, 80, 76, 104, 76, 136)
  c2.bezierCurveTo(76, 168, 100, 190, 128, 190)
  c2.bezierCurveTo(156, 190, 180, 168, 180, 136)
  c2.bezierCurveTo(180, 104, 156, 80, 128, 28)
  c2.stroke()
  c2.beginPath()
  for (let t = 0; t <= 4.6 * PI; t += 0.06) {
    const r = 4 + t * 5.2,
      x = 128 + Math.cos(t) * r * 0.92,
      y = 140 + Math.sin(t) * r * 0.92
    t ? c2.lineTo(x, y) : c2.moveTo(x, y)
  }
  c2.stroke()
  c2.shadowBlur = 6
  c2.font = 'bold 34px Georgia,serif'
  c2.textAlign = 'center'
  c2.fillText('TIDEFORM', 128, 236)
  const tx = new T.CanvasTexture(cv)
  tx.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshBasicMaterial({map: tx, side: T.DoubleSide})
  // table body: wood top, sculpted tapered iron corner legs with brass ferrules, an open lower shelf
  put('box', TX, TY + 0.77, TZ, 1.2, 0.06, 0.8, TB2)
  put('box', TX, TY + 0.73, TZ, 1.14, 0.04, 0.74, IRON)
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const lx = TX + sx * 0.56,
        lz = TZ + sz * 0.36
      put('flute', lx, TY + 0.39, lz, 0.028, 0.66, 0.028, IRON, 0, 0, PI) // tapered leg, wider at apron and slim toward floor
      put('post', lx, TY + 0.03, lz, 0.02, 0.06, 0.02, BRASS) // brass foot ferrule
      put('post', lx, TY + 0.715, lz, 0.03, 0.025, 0.03, IRON) // top apron collar
    }
  put('box', TX, TY + 0.22, TZ, 1.12, 0.04, 0.7, TB)
  put('box', TX, TY + 0.5, TZ, 1.12, 0.03, 0.7, TB)
  put('box', TX, TY + 0.36, TZ - 0.35, 1.1, 0.5, 0.02, '#2a1a10')
  // sloped slate base with brass corners, rising to the north (tilt t)
  const t = 0.42,
    ct = cos(t),
    st = sin(t),
    BY = TY + 0.86,
    e2 = [0, st, ct],
    nrm = [0, ct, -st]
  const qn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), V(...nrm).normalize())
  put('box', TX, BY + 0.04, TZ, 0.98, 0.03, 0.66, '#1b1f26', new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), t), 0, 0)
  const P = (a, b, h) => [TX + a, BY + 0.06 + b * st + h * ct, TZ + b * ct - h * st] // a along x, b up the slope, h along the surface normal
  for (const [a, b] of [[-0.5, -0.34], [0.5, -0.34], [-0.5, 0.34], [0.5, 0.34]])
    put('box', ...P(a, b, 0.02), 0.07, 0.04, 0.07, BRASS, 0, 0, 0)
  // N40 (preview): flat top-down dial engraving printed on the slate, natural 1:1 aspect (0.64 m square on the 0.66 m slate depth), sRGB
  {
    const dtx = new T.TextureLoader().load(tideformDial, requestRedraw)
    dtx.colorSpace = T.SRGBColorSpace
    dtx.anisotropy = 4
    const dm = new T.Mesh(new T.PlaneGeometry(0.64, 0.64), new T.MeshBasicMaterial({map: dtx}))
    dm.position.copy(V(TX, BY + 0.04 + 0.0175 * ct, TZ - 0.0175 * st))
    dm.quaternion.setFromAxisAngle(new T.Vector3(1, 0, 0), t - PI / 2)
    ctx.groups.jewelry2.add(dm)
  }
  // N33 (preview): physical ring merchandise on a brass-beveled plum pad with tapered velvet ring cone riser, east edge, clear of the slate
  put('box', TX + 0.545, TY + 0.804, TZ + 0.12, 0.112, 0.012, 0.112, BRASS)
  put('box', TX + 0.545, TY + 0.814, TZ + 0.12, 0.096, 0.016, 0.096, PLUM2)
  put('flute', TX + 0.545, TY + 0.838, TZ + 0.12, 0.018, 0.038, 0.018, CREAM) // contrasting tapered cream-velvet cone riser
  put('band', TX + 0.545, TY + 0.855, TZ + 0.12, 0.03, 0.03, 0.012, GOLD, 0, PI / 2, 0)
  put('seed', TX + 0.545, TY + 0.888, TZ + 0.12, 0.016, 0.016, 0.016, CY2, 0, 0, 0, true)
  // three floating lit rune rings, stepping up and shrinking, with rune ticks and a lit drop in the middle
  for (const [R, h, n] of [[0.38, 0.14, 18], [0.28, 0.3, 14], [0.18, 0.46, 9]]) {
    const [cx, cy, cz] = P(0, 0, h)
    put('band', cx, cy, cz, R, R, R, CY2, qn, 0, 0, true)
    put('band', cx, cy, cz, R * 0.9, R * 0.9, R * 0.9, BRASS, qn, 0, 0, false)
    for (let k = 0; k < n; k++) {
      const a = (k * 2 * PI) / n + h * 3
      const [x, y, z] = P(R * 0.95 * cos(a), R * 0.95 * sin(a), h)
      put('seed', x, y, z, 0.014, 0.014, 0.014, k % 2 ? '#ffffff' : CY2, 0, 0, 0, true)
    }
  }
  {
    const [x, y, z] = P(0, 0, 0.06)
    put('stone', x, y, z, 0.05, 0.09, 0.05, CY2, 0, 0, 0, true)
  }
  // sculpted tapered iron sign stanchion on the west side with an arm over the table, and the hanging sign
  put('flute', TX - 0.66, TY + 0.1, TZ, 0.052, 0.2, 0.052, IRON) // flared iron base foot
  put('post', TX - 0.66, TY + 0.205, TZ, 0.036, 0.02, 0.036, BRASS) // brass base collar
  put('flute', TX - 0.66, TY + 1.49, TZ, 0.032, 2.56, 0.032, IRON) // tapered wrought-iron shaft
  put('post', TX - 0.66, TY + 2.76, TZ, 0.03, 0.04, 0.03, BRASS) // upper brass collar
  put('seed', TX - 0.66, TY + 2.81, TZ, 0.024, 0.03, 0.024, BRASS) // top brass finial
  put('box', TX - 0.2, TY + 2.75, TZ, 1.0, 0.042, 0.042, IRON)
  put('box', TX - 0.5, TY + 2.6, TZ, 0.034, 0.28, 0.034, IRON, 0, 0, PI / 4)
  for (const u of [-0.42, 0.42]) put('flute', TX + u, TY + 2.66, TZ, 0.009, 0.18, 0.009, IRON)
  const sg = new T.Mesh(new T.PlaneGeometry(0.88, 0.88), mat)
  sg.position.copy(V(TX, TY + 2.15, TZ))
  ctx.groups.jewelry2.add(sg)
  put('box', TX, TY + 2.15, TZ + 0.021, 0.94, 0.94, 0.03, '#14171c')
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) put('seed', TX + sx * 0.43, TY + 2.15 + sy * 0.43, TZ - 0.04, 0.014, 0.014, 0.01, BRASS)
}
