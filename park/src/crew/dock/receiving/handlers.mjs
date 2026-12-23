// Two uniformed dock workers and a marshalling spotter in the receiving bay.
import {addScaled} from '../../../core/points.mjs'
import {cos, sin} from '../../../core/scene-context.mjs'

export function buildDockHandlers({
  mint,
  cobalt,
  orange,
  shade,
  both,
  block,
  ink,
  navy,
  steel,
  bar,
  drum,
  gold,
  ring,
  join,
  cap,
  sun,
  mix,
  orb,
  cream,
  glowDisc,
  plum,
  lime,
  tri,
  rose,
  paper,
}) {
  // ======================================================================================================
  // 3. TWO DISTINCT UNIFORMED ALIEN DOCK WORKERS + DISTANT MARSHALING SPOTTER
  //    Coral inspector (petal crest, cobalt coveralls, yellow X-harness, scanner pistol);
  //    Lanky jade unpacker (glowing mint antennae, teal vest, elbow gloves lifting toy locomotive);
  //    Lime spotter (saffron vest, twin glowing marshaling wands).
  // ======================================================================================================
  function handler(x, z, inspect, spotter = false) {
    const skin = inspect ? '#f05177' : spotter ? '#7ccc51' : '#25bfae',
      shine = inspect ? '#ffb989' : mint,
      coat = inspect ? cobalt : spotter ? orange : '#0a8396'
    const h = inspect ? 1.69 : spotter ? 1.76 : 1.85
    shade(x, z, 0.54, 0.46, 0.145)
    // Chunky boots with yellow trim & knee guards on coveralls.
    for (const s of both) {
      const u = x + s * 0.128
      block(u, 0.216, z - 0.049, 0.2, 0.215, 0.325, ink, navy, 0.038)
      block(u, 0.12, z - 0.049, 0.212, 0.042, 0.335, '#35305a', steel)
      bar([u, 0.285, z], [u + s * 0.012, 0.784, z], 0.095, inspect ? '#2554b5' : '#3b467a')
      drum(u, 0.355, z, 0.118, 0.062, gold, 1, 6)
      if (inspect) block(u, 0.58, z - 0.082, 0.12, 0.14, 0.065, navy, steel, 0.02)
    }
    // Torso & hi-vis reflective belt + crisp X-pattern harness straps (front & back).
    const lo = ring(x, 0.687, z, inspect ? 0.305 : 0.275, 0.215, 1, 8),
      hi = ring(x - 0.045, 1.335, z - 0.066, inspect ? 0.248 : 0.22, inspect ? 0.184 : 0.165, 1, 8)
    join(lo, hi, navy, coat)
    cap(hi, coat)
    drum(x, 0.875, z - 0.01, 0.305, 0.072, sun, 1, 8, 0.238)
    if (inspect) {
      for (const s of both) block(x + s * 0.23, 0.85, z + 0.06, 0.11, 0.13, 0.09, navy, gold, 0.02) // yellow-trimmed tool pouches
    }
    for (const s of both) {
      bar([x + s * 0.165, 0.9, z + 0.164], [x - 0.058 - s * 0.165, 1.335, z + 0.082], 0.03, gold, 0.042)
      bar([x + s * 0.15, 0.9, z - 0.16], [x - 0.05 - s * 0.15, 1.32, z - 0.17], 0.028, sun, 0.038)
      const goal = spotter
        ? [x + 0.54 * s, 1.58 + s * 0.125, z - 0.14]
        : inspect
          ? s < 0
            ? [-49.31, 1.35, 64.93]
            : [-49.18, 1.35, 64.86]
          : [-53.72 + s * 0.19, 1.67, 64.48]
      const joint = spotter
        ? [x + s * 0.35, 1.12, z - 0.18]
        : inspect
          ? [x - 0.08 + s * 0.24, 1.08, z - 0.28]
          : [x + s * 0.27, 1.25, z - 0.52]
      bar([x - 0.046 + s * 0.19, 1.275, z - 0.046], joint, 0.104, coat)
      if (inspect) drum(...mix([x - 0.046 + s * 0.19, 1.275, z - 0.046], joint, 0.62), 0.116, 0.07, sun, 1, 6) // short sleeve cuff trim
      bar(joint, goal, 0.078, inspect ? skin : navy) // coral bare forearms vs jade dark elbow gloves
      orb(...goal, 0.095, 0.085, 0.092, inspect ? skin : navy, inspect ? shine : steel)
      if (spotter) {
        const tip = addScaled(goal, [s * 0.095, 0.36, 0])
        bar(goal, tip, 0.032, gold)
        orb(...tip, 0.05, 0.065, 0.05, sun, cream, 6)
        glowDisc(tip[0] + 0.04, tip[1], tip[2], 0.24, 0.24, 0, sun, 0.45)
      }
    }
    // Hip radio with glowing green LED & whip antenna.
    block(x + 0.186, 0.815, z + 0.172, 0.112, 0.242, 0.098, ink, plum, 0.02)
    orb(x + 0.196, 0.905, z + 0.224, 0.02, 0.02, 0.02, lime, cream, 5)
    block(x + 0.198, 0.97, z + 0.165, 0.017, 0.135, 0.022, ink)
    drum(x - 0.05, 1.395, z - 0.104, 0.132, 0.255, skin)
    const cx = x - 0.148,
      cz = z - 0.166
    orb(cx, h, cz, inspect ? 0.306 : 0.278, inspect ? 0.268 : 0.292, inspect ? 0.286 : 0.268, skin, shine, 9)
    if (inspect) {
      // Lush 3-fin swept-back coral petal crest with sunlit peach tips.
      for (let j = -1; j <= 1; j++) {
        const p = [cx + 0.02, h + 0.155, cz + j * 0.102],
          q = [cx + 0.275, h + 0.44 - 0.045 * j * j, cz + j * 0.18]
        const m = mix(p, q, 0.48)
        for (const s of both) {
          const r = addScaled(m, [s * 0.115, -s * 0.065, 0]),
            v = addScaled(m, [0, 0, 0.078 * s])
          tri(p, r, v, rose, skin, shine)
          tri(q, r, v, shine, skin, shine)
          tri(p, r, addScaled(m, [0, 0, -s * 0.078]), rose, skin, skin)
          tri(q, r, addScaled(m, [0, 0, -s * 0.078]), shine, skin, skin)
        }
      }
    } else if (spotter) {
      for (const s of both) {
        bar([cx + 0.18 * s, h + 0.08, cz], [cx + 0.32 * s, h + 0.22, cz + 0.05], 0.038, skin)
        orb(cx + 0.32 * s, h + 0.22, cz + 0.05, 0.055, 0.055, 0.055, lime, cream, 6)
      }
    } else
      for (const s of both) {
        const mid = [cx + 0.135 * s, h + 0.33, cz - 0.02],
          t = [cx + 0.185 * s, h + 0.485, cz - 0.062]
        bar([cx + 0.105 * s, h + 0.18, cz], mid, 0.022, skin)
        bar(mid, t, 0.02, skin)
        orb(...t, 0.068, 0.076, 0.068, mint, '#ffffff', 7)
        glowDisc(t[0] + 0.02, t[1], t[2], 0.16, 0.16, 0, mint, 0.42)
      }
    // Three expressive glossy alien eyes with crisp white catchlights.
    for (const j of [-1, 0, 1]) {
      const t = -2.64 + j * 0.76,
        p = [cx + 0.264 * cos(t), h + 0.04 - 0.056 * j * j, cz + 0.264 * sin(t)]
      orb(...p, 0.102, 0.118, 0.09, paper, cream)
      orb(...addScaled(p, [-0.066, -0.01, -0.014]), 0.052, 0.068, 0.069, ink)
      orb(...addScaled(p, [-0.083, 0.02, 0.036]), 0.025, 0.024, 0.025, '#ffffff')
    }
  }
  handler(-48.9, 65.5, true)
  handler(-53.5, 65.5, false)
  handler(-57, 72.4, false, true)
}
