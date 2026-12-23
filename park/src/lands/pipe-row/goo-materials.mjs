// Glossy materials and the mesh helpers the Goo Sluice pieces share.
import {sky} from './goo-plates.mjs'
import * as T from 'three'
import {V, cos, sin} from '../../core/scene-context.mjs'

export function gooKit({G, put}) {
  const env = sky()
  const std = (color, o = {}) => new T.MeshStandardMaterial({color, envMap: env, roughness: 0.12, metalness: 0, envMapIntensity: 1, ...o})
  const gooM = std(0x05060a, {roughness: 0.07, envMapIntensity: 1.15})
  const chromeM = std(0xe4edf0, {roughness: 0.05, metalness: 1, envMapIntensity: 1.5})
  const pinkM = std(0xff4f98, {roughness: 0.1, envMapIntensity: 0.7})
  const pinkLtM = std(0xffb2d3, {roughness: 0.1, envMapIntensity: 0.5})
  const eyeM = std(0xfff3fa, {roughness: 0.05, envMapIntensity: 0.9})
  const glassM = new T.MeshStandardMaterial({
    color: 0xd3ecd2,
    transparent: true,
    opacity: 0.34,
    roughness: 0.05,
    envMap: env,
    envMapIntensity: 1.2,
    depthWrite: false,
  })
  const greenM = std(0x86e22a, {roughness: 0.2, envMapIntensity: 0.4})

  const sph = new T.SphereGeometry(1, 20, 14),
    cyl = new T.CylinderGeometry(1, 1, 1, 28),
    cube = new T.BoxGeometry(1, 1, 1)
  const dome = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)
  // Mesh in plan coordinates (same mirror as ctx.put).
  const M = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const m = new T.Mesh(geo, mat)
    m.position.copy(V(x, y, z))
    m.scale.set(sx, sy, sz)
    m.rotation.set(rx, ry, rz)
    G.add(m)
    return m
  }
  // A smooth tapering tube along a plan-space path, with rounded ends: reads as poured, glossy ooze.
  function ooze(pts, r0, r1, mat, segs = 32) {
    const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)))
    const fr = cv.computeFrenetFrames(segs, false),
      ring = 14,
      pos = [],
      idx = []
    for (let i = 0; i <= segs; i++) {
      const p = cv.getPointAt(i / segs),
        r = r0 + ((r1 - r0) * i) / segs
      for (let j = 0; j < ring; j++) {
        const a = (j / ring) * Math.PI * 2,
          n = fr.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(fr.binormals[i], sin(a))
        pos.push(p.x + n.x * r, p.y + n.y * r, -(p.z + n.z * r))
        if (i < segs) {
          const k = i * ring + j,
            k2 = i * ring + ((j + 1) % ring)
          idx.push(k, k2, k + ring, k2, k2 + ring, k + ring)
        }
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    const m = new T.Mesh(g, mat)
    m.material = mat.clone()
    m.material.side = T.DoubleSide
    G.add(m)
    for (const [i, r] of [[0, r0], [1, r1]]) {
      const p = cv.getPointAt(i)
      M(sph, mat, p.x, p.y, p.z, r, r, r)
    }
  }
  const glint = (x, y, z, w, h, d, c, ry = 0, rz = 0) => put('seed', x, y, z, w, h, d, c, 0, ry, rz, true)
  const CHROME = '#f2fbfb'
  return {env, std, gooM, chromeM, pinkM, greenM, sph, cyl, cube, dome, M, ooze, glint, CHROME}
}
