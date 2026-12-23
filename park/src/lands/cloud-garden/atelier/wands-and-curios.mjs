// The wand counter, Aster demonstrator, Bloblight lamp table and Dead Battery Society curio of the Opal Atelier jewelry court
// (A1, level 2). Product sheets #210-211, #227-229, #255-258, #269-280. Each display is modelled facing west and moved whole into
// place by setTF, so only its place differs from its design.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../../core/scene-context.mjs'
import charmstormPromo from '../../../../assets/logos/charmstorm-promo.png?inline'
import deadbatteryLogo from '../../../../assets/logos/deadbattery-logo.png?inline'
import {turnY} from '../../../core/quaternions.mjs'
import {colorTexture} from '../../../core/textures.mjs'
const PI = Math.PI
const FY = 12.08
const PLUM = '#3b1f55',
  PLUM2 = '#2a1540',
  COPPER = '#c8764a',
  COPPER2 = '#e3a173',
  CREAM = '#f3e9d2',
  PEARL = '#f6ead8',
  GOLD = '#d9a63a',
  MINT = '#cdeee0'
const AMETHL = '#b690ff',
  WARM = '#ffe9a8'
const WEST = (3 * PI) / 2
const up = new T.Vector3(0, 1, 0)
const qd = (a, b) => new T.Quaternion().setFromUnitVectors(up, new T.Vector3(b[0] - a[0], b[1] - a[1], -(b[2] - a[2])).normalize())

