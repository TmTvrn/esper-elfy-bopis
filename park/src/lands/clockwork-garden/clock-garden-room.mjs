// The room round the marble run: pocket gardens, the raking light on the floor and the leaf and brass vault.
import {sunDial} from '../../style/land-paintings.mjs'
import * as T from 'three'
import m07BaseUrl from '../../../assets/materials/clock-garden/m07-rose-terrazzo-base-512.webp?inline'
import m07RoughUrl from '../../../assets/materials/clock-garden/m07-rose-terrazzo-roughness-256.webp?inline'
import m07NormUrl from '../../../assets/materials/clock-garden/m07-rose-terrazzo-normal-gl-256.png?inline'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {mixPoints} from '../../core/points.mjs'

export function buildPocketGardens(kit) {
  const {sign, lathe, rod, blade, block, hoop, face, dial, escWheel, shadowPatch, jewel, PI, BR, BR2, Y, ink, hot, plus} = kit
  for (const [x, h, z, r] of [
    [-35.089, 1.034, 43.514, 0.902],
    [-35.144, 1.034, 48.039, 0.363],
    [-35.13, 1.034, 51.235, 0.411],
    [-31.728, 0.941, 51.476, 0.671],
    [-34.361, 0.941, 51.578, 0.657],
  ]) {
    const north = z > 51.4
    if (north) {
      shadowPatch([x, 0.014, z - 0.06], 0.48, 0.28, '#4e2136')
      block(x, 0.48, z, 0.791, 0.914, 0.395, '#813e56')
      block(x, 0.889, z, 0.814, 0.075, 0.411, BR)
      block(x, 0.09, z, 0.816, 0.055, 0.412, BR2)
    }
    for (let i = 0; i < 19; i++) {
      const a = i * 2.4,
        b = r * (0.56 + 0.491 * sin(i * 2.17)),
        height = r * (0.751 + 0.692 * cos(i * 6.023))
      const p = [x, h, z],
        q = plus(p, [(north ? 0.58 : 0.296) * b * cos(a), height, (north ? 0.308 : 0.602) * b * sin(a)])
      blade(p, q, r * 0.137, ['#a1cf35', '#15bd77', '#dfea44', '#7360cc', '#db399b', '#59c95b'][i % 6], north ? [0, 0, -1] : [1, 0, 0])
      if (i % 6 === 0) {
        jewel(q, 0.068 * r, '#ffc65b')
        escWheel(north ? dial(q) : face(q), 0.11 * r, 8, i, hot)
      }
    }
  }
  // A miniature Turning Tree tucked in front of the lift frame.
  {
    const f = face([-34.931, 1.036, 50.355])
    shadowPatch([-34.931, 1.035, 50.355], 0.14, 0.14, '#281430')
    lathe(f(0, 0), [[0, 0.093], [0.134, 0.123, '#ca693d'], [0.165, 0.133, hot], [0.169, 0, ink]], 8)
    rod(f(0, 0.147), f(0.012, 0.492), 0.021)
    for (const s of [-1, 0, 1]) {
      const p = f(0.159 * s, 0.532 - 0.146 * Math.abs(s))
      rod(f(0, 0.285), p, 0.014)
      hoop((u, v) => plus(p, [0.016, u, v]), 0.072, 0.016, hot, 10)
    }
  }
  sign('Turning Tree', -34.683, Y(0.788), 50.355, 0.78, 0.169, '#1b3a2f', PI / 2, '#bff5c0')

  // Baked raking light in the tile corners. Offset pools pick up the skylights,
  // punched gears, painted contact shadows and the warm kick around the lacquer counter.
}

