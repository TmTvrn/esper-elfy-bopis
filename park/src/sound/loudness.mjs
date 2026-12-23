// Loudness: K-weighted, gated mean in dB, the measure the lands are matched by.
const TAU = Math.PI * 2

function biquad(type, f, q, gain, fs) {
  const A = Math.pow(10, gain / 40),
    w = (TAU * f) / fs,
    c = Math.cos(w),
    al = Math.sin(w) / (2 * q),
    s = 2 * Math.sqrt(A) * al
  const [b0, b1, b2, a0, a1, a2] =
    type === 'high'
      ? [
          A * (A + 1 + (A - 1) * c + s),
          -2 * A * (A - 1 + (A + 1) * c),
          A * (A + 1 + (A - 1) * c - s),
          A + 1 - (A - 1) * c + s,
          2 * (A - 1 - (A + 1) * c),
          A + 1 - (A - 1) * c - s,
        ]
      : [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al]
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0]
}

function loudness(channels, fs) {
  const win = Math.round(fs * 0.4),
    hop = win >> 2,
    n = channels[0].length,
    power = new Float64Array(Math.max(1, Math.floor((n - win) / hop) + 1))
  for (const data of channels) {
    const y = Float64Array.from(data)
    for (const [b0, b1, b2, a1, a2] of [biquad('high', 1682, 0.707, 4, fs), biquad('pass', 38, 0.5, 0, fs)]) {
      let x1 = 0,
        x2 = 0,
        y1 = 0,
        y2 = 0
      for (let i = 0; i < n; i++) {
        const x = y[i],
          v = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2 = x1
        x1 = x
        y2 = y1
        y1 = v
        y[i] = v
      }
    }
    for (let j = 0; j < power.length; j++) {
      let s = 0
      const a = j * hop,
        e = Math.min(n, a + win)
      for (let i = a; i < e; i++) s += y[i] * y[i]
      power[j] += s / (e - a)
    }
  }
  const L = p => -0.691 + 10 * Math.log10(p + 1e-12),
    mean = l => l.reduce((a, b) => a + b, 0) / (l.length || 1)
  let kept = [...power].filter(p => L(p) > -70)
  const gate = L(mean(kept)) - 10
  kept = kept.filter(p => L(p) > gate)
  return L(mean(kept))
}

// Bring a buffer to a loudness without letting its peak pass `peak`.
export function level(buf, target, peak) {
  const ch = Array.from({length: buf.numberOfChannels}, (_, c) => buf.getChannelData(c))
  let top = 0
  for (const d of ch) for (const v of d) top = Math.max(top, Math.abs(v))
  if (top < 1e-5) return buf
  let g = Math.pow(10, (target - loudness(ch, buf.sampleRate)) / 20)
  // peaks above the ceiling are rounded off, not allowed to hold the whole layer down
  g = Math.min(g, (peak * 2.2) / top)
  for (const d of ch)
    for (let i = 0; i < d.length; i++) {
      const v = d[i] * g,
        a = Math.abs(v),
        knee = peak * 0.6
      d[i] = a <= knee ? v : Math.sign(v) * (knee + (peak - knee) * Math.tanh((a - knee) / (peak - knee)))
    }
  return buf
}
