// Three original game cabinets against the east glass of the Midway.
import {cos, sin} from '../../core/scene-context.mjs'

export function buildGameCabinets(kit) {
  const {frame, FL, LIME, TAN, PINK, YEL, AQUA, VIO, CORAL, BRASS2, facePlate, marquee, ppl, ink, key, PI, tau} = kit

  // =====================================================================================================
  // THREE ORIGINAL GAME CABINETS against the east glass (back at x 39.94, facing west). Frame fc: u runs south, v runs west (toward the player).
  // Each has a lit marquee, a lit screen on a 12 degree tilt, a swooped control deck with a ball stick and lit buttons. Original names; clear before print.
  // =====================================================================================================
  const screenPaint = {
    spore: (a, w, h) => {
      a.fillStyle = '#173a80'
      a.fillRect(0, 0, w, h)
      a.fillStyle = '#46d6c5'
      for (let i = 0; i < 6; i++) a.fillRect(40 + i * 80, h * 0.6 + (i % 2) * 30, 64, h)
      a.fillStyle = '#ffd43a'
      a.fillRect(w * 0.58, h * 0.35, 70, 70)
      a.fillStyle = '#ff6a52'
      a.beginPath()
      a.arc(w * 0.3, h * 0.55, 46, Math.PI, 0)
      a.fill()
      a.fillRect(w * 0.3 - 46, h * 0.55, 92, 30)
      a.fillStyle = '#fff'
      a.fillRect(w * 0.3 - 20, h * 0.45, 12, 14)
      a.fillRect(w * 0.3 + 8, h * 0.45, 12, 14)
    },
    gloop: (a, w, h) => {
      a.fillStyle = '#2a0d4a'
      a.fillRect(0, 0, w, h)
      const cs = ['#b6ff1f', '#ff5fb8', '#47e4ff', '#ffd43a']
      for (let i = 0; i < 18; i++) {
        a.fillStyle = cs[(i * 7 + (i >> 2)) % 4]
        a.beginPath()
        a.arc(60 + (i % 6) * 72, h - 50 - Math.floor(i / 6) * 76, 32, 0, 7)
        a.fill()
      }
      a.fillStyle = '#ff6a52'
      a.beginPath()
      a.arc(w * 0.5, 60, 32, 0, 7)
      a.fill()
    },
    moon: (a, w, h) => {
      const g = a.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#16165a')
      g.addColorStop(1, '#5a1a72')
      a.fillStyle = g
      a.fillRect(0, 0, w, h)
      a.fillStyle = '#ffd43a'
      for (const [x, y, r] of [[0.3, 0.3, 38], [0.68, 0.28, 46], [0.5, 0.55, 40], [0.25, 0.72, 30], [0.75, 0.72, 34]]) {
        a.beginPath()
        a.arc(w * x, h * y, r, 0, 7)
        a.fill()
        a.strokeStyle = '#ff8a1f'
        a.lineWidth = 8
        a.stroke()
      }
      a.fillStyle = '#e8f0ff'
      a.beginPath()
      a.arc(w * 0.5, h * 0.92, 22, 0, 7)
      a.fill()
    },
  }
  function cab(cz, o) {
    const f = frame(39.94, FL, cz, PI),
      W = 1.1,
      Dp = o.depth || 0.95
    f.part('box', 0, 0.016, Dp / 2 + 0.02, W + 0.18, 0.006, Dp + 0.14, '#140a24')
    f.part('box', 0, 0.52, Dp / 2, W, 1.04, Dp - 0.05, o.c)
    f.part('box', 0, 0.05, Dp / 2 + 0.02, W + 0.06, 0.1, Dp, '#1c0f30')
    // Coin door bezel, twin lit amber coin-insert slots & coin-return cup on lower cabinet front
    f.part('box', 0, 0.52, Dp - 0.01, 0.44, 0.42, 0.03, '#180d2c')
    f.part('box', 0, 0.52, Dp + 0.008, 0.38, 0.36, 0.016, '#2a1844')
    for (const s of [-1, 1]) {
      f.part('box', s * 0.085, 0.6, Dp + 0.018, 0.07, 0.09, 0.014, BRASS2)
      f.part('box', s * 0.085, 0.6, Dp + 0.026, 0.042, 0.052, 0.01, '#ff9438', 0, 0, true)
      f.part('box', s * 0.085, 0.43, Dp + 0.018, 0.065, 0.065, 0.016, '#120820')
    }
    for (const s of [-1, 1]) {
      f.part('box', s * (W / 2 + 0.02), 1.2, Dp * 0.36, 0.06, 2.3, Dp * 0.72, o.c2)
      f.part('box', s * (W / 2 + 0.045), 1.1, Dp * 0.25, 0.02, 1.9, 0.12, o.stripe, 0, 0, true)
    }
    // control deck, swooped forward 14 degrees, with a ball stick and six lit buttons
    const dk = f.plane(0, 1.06, Dp * 0.72, -0.24)
    dk.p('box', 0, 0, 0, W + 0.02, 0.5, 0.07, o.c2)
    dk.p('post', -0.28, 0.04, 0.1, 0.016, 0.2, 0.016, '#ddd', 0, false, PI / 2)
    dk.p('seed', -0.28, 0.04, 0.2, 0.055, 0.055, 0.055, '#ff3b4f')
    for (let i = 0; i < 6; i++)
      dk.p(
        'seed',
        0.02 + (i % 3) * 0.13,
        -0.06 + Math.floor(i / 3) * 0.14,
        0.06,
        0.04,
        0.04,
        0.025,
        [YEL, AQUA, PINK, LIME, CORAL, VIO][i],
        0,
        false,
      )
    // screen on a 12 degree back-lean, in a dark bezel
    const sc = f.plane(0, 1.58, Dp * 0.55, -0.2)
    sc.p('box', 0, 0, 0, W - 0.06, 0.78, 0.09, '#150d24')
    ppl(f, sc, -0.2, 0, 0, 0.06, 0.84, 0.62, 'scr-' + o.key, screenPaint[o.key])
    // speaker grille louver slits beneath marquee
    for (let i = 0; i < 3; i++) f.part('box', 0, 1.96 + i * 0.032, 0.56, W - 0.32, 0.012, 0.02, '#140a24')
    // marquee on top
    if (o.round) {
      f.part('post', 0, 2.28, 0.5, 0.58, 0.05, 0.58, o.c2, 0, PI / 2)
      facePlate(f, 0, 2.28, 0.54, 1.12, 1.12, 'mq-' + o.key, (a, w, h) => {
        a.fillStyle = o.mbg
        a.beginPath()
        a.arc(w / 2, h / 2, w / 2 - 4, 0, 7)
        a.fill()
        a.strokeStyle = o.rule
        a.lineWidth = 14
        a.stroke()
        a.fillStyle = o.ink
        a.font = `900 ${Math.round(h * 0.2)}px sans-serif`
        a.textAlign = 'center'
        a.textBaseline = 'middle'
        a.fillText(o.l1, w / 2, h * 0.4, w * 0.7)
        a.fillText(o.l2, w / 2, h * 0.62, w * 0.7)
      })
      for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16
        f.part('seed', 0.56 * cos(a), 2.28 + 0.56 * sin(a), 0.55, 0.03, 0.03, 0.03, [YEL, PINK, AQUA][i % 3], 0, 0, true)
      }
    } else {
      f.part('box', 0, 2.28, 0.45, W, 0.42, 0.3, o.c2)
      facePlate(f, 0, 2.28, 0.605, W - 0.12, 0.34, 'mq-' + o.key, marquee(o.l1 + ' ' + o.l2, o.mbg, o.ink, o.rule))
      for (let i = 0; i < 9; i++) {
        f.part('seed', -0.5 + i * 0.125, 2.51, 0.61, 0.03, 0.03, 0.03, [YEL, PINK, AQUA][i % 3], 0, 0, true)
        f.part('seed', -0.5 + i * 0.125, 2.05, 0.61, 0.03, 0.03, 0.03, [AQUA, YEL, PINK][i % 3], 0, 0, true)
      }
    }
    o.top(f)
    // lit front kick strip, so the base reads at night
    f.part('box', 0, 0.12, Dp + 0.02, W - 0.1, 0.04, 0.02, o.stripe, 0, 0, true)
  }
  cab(25.75, {
    key: 'spore',
    c: '#157f7a',
    c2: '#0d5654',
    stripe: LIME,
    mbg: '#0d3a3a',
    ink: '#ffd43a',
    rule: LIME,
    l1: 'SPORE',
    l2: 'SPRINT',
    top: f => {
      f.part('half', 0, 2.5, 0.45, 0.7, 0.34, 0.3, LIME)
      for (const s of [-1, 1]) f.part('seed', s * 0.3, 2.78, 0.45, 0.05, 0.05, 0.05, PINK, 0, 0, true)
    },
  })
  cab(27.0, {
    key: 'gloop',
    c: '#5a2a9c',
    c2: '#3a1766',
    stripe: PINK,
    mbg: '#2a0d4a',
    ink: '#b6ff1f',
    rule: PINK,
    l1: 'GLOOP',
    l2: 'DROP',
    round: true,
    top: f => {
      f.part('dome', 0, 2.86, 0.5, 0.35, 0.3, 0.35, PINK)
      f.part('seed', 0, 3.2, 0.5, 0.06, 0.06, 0.06, YEL, 0, 0, true)
    },
  })
  {
    // Moon Marbles: a low table cabinet with a tilted lit playfield and an upright backbox with a star crown
    const f = frame(39.94, FL, 28.25, PI),
      W = 1.1
    f.part('box', 0, 0.016, 0.6, W + 0.18, 0.006, 1.22, '#140a24')
    f.part('box', 0, 0.5, 0.55, W, 0.98, 1.0, '#c9631a')
    f.part('box', 0, 0.05, 0.6, W + 0.06, 0.1, 1.1, '#1c0f30')
    // Coin door on Moon Marbles front apron
    f.part('box', 0, 0.48, 1.06, 0.42, 0.38, 0.03, '#180d2c')
    for (const s of [-1, 1]) f.part('box', s * 0.08, 0.56, 1.08, 0.044, 0.054, 0.012, '#ff9438', 0, 0, true)
    const pf = f.plane(0, 1.0, 0.75, -1.0)
    pf.p('box', 0, 0, 0, W - 0.1, 1.05, 0.06, '#150d24')
    ppl(f, pf, -1.0, 0, 0, 0.04, 0.92, 0.98, 'scr-moon', screenPaint.moon)
    for (const [a, b] of [[-0.2, 0.1], [0.2, 0.2], [0, -0.2]])
      pf.p('seed', a, b, 0.07, 0.08, 0.08, 0.05, CORAL, 0, false)
    f.part('box', 0, 1.7, 0.1, W, 1.35, 0.3, '#8f420e')
    f.part('box', 0, 2.0, 0.26, W - 0.1, 0.5, 0.04, '#150d24')
    facePlate(f, 0, 2.05, 0.285, W - 0.16, 0.38, 'mq-moon', marquee('MOON MARBLES', '#16165a', '#ffd43a', TAN))
    for (let i = 0; i < 9; i++) {
      f.part('seed', -0.5 + i * 0.125, 2.29, 0.29, 0.03, 0.03, 0.03, [YEL, PINK, AQUA][i % 3], 0, 0, true)
      f.part('seed', -0.5 + i * 0.125, 1.81, 0.29, 0.03, 0.03, 0.03, [AQUA, YEL, PINK][i % 3], 0, 0, true)
    }
    f.part('spire', 0, 2.62, 0.1, 0.34, 0.5, 0.2, YEL, 0, 0, true)
    for (const s of [-1, 1]) f.part('seed', s * 0.4, 2.4, 0.1, 0.07, 0.07, 0.07, PINK, 0, 0, true)
    f.part('box', 0, 0.12, 1.07, W - 0.1, 0.04, 0.02, YEL, 0, 0, true)
    for (const s of [-1, 1]) {
      f.part('post', s * 0.32, 1.05, 1.04, 0.04, 0.1, 0.04, '#ddd', 0, PI / 2)
      f.part('seed', s * 0.32, 1.05, 1.12, 0.06, 0.06, 0.06, s < 0 ? '#ff3b4f' : AQUA)
    }
  }

  // =====================================================================================================
}