export function buildFloorLightAndVault(kit) {
  const {
    group,
    loadTex,
    aura,
    quad,
    lathe,
    rod,
    block,
    foot,
    hoop,
    face,
    CX,
    CZ,
    jewel,
    ring,
    FL,
    PI,
    BR,
    BR2,
    Y,
    TAU,
    gold,
    hot,
    ivory,
    plus,
    polar,
    sample,
    foundry,
    glow,
  } = kit
  {
    const nx = 16,
      nz = 22,
      sx = 9.09 / nx,
      sz = 12.602 / nz
    const fx0 = -35.293,
      fz0 = 39.201,
      uRep = 2.2725,
      vRep = 2.2913
    function light(x, z) {
      const pool = (u, v, w, d) => Math.exp(-((x - u) ** 2 / w + (z - v) ** 2 / d))
      const a = Math.atan2(x + 32.88, z - 44.432),
        r = Math.hypot(x + 32.88, z - 44.432)
      return (
        0.34 +
        0.84 * pool(-33, 44.6, 3.75, 8) +
        0.76 * pool(-29.88, 42.5, 2.94, 6) +
        0.47 * pool(-31, 49, 7, 6) +
        0.78 * pool(-30.09, 47.44, 0.267, 1.8) +
        0.62 * pool(-33.68, 40.5, 1.9, 0.31) +
        0.48 * pool(-34.16, 46.47, 0.17, 4.16) +
        0.38 * pool(-31.66, 43.37, 6, 0.34) +
        0.14 * sin(6 * a + r * 0.82) * Math.max(0, 1 - r * 0.28) +
        0.08 * cos(x * 8 - z * 3)
      )
    }
    // M07 rose terrazzo: isolate only the 16x22 floor tile quads with world-scale UVs (1 repeat = 4x4 pitches)
    // and neutral white/warm vertex modulation so the sRGB base map carries the #d17969 rose pigment without double-tinting.
    const fxyz = [],
      frgb = [],
      fuv = [],
      fcol = new T.Color()
    const fpt = ([px, h, pz], c, l) => {
      fxyz.push(px, Y(h), -pz)
      fuv.push((px - fx0) / uRep, (pz - fz0) / vRep)
      fcol.set(c).multiplyScalar(l).toArray(frgb, frgb.length)
    }
    const fquad = (a, b, c, d, t, i, j, k, l) => {
      fpt(a, t, i)
      fpt(b, t, j)
      fpt(c, t, k)
      fpt(a, t, i)
      fpt(c, t, k)
      fpt(d, t, l)
    }
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x = fx0 + i * sx,
          z = fz0 + j * sz
        const k = 0.982 + 0.069 * cos(i * 671 + j * 32)
        fquad(
          [x, 0.005, z],
          [x + sx - 0.008, 0.005, z],
          [x + sx - 0.008, 0.005, z + sz - 0.008],
          [x, 0.005, z + sz - 0.008],
          (i + j) % 3 === 1 ? '#fff8f5' : '#ffffff',
          k * light(x, z),
          0.93 * k * light(x + sx, z),
          k * light(x + sx, z + sz),
          1.03 * k * light(x, z + sz),
        )
      }
    const fg = new T.BufferGeometry()
    fg.setAttribute('position', new T.Float32BufferAttribute(fxyz, 3))
    fg.setAttribute('color', new T.Float32BufferAttribute(frgb, 3))
    fg.setAttribute('uv', new T.Float32BufferAttribute(fuv, 2))
    fg.computeVertexNormals()
    const fmMat = new T.MeshStandardMaterial({
      color: '#d2d2d2',
      map: loadTex(m07BaseUrl, T.SRGBColorSpace, T.RepeatWrapping, T.RepeatWrapping),
      roughnessMap: loadTex(m07RoughUrl, T.NoColorSpace, T.RepeatWrapping, T.RepeatWrapping),
      normalMap: loadTex(m07NormUrl, T.NoColorSpace, T.RepeatWrapping, T.RepeatWrapping),
      normalScale: new T.Vector2(0.45, 0.45),
      emissive: '#ffffff',
      emissiveIntensity: 0.56,
      roughness: 1,
      metalness: 0,
      vertexColors: true,
    })
    fmMat.customProgramCacheKey = () => 'diffuse-emissive-v1'
    fmMat.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    const fm = new T.Mesh(fg, fmMat)
    fm.name = 'Clock Garden · roseTerrazzo'
    ctx.group('clock1').add(fm)
    block(-30.75, 0.001, 45.5, 9.106, 0.004, 12.61, '#823951')
    for (const [x, z, r, t] of [[-32.95, 44.4, 1.55, 12], [-31.2, 42.21, 1.01, 10], [-30.2, 44.7, 0.74, 8]]) {
      const f = (u, v) => [x + u, 0.01, z + v * 0.76 + u * 0.18]
      hoop(f, r, 0.063, '#e79b6b', 30)
      for (let i = 0; i < t; i++) {
        const a = (i * TAU) / t,
          p = (a, b) => f(...polar(a, r * b))
        quad(p(a - 0.12, 0.81), p(a + 0.081, 0.81), p(a + 0.008, 0.23), p(a - 0.108, 0.24), '#f6c388', 0.71, 0.8, 1.22, 0.92)
        quad(p(a - 0.088, 1), p(a + 0.068, 1), p(a + 0.078, 1.137), p(a - 0.09, 1.137), '#efa963', 0.9, 1.22, 0.85, 0.8)
      }
    }
    // Painted contact shadow grounding the full length of the West Marble Falls counter
    quad([-34.86, 0.013, 43.06], [-34.56, 0.013, 43.06], [-34.56, 0.013, 51.76], [-34.86, 0.013, 51.76], '#3b1c30', 0.45, 1, 1, 0.45)
    // Windwonder counter grounded contact mat + warm amber kick glow along both East & South bases
    block(-30.75, 0.014, 47.32, 1.154, 0.005, 2.211, '#622f46')
    block(-30.243, 0.019, 47.32, 0.182, 0.006, 1.902, '#ffb051')
    block(-30.75, 0.019, 46.27, 0.86, 0.006, 0.16, '#ffb051')
    aura.halo((u, v) => [-30.16 + u * 0.55, 0.024, 47.32 + v * 1.15], 1.0, '#ffae42', 0.22, 14)
    aura.halo((u, v) => [-30.75 + u * 0.62, 0.024, 46.18 + v * 0.42], 1.0, '#ffae42', 0.18, 12)
    sunDial({x: CX, y: FL, z: CZ, foot: 0.56, ring: (r, w, c, h) => hoop((u, v) => [CX + u, h, CZ + v], r, w, c, 48)})
    for (const [x, z, r] of [[CX, CZ, 0.577], [-27.25, 50.7, 0.454]]) {
      foot([x, 0.018, z], r, '#733c45', 1.16)
      ring([x, 0.021, z], r * 0.932, 0.027, hot, 20)
    }
  }
  // Gilded leaf & brass horology vault. Keep the roof geometry with lid1 for plan cuts.
  {
    group('lid1')
    const roof = foundry(),
      lidGlow = glow()
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) {
        const x = -33.88 + 3.13 * i,
          z = 40.667 + j * 3.185
        const p = [x, 4.562, z]
        for (let k = 0; k < 8; k++) {
          const edge = a => {
            const u = cos(a),
              v = sin(a),
              r = 1 / Math.max(Math.abs(u), Math.abs(v))
            return [x + 1.568 * r * u, 4.287 + 0.227 * Math.abs(cos(a * 2)), z + 1.594 * r * v]
          }
          const a = (k * PI) / 4,
            q = edge(a),
            b = edge(a + PI / 4)
          // Rich emerald-teal vaulted coffer panels
          roof.tri(p, q, b, k % 2 ? '#134e57' : '#0f313d', 1.02, 0.32, 0.66)
          // Deepened layered brass horology vault ribs (bronze shadow + gilded brass ridge)
          const rib = [0, 0.54, 0.84, 1].map(t => plus(mixPoints(p, q, t), [0, -0.21 * t ** 5, 0]))
          roof.line(rib, 0.057, '#5d2c1b')
          roof.line(
            rib.map(v => plus(v, [0, -0.041, 0])),
            0.02,
            BR2,
          )
          roof.rod(q, rib[3], 0.04, BR2)
          roof.rod(q, b, 0.054, '#6d341c')
          roof.rod(plus(q, [0, -0.025, 0]), plus(b, [0, -0.025, 0]), 0.022, BR2)
          // Backlit glowing stained-glass petal skylight wedges + dark brass muntins
          const s = (ang, rr, h) => [x + rr * cos(ang), h, z + rr * sin(ang)]
          roof.tri([x, 4.525, z], s(a, 0.52, 4.505), s(a + PI / 4, 0.52, 4.505), k % 2 ? '#d9822e' : '#8a4a28', 0.85, 0.5, 0.5)
          roof.rod(s(a, 0.05, 4.48), s(a, 0.52, 4.497), 0.018, BR2)
        }
        // Ornate double brass skylight bezel & central ceiling rosette boss
        roof.hoop((u, v) => [x + u, 4.494, z + v], 0.58, 0.05, BR2, 16)
        roof.hoop((u, v) => [x + u, 4.482, z + v], 0.54, 0.02, BR, 16)
        roof.hoop((u, v) => [x + u, 4.385, z + v], 0.16, 0.12, gold, 10)
        roof.gem([x, 4.365, z], 0.095, 0.07, 0.095, ivory)
        // Corner gear-rosette bosses where vault ribs meet
        for (const sx of [-1, 1])
          for (const sz of [-1, 1]) {
            roof.hoop((u, v) => [x + 1.568 * sx + u, 4.27, z + 1.594 * sz + v], 0.15, 0.08, gold, 10)
          }
        // Soft warm golden skylight halo beneath each petal skylight
        lidGlow.halo((u, v) => [x + u, 4.45, z + v], 0.55, '#ff9e3c', 0.05, 14)
      }
    // Coiled emerald-and-brass clockspring volute scroll tucked under the upper-left ceiling vault (well above tracks)
    {
      const v0 = face([-32.58, 3.96, 39.58])
      const spiral = sample(34, t => {
        const ang = t * TAU * 2.15,
          rr = 0.05 + 0.29 * (1 - t)
        return v0(rr * cos(ang), rr * sin(ang), 0)
      })
      roof.line(spiral, 0.036, '#198b78', 6)
      roof.line(
        sample(34, t => {
          const ang = t * TAU * 2.15,
            rr = 0.05 + 0.322 * (1 - t)
          return v0(rr * cos(ang), rr * sin(ang), 0.012)
        }),
        0.018,
        hot,
        4,
      )
      for (let i = 0; i < 10; i++) {
        const t = i / 10,
          ang = t * TAU * 2.15,
          rr = 0.05 + 0.29 * (1 - t)
        roof.rod(v0(rr * cos(ang), rr * sin(ang), -0.038), v0(rr * cos(ang), rr * sin(ang), 0.038), 0.012, gold)
      }
      roof.rod([-32.58, 4.38, 39.58], v0(0.28, 0.12, 0), 0.02, gold)
    }
    roof.finish('lid1')
    lidGlow.finish('lid1')
    group('clock1')
    for (const [x, z] of [[-32.757, 42.52], [-29.43, 48.995]]) {
      for (const s of [-1, 0, 1]) {
        const p = [x + 0.112 * s, 3.949 + 0.245 * Math.abs(s), z + 0.246 * s]
        rod([x, 4.551, z], p, 0.013, gold)
        lathe(
          p,
          [[-0.182, 0.015], [-0.048, 0.133, '#ff60ae'], [0.064, 0.141, '#ff3493', 1.57], [0.141, 0.061, '#c63389'], [0.174, 0, hot]],
          7,
        )
        ring(plus(p, [0, 0.01, 0]), 0.152, 0.018, hot, 10)
        ring(plus(p, [0, 0.145, 0]), 0.074, 0.02, gold, 8)
        jewel(plus(p, [0, -0.189, 0]), 0.047, hot)
        jewel(plus(p, [0.12, 0.01, 0]), 0.026, ivory)
        aura.halo(face(plus(p, [0.08, 0.01, 0])), 0.24, '#ff6ab8', 0.12, 12)
      }
    }
  }
}
