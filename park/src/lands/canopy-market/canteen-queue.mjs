// Queue, order kiosk, pickup table, sandwich boards, tray return and night glow of the Sky Canteen.
import * as T from 'three'
import {ctx, sin} from '../../core/scene-context.mjs'
import bunModArt from '../../../assets/materials/sky-canteen/m03-brioche-strip-mod-512x128.webp?inline'
import bunRoughArt from '../../../assets/materials/sky-canteen/m03-brioche-roughness-512x128.webp?inline'
import bunNormalArt from '../../../assets/materials/sky-canteen/m03-brioche-normal-gl-512x128.png?inline'
import {randomAt} from '../../core/random.mjs'
import {requestRedraw} from '../../core/redraw.mjs'

export function buildQueueAndPickup(kit) {
  const {
    box,
    beam,
    B,
    S,
    rod,
    F,
    loader,
    stackPos,
    stackRGB,
    stackIndex,
    stackUV,
    bunPos,
    bunRGB,
    bunIndex,
    bunUV,
    bunSize,
    burger,
    PLUM,
    Y,
    INK,
    INK2,
    LIME,
    PINK,
    CYAN,
    CREAM,
    ORANGE,
    CHEESE,
    LEAF,
    RED,
    WAFFLE,
    JLILAC,
    RUBY,
  } = kit
  // =========================================================================================================
  {
    // stanchions with pink rope along the east edge of the lane, open from the wall to z 2.6 and from z 7.4 to the oven, so people walk on with their tray to the tables
    const posts = []
    for (let z = 2.6; z <= 7.5; z += 1.6) posts.push(z)
    posts.forEach(z => {
      S('post', -16.05, 0.0035, z, 0.145, 0.007, 0.145, '#36152f') // painted floor contact shadow
      S('post', -16.05, 0.024, z, 0.112, 0.034, 0.112, INK2) // weighted stanchion base disc
      S('post', -16.05, 0.048, z, 0.058, 0.018, 0.058, '#c8d6de') // chrome base collar
      rod(-16.05, z, 0, 0.95, 0.03, INK2)
      S('post', -16.05, 0.876, z, 0.042, 0.024, 0.042, '#f2c155') // brass rope collar
      S('post', -16.05, 0.922, z, 0.046, 0.022, 0.046, '#d8e3e8') // chrome finial neck ring
      S('seed', -16.05, 0.99, z, 0.084, 0.084, 0.084, PINK)
    })
    for (let i = 1; i < posts.length; i++)
      for (let k = 0; k < 4; k++) {
        const point = t => [-16.05, Y + 0.876 - 0.063 * sin(t * Math.PI), posts[i - 1] + 1.6 * t]
        beam(point(k / 4), point((k + 1) / 4), 0.022, PINK, true)
      }
    // sandwich boards (A-frames, faces to north and south so the queue reads them head-on)
    // the legs lean 0.18 rad but the face plate hung flat at 0.15 m, so the lower half of the face sat inside the board and the
    // sub-line (v .28, 0.11 m tall) showed only as a thin white bar at cart eye. The lean is now 0.06 rad, the face stands 0.17 m out (clear of the board
    // at every height) and the sub-line is one or two lines, 0.12 m each at v .30 / .18, so it reads at cart eye. Footprint (0.62 x 0.24) is unchanged.
    function aframe(x, z, c, head, sub, kind) {
      const lines = Array.isArray(sub) ? sub : [sub]
      B(x - 0.34, x + 0.34, 0, 0.007, z - 0.21, z + 0.21, '#36152f') // painted floor contact shadow
      S('box', x, 1.062, z, 0.64, 0.045, 0.24, PINK) // sculpted pink top hinge cap
      B(x - 0.26, x + 0.26, 0.16, 0.19, z - 0.13, z + 0.13, INK2) // lower stay bar between legs
      for (const s of [-1, 1]) {
        S('box', x, 0.55, z + s * 0.12, 0.62, 1.0, 0.04, INK2, false, s * 0.06, 0, 0)
        const f = F(s > 0 ? 'n' : 's', x, 0, z + s * 0.17)
        f.q('box', 0, 0.58, 0.0, 0.56, 0.92, 0.03, c, false, 0)
        for (const e of [-1, 1]) f.q('box', e * 0.29, 0.58, 0.004, 0.024, 0.94, 0.036, PINK) // crisp outer edge rails (clear of text)
        f.text(head, 0, 0.9, 0.02, 0.5, 0.16, INK, CREAM)
        lines.forEach((t, i) => f.text(t, 0, lines.length > 1 ? 0.3 - i * 0.13 : 0.24, 0.02, 0.5, 0.12, CREAM, INK))
        if (kind === 'stack') burger(x, 0.4, z + s * 0.19, 0.186)
        if (kind === 'melt') {
          S('spire', x, 0.45, z + s * 0.19, 0.045, 0.18, 0.045, WAFFLE, false, Math.PI)
          S('seed', x, 0.62, z + s * 0.19, 0.07, 0.07, 0.07, CREAM)
          S('seed', x, 0.72, z + s * 0.19, 0.03, 0.03, 0.03, RUBY, true)
        }
        if (kind === 'jelly') {
          S('flute', x, 0.5, z + s * 0.19, 0.05, 0.17, 0.05, '#ffc2dc')
          S('box', x + 0.1, 0.43, z + s * 0.19, 0.08, 0.08, 0.08, RUBY, false, 0.4, 0.7, 0.3)
        }
      }
    }
    aframe(-16.9, 11.2, INK, 'DRIPBURGER', 'HOUSE STACKS', 'stack')
    aframe(-15.38, 5.2, JLILAC, 'JELLY MILK', ['PUDDING', 'GUMMY  CUP'], 'jelly')
    aframe(-15.38, 3.2, RED, 'MELT HOUSE', ['SCOOPS THAT', 'HIT HOME'], 'melt')
    // order kiosk header (L4/E at x -15.3..-14.7, z 1.5..2.5, h 1.8)
    B(-15.38, -14.62, 0, 0.007, 1.42, 2.58, '#36152f') // painted floor contact shadow
    B(-15.32, -14.68, 1.8, 2.05, 1.45, 2.55, INK)
    for (const [f, x] of [['w', -15.33], ['e', -14.67]]) {
      const k = F(f, x, 0, 2.0)
      k.text('ORDER HERE', 0, 1.93, 0.01, 0.95, 0.2, PINK, CREAM)
    }
    B(-15.3, -14.7, 1.2, 1.5, 1.53, 2.5, INK2)
    B(-15.31, -15.27, 1.25, 1.45, 1.55, 2.45, CYAN, true) // tablet face toward the lane
    // Allergen / ingredients cue at the order point, on both faces of the kiosk pedestal (lane side and dining side), below the tablet, in the
    // cream-on-ink sign style the counters use. Plain wording only: guests ask staff, no dietary claims.
    for (const [f, x] of [['w', -15.33], ['e', -14.67]]) {
      const k = F(f, x, 0, 2.0)
      k.q('box', 0, 0.98, 0, 0.84, 0.36, 0.02, LIME)
      k.text('ASK ABOUT', 0, 1.06, 0.012, 0.76, 0.14, CREAM, INK)
      k.text('INGREDIENTS', 0, 0.9, 0.012, 0.76, 0.14, CREAM, INK)
    }
    // pickup (the L4/I table at x -15.45..-14.55, z 10.25..11.95): separate from ordering. The old two-post gantry
    // (a 2.4 m wide header at 2.5..2.75 m with orange ready lights on its east face) stood in the sightline from the dining edge to the
    // Dripburger wordmark. It is now a single-post blade at the north end of the table (z 10.15; a post at z 7.9 split the wordmark in the dining-edge view), 1 m across and edge-on from the east, so it
    // reads from the lane (both faces, north and south) and from the Loop but hides nothing behind it. Bags lie flat at 0.9..1.0 m.
    rod(-15.0, 10.15, 0, 2.2, 0.04, INK)
    B(-15.5, -14.5, 2.19, 2.81, 10.12, 10.18, INK) // the blade, 0.06 m thick, edge-on from the east
    for (const f of ['s', 'n']) {
      const k = F(f, -15.0, 0, 10.15)
      k.text('PICKUP', 0, 2.65, 0.035, 0.92, 0.26, LIME, INK)
      for (let i = -1; i <= 1; i++) k.q('box', i * 0.3, 2.36, 0.04, 0.2, 0.1, 0.02, ORANGE, true) // ready lights, now on the blade
    }
    // the pickup table is at z 10.25..11.95, so the bags follow it
    for (let i = 0; i < 4; i++) {
      const z = 10.45 + i * 0.38
      B(-15.25, -14.95, 0.9, 0.96, z, z + 0.3, i % 2 ? CREAM : '#ffe6f0')
      B(-15.25, -14.95, 0.96, 0.99, z, z + 0.3, LIME)
    }
    S('seed', -15.0, 0.97, 11.8, 0.07, 0.05, 0.07, LEAF, true)
    // tray-slide on the east side toward DIN with a "now serving" board visible from the tables
    // Hung from the ceiling: it used to stand on two posts at 2.15..2.65 m, right in the sightline from the
    // dining edge to the Dripburger wordmark. Now 3.75..4.3 m, double-sided, on two short ceiling rods; nothing below 3.7 m remains here.
    for (const [f, x] of [['e', -14.1], ['w', -14.1]]) {
      const ns = F(f, x, 0, 9.0)
      ns.q('box', 0, 4.02, 0, 1.5, 0.56, 0.05, INK)
      ns.text('NOW SERVING', 0, 4.02, 0.04, 1.36, 0.3, INK, LIME)
    }
    rod(-14.1, 8.35, 4.25, 4.78, 0.025, INK2)
    rod(-14.1, 9.65, 4.25, 4.78, 0.025, INK2)
    // Set the mount slightly west to frame the whole pendant from the order rail.
    const SZ = 10.92,
      SX = -17.04
    burger(SX, 2.95, SZ, 0.905, true)
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(stackPos, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(stackRGB, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(stackUV, 2))
    geometry.setIndex(stackIndex)
    const stacks = new T.Mesh(geometry, new T.MeshBasicMaterial({vertexColors: true}))
    stacks.name = 'Dripburger · pendant and samples'
    ctx.groups.burger1.add(stacks)
    // M03 Sky Canteen pendant: isolated upper molded amber bun dome (1.81 m across, 0.616 m rise, 5.69 m wrap, 9 profile steps).
    const bunGeo = new T.BufferGeometry()
    bunGeo.setAttribute('position', new T.Float32BufferAttribute(bunPos, 3))
    bunGeo.setAttribute('color', new T.Float32BufferAttribute(bunRGB, 3))
    bunGeo.setAttribute('uv', new T.Float32BufferAttribute(bunUV, 2))
    bunGeo.setIndex(bunIndex)
    bunGeo.computeVertexNormals()
    // Weld U=0/U=1 seam normals and pin axial pole normals so no vertical lighting crease or polar pinch appears.
    const {cols: bunCols, rows: bunRows} = bunSize
    const bunNrm = bunGeo.attributes.normal
    for (let i = 0; i < bunCols; i++) {
      bunNrm.setXYZ(i, 0, -1, 0)
      bunNrm.setXYZ((bunRows - 1) * bunCols + i, 0, 1, 0)
    }
    for (let j = 1; j < bunRows - 1; j++) {
      const a = j * bunCols,
        b = a + bunCols - 1
      const nx = bunNrm.getX(a) + bunNrm.getX(b),
        ny = bunNrm.getY(a) + bunNrm.getY(b),
        nz = bunNrm.getZ(a) + bunNrm.getZ(b)
      const len = Math.hypot(nx, ny, nz) || 1
      bunNrm.setXYZ(a, nx / len, ny / len, nz / len)
      bunNrm.setXYZ(b, nx / len, ny / len, nz / len)
    }
    bunNrm.needsUpdate = true
    const bunTex = (url, colorSpace) => {
      const t = loader.load(url, requestRedraw)
      t.colorSpace = colorSpace
      t.wrapS = T.RepeatWrapping
      t.wrapT = T.ClampToEdgeWrapping
      t.anisotropy = 4
      return t
    }
    const bunMat = new T.MeshStandardMaterial({
      color: '#dcdcdc',
      vertexColors: true,
      map: bunTex(bunModArt, T.SRGBColorSpace),
      roughnessMap: bunTex(bunRoughArt, T.NoColorSpace),
      emissive: '#ffffff',
      emissiveIntensity: 0.42,
      roughness: 1.0,
      metalness: 0.0,
      normalMap: bunTex(bunNormalArt, T.NoColorSpace),
      normalScale: new T.Vector2(0.45, 0.45),
    })
    bunMat.customProgramCacheKey = () => 'diffuse-emissive-v1'
    bunMat.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    const bun = new T.Mesh(bunGeo, bunMat)
    bun.name = 'Dripburger · pendant upper bun (M03)'
    ctx.groups.burger1.add(bun)
    for (const dz of [-0.47, 0.47]) {
      rod(SX, SZ + dz, 4.25, 4.8, 0.034, CHEESE)
      S('post', SX, 4.402, SZ + dz, 0.068, 0.05, 0.068, '#d98d06') // toasted brass bun-top mounting collar
      S('post', SX, 4.438, SZ + dz, 0.054, 0.022, 0.054, '#ffde79')
      S('post', SX, 4.77, SZ + dz, 0.09, 0.05, 0.09, PLUM) // ceiling mount escutcheon
    }
    B(SX - 0.11, SX + 0.11, 4.72, 4.8, SZ - 0.54, SZ + 0.54, '#790e2d') // pendant ceiling canopy boss
    B(SX - 0.05, SX + 0.05, 4.704, 4.722, SZ - 0.42, SZ + 0.42, '#61ffd1', true) // matching mint-cyan canopy strip
    // Recessed chrome-trimmed soffit fascia rails above the line, carried on the burgundy beams.
    for (const z of [2.53, 4.03, 5.53, 10.42]) {
      const hw = z === 10.42 ? 0.125 : 0.15
      B(-20.12, -16.62, 4.55, 4.78, z - hw, z + hw, '#ab1234')
      B(-20.12, -16.66, 4.485, 4.555, z - (hw - 0.03), z + (hw - 0.03), '#640b24')
      B(-20.1, -16.85, 4.478, 4.492, z - 0.082, z - 0.054, '#c7b8c9') // brushed chrome soffit trim flanges
      B(-20.1, -16.85, 4.478, 4.492, z + 0.054, z + 0.082, '#c7b8c9')
      B(-20.08, -17.05, 4.456, 4.482, z - 0.048, z + 0.048, '#61ffd1', true) // recessed mint-cyan light cove
    }
    // The dark soffit read as a lid; paint it as a warm crimson/rose coffered ceiling (one lit slab per bay, alternating tone, 0.015 m thick,
    // 0.02 m under the slab so nothing z-fights). Cheap: 8 boxes, shared lit material keys.
    {
      const zs = [0.4, 2.53 - 0.15, 2.53 + 0.15, 4.03 - 0.15, 4.03 + 0.15, 5.53 - 0.15, 5.53 + 0.15, 10.42 - 0.125, 10.42 + 0.125, 11.8]
      for (let i = 0; i < zs.length - 1; i += 2) B(-21.0, -13.2, 4.775, 4.79, zs[i], zs[i + 1], i % 4 ? '#c01c4a' : '#d2285a', true)
      for (let i = 1; i < zs.length - 1; i += 2) B(-21.0, -13.2, 4.775, 4.79, zs[i], zs[i + 1], '#8c1038', true)
    }
  }
  // TRAY RETURN for the guest canteen. There was none: a guest finishing at the Canopy dining tables had nowhere to take the trays.
  // A three-shelf rack on the open deck just north of the dining carpet (x -13.0..-12.4, z 7.8..9.0; the carpet ends at z 7.5, the Loop is z 12+, so
  // the pickup-to-tables route and the lift approach stay clear). The sign header is 2.2 m up on both east and west faces so it reads over the chair
}

export function buildTrayReturn(kit) {
  const {box, group, B, rod, F, INK, INK2, LIME, PINK, CYAN, CREAM, VIOLET, TEAL} = kit
  // backs from the seating; shelves are open on all four sides so a trolley or a child can reach any one.
  {
    group('burger1')
    const X0 = -13.0,
      X1 = -12.4,
      Z0 = 7.8,
      Z1 = 9.0,
      xm = (X0 + X1) / 2,
      zm = (Z0 + Z1) / 2
    B(X0 - 0.06, X1 + 0.06, 0, 0.007, Z0 - 0.06, Z1 + 0.06, '#36152f') // painted floor contact shadow
    for (const x of [X0 + 0.03, X1 - 0.03]) for (const z of [Z0 + 0.03, Z1 - 0.03]) rod(x, z, 0, 2.2, 0.022, INK2)
    for (const h of [0.28, 0.6, 0.92]) B(X0, X1, h, h + 0.035, Z0, Z1, h === 0.92 ? CREAM : TEAL)
    B(X0, X1, 0, 0.06, Z0, Z1, INK2)
    // stacked trays lying flat on each shelf: ink, violet, cyan rims, slightly offset so the stack reads as handled
    const tc = [VIOLET, CYAN, PINK, LIME]
    for (const [i, h] of [0.28, 0.6, 0.92].entries())
      for (let k = 0; k < 3; k++) {
        const z = Z0 + 0.12 + k * 0.34 + randomAt(i * 3 + k) * 0.05,
          x = xm - 0.2 + randomAt(i * 5 + k + 1) * 0.1
        B(x, x + 0.36, h + 0.035, h + 0.075, z, z + 0.28, INK)
        B(x + 0.02, x + 0.34, h + 0.075, h + 0.09, z + 0.02, z + 0.26, tc[(i + k) % 4])
      }
    for (const [f, x] of [['e', X1 + 0.02], ['w', X0 - 0.02]]) {
      const k = F(f, x, 0, zm)
      k.q('box', 0, 2.05, 0, 1.14, 0.34, 0.03, INK)
      k.text('TRAY RETURN', 0.08, 2.05, 0.02, 0.92, 0.26, INK, LIME)
      k.q('box', -0.45, 2.05, 0.02, 0.1, 0.2, 0.02, LIME)
      k.q('box', -0.45, 2.05, 0.035, 0.07, 0.14, 0.02, INK) // tray icon: rim and well
    }
  }
  // night: warm glow behind the line, pink halo behind the marquee, lime ring under the stack
}

export function buildCanteenNightGlow(kit) {
  const {group, B, S, LIME, PINK} = kit
  {
    group('night1')
    B(-34.3, -22.9, 2.7, 2.75, 11.18, 11.24, PINK, true)
    B(-34.3, -22.9, 3.96, 4.0, 11.16, 11.24, LIME, true) // lime lit top edge: the marquee reads from the Loop at night
    S('post', -16.75, 0.04, 10.4, 0.95, 0.01, 0.95, '#ffd9a0', true)
    S('post', -17.0, 0.04, 3.9, 0.9, 0.01, 0.9, '#ffb2c8', true)
    group('burger1')
  }
}
