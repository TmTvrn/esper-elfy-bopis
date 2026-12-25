// Grin Theatre — the little backstage room (wings) behind the guardian's ring:
// fully enclosed dark timber walls/floor/ceiling (zero sky blue left), warm glowing back doorway,
// hanging WINGS sign, two flat-shaded warm lamps, spare green-iris eye in brass egg cup on shelf,
// two old trunks with straps & corners, left steps, costume rack, knee-tall spare tooth, and rolled backdrop.
import {Set3, T, block, slab, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, IRON, VELVET, TOOTH, BULB, VIOLET, WOOD, PLEAT} from './looks.mjs'
import {addWingsSign} from './wings/sign.mjs'

export const ready = true

const GREEN_IRIS = {a: '#2ca858', b: '#0d4622', c: '#86f2a4', wear: 0}
const PUPIL_DARK = {a: '#0c0810', b: '#040206', wear: 0}
const BACK_WOOD = {...WOOD, a: '#52301c', b: '#221008', c: '#725036'}

/** Add one flat-shaded hanging enamel lamp with its warm glowing bulb at exact `bulbAt`. */
function addFlatLamp(s, {bulbAt, ceilY = 4.98}) {
  const [x, y, z] = bulbAt
  s.add('steel', tube([[x, y + 0.14, z], [x, ceilY, z]], 0.015, {n: 6, steps: 2}), IRON)
  s.add('brass', ring(0.05, 0.016, {n: 10, m: 5}), {at: [x, ceilY - 0.02, z], turn: [PI / 2, 0, 0], ...GOLD})

  const shade = turned(
    [
      [0.02, 0.16],
      [0.075, 0.14],
      [0.095, 0.095],
      [0.24, 0.055],
      [0.36, 0.015],
      [0.37, 0.0],
      [0.34, -0.01],
      [0.21, 0.035],
      [0.06, 0.08],
      [0.0, 0.08],
    ],
    16,
  )
  s.add('brass', shade, {at: [x, y, z], ...DARK_GOLD})
  s.add('brass', turned([[0, 0.04], [0.045, 0.04], [0.04, 0.11], [0, 0.11]], 10), {at: [x, y, z], ...GOLD})
  s.add('lamp', ball(0.075, 2), {at: [x, y, z], ...BULB})
}

/** Add one vintage backstage steamer trunk with leather/dark-gold straps and brass corners. */
function addTrunk(s, {at, size = [0.85, 0.48, 0.56], turnY = 0}) {
  const [x, y, z] = at
  const [w, h, d] = size
  s.add('wood', block(w, h, d, 0.022), {at: [x, y + h * 0.5, z], turn: [0, turnY, 0], along: 'x', ...WOOD})
  const c = Math.cos(turnY), sn = Math.sin(turnY)
  const toW = (lx, ly, lz) => [x + lx * c + lz * sn, y + ly, z - lx * sn + lz * c]
  for (const sx of [-w * 0.28, w * 0.28]) {
    s.add('brass', block(0.055, h + 0.02, d + 0.024, 0.008), {
      at: toW(sx, h * 0.5, 0),
      turn: [0, turnY, 0],
      ...DARK_GOLD,
    })
  }
  for (const sx of [-1, 1]) {
    for (const sy of [0.05, h - 0.05]) {
      for (const sz of [-1, 1]) {
        s.add('brass', block(0.09, 0.09, 0.09, 0.01), {
          at: toW(sx * (w * 0.5 - 0.03), sy, sz * (d * 0.5 - 0.03)),
          turn: [0, turnY, 0],
          ...GOLD,
        })
      }
    }
  }
  s.add('brass', block(0.11, 0.10, 0.04, 0.008), {
    at: toW(0, h * 0.68, d * 0.5 + 0.01),
    turn: [0, turnY, 0],
    ...GOLD,
  })
}

