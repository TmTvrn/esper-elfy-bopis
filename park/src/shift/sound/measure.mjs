// Numbers and pictures for sounds nobody here can hear. In the lab page:
//   node tools/day-shot.mjs out.jpg --lab sound --size 1600x2000 --do "return (await import('/src/shift/sound/measure.mjs')).measure('device')"
import {DEVICE} from './device-voice.mjs'
import {RATE, renderCue, renderMusic, renderRide} from './render.mjs'
import {SCENES} from './lab-scenes.mjs'
import {MOODS} from './score.mjs'
import {TROUBLE} from './trouble-voice.mjs'
import {WORLD} from './world-voice.mjs'

const db = x => 20 * Math.log10(x + 1e-9)

// BS.1770 K-weighting at 48 kHz
const K = [
  [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585],
  [1, -2, 1, -1.99004745483398, 0.99007225036621],
]
function weigh(data) {
  let y = Float64Array.from(data)
  for (const [b0, b1, b2, a1, a2] of K) {
    let x1 = 0,
      x2 = 0,
      y1 = 0,
      y2 = 0
    for (let i = 0; i < y.length; i++) {
      const x = y[i],
        v = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
      x2 = x1
      x1 = x
      y2 = y1
      y1 = v
      y[i] = v
    }
  }
  return y
}

// loudness over 400 ms windows: the loudest one, and the gated mean
function loudness(channels) {
  const win = RATE * 0.4,
    hop = win / 4,
    w = channels.map(weigh),
    power = []
  for (let a = 0; a === 0 || a + win <= w[0].length; a += hop) {
    let sum = 0
    for (const y of w) for (let i = a; i < a + win && i < y.length; i++) sum += y[i] * y[i]
    power.push(sum / win)
  }
  const L = p => -0.691 + 10 * Math.log10(p + 1e-12),
    mean = l => l.reduce((a, b) => a + b, 0) / (l.length || 1),
    loud = power.filter(p => L(p) > -70),
    gated = loud.filter(p => L(p) > L(mean(loud)) - 10)
  return {max: L(Math.max(...power)), mean: L(mean(gated))}
}

function fft(re, im) {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j |= bit
    if (i < j) [re[i], re[j], im[i], im[j]] = [re[j], re[i], im[j], im[i]]
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len,
      wr = Math.cos(a),
      wi = Math.sin(a)
    for (let i = 0; i < n; i += len) {
      let cr = 1,
        ci = 0
      for (let k = 0; k < len / 2; k++) {
        const u = i + k,
          v = u + len / 2,
          tr = re[v] * cr - im[v] * ci,
          ti = re[v] * ci + im[v] * cr
        re[v] = re[u] - tr
        im[v] = im[u] - ti
        re[u] += tr
        im[u] += ti
        ;[cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr]
      }
    }
  }
}

const SIZE = 2048
function spectrum(mono, at) {
  const re = new Float64Array(SIZE),
    im = new Float64Array(SIZE)
  for (let i = 0; i < SIZE; i++) re[i] = (mono[at + i] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE))
  fft(re, im)
  return re.slice(0, SIZE / 2).map((r, i) => Math.hypot(r, im[i]) / (SIZE / 4))
}

export function analyse(buffer) {
  const channels = [buffer.getChannelData(0), buffer.getChannelData(1)],
    n = buffer.length,
    mono = channels[0].map((v, i) => (v + channels[1][i]) / 2)
  let peak = 0,
    step = 0,
    first = 0,
    last = 0,
    from = -1,
    to = 0
  for (const d of channels)
    for (let i = 0; i < n; i++) {
      const a = Math.abs(d[i])
      if (a > peak) peak = a
      if (i && Math.abs(d[i] - d[i - 1]) > step) step = Math.abs(d[i] - d[i - 1])
      if (i < 48) first = Math.max(first, a)
      if (i > n - 480) last = Math.max(last, a)
      if (a > 0.001) {
        from = from < 0 ? i : Math.min(from, i)
        to = Math.max(to, i)
      }
    }
  // where the energy sits
  let top = 0,
    sum = 0,
    low = 0
  for (let at = 0; at < n; at += SIZE) {
    const s = spectrum(mono, at)
    for (let i = 1; i < s.length; i++) {
      const p = s[i] * s[i]
      top += p * ((i * RATE) / SIZE)
      sum += p
      if ((i * RATE) / SIZE < 150) low += p
    }
  }
  const l = loudness(channels)
  return {
    peak: db(peak),
    lufs: l.max,
    mean: l.mean,
    centroid: top / (sum || 1),
    under150: low / (sum || 1),
    long: Math.max(0, to - from) / RATE,
    start: db(first),
    end: db(last),
    step,
    mono,
  }
}

