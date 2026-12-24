// Finished package fronts, labels and marquees from the print shop (studio/print-shop), all on one sheet.
// A room says which print goes where and gets one mesh, so a dozen boxes cost one draw. The sheet and data/studio-prints.json
// are written together by `node print.mjs build` there: change the design, not the picture.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {requestRedraw} from '../core/redraw.mjs'
import SHEET from '../../data/studio-prints.json'
import sheetUrl from '../../assets/studio-prints.webp?inline'

let paper, light
function material(lit) {
  if (!paper) {
    const map = new T.TextureLoader().load(sheetUrl, requestRedraw)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    paper = new T.MeshStandardMaterial({map, roughness: 0.72, side: T.DoubleSide})
    light = new T.MeshBasicMaterial({map, side: T.DoubleSide})
  }
  return lit ? light : paper
}

/** Flat on a wall: at is the plan place of the middle, [nx, nz] where it faces, lean tips its top toward the reader.
 *  The answer turns (right, up, out) in metres into a plan point. */
export function facing([x, y, z], [nx, nz], lean = 0) {
  const k = Math.hypot(nx, nz),
    c = Math.cos(lean),
    s = Math.sin(lean)
  nx /= k
  nz /= k
  return (a, b, o = 0) => {
    const out = b * s + o * c
    return [x - a * nz + out * nx, y + b * c - o * s, z + a * nx + out * nz]
  }
}

/** list: {key, w, h, on, deep, round}. on is facing(...) or any (right, up, out) => plan point. deep makes it a box that
 *  runs that far back, its sides in the colour of the print's own edge; round cuts a disc. */
export function printGeometry(list) {
  const P = [],
    U = []
  for (const {key, w, h, on, deep, round} of list) {
    const [sx, sy, sw, sh] = SHEET.prints[key],
      uv = (a, b) => [(sx + (a + 0.5) * sw) / SHEET.size[0], 1 - (sy + (0.5 - b) * sh) / SHEET.size[1]]
    const corner = (a, b, o, ua = a, ub = b) => {
      const [x, y, z] = on(a * w, b * h, o)
      P.push(x, y, -z)
      U.push(...uv(ua, ub))
    }
    const quad = q => [0, 1, 2, 0, 2, 3].forEach(i => corner(...q[i]))
    if (round)
      for (let i = 0; i < 32; i++)
        for (const [r, t] of [
          [0, 0],
          [0.5, i],
          [0.5, i + 1],
        ])
          corner(r * Math.cos((t * Math.PI) / 16), r * Math.sin((t * Math.PI) / 16), 0)
    else
      quad([
        [-0.5, -0.5, 0],
        [0.5, -0.5, 0],
        [0.5, 0.5, 0],
        [-0.5, 0.5, 0],
      ])
    if (!deep) continue
    const e = 0.49
    for (const s of [-1, 1]) {
      const near = [s / 2, -0.5, 0, s * e, -e],
        far = [s / 2, -0.5, -deep, s * e, -e],
        farTop = [s / 2, 0.5, -deep, s * e, e],
        nearTop = [s / 2, 0.5, 0, s * e, e]
      quad(s > 0 ? [near, far, farTop, nearTop] : [far, near, nearTop, farTop])
    }
    quad([
      [-0.5, 0.5, 0, -e, e],
      [0.5, 0.5, 0, e, e],
      [0.5, 0.5, -deep, e, e],
      [-0.5, 0.5, -deep, -e, e],
    ])
    quad([
      [0.5, -0.5, -deep, -e, -e],
      [-0.5, -0.5, -deep, e, -e],
      [-0.5, 0.5, -deep, e, e],
      [0.5, 0.5, -deep, -e, e],
    ])
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2))
  g.computeVertexNormals()
  return g
}

/** Hang prints in a group of the park. plan: the places are of the present plan, so relocation leaves them alone.
 *  lit: shines by itself, for marquees. */
export function hangPrints(group, name, list, {plan = false, lit = false} = {}) {
  const m = new T.Mesh(printGeometry(list), material(lit))
  m.name = name + ' · prints'
  m.userData.noClip = true
  if (plan) m.userData.plan = true
  ;(typeof group === 'string' ? (ctx.groups[group] ?? ctx.group(group)) : group).add(m)
  return m
}
