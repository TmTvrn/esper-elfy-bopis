// The arched performer entrance beside the bandstand.
import {cos, sin} from '../../core/scene-context.mjs'

export function buildPerformerDoor(kit) {
  const {beam, frame, FL, YEL, BRASS, BRASS2, PLUM, facePlate, marquee, PI} = kit
  // PERFORMER ENTRANCE: timber-and-brass stage-door arch with gathered velvet curtains, porthole swing doors, warm flanking sconces and threshold mat.
  // Mounted proud of the north return wall (south face z 34.82) on the bandstand's west flank (x 26.02..27.46); clear walk-through width 1.14 m (>= 1.1 m).
  // =====================================================================================================
  {
    const fd = frame(26.74, FL, 34.82, -PI / 2),
      TIMB = '#5b3120',
      VELV = '#8a1d4b',
      VELV2 = '#631236'
    // Recessed backstage shadow box, warm corridor transom glow, and double swing doors with amber portholes
    fd.part('box', 0, 1.22, 0.016, 1.32, 2.44, 0.03, '#170a28')
    fd.part('box', 0, 2.35, 0.04, 1.2, 0.05, 0.02, '#ffcf82', 0, 0, true)
    for (const s of [-1, 1]) {
      fd.part('box', s * 0.305, 1.15, 0.046, 0.59, 2.28, 0.036, '#3b1c54') // swing-door leaf
      fd.part('box', s * 0.305, 0.62, 0.066, 0.46, 0.72, 0.016, '#28103c') // lower recessed panel
      fd.part('box', s * 0.305, 0.16, 0.068, 0.54, 0.22, 0.016, BRASS2) // brass kick plate
      fd.part('box', s * 0.305, 1.02, 0.082, 0.38, 0.045, 0.035, BRASS) // brass push bar
      fd.part('post', s * 0.3, 1.62, 0.066, 0.13, 0.024, 0.13, BRASS, 0, PI / 2) // porthole bezel
      fd.part('post', s * 0.3, 1.62, 0.076, 0.098, 0.02, 0.098, '#ffd588', 0, PI / 2, true) // warm backstage porthole glow
    }
    fd.part('box', 0, 1.15, 0.068, 0.02, 2.28, 0.02, '#170a28') // centre meeting stile
    // Heavy timber-and-brass jamb pilasters (inner structural width 1.24 m, outer 1.44 m: x 26.02..27.46)
    for (const s of [-1, 1]) {
      fd.part('box', s * 0.67, 1.2, 0.11, 0.1, 2.4, 0.22, TIMB)
      fd.part('box', s * 0.67, 0.08, 0.125, 0.13, 0.16, 0.25, BRASS2) // grounded brass plinth shoe
      fd.part('box', s * 0.67, 0.17, 0.12, 0.115, 0.03, 0.24, BRASS)
      fd.part('box', s * 0.67, 1.24, 0.222, 0.026, 1.94, 0.014, BRASS) // front brass inlay
      fd.part('box', s * 0.67, 2.36, 0.135, 0.14, 0.1, 0.27, BRASS) // capital bracket
    }
    // Timber-and-brass stage-door lintel (h 2.36..2.60) with PERFORMERS · STAFF marquee, crowned by arched brass pediment (h 2.60..2.96)
    fd.part('box', 0, 2.48, 0.12, 1.48, 0.24, 0.24, TIMB)
    fd.part('box', 0, 2.36, 0.24, 1.48, 0.03, 0.03, BRASS)
    fd.part('box', 0, 2.6, 0.24, 1.48, 0.03, 0.03, BRASS)
    fd.part('box', 0, 2.48, 0.225, 1.32, 0.21, 0.05, PLUM)
    facePlate(fd, 0, 2.48, 0.254, 1.24, 0.17, 'staff', marquee('PERFORMERS · STAFF', '#7a183a', '#ffd43a', '#ffb845'))
    fd.part('half', 0, 2.6, 0.12, 1.44, 0.36, 0.2, PLUM)
    for (let k = 0; k < 11; k++) {
      const a = 0.1 + ((PI - 0.2) * k) / 10
      fd.part('box', 0.7 * cos(a), 2.6 + 0.36 * sin(a), 0.22, 0.16, 0.05, 0.04, BRASS, Math.atan2(-0.36 * cos(a), 0.7 * sin(a)))
    }
    for (let k = 0; k < 7; k++) {
      const a = 0.2 + ((PI - 0.4) * k) / 6
      fd.part('seed', 0.61 * cos(a), 2.6 + 0.3 * sin(a), 0.235, 0.032, 0.032, 0.032, k % 2 ? YEL : '#ffcf78', 0, 0, true)
    }
    fd.part('seed', 0, 2.99, 0.2, 0.065, 0.065, 0.065, '#ffb845', 0, 0, true) // arch crown beacon
    // Gathered velvet backstage curtains tucked tight against the jambs (inner edges +/- 0.57 -> clear width 1.14 m) + scalloped valance
    fd.part('post', 0, 2.33, 0.18, 0.024, 1.28, 0.024, BRASS, PI / 2)
    for (const s of [-1, 1]) {
      fd.part('post', s * 0.605, 1.18, 0.14, 0.036, 2.28, 0.055, VELV)
      fd.part('post', s * 0.632, 1.18, 0.185, 0.032, 2.28, 0.045, VELV2)
      fd.part('box', s * 0.615, 1.12, 0.17, 0.085, 0.045, 0.11, BRASS) // brass tie-back cinch
      fd.part('seed', s * 0.595, 1.06, 0.21, 0.028, 0.04, 0.028, '#ffb845', 0, 0, true) // gold tassel tip
    }
    for (let i = 0; i < 5; i++) fd.part('half', -0.48 + i * 0.24, 2.33, 0.19, 0.24, 0.11, 0.045, i % 2 ? VELV2 : VELV, PI)
    // Two warm backstage wall sconces flanking the stage-door arch (clear of the west stage pillar at x 27.48)
    for (const s of [-1, 1]) {
      fd.part('box', s * 0.65, 2.0, 0.225, 0.07, 0.13, 0.02, BRASS2)
      beam(fd.at(s * 0.65, 2.0, 0.23), fd.at(s * 0.65, 2.06, 0.3), 0.014, BRASS)
      fd.part('post', s * 0.65, 2.04, 0.3, 0.05, 0.025, 0.05, BRASS2)
      fd.part('seed', s * 0.65, 2.11, 0.3, 0.062, 0.076, 0.062, '#ffd480', 0, 0, true)
      fd.part('spire', s * 0.65, 2.2, 0.3, 0.078, 0.055, 0.078, BRASS2)
    }
    // Thin cart-safe backstage threshold mat & brass threshold bar guiding performers cleanly onto the floor
    fd.part('box', 0, 0.007, 0.05, 1.24, 0.014, 0.08, BRASS)
    fd.part('box', 0, 0.006, 0.45, 1.36, 0.012, 0.76, '#24113a')
    fd.part('box', 0, 0.013, 0.81, 1.36, 0.008, 0.045, BRASS)
    for (const s of [-1, 1]) fd.part('box', s * 0.66, 0.013, 0.45, 0.045, 0.008, 0.76, BRASS)
    for (const vv of [0.28, 0.45, 0.62]) fd.part('box', 0, 0.013, vv, 1.18, 0.006, 0.045, VELV)
  }

  // =====================================================================================================
}