const W = 380,
  H = 170,
  SPEC = 112
/** A picture of one sound: its envelope over its spectrogram, 60 Hz to 14 kHz on a log scale. */
function draw(title, a, seconds) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  g.fillStyle = '#0c1220'
  g.fillRect(0, 0, W, H)
  const image = g.createImageData(W, SPEC),
    hop = Math.max(1, Math.floor(a.mono.length / W))
  for (let x = 0; x < W; x++) {
    const s = spectrum(a.mono, x * hop - SIZE / 4)
    for (let y = 0; y < SPEC; y++) {
      const hz = 60 * (14000 / 60) ** (1 - y / SPEC),
        v = Math.max(0, Math.min(1, (db(s[Math.round((hz * SIZE) / RATE)]) + 90) / 70)),
        i = (y * W + x) * 4
      image.data.set([255 * v ** 1.6, 230 * v ** 0.9, 70 + 150 * Math.sin(v * 2.4), 255], i)
    }
  }
  g.putImageData(image, 0, H - SPEC)
  g.fillStyle = '#7fe3d0'
  for (let x = 0; x < W; x++) {
    let m = 0
    for (let i = x * hop; i < (x + 1) * hop; i++) m = Math.max(m, Math.abs(a.mono[i] || 0))
    g.fillRect(x, 36 - m * 20, 1, Math.max(0.5, m * 40))
  }
  g.fillStyle = '#fff'
  g.font = '12px sans-serif'
  g.fillText(`${title}   ${a.peak.toFixed(1)} dB  ${a.lufs.toFixed(1)} LUFS  ${Math.round(a.centroid)} Hz  ${seconds} s`, 5, 12)
  return c
}

const SHEETS = {
  device: () => Object.keys(DEVICE).map(n => [n, () => renderCue(n), 2.6]),
  world: () => [...Object.keys(WORLD), 'siren', 'crowd'].map(n => [n, () => renderCue(n, {}, 3.2), 3.2]),
  trouble: () => Object.keys(TROUBLE).map(n => [n, () => renderCue(n, {}, 3), 3]),
  voices: () =>
    [
      ['boss', {who: 'boss', text: 'Where is order twelve? They are waiting.', mood: 'cross'}],
      ['mimi', {who: 'mimi', text: 'I can take that one out, if you like!', mood: 'happy'}],
      ['speaker', {who: 'pa', text: 'Attention. A car has arrived in bay two.', speaker: true}],
      ['question', {who: 'juno', text: 'Did you see the doughnut?'}],
    ].map(([n, o]) => [n, () => renderCue('speak', o, 3.5), 3.5]),
  ride: () => Object.entries(SCENES).map(([n, state]) => [n, () => renderRide(state, 4), 4]),
  music: () => Object.keys(MOODS).map(n => [n, () => renderMusic(n, {tension: n === 'rush' ? 1 : 0}, 20), 20]),
}

/** Draws the pictures of one sheet into the page and returns its table. */
export async function measure(sheet, only = null) {
  document.body.replaceChildren()
  document.body.style.cssText = 'margin:0;background:#05080f;display:flex;flex-wrap:wrap;gap:6px;overflow:auto;align-content:start'
  const rows = [['name', 'peak', 'LUFSmax', 'LUFSmean', 'centroid', '<150Hz', 'long', 'start', 'end', 'step'].join('\t')]
  for (const [name, make, seconds] of SHEETS[sheet]()) {
    if (only && !only.includes(name)) continue
    const a = analyse(await make())
    document.body.append(draw(name, a, seconds))
    rows.push(
      [
        name,
        a.peak.toFixed(1),
        a.lufs.toFixed(1),
        a.mean.toFixed(1),
        Math.round(a.centroid),
        a.under150.toFixed(2),
        a.long.toFixed(2),
        Math.round(a.start),
        Math.round(a.end),
        a.step.toFixed(3),
      ].join('\t'),
    )
  }
  return rows.join('\n')
}

// the planned loudness of each layer alone, in LUFS at default settings
const PLAN = {pad: -39, bass: -39, pluck: -40, lead: -37, bell: -39, reed: -39, kick: -42, shake: -50, tok: -49}

/** Each layer of a mood alone against the plan: mood, layer, measured, planned, difference, peak. */
export async function layers(mood, names) {
  const rows = []
  for (const layer of names) {
    const a = analyse(await renderMusic(mood, {tension: mood === 'rush' ? 1 : 0}, 20, layer))
    rows.push([mood, layer, a.mean.toFixed(1), PLAN[layer], (a.mean - PLAN[layer]).toFixed(1), a.peak.toFixed(1)].join('\t'))
  }
  return rows.join('\n')
}
