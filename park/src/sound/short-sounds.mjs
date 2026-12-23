// Short sounds: [seconds, recipe, loops]. The recipe's tools (k) are in synth.mjs.
export const SHOTS = {
  // the job game
  scan: [
    0.22,
    k => {
      k.tone({f: 1900, type: 'square', d: 0.07, g: 0.12, lp: 4200})
      k.tone({t: 0.07, f: 2540, d: 0.11, g: 0.16})
    },
  ],
  wrong: [
    0.5,
    k => {
      for (const t of [0, 0.19]) k.tone({t, f: 150, f2: 118, type: 'sawtooth', hold: 0.08, d: 0.09, g: 0.3, lp: 900})
    },
  ],
  picked: [
    0.45,
    k => {
      k.tone({f: 520, f2: 1040, d: 0.11, g: 0.22})
      k.bell(0.09, 1560, 0.14, 0.3, 0, [1, 2.01])
    },
  ],
  tote: [
    0.4,
    k => {
      k.noise({type: 'lowpass', f: 520, d: 0.09, g: 0.6})
      k.tone({f: 130, f2: 80, d: 0.13, g: 0.3})
      k.noise({t: 0.06, f: 2200, q: 3, d: 0.05, g: 0.12})
    },
  ],
  bell: [1.6, k => k.bell(0, 880, 0.3, 1.5)],
  order: [
    0.9,
    k => {
      k.bell(0, 740, 0.22, 0.45, 0, [1, 2.41])
      k.bell(0.17, 988, 0.2, 0.6, 0, [1, 2.41])
    },
  ],
  late: [
    1,
    k => {
      for (let i = 0; i < 4; i++) k.tone({t: i * 0.21, f: i % 2 ? 587 : 740, type: 'triangle', hold: 0.07, d: 0.08, g: 0.24})
    },
  ],
  done: [
    1.3,
    k => {
      ;[1, 1.26, 1.68, 2.12].forEach((r, i) => k.bell(i * 0.085, 466 * r, 0.16, 0.8, (i - 1.5) * 0.3, [1, 2.01]))
      k.noise({t: 0.3, type: 'highpass', f: 6000, a: 0.05, d: 0.5, g: 0.06})
    },
  ],
  // the little things that answer a touch (guest/touch.mjs): short, low and soft
  tap_thud: [
    0.5,
    k => {
      k.tone({f: 150, f2: 70, d: 0.16, g: 0.3})
      k.noise({t: 0.01, type: 'lowpass', f: 500, d: 0.1, g: 0.25})
      k.noise({f: 2600, q: 2, a: 0.01, d: 0.07, g: 0.05})
    },
  ],
  tap_pour: [
    3,
    k => {
      k.noise({f: 1500, q: 1.1, a: 0.15, hold: 2.4, d: 0.3, g: 0.16})
      k.noise({type: 'lowpass', f: 520, a: 0.2, hold: 2.3, d: 0.35, g: 0.14})
      for (let t = 0.2; t < 2.6; t += k.r(0.07, 0.16))
        k.tone({t, f: k.r(420, 820), f2: k.r(900, 1400), d: 0.05, g: 0.05, pan: k.r(-0.2, 0.2)})
    },
  ],
  tap_foam: [
    3,
    k => {
      k.noise({type: 'lowpass', f: 1800, a: 0.2, hold: 2, d: 0.4, g: 0.1})
      for (let t = 0.1; t < 2.6; t += k.r(0.04, 0.1))
        k.tone({t, f: k.r(500, 1100), f2: k.r(1200, 1800), d: 0.035, g: 0.06, pan: k.r(-0.3, 0.3)})
    },
  ],
  tap_slide: [
    1.3,
    k => {
      k.noise({f: 700, f2: 1100, q: 2, a: 0.15, hold: 0.5, d: 0.2, g: 0.2})
      k.tone({t: 0.95, f: 220, f2: 120, d: 0.12, g: 0.2})
      k.bell(0.97, 520, 0.08, 0.25, 0, [1, 2.32])
    },
  ],
  tap_chime: [1.8, k => [523, 440, 494, 330].forEach((f, i) => k.bell(i * 0.3, f, 0.16, 0.8, 0, [1, 2.01, 3.9]))],
  tap_song: [
    5,
    k => {
      ;[262, 392, 523, 659, 784].forEach((f, i) => {
        k.bell(i * 0.16, f, 0.13 - 0.015 * i, 2.6, (i % 2 ? 1 : -1) * 0.4, [1, 2.01, 3.01])
        k.tone({t: 0.1 + i * 0.16, f, a: 0.5, d: 2.6, g: 0.035})
      })
      for (let i = 0; i < 14; i++) k.bell(0.5 + i * 0.17, k.r(1100, 2600), 0.03, 0.7, k.r(-0.8, 0.8), [1, 2.4])
    },
  ],
  tap_stroke: [1, k => k.bell(0, 294, 0.24, 0.9, 0, [1, 2.01, 3.02])],
  tap_paper: [
    0.4,
    k => {
      k.noise({type: 'highpass', f: 2400, a: 0.03, d: 0.16, g: 0.09})
      k.noise({t: 0.12, f: 1400, q: 1, d: 0.1, g: 0.1})
    },
  ],
  tap_rustle: [
    1.6,
    k => {
      for (let i = 0; i < 26; i++)
        k.noise({
          t: i * 0.035 + k.r(0, 0.02),
          type: 'highpass',
          f: k.r(2200, 4600),
          a: 0.004,
          d: 0.035,
          g: 0.09 * Math.sin((Math.PI * (i + 1)) / 28),
          pan: k.r(-0.4, 0.4),
        })
      k.tone({t: 0.95, f: 520, f2: 760, a: 0.03, d: 0.14, g: 0.12, lp: 1600})
    },
  ],
  tap_hop: [
    0.7,
    k => {
      k.tone({f: 260, f2: 520, a: 0.02, d: 0.16, g: 0.2, type: 'triangle', lp: 1400})
      k.tone({t: 0.3, f: 390, f2: 660, a: 0.02, d: 0.2, g: 0.18, type: 'triangle', lp: 1400})
    },
  ],
  tap_sit: [
    0.5,
    k => {
      k.noise({type: 'lowpass', f: 420, a: 0.03, d: 0.18, g: 0.3})
      k.tone({t: 0.05, f: 190, f2: 160, type: 'triangle', a: 0.05, d: 0.18, g: 0.07, lp: 700})
    },
  ],
  tap_capsule: [
    2.6,
    k => {
      for (let i = 0; i < 6; i++) k.noise({t: i * 0.14 + i * i * 0.006, f: k.r(900, 1400), q: 6, d: 0.04, g: 0.25 * (1 - i / 9)})
      k.tone({t: 1.55, f: 300, f2: 900, d: 0.09, g: 0.25})
      ;[660, 880, 1100].forEach((f, i) => k.bell(1.8 + i * 0.11, f, 0.09, 0.5, 0, [1, 2.01]))
    },
  ],
  tap_click: [
    0.2,
    k => {
      k.noise({f: 1700, q: 5, a: 0.002, d: 0.03, g: 0.3})
      k.noise({t: 0.07, f: 1100, q: 5, a: 0.002, d: 0.04, g: 0.2})
    },
  ],
  bin: [
    0.55,
    k => {
      k.noise({f: 800, q: 1.5, d: 0.14, g: 0.45})
      k.bell(0.02, 310, 0.16, 0.35, 0, [1, 2.32, 3.9])
      k.noise({t: 0.2, type: 'lowpass', f: 300, d: 0.12, g: 0.3})
    },
  ],
  mop: [
    1.2,
    k => {
      for (const [t, a, b] of [[0, 500, 1800], [0.52, 1900, 600]]) {
        k.noise({t, f: a, f2: b, q: 1.3, a: 0.2, d: 0.3, g: 0.4})
        k.noise({t: t + 0.05, type: 'highpass', f: 4000, a: 0.2, d: 0.25, g: 0.07})
      }
    },
  ],
  wind: [
    1.65,
    k => {
      let t = 0
      for (let i = 0; i < 16; i++) {
        k.noise({t, f: 1500 + i * 60, q: 8, a: 0.002, d: 0.025, g: 0.35})
        t += 0.11 - i * 0.0042
      }
      k.tone({t, f: 300, f2: 900, type: 'triangle', a: 0.02, d: 0.25, g: 0.12, lp: 2000})
    },
  ],
  // the evening show: a deep thump, a rush of air and a long crackle
  burst: [
    2.8,
    k => {
      k.tone({f: 86, f2: 38, d: 0.5, g: 0.7})
      k.noise({type: 'lowpass', f: 420, f2: 120, d: 0.6, g: 0.8})
      k.noise({t: 0.02, type: 'highpass', f: 2600, d: 0.12, g: 0.12})
      for (let i = 0; i < 34; i++)
        k.noise({
          t: 0.35 + i * 0.055 + k.r(0, 0.04),
          type: 'highpass',
          f: k.r(2600, 5200),
          a: 0.001,
          d: 0.02,
          g: 0.16 * (1 - i / 36),
          pan: k.r(-0.8, 0.8),
        })
    },
  ],
  shell: [
    1.3,
    k => {
      k.noise({f: 500, f2: 1500, q: 4, a: 0.12, hold: 0.5, d: 0.6, g: 0.2})
      k.tone({f: 900, f2: 1700, a: 0.15, hold: 0.4, d: 0.6, g: 0.035})
    },
  ],
  // the hourly turn of the tide: the spring draws breath and surges, then five soft bells as the light reaches you
  tide: [
    7,
    k => {
      k.noise({type: 'lowpass', f: 160, f2: 900, a: 2.8, hold: 0.6, d: 3.2, g: 0.75})
      k.noise({type: 'bandpass', f: 500, f2: 1800, q: 0.8, a: 3, hold: 0.4, d: 3, g: 0.3})
      k.tone({f: 55, f2: 82, a: 2.4, hold: 0.8, d: 3, g: 0.4})
      for (let i = 0; i < 26; i++)
        k.tone({
          t: 2.6 + i * 0.12 + k.r(0, 0.08),
          f: k.r(500, 1100),
          f2: k.r(1200, 2300),
          d: k.r(0.04, 0.09),
          g: 0.07 * (1 - i / 30),
          pan: k.r(-0.6, 0.6),
        })
    },
  ],
  turned: [
    4.4,
    k => {
      ;[1, 1.125, 1.5, 1.875, 2.25].forEach((r, i) => k.bell(i * 0.19, 523 * r, 0.15, 2.6, (i - 2) * 0.3, [1, 2.01]))
      k.noise({type: 'highpass', f: 3200, a: 0.7, hold: 0.3, d: 1.6, g: 0.08})
    },
  ],
  // near sounds of the northern lands (near_) and what each does when the tide passes (act_)
  near_yard: [
    1.7,
    k => {
      k.noise({f: 900, f2: 2600, q: 0.8, a: 0.04, hold: 0.12, d: 0.5, g: 0.2})
      k.noise({t: 0.7, type: 'lowpass', f: 700, d: 0.09, g: 0.3})
      k.bell(0.72, 410, 0.09, 0.35, 0.2, [1, 2.32, 3.9])
      k.bell(0.95, 365, 0.05, 0.3, -0.2, [1, 2.32])
    },
  ],
  near_dig: [
    1.8,
    k => {
      for (let i = 0; i < 4; i++) {
        const f = k.r(1500, 2300)
        k.noise({t: i * 0.38, f: f * 1.3, q: 5, a: 0.002, d: 0.05, g: 0.3})
        k.bell(i * 0.38, f, 0.05, 0.4, ((i % 2) - 0.5) * 0.5, [1, 2.41])
      }
      k.noise({t: 1.5, f: 1300, q: 2, d: 0.12, g: 0.08})
    },
  ],
  near_ink: [
    2,
    k => {
      for (const t of [0, 0.9]) {
        k.noise({t, type: 'lowpass', f: 420, a: 0.1, hold: 0.25, d: 0.2, g: 0.3})
        k.tone({t: t + 0.42, f: 120, f2: 78, d: 0.12, g: 0.2})
        k.noise({t: t + 0.5, type: 'highpass', f: 3000, a: 0.03, d: 0.16, g: 0.08})
      }
    },
  ],
  near_tumble: [
    1.6,
    k => {
      for (const [t, f] of [[0, 300], [0.32, 390], [0.8, 330]]) {
        k.tone({t, f, f2: f * 1.5, type: 'triangle', a: 0.02, d: 0.14, g: 0.13, lp: 1500})
        k.noise({t, type: 'lowpass', f: 380, d: 0.12, g: 0.2})
      }
    },
  ],
  near_games: [
    1.5,
    k => {
      let t = 0
      for (let i = 0; i < 9; i++) {
        k.noise({t, f: k.r(1100, 1900), q: 6, a: 0.001, d: 0.03, g: 0.32 * (1 - i / 11), pan: i % 2 ? 0.2 : -0.2})
        t += 0.05 + i * 0.016
      }
      k.noise({t: 1.2, type: 'lowpass', f: 600, d: 0.06, g: 0.25})
    },
  ],
  near_skiff: [
    2,
    k => {
      k.tone({f: 180, f2: 250, type: 'triangle', a: 0.3, hold: 0.4, d: 0.5, g: 0.09, lp: 900})
      for (let i = 0; i < 9; i++) k.noise({t: 0.2 + i * 0.13, f: 1500, q: 9, a: 0.001, d: 0.02, g: 0.18})
      k.noise({t: 1.5, type: 'lowpass', f: 500, d: 0.1, g: 0.3})
    },
  ],
  act_yard: [
    5.5,
    k => {
      k.noise({type: 'lowpass', f: 500, f2: 1500, a: 0.3, hold: 0.6, d: 1.2, g: 0.3})
      for (let i = 0; i < 9; i++) {
        const t = 1.1 + i * (0.62 - i * 0.028)
        k.noise({t, f: 700, f2: 1600, q: 0.9, a: 0.03, d: 0.26, g: 0.26})
        k.tone({t, f: 95, f2: 60, d: 0.13, g: 0.2})
      }
      k.tone({t: 0.2, f: 466, type: 'triangle', a: 0.08, hold: 0.5, d: 0.5, g: 0.08, lp: 1500, vib: [5, 4]})
      k.tone({t: 0.2, f: 587, type: 'triangle', a: 0.08, hold: 0.5, d: 0.5, g: 0.06, lp: 1500, vib: [5, 4]})
    },
  ],
  act_skiff: [
    4,
    k => {
      for (const [t, f] of [[0, 196], [1.5, 262]])
        for (const m of [1, 1.5]) k.tone({t, f: f * m, type: 'sawtooth', a: 0.2, hold: 0.7, d: 0.6, g: 0.08, lp: 800, vib: [4, 2]})
      for (let i = 0; i < 16; i++) k.noise({t: 0.2 + i * 0.2, f: 1700, q: 9, a: 0.001, d: 0.02, g: 0.12})
    },
  ],
  act_dig: [
    4.6,
    k => {
      ;[523, 587, 784, 880, 1175].forEach((f, i) => k.bell(i * 0.36, f, 0.13, 2.4, (i - 2) * 0.3, [1, 2.41, 4.2]))
      k.tone({t: 1.9, f: 60, f2: 84, a: 0.7, hold: 0.6, d: 1, g: 0.25})
      k.noise({t: 2.3, f: 240, q: 4, a: 0.2, d: 1, g: 0.12})
    },
  ],
  act_ink: [
    4.6,
    k => {
      for (let i = 0; i < 13; i++) {
        const t = i * 0.32
        k.noise({t, type: 'lowpass', f: 480, a: 0.02, d: 0.14, g: 0.3})
        k.tone({t: t + 0.1, f: 130, f2: 85, d: 0.07, g: 0.16})
      }
      for (let i = 0; i < 34; i++)
        k.noise({t: 0.6 + i * 0.1 + k.r(0, 0.05), type: 'highpass', f: k.r(2600, 4800), a: 0.004, d: 0.05, g: 0.09, pan: k.r(-0.7, 0.7)})
    },
  ],
  act_tumble: [
    4.4,
    k => {
      for (let i = 0; i < 7; i++) k.noise({t: i * 0.24, f: k.r(900, 1500), q: 5, a: 0.002, d: 0.05, g: 0.22, pan: i % 2 ? 0.3 : -0.3})
      k.bell(1.8, 1320, 0.08, 0.5)
      for (const [t, f] of [[2.3, 440], [2.6, 620], [3.2, 520]])
        k.tone({t, f, f2: f * 1.4, type: 'triangle', a: 0.03, d: 0.2, g: 0.14, lp: 1800})
      k.tone({t: 2.2, f: 95, f2: 70, type: 'sawtooth', a: 0.5, hold: 0.4, d: 0.9, g: 0.08, lp: 320})
    },
  ],
  act_games: [
    3.4,
    k => {
      for (const s of [0, 0.35]) {
        let t = s
        for (const n of [0.75, 0.6, 0.4]) {
          k.noise({t, f: 1300, q: 5, a: 0.001, d: 0.05, g: 0.34, pan: s ? 0.25 : -0.25})
          k.tone({t, f: 210, f2: 150, d: 0.05, g: 0.16, pan: s ? 0.25 : -0.25})
          t += n
        }
      }
      ;[660, 880, 1320].forEach((f, i) => k.bell(2.35 + i * 0.09, f, 0.1, 0.7, 0, [1, 2.01]))
    },
  ],
  // the puppets' chatter while they play, the sleeping machine's hum and breath
  near_chat: [
    2.2,
    k => {
      let t = 0
      for (const [pitch, n] of [[430, 5], [260, 4]]) {
        for (let i = 0; i < n; i++) {
          k.syllable(t, {pitch: pitch * k.r(0.85, 1.2), g: 0.5, dur: k.r(0.07, 0.13), pan: pitch > 300 ? -0.2 : 0.2})
          t += k.r(0.11, 0.18)
        }
        t += 0.2
      }
    },
  ],
  sleeper: [
    5,
    k => {
      k.hum(4, 55, 0.16)
      k.hum(4, 82.5, 0.07)
      k.hum(4, 110.5, 0.03)
      k.bed(4, {f: 220, g: 0.09, swell: 0.5, wave: 1, brown: true})
    },
    true,
  ],
  near_breath: [
    3,
    k => {
      k.noise({type: 'lowpass', f: 220, f2: 700, a: 1, d: 0.8, g: 0.3})
      k.noise({t: 1.5, type: 'lowpass', f: 600, f2: 180, a: 0.2, d: 1.1, g: 0.22})
    },
  ],
  // sounds that belong to a place
  spring: [
    5,
    k => {
      k.bed(4, {type: 'bandpass', f: 1300, q: 0.8, g: 0.14, swell: 0.25, wave: 7})
      k.bed(4, {f: 380, g: 0.16, brown: true})
      k.every(4, 0.05, 0.22, t => k.tone({t, f: k.r(380, 900), f2: k.r(900, 1900), d: k.r(0.03, 0.09), g: k.r(0.03, 0.11)}))
    },
    true,
  ],
  train: [
    5,
    k => {
      k.bed(4, {f: 210, g: 0.55, brown: true})
      k.bed(4, {type: 'bandpass', f: 520, q: 2, g: 0.1, swell: 0.5, wave: 9})
      k.hum(4, 92, 0.09)
      k.hum(4, 138.5, 0.05)
      k.hum(4, 277, 0.015)
    },
    true,
  ],
  // the Lantern March: two drums walking and a pipe tune over them, eight beats to the loop
  march: [
    4,
    k => {
      for (let i = 0; i < 8; i++) {
        const t = i * 0.5
        k.tone({t, f: 96, f2: 58, d: 0.18, g: i % 2 ? 0.22 : 0.4})
        k.noise({t: t + 0.25, f: 1800, q: 1.2, d: 0.07, g: 0.14})
        if (i % 4 === 3) k.noise({t: t + 0.375, f: 1800, q: 1.2, d: 0.06, g: 0.1})
      }
      ;[523, 659, 784, 659, 880, 784, 659, 587, 523, 659, 784, 1046, 880, 784, 587, 659].forEach((f, i) =>
        k.tone({t: i * 0.25, f, type: 'triangle', a: 0.015, hold: 0.1, d: 0.12, g: 0.13, vib: [6, 4]}),
      )
    },
    true,
  ],
  strike: [
    3.4,
    k => {
      k.bell(0, 523, 0.34, 3.2, 0, [1, 2.76, 5.4])
      k.noise({type: 'highpass', f: 3000, d: 0.04, g: 0.2})
    },
  ],
  // four rising notes, one for each wind-up toy that passes a marble on (lands/clockwork-garden/clock-machines.mjs)
  ...Object.fromEntries(
    [587, 659, 784, 1047].map((f, i) => [
      'step' + (i + 1),
      [
        1.3,
        k => {
          k.bell(0, f, 0.22, 1.1, 0, [1, 2.76, 5.4])
          k.noise({t: 0.02, f: 900 + i * 150, q: 6, d: 0.05, g: 0.2})
        },
      ],
    ]),
  ),
  marble: [
    1.8,
    k => {
      let u = 0
      for (let i = 0; i < 30; i++) {
        k.noise({t: u, f: 400 + i * 16, q: 9, d: 0.04, g: 0.34})
        u += 0.055 - i * 0.0008
      }
    },
  ],
  growl: [
    2.6,
    k => {
      for (const [f, g] of [[52, 0.3], [55.5, 0.25]])
        k.tone({f: f * 1.3, f2: f * 0.8, type: 'sawtooth', a: 0.5, hold: 0.7, d: 1, g, lp: 340, vib: [11, 7]})
      k.noise({type: 'lowpass', f: 500, f2: 180, a: 0.6, hold: 0.5, d: 1.1, g: 0.3})
      for (let i = 0; i < 12; i++) k.noise({t: 0.5 + i * 0.1, f: 300, q: 4, d: 0.05, g: 0.18})
    },
  ],
  till: [
    0.3,
    k => {
      k.tone({f: 2100, d: 0.06, g: 0.16})
      k.tone({t: 0.09, f: 2100, d: 0.09, g: 0.14})
    },
  ],
  lift: [
    1.9,
    k => {
      k.bell(0, 1046, 0.2, 1.2, 0, [1, 2.01])
      k.bell(0.32, 784, 0.18, 1.4, 0, [1, 2.01])
    },
  ],
  drip: [
    0.6,
    k => {
      const f = k.r(800, 1400)
      k.tone({f, f2: f * 1.9, d: 0.08, g: 0.3})
      k.tone({t: 0.2, f: f * 0.96, f2: f * 1.7, d: 0.07, g: 0.1})
    },
  ],
}
// footsteps by floor
const STEPS = {
  stone: [900, 2, 0.05, 0.5, 2600],
  wood: [420, 5, 0.07, 0.6, 0],
  metal: [1500, 9, 0.11, 0.4, 2900],
  gravel: [2300, 0.9, 0.09, 0.45, 900],
  soft: [300, 0.8, 0.06, 0.5, 0],
  rubber: [520, 1.5, 0.05, 0.55, 0],
  wet: [1100, 1.4, 0.13, 0.5, 4200],
}
for (const [m, [f, q, d, g, ring]] of Object.entries(STEPS))
  SHOTS['step_' + m] = [
    0.3,
    k => {
      k.noise({f, q, a: 0.004, d, g})
      k.tone({f: 110, f2: 70, d: 0.06, g: 0.22})
      if (ring)
        m === 'metal'
          ? k.bell(0.005, ring * 0.4, 0.05, 0.14, 0, [1, 2.7])
          : k.noise({t: 0.03, type: 'highpass', f: ring, a: 0.01, d: d * 0.9, g: g * 0.25})
    },
  ]
// what cue() may play
export const CUES = [
  'scan',
  'wrong',
  'picked',
  'tote',
  'bell',
  'order',
  'late',
  'done',
  'bin',
  'mop',
  'wind',
  'shell',
  'burst',
  'tide',
  'turned',
  'tap_thud',
  'tap_pour',
  'tap_foam',
  'tap_slide',
  'tap_chime',
  'tap_stroke',
  'tap_song',
  'tap_paper',
  'tap_rustle',
  'tap_hop',
  'tap_sit',
  'tap_capsule',
  'tap_click',
]
