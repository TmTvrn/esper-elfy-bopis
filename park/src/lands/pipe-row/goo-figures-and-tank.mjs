// Quiver Glop on the green tank brim and the Galltank toy pouring into its beaker, Goo Sluice.
import {L} from './goo-plates.mjs'
import * as T from 'three'
import {V, ctx, sin, cos} from '../../core/scene-context.mjs'
import {placeCast} from '../../people/sculpted-cast.mjs'

export function buildGooFiguresAndTank({put, std, M, cyl, pinkM, G, sph, glint, CHROME, env, ooze, chromeM, greenM}) {
  // ======================================================================================================
  // #12 QUIVER GLOP (keep, goo area only): Neon low-poly jelly_gardener sculpt on the green tank brim between the two green falls.
  // ======================================================================================================
  {
    const [X, , Z] = L(-3.12, 0, 12.76)
    // Grounded elliptical hooped timber brim plinth sitting squarely on the green tank (y 1.335), clear of rails & hoops.
    put('post', X, 1.36, Z, 0.5, 0.08, 0.7, 0x5b6b7a)
    put('post', X, 1.42, Z, 0.47, 0.06, 0.66, 0x8a5a36)
    // Pastel mint-cream deck contrast collar & glossy cranberry-pink jelly splash rim under jelly_gardener's boots.
    const mintCollarM = std(0xe8faee, {roughness: 0.24, emissive: 0x9ad8b6, emissiveIntensity: 0.48, envMapIntensity: 0.65})
    M(cyl, mintCollarM, X, 1.454, Z, 0.43, 0.01, 0.61)
    M(new T.TorusGeometry(1, 0.036, 8, 32), pinkM, X, 1.46, Z, 0.45, 0.63, 0.45, Math.PI / 2)
    // Lighter pastel mint-cream arched backdrop medallion + soft blush-cream contrast halo directly behind jelly_gardener.
    const arch = (w, h) => {
      const s = new T.Shape()
      s.moveTo(-w, 0)
      s.lineTo(w, 0)
      s.lineTo(w, h)
      s.absarc(0, h, w, 0, Math.PI, false)
      s.closePath()
      return s
    }
    const [bx, , bz] = L(-3.407, 0, 12.78)
    const frameGeo = new T.ExtrudeGeometry(arch(0.72, 1.47), {depth: 0.022, bevelEnabled: false})
    frameGeo.translate(0, 0, -0.011)
    const frameM = std(0x9a6d3f, {roughness: 0.34, metalness: 0.55, envMapIntensity: 0.85})
    const bFrame = new T.Mesh(frameGeo, frameM)
    bFrame.position.copy(V(bx, 1.46, bz))
    bFrame.rotation.y = Math.PI / 2
    G.add(bFrame)
    const mintBackM = new T.MeshStandardMaterial({
      color: 0xecfaef,
      emissive: 0xb4e5c8,
      emissiveIntensity: 0.58,
      roughness: 0.36,
      metalness: 0,
      side: T.DoubleSide,
    })
    const bFace = new T.Mesh(new T.ShapeGeometry(arch(0.68, 1.44), 28), mintBackM)
    bFace.position.copy(V(bx + 0.014, 1.49, bz))
    bFace.rotation.y = Math.PI / 2
    G.add(bFace)
    const haloM = new T.MeshStandardMaterial({
      color: 0xffd8e8,
      emissive: 0xff9bc8,
      emissiveIntensity: 0.44,
      transparent: true,
      opacity: 0.34,
      roughness: 0.25,
      depthWrite: false,
      side: T.DoubleSide,
    })
    const bHalo = new T.Mesh(new T.CircleGeometry(1, 32), haloM)
    bHalo.position.copy(V(bx + 0.019, 2.66, bz))
    bHalo.scale.set(0.62, 0.94, 1)
    bHalo.rotation.y = Math.PI / 2
    G.add(bHalo)
    // Flanking glossy cranberry-pink jelly splash beads & rim catchlight.
    for (const [dz, dy, r] of [[-0.56, 2.85, 0.052], [-0.62, 2.42, 0.042], [0.58, 2.18, 0.048]]) {
      const [dx, , dzz] = L(-3.08, 0, 12.76 + dz)
      M(sph, pinkM, dx, dy, dzz, r, r * 1.55, r)
    }
    glint(X + 0.3, 1.485, Z - 0.18, 0.085, 0.025, 0.05, CHROME)
    // Wired from park-cast.mjs (zero new GLB bytes): scaled up gracefully (2.34 m tall) on the brim perch, facing east (+x).
    placeCast(G, 'jelly_gardener', V(X, 1.44, Z), [1.45, 2.34, 0.95], Math.PI / 2)
    // Unobstructive name plate mounted low on the front tank rim (below the boots & rail sightline in standing & cart eye).
    const [sx, , sz] = L(-2.22, 0, 12.76)
    for (const dz of [-0.36, 0.36]) {
      put('post', sx - 0.06, 1.38, sz + dz, 0.032, 0.34, 0.032, 0xb0743d)
      put('box', sx - 0.15, 1.46, sz + dz, 0.18, 0.032, 0.032, 0xb0743d)
    }
    put('box', sx - 0.012, 1.44, sz, 0.02, 0.23, 0.97, 0x3b1830)
    ctx.sign('QUIVER GLOP', sx, 1.44, sz, 0.95, 0.21, '#ff4f98', Math.PI / 2, '#fff3fa')
  }

  // ======================================================================================================
  // #14 GALLTANK (keep, Gloop display toy): Neon Batch-3 polished spout_tortoise_b3_v2 GLB pouring into a glass beaker.
  // Stands in the 1 m pocket between the W and I runs (plan x -29..-28.15, z 25.5..26.5).
  // ======================================================================================================
  {
    const cx = -28.6,
      cz = 25.97,
      yaw = -Math.PI * 0.36
    // Low dark-iron & brass-rimmed floor pad inside the 1 m pocket.
    put('box', cx, 0.02, cz, 0.78, 0.04, 0.9, 0x14202e)
    put('box', cx, 0.042, cz, 0.8, 0.012, 0.92, 0xb0743d)
    // Shared park-cast.mjs registry entry (spout_tortoise_b3_v2.glb); 3/4 pose faces west-southwest toward aisle.
    placeCast(G, 'spout_tortoise', V(cx, 0.04, cz), [0.8, 0.9, 0.86], yaw)
    // Pouring lime ooze stream emerging from the hollow spout bore, arcing cleanly over the lower lip into beaker center.
    const fwd = d => [cx + d * sin(yaw), cz - d * cos(yaw)]
    const [s0x, s0z] = fwd(0.398),
      [s1x, s1z] = fwd(0.448),
      [s2x, s2z] = fwd(0.47),
      [bx, bz] = fwd(0.475)
    const pourM = std(0x98f22c, {roughness: 0.12, emissive: 0x428c0a, emissiveIntensity: 0.38, envMapIntensity: 0.85})
    const meniscusM = std(0xc6ff4a, {roughness: 0.08, emissive: 0x7be018, emissiveIntensity: 0.55, envMapIntensity: 1.0})
    const beakerGlassM = new T.MeshStandardMaterial({
      color: 0xdff6df,
      transparent: true,
      opacity: 0.38,
      roughness: 0.05,
      envMap: env,
      envMapIntensity: 1.35,
      depthWrite: false,
      side: T.DoubleSide,
    })
    ooze([[s0x, 0.752, s0z], [s1x, 0.73, s1z], [s2x, 0.51, s2z], [bx, 0.185, bz]], 0.027, 0.019, pourM, 18)
    // Specular catchlights along the aisle-facing edge of the pouring stream.
    glint(s2x + 0.022 * sin(yaw), 0.62, s2z - 0.022 * cos(yaw), 0.022, 0.085, 0.022, CHROME)
    glint(bx + 0.021 * sin(yaw), 0.34, bz - 0.021 * cos(yaw), 0.018, 0.06, 0.018, CHROME)
    // Level iron & brass beaker coaster flush with the pad edge (stays inside S3/I front line x -29.15, zero aisle protrusion).
    put('post', bx, 0.02, bz, 0.108, 0.04, 0.108, 0x14202e)
    put('post', bx, 0.041, bz, 0.112, 0.012, 0.112, 0xb0743d)
    // Glass beaker sitting cleanly on the y 0.048 coaster: thick base, tapered glass wall, chrome rim collar & mid-band.
    M(cyl, beakerGlassM, bx, 0.055, bz, 0.084, 0.014, 0.084)
    M(new T.CylinderGeometry(1, 0.89, 1, 24, 1, true), beakerGlassM, bx, 0.178, bz, 0.094, 0.26, 0.094)
    M(new T.TorusGeometry(0.095, 0.0085, 8, 28), chromeM, bx, 0.308, bz, 1, 1, 1, Math.PI / 2)
    M(new T.TorusGeometry(0.0915, 0.0035, 6, 28), chromeM, bx, 0.245, bz, 1, 1, 1, Math.PI / 2)
    // Lime ooze fill, bright clinging meniscus collar, and central pour splash crown.
    M(cyl, greenM, bx, 0.126, bz, 0.08, 0.128, 0.08)
    M(cyl, meniscusM, bx, 0.191, bz, 0.081, 0.012, 0.081)
    M(new T.TorusGeometry(0.08, 0.009, 8, 28), meniscusM, bx, 0.195, bz, 1, 1, 1, Math.PI / 2)
    M(sph, meniscusM, bx, 0.198, bz, 0.034, 0.016, 0.034)
    M(new T.TorusGeometry(0.042, 0.007, 6, 20), meniscusM, bx, 0.197, bz, 1, 1, 1, Math.PI / 2)
    // wall-mounted header on the east wall behind it, facing west
    ctx.sign('GALLTANK', -28.17, 1.22, cz, 0.9, 0.2, '#0f2a3a', -Math.PI / 2, '#c8ff5a')
  }
}
