// The light that a finished room gives its own surfaces, on top of the park's light field (render/light.mjs):
//   lamps    up to 10 bulbs, with a real highlight on whatever is smooth
//   dome     one large lit window or ceiling: soft, casts a soft shadow, and throws moving water light if asked
//   shade    how open every spot is and whether it sees the dome, kept in one small 3D picture of the room
//   mirror   what the room looks like from its middle, for reflections
// All of it is read only by the materials of materials.mjs, so the rest of the park does not get slower.
import * as T from 'three'

export const LAMPS = 14
const blank = new T.Data3DTexture(new Uint8Array([255, 255]), 1, 1, 1)
Object.assign(blank, {format: T.RGFormat, unpackAlignment: 1, needsUpdate: true})
export const room = {
  uTime: {value: 0},
  uLampAt: {value: Array.from({length: LAMPS}, () => new T.Vector4(0, -99, 0, 0.05))},
  uLampC: {value: Array.from({length: LAMPS}, () => new T.Color(0, 0, 0))},
  uDome: {value: new T.Vector4(0, 99, 0, 1)}, // place in the world and radius
  uDomeC: {value: new T.Color(0, 0, 0)},
  uCaustic: {value: 0},
  uHome: {value: new T.Vector3()}, // where the room begins. Patterns are counted from here: far from 0 their numbers get too big and break up
  uSkyFill: {value: new T.Color(0, 0, 0)}, // soft light from above and from below, where a spot is open
  uFront: {value: new T.Color(0, 0, 0)}, // broad soft light from where the guest comes in
  uFrontAt: {value: new T.Vector3(0, 0.4, 1)},
  uLowFill: {value: new T.Color(0, 0, 0)},
  uShade: {value: blank},
  uShadeLo: {value: new T.Vector3(-1e4, -1e4, -1e4)},
  uShadeSize: {value: new T.Vector3(2e4, 2e4, 2e4)},
  uShadeStep: {value: 0.1},
}

/** lamps: [{at: [x, y, z], color, power, size}], dome: {at, radius, color, power, caustic}, fill: {above, below, power}, front: {color, power, from}. Places are in the frame of `group`. */
export function lightRoom(group, {lamps = [], dome, fill, front}) {
  group.updateWorldMatrix(true, false)
  const at = new T.Vector3()
  room.uHome.value.setFromMatrixPosition(group.matrixWorld)
  room.uLampC.value.forEach((c, i) => {
    const l = lamps[i]
    if (!l) return c.setRGB(0, 0, 0)
    at.set(...l.at).applyMatrix4(group.matrixWorld)
    room.uLampAt.value[i].set(at.x, at.y, at.z, l.size ?? 0.05)
    c.set(l.color ?? '#ffc070').multiplyScalar(l.power ?? 1)
  })
  if (front) {
    room.uFront.value.set(front.color).multiplyScalar(front.power)
    room.uFrontAt.value.set(...front.from).normalize()
  }
  if (fill) {
    room.uSkyFill.value.set(fill.above).multiplyScalar(fill.power)
    room.uLowFill.value.set(fill.below).multiplyScalar(fill.power)
  }
  if (!dome) return
  at.set(...dome.at).applyMatrix4(group.matrixWorld)
  room.uDome.value.set(at.x, at.y, at.z, dome.radius ?? 1)
  room.uDomeC.value.set(dome.color ?? '#bff6ee').multiplyScalar(dome.power ?? 1)
  room.uCaustic.value = dome.caustic ?? 0
}

