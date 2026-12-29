// The light that a finished room gives its own surfaces, on top of the park's light field (render/light.mjs):
//   lamps    up to 16 bulbs, with a real highlight on whatever is smooth
//   dome     one large lit window or ceiling: soft, casts a soft shadow, and throws moving water light if asked
//   shade    how open every spot is and whether it sees the dome, kept in one small 3D picture of the room
//   mirror   what the room looks like from its middle, for reflections
// All of it is read only by the materials of materials.mjs, so the rest of the park does not get slower.
import * as T from 'three'

export const LAMPS = 16
const blank = new T.Data3DTexture(new Uint8Array([255, 255]), 1, 1, 1)
Object.assign(blank, {format: T.RGFormat, unpackAlignment: 1, needsUpdate: true})
const uTime = {value: 0} // one clock for all rooms
/** What one room gives its materials. `made` keeps its materials, `mirror` its picture for reflections. */
const empty = () => {
  const r = {
    uTime,
    uLampAt: {value: Array.from({length: LAMPS}, () => new T.Vector4(0, -99, 0, 0.05))},
    uLampC: {value: Array.from({length: LAMPS}, () => new T.Color(0, 0, 0))},
    uDome: {value: new T.Vector4(0, 99, 0, 1)}, // place in the world and radius
    uDomeC: {value: new T.Color(0, 0, 0)},
    uCaustic: {value: 0},
    uHome: {value: new T.Vector3()}, // where the room begins. Patterns are counted from here: far from 0 their numbers get too big and break up
    uSkyFill: {value: new T.Color(0, 0, 0)}, // soft light from above and from below, where a spot is open
    uFront: {value: new T.Color(0, 0, 0)}, // broad soft light from where the guest comes in
    uFrontAt: {value: new T.Vector3(0, 0.4, 1)},
    uPane: {value: 1}, // how clearly the bright way in stands in polished things as two panes (front.pane)
    uGlint: {value: new T.Color(0, 0, 0)}, // long bright windows that only metal sees, for rooms full of gold
    uLowFill: {value: new T.Color(0, 0, 0)},
    uTop: {value: 300}, // the brightest a highlight may get. Below 300 it keeps its color; above 200 a color channel drops out and gold turns blue (light.top)
    uPark: {value: 1}, // how much of the park's own soft lamp light reaches the finished surfaces
    uShade: {value: blank},
    uShadeLo: {value: new T.Vector3(-1e4, -1e4, -1e4)},
    uShadeSize: {value: new T.Vector3(2e4, 2e4, 2e4)},
    uShadeStep: {value: 0.1},
  }
  Object.defineProperties(r, {made: {value: new Map()}, mirror: {value: null, writable: true}}) // not numbers for the shader
  return r
}
/** The room that is being built or lit. Every finished room has its own. */
export let room = empty()
/** Starts a new room, or goes back to one. */
export function openRoom(r = empty()) {
  room = r
  return r
}

