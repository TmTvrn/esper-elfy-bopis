// The building itself: decks, columns, outer walls and the plain furniture of the modelled plan.
import {deck} from './deck-slabs.mjs'
import {crest, skyline, glass} from './roofline.mjs'
import {C, plant} from '../core/planting.mjs'
import {cutRects} from '../core/rectangles.mjs'
import {bohShell} from './crew-buildings.mjs'
import {ctx} from '../core/scene-context.mjs'
import {lightness} from '../core/colors.mjs'
import {default as D} from '../../data/modelled-rooms.json'
import {default as P} from '../../data/layout.json'
const {sin} = Math

export function buildStructure() {
  const {group, pad, box, sign, put, beam} = ctx
  for (const l of Object.keys(D.floors)) {
    ctx.plan = true
    deck(l)
    ctx.plan = false
    const y = D.levels[l]
    for (const [k, r] of Object.entries(D.rooms)) {
      if (r.level !== l) continue
      group('shell' + l)
      ctx.own = k
      const off = P.rooms[k]?.off || [] // parts the new plan replaces with something better
      const [x, z, w, d] = r.b,
        [field, edge, accent] = D.palette[r.p]
      const finishY = y - (['L1', 'S3'].includes(k) ? 0.076 : 0)
      if (!off.includes('floor')) {
        pad(r.b, finishY, 0.055, edge)
        pad([x + 0.19, z + 0.19, w - 0.38, d - 0.38], finishY + 0.055, 0.025, field)
      }
      if (k !== 'S3' && k !== 'L1') {
        // Open frontage, solid end return, and a raised fascia that sets the ceiling datum.
        const width = w * (k === 'WC1' ? 0.37 : 0.45) // a cart passes between the Pond wall and the lift
        if (k !== 'S7' && k !== 'SD' && k !== 'L4' && k !== 'CAFE' && k !== 'DOCK' && k !== 'BACK' && k !== 'DIN' && !off.includes('back'))
          box(x + width / 2, y + r.h * 0.47, z + d - 0.1, width, r.h * 0.94, 0.16, edge)
        if (!off.includes('fascia')) {
          box(x + w / 2, y + r.h - 0.23, z + 0.2, w - 0.2, 0.42, 0.38, edge)
          box(x + w / 2, y + r.h - 0.45, z + 0.02, w - 0.25, 0.07, 0.08, accent, 0, 0, 0, true)
        }
        // Dark accents fail a 40 L* contrast floor on the dark plate; print those names in warm cream.
        if (!off.includes('sign'))
          sign(
            r.name,
            x + w / 2,
            y + r.h - 0.5,
            z - 0.04,
            Math.min(w - 0.5, 6),
            0.94,
            '#292242',
            0,
            lightness(accent) < 60 ? '#ffe7b0' : accent,
          )
        if (!off.includes('crest')) crest(k, r, y, edge, accent)
      }
      group('lid' + l)
      if (off.includes('lid'));
      else if (k === 'S3') {
        for (let b of [[-40, 18, 3, 24], [-31, 18, 3, 24], [-37, 18, 6, 2], [-37, 36, 6, 6]])
          pad(b, 5.4, 0.18, edge)
      } else if (k === 'A4') {
        for (const b of [[26, 35, 9.5, 2], [26, 47, 9.5, 5], [33, 37, 2.5, 10]])
          pad(b, y + r.h, 0.19, edge)
      } else if (k === 'DOCK')
        pad([x, z, w, 63.5 - z], y + r.h, 0.19, edge) // the hangar hall carries its own roof (dockHall)
      else pad(r.b, y + r.h, 0.19, edge)
    }
  }
  ctx.own = 'L1'
  group('shellG')
  for (const [x, z, w, d] of [
    [-40, 60, 0.12, 18],
    [-40, 81, 0.12, 1],
    [-40, 81.88, 20, 0.12],
    [-20.12, 60, 0.12, 9.7],
    [-20.12, 72.3, 0.12, 9.7],
  ]) {
    pad([x, z, w, d], 1.5, 7.6, '#43112a')
  }
  sign('Wings', -39.82, 4.5, 79.5, 2.4, 0.58, '#381729', Math.PI / 2)
  for (let s of [-1, 1])
    for (let i = 0; i < 3; i++) put('post', -30 + s * (2.16 + i * 0.34), 5.24, 60.28, 0.27, 7.46, 0.25, i % 2 ? '#7b164a' : '#b12749')
  box(-30, 8.1, 60, 4, 2, 0.33, '#541635')
  // Closed for the public route. Side exit opens towards the side stair.
  group('doorsG')
  box(-20.06, 5.29, 71, 0.12, 7.58, 2.6, '#461937')
  for (const z of [70.36, 71.64]) {
    box(-20.14, 2.8, z, 0.06, 2.6, 1.24, '#752543')
    box(-20.19, 2.54, z, 0.05, 0.09, 1.13, C[3])
  }
  sign('Exit', -20.2, 4.37, 71, 1.8, 0.41, '#18535a', -Math.PI / 2, '#c2f7bf')
  for (let j = 0; j < 12; j++) put('post', -31.84 + j * 0.334, 4.25, 60.03, 0.226, 5.47, 0.17, j % 2 ? '#61143d' : '#872248')
  sign('Grin Theatre', -30, 5.4, 59.79, 3.86, 0.84)
  ctx.own = null
  group('roof')
  // The roof stands open over every skylight in the plan.
  for (const b of cutRects([[-40, 0, 80, 55.2]], P.skylights || [[26, 37, 7, 10]])) pad(b, 19.67, 0.34, C[1])
  for (let i = 0; i < 4; i++) box(26 + (i * 7) / 3, 19.94, 42, 0.13, 0.31, 10, C[6])
  for (let z of [37, 47]) box(29.5, 19.94, z, 7.1, 0.31, 0.13, C[1])
  box(-55, 11.84, 28, 30, 0.32, 56, C[2])
  for (const x of [-32, 32]) box(x, 20.75, 9, 14, 1.5, 13, C[0])
  {
    for (const [x, z, w, d] of cutRects([[-44, 56, 84, 26], [14, 82, 26, 4.6]], P.skylights || []))
      box(x + w / 2, 10.21, z + d / 2, w, 0.41, d, C[2])
    box(-17, 5.76, 83.25, 6, 0.3, 6.7, C[2])
  } // over the shops moved up to the Sky platform
  skyline()
  group('shell0')
  group('Facade')
  // Thick jambs, a glazed clerestory, alternating basalts and gold folds of the front elevation.
  for (let side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      let x = side * (6 + 4.5 * j)
      box(x, 9.6, 0, 0.58, 19.2, 0.65, C[1])
      if (!j) box(x, 14.8, -0.5, 0.19, 8.8, 0.38, C[6])
      else box(x, 10.1, -0.5, 0.19, 18.3, 0.38, C[6]) // the door piers stand in front of the first one
      // Bands thin with height so the upper storeys read further away (guide §4).
      if (j < 7)
        for (let a = 0; a < 3; a++)
          box(x + side * 2.25, 4.4 + a * 6 - a * 0.25, -0.03, 4.56, [2.2, 1.65, 1.15][a], 0.32, [C[1], C[2], C[1]][a])
      if (j) plant(x, -0.06, -0.32, 0.74 + 0.3 * sin(j), j % 2)
    }
    for (let j = 0; j < 9; j++) {
      let z = 3 + j * 6
      box(side * 40.18, 9.8, z, 0.42, 19.6, 0.68, C[1])
      box(side * 40.18, 17, z, 0.45, j % 3 === 1 ? 3.4 : 5, 5.95, C[2])
      for (let a = 0; a < 3; a++) box(side * 40.18, 4.96 + a * 6, z, 0.48, [2.1, 1.6, 1.15][a], 6, C[1])
      if (j % 3 === 1) box(side * 40.5, 10.6, z, 0.9, 21.2, 1.5, C[0])
    }
    // Portal jambs: thick strata at the foot, thinner and paler towards the brow.
  }
  box(0, 12.4, -0.12, 13, 15, 0.5, C[1])
  box(-20.06, 2.85, 84.2, 0.16, 5.6, 4.4, C[0])
  // The portal rings and dimensional marquee are fitted in sky-coach.mjs.
  for (let x = -70; x < 36; x += 6) {
    // The dock hall (x -70..-44) runs to z 84, so the rear facade steps back behind it there.
    if (x >= -22) {
      // The Station's north wall stands at z 86.4 now. The upper floor stays open behind the platform: the Sky Gate.
      const a = Math.max(-20, x),
        w = Math.min(40, x + 6) - a
      box(a + w / 2, x > 13 ? 5 : 2.85, 86.42, w, x > 13 ? 10 : 5.6, 0.16, x > 13 ? '#8c3f30' : C[0])
      if (x < -20) box(-18.1, 7.85, 81.85, 4, 4.3, 0.2, C[0])
      continue
    }
    if (x === -64) {
      box(-62.16, 5, 84.15, 3.52, 10, 0.2, C[0])
      box(-59.24, 6.5, 84.15, 2.32, 7, 0.2, C[0])
      continue
    } // the way out to the waste yard
    box(x + 3, x < 0 ? 5 : 2.85, x >= -70 && x < -44 ? 84.15 : 81.85, 5.85, x < 0 ? 10 : 5.7, 0.2, x < 0 ? C[0] : '#286584')
  }
  group('shell0')
  for (const item of D.items) {
    const {k, b, h, l, p, tag} = item,
      [x, z, w, d] = b,
      [a, c, f] = D.palette[p] || D.palette.CREW,
      y = D.levels[l] + item.y
    if (!item.room || P.retired?.includes(D.items.indexOf(item))) continue // street pieces come from the new plan (park/streets.mjs)
    ctx.own = item.room || null
    group('shell' + l)
    if (/^(Reveal flat|Exit lock)/.test(tag || '')) continue // theatre.mjs hangs its own cloth on these
    if (k === 'screen' && overlook(item)) {
      // Overlook edge: keep the full-height guard but glaze it above a kerb so the void can be seen.
      pad(b, y, 1.05, c)
      pad(b, y + 1.05, 0.07, f, true)
      glass(b, y + 1.12, h - 1.12, 'shell' + l)
      group('shell' + l)
      // Guest care and the crew shower suite have their own walls and openings
      // in care.mjs and crewfit.mjs. Keep their floor-plan envelopes in D.items.
    } else if (['screen', 'lintel', 'partition', 'riser', 'rock'].includes(k)) {
      pad(b, y, k === 'lintel' ? 5.5 - item.y : h, p === 'S3' ? a : c)
      if (k === 'screen' || k === 'lintel') pad(b, y + h * 0.77, 0.07, f, true)
    }
    if (k === 'root') put('flute', x + 0.18, y + 3, z + 0.18, 0.19, 6, 0.19, C[1])
    if (k === 'lift' || k === 'stair') {
      pad(b, y, h, k === 'stair' ? '#416d75' : c)
      for (let j = 0; j < 3; j++) pad([x - 0.04, z - 0.04, w + 0.08, d + 0.08], y + 0.3 + j * 1.37, 0.09, f, true)
      // South cores sign their north face so the floor, not the facade glass, can read them.
      if (k === 'stair' && z + d / 2 < 20) sign(tag, x + w / 2, y + 2.3, z + d + 0.07, Math.min(3, w), 0.69, undefined, Math.PI)
      else sign(tag, x + w / 2, y + 2.3, z - 0.07, Math.min(3, w), 0.69)
      if (k === 'lift') {
        let side = tag.startsWith('PL-E') ? -1 : tag.startsWith('PL-W') ? 1 : 0
        if (side) {
          box(x + w / 2 + side * w * 0.505, y + 1.3, z + d / 2, 0.08, 2.6, 2.1, C[0])
          sign(tag, x + w / 2 + side * (w / 2 + 0.09), y + 3, z + d / 2, 2.65, 0.57, C[0], (side * Math.PI) / 2)
        } else box(x + w / 2, y + 1.26, z - 0.04, 2.1, 2.5, 0.08, C[0])
        // Floor ID and return cue above every guest lift exit (C17). The tag alone read the same on all three levels.
        // The plan-north (N) lifts open to the south; the W and E lifts open towards the Tide plaza.
        if (tag.startsWith('PL-')) {
          const px = side ? x + w / 2 + side * (w / 2 + 0.12) : x + w / 2,
            pz = side ? z + d / 2 : z - 0.12,
            ang = side ? (side * Math.PI) / 2 : 0,
            sw = side ? d - 0.2 : w - 0.2
          const lv = +l,
            fc = ['#2c5560', '#5a3f86', '#7a4528'][lv]
          sign(['S0 · GROUND · STATION', 'L1 · LOOP · LEVEL 1', 'A2 · ATTIC · LEVEL 2'][lv], px, y + 4.25, pz, sw, 0.62, fc, ang, '#fff2cc')
          sign(
            ['▲ Up to Loop 1 · Attic 2', '▼ Ground is S0 · Station', '▼ Ground S0 · two levels down'][lv],
            px,
            y + 3.68,
            pz,
            sw,
            0.46,
            '#251e40',
            ang,
            '#86f1cf',
          )
        }
      } else for (let j = 0; j < 9; j++) box(x + w * 0.5, y + 0.11 * j, z + 0.25 + 0.4 * j, w * 0.91, 0.23 * j + 0.14, 0.4, '#70a39f')
    }
    if (k === 'grove') {
      pad(b, y, 0.55, '#79567a')
      const low = item.l === 'B' ? 0.42 : 1 // under the vault they stay below eye height
      for (let j = 0; j < 4; j++) plant(x + 0.65 + (j * (w - 1.3)) / 3, y + 0.5, z + d / 2, (1.1 + sin(j + x) * 0.45) * low, j % 2)
    }
    if (!item.solid && k !== 'lintel') pad(b, y + 0.08, 0.035, k === 'refuge' ? '#4ee4d4' : k === 'stage' ? '#f59450' : f)
  }
  ctx.own = null
  bohShell()
}

function overlook(item) {
  const [x, z, w, d] = item.b
  return (D.holes[item.l] || []).some(([a, b, u, v]) => x < a + u + 0.6 && x + w > a - 0.6 && z < b + v + 0.6 && z + d > b - 0.6)
}