const RAYS = Array.from({length: 22}, (_, i) => {
  const y = 1 - (2 * i + 1) / 22,
    r = Math.sqrt(1 - y * y),
    a = i * 2.39996
  return [r * Math.cos(a), y, r * Math.sin(a)]
})
/** Fills a grid of small cubes with everything that stands in the room, then lets every cube near a surface look around. `box`: [x0,y0,z0,x1,y1,z1] in the world. */
export function shadeRoom(meshes, box, step = 0.1) {
  const n = [0, 1, 2].map(i => Math.ceil((box[i + 3] - box[i]) / step)),
    [nx, ny, nz] = n,
    full = new Uint8Array(nx * ny * nz),
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    M = new T.Matrix4()
  const mark = (x, y, z) => {
    const i = Math.floor((x - box[0]) / step),
      j = Math.floor((y - box[1]) / step),
      k = Math.floor((z - box[2]) / step)
    if (i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz) full[i + nx * (j + ny * k)] = 1
  }
  for (const m of meshes) {
    const P = m.geometry.attributes.position,
      I = m.geometry.index?.array,
      count = I ? I.length : P.count
    for (let q = 0; q < (m.isInstancedMesh ? m.count : 1); q++) {
      if (m.isInstancedMesh) m.getMatrixAt(q, M), M.premultiply(m.matrixWorld)
      else M.copy(m.matrixWorld)
      for (let t = 0; t < count; t += 3) {
        a.fromBufferAttribute(P, I ? I[t] : t).applyMatrix4(M)
        b.fromBufferAttribute(P, I ? I[t + 1] : t + 1).applyMatrix4(M).sub(a)
        c.fromBufferAttribute(P, I ? I[t + 2] : t + 2).applyMatrix4(M).sub(a)
        const s = Math.min(400, Math.ceil(Math.max(b.length(), c.length()) / (step * 0.7)))
        for (let u = 0; u <= s; u++)
          for (let v = 0; v <= s - u; v++) mark(a.x + (b.x * u + c.x * v) / (s || 1), a.y + (b.y * u + c.y * v) / (s || 1), a.z + (b.z * u + c.z * v) / (s || 1))
      }
    }
  }
  const out = new Uint8Array(nx * ny * nz * 2).fill(255),
    solid = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < nx && y < ny && z < nz && full[(x | 0) + nx * ((y | 0) + ny * (z | 0))],
    dome = room.uDome.value,
    d = [(dome.x - box[0]) / step, (dome.y - box[1]) / step, (dome.z - box[2]) / step],
    R = dome.w / step
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const at = i + nx * (j + ny * k)
        let near = full[at]
        for (let q = -2; q <= 2 && !near; q++) near = solid(i + q, j, k) || solid(i, j + q, k) || solid(i, j, k + q)
        if (!near) continue
        let hit = 0
        for (const [x, y, z] of RAYS)
          for (let r = 1.5; r < 8; r += 1.3)
            if (solid(i + 0.5 + x * r, j + 0.5 + y * r, k + 0.5 + z * r)) {
              hit += 1 - r / 8.5
              break
            }
        // four spots on the dome: seen or not
        let seen = 0
        for (const [u, v] of [[0.5, 0.2], [-0.5, -0.2], [0.2, -0.5], [-0.2, 0.5]]) {
          const x = d[0] + u * R - i,
            y = d[1] - 2.5 - j,
            z = d[2] + v * R - k,
            l = Math.hypot(x, y, z)
          let free = y > 0
          for (let r = 2; r < l && free; r += 1) free = !solid(i + 0.5 + (x * r) / l, j + 0.5 + (y * r) / l, k + 0.5 + (z * r) / l)
          if (free) seen++
        }
        // a flat floor or wall takes about 7.5 of the rays, and still counts as open
        out[2 * at] = 255 * Math.min(1, Math.max(0, 1 - (hit - 7.5) / 8.5))
        out[2 * at + 1] = (255 * seen) / 4
      }
  const t = new T.Data3DTexture(out, nx, ny, nz)
  Object.assign(t, {format: T.RGFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, unpackAlignment: 1, needsUpdate: true})
  if (room.uShade.value !== blank) room.uShade.value.dispose()
  room.uShade.value = t
  room.uShadeLo.value.set(box[0], box[1], box[2])
  room.uShadeSize.value.set(nx * step, ny * step, nz * step)
  room.uShadeStep.value = step
}

/** Looks around once from `at` (world) and returns the picture for reflections. Hand it to materials.mjs `reflect()`. */
export function mirrorRoom(renderer, scene, at, size = 128) {
  const target = new T.WebGLCubeRenderTarget(size, {type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter}),
    eye = new T.CubeCamera(0.15, 40, target),
    pmrem = new T.PMREMGenerator(renderer)
  eye.position.copy(at)
  eye.updateMatrixWorld()
  eye.update(renderer, scene)
  const map = pmrem.fromCubemap(target.texture).texture
  target.dispose()
  pmrem.dispose()
  return map
}
