// Faces: eyes that blink and look, brows that carry the mood, and three mouths of which one shows at a time.
import {INK, WHITE} from './rig.mjs'

/**
 * Adds a face to F, riding `head`. at: [x,y,z] the middle of the face on the head's front (front is -z).
 * o: {prefix, r eye radius, gap, iris, brow color, mouth width, drop (mouth under eyes), teeth, ink}
 */
export function face(F, head, at, o = {}) {
  const p = o.prefix || '',
    [x, y, z] = at,
    r = o.r || 0.07,
    gap = o.gap ?? r * 1.5,
    mw = o.mouth || r * 1.6,
    drop = o.drop ?? r * 2.1,
    ink = o.ink || INK
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const ex = x + s * gap
    F.bone(p + 'eye' + side, head, [ex, y, z])
    F.draw(p + 'eye' + side, b => {
      b.ball(r * 1.14, ex, y, z + 0.012, {c: ink, detail: 2, s: [1, 1.08, 0.34]})
      b.ball(r, ex, y, z - 0.004, {c: WHITE, glow: true, detail: 2, s: [1, 1.08, 0.42]})
    })
    F.bone(p + 'pupil' + side, p + 'eye' + side, [ex, y, z])
    F.draw(p + 'pupil' + side, b => {
      b.ball(r * 0.66, ex, y - r * 0.04, z - r * 0.34, {c: o.iris || '#3f8f9a', glow: true, detail: 2, s: [1, 1.08, 0.3]})
      b.ball(r * 0.4, ex, y - r * 0.06, z - r * 0.5, {c: INK, glow: true, detail: 2, s: [1, 1.15, 0.3]})
      b.ball(r * 0.15, ex + r * 0.22, y + r * 0.26, z - r * 0.64, {c: WHITE, glow: true, detail: 0})
    })
    F.bone(p + 'brow' + side, head, [ex, y + r * 1.5, z - 0.03])
    F.draw(p + 'brow' + side, b =>
      b.bar(
        [[ex - r * 0.95, y + r * 1.42, z - 0.02], [ex, y + r * 1.72, z - 0.04], [ex + r * 0.95, y + r * 1.42, z - 0.02]],
        r * 0.17,
        {c: o.brow || ink, n: 5, seg: 6},
      ),
    )
  }
  const my = y - drop,
    w = mw / 2,
    t = r * 0.17
  F.bone(p + 'smile', head, [x, my, z])
  F.draw(p + 'smile', b => {
    const lip = (lift, sag, out) => [
      [x - w, my + w * lift, z],
      [x - w * 0.5, my - w * sag * 0.3, z - out],
      [x, my - w * sag, z - out - 0.004],
      [x + w * 0.5, my - w * sag * 0.3, z - out],
      [x + w, my + w * lift, z],
    ]
    b.bar(lip(0.34, 0.2, 0.02), t, {c: ink, n: 5, seg: 12})
    if (!o.teeth) return
    // a wide grin full of one long even row
    b.slab(
      [[-w * 0.9, w * 0.26], [w * 0.9, w * 0.26], [w * 0.55, -w * 0.12], [0, -w * 0.2], [-w * 0.55, -w * 0.12]],
      0.012,
      x,
      my,
      z - 0.01,
      {c: WHITE, glow: true},
    )
    for (let i = -3; i <= 3; i++) b.box(0.006, w * (0.36 - Math.abs(i) * 0.055), 0.006, x + i * w * 0.22, my + w * (0.03 + Math.abs(i) * 0.03), z - 0.02, {c: '#b9b0cf'})
    b.bar(lip(0.34, -0.24, 0.02), t * 0.9, {c: ink, n: 5, seg: 12})
  })
  F.bone(p + 'frown', head, [x, my, z])
  F.draw(p + 'frown', b =>
    b.bar([[x - w * 0.7, my - w * 0.22, z], [x, my + w * 0.1, z - 0.025], [x + w * 0.7, my - w * 0.22, z]], t, {c: ink, n: 5, seg: 8}),
  )
  F.bone(p + 'open', head, [x, my, z - 0.012])
  F.draw(p + 'open', b => {
    b.ball(w * 0.62, x, my - w * 0.02, z - 0.012, {c: ink, detail: 2, s: [1, 0.78, 0.28]})
    b.ball(w * 0.36, x, my - w * 0.22, z - 0.034, {c: '#e0607a', glow: true, detail: 1, s: [1, 0.55, 0.3]})
  })
}