/** lamps: [{at: [x, y, z], color, power, size}], dome: {at, radius, color, power, caustic}, fill: {above, below, power}, front: {color, power, from}, glint: {color, power}, park: below 1 the room is darker between its own lamps. top: the brightest a highlight may get, for polished gold about 20. Places are in the frame of `group`. */
export function lightRoom(group, {lamps = [], dome, fill, front, glint, park = 1, top = 300}) {
  room.uTop.value = top
  room.uPark.value = park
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
    room.uPane.value = front.pane ?? 1
  }
  if (glint) room.uGlint.value.set(glint.color).multiplyScalar(glint.power)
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
const AIR = 9 // empty cubes around the grid: no ray of 8 cubes leaves it, so none has to ask
/** The part of shadeRoom that takes long. It stands by itself, with nothing from outside, so that a second thread can run it. ways: which cubes a ray meets, counted from where it starts, `takes.length` for each ray. spots: places on the dome. */
function lookAround({full, size: [nx, ny, nz], air, ways, takes, spots}) {
  const X = nx + 2 * air,
    Y = X * (ny + 2 * air),
    out = new Uint8Array(nx * ny * nz * 2).fill(255),
    beside = [-2, -1, 0, 1, 2].flatMap(q => [q, q * X, q * Y]),
    deep = takes.length
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const at = i + air + X * (j + air) + Y * (k + air)
        let near = 0
        for (let q = 0; q < beside.length && !near; q++) near = full[at + beside[q]]
        if (!near) continue
        let hit = 0
        for (let w = 0; w < ways.length; w += deep)
          for (let r = 0; r < deep; r++)
            if (full[at + ways[w + r]]) {
              hit += takes[r]
              break
            }
        let seen = 0
        for (const [sx, sy, sz] of spots) {
          const x = sx - i,
            y = sy - j,
            z = sz - k
          if (y <= 0) continue
          const l = Math.sqrt(x * x + y * y + z * z)
          let free = 1
          for (let r = 2; r < l; r++) {
            const a = i + 0.5 + (x * r) / l,
              b = j + 0.5 + (y * r) / l,
              c = k + 0.5 + (z * r) / l
            if (b >= ny || a < 0 || c < 0 || a >= nx || c >= nz) break // out of the room, and it never comes back
            if (full[(a | 0) + air + X * ((b | 0) + air) + Y * ((c | 0) + air)]) {
              free = 0
              break
            }
          }
          seen += free
        }
        // a flat floor or wall takes about 7.5 of the rays, and still counts as open
        const to = 2 * (i + nx * (j + ny * k))
        out[to] = 255 * Math.min(1, Math.max(0, 1 - (hit - 7.5) / 8.5))
        out[to + 1] = (255 * seen) / spots.length
      }
  return out
}
/** Runs lookAround in a second thread, so that the page keeps moving, or here where there is none. */
function lookAside(job) {
  return new Promise((done, no) => {
    const file = URL.createObjectURL(new Blob([`onmessage=e=>postMessage((${lookAround})(e.data))`], {type: 'text/javascript'})),
      other = new Worker(file)
    other.onmessage = e => {
      done(e.data)
      other.terminate()
      URL.revokeObjectURL(file)
    }
    other.onerror = no
    other.postMessage(job)
  }).catch(() => lookAround(job))
}
/** Fills a grid of small cubes with everything that stands in the room, then lets every cube near a surface look around. `box`: [x0,y0,z0,x1,y1,z1] in the world. */
export async function shadeRoom(meshes, box, step = 0.1) {
  const here = room,
    [x0, y0, z0] = box,
    size = [0, 1, 2].map(i => Math.ceil((box[i + 3] - box[i]) / step)),
    [nx, ny, nz] = size,
    X = nx + 2 * AIR,
    Y = X * (ny + 2 * AIR),
    full = new Uint8Array(Y * (nz + 2 * AIR)),
    M = new T.Matrix4()
  const mark = (x, y, z) => {
    const i = Math.floor((x - x0) / step),
      j = Math.floor((y - y0) / step),
      k = Math.floor((z - z0) / step)
    if (i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz) full[i + AIR + X * (j + AIR) + Y * (k + AIR)] = 1
  }
  for (const m of meshes) {
    const P = m.geometry.attributes.position,
      p = P.isInterleavedBufferAttribute || P.normalized ? Float32Array.from({length: 3 * P.count}, (_, i) => P.getComponent((i / 3) | 0, i % 3)) : P.array,
      I = m.geometry.index?.array,
      count = I ? I.length : P.count
    for (let q = 0; q < (m.isInstancedMesh ? m.count : 1); q++) {
      if (m.isInstancedMesh) m.getMatrixAt(q, M), M.premultiply(m.matrixWorld)
      else M.copy(m.matrixWorld)
      const e = M.elements
      for (let t = 0; t < count; t += 3) {
        const a = 3 * (I ? I[t] : t),
          b = 3 * (I ? I[t + 1] : t + 1),
          c = 3 * (I ? I[t + 2] : t + 2),
          x = e[0] * p[a] + e[4] * p[a + 1] + e[8] * p[a + 2] + e[12],
          y = e[1] * p[a] + e[5] * p[a + 1] + e[9] * p[a + 2] + e[13],
          z = e[2] * p[a] + e[6] * p[a + 1] + e[10] * p[a + 2] + e[14],
          bx = e[0] * p[b] + e[4] * p[b + 1] + e[8] * p[b + 2] + e[12] - x,
          by = e[1] * p[b] + e[5] * p[b + 1] + e[9] * p[b + 2] + e[13] - y,
          bz = e[2] * p[b] + e[6] * p[b + 1] + e[10] * p[b + 2] + e[14] - z,
          cx = e[0] * p[c] + e[4] * p[c + 1] + e[8] * p[c + 2] + e[12] - x,
          cy = e[1] * p[c] + e[5] * p[c + 1] + e[9] * p[c + 2] + e[13] - y,
          cz = e[2] * p[c] + e[6] * p[c + 1] + e[10] * p[c + 2] + e[14] - z,
          s = Math.min(400, Math.ceil(Math.sqrt(Math.max(bx * bx + by * by + bz * bz, cx * cx + cy * cy + cz * cz)) / (step * 0.7))) || 1
        for (let u = 0; u <= s; u++) for (let v = 0; v <= s - u; v++) mark(x + (bx * u + cx * v) / s, y + (by * u + cy * v) / s, z + (bz * u + cz * v) / s)
      }
    }
  }
  const dome = room.uDome.value,
    R = dome.w / step,
    reach = [1.5, 2.8, 4.1, 5.4, 6.7] // in cubes
  const out = await lookAside({
    full,
    size,
    air: AIR,
    ways: Int32Array.from(RAYS.flatMap(([x, y, z]) => reach.map(r => Math.floor(0.5 + x * r) + X * Math.floor(0.5 + y * r) + Y * Math.floor(0.5 + z * r)))),
    takes: reach.map(r => 1 - r / 8.5), // the nearer something stands, the more light it takes
    spots: [[0.5, 0.2], [-0.5, -0.2], [0.2, -0.5], [-0.2, 0.5]].map(([u, v]) => [(dome.x - x0) / step + u * R, (dome.y - y0) / step - 2.5, (dome.z - z0) / step + v * R]),
  })
  const t = new T.Data3DTexture(out, nx, ny, nz)
  Object.assign(t, {format: T.RGFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, unpackAlignment: 1, needsUpdate: true})
  if (here.uShade.value !== blank) here.uShade.value.dispose()
  here.uShade.value = t
  here.uShadeLo.value.set(x0, y0, z0)
  here.uShadeSize.value.set(nx * step, ny * step, nz * step)
  here.uShadeStep.value = step
}

