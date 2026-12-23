// Textured surfaces at the Tide Pumps side of the gallery: the glazed utility tile wall and the slip-resistant rubber
// apron at its foot (textures M13 and M13F, plain fields with no hazard stripes).
import * as T from 'three'
import {ctx} from '../../../core/scene-context.mjs'
import m13TileBaseUrl from '../../../../assets/materials/tide-way/m13-glazed-tile-base-512.webp?inline'
import m13TileRoughUrl from '../../../../assets/materials/tide-way/m13-glazed-tile-roughness-256.webp?inline'
import m13TileNormUrl from '../../../../assets/materials/tide-way/m13-glazed-tile-normal-gl-256.png?inline'
import m13RubberApronUrl from '../../../../assets/materials/tide-way/m13-rubber-apron-256.webp?inline'
import {requestRedraw} from '../../../core/redraw.mjs'

export function buildTideSurfaces() {
  const y0 = ctx.D.levels.B
  // ============================================================================
  // 11. M13 GLAZED UTILITY TILE — STATIC EAST SERVICE WALL (shellB, +1 draw call)
  // ============================================================================
  // Clads the static Tide Pumps east service wall (x=-8.146, z=18.00..27.86, h=1.60..3.12)
  // directly visible from both roomUnder (hero center) and bohUnderway (left midground).
  // Uses ONLY the separated plain turquoise glazed ceramic field (ZERO false hazard stripes).
  // Sits 6 mm proud of underway.mjs's -8.14 wall body, cleanly behind the -8.16 cream reveal,
  // -8.17 Tide sector stripe/frieze, -8.50 pilasters (z=21, 27), pipe rack (h>=3.38) & cable tray.
  // Exact coursing: 1.52 m height = 8 full courses (0.19 m/course, 0.38 m/tile, 1:1 isotropic UV).
  {
    const wx = -8.146,
      z0 = 18.0,
      z1 = 27.86,
      h0 = 1.6,
      hm = 2.36,
      h1 = 3.12,
      rep = 1.52
    const uSpan = (z1 - z0) / rep
    // Vertices in Three.js world space (X, y0+h, -z); +U runs north->south (+Z_three), +V runs up (+Y_three)
    // so T x B = (0,0,1) x (0,1,0) = (-1,0,0) inward normal facing west into Tide Pumps & Tide Way.
    const p = [],
      u = [],
      c = [],
      tc = new T.Color()
    const v = (z, h, uu, vv, col) => {
      p.push(wx, y0 + h, -z)
      u.push(uu, vv)
      tc.set(col).toArray(c, c.length)
    }
    // Two stacked strips (4 tris total, +1 draw call) for gentle top frieze & bottom trim contact AO.
    const bands = [[h0, hm, 0, 0.5, '#dce6ee', '#f6fafc'], [hm, h1, 0.5, 1, '#f6fafc', '#bcccd8']]
    for (const [ha, hb, va, vb, ca, cb] of bands) {
      v(z1, ha, 0, va, ca)
      v(z0, ha, uSpan, va, ca)
      v(z0, hb, uSpan, vb, cb)
      v(z1, ha, 0, va, ca)
      v(z0, hb, uSpan, vb, cb)
      v(z1, hb, 0, vb, cb)
    }
    const tg = new T.BufferGeometry()
    tg.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    tg.setAttribute('uv', new T.Float32BufferAttribute(u, 2))
    tg.setAttribute('color', new T.Float32BufferAttribute(c, 3))
    tg.computeVertexNormals()
    const tLoader = new T.TextureLoader()
    const loadTile = (url, cs) => {
      const t = tLoader.load(url, requestRedraw)
      t.colorSpace = cs
      t.wrapS = T.RepeatWrapping
      t.wrapT = T.RepeatWrapping
      t.anisotropy = 4
      return t
    }
    const tileMat = new T.MeshStandardMaterial({
      color: '#dcdcdc',
      map: loadTile(m13TileBaseUrl, T.SRGBColorSpace),
      roughnessMap: loadTile(m13TileRoughUrl, T.NoColorSpace),
      normalMap: loadTile(m13TileNormUrl, T.NoColorSpace),
      normalScale: new T.Vector2(0.55, 0.55),
      emissive: '#ffffff',
      emissiveIntensity: 0.54,
      roughness: 1,
      metalness: 0.04,
      vertexColors: true,
      side: T.FrontSide,
    })
    tileMat.customProgramCacheKey = () => 'diffuse-emissive-v1'
    tileMat.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    const tileMesh = new T.Mesh(tg, tileMat)
    tileMesh.name = 'Tide Way · glazed utility tile'
    ctx.group('shellB').add(tileMesh)
  }
  // ============================================================================
  // 12. M13F RUBBER SERVICE APRON — PUMP BAY FLOOR (shellB, +1 draw call)
  // ============================================================================
  // Pairs deep petrol slip-resistant rubber mats directly at the base of the M13
  // glazed utility tile east wall (x=-8.146), framing the PUMP service bay floor
  // (x=-19.32..-8.52, z=18.40..27.40, h=0.082 m above B, 2 mm above PUMP pad).
  // Strictly clear of Tide Way walkway (z<=18.00), orange border stripe (z<=17.96),
  // bollards (z=12.51/15.84), east/north pilasters (x=-8.50, z=27.50) & Night LEDs.
  // Isotropic 1.20 m repeat (2x2 mats = 0.60 m/mat, 9.0 x 7.5 repeats, 256px color).
  {
    const ax0 = -19.32,
      ax1 = -8.52,
      az0 = 18.4,
      az1 = 27.4,
      ah = 0.082,
      rep = 1.2
    const xs = [ax0, (ax0 + ax1) * 0.5, ax1],
      zs = [az0, (az0 + az1) * 0.5, az1]
    // Soft architectural floor shading: brighter near south corridor opening, grounded AO along east/north walls.
    const shadeAt = (i, j) =>
      [['#e8f3f8', '#eef6fa', '#ccdce4'], ['#d6e4ec', '#dceaf0', '#bccbd4'], ['#becdd6', '#c4d2dc', '#aab9c4']][j][i]
    const p = [],
      u = [],
      c = [],
      tc = new T.Color()
    const v = (x, z, col) => {
      p.push(x, y0 + ah, -z)
      u.push((x - ax0) / rep, (z - az0) / rep)
      tc.set(col).toArray(c, c.length)
    }
    // 2x2 sub-grid (8 tris total, +1 draw call); CCW in (x, -z) yields exact upward normal (0, +1, 0).
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        const xA = xs[i],
          xB = xs[i + 1],
          zA = zs[j],
          zB = zs[j + 1]
        const c00 = shadeAt(i, j),
          c10 = shadeAt(i + 1, j),
          c11 = shadeAt(i + 1, j + 1),
          c01 = shadeAt(i, j + 1)
        v(xA, zA, c00)
        v(xB, zA, c10)
        v(xB, zB, c11)
        v(xA, zA, c00)
        v(xB, zB, c11)
        v(xA, zB, c01)
      }
    const ag = new T.BufferGeometry()
    ag.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    ag.setAttribute('uv', new T.Float32BufferAttribute(u, 2))
    ag.setAttribute('color', new T.Float32BufferAttribute(c, 3))
    ag.computeVertexNormals()
    const aTex = new T.TextureLoader().load(m13RubberApronUrl, requestRedraw)
    aTex.colorSpace = T.SRGBColorSpace
    aTex.wrapS = T.RepeatWrapping
    aTex.wrapT = T.RepeatWrapping
    aTex.anisotropy = 4
    const apronMat = new T.MeshStandardMaterial({
      color: '#e4ecf0',
      map: aTex,
      roughness: 0.72,
      metalness: 0.04,
      emissive: '#ffffff',
      emissiveIntensity: 0.46,
      vertexColors: true,
      side: T.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
    apronMat.customProgramCacheKey = () => 'diffuse-emissive-v1'
    apronMat.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    const apronMesh = new T.Mesh(ag, apronMat)
    apronMesh.name = 'Tide Way · rubber service apron'
    ctx.group('shellB').add(apronMesh)
  }
}
