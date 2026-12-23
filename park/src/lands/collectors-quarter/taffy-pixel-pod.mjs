// Taffy Circuit Pixel Pod: the coral arched shell, pixel screen and candy-tube wordmark.
import * as T from 'three'
import {cos, sin} from '../../core/scene-context.mjs'
import {turnY, turnZ} from '../../core/quaternions.mjs'

export function buildTaffyPixelPod(kit) {
  const {
    put,
    sign,
    frame,
    Y1,
    FL,
    tau,
    LIME,
    COB,
    PINK,
    YEL,
    AQUA,
    VIO,
    plate,
    pt,
    face,
    join,
    radial,
    turned,
    wire,
    gold,
    silver,
    pool,
    enamel,
    PI,
  } = kit
  // Station at (-15.7, 76.8), facing south: backdrop panel 1.89 m south of the north run L2/W (z 79.05), 1.8 m clear of the felt fins (x -18.41).
  // =====================================================================================================
  {
    const f = frame(-15.7, Y1, 76.8, -PI / 2),
      ink = '#240f31',
      cream = '#ffefc2'
    const beats = ['#ff318e', '#ffc711', '#17efff', '#ca59ff']
    const vertex = (x, h, v, c, k = 1, a = 1) => pt(f.at(x, h, v), c, k, a)
    const line = (p, r, c = gold) =>
      wire(
        p.map(b => f.at(...b)),
        r,
        c,
      )
    const row = (n, fn) => Array.from({length: n}, (_, i) => fn((i * tau) / n, i))
    const tile = (x, y, v, w, h, c, top = c) => {
      const p = (i, j) => vertex(x + i * w * 0.5, y + j * h * 0.5, v, j > 0 ? top : c)
      face(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1))
    }
    const sideTile = (u, y, v, d, h, c, top = c) => {
      const p = (i, j) => vertex(u, y + j * h * 0.5, v + i * d * 0.5, j > 0 ? top : c)
      face(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1))
    }
    // Stacked contours in the panel plane. Sloping shoulders catch a peach
    // bounce from below and a cooler, very narrow highlight on top.
    function relief(x, y, path, layers) {
      let last
      for (const [s, v, c] of layers) {
        const ring = path.map(([u, h]) => vertex(x + s * u, y + s * h, v, c, 0.84 + 0.18 * sin(Math.atan2(h, u) - 0.42)))
        if (last) join(last, ring)
        else for (let i = 1; i < ring.length - 1; i++) face(ring[0], ring[i], ring[i + 1])
        last = ring
      }
      for (let i = 1; i < last.length - 1; i++) face(last[0], last[i], last[i + 1])
    }
    const cut = (w, h, r) => [[-w + r, -h], [w - r, -h], [w, -h + r], [w, h - r], [w - r, h], [-w + r, h], [-w, h - r], [-w, -h + r]]
    function dial(x, y, n, sections) {
      let last
      for (const [r, v, c, teeth = 0] of sections) {
        const ring = row(n, (a, j) => {
          const d = r + (j % 2) * teeth
          return vertex(
            x + d * cos(a),
            y + d * sin(a),
            v,
            Array.isArray(c) ? c[j % c.length] : c,
            0.79 + 0.2 * sin(a - 0.57) + 0.13 * cos(4 * a),
          )
        })
        if (last) join(last, ring)
        last = ring
      }
      for (let i = 1; i < n - 1; i++) face(last[0], last[i], last[i + 1])
    }
    function glow(x, y, v, w, h, c, k) {
      const edge = row(12, a => vertex(x + w * cos(a), y + h * sin(a), v, c, 1, 0))
      for (let i = 0; i < 12; i++) face(vertex(x, y, v, c, 1, k), edge[i], edge[(i + 1) % 12])
    }
    // Warm 8-petal projected floor bloom in lightWash (0 extra draw calls)
    function petalBloom(u, v, r, col = '#ffbb52', inner = '#ffe99e', op = 0.58) {
      const [x, , z] = f.at(u, 0, v),
        y = FL + 0.018
      pool(x, y, z, 1.72 * r, 1.56 * r, col, op * 0.72, 16)
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8 + 0.22
        const petal = (s, w, alpha) => pt(radial(x, y + 0.001, z, r * s, a + w), inner, 1, alpha)
        face(petal(0.16, 0, op * 0.55), petal(0.58, -0.24, op * 0.92), petal(0.96, -0.12, op * 0.68), petal(0.96, 0.12, op * 0.68))
        face(petal(0.16, 0, op * 0.55), petal(0.96, 0.12, op * 0.68), petal(0.58, 0.24, op * 0.92))
      }
    }
    // Flush walkable glowing 6-petal purple & gold lotus step-pad on the hardwood floor
    function flowerPad(u, v, R, ang = 0) {
      const [x, , z] = f.at(u, 0, v),
        y0 = FL + 0.013
      pool(x, FL + 0.017, z, R * 1.45, R * 1.38, '#ff9452', 0.48, 14)
      pool(x, FL + 0.019, z, R * 1.08, R * 1.04, '#2c0e3d', 0.78, 12)
      for (let k = 0; k < 6; k++) {
        const a = ang + (k * tau) / 6
        const p = (rad, da, hh, c) => pt(radial(x, y0 + hh, z, rad, a + da), c)
        // Plump faceted amethyst outer petal
        const lo = [
          p(R * 0.24, -0.34, 0, '#4f1774'),
          p(R * 0.72, -0.42, 0, '#5e1d8a'),
          p(R * 1.02, 0, 0, '#692096'),
          p(R * 0.72, 0.42, 0, '#5e1d8a'),
          p(R * 0.24, 0.34, 0, '#4f1774'),
        ]
        const hi = [
          p(R * 0.26, -0.28, 0.026, '#a34be0'),
          p(R * 0.7, -0.35, 0.031, '#c976ff'),
          p(R * 0.95, 0, 0.028, '#e09eff'),
          p(R * 0.7, 0.35, 0.031, '#c976ff'),
          p(R * 0.26, 0.28, 0.026, '#a34be0'),
        ]
        join(lo, hi, false)
        for (let i = 1; i < hi.length - 1; i++) face(hi[0], hi[i], hi[i + 1])
        // Glowing golden inner petal teardrop flush on the petal top
        const gp = (rad, da, c) => pt(radial(x, y0 + 0.034, z, rad, a + da), c)
        face(gp(R * 0.24, 0, '#ffaa22'), gp(R * 0.56, -0.18, '#ffdc4a'), gp(R * 0.82, 0, '#fff59c'), gp(R * 0.56, 0.18, '#ffdc4a'))
      }
      turned(x, y0 + 0.014, z, 10, [
        [R * 0.26, 0, '#7b2ea6'],
        [R * 0.22, 0.024, '#ffbe38'],
        [R * 0.13, 0.032, '#fff3a8'],
        [0, 0.034, '#ffffff'],
      ])
    }
    const jewel = (x, y, v, w, h, d, c, a = 0) => f.part('stone', x, y, v, w, h, d, c, a, 0, true)
    const pebble = (x, y, z, w, h, d, c, a = 0) => f.part('round', x, y, z, w, h, d, c, a)
    const onStand = (u, v, n, profile) => turned(-15.7 + u, 6.72, 76.8 - v, n, profile)

    // =========================================================================
    // 1) HERO PIXEL POD PLINTH (1.22 x 0.82 m, preserving PIXEL POD crisp & clear)
    // =========================================================================
    pool(-15.7, FL + 0.019, 76.8, 0.92, 0.72, '#1e0a2c', 0.92, 16)
    f.part('box', 0, 0.115, 0, 1.16, 0.05, 0.76, '#240b2d')
    f.part('box', 0, 0.145, 0, 1.21, 0.016, 0.81, '#d48654')
    f.part('box', 0, 0.415, 0, 1.2, 0.54, 0.8, '#411539')
    f.part('box', 0, 0.695, 0, 1.22, 0.05, 0.82, '#ffc786', 0, 0, true)
    tile(0, 0.415, 0.401, 1.2, 0.52, '#210c2d', '#5a194b')
    tile(0, 0.695, 0.411, 1.22, 0.05, '#e38057', cream)
    for (const s of [-1, 1]) {
      sideTile(s * 0.602, 0.415, 0, 0.8, 0.52, '#280e34', '#541747')
      sideTile(s * 0.612, 0.695, 0, 0.82, 0.05, '#e38057', cream)
      f.part('box', s * 0.588, 0.415, 0.402, 0.014, 0.52, 0.014, '#c97668')
      // Luminous cream-gold vertical accent bars flanking the PIXEL POD plaque
      f.part('box', s * 0.502, 0.39, 0.418, 0.014, 0.17, 0.012, '#fff0b8', 0, 0, true)
      glow(s * 0.502, 0.39, 0.424, 0.045, 0.12, '#ffd882', 0.42)
    }
    relief(0, 0.39, cut(0.455, 0.111, 0.025), [[1, 0.405, '#260a20'], [1, 0.418, '#c8726e'], [0.972, 0.43, '#57193d']])
    sign('Pixel Pod', ...f.at(0, 0.39, 0.432), 0.86, 0.16, '#52193e', f.ry, cream)
    beats.forEach((c, i) => {
      const x = -0.45 + i * 0.3
      tile(x, 0.594, 0.403, 0.248, 0.062, ink)
      tile(x, 0.594, 0.405, 0.222, 0.038, c)
      tile(x, 0.606, 0.406, 0.208, 0.009, '#fff6dc')
      glow(x, 0.594, 0.408, 0.215, 0.092, c, 0.64)
    })
    pool(-15.7, 6.722, 76.8, 0.59, 0.36, '#671d43', 0.91)
    pool(-15.7, 6.723, 76.62, 0.52, 0.22, '#ff9648', 0.28, 12)
    for (const x of [-0.24, 0.24])
      for (const z of [-0.09, 0.09]) {
        pool(...f.at(x, 0.723, z), 0.135, 0.085, '#411036', 0.95, 8)
        onStand(x, z, 10, [[0.061, 0, '#8f2950'], [0.066, 0.016, '#ff9eb8'], [0.061, 0.036, '#ffd4c4'], [0.047, 0.05, '#b43051']])
      }
    // Raspberry charging puck in turquoise light ring on front-right plinth corner
    onStand(0.42, 0.265, 16, [
      [0.122, 0, ink],
      [0.121, 0.015, '#126080'],
      [0.108, 0.024, '#7affff'],
      [0.094, 0.024, '#0ddce5'],
      [0.084, 0.012, ink],
      [0.058, 0.012, ink],
      [0.049, 0.028, '#c7206e'],
      [0.029, 0.04, '#ff4ea8'],
      [0, 0.042, '#ffbad0'],
    ])
    jewel(0.408, 0.764, 0.276, 0.012, 0.008, 0.01, '#fff7fc')
    pool(...f.at(0.42, 0.723, 0.265), 0.195, 0.155, '#23fcff', 0.76)

    // =========================================================================
    // 2) TAFFY CIRCUIT MULBERRY VELVET SIGNBOARD (Preserved crisp & unobstructed)
    // =========================================================================
    relief(0, 1.85, cut(0.9, 1.15, 0.029), [
      [0.995, -0.36, '#501e4b'],
      [1, -0.347, '#bc5074'],
      [1, -0.325, '#763050'],
      [0.99, -0.317, '#350e32'],
    ])
    for (const sx of [-0.84, 0.84])
      for (const sy of [0.76, 2.92])
        dial(sx, sy, 6, [[0.018, -0.315, '#9e483c'], [0.012, -0.308, '#ffcf78']])
    glow(0, 2.5, -0.314, 0.84, 0.54, '#ff6ab8', 0.22)
    const logo = (x, y) => [(x - 768) * 0.00115, 2.512 - (y - 466) * 0.0011]
    const letters = [
      ['#ff377c', 'M285 299H486 M351 299Q393 299 393 350V453', 290, 300, YEL],
      ['#ff8c00', 'M502 454L577 318Q599 276 623 318L687 454 M545 399H658', 596, 397, '#00a2ff'],
      ['#009fff', 'M744 454V350Q744 294 795 294H858 M749 372H852', 774, 364, YEL],
      ['#ff5798', 'M927 454V351Q927 294 978 294H1041 M931 382H1070', 960, 375, '#00dea7'],
      ['#a9e900', 'M1114 295L1197 386L1280 295M1197 381V454', 1197, 382, PINK],
      ['#bf81ff', 'M361 543C117 499 135 751 376 687', 220, 669, YEL],
      ['#00dfa4', 'M449 544V695', 449, 544, PINK],
      ['#ffbd00', 'M527 698V584Q527 543 567 543H607C676 543 664 614 609 614H560L661 698', 565, 614, '#00acff'],
      ['#ff5d97', 'M847 546C684 500 682 737 857 693', 764, 609, '#00dea7'],
      ['#17baff', 'M928 547V637C928 728 1062 724 1062 637V547', 1061, 595, YEL],
      ['#aa6cff', 'M1151 544V696', 1151, 544, PINK],
      ['#ff8412', 'M1234 544H1365M1292 548V698', 1292, 575, '#00abff'],
    ]
    plate(...f.at(0, 2.512, -0.303), 1.7664, 1.1264, 0, 'taffy enamel', (a, w, h) => {
      a.scale(w / 1536, h / 1024)
      a.translate(0, 46)
      a.lineCap = 'round'
      a.lineJoin = 'round'
      const stroke = (path, c, width, dy = 0) => {
        a.save()
        a.translate(0, dy)
        a.lineWidth = width
        a.strokeStyle = c
        a.stroke(new Path2D(path))
        a.restore()
      }
      const rainbow = a.createLinearGradient(120, 400, 1400, 400)
      ;['#ff61ad', '#a482ff', '#ff689d', '#ffe747', '#60ffbf', '#25afff', '#ffeb24'].forEach((c, i) => rainbow.addColorStop(i / 6, c))
      const orbit = 'M215 659C-442 441 1561 -132 1351 342C1186 661 257 957 248 728 M1157 161C1730 131 1278 534 1112 545'
      a.shadowBlur = 13
      a.shadowColor = '#fd648e'
      stroke(orbit, rainbow, 29)
      a.shadowBlur = 0
      stroke(orbit, '#fff9df', 5, -6)
      for (const [d, k] of [[115, -0.1], [102, 1], [82, 2], [65, 3], [39, 4], [10, 5]]) {
        for (const [c, path] of letters) {
          stroke(
            path,
            k < 0 ? '#791c48' : k === 1 ? '#fff4d9' : k === 2 ? '#922247' : k === 3 ? c : k === 4 ? '#ffffff3d' : '#fff5edc0',
            d,
            k < 0 ? 9 : k === 4 ? -8 : k === 5 ? -21 : 0,
          )
        }
      }
      stroke(
        'M285 299H344Q395 299 395 344V414M596 397Q700 397 722 470M449 544V658M565 614L664 653M764 609H888Q942 609 963 663M1151 544V658M1292 575V682',
        '#fff8d9',
        14,
      )
      for (const [c, d] of [['#fffbe2', 22], [YEL, 10]])
        stroke('M1197 382Q1196 442 1141 454Q1061 468 1061 595', c, d)
    })
    for (const [, , x, y, c] of letters)
      dial(...logo(x, y), 8, [
        [0.038, -0.305, '#a64c51'],
        [0.035, -0.29, '#fffaec'],
        [0.026, -0.286, cream],
        [0.021, -0.276, c],
        [0.014, -0.268, c],
      ])
    for (const [x, y, r, c] of [[206, 428, 0.05, PINK], [413, 808, 0.055, '#a8fd0a'], [1173, 167, 0.078, AQUA]]) {
      const [u, h] = logo(x, y)
      dial(u, h, 12, [
        [r, -0.305, '#ff8a8d'],
        [r * 0.92, -0.282, '#ffeca9'],
        [r * 0.82, -0.254, c],
        [r * 0.52, -0.237, c],
        [r * 0.33, -0.23, '#f2ffff'],
      ])
      glow(u, h, -0.281, r * 2.25, r * 2.25, c, 0.54)
    }
    for (let i = 0; i < 4; i++) {
      const [x, y] = logo(1292, 129),
        a = (i * PI) / 2
      const star = (d, b, c) => vertex(x + d * cos(b), y + d * sin(b), -0.275, c)
      face(star(0, 0, cream), star(0.015, a - 0.79, cream), star(0.068, a, PINK), star(0.015, a + 0.79, cream))
    }

    // =========================================================================
    // 3) HERO PIXEL POD SYNTH KIOSK (Glossy coral-tangerine chassis, rainbow
    //    equalizer screen, lime D-pad, cobalt tempo wheel, chrome orb arch)
    // =========================================================================
    const arch = [[-0.292, -0.38], [0.292, -0.38], [0.346, -0.358], [0.378, -0.3]]
    for (let i = 0; i <= 14; i++) arch.push([0.328 * cos((i * PI) / 14), 0.114 + 0.276 * sin((i * PI) / 14)])
    arch.push([-0.378, -0.3], [-0.346, -0.358])
    relief(0, 1.14, arch, [
      [0.9, -0.164, '#f86442'],
      [0.98, -0.151, '#ff9a5e'],
      [1, -0.12, '#f2462e'],
      [1, -0.032, '#ff9452'],
      [0.974, -0.024, '#981d38'],
      [0.974, -0.016, '#731a40'],
      [1, -0.01, '#ffc68a'],
      [1, 0.112, '#ff662c'],
      [0.984, 0.141, '#ffaa54'],
      [0.946, 0.155, '#fff5c8'],
      [0.926, 0.158, '#ff703e'],
      [0.902, 0.157, '#d93c32'],
      [0.886, 0.163, '#ff9966'],
    ])
    // Subtle warm coral specular halo along top crest of the Pod
    glow(0, 1.46, 0.164, 0.28, 0.09, '#ffe8a6', 0.32)
    for (let i = -4; i <= 4; i++) {
      const l = 0.15 + 0.18 * cos(i * 0.42)
      tile(0, 1.22 + i * 0.042, -0.166, l, 0.022, '#751b3b', '#381333')
      tile(0, 1.225 + i * 0.042, -0.168, l * 0.88, 0.005, beats[(i + 4) % 4])
    }
    // West glowing aqua/violet side acoustic vent & east cartridge dock
    for (const s of [-1, 1]) {
      const q = turnZ(s * 0.104).multiply(turnY((s * PI) / 2))
      for (const [v, w, h, d, c] of [
        [0.358, 0.072, 0.154, 0.024, '#a8164f'],
        [0.366, 0.059, 0.14, 0.024, VIO],
        [0.378, 0.051, 0.126, 0.019, '#0467ba'],
        [0.384, 0.038, 0.114, 0.022, AQUA],
        [0.399, 0.018, 0.086, 0.009, '#e2fffd'],
      ]) {
        put('round', ...f.at(s * v, 1.061, 0.038), w, h, d, c, q, 0, 0, true)
      }
    }
    glow(-0.385, 1.061, 0.065, 0.11, 0.17, AQUA, 0.44)
    // Clipped Echo Mix coiled spiral shell on right cheek (clear whorl head-on)
    const echo = frame(-15.315, 7.074, 76.76, -0.74)
    echo.part('post', 0, 0, 0.006, 0.116, 0.076, 0.116, '#5b2f64', 0, PI / 2)
    echo.part('post', 0, 0, 0.048, 0.108, 0.032, 0.108, '#ffe3c2', 0, PI / 2, true)
    echo.part('post', 0, 0, 0.066, 0.094, 0.012, 0.094, '#1466d8', 0, PI / 2, true)
    wire(
      row(23, (_, j) => {
        const a = j * 0.54,
          r = 0.09 - 0.0038 * j
        return echo.at(r * cos(a), r * sin(a), 0.08)
      }),
      0.0135,
      ['#7ae8ff', '#ffe1a8', '#ffffff', '#ffba7a', '#4078e8'],
    )
    echo.part('round', 0, 0, 0.082, 0.03, 0.03, 0.018, '#ff9e38', 0, 0, true)
    // Recessed apricot control well, chunky illuminated lime '+' D-pad & milled cobalt tempo wheel
    relief(0, 0.906, cut(0.304, 0.116, 0.038), [
      [1.04, 0.162, '#8c1438'],
      [1.02, 0.17, '#ffda90'],
      [1, 0.175, '#a62e14'],
      [0.962, 0.184, '#ff7a1a'],
    ])
    const cross = [
      [-1, -0.26],
      [-0.91, -0.38],
      [-0.38, -0.38],
      [-0.38, -0.91],
      [-0.26, -1],
      [0.26, -1],
      [0.38, -0.91],
      [0.38, -0.38],
      [0.91, -0.38],
      [1, -0.26],
      [1, 0.26],
      [0.91, 0.38],
      [0.38, 0.38],
      [0.38, 0.91],
      [0.26, 1],
      [-0.26, 1],
      [-0.38, 0.91],
      [-0.38, 0.38],
      [-0.91, 0.38],
      [-1, 0.26],
    ]
    let pad
    for (const [r, v, c] of [
      [0.102, 0.185, ink],
      [0.093, 0.192, '#2f3610'],
      [0.089, 0.214, '#6d9a02'],
      [0.085, 0.234, '#f0ff6b'],
      [0.076, 0.239, '#bfff00'],
    ]) {
      const band = cross.map(([x, y]) => vertex(-0.121 + x * r, 0.906 + y * r, v, c, 0.88 + 0.2 * y))
      if (pad) join(pad, band)
      pad = band
    }
    for (let i = 0; i < pad.length; i++) face(pad[i], pad[(i + 1) % pad.length], vertex(-0.121, 0.906, 0.239, '#e8ff32'))
    glow(-0.121, 0.906, 0.192, 0.145, 0.145, LIME, 0.36)
    for (const u of [-0.252, 0.016])
      dial(u, 0.906, 8, [[0.016, 0.185, '#a6341c'], [0.011, 0.195, '#ffd872']])
    dial(0.154, 0.906, 24, [
      [0.103, 0.185, '#e23e24'],
      [0.096, 0.198, '#ffdf78'],
      [0.09, 0.199, ink],
      [0.081, 0.201, '#11295f', 0.007],
      [0.081, 0.245, ['#1458e2', '#07397d'], 0.007],
      [0.075, 0.258, '#8ad8ff'],
      [0.069, 0.263, '#0a84ff'],
    ])
    dial(0.163, 0.958, 8, [[0.011, 0.265, '#fffff5']])
    glow(0.154, 0.906, 0.198, 0.13, 0.13, '#38b4ff', 0.28)
    for (let i = 0; i < 9; i++) {
      const a = 0.18 + i * 0.349
      f.part('box', 0.154 + 0.104 * cos(a), 0.906 + 0.104 * sin(a), 0.195, 0.0065, i % 2 ? 0.01 : 0.017, 0.005, cream, a - PI / 2, 0, true)
    }
    // Glowing cyan status LED jewel above D-pad
    dial(-0.259, 1.066, 10, [[0.026, 0.162, '#a62247'], [0.022, 0.172, '#ffe4a0'], [0.019, 0.182, '#0558d8'], [0.011, 0.187, '#38b8ff']])
    tile(-0.264, 1.073, 0.188, 0.008, 0.007, '#f2ffff')
    glow(-0.259, 1.066, 0.189, 0.055, 0.055, AQUA, 0.42)
    // Sliced opalescent rainbow bezel & glowing recessed pixel equalizer matrix
    const sx = 0.022,
      sy = 1.265
    const opal = ['#ff5ec0', '#df78ff', '#8e8cff', '#4ce4ff', '#fff8b5', '#ffa654', '#ff7dc6']
    dial(sx, sy, 32, [
      [0.262, 0.162, '#a42b42'],
      [0.256, 0.176, '#ffad68'],
      [0.249, 0.195, opal],
      [0.236, 0.209, '#fff9d6'],
      [0.23, 0.21, opal.slice().reverse()],
      [0.222, 0.209, '#581d48'],
      [0.213, 0.2, '#100716'],
    ])
    glow(sx, sy, 0.208, 0.285, 0.285, '#ffc2f2', 0.22)
    for (let i = -11; i <= 11; i++) {
      const d = 0.018 * i,
        w = 2 * Math.sqrt(0.044 - d * d)
      tile(sx + d, sy, 0.201, 0.003, w, '#2d2030')
      tile(sx, sy + d, 0.201, w, 0.003, '#2d2030')
    }
    for (let i = 0; i < 4; i++) {
      const x = sx - 0.144 + 0.096 * i,
        c = beats[i]
      glow(x, sy, 0.206, 0.095, 0.09, c, 0.54)
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < (i === 3 ? 5 : 3); b++) {
          if (i < 3) tile(x + (a - 1.5) * 0.018, sy + (b - 1) * 0.022, 0.205, 0.0155, 0.0195, c, ['#ff92d0', '#fffb78', '#a8ffff'][i])
          else if (a === 0 || a === 3 || b === 0 || b === 4)
            tile(x + (a - 1.5) * 0.022, sy + (b - 2) * 0.0165, 0.205, 0.0095, 0.0095, c, '#f5c8ff')
        }
    }
    for (let i = 0; i < 5; i++) {
      const p = (a, r, alpha) => vertex(sx + r * cos(a), sy + r * sin(a), 0.207, '#e6fbff', 1, alpha)
      const a = 1.8 + i * 0.14
      face(p(a, 0.182, i * 0.13), p(a, 0.204, 0.34), p(a + 0.14, 0.204, 0.15), p(a + 0.14, 0.182, 0.22))
    }
    // Arched chrome flex-tube antenna & 4 luminous pastel synth-orbs (3 threaded, 4th violet hovering!)
    const track = new T.CatmullRomCurve3(
      [
        [-0.193, 1.465],
        [-0.251, 1.652],
        [-0.154, 1.812],
        [0.051, 1.908],
        [0.255, 1.9],
        [0.436, 1.82],
      ].map(([x, y]) => new T.Vector3(x, y, 0)),
    )
    line(
      track.getPoints(17).map(p => p.toArray()),
      0.023,
      ['#c6fafd', '#ffffff', '#ffb4fd', '#8a6ee0', '#54b2f6', '#ffeca4', '#fec6ef'],
    )
    for (const s of [-1, 1]) {
      turned(...f.at(0.193 * s, 1.465, 0), 10, [
        [0.048, -0.063, '#c4243e'],
        [0.049, 0.018, '#ff8c80'],
        [0.043, 0.029, '#ffe5ee'],
        [0.026, 0.029, '#c8d4e0'],
        [0.023, 0.02, ink],
        [0, 0.02, ink],
      ])
    }
    glow(0.193, 1.495, 0.02, 0.05, 0.04, VIO, 0.34)
    function bead(i, x, y, z, theta, phi) {
      const d = new T.Vector3(cos(theta) * cos(phi), sin(theta), -sin(phi) * cos(theta))
      const up = new T.Vector3(-cos(phi) * sin(theta), cos(theta), sin(phi) * sin(theta))
      const nose = new T.Vector3(sin(phi), 0, cos(phi)),
        center = new T.Vector3(x, y, z)
      const c = beats[i],
        light = ['#ffa8d6', '#fff388', '#98ffff', '#f0b0ff'][i]
      let last
      for (const [u, r, col] of [
        [-0.07, 0.026, ink],
        [-0.075, 0.029, light],
        [-0.074, 0.042, c],
        [-0.04, 0.069, c],
        [0, 0.082, light],
        [0.041, 0.067, c],
        [0.074, 0.04, c],
        [0.075, 0.027, light],
        [0.07, 0.026, ink],
        [-0.07, 0.026, ink],
      ]) {
        const ring = row(12, a => {
          const p = center.clone().addScaledVector(d, u).addScaledVector(nose, r * cos(a)).addScaledVector(up, r * sin(a))
          return vertex(...p.toArray(), col, 0.72 + 0.28 * sin(a) + 0.22 * cos(3 * a + 0.4))
        })
        if (last) join(last, ring)
        last = ring
      }
      f.part('stone', x - 0.018, y + 0.048, z + 0.058, 0.024, 0.013, 0.009, '#ffffff', 0.18, 0, true)
      glow(x, y, z - 0.025, 0.155, 0.155, c, 0.46)
    }
    for (const [i, t] of [0.46, 0.63, 0.8].entries()) {
      const p = track.getPointAt(t),
        d = track.getTangentAt(t)
      bead(i, p.x, p.y, 0, Math.atan2(d.y, d.x), 0)
    }
    bead(3, 0.532, 1.798, 0.015, 0.08, 0.715)
    for (const s of [-1, 1]) f.part('box', 0.556 + s * 0.042, 1.924, 0.012, 0.02, 0.082, 0.014, '#fff05a', -0.38 - s * 0.26, 0, true)

    // =========================================================================
    // 4) LEFT RECESSED GLOWING NEON WAVEFORM RAILS ON SIGNBOARD
    // =========================================================================
    for (let i = 0; i < 4; i++) {
      const h = 1.861 - i * 0.151,
        c = beats[i]
      const score =
        i === 0
          ? [[0, 0], [0.18, 0], [0.18, 1], [0.37, 1], [0.37, 0], [0.58, 0], [0.58, 1], [0.79, 1], [0.79, 0], [1, 0]]
          : i === 1
            ? [[0, 0], [0.25, 1], [0.25, 0], [0.5, 1], [0.5, 0], [0.75, 1], [0.75, 0], [1, 1]]
            : Array.from({length: 17}, (_, j) => [j / 16, 0.5 - 0.5 * cos((j * PI) / 4)])
      for (const v of [-0.308, -0.38]) {
        const x = v > -0.35 ? -0.645 : 0,
          w = v > -0.35 ? 0.352 : 1.05
        tile(x, h, v - 0.002, w + 0.06, 0.134, '#1a0822', '#461844')
        tile(x, h, v, w + 0.044, 0.118, '#240c26', '#331236')
        for (const s of [-1, 1]) f.part('stone', x + s * (w * 0.5 + 0.012), h, v + 0.004, 0.016, 0.016, 0.016, '#ffd28c')
        if (i === 3) {
          for (let k = -3; k <= 3; k++)
            f.part('stone', x + k * w * 0.132, h, v + 0.003, 0.014, 0.014, 0.014, k % 2 ? c : '#f4c6ff', 0, 0, true)
        } else
          line(
            score.map(([a, b]) => [x + w * (a - 0.5), h + 0.072 * (b - 0.5), v + 0.003]),
            0.01,
            [c, c, '#fffbe6', c, c],
          )
        glow(x, h, v + 0.004, w * 0.72, 0.092, c, 0.42)
      }
    }

    // =========================================================================
    // 5) LOW FLANKING PURPLE/BRASS BELLOWS STAGES & 4 DANCING TOY RHYTHM-BOTS
    // =========================================================================
    const eye = (x, y, z, shut) => {
      if (shut)
        line([[x - 0.015, y + 0.005, z], [x, y - 0.005, z], [x + 0.015, y + 0.005, z]], 0.005, [ink, ink, ink])
      else {
        tile(x, y, z, 0.024, 0.031, '#3a1034', '#170a24')
        tile(x + 0.004, y + 0.007, z + 0.001, 0.008, 0.01, cream)
      }
    }
    for (const s of [-1, 1]) {
      const tx = s * 0.915,
        tv = -0.01,
        tw = 0.58,
        td = 0.42
      pool(...f.at(tx, FL - Y1 + 0.019, tv), 0.36, 0.28, '#1d0a2c', 0.86, 10)
      f.part('box', tx, 0.138, tv, tw, 0.092, td, '#531d47')
      f.part('box', tx, 0.188, tv, tw + 0.016, 0.016, td + 0.016, '#e99364', 0, 0, true)
      f.part('box', tx, 0.198, tv, tw - 0.046, 0.01, td - 0.046, '#240b30')
      tile(tx, 0.138, tv + td * 0.5 + 0.002, tw, 0.086, '#2b0d33', '#662254')
    }
    const botSpecs = [
      {u: -1.07, v: 0.04, lift: 0.12, bodyH: 0.44, c: beats[0]}, // Pink cube dancer with stomp boots & wind-up key
      {u: -0.81, v: -0.04, lift: 0.2, bodyH: 0.5, c: beats[1]}, // Gold double-cone cymbal dancer
      {u: 0.78, v: 0.02, lift: 0.18, bodyH: 0.6, c: beats[2]}, // Aqua zigzag coil-spring dancer
      {u: 1.05, v: 0.06, lift: 0.1, bodyH: 0.372, c: beats[3]}, // Purple hollow-square dancer with wind-up key
    ]
    botSpecs.forEach(({u, v, lift, bodyH, c}, i) => {
      const baseY = 0.203
      pool(...f.at(u, baseY + 0.003, v), 0.135, 0.125, '#ffba3a', 0.82, 10)
      // Glowing warm-gold pleated accordion bellows
      turned(...f.at(u, baseY, v), 6, [
        [0.098, 0, '#c64c24'],
        [0.096, 0.012, '#ffe486'],
        [0.06, 0.022, '#d85a26'],
        [0.098, lift * 0.26, '#ffbf36'],
        [0.06, lift * 0.44, '#c24822'],
        [0.098, lift * 0.66, '#ffe264'],
        [0.06, lift * 0.84, '#cc5224'],
        [0.096, lift, '#fff2a6'],
        [0, lift, ink],
      ])
      glow(u, baseY + lift * 0.5, v + 0.1, 0.15, 0.13, '#ffba42', 0.44)
      const y = bodyH
      if (i === 0 || i === 3) {
        const s = i === 0 ? -1 : 1
        line([[u + s * 0.078, y, v], [u + s * 0.115, y, v]], 0.009)
        for (const b of [-1, 1])
          line(
            row(8, t => [u + s * (0.118 + 0.02 * cos(t)), y + b * 0.02 + 0.02 * sin(t), v]).concat([[u + s * 0.138, y + b * 0.02, v]]),
            0.006,
          )
      }
      if (i === 0) {
        // Dancing pink cube bot with chunky stomp boots
        for (const s of [-1, 1]) {
          line([[u + 0.032 * s, y - 0.052, v], [u + 0.052 * s, y - 0.098 + s * 0.015, v + 0.022]], 0.011, gold)
          jewel(u + 0.05 * s, y - 0.102 + s * 0.018, v + 0.038, 0.048, 0.034, 0.062, s < 0 ? PINK : '#ff7840', 0.25 * s)
        }
        relief(u, y, cut(0.086, 0.07, 0.014), [
          [0.88, v - 0.064, '#8a1544'],
          [1, v - 0.044, '#ff6ba4'],
          [1, v + 0.048, '#ff207d'],
          [0.91, v + 0.059, '#ffaac6'],
          [0.87, v + 0.062, c],
        ])
        jewel(u, y + 0.076, v, 0.015, 0.02, 0.015, YEL)
        tile(u, y - 0.024, v + 0.066, 0.032, 0.014, ink)
        tile(u + 0.005, y - 0.02, v + 0.068, 0.012, 0.008, cream)
        for (const s of [-1, 1]) eye(u + s * 0.036, y + 0.01, v + 0.066, false)
      } else if (i === 1) {
        // Gleaming gold double-cone cymbal dancer
        turned(...f.at(u, y, v), 8, [
          [0.052, -0.096, '#a85224'],
          [0.066, -0.086, '#ffd25c'],
          [0.012, -0.03, '#e88e18'],
          [0.088, 0.056, '#ffe652'],
          [0.078, 0.065, cream],
          [0, 0.065, '#b85024'],
        ])
        for (const s of [-1, 1]) {
          const cu = u + s * 0.102,
            ch = y + 0.028 + s * 0.046
          line([[u + s * 0.028, y, v], [cu, y - 0.032, v], [cu, ch, v + 0.036]], 0.007, gold)
          f.part('post', cu, ch, v + 0.038, 0.058, 0.014, 0.058, '#ffc828', s * 0.68, 0.84, true)
          jewel(cu, ch, v + 0.066, 0.024, 0.024, 0.02, cream)
        }
        for (const s of [-1, 1]) eye(u + s * 0.034, y + 0.022, v + 0.066, false)
      } else if (i === 2) {
        // Aqua zigzag head bouncing on tall chrome coil spring
        line(
          row(22, (_, j) => [u + 0.045 * cos(j * 1.05), baseY + lift + 0.01 + j * 0.0085, v + 0.034 * sin(j * 1.05)]),
          0.01,
          silver,
        )
        const zig = [[-0.092, 0.048], [-0.048, -0.008], [0, 0.052], [0.048, -0.008], [0.092, 0.048]]
        const band = (h, z, col) => zig.map(([du, b]) => vertex(u + du, y + b + h, z, col))
        const bottom = band(-0.07, v + 0.05, '#0588a8'),
          top = band(0, v + 0.05, '#7cfff0')
        join(bottom, top, false)
        join(top, band(0, v - 0.046, '#13dccd'), false)
        join(bottom, band(-0.07, v - 0.046, '#145379'), false)
        join(band(-0.07, v - 0.046, '#137d8e'), band(0, v - 0.046, c), false)
        for (const s of [-1, 1]) f.part('box', u + 0.028 * s, y + 0.094, v, 0.013, 0.044, 0.013, YEL, -s * 0.36, 0, true)
        // Tiny brass wind-up key on right flank of spring
        line([[u + 0.046, y - 0.08, v], [u + 0.082, y - 0.08, v]], 0.007)
        for (const b of [-1, 1])
          line(
            row(6, t => [u + 0.086 + 0.016 * cos(t), y - 0.08 + b * 0.015 + 0.015 * sin(t), v]).concat([
              [u + 0.102, y - 0.08 + b * 0.015, v],
            ]),
            0.005,
          )
        for (const s of [-1, 1]) eye(u + s * 0.035, y - 0.032, v + 0.054, true)
      } else {
        // Cute purple hollow-square frame bot with smiling eyes on lower rim
        const ring = (w, h, z, col) => cut(w, h, 0.014).map(([a, b]) => vertex(u + a, y + b, z, col))
        const o = ring(0.092, 0.064, v + 0.064, '#e094ff'),
          hole = ring(0.062, 0.028, v + 0.064, '#a541f4')
        join(o, hole)
        join(o, ring(0.092, 0.064, v - 0.064, '#6639b8'))
        join(hole, ring(0.062, 0.028, v - 0.064, '#4c1482'))
        join(ring(0.092, 0.064, v - 0.064, VIO), ring(0.062, 0.028, v - 0.064, '#943ddb'))
        for (const s of [-1, 1]) eye(u + s * 0.032, y - 0.046, v + 0.068, true)
      }
    })

    // =========================================================================
    // 6) EXPRESSIVE MINT/LAVENDER FIN-CRESTED ALIEN KID ON THE HARDWOOD FLOOR
    //    Leaning dynamically from left of plinth to press the green '+' D-pad!
    //    Zero occlusion of PIXEL POD, screen, dial, or walkable west lane.
    // =========================================================================
    {
      const mint = '#84e2b4',
        boot = '#8c74ee',
        bootHi = '#d4b8ff'
      const boots = [[-0.79, 0.56, -0.06], [-0.67, 0.47, 0.04]]
      boots.forEach(([bu, bv, yaw], bi) => {
        pool(...f.at(bu, FL - Y1 + 0.02, bv), 0.12, 0.09, '#220b2f', 0.88, 10)
        // Chunky periwinkle spring boot sole & rounded toe cap
        pebble(bu + 0.032, 0.118, bv - 0.015, 0.082, 0.034, 0.054, '#492f80', yaw)
        pebble(bu + 0.028, 0.146, bv - 0.012, 0.078, 0.042, 0.05, boot, yaw)
        pebble(bu + 0.06, 0.144, bv - 0.016, 0.042, 0.032, 0.044, bootHi, yaw)
        // Stacked glowing lilac spring coils wrapping shin
        for (let j = 0; j < 3; j++) {
          turned(...f.at(bu + 0.008 + j * 0.008, 0.168 + j * 0.024, bv - 0.004), 8, [
            [0.038, 0, '#52328e'],
            [0.044, 0.01, bootHi],
            [0.037, 0.02, '#7a5fd4'],
          ])
        }
        // Slender mint leg angling forward to hip
        const hip = bi === 0 ? [-0.61, 0.56, 0.46] : [-0.56, 0.56, 0.43]
        line([[bu + 0.016, 0.225, bv - 0.008], [bu + 0.095, 0.4, bv - 0.045], hip], 0.028, [
          '#4ea688',
          '#9ef5c8',
          '#c8ffe0',
          '#6cc49e',
          '#3e8470',
        ])
      })
      // Cozy leaning coral-red & marigold patterned hoodie vest (faceted tubular torso)
      const spine = [
        [-0.61, 0.54, 0.45, 0.108, 0.082, '#d43f3c'],
        [-0.56, 0.64, 0.42, 0.118, 0.092, '#f05240'],
        [-0.51, 0.75, 0.39, 0.112, 0.088, '#ff6b4a'],
        [-0.47, 0.83, 0.37, 0.082, 0.068, '#ff8c4e'],
      ]
      let prevTorso
      for (const [tu, th, tv, rw, rd, col] of spine) {
        const rRing = row(10, a => vertex(tu + rw * cos(a), th, tv + rd * sin(a), col, 0.82 + 0.18 * sin(a + 0.6)))
        if (prevTorso) join(prevTorso, rRing)
        else for (let i = 1; i < rRing.length - 1; i++) face(rRing[0], rRing[i], rRing[i + 1])
        prevTorso = rRing
      }
      for (let i = 1; i < prevTorso.length - 1; i++) face(prevTorso[0], prevTorso[i], prevTorso[i + 1])
      // Marigold chevron trim bands across the hoodie vest
      for (const [u0, h0, v0, u1, h1, v1] of [
        [-0.66, 0.56, 0.51, -0.59, 0.62, 0.52],
        [-0.59, 0.62, 0.52, -0.52, 0.56, 0.5],
        [-0.64, 0.65, 0.49, -0.57, 0.71, 0.5],
        [-0.57, 0.71, 0.5, -0.5, 0.65, 0.48],
      ])
        line([[u0, h0, v0], [u1, h1, v1]], 0.009, gold)
      // Cozy folded hood collar behind neck & warm gold sleeve cuffs
      pebble(-0.5, 0.85, 0.39, 0.098, 0.052, 0.092, '#ff6042', -0.42)
      pebble(-0.47, 0.87, 0.37, 0.074, 0.032, 0.072, '#ffb04e', -0.32)
      // Expressive tilted mint alien head looking eagerly at the Pod
      pebble(-0.43, 0.96, 0.37, 0.122, 0.112, 0.098, mint, -0.18)
      pebble(-0.37, 0.94, 0.38, 0.062, 0.054, 0.062, '#a4f4c8', -0.12)
      // Sweeping 4-blade translucent-look indigo-lavender forked crystal crest
      for (let i = 0; i < 4; i++) {
        const q = i - 1.5
        const baseA = vertex(-0.44, 1.02 + 0.02 * q, 0.38, '#c6a8ff')
        const baseB = vertex(-0.52, 0.94 + 0.03 * q, 0.39, '#48228e')
        const tip = vertex(-0.78 + 0.04 * Math.abs(q), 1.05 + 0.082 * q, 0.38 + 0.02 * q, '#ea96ff')
        const ridge = vertex(-0.63, 1.05 + 0.058 * q, 0.43, '#885eff')
        const cap = vertex(-0.6, 1.07 + 0.05 * q, 0.32, '#9cbaff')
        face(baseA, baseB, ridge)
        face(baseB, tip, ridge)
        face(baseA, cap, ridge)
        face(ridge, cap, tip)
        face(baseA, cap, baseB)
        face(baseB, cap, tip)
      }
      // Big expressive glowing amber profile eye & happy smile
      pebble(-0.354, 0.978, 0.424, 0.044, 0.062, 0.024, '#531e3a', 0.14)
      pebble(-0.35, 0.978, 0.432, 0.038, 0.054, 0.022, '#ffbe34', 0.14)
      jewel(-0.335, 0.98, 0.446, 0.02, 0.04, 0.015, '#2f0d24')
      jewel(-0.34, 0.998, 0.458, 0.009, 0.013, 0.007, '#ffffff')
      jewel(-0.33, 0.968, 0.456, 0.005, 0.006, 0.005, '#fff4c2')
      line([[-0.37, 0.92, 0.418], [-0.346, 0.913, 0.414], [-0.328, 0.924, 0.406]], 0.005, [ink, ink, ink])
      // Left bracing arm onto tabletop corner & right reaching arm pressing lime '+' D-pad
      pebble(-0.49, 0.79, 0.32, 0.046, 0.048, 0.042, '#ff9e3d')
      line(
        [[-0.49, 0.79, 0.32], [-0.49, 0.755, 0.33], [-0.45, 0.738, 0.34]],
        0.026,
        ['#58b498', '#b8ffcb', '#8cf5ae', '#58b28c', '#3d8072'],
      )
      pebble(-0.44, 0.736, 0.34, 0.046, 0.022, 0.036, mint)
      pebble(-0.48, 0.78, 0.44, 0.048, 0.05, 0.042, '#ff9e3d')
      line(
        [[-0.48, 0.78, 0.44], [-0.36, 0.815, 0.37], [-0.235, 0.898, 0.27]],
        0.027,
        ['#58b498', '#c2ffd0', '#94f8b2', '#5eb892', '#3f8474'],
      )
      pebble(-0.22, 0.904, 0.258, 0.04, 0.028, 0.028, mint)
      for (let j = -1; j <= 1; j++) pebble(-0.19, 0.906 + j * 0.016, 0.242 + Math.abs(j) * 0.01, 0.034, 0.012, 0.014, mint, 0.18 * j)
    }

    // =========================================================================
    // 7) CHEERFUL ROUND PURPLE ALIEN ONLOOKER CLAPPING ON RIGHT BENCH
    //    Tucked neatly along the right north shelf run (clear walkable floor!).
    // =========================================================================
    {
      const bu = 2.1,
        bv = -1.42
      // Low mulberry-velvet listening bench against L2/W front (v = -1.74..-1.18)
      pool(...f.at(bu, FL - Y1 + 0.019, bv), 0.76, 0.36, '#1f0a2e', 0.86, 12)
      f.part('box', bu, 0.168, -1.46, 1.24, 0.152, 0.56, '#4d1c4c')
      f.part('box', bu, 0.252, -1.46, 1.26, 0.026, 0.58, '#76316e')
      tile(bu, 0.175, -1.178, 1.24, 0.152, '#2c0e38', '#65245d')
      tile(bu, 0.252, -1.168, 1.26, 0.024, '#cc7354', '#ffc482')
      // Seated purple alien body in cozy plum-and-gold trimmed cloak
      pool(...f.at(bu, 0.268, bv), 0.22, 0.18, '#260c36', 0.82, 10)
      turned(...f.at(bu, 0.266, bv), 12, [
        [0.185, 0, '#521a58'],
        [0.192, 0.018, '#ffbd42'],
        [0.178, 0.034, '#7a2b82'],
        [0.158, 0.15, '#9842a8'],
        [0.122, 0.24, '#b25ec4'],
        [0.094, 0.285, '#ffc852'],
        [0, 0.29, '#6c2474'],
      ])
      jewel(bu, 0.522, bv + 0.112, 0.024, 0.024, 0.014, '#ffe478')
      // Dangling cute lilac legs & little rounded feet over front bench edge
      for (const s of [-1, 1]) {
        const lu = bu + s * 0.082
        line(
          [[lu, 0.285, bv + 0.14], [lu + s * 0.008, 0.195, bv + 0.25], [lu + s * 0.012, 0.135, bv + 0.27]],
          0.025,
          ['#7d54b8', '#c89cff', '#ebd4ff', '#a676df', '#5b3890'],
        )
        pebble(lu + s * 0.014, 0.128, bv + 0.29, 0.036, 0.026, 0.048, '#d6b2ff')
      }
      // Big cheerful round glossy lavender-purple head tilted subtly toward the Pod
      turned(...f.at(bu, 0.665, bv + 0.02), 14, [
        [0, -0.125, '#6b3c9e'],
        [0.095, -0.102, '#9c64d8'],
        [0.148, -0.035, '#c696ff'],
        [0.156, 0.035, '#dfbeff'],
        [0.118, 0.102, '#f2deff'],
        [0, 0.128, '#c99eff'],
      ])
      // Signature single curled spiral lilac antenna/ear rising from crown
      line(
        [
          [bu, 0.78, bv],
          [bu + 0.02, 0.85, bv],
          [bu + 0.07, 0.91, bv + 0.01],
          [bu + 0.04, 0.96, bv + 0.02],
          [bu - 0.03, 0.95, bv + 0.03],
          [bu - 0.05, 0.89, bv + 0.02],
          [bu - 0.01, 0.86, bv + 0.02],
        ],
        0.024,
        ['#7640b2', '#c692ff', '#f2dcff', '#a46ee0', '#592c8f'],
      )
      // Chunky golden headphones over head
      line(
        row(13, (_, j) => {
          const a = (j * PI) / 12
          return [bu + 0.165 * cos(a), 0.665 + 0.152 * sin(a), bv + 0.02]
        }),
        0.018,
        gold,
      )
      for (const s of [-1, 1]) {
        f.part('post', bu + s * 0.164, 0.665, bv + 0.02, 0.058, 0.044, 0.058, '#e59a32', PI / 2)
        f.part('post', bu + s * 0.178, 0.665, bv + 0.02, 0.046, 0.018, 0.046, '#ffe278', PI / 2, 0, true)
        put('band', ...f.at(bu + s * 0.172, 0.665, bv + 0.02), 0.056, 0.056, 0.24, '#ffbe3b', 0, PI / 2, 0, true)
      }
      // Happy joyful closed-crescent smiling eyes, rosy cheeks & cheerful grin
      for (const s of [-1, 1]) {
        const eu = bu - 0.02 + s * 0.055
        line([[eu - 0.024, 0.682, bv + 0.168], [eu, 0.696, bv + 0.174], [eu + 0.024, 0.682, bv + 0.168]], 0.007, [ink, ink, ink])
        f.part('seed', eu + s * 0.015, 0.645, bv + 0.162, 0.024, 0.016, 0.012, '#ff86c0', 0, 0, true)
      }
      line([[bu - 0.048, 0.632, bv + 0.168], [bu - 0.02, 0.616, bv + 0.174], [bu + 0.008, 0.632, bv + 0.168]], 0.006, [ink, ink, ink])
      // Expressive lilac arms happily clapping above a glowing coral mini pocket-pod on lap!
      for (const s of [-1, 1]) {
        line(
          [[bu + s * 0.135, 0.505, bv + 0.06], [bu + s * 0.115, 0.465, bv + 0.16], [bu + s * 0.042, 0.505, bv + 0.2]],
          0.022,
          ['#7c50b8', '#cf9eff', '#f0dcff', '#a472de', '#5d3692'],
        )
        pebble(bu + s * 0.036, 0.51, bv + 0.21, 0.034, 0.032, 0.026, '#e4c8ff', s * 0.35)
      }
      // Mini pocket coral Pixel Pod in lap + 3 cheerful golden clap-rhythm sparkles!
      f.part('box', bu - 0.01, 0.435, bv + 0.18, 0.092, 0.106, 0.038, '#ff6e48', 0, -0.25)
      f.part('post', bu - 0.01, 0.452, bv + 0.204, 0.028, 0.012, 0.028, ink, 0, PI / 2)
      f.part('band', bu - 0.01, 0.452, bv + 0.207, 0.032, 0.032, 0.26, AQUA, 0, 0, true)
      f.part('box', bu - 0.028, 0.405, bv + 0.204, 0.022, 0.022, 0.01, LIME, 0, 0, true)
      jewel(bu + 0.022, 0.405, bv + 0.204, 0.014, 0.014, 0.01, COB)
      for (const [du, dh, rot] of [[-0.05, 0.59, 0.45], [0, 0.62, 0], [0.05, 0.59, -0.45]]) {
        f.part('box', bu + du, dh, bv + 0.22, 0.014, 0.052, 0.01, '#fff06a', rot, 0, true)
      }
      glow(bu, 0.54, bv + 0.22, 0.16, 0.14, '#ffd868', 0.34)
    }

    // =========================================================================
    // 8) HARDWOOD FLOOR ENHANCEMENTS: GLOWING 6-PETAL LOTUS STEP-PADS &
    //    WARM RADIAL PETAL LIGHT BLOOMS (Strictly in Pixel Pod floor zone!)
    // =========================================================================
    flowerPad(-1.52, 1.02, 0.35, 0.15)
    flowerPad(-1.56, 0.3, 0.32, 0.48)
    petalBloom(1.48, 0.58, 0.64, '#ffb448', '#ffe898', 0.62)
    petalBloom(2.12, -0.25, 0.58, '#ffac42', '#ffe48e', 0.56)
    petalBloom(2.88, -0.82, 0.5, '#ffa63c', '#ffdf86', 0.48)
    pool(-15.7, FL + 0.017, 75.85, 0.95, 0.68, '#ffaa4e', 0.32, 14)

    // =========================================================================
    // 9) LEFT FLUTED TANGERINE ACOUSTIC FIN NOTE-LIGHTS & TUNING-FORK SEEDLINGS
    //    (Scoped ONLY to z 75.3..78.1 beside Pixel Pod; Listening Room untouched!)
    // =========================================================================
    {
      const finZ = [75.3, 76.0, 76.7, 77.4, 78.1]
      const budCols = ['#ffda54', '#e286ff', '#54e8ff', '#ff9466']
      finZ.forEach((fz, fi) => {
        // Crisp glowing vertical warm-cream accent light tuck along upper fin ridge
        put('box', -18.392, 8.32, fz - 0.06, 0.024, 0.42, 0.024, '#fff2b8', 0, 0, 0, true)
        face(
          pt([-18.38, 8.05, fz - 0.12], '#ffd870', 1, 0),
          pt([-18.38, 8.05, fz + 0.02], '#fff4b8', 1, 0.42),
          pt([-18.38, 8.56, fz + 0.02], '#fff4b8', 1, 0.42),
          pt([-18.38, 8.56, fz - 0.12], '#ffd870', 1, 0),
        )
        if (fi > 0) {
          const c = budCols[(fi - 1) % budCols.length]
          const bx = -18.52,
            by = 6.235
          // Glowing translucent orb + golden miniature tuning-fork seedling in fin groove
          pool(bx + 0.14, FL + 0.018, fz, 0.44, 0.34, c, 0.46, 10)
          turned(bx, by, fz, 8, [[0.066, 0, '#582144'], [0.058, 0.014, '#e89c46'], [0.046, 0.024, '#2c1030']])
          turned(bx, by + 0.076, fz, 10, [
            [0, -0.054, '#6e2c5c'],
            [0.056, -0.018, c],
            [0.062, 0.022, c],
            [0.036, 0.056, '#fff4d6'],
            [0, 0.062, '#ffffff'],
          ])
          put('seed', bx + 0.018, by + 0.092, fz, 0.022, 0.022, 0.022, '#fffbe8', 0, 0, 0, true)
          wire([[bx, by + 0.13, fz], [bx, by + 0.195, fz]], 0.011, gold)
          wire(
            [
              [bx, by + 0.3, fz - 0.044],
              [bx, by + 0.208, fz - 0.038],
              [bx, by + 0.19, fz],
              [bx, by + 0.208, fz + 0.038],
              [bx, by + 0.3, fz + 0.044],
            ],
            0.011,
            gold,
          )
        }
      })
    }

    // =========================================================================
    // 10) PACKED BACKGROUND LISTENING SHELVES (L2/W: left & right boutique bays)
    // =========================================================================
    const shelf = (u, h, w) => {
      f.part('box', u, h - 0.038, -2.03, w, 0.076, 0.55, '#6b2e4d')
      tile(u, h - 0.015, -1.753, w, 0.024, '#c26550', '#ffd282')
    }
    // Left shelf bays (visible left of signboard, u = -2.28 .. -1.10)
    for (let j = 0; j < 3; j++) {
      const x = -2.02 + 0.355 * j
      f.part('box', x, 1.914, -2.115, 0.024, 0.024, 0.395, '#c47834')
      line(row(16, a => [x + 0.154 * cos(a), 1.756 + 0.162 * sin(a), -1.961]).concat([[x + 0.154, 1.756, -1.961]]), 0.012, silver)
      jewel(x, 1.916, -1.92, 0.038, 0.038, 0.038, YEL)
      for (let i = -2; i <= 2; i++)
        jewel(x + 0.154 * sin(i * 0.46), 1.756 - 0.162 * cos(i * 0.46), -1.961, 0.046, 0.048, 0.048, beats[(j + i + 4) % 4])
      f.part('box', x, 1.976, -1.873, 0.21, 0.021, 0.095, cream, 0, 0, true)
    }
    glow(-1.66, 1.82, -2.18, 0.68, 0.38, '#ffa238', 0.42)
    // Left middle shelf: stacked mint & periwinkle collectible synth boxes
    shelf(-1.66, 1.16, 1.18)
    for (const [bx, bw, bh, col, lid] of [
      [-2.04, 0.28, 0.22, '#4ea0c8', '#8ce0ff'],
      [-1.72, 0.26, 0.34, '#7ec482', '#c6f5a4'],
      [-1.4, 0.26, 0.36, '#88cc8a', '#d2faae'],
    ]) {
      f.part('box', bx, 1.16 + bh * 0.5, -1.94, bw, bh, 0.24, col)
      f.part('box', bx, 1.16 + bh + 0.016, -1.94, bw + 0.016, 0.032, 0.255, lid)
      tile(bx, 1.16 + bh * 0.58, -1.818, bw * 0.66, 0.038, '#fff2a8', '#ffe070')
    }
    f.part('box', -1.66, 1.59, -1.9, 0.86, 0.016, 0.09, '#ffe8a6', 0, 0, true)
    glow(-1.66, 1.38, -2.18, 0.62, 0.32, '#ff9e36', 0.38)
    // Left lower shelf: two angled satin-lined plum trays of glowing collectible sound orbs
    shelf(-1.66, 0.6, 1.18)
    for (const [ti, tx] of [-1.94, -1.38].entries()) {
      f.part('box', tx, 0.7, -1.94, 0.46, 0.16, 0.3, '#541e4d', 0, -0.24)
      f.part('box', tx, 0.72, -1.92, 0.4, 0.1, 0.24, '#2d0d34', 0, -0.24)
      for (let k = 0; k < 4; k++) {
        const ox = tx - 0.135 + k * 0.09
        jewel(ox, 0.76, -1.91, 0.044, 0.044, 0.044, beats[(ti * 2 + k) % 4])
      }
    }
    glow(-1.66, 0.86, -2.18, 0.6, 0.28, '#ff9634', 0.36)

    // Right shelf architectural dividers & warm brass-lipped bays
    for (const du of [1.24, 2.66, 3.76]) f.part('box', du, 1.06, -2.04, 0.095, 1.94, 0.56, '#4d1c4a')
    // Right Bay 1: upper tier (3 Pixel Pod retail cartons) + lower tier (echo spiral blister cards & mini synth)
    shelf(1.95, 1.06, 1.32)
    for (let i = 0; i < 3; i++) {
      const x = 1.55 + i * 0.4
      f.part('box', x, 1.31, -1.93, 0.29, 0.48, 0.16, '#642256')
      tile(x, 1.47, -1.848, 0.26, 0.095, '#c23e7e', '#6a2956')
      tile(x, 1.45, -1.844, 0.14, 0.014, cream)
      tile(x, 1.22, -1.846, 0.19, 0.175, '#f25018', '#ffa46c')
      dial(x, 1.295, 8, [[0.086, -1.844, '#ffaf6a'], [0.064, -1.836, VIO], [0.056, -1.831, ink]])
      for (let j = 0; j < 4; j++) tile(x + (j - 1.5) * 0.022, 1.295, -1.829, 0.016, 0.014, beats[j])
      for (const s of [-1, 1]) jewel(x + s * 0.048, 1.178, -1.836, 0.02, 0.02, 0.012, s < 0 ? LIME : COB)
      for (let j = -1; j < 2; j++) jewel(x + j * 0.048, 1.402 - 0.012 * j * j, -1.834, 0.022, 0.024, 0.022, beats[j + 1])
    }
    shelf(1.95, 0.462, 1.32)
    for (let i = 0; i < 2; i++) {
      const x = 1.52 + i * 0.34
      f.part('box', x, 0.695, -1.92, 0.25, 0.42, 0.12, '#342254')
      tile(x, 0.83, -1.858, 0.22, 0.082, '#7c62c8', '#4b3682')
      dial(x, 0.66, 10, [[0.094, -1.852, '#a4d8f2'], [0.082, -1.822, '#7c62ff'], [0.07, -1.808, '#1548b2']])
      line(
        row(14, (_, k) => [x + (0.07 - k * 0.0042) * cos(0.84 * k), 0.66 + (0.07 - k * 0.0042) * sin(0.84 * k), -1.798]),
        0.009,
        silver,
      )
    }
    // Right Bay 2: miniature golden triangular string synth (harp) + orbital chime globe on brass pedestals
    shelf(3.21, 0.703, 1.02)
    turned(...f.at(3.16, 0.703, -1.945), 10, [
      [0.11, 0, '#8c4a24'],
      [0.095, 0.028, '#e5a040'],
      [0.032, 0.042, '#ffd878'],
      [0.026, 0.12, '#c87c32'],
    ])
    const keys = [[2.89, 0.831, -1.945], [3.16, 1.475, -1.945], [3.5, 1.018, -1.945], [2.89, 0.831, -1.945]]
    line(keys, 0.024, gold)
    for (let j = 0; j < 3; j++) jewel(...keys[j], 0.044, 0.044, 0.042, beats[j])
    for (let i = 1; i < 10; i++) {
      const t = i / 10,
        u = 2.89 + 0.61 * t,
        top = t < 0.443 ? 0.831 + 1.454 * t : 1.475 - 0.82 * (t - 0.443)
      line([[u, 0.831 + 0.187 * t, -1.945], [u, top, -1.945]], 0.006, [cream, YEL, '#ffe6b2'])
    }
    turned(...f.at(3.52, 0.703, -1.914), 8, [[0.075, 0, '#7e4022'], [0.062, 0.024, '#e5a040'], [0.018, 0.24, '#c87c32']])
    jewel(3.52, 1.008, -1.914, 0.096, 0.09, 0.092, VIO)
    line(
      row(14, a => [3.52 + 0.135 * cos(a), 1.008 + 0.032 * cos(a) + 0.048 * sin(a), -1.914 + 0.108 * sin(a)]),
      0.01,
      gold,
    )
    // Right Bay 3: pair of split amethyst hand drums with brass lashings, chartreuse skins & mallets
    shelf(4.19, 0.703, 0.82)
    for (const s of [-1, 1]) {
      const x = 4.16 + s * 0.195,
        dh = s * 0.028
      turned(...f.at(x, 0.703, -2.03), 10, [
        [0.116, 0, '#521238'],
        [0.13, 0.048, '#ff9e4c'],
        [0.154, 0.195, '#b444f6', 0.016],
        [0.156, 0.322 + dh, '#58227e'],
        [0.17, 0.346 + dh, '#ffaa48'],
        [0.156, 0.368 + dh, cream],
        [0.136, 0.372 + dh, '#b8e420'],
        [0.078, 0.373 + dh, '#e4ff6a'],
        [0, 0.373 + dh, '#4c9c46'],
      ])
      for (let k = 0; k < 6; k++) {
        const a = (k * tau) / 6,
          a2 = ((k + 0.5) * tau) / 6
        line([[x + 0.13 * cos(a), 0.75, -2.03 + 0.13 * sin(a)], [x + 0.162 * cos(a2), 1.04 + dh, -2.03 + 0.162 * sin(a2)]], 0.006, gold)
      }
      line([[x - 0.112, 0.734, -1.81], [x + 0.084, 0.736, -1.81]], 0.014, gold)
      jewel(x + 0.096, 0.746, -1.81, 0.04, 0.04, 0.04, LIME)
    }
    // Warm golden under-shelf downlights & soft bay washes across all right bays
    for (const x of [1.62, 2.28, 3.21, 4.18]) {
      f.part('box', x, 1.977, -1.911, 0.39, 0.034, 0.2, '#6d3456')
      f.part('box', x, 1.954, -1.911, 0.28, 0.014, 0.14, '#ffe8aa', 0, 0, true)
      glow(x, 1.76, -2.18, 0.42, 0.44, '#ff9a2e', 0.5)
    }
    f.part('box', 1.95, 1.02, -1.91, 0.96, 0.014, 0.09, '#ffe4a2', 0, 0, true)
    glow(1.95, 0.78, -2.18, 0.58, 0.32, '#ff9830', 0.34)
  }

  // =====================================================================================================
  // ECHO PULSE (Products #281, active again; #282 retired) and EFFECTS DIAL (Products #283).
  // Echo Pulse: an alien drum for the bohemian music corner of the north run L2/W. The rawhide skin, surf wave and kraft tag are gone.
  // imgB45 (Local Astra's B4 master): the head now carries the master's carved copper rim with its ECHO PULSE lettering and rope lashings, flowing glass
}