const cube = size => new T.WebGLCubeRenderTarget(size, {type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter})
function forReflection(renderer, target) {
  const pmrem = new T.PMREMGenerator(renderer),
    map = pmrem.fromCubemap(target.texture).texture
  target.dispose()
  pmrem.dispose()
  return map
}
/** Looks around once from `at` (world) and returns the picture for reflections. Hand it to materials.mjs `reflect()`. */
export function mirrorRoom(renderer, scene, at, size = 128) {
  const target = cube(size),
    eye = new T.CubeCamera(0.15, 40, target)
  eye.position.copy(at)
  eye.updateMatrixWorld()
  eye.update(renderer, scene)
  return forReflection(renderer, target)
}
/** A dark picture to reflect until the real one is there. With it every material is prepared once and not twice. */
export function darkMirror(renderer, size = 128) {
  const target = cube(size)
  renderer.initRenderTarget(target)
  return forReflection(renderer, target)
}

/** A soft halo around every glowing bulb in the room: finds the lumps of `lamp` material by itself. One mesh, one draw. tint: how much green the light has at least, and how much more with a yellow bulb. */
export function halos(group, isLamp, {size = 3, power = 0.24, tint: [low, by] = [0.3, 0.45]} = {}) {
  const found = [],
    v = new T.Vector3(),
    home = group.matrixWorld.clone().invert(),
    M = new T.Matrix4()
  group.traverse(m => {
    if (!m.isMesh || m.isInstancedMesh || !isLamp(m.material) || m.material.userData.uniforms?.uK.value.w === 1) return // the fourth number k of a lamp at 1: no halo, for thin lines of light
    const P = m.geometry.attributes.position
    M.multiplyMatrices(home, m.matrixWorld)
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M)
      const near = found.find(f => f.box.distanceToPoint(v) < 0.07 && f.box.min.distanceTo(v) < 0.6)
      if (near) near.box.expandByPoint(v)
      else found.push({box: new T.Box3(v.clone(), v.clone()), color: m.material.userData.uniforms.uA.value})
    }
  })
  const at = [],
    tint = [],
    uv = [],
    index = []
  for (const {box, color} of found) {
    const r = box.getSize(v).length() / 2
    if (r < 0.03) continue
    const wide = Math.min(0.62, r * size),
      c = box.getCenter(v),
      n = at.length / 3
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      at.push(c.x, c.y, c.z)
      uv.push(x * wide, y * wide)
      tint.push(power, power * (low + by * color.g), power * 0.35 * color.b) // yellower than the bulb: light added to orange turns pink
    }
    index.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  g.setIndex(index)
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexColors: true,
    // the picture of the halo stands a little in front of its bulb, so that the bulb does not cut it
    vertexShader: 'varying vec2 vU;varying vec3 vC;void main(){vC=color;vU=sign(uv);vec4 p=modelViewMatrix*vec4(position,1.);p.xy+=uv;p.xyz*=1.-abs(uv.x)*.45/max(.5,-p.z);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec2 vU;varying vec3 vC;void main(){float d=length(vU),k=max(0.,1.-d);gl_FragColor=vec4(vC*(k*k*k),1.);}',
  }))
  m.name = 'halos'
  m.userData.moving = true
  m.frustumCulled = false
  m.renderOrder = 5
  return m
}

