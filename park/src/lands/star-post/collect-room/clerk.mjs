// Charming Alien Pickup Clerk behind the counter (pearlescent lavender-mint
// alien with glowing star antennae, expressive dark eyes with catchlights,
// Star Post teal-and-brass uniform vest) + glowing star-wrapped gift bags
// lined up ready for collection on the marble pickup counter.
import {Set3, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('clerk')

  // ── 1. CHARMING ALIEN PICKUP CLERK BEHIND THE COUNTER (x = +0.92, z = +0.18, facing -x toward guest) ──
  const cx = 0.92, cz = 0.18
  // Standing legs & Star Post uniform trousers (behind counter, grounded cleanly on y = 0)
  for (const lz of [-0.11, 0.11]) {
    s.add('cloth', turned([[0.075, 0], [0.068, 0.78]], 10), {at: [cx, 0, cz + lz], a: '#1e2c44', b: '#0e1624', smooth: 45})
  }
  // Star Post teal-and-brass tailored uniform tunic & flared vest collar
  s.add('cloth', turned([[0.18, 0.74], [0.22, 1.02], [0.21, 1.32], [0.12, 1.42]], 14), {
    at: [cx, 0, cz], a: '#1c6c7a', b: '#0e3a46', smooth: 45,
  })
  // Brass uniform trim lapels, belt, and golden star name-pin on chest (-x)
  s.add('brass', turned([[0.135, 0], [0.145, 0.05]], 12), {at: [cx, 1.40, cz], a: '#f0c458', smooth: 45})
  s.add('brass', star(0.058, 0.023, 0.012, 5), {at: [cx - 0.195, 1.28, cz + 0.08], turn: [0, -PI / 2, 0], a: '#ffe484'})
  // Smooth pearlescent lavender-mint alien neck & sculpted expressive head
  s.add('skin', turned([[0.068, 0], [0.062, 0.10]], 10), {at: [cx, 1.43, cz], a: '#c8f0e4', b: '#78b4a8', smooth: 45})
  s.add('skin', ball(0.20, 2), {at: [cx, 1.66, cz], size: [0.96, 1.08, 1.04], a: '#c8f0e4', b: '#78b4a8', smooth: 45})
  // Twin playful curved alien antennae with glowing golden star bulbs on top of head!
  for (const az of [-0.08, 0.08]) {
    s.add('skin', tube([
      [cx, 1.83, cz + az], [cx - 0.03, 1.96, cz + az * 1.5], [cx - 0.06, 2.06, cz + az * 2.1],
    ], 0.016, {n: 6, steps: 8}), {a: '#b4e8d8', b: '#68a498', smooth: 45})
    s.add('lamp', ball(0.038, 1), {at: [cx - 0.06, 2.08, cz + az * 2.1], a: '#ffe48a', smooth: 45})
  }
  // Large expressive glossy dark-indigo almond eyes + bright white catchlights + warm smile facing -x
  for (const ez of [-0.082, 0.082]) {
    s.add('eye', ball(0.044, 2), {at: [cx - 0.175, 1.68, cz + ez], size: [0.55, 1.15, 0.95], a: '#16122e', smooth: 45})
    s.add('lamp', ball(0.013, 1), {at: [cx - 0.198, 1.70, cz + ez - 0.014], a: '#ffffff', smooth: 40})
    s.add('cloth', ball(0.032, 1), {at: [cx - 0.17, 1.60, cz + ez * 1.35], size: [0.5, 0.7, 1.0], a: '#ff8ea8', smooth: 40})
  }
  s.add('cloth', tube([
    [cx - 0.185, 1.57, cz - 0.055], [cx - 0.195, 1.545, cz], [cx - 0.185, 1.57, cz + 0.055],
  ], 0.010, {n: 5, steps: 6}), {a: '#8c3254', smooth: 40})

  // Left arm raised in a cheerful welcome wave; right arm presenting the glowing rose gift bag!
  s.add('cloth', tube([[cx, 1.32, cz - 0.21], [cx - 0.16, 1.44, cz - 0.34], [cx - 0.22, 1.62, cz - 0.36]], 0.046, {n: 8, steps: 10}), {
    a: '#1c6c7a', b: '#0e3a46', smooth: 45,
  })
  s.add('skin', ball(0.048, 1), {at: [cx - 0.22, 1.66, cz - 0.36], a: '#c8f0e4', smooth: 45})
  s.add('cloth', tube([[cx, 1.32, cz + 0.21], [cx - 0.24, 1.24, cz + 0.30], [cx - 0.48, 1.28, cz + 0.28]], 0.046, {n: 8, steps: 10}), {
    a: '#1c6c7a', b: '#0e3a46', smooth: 45,
  })
  s.add('skin', ball(0.048, 1), {at: [cx - 0.50, 1.28, cz + 0.28], a: '#c8f0e4', smooth: 45})

  // ── 2. GLOWING STAR-WRAPPED GIFT BAGS & RIBBONED PARCELS READY ON THE PICKUP COUNTER (top y = 1.06) ──
  const giftBag = (bx, by, bz, yaw, col, glowTrim) => {
    // Tapered glossy gift bag body
    s.add('paper', block(0.24, 0.32, 0.28, 0.018), {at: [bx, by + 0.16, bz], turn: [0, yaw, 0], a: '#ffffff', tint: col})
    // Glowing tissue-paper puff peeking out of bag top
    s.add('lamp', ball(0.11, 1), {at: [bx, by + 0.34, bz], size: [0.9, 0.65, 1.15], a: glowTrim, smooth: 40})
    // Looped brass/cream carry handles on top
    for (const dx of [-0.07, 0.07]) {
      s.add('brass', ring(0.068, 0.010, {n: 12, m: 4}), {
        at: [bx + Math.cos(yaw) * dx, by + 0.34, bz - Math.sin(yaw) * dx],
        turn: [0, -PI / 2 + yaw, 0], a: '#f0c458', smooth: 40,
      })
    }
    // Golden 5-point Star Post seal on front (-x) of gift bag
    s.add('lamp', star(0.072, 0.028, 0.014, 5), {
      at: [bx - Math.cos(yaw) * 0.128, by + 0.17, bz + Math.sin(yaw) * 0.128],
      turn: [0, -PI / 2 + yaw, 0], a: '#ffe484',
    })
  }

  // Hero gift bag being presented right in front of the alien clerk
  giftBag(-0.08, 1.06, 0.45, 0.14, '#ff6490', '#fff0c8')
  // Ready-for-pickup gift bags neatly lined along the marble counter
  giftBag(-0.06, 1.06, -1.18, -0.18, '#38d8c8', '#c8fff8')
  giftBag(-0.10, 1.06, -1.72, 0.10, '#f4c848', '#fff4cc')
  giftBag(-0.06, 1.06, 1.72, -0.12, '#8a72e8', '#e4d8ff')

  return {group: s.finish(), tick: () => {}}
}