export function buildWandsAndCurios() {
  const {put: rawPut, beam: rawBeam, tube: rawTube, group, groups} = ctx
  // Rigid placement layer. Each display below was modelled in the old annex frame (every piece facing west at x 39.1..40.0).
  // setTF(th,px,pz,tx,tz) turns what follows by th (plan, anticlockwise) about (px,pz) and moves it to (tx,tz); clr() ends it. Geometry,
  // beams, tubes, plates, pools and lamps all go through it, so a display keeps its design and only its place changes.
  let TF = null
  const setTF = (th, px, pz, tx, tz) => {
    TF = {th, c: cos(th), s: sin(th), px, pz, tx, tz}
  }
  const clr = () => {
    TF = null
  }
  const tp = (x, y, z) => {
    if (!TF) return [x, y, z]
    const a = x - TF.px,
      b = z - TF.pz
    return [TF.tx + a * TF.c - b * TF.s, y, TF.tz + a * TF.s + b * TF.c]
  }
  const put = (k, x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, lit = false) => {
    if (!TF) return rawPut(k, x, y, z, w, h, d, c, rx, ry, rz, lit)
    const q = rx && rx.isQuaternion ? rx.clone() : new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz))
    rawPut(k, ...tp(x, y, z), w, h, d, c, turnY(TF.th).multiply(q), 0, 0, lit)
  }
  const beam = (a, b, r, c, lit = false) => rawBeam(tp(...a), tp(...b), r, c, lit)
  const tube = (pts, r, c, lit = false, smooth = false) =>
    rawTube(
      pts.map(q => tp(...q)),
      r,
      c,
      lit,
      smooth,
    )
  group('wands2')
  const own = () => group('wands2'),
    night = () => group('night2')
  // aligned primitive from a to b (cone, cylinder, flute...) with radius r; apex or top at b
  const seg = (k, a, b, r, c, lit = false) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    put(k, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, L, r, c, qd(a, b), 0, 0, lit)
  }
  // canvas plate facing a plan direction (ry from WEST etc.), size matched to the canvas so text is not stretched
  const cache = new Map()
  function plate(key, cw, ch, draw, x, y, z, w, h, ry = WEST) {
    if (!cache.has(key)) {
      const cv = document.createElement('canvas')
      cv.width = cw
      cv.height = ch
      const a = cv.getContext('2d')
      draw(a, cw, ch)
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
      cache.set(key, new T.MeshBasicMaterial({map: t, transparent: true}))
    }
    const m = new T.Mesh(new T.PlaneGeometry(w, h), cache.get(key))
    m.position.copy(V(...tp(x, y, z)))
    m.rotation.y = ry + (TF ? TF.th : 0)
    own().add(m)
    return m
  }
  const label = (txt, bg, fg, x, y, z, w, h, ry = WEST, font = 'bold') =>
    plate(
      'L' + txt + bg + fg + w,
      Math.round(w * 400),
      Math.round(h * 400),
      (a, cw, ch) => {
        a.fillStyle = bg
        a.fillRect(0, 0, cw, ch)
        a.fillStyle = fg
        a.fillRect(5, 5, 3, ch - 10)
        a.fillRect(cw - 8, 5, 3, ch - 10)
        a.font = font + ' ' + Math.round(ch * 0.58) + 'px sans-serif'
        a.textAlign = 'center'
        a.textBaseline = 'middle'
        a.fillText(txt, cw / 2, ch * 0.54, cw * 0.9)
      },
      x,
      y,
      z,
      w,
      h,
      ry,
    )
  // textured plane from an inlined PNG (same method as the logo planes): natural aspect, sRGB, MeshBasicMaterial, transparent where the PNG is
  const loader = new T.TextureLoader(),
    texs = new Map()

  function imgPlate(url, aspect, x, y, z, w, h, ry = WEST) {
    if (Math.abs(w / h - aspect) > 0.01) throw Error('imgPlate would stretch ' + url.slice(0, 20))
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: colorTexture(url), transparent: true, alphaTest: 0.02}))
    m.position.copy(V(...tp(x, y, z)))
    m.rotation.y = ry + (TF ? TF.th : 0)
    own().add(m)
    return m
  }
  // pleated lathe (gown): profile [[height above y0, radius],...] from the hem up; alternate sides sink/rise by pl for velvet pleats
  function gownLathe(cx, y0, cz, prof, col, n = 16, pl = 0.06) {
    const pos = [],
      idx = [],
      R = prof.length
    for (let i = 0; i < R; i++)
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 2 * PI,
          r = prof[i][1] * (1 + (k % 2 ? pl : -pl) * (i === R - 1 ? 0.2 : 1))
        pos.push(r * cos(a), prof[i][0], -r * sin(a))
      }
    for (let i = 0; i < R - 1; i++)
      for (let k = 0; k < n; k++) {
        const a = i * n + k,
          b = i * n + ((k + 1) % n),
          c = (i + 1) * n + k,
          d = (i + 1) * n + ((k + 1) % n)
        idx.push(a, c, b, b, c, d)
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    const m = new T.Mesh(g, new T.MeshStandardMaterial({color: col, roughness: 0.89, flatShading: true, side: T.DoubleSide}))
    m.position.copy(V(...tp(cx, y0, cz)))
    m.rotation.y = TF ? TF.th : 0
    own().add(m)
    return m
  }
  const pool = (x, y, z, r, rgba) => {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 128
    const a = cv.getContext('2d'),
      g = a.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, rgba(0.7))
    g.addColorStop(0.5, rgba(0.28))
    g.addColorStop(1, rgba(0))
    a.fillStyle = g
    a.fillRect(0, 0, 128, 128)
    const t = new T.CanvasTexture(cv)
    t.colorSpace = T.SRGBColorSpace
    const m = new T.Mesh(
      new T.CircleGeometry(1, 24),
      new T.MeshBasicMaterial({
        map: t,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    )
    m.rotation.x = -PI / 2
    m.position.copy(V(...tp(x, y, z)))
    m.scale.setScalar(r)
    night().add(m)
    own()
  }
  const lamp = (x, y, z, col, power, range) => {
    const p = new T.PointLight(col, power, range, 2)
    p.position.copy(V(...tp(x, y, z)))
    night().add(p)
    own()
  }
  const rgba = (r, g, b) => k => `rgba(${r},${g},${b},${k})`

  // =====================================================================================================================
  // BLOBLIGHT BACKING PANEL (was the annex back wall; the annex is gone, see the header). A short plum panel with gold coping on the open
  // east edge behind the Bloblight table only. Drawn in Bloblight space (z 37.7..39.4) and moved by TFB, so it ends at z 38.85 in the world.
  // =====================================================================================================================
  const TFB = [0, 0, 0, 0, -0.55]
  setTF(...TFB)
  put('box', 39.97, FY + 1.15, 38.55, 0.06, 2.3, 1.7, PLUM2)
  put('box', 39.95, FY + 2.32, 38.55, 0.1, 0.05, 1.75, GOLD)
  put('box', 39.95, FY + 0.02, 38.55, 0.1, 0.04, 1.75, GOLD)
  clr()

  // =====================================================================================================================
  // ASTER DEMONSTRATOR (#273-274; the hand emerging from the ensemble case). Original alien guide, 2.0 m tall, standing on a lit dais,
  // holding the ribbon baton (#269). Pearly mint skin with jade fingertips like the hand in the case, a plum velvet bell gown with
  // copper trim and a petal ruff, antennae with violet bulbs, a teal crescent mark. Right arm (north) raises the wand and a ribbon of
  // light arcs to the Core Pulse counter; left arm (south) offers a floating pearl-petal flower. Faces west.
  // =====================================================================================================================
  setTF(0, 39.55, 35.75, 38.65, 30.0) // Aster stands at the west end of the court and faces down the aisle, clear of the stock
  {
    const cx = 39.55,
      cz = 35.75,
      yD = FY + 0.12
    put('post', cx, FY + 0.06, cz, 0.45, 0.12, 0.45, PLUM2)
    put('post', cx, yD + 0.004, cz, 0.42, 0.01, 0.42, CREAM)
    put('band', cx, yD, cz, 0.45, 0.45, 0.45, '#ffd98a', PI / 2, 0, 0, true)
    put('band', cx, FY + 0.03, cz, 0.46, 0.46, 0.46, AMETHL, PI / 2, 0, 0, true)
    for (let k = 0; k < 18; k++) {
      const a = (k * PI) / 9
      put('seed', cx + 0.47 * cos(a), FY + 0.07, cz + 0.47 * sin(a), 0.014, 0.014, 0.014, k % 2 ? WARM : '#ffffff', 0, 0, 0, true)
    }
    // E3 (preview): remodelled from the Aster master (e3-products-273-274-aster-r1). Scale 1.6 mm per master pixel, centre line on the dais axis.
    // Local frame: she faces west, her wand arm is north (+z, the viewer's left), her open palm south (-z, the viewer's right).
    const GOWN = '#701d5a',
      GOWN2 = '#82256b',
      JADE = '#6af2b5',
      xf = cx - 0.02
    // pleated bell gown: lathe profile [height above dais, radius], 16 sides with alternating pleat depth, hem flush with the 0.45 m dais
    gownLathe(cx, yD, cz, [[0, 0.435], [0.12, 0.41], [0.3, 0.36], [0.55, 0.285], [0.85, 0.18], [1.1, 0.105], [1.27, 0.085]], GOWN, 16, 0.07)
    put('band', cx, yD + 0.02, cz, 0.44, 0.44, 0.44, COPPER, PI / 2, 0, 0) // thin copper hem
    put('band', cx, yD + 0.2, cz, 0.39, 0.39, 0.39, COPPER2, PI / 2, 0, 0)
    for (const s of [-1, 1]) put('stone', cx - 0.3, yD + 0.03, cz + s * 0.12, 0.075, 0.035, 0.04, COPPER) // tiny copper slippers
    // short empire bodice, puffed shoulders, copper belt with a lit moonstone
    put('seed', cx, yD + 1.35, cz, 0.085, 0.075, 0.115, GOWN2)
    for (const s of [-1, 1]) put('seed', cx, yD + 1.38, cz + s * 0.19, 0.07, 0.065, 0.075, GOWN2)
    put('post', cx, yD + 1.27, cz, 0.098, 0.032, 0.098, COPPER)
    put('seed', cx - 0.095, yD + 1.27, cz, 0.032, 0.032, 0.034, '#fff3fb', 0, 0, 0, true)
    // long thin neck under a broad pearl-petal collar (two scalloped rings)
    put('post', xf, yD + 1.44, cz, 0.03, 0.14, 0.03, MINT)
    for (const [r, y, n] of [[0.105, 1.43, 9], [0.075, 1.455, 7]])
      for (let k = 0; k < n; k++) {
        const a = (k * 2 * PI) / n + (r < 0.1 ? 0.3 : 0)
        put('seed', cx + r * cos(a), yD + y, cz + r * sin(a), 0.085, 0.016, 0.05, k % 2 ? PEARL : '#fff1e4', 0, -a, 0.12 * (k % 2 ? -1 : 1))
      }
    // head: big pearl-lilac egg (round cranium, soft chin), glossy violet almond eyes, teal crescent, cheek dots, small smile, petal crest
    put('seed', xf, yD + 1.72, cz, 0.17, 0.215, 0.2, '#f1e4f6')
    put('seed', xf - 0.01, yD + 1.85, cz, 0.15, 0.1, 0.17, '#f6eaf8')
    put('seed', xf - 0.03, yD + 1.58, cz, 0.11, 0.1, 0.12, '#f1e4f6')
    for (const s of [-1, 1]) {
      const ez = cz + s * 0.088,
        ex = xf - 0.13
      put('seed', ex, yD + 1.74, ez, 0.03, 0.082, 0.062, '#ffffff', s * 0.28, 0, 0)
      put('seed', ex - 0.014, yD + 1.735, ez + s * 0.004, 0.026, 0.07, 0.052, '#5a2a9a', s * 0.28, 0, 0)
      put('seed', ex - 0.026, yD + 1.73, ez + s * 0.006, 0.018, 0.052, 0.036, '#2a1040', s * 0.28, 0, 0)
      put('seed', ex - 0.04, yD + 1.775, ez - s * 0.008, 0.011, 0.014, 0.011, '#ffffff', 0, 0, 0, true)
      put('seed', ex - 0.036, yD + 1.69, ez + s * 0.02, 0.006, 0.008, 0.006, '#ffffff', 0, 0, 0, true)
      for (const [dz, dy] of [[0.13, -0.07], [0.145, -0.09], [0.12, -0.095]])
        put('seed', xf - 0.14, yD + 1.72 + dy, cz + s * dz, 0.008, 0.008, 0.008, '#ff9fc4') // cheek dots
      // two copper antennae, long and wide, with big violet glass bulbs
      const p = [
        [xf + 0.02, yD + 1.93, cz + s * 0.05],
        [xf + 0.03, yD + 2.08, cz + s * 0.14],
        [xf + 0.02, yD + 2.16, cz + s * 0.25],
        [xf + 0.02, yD + 2.17, cz + s * 0.32],
      ]
      tube(p, 0.0065, COPPER, false, true)
      put('seed', xf + 0.02, yD + 2.18, cz + s * 0.335, 0.056, 0.056, 0.056, '#8b4ad8', 0, 0, 0, true)
      put('seed', xf + 0.0, yD + 2.2, cz + s * 0.325, 0.014, 0.014, 0.014, '#f0e0ff', 0, 0, 0, true)
    }
    for (const k of [-2, -1, 0, 1, 2]) put('seed', xf - 0.15, yD + 1.6 + 0.006 * k * k, cz + k * 0.014, 0.007, 0.007, 0.007, '#d9507c') // smile
    for (let k = 0; k < 5; k++) {
      const a = -0.5 + k * 0.25
      put(
        'spire',
        xf + 0.03,
        yD + 1.96,
        cz + a * 0.2,
        0.03,
        0.13 - 0.025 * Math.abs(k - 2),
        0.03,
        k % 2 ? PEARL : '#fff1e4',
        0,
        0,
        -a * 1.2,
      )
    } // petal crest, five cream petals
    put('seed', xf - 0.148, yD + 1.88, cz, 0.011, 0.034, 0.016, '#38e6ff', 0, 0, 0, true) // teal crescent mark
    // wand arm (north): puffed sleeve to a bell cuff, pearl hand gripping the copper wand, which leans out toward the shopper side
    {
      const S = [cx, yD + 1.36, cz + 0.2],
        E = [cx - 0.1, yD + 1.04, cz + 0.15],
        W = [xf - 0.22, yD + 1.2, cz + 0.3]
      beam(S, E, 0.05, GOWN2)
      seg('flute', W, E, 0.095, GOWN2) // bell sleeve, wide at the wrist
      const H = [cx - 0.3, yD + 1.27, cz + 0.31]
      beam(W, H, 0.028, MINT)
      put('seed', ...H, 0.04, 0.045, 0.038, '#f0e6f4')
      const B = [cx - 0.3, yD + 1.1, cz + 0.26],
        Tp = [cx - 0.3, yD + 1.95, cz + 0.47]
      const at = f => B.map((v, i) => v + (Tp[i] - v) * f)
      seg('post', at(0), at(0.7), 0.034, '#f6ead8') // pearl grip
      seg('post', at(-0.02), at(0.06), 0.042, COPPER) // copper end cap
      seg('post', at(0.66), at(0.72), 0.045, COPPER2) // collar ring
      seg('flute', at(0.9), at(0.7), 0.082, COPPER) // flared copper cup
      seg('spire', at(0.86), at(1.02), 0.04, AMETHL, true) // amethyst crystal, lit
      seg('post', at(0.18), at(0.5), 0.012, COPPER2) // fine copper inlay
      for (const f of [-1, 0, 1]) beam(H, [H[0] - 0.05, H[1] + 0.01 + 0.02 * f, H[2] + f * 0.035 + 0.012], 0.011, MINT)
      for (const f of [-1, 0, 1])
        put('seed', H[0] - 0.055, H[1] + 0.01 + 0.02 * f, H[2] + f * 0.035 + 0.012, 0.014, 0.014, 0.014, JADE, 0, 0, 0, true) // jade fingertips
      // ribbon of light: from the crystal tip, over both antennae, down to the floating blossom
      const tw = a => tp(...a)
      const rib = [
        tw(at(1.02)),
        tw([cx - 0.3, yD + 2.2, cz + 0.58]),
        tw([cx - 0.22, yD + 2.43, cz + 0.38]),
        tw([cx - 0.12, yD + 2.53, cz + 0.08]),
        tw([cx - 0.12, yD + 2.5, cz - 0.22]),
        tw([cx - 0.1, yD + 2.32, cz - 0.5]),
        tw([cx - 0.06, yD + 2.02, cz - 0.62]),
        tw([cx - 0.04, yD + 1.83, cz - 0.6]),
      ]
      rawTube(rib, 0.011, '#c9a0ff', true, true)
      for (const t of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]) {
        const i = t * (rib.length - 1),
          a = Math.floor(i),
          b = Math.min(a + 1, rib.length - 1),
          f = i - a
        rawPut(
          'seed',
          rib[a][0] + (rib[b][0] - rib[a][0]) * f,
          rib[a][1] + (rib[b][1] - rib[a][1]) * f + 0.05,
          rib[a][2] + (rib[b][2] - rib[a][2]) * f,
          0.018,
          0.018,
          0.018,
          t > 0.5 ? WARM : '#ffffff',
          0,
          0,
          0,
          true,
        )
      }
    }
    // open-palm arm (south): puffed sleeve, fan cuff, long translucent hand with three jade-tipped fingers, blossom floating clear above
    {
      const S = [cx, yD + 1.36, cz - 0.2],
        E = [cx - 0.08, yD + 1.2, cz - 0.34],
        W = [cx - 0.12, yD + 1.45, cz - 0.47]
      beam(S, E, 0.05, GOWN2)
      seg('flute', W, E, 0.1, GOWN2)
      const P = [cx - 0.12, yD + 1.52, cz - 0.6]
      beam(W, P, 0.026, MINT)
      put('seed', ...P, 0.05, 0.014, 0.06, '#e6f6ee') // palm, facing up
      for (const f of [-1, 0, 1]) {
        const tipz = P[2] - 0.19 - 0.01 * (f === 0),
          tipx = P[0] - f * 0.055,
          tipy = P[1] + 0.03
        beam(P, [tipx, tipy, tipz], 0.012, MINT)
        put('seed', tipx, tipy, tipz, 0.016, 0.014, 0.02, JADE, 0, 0, 0, true)
      } // jade fingertips (bigger and greener for aisle distance)
      beam(P, [P[0] - 0.07, P[1] + 0.02, P[2] + 0.05], 0.011, MINT) // thumb
      // pearl blossom, about 0.2 m across, floating 0.2 m over the palm; nothing between it and the hand (the dark gap)
      const fc = [P[0] - 0.01, P[1] + 0.24, P[2] - 0.04]
      for (let k = 0; k < 7; k++) {
        const a = (k * 2 * PI) / 7
        put(
          'seed',
          fc[0] + 0.06 * cos(a),
          fc[1] + 0.012 * (k % 2),
          fc[2] + 0.06 * sin(a),
          0.065,
          0.014,
          0.036,
          k % 2 ? '#f8d6ea' : PEARL,
          0,
          -a,
          0.28,
          true,
        )
      }
      put('seed', ...fc, 0.032, 0.03, 0.032, WARM, 0, 0, 0, true)
    }
    // name card on the dais lip
    label('Aster', '#2a1540', '#ffd98a', 39.12, FY + 0.19, cz, 0.5, 0.1, WEST)
    // night: violet pool at the dais and a soft light at the alien
    pool(cx - 0.2, FY + 0.08, cz, 1.3, rgba(190, 140, 255))
    lamp(cx - 0.3, yD + 1.7, cz, '#e0c8ff', 2.5, 3.5)
    own()
  }
  clr()

  // =====================================================================================================================
  // CORE PULSE FAMILY (#275-280; production wands #269-274). A plum velvet counter 0.8 m high with the opened trio-case lid (a fluted
  // velvet fan) behind it. Six copper wands stand in cups on the counter, 2.6x real size, leaning toward the shopper:
  //   Baton (ribbon baton, amethyst tip) | Duet (quartz end, amethyst end) | Lens (oval amethyst loop) | Spindle (diamond, copper spiral)
  //   | Tempo (long copper rod, amber dot buttons) | Trio (three small wands in one collar). Counter x 39.1..40.0, z 36.35..38.0.
  // =====================================================================================================================
  setTF(PI / 2, 39.55, 37.18, 35.15, 31.3) // Core Pulse counter now in the court, facing south, between Aster and the Calyx dais
  {
    const TOP = FY + 0.8,
      X = 39.58,
      Z0 = 36.62,
      DZ = 0.275
    put('box', 39.55, FY + 0.4, 37.18, 0.9, 0.8, 1.65, PLUM)
    put('box', 39.55, TOP + 0.015, 37.18, 0.94, 0.03, 1.69, GOLD)
    put('box', 39.55, TOP + 0.032, 37.18, 0.86, 0.012, 1.6, '#6a2c5c') // velvet deck
    put('box', 39.1, FY + 0.04, 37.18, 0.02, 0.04, 1.55, '#ffcf6a', 0, 0, 0, true) // lit gold toe strip
    // the trio-case lid as a fluted velvet fan behind the wands, with copper ribs and a copper rim
    // prevNjewel: lid lowered to 0.57 m and narrowed to 1.3 m (was 0.92 x 1.62) so it no longer screens Aster from the east aisle
    const LH = 0.62,
      LW = 0.8
    put('half', 39.9, TOP + 0.04, 37.18, 1.62 * LW, 0.92 * LH, 0.05, '#5a1f4d', 0, PI / 2, 0)
    for (let k = -4; k <= 4; k++) {
      const a = (k * PI) / 10
      beam([39.88, TOP + 0.05, 37.18], [39.88, TOP + 0.05 + 0.86 * LH * cos(a), 37.18 + 0.8 * LW * sin(a)], 0.007, COPPER)
    }
    for (let k = 0; k <= 12; k++) {
      const a = (k * PI) / 12
      put('seed', 39.88, TOP + 0.05 + 0.88 * LH * sin(a), 37.18 + 0.81 * LW * cos(a), 0.014, 0.014, 0.014, COPPER2)
    }
    // back of the case lid (it faces north in the court, toward Aster): a lit gold rim and a name plate so the back reads as finished
    for (let k = 0; k <= 12; k++) {
      const a = (k * PI) / 12
      put('seed', 39.935, TOP + 0.05 + 0.9 * LH * sin(a), 37.18 + 0.8 * LW * cos(a), 0.016, 0.016, 0.016, GOLD, 0, 0, 0, true)
    }
    label('Core Pulse', '#1a0c2a', '#ffd98a', 39.94, TOP + 0.3, 37.18, 0.72, 0.13, PI / 2)
    label('Core Pulse wands · Aster', '#2a1540', '#ffd98a', 39.94, TOP + 0.13, 37.18, 0.8, 0.08, PI / 2)
    // tilted tops: each wand leans west by t
    const t = 0.17,
      D = [-sin(t), cos(t), 0]
    const wand = (i, kind) => {
      const z = Z0 + i * DZ,
        base = [X + 0.03, TOP + 0.05, z]
      const P = s => [base[0] + D[0] * s, base[1] + D[1] * s, base[2]]
      put('post', X + 0.03, TOP + 0.05 + 0.025, z, 0.045, 0.05, 0.045, COPPER2) // cup
      const ring = (s, r = 0.034, c = COPPER2) => beam(P(s), P(s + 0.012), r, c)
      const dots = (s0, n, gap, c = '#ffcf6a') => {
        for (let k = 0; k < n; k++)
          put('seed', ...P(s0 + k * gap).map((v, j) => (j === 0 ? v - 0.03 : v)), 0.011, 0.011, 0.011, c, 0, 0, 0, true)
      }
      if (kind === 'baton') {
        // slim copper body, swollen middle with spiral rings, dark amethyst tip
        beam(P(0.03), P(0.66), 0.027, COPPER)
        beam(P(0.26), P(0.42), 0.04, COPPER)
        for (const s of [0.28, 0.31, 0.34, 0.37, 0.4]) ring(s, 0.043)
        beam(P(0.66), P(0.78), 0.03, '#3b1d5a')
        put('seed', ...P(0.8), 0.03, 0.04, 0.03, AMETHL, 0, 0, 0, true)
        dots(0.1, 2, 0.045)
      } else if (kind === 'duet') {
        // quartz bulb, copper collar, amethyst crystal at the other end
        seg('flute', P(0.03), P(0.2), 0.05, PEARL)
        ring(0.2, 0.045)
        ring(0.23, 0.045)
        beam(P(0.23), P(0.5), 0.03, COPPER)
        ring(0.3, 0.037)
        ring(0.33, 0.037)
        seg('spire', P(0.5), P(0.72), 0.04, '#5a2d96')
        put('seed', ...P(0.72), 0.014, 0.02, 0.014, AMETHL, 0, 0, 0, true)
        dots(0.38, 2, 0.04)
      } else if (kind === 'lens') {
        // spoon: handle with teal crescent dot, copper loop with oval amethyst
        beam(P(0.03), P(0.4), 0.028, COPPER)
        ring(0.12, 0.034)
        put('seed', ...P(0.22).map((v, j) => (j === 0 ? v - 0.026 : v)), 0.012, 0.012, 0.012, '#38e6ff', 0, 0, 0, true)
        const c = P(0.58)
        put('band', c[0] - 0.0, c[1], c[2], 0.088, 0.15, 0.03, COPPER, 0, WEST, -t)
        put(
          'seed',
          c[0] - 0.004,
          c[1],
          c[2],
          0.07,
          0.128,
          0.012,
          '#6d3a9c',
          turnY(WEST).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -t)),
          0,
          0,
          false,
        )
        put(
          'seed',
          c[0] - 0.012,
          c[1] + 0.02,
          c[2] + 0.01,
          0.03,
          0.05,
          0.006,
          AMETHL,
          turnY(WEST).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -t)),
          0,
          0,
          true,
        )
      } else if (kind === 'spindle') {
        // diamond spindle in plum lacquer with copper spiral rings
        seg('spire', P(0.04), P(0.32), 0.075, '#5a1d62')
        seg('spire', P(0.6), P(0.32), 0.075, '#5a1d62')
        for (const [s, r] of [[0.14, 0.056], [0.22, 0.07], [0.32, 0.078], [0.42, 0.07], [0.5, 0.056]])
          ring(s, r * 1.04, COPPER)
        put('seed', ...P(0.32).map((v, j) => (j === 0 ? v - 0.07 : v)), 0.014, 0.014, 0.014, AMETHL, 0, 0, 0, true)
      } else if (kind === 'tempo') {
        // long copper rod, diamond swell, four amber buttons, round foot
        beam(P(0.03), P(0.76), 0.026, COPPER)
        seg('spire', P(0.4), P(0.55), 0.052, COPPER2)
        seg('spire', P(0.7), P(0.55), 0.052, COPPER2)
        seg('spire', P(0.7), P(0.86), 0.034, COPPER2)
        dots(0.1, 4, 0.06, '#ffb24a')
        put('seed', ...P(0.03), 0.032, 0.025, 0.032, COPPER2)
      } else {
        // trio: three small wands fanning from one collar
        ring(0.05, 0.042, COPPER2)
        ring(0.08, 0.042, COPPER2)
        const fan = [[-0.18, '#7a45c8'], [0, '#e8dcc8'], [0.18, '#7a45c8']]
        for (const [a, c] of fan) {
          const d = [-sin(t + Math.abs(a) * 0.3), cos(t + Math.abs(a) * 0.3), sin(a) * 0.55],
            e = Math.hypot(...d),
            b0 = P(0.08),
            tipP = [b0[0] + (d[0] / e) * 0.46, b0[1] + (d[1] / e) * 0.46, b0[2] + (d[2] / e) * 0.46]
          beam(b0, tipP, 0.02, COPPER)
          const tp2 = [tipP[0] + (d[0] / e) * 0.07, tipP[1] + (d[1] / e) * 0.07, tipP[2] + (d[2] / e) * 0.07]
          seg('spire', tipP, tp2, 0.026, c === '#e8dcc8' ? PEARL : '#5a2d96')
          put('seed', ...tp2, 0.012, 0.016, 0.012, c === '#e8dcc8' ? WARM : AMETHL, 0, 0, 0, true)
        }
      }
      // name plate on the counter front under each wand
      label(kind[0].toUpperCase() + kind.slice(1), '#2a1540', '#ffd98a', 39.095, FY + 0.52, z, 0.26, 0.07, WEST)
    }
    ;['baton', 'duet', 'lens', 'spindle', 'tempo', 'trio'].forEach((k, i) => wand(i, k))
    label('Core Pulse', '#1a0c2a', '#ffd98a', 39.1, FY + 0.69, 37.18, 1.5, 0.15, WEST)
    // quartz chunk at each end, as in the Tempo and Lens renders, with a warm lit core
    for (const [z, s] of [[36.5, 1], [37.9, 0.85]]) {
      put('stone', 39.7, TOP + 0.09, z, 0.09 * s, 0.09 * s, 0.08 * s, '#efe9dc', 0, 0.6, 0.3)
      put('stone', 39.7, TOP + 0.08, z, 0.05 * s, 0.05 * s, 0.045 * s, WARM, 0, 0.6, 0.3, true)
    }
    // night: amber/violet pool on the floor and one warm light for the counter
    pool(39.3, FY + 0.06, 37.18, 1.6, rgba(255, 170, 110))
    lamp(39.2, FY + 1.9, 37.18, '#ffd0a0', 3, 4)
  }
  clr()

  // =====================================================================================================================
  // BLOBLIGHT LAMP TABLE (#255 glows; #257 products are the models; #256 and #258 retired). Round wood table, two lamps: the big
  // orange blob with a cream-lit oval hole and the small blue blob on two books with a cyan-lit hole. Lit logo cloud above (#255).
  // Table R 0.42 at (39.5, 38.55); top at 0.74 m.
  // =====================================================================================================================
  setTF(...TFB) // Bloblight table moved 0.55 m south, 1.75 m clear of the ST-NE refuge
  {
    const TX = 39.5,
      TZ = 38.55,
      TY = FY + 0.74
    put('post', TX, TY - 0.025, TZ, 0.42, 0.05, 0.42, '#8a5a34')
    put('post', TX, TY - 0.4, TZ, 0.05, 0.72, 0.05, '#4a2a18')
    put('post', TX, FY + 0.02, TZ, 0.27, 0.04, 0.27, '#4a2a18')
    // orange lamp: wide blob, wooden foot disc, lit rim and a cream-lit oval hole facing the shopper
    {
      const x = 39.58,
        z = 38.42,
        y = TY + 0.04
      put('post', x, y + 0.01, z, 0.12, 0.03, 0.12, '#a87848')
      put('round', x, y + 0.2, z, 0.105, 0.19, 0.15, '#ffa733', 0, 0, 0, true)
      put('round', x + 0.02, y + 0.24, z, 0.09, 0.15, 0.12, '#ffbe55', 0, 0, 0, true)
      put('post', x - 0.1, y + 0.2, z, 0.075, 0.04, 0.075, '#fff0b0', 0, 0, PI / 2, true)
      put('band', x - 0.1, y + 0.2, z, 0.085, 0.085, 0.085, '#ff8f1f', 0, WEST, 0, true)
      lamp(x - 0.3, y + 0.22, z, '#ffc97a', 4, 4)
    }
    // blue lamp on two books
    {
      const x = 39.47,
        z = 38.8
      put('box', x, TY + 0.02, z, 0.17, 0.04, 0.13, '#6b4a3a')
      put('box', x + 0.005, TY + 0.06, z - 0.005, 0.16, 0.04, 0.12, '#2c7a82')
      const y = TY + 0.08
      put('round', x, y + 0.13, z, 0.075, 0.13, 0.1, '#2f7fd6', 0, 0, 0, true)
      put('post', x - 0.07, y + 0.13, z, 0.05, 0.03, 0.05, '#bff8ff', 0, 0, PI / 2, true)
      put('band', x - 0.07, y + 0.13, z, 0.06, 0.06, 0.06, '#38c8ff', 0, WEST, 0, true)
      lamp(x - 0.25, y + 0.14, z, '#7fe9ff', 2.2, 3)
    }
    // lit "Bloblight" cloud on the wall panel: three translucent blobs behind rounded multicolour lettering
    put('stone', 39.93, FY + 1.78, TZ - 0.2, 0.03, 0.16, 0.34, '#ffb13b', 0, 0, 0, true)
    put('stone', 39.93, FY + 1.86, TZ + 0.18, 0.03, 0.2, 0.3, '#8a6bff', 0, 0, 0, true)
    put('stone', 39.93, FY + 1.74, TZ, 0.03, 0.12, 0.28, '#38c8ff', 0, 0, 0, true)
    plate(
      'bloblight',
      720,
      260,
      (a, w, h) => {
        const cols = ['#ffb13b', '#8a6bff', '#2fd0ff', '#ff6b6b', '#ffe9a8', '#ff8f1f', '#38c8ff', '#ffd84a', '#ff6b9a']
        a.font = 'bold 150px Verdana, sans-serif'
        a.textAlign = 'center'
        a.textBaseline = 'middle'
        a.lineJoin = 'round'
        const word = 'Bloblight',
          cw = w / word.length
        for (let i = 0; i < word.length; i++) {
          const x = cw * (i + 0.5),
            y = h / 2 + Math.sin(i * 1.1) * 16
          a.lineWidth = 22
          a.strokeStyle = 'rgba(60,30,110,.85)'
          a.strokeText(word[i], x, y, cw * 1.15)
          a.fillStyle = cols[i % cols.length]
          a.fillText(word[i], x, y, cw * 1.15)
          a.fillStyle = 'rgba(255,255,255,.5)'
          a.beginPath()
          a.ellipse(x - 18, y - 34, 12, 6, -0.5, 0, PI * 2)
          a.fill()
        }
      },
      39.9,
      FY + 1.8,
      TZ,
      0.92,
      0.33,
      WEST,
    )
    pool(TX - 0.3, FY + 0.06, TZ, 1.2, rgba(255, 170, 70))
    pool(TX - 0.1, FY + 0.07, TZ + 0.3, 0.9, rgba(80, 200, 255))
  }
  clr()

  // =====================================================================================================================
  // DEAD BATTERY SOCIETY CURIO (#227 alien, outfit and background kept; the perfume replaced by a device; #228 logo kept; #229 style
  // reference, extra arms dropped). The device is an original gadget: the LAST BAR pocket charger, a squashy hot-pink hand-warmer
  // battery with a five-bar meter (green to red), a flat plug at the top and a dead-battery X eye on its back. The alien is the
  // wrinkled purple one with sleepy amber eyes, bun of dark hair, a tie-dye tank and a lime sleeve with black hearts; two arms only:
  // the left hand props the chin, the right holds the device. Torn purple and orange paper wall behind.
  // =====================================================================================================================
  setTF(PI / 2, 39.55, 39.65, 39.4, 23.85) // Dead Battery curio at the south end of the A1/E run, facing south
  {
    const Z = 39.65,
      LY = FY + 0.88
    // torn-paper wall: base panel with tilted purple and orange shards
    put('box', 39.94, FY + 1.2, Z, 0.03, 2.4, 1.12, '#6d2fa0')
    for (const [z, h, y, c, r] of [
      [39.32, 1.5, FY + 1.6, '#ff8a3c', 0.18],
      [39.95, 1.2, FY + 1.1, '#ff8a3c', -0.22],
      [39.55, 0.9, FY + 2.0, '#3a1670', 0.3],
      [40.0, 1.4, FY + 1.7, '#8f3fd0', -0.12],
      [39.2, 1.0, FY + 0.9, '#3a1670', -0.25],
    ])
      put('box', 39.925, y, z, 0.02, h, 0.5, c, r)
    // ledge and plinth
    put('box', 39.55, FY + 0.4, Z, 0.9, 0.8, 1.16, '#2a1540')
    put('box', 39.52, LY - 0.02, Z, 0.5, 0.04, 1.16, '#1a0c2a')
    put('box', 39.1, FY + 0.04, Z, 0.02, 0.04, 1.1, '#7bff3a', 0, 0, 0, true)
    // E2 (preview): the #227 creature rebuilt from the E2 master. A wide, wrinkled, bun-topped head (about twice as wide as tall) rests on the
    // left hand; THREE heavy-lidded amber eyes in a row (the master and #227 both have three) roll toward the Last Bar; small flat frown; wiry
    // hair loops, a beaded strand and gold hoops. Two arms only.
    const hx = 39.66,
      hy = LY + 0.33,
      hz = Z
    put('stone', hx, hy, hz, 0.13, 0.125, 0.25, '#9a68b8', 0, 0, 0.06)
    for (const s of [-1, 1]) put('stone', hx - 0.04, hy - 0.05, hz + s * 0.17, 0.09, 0.1, 0.1, '#9060b0') // cheek masses
    put('stone', hx - 0.07, hy - 0.115, hz - 0.06, 0.07, 0.06, 0.12, '#9060b0') // sagging jowl
    for (let k = 0; k < 3; k++)
      put('seed', hx - 0.105 + k * 0.003, hy + 0.048 + k * 0.03, hz, 0.045, 0.013, 0.215 - k * 0.02, k % 2 ? '#a574c4' : '#9060b0') // stacked brow ridges
    for (let k = 0; k < 3; k++)
      put('seed', hx - 0.11, hy - 0.04 - k * 0.028, hz, 0.05, 0.013, 0.2 - k * 0.03, k % 2 ? '#a574c4' : '#9060b0') // lower folds
    for (const dz of [-0.115, 0, 0.115]) {
      const ez = hz + dz
      put('seed', hx - 0.108, hy + 0.008, ez, 0.024, 0.02, 0.042, '#f4d8c8') // eyeball
      put('seed', hx - 0.124, hy + 0.012, ez + 0.014, 0.013, 0.016, 0.016, '#ffb34d', 0, 0, 0, true) // amber iris, rolled toward the charger (+z)
      put('seed', hx - 0.133, hy + 0.013, ez + 0.019, 0.006, 0.008, 0.008, '#2a1540') // pupil
      put('seed', hx - 0.115, hy + 0.031, ez, 0.03, 0.012, 0.046, '#8a58a8') // heavy upper lid
      put('seed', hx - 0.113, hy - 0.013, ez, 0.026, 0.008, 0.043, '#8050a0') // lower lid
    }
    for (const k of [-2, -1, 0, 1, 2])
      put('seed', hx - 0.128, hy - 0.085 - 0.007 * Math.abs(k), hz + k * 0.016, 0.006, 0.006, 0.006, '#2a1540') // small flat frown
    // hair: a dark mass across the crown, a big bun, wiry loops and a beaded strand on the north side; gold hoops
    put('seed', hx + 0.01, hy + 0.1, hz, 0.12, 0.035, 0.23, '#3a2150')
    put('seed', hx + 0.075, hy + 0.2, hz + 0.02, 0.11, 0.075, 0.11, '#3a2150')
    for (let i = 0; i < 9; i++) {
      const a = i * 0.75
      tube(
        [
          [hx + 0.06, hy + 0.16, hz + 0.02],
          [hx + 0.1, hy + 0.3 + 0.03 * (i % 3), hz + 0.14 * cos(a) + 0.02],
          [hx + 0.05 + 0.05 * sin(a), hy + 0.26 + 0.05 * (i % 2), hz + 0.28 * cos(a)],
        ],
        0.005,
        '#4a2a5e',
        false,
        true,
      )
    }
    ;[
      ['#ffb347', 0],
      ['#7bff3a', 1],
      ['#ff4fb8', 2],
      ['#6ad8ff', 3],
      ['#ffd84a', 4],
      ['#c56bff', 5],
    ].forEach(([c, i]) => put('seed', hx - 0.07, hy + 0.02 - i * 0.04, hz + 0.255 + 0.006 * i, 0.014, 0.014, 0.014, c))
    for (const s of [-1, 1]) put('seed', hx - 0.02, hy - 0.04, hz + s * 0.265, 0.013, 0.013, 0.013, GOLD)
    // neck chain with a heart, tie-dye tank and lime sleeve with black hearts
    put('stone', hx + 0.06, LY + 0.1, hz, 0.16, 0.21, 0.25, '#c04b8a')
    put('stone', hx + 0.04, LY + 0.06, hz + 0.06, 0.1, 0.12, 0.12, '#e0608a')
    put('stone', hx + 0.03, LY + 0.08, hz - 0.1, 0.08, 0.1, 0.1, '#8a3a9a')
    for (let k = 0; k < 9; k++) {
      const a = -1.1 + k * 0.28
      put('seed', hx - 0.1, LY + 0.15 - 0.04 * Math.abs(Math.sin(a * 1.4)), hz + 0.1 * Math.sin(a * 2.2), 0.008, 0.008, 0.008, GOLD)
    }
    put('stone', hx - 0.105, LY + 0.045, hz, 0.014, 0.02, 0.014, '#ff4fb8', 0, 0, 0, true)
    // left arm (south): lime sleeve along the ledge, hand curled under the chin
    const s1 = [hx + 0.05, LY + 0.2, hz - 0.2],
      e1 = [hx - 0.08, LY + 0.03, hz - 0.34],
      h1 = [hx - 0.1, hy - 0.115, hz - 0.17]
    beam(s1, e1, 0.048, '#c8d93a')
    beam(e1, h1, 0.044, '#c8d93a')
    put('stone', ...h1, 0.04, 0.04, 0.05, '#8a58a8')
    for (const f of [-1, 0, 1]) beam(h1, [h1[0] - 0.05, h1[1] + 0.035, h1[2] + 0.025 + f * 0.03], 0.011, '#8a58a8')
    for (const [x, y, z] of [[hx - 0.1, LY + 0.07, hz - 0.3], [hx - 0.08, LY + 0.02, hz - 0.25], [hx - 0.09, LY + 0.12, hz - 0.2]])
      put('seed', x - 0.04, y, z, 0.009, 0.009, 0.009, '#1a1a1a')
    // right arm (north) raised to hold the device out beside the face, lime sleeve with black hearts
    const dx = hx - 0.17,
      dy = LY + 0.36,
      dz = hz + 0.4,
      bx = dx + 0.03
    const s2 = [hx + 0.05, LY + 0.2, hz + 0.2],
      e2 = [hx - 0.1, LY + 0.05, hz + 0.44],
      h2 = [bx - 0.04, dy - 0.1, dz + 0.085]
    beam(s2, e2, 0.048, '#c8d93a')
    beam(e2, h2, 0.044, '#c8d93a')
    // the Last Bar pocket charger, 2.6x real, held beside the face. Thick rounded rubber shell (hot pink, opaque like the master), a lighter
    // front lip, a dark meter window with five glossy bars (red at the top down to green), two flat plug blades and a seam.
    {
      const PK = '#ff4fb8',
        PK2 = '#ff86cf'
      put('box', bx, dy, dz, 0.07, 0.25, 0.11, PK)
      for (const s of [-1, 1]) {
        put('post', bx, dy, dz + s * 0.055, 0.035, 0.25, 0.035, PK)
        put('post', bx, dy, dz + s * 0.092, 0.004, 0.22, 0.004, PK2)
      }
      put('seed', bx, dy + 0.125, dz, 0.036, 0.016, 0.092, PK)
      put('seed', bx, dy - 0.125, dz, 0.036, 0.016, 0.092, PK)
      put('box', bx, dy + 0.15, dz, 0.05, 0.02, 0.09, '#a31e78') // plug neck
      for (const s of [-1, 1]) put('box', bx, dy + 0.19, dz + s * 0.035, 0.008, 0.06, 0.018, '#d8dde8') // two flat blades
      put('box', bx - 0.036, dy, dz, 0.006, 0.225, 0.15, PK2) // front lip
      put('box', bx - 0.041, dy - 0.004, dz, 0.006, 0.195, 0.098, '#14081f') // meter window
      ;['#5cff3a', '#b8f23a', '#ffd23a', '#ff8a2a', '#ff2a2a'].forEach((c, i) => {
        put('box', bx - 0.046, dy - 0.074 + i * 0.037, dz, 0.006, 0.029, 0.08, c, 0, 0, 0, true)
        put('box', bx - 0.0495, dy - 0.074 + i * 0.037 + 0.009, dz, 0.003, 0.006, 0.06, '#ffffff', 0, 0, 0, i < 4)
      }) // gloss strip on each bar
      put('box', bx - 0.0485, dy + 0.074, dz, 0.003, 0.034, 0.088, '#ff6a6a', 0, 0, 0, true) // the last bar glows hardest
      put('box', bx, dy - 0.02, dz + 0.0, 0.073, 0.004, 0.112, '#ffb0e0') // seam around the shell
      beam([bx + 0.04, dy - 0.1, dz - 0.06], [bx + 0.04, dy - 0.02, dz + 0.04], 0.008, '#ffe94a', true) // small bolt on the back
      // purple hand gripping the lower edge, fingers across the lip
      put('stone', bx - 0.03, dy - 0.1, dz + 0.097, 0.032, 0.05, 0.034, '#8a58a8')
      for (const [i, y] of [[0, -0.125], [1, -0.1], [2, -0.075]])
        beam([bx - 0.03, dy + y, dz + 0.095], [bx - 0.05, dy + y + 0.004, dz + 0.03 - 0.0 * i], 0.011, '#8a58a8')
      pool(dx - 0.4, FY + 0.06, Z, 0.9, rgba(120, 255, 80))
      lamp(dx - 0.2, dy, dz, '#c6ff9a', 1.6, 2.6)
      own()
    }
    // a second, resting charger on the ledge (blinking red, no energy) and the plinth plate
    put('box', 39.7, LY + 0.06, Z - 0.45, 0.1, 0.16, 0.075, '#ff4fb8', 0, 0, 0)
    put('box', 39.652, LY + 0.06, Z - 0.45, 0.008, 0.12, 0.055, '#14081f')
    put('box', 39.648, LY + 0.025, Z - 0.45, 0.008, 0.03, 0.04, '#ff3a3a', 0, 0, 0, true)
    put('box', 39.648, LY + 0.07, Z - 0.45, 0.008, 0.03, 0.04, '#3a1a1a')
    put('box', 39.648, LY + 0.115, Z - 0.45, 0.008, 0.03, 0.04, '#3a1a1a')
    label('Last Bar pocket charger', '#1a0c2a', '#c6ff9a', 39.095, FY + 0.52, Z, 1.05, 0.12, WEST)
    // #228: the real logo (E2 note: use the original P228 for production fidelity), alpha-cropped, 256 px long side, natural aspect
    imgPlate(deadbatteryLogo, 256 / 158, 39.9, FY + 2.05, Z, 0.92, (0.92 * 158) / 256, WEST)
  }
  clr()

  // =====================================================================================================================
  // CHARMSTORM STUDIO PROMOTION PANEL (#210-211; #211 is the key reference for signage, palette and graphics). A big-box endcap
  // photo panel, 1.4 m wide and 2.5 m tall, facing west to the cart lifts, with a 3D alien girl in front of the printed backdrop
  // (as the website girl is), a lit starburst and a ledge piled with letter cubes and bead bracelets. x 26.1..26.4, z 31.5..32.9.
  // =====================================================================================================================
  {
    const PX = 26.3,
      PZ = 32.2,
      W = 1.4,
      H = 2.46,
      YB = FY + 0.12
    const zc = px => PZ + W / 2 - (px / 512) * W,
      hc = py => YB + H * (1 - py / 900) // canvas px -> plan z, height
    put('box', PX + 0.04, YB + H / 2, PZ, 0.08, H, W + 0.06, '#1c0a46')
    put('box', PX - 0.0, YB + H + 0.03, PZ, 0.12, 0.06, W + 0.1, '#ff4fa3')
    put('box', PX - 0.04, YB + H + 0.03, PZ, 0.02, 0.04, W + 0.04, '#ff9ad0', 0, 0, 0, true)
    for (const z of [PZ - 0.55, PZ + 0.55]) {
      put('box', PX - 0.12, FY + 0.06, z, 0.4, 0.12, 0.12, '#3b1f55')
      put('box', PX - 0.1, YB + 0.25, z, 0.04, 0.36, 0.08, '#3b1f55')
    }
    // E1 (preview): the campaign master replaces the drawn backdrop AND the 3D girl, so there is one girl only. The 992 x 1586 master is
    // fitted to the 512 px width (819 px high) and the ink-violet field is extended 40/41 px above and below to fill the 512 x 900 panel;
    // the beaded lettering and MAKE YOUR STORM sit fully inside the picture, nothing is cropped or stretched.
    imgPlate(charmstormPromo, 512 / 900, PX - 0.012, YB + H / 2, PZ, W, H, WEST)
    // low lit toe strip along the foot of the panel, in the print's fuchsia
    put('box', PX - 0.02, YB + 0.03, PZ, 0.04, 0.03, W - 0.1, '#ff4fa3', 0, 0, 0, true)
    lamp(PX - 0.7, FY + 1.9, PZ, '#ffb0ec', 2.2, 4)
    pool(PX - 0.55, FY + 0.06, PZ, 1.1, rgba(255, 110, 200))
  }
  own()
}
