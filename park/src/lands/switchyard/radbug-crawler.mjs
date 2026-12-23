// The Radbug articulated rock crawler and its basalt rock course in Crawler Canyon.
import * as T from 'three'
import {matTex, rig, GUN, STEEL, PI, INK, canyonMark} from './toy-display-kit.mjs'
import m05BasaltBaseUrl from '../../../assets/materials/crawler-canyon/m05-canyon-basalt-base-512.webp?inline'
import m05BasaltNormUrl from '../../../assets/materials/crawler-canyon/m05-canyon-basalt-normal-gl-512.png?inline'
import {V, cos, sin, ctx} from '../../core/scene-context.mjs'
import m05TrimBaseUrl from '../../../assets/materials/crawler-canyon/m05-tread-trim-base-256x64.webp?inline'
import m05TrimNormUrl from '../../../assets/materials/crawler-canyon/m05-tread-trim-normal-gl-256x64.png?inline'
import radbugMark from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/gear__radbug-remote-runner/mark.webp?inline'

// ===== R2 · Radbug articulated rock crawler ===============================================================================
// Ride-in interpretation of the approved #6 buggy on the existing rock terrace.
export function radbug(g) {
  const BL = '#2349e8',
    LIME = '#b8ff2a',
    OR = '#ff8a1c',
    RED = '#e8212a'
  const CX = 34.45,
    CZ = 79.1,
    YAW = -2.62,
    BIG = 1.2,
    WIDE = 1.08
  // Keep the larger ride at its authored scale. Three equal rises start
  // at the Canyon finish floor. The two treads fit inside the rock notch.
  // Mirror across the buggy’s longitudinal axis. With this yaw the
  // unmirrored door faces the rear wall. Reflect all four local frames
  // together, including M05 trim, without reversing the external signage.
  const boarding = {mirror: true}
  const floorY = 0.082,
    rise = 0.16,
    deck = rise * 3,
    TOP = floorY + deck
  const front = -0.91 * WIDE,
    lip = -0.46 * WIDE,
    going = (lip - front) / 2
  // M05 Crawler Canyon: exposed stepped basalt terrace & companion crags in a dedicated UV-equipped BufferGeometry (1.2 m/repeat).
  {
    const bPts = [],
      bCols = [],
      bUvs = [],
      bIdx = [],
      R = 1.2
    const bQuad = (verts, uvs, col) => {
      const c = new T.Color(col),
        base = bPts.length / 3
      for (let i = 0; i < 4; i++) {
        bPts.push(verts[i][0], verts[i][1], -verts[i][2])
        bCols.push(c.r, c.g, c.b)
        bUvs.push(uvs[i][0], uvs[i][1])
      }
      bIdx.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
    const basaltBox = (cx, cy, cz, w, h, d, col) => {
      const x0 = cx - w * 0.5,
        x1 = cx + w * 0.5,
        y0 = cy - h * 0.5,
        y1 = cy + h * 0.5,
        z0 = cz - d * 0.5,
        z1 = cz + d * 0.5
      // Top (+Y): U = localX / 1.2, V = localZ / 1.2
      bQuad(
        [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]],
        [[x0 / R, z0 / R], [x1 / R, z0 / R], [x1 / R, z1 / R], [x0 / R, z1 / R]],
        col,
      )
      // Bottom (-Y): U = localX / 1.2, V = localZ / 1.2
      bQuad(
        [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]],
        [[x0 / R, z1 / R], [x1 / R, z1 / R], [x1 / R, z0 / R], [x0 / R, z0 / R]],
        col,
      )
      // Long faces (-lz / +lz): U = localX / 1.2, V = localY / 1.2
      bQuad(
        [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]],
        [[x0 / R, y0 / R], [x1 / R, y0 / R], [x1 / R, y1 / R], [x0 / R, y1 / R]],
        col,
      )
      bQuad(
        [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]],
        [[x1 / R, y0 / R], [x0 / R, y0 / R], [x0 / R, y1 / R], [x1 / R, y1 / R]],
        col,
      )
      // End faces & step cheeks (+lx / -lx): U = localZ / 1.2, V = localY / 1.2
      bQuad(
        [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]],
        [[z0 / R, y0 / R], [z1 / R, y0 / R], [z1 / R, y1 / R], [z0 / R, y1 / R]],
        col,
      )
      bQuad(
        [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]],
        [[z1 / R, y0 / R], [z0 / R, y0 / R], [z0 / R, y1 / R], [z1 / R, y1 / R]],
        col,
      )
    }
    // Bottom tier (y = 0..0.28), notched at lx in [-0.26, +0.26], lz in [-0.91, -0.66] for the 0.18 m lower climb-on step
    basaltBox(0, 0.14, 0.125, 2.3, 0.28, 1.57, '#dedae0')
    for (const sx of [-1, 1]) basaltBox(sx * 0.705, 0.14, -0.785, 0.89, 0.28, 0.25, '#dedae0')
    // Middle tier (y = 0.27..0.41), notched at lx in [-0.26, +0.26], lz in [-0.86, -0.46] for the 2-riser climb-on landing
    basaltBox(0, 0.34, 0.2, 2.18, 0.14, 1.32, '#eeebf0')
    for (const sx of [-1, 1]) basaltBox(sx * 0.675, 0.34, -0.66, 0.83, 0.14, 0.4, '#eeebf0')
    // Top tier (y = 0.38..0.48, exact top = 0.48), notched cleanly between front & rear tyres so all 4 pods sit dead-flush
    basaltBox(0, 0.43, 0.175, 2.08, 0.1, 1.27, '#ffffff')
    for (const sx of [-1, 1]) basaltBox(sx * 0.65, 0.43, -0.635, 0.78, 0.1, 0.35, '#ffffff')
    // Rugged faceted basalt boulders & stepped canyon rock crags (strictly clear of the local -lz climb-on stair notch & aisles!).
    const ico = new T.IcosahedronGeometry(1, 0),
      icoPos = ico.getAttribute('position')
    const va = new T.Vector3(),
      vb = new T.Vector3(),
      vc = new T.Vector3(),
      e1 = new T.Vector3(),
      e2 = new T.Vector3(),
      fn = new T.Vector3()
    const basaltStone = (cx, cy, cz, rx, ry, rz, col) => {
      const c = new T.Color(col)
      for (let i = 0; i < icoPos.count; i += 3) {
        va.set(cx + icoPos.getX(i) * rx, cy + icoPos.getY(i) * ry, -cz + icoPos.getZ(i) * rz)
        vb.set(cx + icoPos.getX(i + 1) * rx, cy + icoPos.getY(i + 1) * ry, -cz + icoPos.getZ(i + 1) * rz)
        vc.set(cx + icoPos.getX(i + 2) * rx, cy + icoPos.getY(i + 2) * ry, -cz + icoPos.getZ(i + 2) * rz)
        e1.subVectors(vb, va)
        e2.subVectors(vc, va)
        fn.crossVectors(e1, e2)
        const ax = Math.abs(fn.x),
          ay = Math.abs(fn.y),
          az = Math.abs(fn.z),
          base = bPts.length / 3
        for (const v of [va, vb, vc]) {
          bPts.push(v.x, v.y, v.z)
          bCols.push(c.r, c.g, c.b)
          if (ay >= ax && ay >= az) bUvs.push(v.x / R, -v.z / R)
          else if (az >= ax) bUvs.push(v.x / R, v.y / R)
          else bUvs.push(-v.z / R, v.y / R)
        }
        bIdx.push(base, base + 1, base + 2)
      }
    }
    const boulders = [
      [-1.02, 0.18, 0.68, 0.42, 0.22, 0.36, '#eae6ec'],
      [1.0, 0.18, -0.64, 0.4, 0.22, 0.34, '#f5f2f7'],
      [-1.0, 0.16, -0.68, 0.38, 0.2, 0.34, '#e0dce3'],
      [1.02, 0.16, 0.66, 0.4, 0.2, 0.36, '#e5e1e8'],
      [0, 0.15, 0.92, 0.56, 0.18, 0.22, '#e9e5eb'], // SW mid-side boulder replaced by recessed climb-on step
      [-0.62, 0.2, 0.9, 0.34, 0.24, 0.24, '#f8f5fa'],
      [0.62, 0.2, 0.88, 0.36, 0.22, 0.24, '#eeeaf0'],
      [1.16, 0.14, 0.14, 0.26, 0.18, 0.34, '#f2eef4'],
      [-1.16, 0.14, 0.12, 0.26, 0.18, 0.32, '#dcd8e0'],
      [0.72, 0.24, -0.84, 0.24, 0.18, 0.18, '#f7f4f9'],
      [-0.72, 0.22, -0.84, 0.24, 0.17, 0.18, '#e5e1e8'],
      [1.06, 0.34, 0.42, 0.22, 0.14, 0.22, '#fbf9fc'],
      [-1.06, 0.34, 0.44, 0.22, 0.14, 0.2, '#efeaf1'],
    ]
    for (const [x, y, z, rx, ry, rz, c] of boulders) basaltStone(x, y, z, rx, ry, rz, c)
    // Faceted central basalt rock-crest spine on the top deck (low y <= TOP + 0.11, keeping 0.69 m belly daylight!)
    for (const [rx, rz, sw, sh, sd] of [[-0.32, 0, 0.38, 0.1, 0.3], [0.02, 0.06, 0.44, 0.11, 0.34], [0.36, -0.02, 0.36, 0.09, 0.28]]) {
      basaltStone(rx, deck + sh * 0.52, rz, sw * 0.55, sh * 0.65, sd * 0.55, '#e4e0e8')
    }
    ico.dispose()
    const bGeo = new T.BufferGeometry()
    bGeo.setAttribute('position', new T.Float32BufferAttribute(bPts, 3))
    bGeo.setAttribute('color', new T.Float32BufferAttribute(bCols, 3))
    bGeo.setAttribute('uv', new T.Float32BufferAttribute(bUvs, 2))
    bGeo.setIndex(bIdx)
    bGeo.computeVertexNormals()
    const bMesh = new T.Mesh(
      bGeo,
      new T.MeshStandardMaterial({
        map: matTex(m05BasaltBaseUrl, {srgb: true}),
        normalMap: matTex(m05BasaltNormUrl, {srgb: false}),
        normalScale: new T.Vector2(0.75, 0.75),
        roughness: 0.83,
        metalness: 0,
        vertexColors: true,
      }),
    )
    bMesh.position.copy(V(CX, floorY, CZ))
    bMesh.rotation.y = YAW
    bMesh.scale.set(WIDE, 1, -WIDE)
    bMesh.name = 'Radbug · M05 canyon basalt terrace'
    g.add(bMesh)
  }
  const ST = rig(CX, floorY, CZ, YAW, 1, boarding)
  for (let i = 0; i < 2; i++) {
    const edge = front + i * going,
      z = edge + going / 2,
      h = rise * (i + 1)
    ST.K('box', 0, (h - 0.012) / 2, z, 0.52, h - 0.012, going, '#252332')
    ST.K('box', 0, h - 0.006, z, 0.51, 0.012, going, '#171620')
    ST.K('box', 0, h - 0.003, edge + 0.012, 0.52, 0.01, 0.026, LIME)
    ST.K('box', 0, h - 0.023, edge - 0.002, 0.48, 0.014, 0.012, LIME, true)
    for (const dz of [-0.065, 0.065]) ST.K('box', 0, h + 0.001, z + dz, 0.44, 0.003, 0.022, LIME)
  }
  ST.K('box', 0, deck + 0.002, lip + 0.066, 0.5, 0.004, 0.132, '#171620')
  ST.K('box', 0, deck + 0.004, lip + 0.012, 0.5, 0.004, 0.024, LIME)
  // Optional M05 scuffed safety-orange climb-on tread-edge trim strips (0.52 m horizontal repeat, V clamped 0..1, zero logos).
  {
    const trPts = [],
      trUvs = [],
      trIdx = [],
      TR = 0.52
    const trQuad = (verts, uvs) => {
      const base = trPts.length / 3
      for (let i = 0; i < 4; i++) {
        trPts.push(verts[i][0], verts[i][1], -verts[i][2])
        trUvs.push(uvs[i][0], uvs[i][1])
      }
      trIdx.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
    const trBox = (cx, cy, cz, w, h, d, frontMode = true) => {
      const x0 = cx - w * 0.5,
        x1 = cx + w * 0.5,
        y0 = cy - h * 0.5,
        y1 = cy + h * 0.5,
        z0 = cz - d * 0.5,
        z1 = cz + d * 0.5
      const u0 = (x0 + 0.26) / TR,
        u1 = (x1 + 0.26) / TR
      if (frontMode) {
        trQuad([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]])
        trQuad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [[u0, 0.94], [u1, 0.94], [u1, 1], [u0, 1]])
        trQuad([[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], [[u0, 0], [u1, 0], [u1, 0.06], [u0, 0.06]])
      } else {
        trQuad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]])
        trQuad([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[u0, 0], [u1, 0], [u1, 0.08], [u0, 0.08]])
        trQuad([[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], [[u1, 0.92], [u0, 0.92], [u0, 1], [u1, 1]])
      }
      trQuad([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [[u1 - 0.01, 0], [u1, 0], [u1, 1], [u1 - 0.01, 1]])
      trQuad([[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], [[u0, 0], [u0 + 0.01, 0], [u0 + 0.01, 1], [u0, 1]])
    }
    for (let i = 0; i < 3; i++) {
      const edge = front + i * going,
        h = (i + 1) * rise
      trBox(0, h - 0.063, edge - 0.0025, 0.518, 0.042, 0.004, true)
      if (i < 2) trBox(0, h + 0.001, edge + going / 2, 0.44, 0.003, 0.022, false)
    }
    const trGeo = new T.BufferGeometry()
    trGeo.setAttribute('position', new T.Float32BufferAttribute(trPts, 3))
    trGeo.setAttribute('uv', new T.Float32BufferAttribute(trUvs, 2))
    trGeo.setIndex(trIdx)
    trGeo.computeVertexNormals()
    const trMesh = new T.Mesh(
      trGeo,
      new T.MeshStandardMaterial({
        map: matTex(m05TrimBaseUrl, {srgb: true, wrapS: T.RepeatWrapping, wrapT: T.ClampToEdgeWrapping}),
        normalMap: matTex(m05TrimNormUrl, {srgb: false, wrapS: T.RepeatWrapping, wrapT: T.ClampToEdgeWrapping}),
        normalScale: new T.Vector2(0.65, 0.65),
        roughness: 0.62,
        metalness: 0.12,
      }),
    )
    trMesh.position.copy(V(CX, floorY, CZ))
    trMesh.rotation.y = YAW
    trMesh.scale.z = -1
    trMesh.name = 'Radbug · M05 climb-on tread trim'
    g.add(trMesh)
  }
  // Twin handrails seat on the lower tread and the deck. Keep the
  // handhold pitch independent of any subsequent buggy scale changes.
  for (const sx of [-1, 1]) {
    const x = sx * 0.25,
      a = front + 0.06,
      b = lip + 0.045
    for (const [y, z] of [[rise, a], [deck, b]])
      ST.K('post', x, y + 0.012, z, 0.041, 0.032, 0.041, GUN)
    ST.TU([[x, rise, a], [x, 0.68, a], [x, 0.74, a + 0.055], [x, 1.0, b - 0.055], [x, 0.995, b], [x, deck, b]], 0.022, LIME, false, true)
    ST.M([x, 0.41, a], [x, 0.73, b], 0.014, GUN)
    ST.M([x, 0.805, a + 0.145], [x, 0.935, b - 0.145], 0.028, OR)
  }
  const B = rig(CX, TOP, CZ, YAW, BIG, boarding),
    {K, M} = B
  // Rugged faceted wheel-chock rock cradle & heavy steel skid track locking all 4 tyres onto the basalt terrace
  // Heavy steel longitudinal skid channel rails under left (+lz) & right (-lz) tyre tracks (right outer rail breaks cleanly around step notch)
  for (const sz of [-1, 1]) {
    // continuous inboard runner rail
    K('box', 0, 0.028, sz * 0.385, 2.06, 0.056, 0.052, GUN)
    K('box', 0, 0.058, sz * 0.385, 2.04, 0.012, 0.032, STEEL)
    // outboard runner rail (full-length on rear +lz side; split into fore/aft wheel cradles around the aisle-side climb-on notch on -lz side)
    if (sz > 0) {
      K('box', 0, 0.028, 0.735, 2.06, 0.056, 0.052, GUN)
      K('box', 0, 0.058, 0.735, 2.04, 0.012, 0.032, STEEL)
    } else {
      for (const sx of [-1, 1]) {
        K('box', sx * 0.65, 0.028, -0.735, 0.76, 0.056, 0.052, GUN)
        K('box', sx * 0.65, 0.058, -0.735, 0.74, 0.012, 0.032, STEEL)
        K('box', sx * 0.275, 0.04, -0.735, 0.035, 0.065, 0.065, OR) // bolted orange end-cap flanking step notch
      }
    }
    // serrated steel skid cross-cleats under each tyre track & faceted steel/orange end skid bumpers
    for (const cx of [-0.86, -0.66, -0.46, 0.46, 0.66, 0.86]) K('box', cx, 0.012, sz * 0.56, 0.055, 0.024, 0.34, '#3a3c4a')
    for (const ex of [-1, 1]) {
      K('box', ex * 1.03, 0.042, sz * 0.56, 0.055, 0.084, 0.42, GUN)
      K('box', ex * 1.05, 0.046, sz * 0.56, 0.022, 0.056, 0.34, OR)
      for (const dz of [-0.17, 0.17]) K('seed', ex * 1.02, 0.072, sz * 0.56 + dz, 0.024, 0.024, 0.024, STEEL)
    }
  }
  // Heavy bolted cross-ties & faceted central basalt/steel rock-crest spine (low y <= 0.11, keeping 0.69 m belly daylight!)
  for (const cx of [-0.66, 0.66]) {
    K('box', cx, 0.022, 0, 0.11, 0.044, 1.46, GUN)
    K('box', cx, 0.046, 0, 0.07, 0.012, 1.38, '#4f5466')
  }
  K('box', 0, 0.022, 0.165, 0.12, 0.044, 1.17, GUN) // center cross-tie stops cleanly behind step landing
  // Central basalt rock-crest spine stones are batched into 'Radbug · M05 canyon basalt terrace' above.
  // 8 angled faceted wedge wheel-chock pockets (fore & aft of every tyre, hugging R = 0.38 tread cleanly without clipping)
  const chock = (lx, lz, dir) => {
    const cx = lx + dir * 0.28,
      ry = dir > 0 ? 0 : PI
    K('saw', cx, 0.012, lz, 0.2, 0.19, 0.36, GUN, false, 0, ry, 0) // rugged faceted steel wedge chock
    K('saw', cx + dir * 0.012, 0.024, lz, 0.16, 0.15, 0.375, '#3f4354', false, 0, ry, 0) // faceted cheek reinforcement rib
    K('box', cx + dir * 0.096, 0.106, lz, 0.024, 0.15, 0.3, OR) // high-vis hazard-orange outer vertical chock face
    K('box', cx + dir * 0.108, 0.106, lz, 0.012, 0.05, 0.24, LIME) // bright lime alignment stripe
    for (const dz of [-0.185, 0.185]) K('box', cx + dir * 0.04, 0.065, lz + dz, 0.11, 0.1, 0.028, STEEL) // bolted lateral tyre clamp gussets
  }
  // One faceted shell batch for the turned wheel sections and bevelled body panels.
  const pos = [],
    rgb = [],
    idx = [],
    colors = new Map()
  function face(points, tint) {
    const base = pos.length / 3
    if (!colors.has(tint)) colors.set(tint, new T.Color(tint))
    const c = colors.get(tint)
    points.forEach(([x, y, z], i) => {
      pos.push(x, y, -z)
      rgb.push(c.r, c.g, c.b)
      if (i >= 2) idx.push(base, base + i - 1, base + i)
    })
  }
  function bridge(a, b, tint) {
    a.forEach((p, i) => {
      const j = (i + 1) % a.length
      face([p, a[j], b[j], b[i]], tint)
    })
  }
  // Convex outlines in the local panel plane. A narrow highlight follows the lip.
  function panel(outline, project, depth, paint, edge, side) {
    const center = outline.reduce(([a, b], [x, y]) => [a + x / outline.length, b + y / outline.length], [0, 0])
    const ring = (scale, z) => outline.map(([x, y]) => project(x + (center[0] - x) * scale, y + (center[1] - y) * scale, z))
    const back = ring(0, -depth),
      lip = ring(0, -Math.min(0.017, depth * 0.4)),
      front = ring(0.09, 0)
    face(back, side)
    bridge(back, lip, side)
    bridge(lip, front, edge)
    face(front, paint)
  }
  const cobalt = [BL, '#568fff', '#122782'],
    neon = [LIME, '#e8ff70', '#679702'],
    carbon = [GUN, '#57586a', INK]
  const sides = [-1, 1]
  for (const s of sides)
    for (const end of sides) {
      const x = end * 0.66,
        z = s * 0.56
      chock(x, z, 1)
      chock(x, z, -1)
      // Shoulder, sidewall, rolled orange bead and deep inset spoke well.
      const circle = (r, d) =>
        Array.from({length: 18}, (_, i) => {
          const a = (i * PI) / 9
          return [x + r * cos(a), 0.395 + r * sin(a), z + s * d]
        })
      let last = circle(0.244, -0.157)
      face(last, INK)
      for (const [r, d, col] of [
        [0.315, -0.15, INK],
        [0.35, -0.11, '#282733'],
        [0.35, 0.11, '#191821'],
        [0.322, 0.15, '#33313b'],
        [0.26, 0.17, '#26252f'],
        [0.223, 0.165, '#191721'],
        [0.217, 0.174, '#ffad36'],
        [0.192, 0.174, OR],
        [0.18, 0.124, '#b13a08'],
      ]) {
        const next = circle(r, d)
        bridge(last, next, col)
        last = next
      }
      face(last, '#211927')
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3
        K('box', x + 0.12 * cos(a), 0.395 + 0.12 * sin(a), z + s * 0.144, 0.16, 0.049, 0.035, OR, false, 0, 0, a)
      }
      K('post', x, 0.395, z + s * 0.15, 0.072, 0.045, 0.072, OR, false, PI / 2)
      K('post', x, 0.395, z + s * 0.18, 0.047, 0.028, 0.047, INK, false, PI / 2)
      // Stagger the center row by half a lug for the broken knobby silhouette.
      for (let i = 0; i < 15; i++)
        for (const row of [-1, 0, 1]) {
          const a = ((i + (row === 0 ? 0.5 : 0)) * 2 * PI) / 15
          K(
            'box',
            x + 0.352 * cos(a),
            0.395 + 0.352 * sin(a),
            z + row * 0.099,
            0.052,
            0.096,
            0.088,
            row ? '#34313d' : '#282630',
            false,
            0,
            0,
            a,
          )
        }
      // Splayed double wishbones and continuous helical springs.
      for (const h of [0.32, 0.46]) {
        M([end * 0.52, h + 0.04, s * 0.1], [x, h, s * 0.41], 0.032, '#414253')
        M([end * 0.29, h + 0.12, s * 0.17], [x, h, s * 0.41], 0.026, GUN)
      }
      M([x, 0.31, s * 0.384], [x, 0.47, s * 0.384], 0.048, INK)
      const damper = t => [end * (0.7 - 0.09 * t), 0.443 + 0.39 * t, s * (0.372 - 0.132 * t)]
      M(damper(0), damper(1), 0.043, STEEL)
      for (const t of [0, 0.87]) M(damper(t), damper(t + 0.13), 0.069, GUN)
      let previous
      for (let i = 0; i <= 32; i++) {
        const a = (i * PI) / 4,
          [u, h, v] = damper(0.14 + (0.72 * i) / 32)
        const next = Array.from({length: 5}, (_, k) => {
          const b = (k * 2 * PI) / 5,
            r = 0.068 + 0.017 * cos(b)
          return [u + r * cos(a), h + 0.017 * sin(b), v + r * sin(a)]
        })
        if (previous) bridge(previous, next, RED)
        previous = next
      }
    }
  // The low skid and cockpit follow the boxed #6 vehicle. Keep the step side
  // open above the sill and the roof high enough for the upright ride-in seat.
  K('box', 0, 0.445, 0, 1.3, 0.17, 0.42, INK)
  K('box', 0, 0.55, 0, 0.91, 0.08, 0.59, '#383546')
  for (const end of sides) {
    K('box', end * 0.62, 0.64, 0, 0.27, 0.35, 0.33, GUN)
    M([end * 0.61, 0.831, -0.29], [end * 0.61, 0.831, 0.29], 0.05, INK)
  }
  const nose = (u, v, d) => [0.94 + d, v, u]
  panel([[-0.19, 0.77], [0.19, 0.77], [0.13, 0.56], [-0.13, 0.56]], nose, 0.24,...carbon)
  for (let i = 0; i < 3; i++) K('box', 0.946, 0.63 + i * 0.047, 0, 0.017, 0.021, 0.19 + i * 0.029, INK)
  panel(
    [[-0.27, 0.48], [-0.195, 0.592], [0.195, 0.592], [0.27, 0.48], [0.145, 0.294], [-0.145, 0.294]],
    (u, v, d) => [0.999 + d, v, u],
    0.102,
    ...neon,
  )
  panel(
    [[-0.19, 0.51], [-0.16, 0.55], [0.16, 0.55], [0.19, 0.51], [0.15, 0.475], [-0.15, 0.475]],
    (u, v, d) => [1.004 + d, v, u],
    0.02,
    INK,
    '#64800b',
    GUN,
  )
  for (const s of sides) K('box', 1.005, 0.383, s * 0.076, 0.012, 0.091, 0.038, INK, false, s * 0.21)
  // Wedge hood and paired air intakes.
  const hood = (x, z, d) => [x, 1.123 - 0.33 * x + d, z]
  panel([[0.32, -0.24], [0.62, -0.31], [0.944, -0.155], [0.944, 0.155], [0.62, 0.31], [0.32, 0.24]], hood, 0.125,...cobalt)
  panel(
    [[0.405, -0.14], [0.732, -0.108], [0.732, 0.108], [0.405, 0.14]],
    (x, z, d) => hood(x, z, d + 0.031),
    0.042,
    ...cobalt,
  )
  for (const x of [0.49, 0.61]) K('box', x, 1.159 - 0.33 * x, 0, 0.056, 0.014, 0.186, INK, false, 0, 0, -0.32)
  for (const s of sides) {
    const flank = (x, y, d) => [x, y, s * (0.338 + d)]
    const vent = (x, y, d) => [x, y, s * (0.343 + d)]
    const top = s > 0 ? 0.89 : 0.66
    panel([[-0.56, top + 0.065], [-0.51, top + 0.125], [0.16, top], [0.252, 0.54], [0.21, 0.489], [-0.266, 0.489]], flank, 0.066,...cobalt)
    for (const x of [-0.25, -0.105, 0.04]) {
      const a = s > 0 ? 0.2 : 0.08
      panel([[x, 0.549], [x + 0.08, 0.549], [x + 0.08 - a * 0.53, 0.549 + a], [x - a * 0.53, 0.549 + a]], vent, 0.026, INK, '#152c88', GUN)
    }
    panel(
      [[-0.915, 0.822], [-0.85, 0.964], [-0.57, 0.992], [-0.439, 0.895], [-0.52, 0.817]],
      (x, y, d) => [x, y, s * (0.445 + d)],
      0.22,
      ...neon,
    )
    panel(
      [[0.398, 0.86], [0.436, 0.99], [0.59, 1.003], [0.826, 0.873], [0.72, 0.84]],
      (x, y, d) => [x, y, s * (0.398 + d)],
      0.229,
      ...cobalt,
    )
    K('box', 0.76, 0.907, s * 0.289, 0.072, 0.084, 0.159, GUN, false, 0, 0, -0.5)
    for (const offset of [-0.032, 0.032]) K('round', 0.794, 0.914, s * (0.289 + offset), 0.033, 0.033, 0.032, '#fff2ae', true)
    K('box', -0.821, 0.82, s * 0.15, 0.06, 0.09, 0.19, RED, true)
    // Raked A pillars and triangular rear braces, dark joints over bright tubing.
    const a = [0.39, 0.945, s * 0.277],
      b = [0.096, 1.563, s * 0.244],
      c = [-0.39, 1.563, s * 0.244],
      d = [-0.74, 0.927, s * 0.286]
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, d],
      [c, [-0.38, 0.883, s * 0.29]],
      [d, [-0.36, 0.52, s * 0.26]],
      [a, [0.275, 0.52, s * 0.26]],
    ])
      M(p, q, 0.037, '#515361')
    for (const p of [a, b, c, d]) K('round', ...p, 0.055, 0.055, 0.055, INK)
    K('box', -0.268, 0.855, s * 0.182, 0.135, 0.409, 0.073, GUN, false, 0, 0, 0.145)
    M([0.18, 0.587, s * 0.19], [0.13, 0.918, s * 0.19], 0.018, STEEL)
    K('round', 0.13, 0.948, s * 0.19, 0.04, 0.059, 0.04, OR)
  }
  K('box', -0.122, 0.642, 0, 0.37, 0.104, 0.398, INK)
  panel(
    [[-0.179, 0.702], [-0.17, 1.082], [-0.108, 1.21], [0.108, 1.21], [0.17, 1.082], [0.179, 0.702]],
    (u, v, d) => [-0.213 - 0.16 * (v - 0.702) + d, v, u],
    0.104,
    ...carbon,
  )
  K('box', 0.338, 0.858, 0, 0.154, 0.196, 0.475, INK)
  K('box', 0.258, 0.901, 0, 0.023, 0.068, 0.19, '#2fd8f2', true)
  M([0.323, 0.849, 0], [0.157, 1.028, 0], 0.025, STEEL)
  K('band', 0.147, 1.035, 0, 0.125, 0.125, 0.49, INK, false, 0, PI / 2, 0.49)
  M([0.147, 1.035, -0.12], [0.147, 1.035, 0.12], 0.015, GUN)
  K('round', 0.147, 1.035, 0, 0.04, 0.04, 0.04, LIME)
  for (const x of [0.096, -0.39]) M([x, 1.563, -0.244], [x, 1.563, 0.244], 0.035, GUN)
  panel(
    [[-0.427, -0.14], [0.14, -0.14], [0.14, 0.14], [-0.427, 0.14]],
    (x, z, d) => [x, 1.625 + d, z],
    0.062,
    ...neon,
  )
  for (const x of [0.09, -0.376]) for (const s of sides) K('post', x, 1.629, s * 0.095, 0.019, 0.015, 0.019, GUN)
  for (const s of sides) {
    K('post', 0.17, 1.5, s * 0.13, 0.085, 0.08, 0.085, '#17151f', false, 0, 0, PI / 2)
    K('post', 0.215, 1.5, s * 0.13, 0.066, 0.02, 0.066, '#ffb52e', true, 0, 0, PI / 2)
  }
  const shell = new T.BufferGeometry()
  shell.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  shell.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  shell.setIndex(idx)
  shell.computeVertexNormals()
  const crawler = new T.Mesh(
    shell,
    new T.MeshStandardMaterial({vertexColors: true, flatShading: true, side: T.DoubleSide, roughness: 0.54}),
  )
  crawler.position.copy(V(CX, TOP, CZ))
  crawler.rotation.y = YAW
  crawler.scale.set(BIG, BIG, -BIG)
  crawler.name = 'Radbug · #6 Remote stunt buggy'
  g.add(crawler)
  const GL = rig(CX, floorY, CZ, YAW, WIDE, boarding)
  for (const sz of [-1, 1]) GL.K('box', 0, 0.03, sz * 0.8 + 0.125, 2.34, 0.025, 0.03, '#3ad0ff', true)
  for (const sx of [-1, 1]) GL.K('box', sx * 1.16, 0.03, 0.125, 0.03, 0.025, 1.6, '#3ad0ff', true)
  // The remote: its own tray in front, seated flush at y = 0 and tilted toward the guest
  const R = rig(32.9, 0, 75.7, -0.45, 1.35),
    RK = R.K
  RK('box', 0, 0.058, 0, 0.82, 0.116, 0.62, '#17151f')
  RK('box', 0, 0.118, 0, 0.8, 0.024, 0.6, BL)
  RK('box', 0, 0.135, 0, 0.765, 0.015, 0.565, '#111026')
  RK('round', 0, 0.14, 0, 0.36, 0.07, 0.26, '#17151f')
  RK('round', 0, 0.18, 0, 0.2, 0.04, 0.18, '#2349e8')
  RK('box', -0.02, 0.206, 0, 0.05, 0.012, 0.14, '#2fd8f2', true) // glowing remote telemetry LED bar
  for (const sx of [-1, 1]) {
    RK('round', -0.13, 0.174, sx * 0.17, 0.198, 0.067, 0.089, INK, false, 0, sx * 0.28)
    RK('post', 0.1, 0.19, sx * 0.15, 0.096, 0.068, 0.096, BL)
    RK('post', 0.1, 0.23, sx * 0.15, 0.075, 0.03, 0.075, OR)
    RK('post', 0.1, 0.265, sx * 0.15, 0.045, 0.03, 0.045, '#17151f')
    RK('box', -0.22, 0.18, sx * 0.2, 0.06, 0.04, 0.2, LIME, false, sx * 0.5)
    RK('post', -0.08, 0.215, sx * 0.07, 0.014, 0.03, 0.014, STEEL) // micro toggle switches
  }
  RK('box', 0.2, 0.22, 0, 0.04, 0.04, 0.18, LIME)
  // header board: the rainbow RADBUG on a black bar, at the back wall of the stage
  const bd = rig(35.5, 0, 80.9, 0, 1)
  bd.K('box', 0, 3.1, 0, 3.8, 0.2, 0.1, '#171720')
  canyonMark(g, bd, radbugMark, 3.75, -0.09, 3.46)
  bd.K('box', 0, 3.75, 0, 3.6, 1.1, 0.08, '#171720')
  bd.K('box', 0, 2.1, 0, 3.6, 4.2, 0.06, '#3a2760')
  for (const sx of [-1, 1])
    for (let i = 0; i < 5; i++) bd.K('post', sx * 1.75, 1.5 - i * 0.4 + 0.4, -0.1, 0.2, 0.14, 0.2, '#1b1a20', false, PI / 2)
  // The nameplate ends west of the stair approach.
  const sg = rig(33.58, 0, 77.35, 0, 1)
  sg.K('box', 0, 0.196, 0.04, 2.12, 0.24, 0.06, '#171720')
  ctx.sign('Radbug  ·  Remote stunt buggy', 33.58, 0.2, 77.33, 2.04, 0.2, '#171720', 0, '#b8ff2a')
}