// how each mood holds the face: eye height, brow tilt (positive: stern), brow lift, and which mouth
const MOODS = {
  happy: {eye: 1, tilt: -0.08, lift: 0.3, mouth: 'smile'},
  glad: {eye: 0.62, tilt: -0.16, lift: 0.6, mouth: 'smile'},
  calm: {eye: 0.84, tilt: 0, lift: 0, mouth: 'smile'},
  flat: {eye: 0.6, tilt: 0.05, lift: -0.2, mouth: 'frown', thin: 0.25},
  cross: {eye: 0.72, tilt: 0.42, lift: -0.45, mouth: 'frown'},
  sad: {eye: 0.82, tilt: -0.42, lift: -0.1, mouth: 'frown'},
  shock: {eye: 1.3, tilt: -0.1, lift: 0.9, mouth: 'open'},
}

/** Holds a face in a mood. state keeps the blink and the talking between frames. keepSmile: a smile that never leaves. */
export function emote(fig, state, dt, {mood = 'calm', talk = false, look = 0, up = 0, prefix = '', seed = 0, keepSmile = false, r = 0.07}) {
  const B = fig.bones,
    m = MOODS[mood] || MOODS.calm,
    s = (state['face' + prefix] ??= {blink: 1 + seed, eye: m.eye, tilt: m.tilt, lift: m.lift, mouth: 0, t: seed * 3})
  s.t += dt
  s.blink -= dt
  if (s.blink < -0.12) s.blink = 1.6 + ((s.t * 7.31 + seed) % 2.8)
  const k = Math.min(1, dt * 10)
  s.eye += (m.eye - s.eye) * k
  s.tilt += (m.tilt - s.tilt) * k
  s.lift += (m.lift - s.lift) * k
  const shut = s.blink < 0 ? 0.08 : 1
  // two waves beat against each other, so talking never ticks
  const want = talk ? 0.25 + 0.75 * Math.abs(Math.sin(s.t * 11.3) * Math.sin(s.t * 4.7 + 1)) : 0
  s.mouth += (want - s.mouth) * Math.min(1, dt * 22)
  for (const [side, sign] of [['L', -1], ['R', 1]]) {
    B[prefix + 'eye' + side].scale.y = s.eye * shut
    const pupil = B[prefix + 'pupil' + side]
    pupil.position.x = look * r * 0.3
    pupil.position.y = up * r * 0.3
    const brow = B[prefix + 'brow' + side]
    brow.rotation.z = sign * s.tilt
    brow.position.y = fig.rest[prefix + 'brow' + side].y + s.lift * r * 0.55
  }
  const talking = s.mouth > 0.06,
    shown = keepSmile ? 'smile' : talking ? 'open' : m.mouth
  for (const name of ['smile', 'frown', 'open']) B[prefix + name].scale.setScalar(name === shown ? 1 : 0.001)
  if (shown === 'open') B[prefix + 'open'].scale.y = talking ? 0.35 + s.mouth : 1
  if (shown === 'frown' && m.thin) B[prefix + 'frown'].scale.y = m.thin
  if (keepSmile && talking) {
    B[prefix + 'open'].scale.set(0.5, 0.08 + s.mouth * 0.34, 1)
    B[prefix + 'open'].position.y = fig.rest[prefix + 'open'].y - r * 1.05
  }
}