/** Warm golden-amber backstage glimmer plane behind the open back doorway. */
function makeDoorGlimmer(cx) {
  const geo = new T.PlaneGeometry(2.4, 3.6, 1, 1)
  const mat = new T.ShaderMaterial({
    uniforms: {},
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - vec2(0.5, 0.52)) * vec2(1.35, 1.15);
        float d = dot(p, p);
        float g = exp(-d * 1.75);
        vec3 col = mix(vec3(0.24, 0.10, 0.04), vec3(1.0, 0.72, 0.30), g);
        gl_FragColor = vec4(col * (0.48 + 0.92 * g), 1.0);
      }
    `,
  })
  const m = new T.Mesh(geo, mat)
  m.position.set(cx, 1.72, -15.65)
  return m
}

export function build() {
  const s = new Set3('wings')

  // ---------------------------------------------------------------------------
  // 1. FULLY ENCLOSED DARK TIMBER ROOM (x -11..-5.4, z -10.7..-14.5, y 0..5.1)
  // ---------------------------------------------------------------------------
  const xL = -11.05, xR = -5.35, zF = -10.1, zB = -14.5, yCeil = 5.05

  // Floorboards (along z, extending cleanly under the ring threshold)
  const nBoards = 10
  const bw = (xR - xL + 0.4) / nBoards
  for (let i = 0; i < nBoards; i++) {
    s.add('wood', block(bw - 0.012, 0.12, zF - zB + 0.8, 0.01), {
      at: [xL - 0.2 + (i + 0.5) * bw, -0.06, (zF + zB) * 0.5],
      along: 'z',
      ...WOOD,
    })
  }

  // Ceiling planks + 3 heavy timber cross-beams
  s.add('wood', block(xR - xL + 0.6, 0.16, zF - zB + 1.0, 0.015), {
    at: [(xL + xR) * 0.5, yCeil + 0.08, (zF + zB) * 0.5],
    along: 'z',
    ...WOOD,
  })
  for (const bz of [-11.1, -12.6, -14.1]) {
    s.add('wood', block(xR - xL + 0.2, 0.24, 0.26, 0.018), {
      at: [(xL + xR) * 0.5, yCeil - 0.10, bz],
      along: 'x',
      ...WOOD,
    })
  }

  // Left & right dark timber walls with vertical stiles & wainscot rail
  s.add('wood', block(0.18, yCeil + 0.4, zF - zB + 0.8, 0.012), {
    at: [xL - 0.08, yCeil * 0.5, (zF + zB) * 0.5],
    along: 'z',
    ...BACK_WOOD,
  })
  s.add('wood', block(0.18, yCeil + 0.4, zF - zB + 0.8, 0.012), {
    at: [xR + 0.08, yCeil * 0.5, (zF + zB) * 0.5],
    along: 'z',
    ...BACK_WOOD,
  })
  for (let i = 0; i < 5; i++) {
    const pz = zF - 0.4 - i * 0.95
    s.add('wood', block(0.08, yCeil, 0.16, 0.012), {at: [xL + 0.03, yCeil * 0.5, pz], along: 'z', ...WOOD})
    s.add('wood', block(0.08, yCeil, 0.16, 0.012), {at: [xR - 0.03, yCeil * 0.5, pz], along: 'z', ...WOOD})
  }
  s.add('wood', block(0.08, 0.14, zF - zB + 0.4, 0.012), {at: [xL + 0.04, 1.15, (zF + zB) * 0.5], along: 'z', ...WOOD})
  s.add('wood', block(0.08, 0.14, zF - zB + 0.4, 0.012), {at: [xR - 0.04, 1.15, (zF + zB) * 0.5], along: 'z', ...WOOD})

  // Back wall (z = -14.5) with a warm-lit backstage doorway centered in the ring sightline (x = -10.5..-8.95)
  const dL = -10.50, dR = -8.95, dTop = 3.15
  const dMid = (dL + dR) * 0.5
  s.add('wood', block(dL - xL + 0.3, yCeil + 0.4, 0.20, 0.014), {
    at: [(xL + dL) * 0.5 - 0.1, yCeil * 0.5, zB],
    along: 'x',
    ...BACK_WOOD,
  })
  s.add('wood', block(xR - dR + 0.3, yCeil + 0.4, 0.20, 0.014), {
    at: [(dR + xR) * 0.5 + 0.1, yCeil * 0.5, zB],
    along: 'x',
    ...BACK_WOOD,
  })
  s.add('wood', block(dR - dL + 0.2, yCeil - dTop + 0.3, 0.20, 0.014), {
    at: [dMid, (dTop + yCeil) * 0.5 + 0.1, zB],
    along: 'x',
    ...BACK_WOOD,
  })
  s.add('wood', block(0.16, dTop + 0.12, 0.28, 0.015), {at: [dL, dTop * 0.5, zB + 0.04], along: 'x', ...WOOD})
  s.add('wood', block(0.16, dTop + 0.12, 0.28, 0.015), {at: [dR, dTop * 0.5, zB + 0.04], along: 'x', ...WOOD})
  s.add('wood', block(dR - dL + 0.32, 0.18, 0.30, 0.015), {at: [dMid, dTop + 0.06, zB + 0.04], along: 'x', ...WOOD})

  // Enclosed warm backstage alcove behind the doorway so zero sky leaks through
  s.add('wood', block(0.16, 3.8, 1.6, 0.01), {at: [dL - 0.35, 1.9, zB - 0.7], along: 'z', ...BACK_WOOD})
  s.add('wood', block(0.16, 3.8, 1.6, 0.01), {at: [dR + 0.35, 1.9, zB - 0.7], along: 'z', ...BACK_WOOD})
  s.add('wood', block(2.6, 0.16, 1.6, 0.01), {at: [dMid, 3.6, zB - 0.7], along: 'x', ...BACK_WOOD})
  s.add('wood', block(2.6, 0.14, 1.6, 0.01), {at: [dMid, -0.07, zB - 0.7], along: 'z', ...WOOD})
  s.own(makeDoorGlimmer(dMid))
  // Hanging crimson velvet backstage curtain peeking inside the right side of the doorway
  s.add('velvet', block(0.42, dTop - 0.08, 0.10, 0.03), {
    at: [dR - 0.22, dTop * 0.5, zB - 0.22],
    smooth: 40,
    ...VELVET,
  })

  // Front sealing baffles around the outer ring perimeter (keeps x -9.0..-5.7 up to y 4.5 open!)
  s.add('wood', block(2.1, 5.4, 0.16, 0.01), {at: [-10.2, 2.6, -10.12], along: 'x', ...BACK_WOOD})
  s.add('wood', block(1.2, 5.4, 0.16, 0.01), {at: [-5.1, 2.6, -10.12], along: 'x', ...BACK_WOOD})
  s.add('wood', block(6.0, 1.2, 0.16, 0.01), {at: [-7.6, 5.1, -10.12], along: 'x', ...BACK_WOOD})

  // ---------------------------------------------------------------------------
  // 2. HANGING WINGS SIGN at [-8.02, 2.64, -10.9], 1.3 wide × 0.6 high
  // ---------------------------------------------------------------------------
  addWingsSign(s, {at: [-8.02, 2.64, -10.9], ceilY: yCeil - 0.1})

  // ---------------------------------------------------------------------------
  // 3. TWO FLAT-SHADED LAMPS with bulbs at EXACT measured coordinates
  // ---------------------------------------------------------------------------
  addFlatLamp(s, {bulbAt: [-10.02, 3.82, -12.4], ceilY: yCeil - 0.05})
  addFlatLamp(s, {bulbAt: [-8.17, 3.41, -12.4], ceilY: yCeil - 0.05})

  // ---------------------------------------------------------------------------
  // 4. RIGHT SIDE PROPS: Shelf with spare green-iris eye in brass egg cup at [-7.6, 2.43, -12.4]
  //    + two old trunks with straps & corners below (keeping x -8.9..-5.9 up to y 2.3 free!)
  // ---------------------------------------------------------------------------
  const ex = -7.60, ey = 2.43, ez = -12.40
  s.add('wood', block(2.45, 0.065, 0.42, 0.012), {at: [-6.58, 2.34, ez], along: 'x', ...WOOD})
  for (const bx of [-7.75, -6.15]) {
    s.add('steel', block(0.045, 0.035, 0.36, 0.006), {at: [bx, 2.295, ez], ...IRON})
    s.add('steel', ring(0.075, 0.014, {n: 10, m: 4, arc: PI * 1.25}), {
      at: [bx, 2.22, ez - 0.04],
      turn: [0, PI / 2, 0.4],
      ...IRON,
    })
  }
  const cup = turned(
    [
      [0.0, 0.0],
      [0.105, 0.0],
      [0.11, 0.022],
      [0.075, 0.042],
      [0.045, 0.068],
      [0.052, 0.095],
      [0.105, 0.13],
      [0.132, 0.185],
      [0.142, 0.20],
      [0.125, 0.20],
      [0.08, 0.135],
      [0.0, 0.12],
    ],
    14,
  )
  s.add('brass', cup, {at: [ex, 2.37, ez], ...GOLD})

  const eyeCenter = [ex, ey + 0.22, ez]
  s.add('ivory', ball(0.175, 2), {at: eyeCenter, smooth: 80, ...TOOTH})
  const irisGeo = ball(0.098, 2)
  irisGeo.scale(1.0, 1.0, 0.35)
  s.add('eye', irisGeo, {at: [eyeCenter[0] + 0.04, eyeCenter[1], eyeCenter[2] + 0.155], turn: [0, 0.25, 0], smooth: 60, ...GREEN_IRIS})
  const pupilGeo = ball(0.048, 1)
  pupilGeo.scale(1.0, 1.0, 0.35)
  s.add('eye', pupilGeo, {at: [eyeCenter[0] + 0.046, eyeCenter[1], eyeCenter[2] + 0.176], turn: [0, 0.25, 0], smooth: 60, ...PUPIL_DARK})

  s.add('cloth', block(0.18, 0.045, 0.14, 0.015), {at: [ex + 0.28, 2.395, ez + 0.03], turn: [0, 0.18, 0], ...PLEAT})
  s.add('brass', turned([[0, 0], [0.045, 0], [0.045, 0.08], [0.02, 0.12], [0.008, 0.19], [0, 0.19]], 10), {
    at: [ex + 0.44, 2.37, ez - 0.02],
    ...GOLD,
  })

  // Two old trunks with straps & corners stacked along the right wall (outside walkway!)
  addTrunk(s, {at: [-5.68, 0.0, -12.35], size: [0.56, 0.48, 0.92], turnY: 0.08})
  addTrunk(s, {at: [-5.66, 0.48, -12.40], size: [0.48, 0.40, 0.76], turnY: -0.14})

  // ---------------------------------------------------------------------------
  // 5. LEFT SIDE PROPS (x = -10.9..-9.1, completely outside walkway x -8.9..-5.9!):
  //    wooden steps, costume rack with 3 small tailored costumes, knee-tall spare tooth, rolled backdrop.
  // ---------------------------------------------------------------------------
  for (let i = 0; i < 3; i++) {
    s.add('wood', block(0.88, 0.22, 0.34, 0.012), {
      at: [-10.35, 0.11 + i * 0.22, -11.45 - i * 0.32],
      along: 'x',
      ...WOOD,
    })
  }
  s.add('wood', block(0.08, 1.15, 0.08, 0.01), {at: [-9.92, 0.58, -11.35], along: 'x', ...WOOD})

  // Costume rack tucked against the left wall (z = -12.8..-13.9, x = -10.65) so back doorway stays wide open!
  const rz0 = -12.65, rz1 = -13.95, rx = -10.55, ry = 1.95
  s.add('steel', tube([[rx, 0, rz0], [rx, ry, rz0]], 0.024, {n: 6, steps: 2}), IRON)
  s.add('steel', tube([[rx, 0, rz1], [rx, ry, rz1]], 0.024, {n: 6, steps: 2}), IRON)
  s.add('steel', tube([[rx, ry, rz0 + 0.06], [rx, ry, rz1 - 0.06]], 0.024, {n: 6, steps: 2}), IRON)
  const cloakGeo = slab(
    [
      [-0.07, 0.0],
      [0.07, 0.0],
      [0.17, -0.10],
      [0.14, -0.36],
      [0.21, -0.88],
      [-0.21, -0.88],
      [-0.14, -0.36],
      [-0.17, -0.10],
    ],
    0.09,
    0.022,
  )
  const costumes = [
    {z: -12.90, mat: 'velvet', look: VELVET},
    {z: -13.30, mat: 'enamel', look: VIOLET},
    {z: -13.70, mat: 'cloth', look: PLEAT},
  ]
  for (const c of costumes) {
    s.add('brass', ring(0.032, 0.008, {n: 8, m: 4}), {at: [rx, ry - 0.03, c.z], turn: [0, PI / 2, 0], ...GOLD})
    s.add(c.mat, cloakGeo, {
      at: [rx + 0.02, ry - 0.06, c.z],
      turn: [0, PI / 2 + 0.14, 0.04],
      smooth: 40,
      ...c.look,
    })
  }

  // Knee-tall spare tooth (~0.56 m tall) leaning against the left wall
  const toothGeo = turned(
    [
      [0.0, 0.0],
      [0.03, 0.04],
      [0.085, 0.18],
      [0.145, 0.38],
      [0.15, 0.48],
      [0.11, 0.55],
      [0.0, 0.56],
    ],
    12,
  )
  s.add('ivory', toothGeo, {at: [-9.55, 0.0, -11.95], turn: [0.16, 0.35, -0.22], smooth: 80, ...TOOTH})

  // Rolled painted backdrop leaning in the left-back corner
  const rollGeo = turned(
    [
      [0.0, 0.0],
      [0.11, 0.0],
      [0.11, 1.85],
      [0.0, 1.85],
    ],
    12,
  )
  s.add('cloth', rollGeo, {at: [-10.72, 0.0, -12.25], turn: [0.06, 0, -0.10], ...PLEAT})
  s.add('brass', ring(0.115, 0.014, {n: 12, m: 5}), {at: [-10.63, 0.92, -12.20], turn: [PI / 2, 0, -0.10], ...GOLD})

  return {group: s.finish()}
}
