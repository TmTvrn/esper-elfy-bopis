// Plain name plates that tell the Relay Works, Game Night, Cycles and Crawler Canyon aisles apart from the lane.
import * as T from 'three'
import {V, ctx} from '../../core/scene-context.mjs'
import {canvasMat, word, FONT, geoPlane} from '../../props/posed-display-kit.mjs'

const PI = Math.PI
// The four aisles on the z 70 front read by room name only ("Relay Works", "Game Night", "Cycles", "Crawler Canyon") and the two ride-on
// headers sit 7.8 m up behind the Skiff Works pendants (fittings.mjs, z 64, y 4.3..5.7), so a first-time guest could not tell robot kits,
// games and ride-ons apart. Two fixes, both plain plates with no new solids at head height:
//  1. A subtitle plate under each of the Relay Works and Game Night headers (G1 -12, 3.93..4.31; GX 2, 3.23..3.61; z 69.97) that says what
//     the aisle sells, in the room's own accent. Hung from the fascia on two thin rods.
//  2. One shared ride-ons cue: a cyan-banded blade over each of Cycles (x 19) and Crawler Canyon (x 31.5), hung at z 61, y 5.75..6.85, in front
//     of the pendants and below the 8.2 m ceiling strips, readable from the Skiff Works entrance (z 56) and from the Dig/Tide side.
const NAVY2B = '#171b33',
  CYAN = '#46d6ff'
const subPlate = (label, accent) =>
  canvasMat('c10sub' + label, 832, 100, (a, W, H) => {
    a.fillStyle = '#292242'
    a.fillRect(0, 0, W, H)
    a.fillStyle = accent
    a.fillRect(0, 0, W, 6)
    a.fillRect(0, H - 6, W, 6)
    a.fillRect(10, 16, 5, H - 32)
    a.fillRect(W - 15, 16, 5, H - 32)
    word(a, label, W / 2, H / 2 + 2, H * 0.5, accent, null, 0, '900', FONT)
  })
const rideBlade = (name, sub) =>
  canvasMat('c10ride' + name, 704, 236, (a, W, H) => {
    a.fillStyle = NAVY2B
    a.fillRect(0, 0, W, H)
    a.fillStyle = CYAN
    a.fillRect(0, 0, W, 70)
    word(a, 'RIDE-ONS', W / 2, 37, 50, '#0b1730', null, 0, '900', FONT)
    for (const sx of [70, W - 70]) {
      a.fillStyle = '#0b1730'
      a.beginPath()
      a.moveTo(sx - 24, 18)
      a.lineTo(sx + 24, 18)
      a.lineTo(sx, 54)
      a.closePath()
      a.fill()
    }
    word(a, name, W / 2, 132, name.length > 8 ? 64 : 100, '#fff1c4', null, 0, '900', FONT)
    word(a, sub, W / 2, 200, 38, CYAN, null, 0, '800', FONT)
    a.strokeStyle = CYAN
    a.lineWidth = 8
    a.strokeRect(4, 4, W - 8, H - 8)
  })

export function buildAisleSigns() {
  if (ctx.P.streets) return // the lane has its own signs now, from the plan
  const {box, beam, group} = ctx
  group('toys40')
  const plate = (mat, x, y, z, w, h, face) => {
    const m = new T.Mesh(geoPlane, mat)
    m.position.copy(V(x, y, z))
    m.scale.set(w, h, 1)
    if (face < 0) m.rotation.y = PI
    ctx.groups.toys40.add(m)
  }
  const both = (mat, x, y, z, w, h) => {
    plate(mat, x, y, z - 0.04, w, h, 1)
    plate(mat, x, y, z + 0.04, w, h, -1)
  }
  // 1. Subtitles under the Relay Works and Game Night headers
  for (const [cx, yc, h, label, accent, top] of [
    [-12, 4.12, 0.38, 'ROBOT & MODEL KITS', '#ff8a5e', 4.86],
    [2, 3.42, 0.38, 'TABLE GAMES & PUZZLES', '#f5db47', 4.16],
  ]) {
    box(cx, yc, 70.0, 4.5, h + 0.04, 0.05, '#292242')
    both(subPlate(label, accent), cx, yc, 70.0, 4.4, h)
    for (const s of [-1, 1]) beam([cx + s * 2.0, yc + h / 2, 70.02], [cx + s * 2.0, top, 70.02], 0.025, '#292242')
  }
  // 2. Ride-ons blades over the Cycles and Crawler Canyon aisles
  for (const [cx, name, sub] of [[19, 'CYCLES', 'HOVER BIKES'], [31.5, 'CRAWLER CANYON', 'TRIKES & BUGGIES']]) {
    const yc = 6.3,
      W = 3.4,
      H = (W * 236) / 704
    box(cx, yc, 61.0, W + 0.1, H + 0.1, 0.06, NAVY2B)
    both(rideBlade(name, sub), cx, yc, 61.0, W, H)
    for (const s of [-1, 1]) beam([cx + s * 1.4, yc + H / 2, 61.0], [cx + s * 1.4, 8.2, 61.0], 0.03, NAVY2B)
  }
}
