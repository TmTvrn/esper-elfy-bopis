// Jinglebop, the costumed Midway host, in a lit meeting ring with a cordon and an escort.
import {cos, sin} from '../../core/scene-context.mjs'
import {mixPoints} from '../../core/points.mjs'

export function buildGreetingPocket(kit) {
  const {put, tube, beam, frame, FL, LIME, TAN, PINK, YEL, AQUA, CORAL, BRASS, BRASS2, PLUM, CREAM, facePlate, marquee, band, PI, tau} = kit
  // GREETING POCKET: "Jinglebop", the Midway host, stands in a lit ring at (30.4, 26.9) facing the lifts, inside a stanchion cordon; the wrangler (escort) stands at the east gate.
  // Costume read: neck ring seam, back zip with a pull tab, wrist cuffs with straps, a mesh smile panel, ventilation grille, boot tops, and a lanyard staff badge.
  // =====================================================================================================
  {
    const HX = 30.4,
      HZ = 26.9
    put('post', HX, FL + 0.01, HZ, 1.1, 0.02, 1.1, '#12586a')
    put('post', HX, FL + 0.022, HZ, 0.82, 0.012, 0.82, '#1c3a6e')
    put('band', HX, FL + 0.03, HZ, 1.12, 1.12, 1.0, '#ffcf4a', PI / 2, 0, 0, true)
    put('band', HX, FL + 0.03, HZ, 1.3, 1.3, 1.0, PINK, PI / 2, 0, 0, true)
    for (let k = 0; k < 8; k++) {
      const a = (k * tau) / 8
      put('box', HX + 0.46 * cos(a), FL + 0.03, HZ + 0.46 * sin(a), 0.5, 0.012, 0.07, [YEL, AQUA][k % 2], 0, -a, 0, true)
    }
    // cordon: eight stanchions, ropes between them, a gap on the west (lift) side where the guests come in
    const SR = 1.38,
      posts = []
    for (let k = 0; k < 8; k++) {
      const a = (k * tau) / 8 + PI / 8
      posts.push([HX + SR * cos(a), HZ + SR * sin(a), a])
    }
    posts.forEach(([x, z], k) => {
      if (k === 4) return
      put('post', x, FL + 0.004, z, 0.14, 0.008, 0.14, '#140a24')
      put('post', x, FL + 0.45, z, 0.03, 0.9, 0.03, BRASS)
      put('post', x, FL + 0.02, z, 0.09, 0.04, 0.09, BRASS2)
      put('seed', x, FL + 0.93, z, 0.06, 0.06, 0.06, k % 2 ? PINK : YEL, 0, 0, 0, true)
    })
    for (let k = 0; k < 8; k++) {
      const a1 = posts[k],
        a2 = posts[(k + 1) % 8]
      if (k === 3 || k === 4) continue
      beam([a1[0], FL + 0.82, a1[1]], [a2[0], FL + 0.82, a2[1]], 0.014, k % 2 ? CORAL : '#8a2a4a')
    }
    // the host: frame at ring centre, facing the lifts (west, a little south of north: toward (26,28.5))
    const th = Math.atan2(28.5 - HZ, 26 - HX),
      f = frame(HX, FL, HZ, th)
    const TEAL2 = '#22b8aa',
      LIL = '#c9a8ff'
    // Grounded contrapposto mascot stance: thick dark-plum soles flush on the ring disc (h 0.028) with forward-pointing toe domes and striped bell boots.
    f.part('post', 0, 0.032, 0.02, 0.46, 0.006, 0.38, '#0f1c3a') // contact shadow under Jinglebop
    for (const [s, fu, fv] of [[-1, -0.19, 0.08], [1, 0.18, -0.04]]) {
      f.part('post', fu, 0.055, fv + 0.04, 0.185, 0.054, 0.23, '#241438') // rubber mascot sole seated on ring
      f.part('dome', fu, 0.075, fv + 0.12, 0.165, 0.13, 0.17, s > 0 ? CORAL : '#fff1c4') // forward toe cap
      f.part('flute', fu, 0.23, fv, 0.16, 0.32, 0.16, s > 0 ? CORAL : '#fff1c4') // striped bell boots
      f.part('post', fu, 0.25, fv, 0.165, 0.05, 0.165, s > 0 ? '#fff1c4' : CORAL)
      f.part('post', fu, 0.39, fv, 0.16, 0.032, 0.16, '#3a2850') // boot-top seam
      f.part('round', s * 0.16, 0.65, fv * 0.5, 0.17, 0.3, 0.17, TEAL2) // puffy legs
    }
    f.part('round', 0.01, 1.0, 0, 0.4, 0.46, 0.36, TEAL2) // big belly suit body
    f.part('post', 0.01, 0.82, 0, 0.35, 0.04, 0.35, '#3a2850') // belt seam
    f.part('post', 0.01, 1.34, 0, 0.2, 0.06, 0.2, '#3a2850')
    f.part('band', 0.01, 1.4, 0, 0.26, 0.26, 3.0, CORAL, 0, PI / 2) // neck ruffle ring: the neck seam
    f.part('box', 0.01, 1.05, 0.355, 0.015, 0.62, 0.02, TAN) // front zip line
    for (let i = 0; i < 10; i++) f.part('box', 0.01, 0.78 + i * 0.055, 0.36, 0.09, 0.012, 0.02, '#fff1c4')
    f.part('box', 0.32, 1.02, 0.2, 0.012, 0.5, 0.12, '#ffb02e') // side seam stitched panel (right)
    f.part('box', -0.3, 1.02, 0.2, 0.012, 0.5, 0.12, '#ffb02e')
    f.part('box', 0.01, 1.12, -0.35, 0.02, 0.7, 0.02, TAN) // back zip
    f.part('box', 0.01, 1.0, -0.37, 0.05, 0.09, 0.02, YEL) // pull tab
    f.part('box', -0.13, 1.2, 0.325, 0.16, 0.12, 0.03, '#1c1230') // ventilation grille on the chest
    for (let i = 0; i < 4; i++) f.part('box', -0.13, 1.16 + i * 0.03, 0.34, 0.14, 0.01, 0.01, TEAL2)
    // head: playfully tilted big pale dome, two big eyes, mesh smile panel, a chin seam, three springy bobbles
    const ht = -0.085,
      hcs = cos(ht),
      hsn = sin(ht)
    const hp = (lu, lh, lv) => [0.01 + lu * hcs - (lh - 1.52) * hsn, 1.52 + lu * hsn + (lh - 1.52) * hcs, lv]
    f.part('round', ...hp(0, 1.78, 0), 0.38, 0.4, 0.36, LIL, ht)
    f.part('post', 0.01, 1.52, 0, 0.3, 0.03, 0.3, '#3a2850') // chin seam
    for (const s of [-1, 1]) {
      f.part('seed', ...hp(s * 0.16, 1.95, 0.3), 0.1, 0.1, 0.06, '#ffffff', ht)
      f.part('seed', ...hp(s * 0.16, 1.95, 0.345), 0.05, 0.05, 0.03, '#1c1230', ht)
      tube(
        [f.at(...hp(s * 0.14, 2.11, 0)), f.at(...hp(s * 0.26, 2.28, 0.02)), f.at(...hp(s * 0.36, 2.42, 0.04))],
        0.015,
        CORAL,
        false,
        true,
      )
      put('seed', ...f.at(...hp(s * 0.37, 2.45, 0.04)), 0.062, 0.062, 0.062, s > 0 ? PINK : YEL, 0, 0, 0, true)
    }
    tube([f.at(...hp(0, 2.14, 0)), f.at(...hp(0.04, 2.31, 0.02)), f.at(...hp(0.06, 2.47, 0.03))], 0.015, CORAL, false, true)
    put('seed', ...f.at(...hp(0.06, 2.51, 0.03)), 0.062, 0.062, 0.062, AQUA, 0, 0, 0, true)
    for (let i = 0; i < 9; i++) {
      const x = -0.17 + i * 0.0425,
        yy = 1.68 + 0.07 * (x / 0.17) ** 2
      f.part('box', ...hp(x, yy, 0.37), 0.05, 0.06, 0.03, '#1c1230', ht)
      f.part('box', ...hp(x, yy, 0.386), 0.03, 0.04, 0.01, '#8a7ab0', ht) // curved mesh smile panel
    }
    for (const s of [-1, 1]) f.part('seed', ...hp(s * 0.2, 1.76, 0.34), 0.045, 0.045, 0.02, PINK, ht) // cheek dots
    // lively asymmetrical greeting arms: high joyful wave on +u side, open inviting gesture on -u side, forearm-aligned wrist cuffs and splayed coral mitts
    const v3 = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const unit3 = v => {
      const l = Math.hypot(...v) || 1
      return [v[0] / l, v[1] / l, v[2] / l]
    }
    const add3 = (a, b, sc = 1) => [a[0] + b[0] * sc, a[1] + b[1] * sc, a[2] + b[2] * sc]
    const uAxis = unit3(v3(f.at(0, 0, 0), f.at(1, 0, 0)))
    function jArm(sh, el, hd, spread, thumbDir) {
      beam(sh, el, 0.095, TEAL2)
      beam(el, hd, 0.088, TEAL2)
      put('seed', ...sh, 0.13, 0.13, 0.13, TEAL2)
      put('seed', ...el, 0.105, 0.105, 0.105, TEAL2)
      beam(mixPoints(el, hd, 0.7), mixPoints(el, hd, 0.86), 0.098, '#3a2850') // forearm-aligned wrist cuff
      beam(mixPoints(el, hd, 0.75), mixPoints(el, hd, 0.82), 0.106, YEL) // yellow wrist strap
      put('seed', ...hd, 0.105, 0.105, 0.09, CORAL)
      const d = unit3(v3(el, hd))
      for (const k of [-1, 0, 1]) put('seed', ...add3(add3(hd, d, 0.105 + (k ? 0 : 0.022)), spread, k * 0.052), 0.044, 0.048, 0.044, CORAL)
      put('seed', ...add3(add3(hd, d, 0.03), thumbDir, 0.095), 0.044, 0.044, 0.044, CORAL)
    }
    jArm(f.at(0.39, 1.24, 0.02), f.at(0.74, 1.44, 0.1), f.at(0.86, 1.94, 0.2), uAxis, [-uAxis[0], -uAxis[1], -uAxis[2]])
    jArm(f.at(-0.39, 1.22, 0.02), f.at(-0.68, 1.06, 0.14), f.at(-0.64, 1.32, 0.48), uAxis, [0, 1, 0])
    // lanyard and staff badge on the chest: lime strap, white badge with a tick and a red edge
    beam(f.at(-0.09, 1.3, 0.31), f.at(0.01, 0.95, 0.37), 0.012, LIME)
    beam(f.at(0.11, 1.3, 0.31), f.at(0.01, 0.95, 0.37), 0.012, LIME)
    f.part('box', 0.01, 0.88, 0.385, 0.2, 0.14, 0.02, '#ffffff')
    f.part('box', 0.01, 0.93, 0.395, 0.2, 0.035, 0.012, '#e53b4f')
    facePlate(f, 0.01, 0.86, 0.398, 0.17, 0.08, 'badge', (a, w, h) => {
      a.fillStyle = '#fff'
      a.fillRect(0, 0, w, h)
      a.fillStyle = '#1c1230'
      a.font = `900 ${Math.round(h * 0.7)}px sans-serif`
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillText('STAFF', w / 2, h / 2, w * 0.9)
    })

    // meet-here sign west of the ring: a round lit disc on a post, with a "costumed staff" plaque
    {
      const sx = 28.3,
        sz = 27.2,
        fs = frame(sx, FL, sz, PI)
      fs.part('post', 0, 0.004, 0, 0.28, 0.008, 0.28, '#140a24')
      fs.part('post', 0, 0.7, 0, 0.03, 1.4, 0.03, BRASS)
      fs.part('post', 0, 0.05, 0, 0.2, 0.1, 0.2, BRASS2)
      fs.part('post', 0, 1.65, -0.02, 0.5, 0.06, 0.5, PLUM, 0, PI / 2)
      facePlate(fs, 0, 1.65, 0.02, 0.95, 0.95, 'meet', (a, w, h) => {
        a.fillStyle = '#2e1747'
        a.beginPath()
        a.arc(w / 2, h / 2, w / 2 - 4, 0, 7)
        a.fill()
        a.strokeStyle = '#ffb845'
        a.lineWidth = 16
        a.stroke()
        a.fillStyle = '#ffd43a'
        a.font = `900 ${Math.round(h * 0.22)}px sans-serif`
        a.textAlign = 'center'
        a.textBaseline = 'middle'
        a.fillText('MEET', w / 2, h * 0.38, w * 0.7)
        a.fillText('HERE', w / 2, h * 0.6, w * 0.7)
        a.fillStyle = '#ff5fb8'
        a.beginPath()
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 9 : 20,
            an = -Math.PI / 2 + (i * Math.PI) / 5
          a.lineTo(w / 2 + r * Math.cos(an), h * 0.8 + r * Math.sin(an))
        }
        a.fill()
      })
      for (let i = 0; i < 14; i++) {
        const a = (i * tau) / 14
        fs.part('seed', 0.5 * cos(a), 1.65 + 0.5 * sin(a), 0.03, 0.03, 0.03, 0.03, [YEL, PINK, AQUA][i % 3], 0, 0, true)
      }
      fs.part('box', 0, 1.05, 0.07, 0.62, 0.16, 0.04, CREAM)
      facePlate(fs, 0, 1.05, 0.095, 0.58, 0.13, 'costumed', marquee('COSTUMED STAFF', '#f6ead0', '#2e1747', '#2e1747'))
    }
    // the wrangler (escort): a slim 1.6 m alien in a lime vest with a visor cap, lanyard, clipboard and ESCORT badge, standing at the east gate
    {
      const WX = 32.3,
        WZ = 27.2,
        w = frame(WX, FL, WZ, Math.atan2(28.5 - WZ, 26 - WX))
      w.part('post', 0, 0.004, 0.04, 0.28, 0.008, 0.24, '#140a24')
      for (const s of [-1, 1]) {
        w.part('post', s * 0.09, 0.3, 0, 0.055, 0.6, 0.055, '#2b2a4a')
        w.part('box', s * 0.09, 0.03, 0.05, 0.12, 0.06, 0.22, '#1c1230')
      }
      w.part('round', 0, 0.95, 0, 0.24, 0.38, 0.17, '#3a3a6a')
      w.part('box', 0, 0.95, 0.01, 0.42, 0.44, 0.3, '#b6ff1f') // hi-vis vest
      w.part('box', 0, 0.95, 0.17, 0.42, 0.05, 0.02, '#fff1c4')
      w.part('box', 0, 0.82, 0.17, 0.42, 0.05, 0.02, '#fff1c4')
      w.part('round', 0, 1.4, 0, 0.17, 0.2, 0.16, '#8fe4d8')
      w.part('post', 0, 1.5, 0.0, 0.185, 0.07, 0.185, '#2e1747') // cap band
      w.part('box', 0, 1.5, 0.2, 0.2, 0.03, 0.14, '#2e1747') // visor
      for (const s of [-1, 1]) w.part('seed', s * 0.07, 1.4, 0.15, 0.04, 0.04, 0.03, '#1c1230')
      beam(w.at(-0.1, 1.22, 0.1), w.at(0, 0.95, 0.19), 0.01, '#fff')
      beam(w.at(0.1, 1.22, 0.1), w.at(0, 0.95, 0.19), 0.01, '#fff')
      w.part('box', 0, 0.9, 0.215, 0.12, 0.08, 0.015, '#fff')
      w.part('box', 0, 0.93, 0.225, 0.12, 0.025, 0.01, '#e53b4f')
      // articulated arms: right arm gestures politely toward Jinglebop's ring entrance; left arm holds the clipboard with schedule sheet
      beam(w.at(-0.24, 1.12, 0), w.at(-0.34, 0.96, 0.08), 0.04, '#3a3a6a')
      beam(w.at(-0.34, 0.96, 0.08), w.at(-0.42, 1.08, 0.28), 0.036, '#3a3a6a')
      put('seed', ...w.at(-0.42, 1.08, 0.28), 0.046, 0.046, 0.046, '#8fe4d8')
      beam(w.at(0.24, 1.12, 0), w.at(0.3, 0.94, 0.12), 0.04, '#3a3a6a')
      beam(w.at(0.3, 0.94, 0.12), w.at(0.28, 1.02, 0.32), 0.036, '#3a3a6a')
      put('seed', ...w.at(0.28, 1.02, 0.32), 0.046, 0.046, 0.046, '#8fe4d8')
      w.part('box', 0.28, 1.05, 0.37, 0.21, 0.28, 0.02, '#ffd43a', 0, -0.15)
      w.part('box', 0.28, 1.04, 0.385, 0.17, 0.22, 0.008, '#ffffff', 0, -0.15)
      w.part('box', 0.28, 1.165, 0.366, 0.08, 0.03, 0.024, BRASS2, 0, -0.15)
      for (const s of [-1, 1]) {
        beam(w.at(s * 0.08, 1.55, 0), w.at(s * 0.18, 1.8, 0), 0.012, '#2e1747')
        put('seed', ...w.at(s * 0.18, 1.82, 0), 0.045, 0.045, 0.045, s > 0 ? PINK : YEL, 0, 0, 0, true)
        w.part('box', s * 0.19, 1.42, 0, 0.04, 0.16, 0.12, '#8fe4d8')
      }
      w.part('seed', 0, 1.42, 0.16, 0.05, 0.05, 0.03, '#ffffff')
    }
  }
  // =====================================================================================================
}
