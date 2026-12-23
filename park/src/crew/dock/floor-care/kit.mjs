// Frames, canvas plates, maker marks and taped floor shared by the access panels and floor-care gear.
// Local frames: x forward, z to the left of forward, y up; a is the plan angle (0 = east).
import * as T from 'three'
import {V, ctx, cos, sin} from '../../../core/scene-context.mjs'

export function createFloorCareKit({group, put, beam, tube, pad}) {
  let cur
  const use = k => {
      cur = group(k)
      return cur
    },
    current = () => cur

  // ---- canvas planes (aspect true) -------------------------------------------------------------------------------
  const mats = new Map()
  function canvasMat(key, cw, ch, draw) {
    if (!mats.has(key)) {
      const cv = document.createElement('canvas')
      cv.width = cw
      cv.height = ch
      draw(cv.getContext('2d'), cw, ch)
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
      mats.set(key, new T.MeshBasicMaterial({map: t, side: T.DoubleSide, transparent: true}))
    }
    return mats.get(key)
  }
  const textPlate = (str, bg, fg, w, h, {font = 0.6, upper = true} = {}) =>
    canvasMat(
      ['t', str, bg, fg, Math.round((w / h) * 10), font, upper].join('|'),
      512,
      Math.max(48, Math.round((512 * h) / w)),
      (a, cw, ch) => {
        a.fillStyle = bg
        a.fillRect(0, 0, cw, ch)
        a.fillStyle = fg
        a.font = `bold ${Math.round(ch * font)}px sans-serif`
        a.textAlign = 'center'
        a.textBaseline = 'middle'
        a.fillText(upper ? str.toUpperCase() : str, cw / 2, ch / 2 + ch * 0.04, cw * 0.92)
      },
    )
  // RH HVAC enamel badge: shield plate, half sun over an orange R snug against a blue H, HVAC on a dark crossbar, snowflake below
  const rhBadge = () =>
    canvasMat('rh', 160, 176, (a, cw, ch) => {
      a.clearRect(0, 0, cw, ch)
      const shield = (ins, col) => {
        a.fillStyle = col
        a.beginPath()
        a.moveTo(ins, ins + 14)
        a.quadraticCurveTo(cw / 2, -6 + ins, cw - ins, ins + 14)
        a.lineTo(cw - ins, ch * 0.62)
        a.quadraticCurveTo(cw - ins, ch * 0.82, cw / 2, ch - ins)
        a.quadraticCurveTo(ins, ch * 0.82, ins, ch * 0.62)
        a.closePath()
        a.fill()
      }
      shield(2, '#cfd3d8')
      shield(9, '#1c2f4a')
      a.fillStyle = '#f2b632'
      a.beginPath()
      a.arc(cw / 2, 42, 19, PI, 0)
      a.fill()
      for (let i = 0; i < 5; i++) {
        const t = PI + (i * PI) / 4
        a.strokeStyle = '#f2b632'
        a.lineWidth = 3
        a.beginPath()
        a.moveTo(cw / 2 + Math.cos(t) * 23, 42 + Math.sin(t) * 23)
        a.lineTo(cw / 2 + Math.cos(t) * 31, 42 + Math.sin(t) * 31)
        a.stroke()
      }
      a.font = '900 66px sans-serif'
      a.textAlign = 'center'
      a.textBaseline = 'alphabetic'
      a.fillStyle = '#f47a2a'
      a.fillText('R', cw / 2 - 24, 104)
      a.fillStyle = '#2f86d6'
      a.fillText('H', cw / 2 + 25, 104)
      a.fillStyle = '#0f1826'
      a.fillRect(26, 108, cw - 52, 22)
      a.fillStyle = '#e8eef5'
      a.font = 'bold 18px sans-serif'
      a.fillText('HVAC', cw / 2, 125)
      a.strokeStyle = '#4aa8e8'
      a.lineWidth = 3
      for (let i = 0; i < 3; i++) {
        const t = (i * PI) / 3
        a.beginPath()
        a.moveTo(cw / 2 - Math.cos(t) * 13, 150 - Math.sin(t) * 13)
        a.lineTo(cw / 2 + Math.cos(t) * 13, 150 + Math.sin(t) * 13)
        a.stroke()
      }
    })
  // SV lettering, refined (Studio #89): a heavy italic block S in brushed silver with a dark inset edge, a bold signal-yellow V whose
  // rising right stroke folds sideways into a thin angular yellow stripe. Drawn from shapes so it does not depend on a font.
  const svMark = () =>
    canvasMat('svmark', 512, 256, (a, cw, ch) => {
      a.clearRect(0, 0, cw, ch)
      a.fillStyle = '#262930'
      a.fillRect(0, 0, cw, ch)
      a.save()
      a.translate(78, 50)
      a.transform(1, 0, -0.26, 1, 0, 0)
      a.scale(1, 1)
      const S = [
        [14, 0, 80, 28],
        [14, 0, 40, 70],
        [14, 56, 80, 28],
        [56, 56, 40, 84],
        [8, 112, 86, 28],
      ] // top bar, upper left, middle bar, lower right, bottom bar
      a.fillStyle = '#14161a'
      for (const [x, y, w, h] of S) a.fillRect(x - 5, y - 5, w + 10, h + 10)
      const g = a.createLinearGradient(0, 0, 0, 140)
      g.addColorStop(0, '#e8ebf0')
      g.addColorStop(0.5, '#b9bfc9')
      g.addColorStop(1, '#d9dde4')
      a.fillStyle = g
      for (const [x, y, w, h] of S) a.fillRect(x, y, w, h)
      a.fillStyle = '#14161a'
      a.fillRect(40, 28, 3, 28)
      a.fillRect(56, 84, 3, 28)
      a.restore()
      a.save()
      a.translate(222, 50)
      a.transform(1, 0, -0.26, 1, 0, 0)
      a.scale(1, 1)
      a.fillStyle = '#14161a'
      a.beginPath()
      ;[[-6, -6], [40, -6], [58, 78], [78, -6], [122, -6], [74, 148], [40, 148]].forEach(([x, y], i) => (i ? a.lineTo(x, y) : a.moveTo(x, y)))
      a.closePath()
      a.fill()
      a.fillStyle = '#f2c52b'
      a.beginPath()
      ;[[0, 0], [34, 0], [56, 92], [80, 0], [116, 0], [72, 142], [42, 142]].forEach(([x, y], i) => (i ? a.lineTo(x, y) : a.moveTo(x, y)))
      a.closePath()
      a.fill()
      a.fillRect(116, 0, 120, 10)
      a.fillRect(226, 0, 10, 52) // the right stroke folds sideways into the perimeter stripe
      a.restore()
    })
  // maker's plate: SV at left, SweepVolt on the right (Sweep silver, Volt yellow), model strip beneath. The name SweepVolt is the
  // in-world equipment name; the Gritvow catalogue title is kept out of the 3D plates (see applied/staff2.md).
  const svPlate = () =>
    canvasMat('svplate', 512, 200, (a, cw, ch) => {
      a.fillStyle = '#22252b'
      a.fillRect(0, 0, cw, ch)
      a.strokeStyle = '#8e949e'
      a.lineWidth = 6
      a.strokeRect(5, 5, cw - 10, ch - 10)
      for (const [x, y] of [[22, 22], [cw - 22, 22], [22, ch - 22], [cw - 22, ch - 22]]) {
        a.fillStyle = '#c9ced6'
        a.beginPath()
        a.arc(x, y, 7, 0, PI * 2)
        a.fill()
      }
      a.save()
      a.transform(1, 0, -0.22, 1, 0, 0)
      a.font = 'italic 900 92px sans-serif'
      a.textBaseline = 'middle'
      a.textAlign = 'left'
      a.fillStyle = '#d3d8e0'
      a.fillText('S', 70, 78)
      a.fillStyle = '#f2c52b'
      a.fillText('V', 128, 78)
      a.font = 'italic 900 50px sans-serif'
      a.fillStyle = '#d3d8e0'
      a.fillText('Sweep', 226, 70)
      const w = a.measureText('Sweep').width
      a.fillStyle = '#f2c52b'
      a.fillText('Volt', 226 + w + 2, 70)
      a.restore()
      a.fillStyle = '#f2c52b'
      a.fillRect(238, 124, 200, 44)
      a.fillStyle = '#14161a'
      a.font = 'bold 36px sans-serif'
      a.textAlign = 'center'
      a.fillText('SV-42', 338, 148)
      a.fillStyle = '#8e949e'
      a.fillRect(212, 28, 4, 150)
    })
  // ---- frames ----------------------------------------------------------------------------------------------------
  // Wall frame: sits at plan (x,z) looking along `face` (the direction its front points). u runs to the viewer's right, v out of
  // the wall, h is absolute height. Same convention as underway.mjs F().
  const ROT = {S: 0, N: PI, E: PI / 2, W: -PI / 2}
  function wf(x, z, face) {
    const f = ROT[face],
      c = Math.cos(f),
      s = Math.sin(f)
    const loc = (u, v) => [x + c * u + s * v, z + s * u - c * v]
    const disc = new T.Quaternion().setFromAxisAngle(QY, f).multiply(new T.Quaternion().setFromAxisAngle(QX, PI / 2))
    const o = {
      f,
      loc,
      b: (u, h, v, w, hh, d, col, lit = false) => {
        const [X, Z] = loc(u, v)
        put('box', X, h, Z, w, hh, d, col, 0, f, 0, lit)
      },
      k: (kind, u, h, v, w, hh, d, col, lit = false, rz = 0) => {
        const [X, Z] = loc(u, v)
        put(kind, X, h, Z, w, hh, d, col, 0, f, rz, lit)
      },
      d: (u, h, v, r, dp, col, lit = false) => {
        const [X, Z] = loc(u, v)
        put('post', X, h, Z, r, dp, r, col, disc, 0, 0, lit)
      },
      cy: (u, h, v, r, hh, col) => {
        const [X, Z] = loc(u, v)
        put('post', X, h, Z, r, hh, r, col)
      },
      plane: (mat, u, h, v, w, hh) => {
        const [X, Z] = loc(u, v)
        const m = new T.Mesh(new T.PlaneGeometry(w, hh), mat)
        m.position.copy(V(X, h, Z))
        m.rotation.y = f
        cur.add(m)
        return m
      },
    }
    return o
  }
  // Ground frame (as art-crew.mjs): x forward, z left, plan angle a, floor at y0.
  function frame(cx, cz, a = 0, y0 = 0) {
    const c = cos(a),
      s = sin(a),
      qa = new T.Quaternion().setFromAxisAngle(QY, a)
    const P_ = (lx, lz) => [cx + lx * c - lz * s, cz + lx * s + lz * c]
    return {
      P: P_,
      b: (lx, y, lz, w, h, d, col, lit = false) => {
        const [x, z] = P_(lx, lz)
        put('box', x, y0 + y, z, w, h, d, col, 0, a, 0, lit)
      },
      k: (kind, lx, y, lz, w, h, d, col, lit = false, rz = 0, rx = 0, yaw = 0) => {
        const [x, z] = P_(lx, lz)
        put(kind, x, y0 + y, z, w, h, d, col, rx, a + yaw, rz, lit)
      },
      cy: (lx, y, lz, r, h, col, lit = false) => {
        const [x, z] = P_(lx, lz)
        put('post', x, y0 + y, z, r, h, r, col, 0, a, 0, lit)
      },
      wz: (lx, y, lz, r, len, col) => {
        const [x, z] = P_(lx, lz)
        put('post', x, y0 + y, z, r, len, r, col, qa.clone().multiply(new T.Quaternion().setFromAxisAngle(QX, PI / 2)))
      }, // axle along local z
      wx: (lx, y, lz, r, len, col) => {
        const [x, z] = P_(lx, lz)
        put('post', x, y0 + y, z, r, len, r, col, qa.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), PI / 2)))
      }, // axle along local x
      m: (p, q, r, col, lit = false) => {
        const [x1, z1] = P_(p[0], p[2]),
          [x2, z2] = P_(q[0], q[2])
        beam([x1, y0 + p[1], z1], [x2, y0 + q[1], z2], r, col, lit)
      },
      tube: (pts, r, col, smooth = true) =>
        tube(
          pts.map(p => {
            const [x, z] = P_(p[0], p[2])
            return [x, y0 + p[1], z]
          }),
          r,
          col,
          false,
          smooth,
        ),
      // canvas plane on a vertical face of the body: side +1 = left of travel (local +z), -1 = right, 0 = front (+x), 2 = back
      plane: (mat, lx, y, lz, w, h, side) => {
        const [x, z] = P_(lx, lz)
        const m = new T.Mesh(new T.PlaneGeometry(w, h), mat)
        m.position.copy(V(x, y0 + y, z))
        m.rotation.y = side === 1 ? PI + a : side === -1 ? a : side === 0 ? a + PI / 2 : a - PI / 2
        cur.add(m)
        return m
      },
    }
  }
  const tape = (x, z, w, d, top, col = N.yellow, th = 0.08) => {
    pad([x, z, w, th], top - 0.012, 0.012, col)
    pad([x, z + d - th, w, th], top - 0.012, 0.012, col)
    pad([x, z, th, d], top - 0.012, 0.012, col)
    pad([x + w - th, z, th, d], top - 0.012, 0.012, col)
  }
  const floorPlane = (mat, x, top, z, w, h, yaw = 0) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat)
    m.rotation.order = 'YXZ'
    m.rotation.x = -PI / 2
    m.rotation.y = yaw
    m.position.copy(V(x, top + 0.004, z))
    cur.add(m)
  }
  return {use, current, canvasMat, textPlate, rhBadge, svMark, svPlate, wf, frame, tape, floorPlane}
}

export const PI = Math.PI,
  QY = new T.Vector3(0, 1, 0),
  QX = new T.Vector3(1, 0, 0)
export const Y0B = ctx.D.levels.B,
  Y1 = 6.08
export const N = {
  yellow: '#f2c52b',
  yellowD: '#b98d12',
  steel: '#4a4f5c',
  steelD: '#2c2f3a',
  steelL: '#9aa1b0',
  chrome: '#c9d0da',
  ink: '#221d3a',
  char: '#2b2e36',
  charL: '#3a3e49',
  tyre: '#1c1d23',
  silver: '#c4c9d4',
  amber: '#ffb845',
  red: '#e03a30',
  cream: '#fff1c4',
  wood: '#b58a58',
  woodD: '#8a6a42',
}
// the access panel's own palette: powder-coated warm grey-green, galvanised duct, brass lever
export const P = {
  body: '#8c9880',
  rim: '#a3ae93',
  dark: '#2c312b',
  slat: '#7a8770',
  door: '#919d85',
  brass: '#d0a443',
  zinc: '#bcc5cd',
  zincD: '#8e98a2',
  hinge: '#a2a9ae',
  bolt: '#5b6257',
  brk: '#6e7a63',
}
