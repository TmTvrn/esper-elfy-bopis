// Drifting Terrace: the terracotta petal brick and sage tile cladding of the planter walls, mapped by arc length.
import {cos, sin} from '../../core/scene-context.mjs'
import {FY} from './terrace-palette.mjs'
import * as T from 'three'
import {loadM15Tex} from './terrace-tile-textures.mjs'
import m15PetalBaseUrl from '../../../assets/materials/drifting-terrace/m15-petal-brick-base-512.webp?inline'
import m15PetalNormUrl from '../../../assets/materials/drifting-terrace/m15-petal-brick-normal-gl-512.webp?inline'
import m15SageBaseUrl from '../../../assets/materials/drifting-terrace/m15-sage-tile-256.webp?inline'

export function cladTerraceTiles({XW, zc, add, gaps, flag, caps}) {
  // M15 Drifting Terrace terracotta petal brick cladding (+1 draw call in landscape2).
  // Unwraps the curved/stepped planter base strictly by cumulative physical arc length along U (zero end-stretching)
  // and physical height along V (TILE_H=0.814m -> 2 exact brick courses per 0.407m riser). The closed outer perimeter
  // join (U=0 === U=N) sits strictly at the rear Northwest corner (7.348, 52.044), 171.6 deg away from artPlazaTerrace
  // camera [16.5, 13.7, 47.4]. Preserves all coping rims, stair cuts, fruit alcove, STILLGROVE plaque, flora & train.
  {
    const TILE_H = 0.814
    const dzc = (k, x) => 0.16 * cos((x - XW) * 0.8 + k * 1.7)
    const southFront = (k, x, d = 0.199) => {
      const dz = dzc(k, x),
        l = Math.hypot(1, dz),
        tx = 1 / l,
        tz = dz / l
      return [x + tz * d, zc(k, x) - tx * d, tz, tx]
    }
    const outerSegs = []
    const pushFlat = (arr, [x0, z0], [x1, z1], y0, y1, emit = true) => {
      const dx = x1 - x0,
        dz = z1 - z0,
        l = Math.hypot(dx, dz)
      const nx = dz / l,
        nz = dx / l // Three.js outward normal for CCW plan polyline
      arr.push([x0, z0, nx, nz, x1, z1, nx, nz, y0, y1, emit])
    }
    const pushCurve = (arr, k, x0, x1, n, y0, y1, emit = true) => {
      const pts = Array.from({length: n + 1}, (_, i) => southFront(k, x0 + ((x1 - x0) * i) / n))
      for (let i = 0; i < n; i++) {
        const a = pts[i],
          b = pts[i + 1]
        arr.push([a[0], a[1], a[2], a[3], b[0], b[1], b[2], b[3], y0, y1, emit])
      }
    }
    // Closed CCW outer perimeter starting & closing at the rear Northwest corner (7.348, 52.044).
    pushFlat(outerSegs, [7.348, 52.044], [7.348, 50.29], 0, 1.41)
    pushFlat(outerSegs, [7.348, 50.29], [7.348, 49.18], 0, 0.91)
    pushFlat(outerSegs, [7.348, 49.18], [7.348, 47.957], 0, 0.41)
    const swJoin = southFront(0, 7.755)
    pushFlat(outerSegs, [7.348, 47.957], [7.755, 47.957], 0, 0.407)
    pushFlat(outerSegs, [7.755, 47.957], [swJoin[0], swJoin[1]], 0, 0.407)
    pushCurve(outerSegs, 0, 7.755, 8.0, 3, 0, 0.407, true)
    pushCurve(outerSegs, 0, 8.0, 9.2, 8, 0, 0.407, false) // advance arc length across Tier 0 stair cut
    pushCurve(outerSegs, 0, 9.2, 13.6, 32, 0, 0.407, true)
    const seEnd = southFront(0, 13.6)
    pushFlat(outerSegs, [seEnd[0], seEnd[1]], [13.852, 47.957], 0, 0.407)
    pushFlat(outerSegs, [13.852, 47.957], [13.852, 49.18], 0, 0.41)
    pushFlat(outerSegs, [13.852, 49.18], [13.852, 50.29], 0, 0.494) // stops cleanly below 3-fruit alcove (y>=0.51)
    pushFlat(outerSegs, [13.852, 50.29], [13.852, 52.044], 0, 1.41) // 5mm clear behind STILLGROVE plaque (x>=13.857)
    pushFlat(outerSegs, [13.852, 52.044], [7.348, 52.044], 0, 1.403)
    let L_outer = 0
    for (const s of outerSegs) L_outer += Math.hypot(s[4] - s[0], s[5] - s[1])
    const N_outer = Math.round(L_outer / TILE_H),
      TILE_W = L_outer / N_outer
    const pPos = [],
      pNrm = [],
      pUv = []
    const emitRun = (segs, vBase = 0) => {
      let sAcc = 0
      for (const [x0, z0, nx0, nz0, x1, z1, nx1, nz1, y0, y1, emit] of segs) {
        const ds = Math.hypot(x1 - x0, z1 - z0)
        const u0 = sAcc / TILE_W,
          u1 = (sAcc + ds) / TILE_W
        sAcc += ds
        if (!emit) continue
        const v0 = (y0 - vBase) / TILE_H,
          v1 = (y1 - vBase) / TILE_H
        // Front-facing CCW quads in Three.js (x, FY+y, -z) with analytical outward normals.
        pPos.push(x0, FY + y0, -z0, x1, FY + y0, -z1, x1, FY + y1, -z1, x0, FY + y0, -z0, x1, FY + y1, -z1, x0, FY + y1, -z0)
        pNrm.push(nx0, 0, nz0, nx1, 0, nz1, nx1, 0, nz1, nx0, 0, nz0, nx1, 0, nz1, nx0, 0, nz0)
        pUv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1)
      }
    }
    emitRun(outerSegs, 0)
    const pGeo = new T.BufferGeometry()
    pGeo.setAttribute('position', new T.Float32BufferAttribute(pPos, 3))
    pGeo.setAttribute('normal', new T.Float32BufferAttribute(pNrm, 3))
    pGeo.setAttribute('uv', new T.Float32BufferAttribute(pUv, 2))
    const pMat = new T.MeshStandardMaterial({
      color: '#e8dcd4',
      map: loadM15Tex(m15PetalBaseUrl, true),
      normalMap: loadM15Tex(m15PetalNormUrl, false),
      normalScale: new T.Vector2(0.5, 0.5),
      roughness: 0.88,
      metalness: 0,
      emissive: '#ffe8d0',
      emissiveIntensity: 0.38,
    })
    pMat.customProgramCacheKey = () => 'diffuse-emissive-v1'
    pMat.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    const petalMesh = new T.Mesh(pGeo, pMat)
    petalMesh.name = 'Drifting Terrace · terracotta petal brick'
    add('landscape2', petalMesh)

    // M15F Drifting Terrace sage planter tile companion field (+1 draw call in landscape2).
    // Pairs receding satin-glazed vertical sage finger tiles (256px albedo-only, 8x2 power-of-2 col lock)
    // behind the M15 terracotta petal brick foreground: upper Tier 1 & Tier 2 curved risers (exact physical
    // arc length along U, TILE_W=0.36187m / TILE_H=0.407m -> 2 exact tile rows, zero end-stretching) plus
    // the backlit 3-fruit east alcove backing (preserving warm amber vertex backlight, fruits & signage).
    const SAGE_H = 0.407,
      SAGE_W = 0.36187
    const sPos = [],
      sNrm = [],
      sUv = [],
      sCol = []
    const cBot = new T.Color(),
      cTop = new T.Color()
    const emitSageRun = (segs, vBase, botHex, topHex) => {
      cBot.set(botHex)
      cTop.set(topHex)
      let sAcc = 0
      for (const [x0, z0, nx0, nz0, x1, z1, nx1, nz1, y0, y1, emit] of segs) {
        const ds = Math.hypot(x1 - x0, z1 - z0)
        const u0 = sAcc / SAGE_W,
          u1 = (sAcc + ds) / SAGE_W
        sAcc += ds
        if (!emit) continue
        const v0 = (y0 - vBase) / SAGE_H,
          v1 = (y1 - vBase) / SAGE_H
        sPos.push(x0, FY + y0, -z0, x1, FY + y0, -z1, x1, FY + y1, -z1, x0, FY + y0, -z0, x1, FY + y1, -z1, x0, FY + y1, -z0)
        sNrm.push(nx0, 0, nz0, nx1, 0, nz1, nx1, 0, nz1, nx0, 0, nz0, nx1, 0, nz1, nx0, 0, nz0)
        sUv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1)
        sCol.push(
          cBot.r,
          cBot.g,
          cBot.b,
          cBot.r,
          cBot.g,
          cBot.b,
          cTop.r,
          cTop.g,
          cTop.b,
          cBot.r,
          cBot.g,
          cBot.b,
          cTop.r,
          cTop.g,
          cTop.b,
          cTop.r,
          cTop.g,
          cTop.b,
        )
      }
    }
    const t1Segs = []
    pushCurve(t1Segs, 1, 7.6, 12.0, 32, 0.5, 0.907, true)
    pushCurve(t1Segs, 1, 12.0, 13.2, 8, 0.5, 0.907, false)
    pushCurve(t1Segs, 1, 13.2, 13.6, 4, 0.5, 0.907, true)
    emitSageRun(t1Segs, 0.5, '#ffffff', '#dbd3ca') // subtle under-coping ambient lip shade
    const t2Segs = []
    pushCurve(t2Segs, 2, 7.6, 8.6, 8, 1.0, 1.407, true)
    pushCurve(t2Segs, 2, 8.6, 9.8, 8, 1.0, 1.407, false)
    pushCurve(t2Segs, 2, 9.8, 13.6, 28, 1.0, 1.407, true)
    emitSageRun(t2Segs, 1.0, '#ffffff', '#dbd3ca')
    // Backlit 3-fruit east alcove back wall (x=13.662, strictly behind the 3 fruits at x=13.779).
    const alcSegs = []
    pushFlat(alcSegs, [13.662, 49.19], [13.662, 50.28], 0.51, 0.955, true)
    emitSageRun(alcSegs, 0.51, '#8f6a64', '#ffe8b8') // preserves overhead amber backlight gradient
    const sGeo = new T.BufferGeometry()
    sGeo.setAttribute('position', new T.Float32BufferAttribute(sPos, 3))
    sGeo.setAttribute('normal', new T.Float32BufferAttribute(sNrm, 3))
    sGeo.setAttribute('uv', new T.Float32BufferAttribute(sUv, 2))
    sGeo.setAttribute('color', new T.Float32BufferAttribute(sCol, 3))
    const sMat = new T.MeshStandardMaterial({
      color: '#f0ece4',
      map: loadM15Tex(m15SageBaseUrl, true),
      roughness: 0.42,
      metalness: 0,
      vertexColors: true,
      emissive: '#ffe6c8',
      emissiveIntensity: 0.34,
    })
    sMat.customProgramCacheKey = () => 'diffuse-emissive-v1'
    sMat.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    const sageMesh = new T.Mesh(sGeo, sMat)
    sageMesh.name = 'Drifting Terrace · sage planter tile'
    add('landscape2', sageMesh)
  }
  for (const [k, a, b, z] of [[0, 8.6, 12.58, 48.9], [1, 9.15, 12.65, 49.98], [2, 9.2, 10.03, 51.02]]) {
    const n = Math.round((b - a) / 0.45)
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n
      if (k < 2 && x > gaps[k + 1][0] && x < gaps[k + 1][1]) continue
      const overPool = (k === 0 && x > 10.65 && x < 11.72) || (k === 1 && x > 10.68 && x < 11.82)
      flag(x, (k + 1) * 0.5 - (overPool ? -0.006 : 0.018), z + 0.05 * sin(i * 1.3), 0.448, 0.055, 0.49, 0.06 * sin(i), caps[(i + k) % 4])
    }
  }
}