/** A beam of light with dust in it, from a lamp at `from` down to `to` (in the room). wide: its radius at both ends. deep: below 1 it is flatter from front to back, for a curtain close behind. near: a beam that people walk through fades for eyes closer than this many meters. It fades toward its sides. */
export function beam({from, to, wide = [0.1, 1], deep = 1, color = '#ffd79a', power = 0.3, near = 0}) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to),
    long = a.distanceTo(b),
    shape = new T.CylinderGeometry(wide[0], wide[1], long, 40, 1, true),
    round = shape.attributes.normal.clone(),
    m = new T.Mesh(
      shape,
      new T.ShaderMaterial({
        name: 'beam',
        side: T.BackSide, // only its far wall: the light stands behind whoever is in it and does not veil them
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: {uTime, uNear: {value: near}, uC: {value: new T.Color(color).multiplyScalar(power)}},
        vertexShader: `varying vec3 vP,vN;varying float vDown;
          void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vDown=1.-uv.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
        fragmentShader: `uniform vec3 uC;uniform float uTime,uNear;varying vec3 vP,vN;varying float vDown;
          float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
          float n(vec3 p){vec3 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
          void main(){vec3 e=normalize(cameraPosition-vP);float face=max(0.,-dot(normalize(vN),e));
            float haze=.55+.6*n(vP*vec3(1.3,.35,1.3)+vec3(uTime*.05,uTime*.03,0.)),speck=smoothstep(.93,.99,n(vP*34.+vec3(0.,uTime*.4,uTime*.15)));
            gl_FragColor=vec4(uC*pow(face,3.2)*(haze+speck*1.6)*smoothstep(0.,.06,vDown)*mix(1.,.45,vDown)*smoothstep(1.,.8,vDown)*(uNear>0.?smoothstep(uNear*.25,uNear,distance(cameraPosition,vP)):1.),1.);}`,
      }),
    )
  shape.scale(1, 1, deep).setAttribute('normal', round) // flat or not, it fades like a round one
  m.name = 'beam'
  m.position.copy(a).add(b).multiplyScalar(0.5)
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), a.clone().sub(b).normalize())
  m.userData.moving = true
  return m
}
