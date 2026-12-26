// Grin Theatre — the star of the evening: crackled pale-rose porcelain doll with vertical head mouth,
// old-gold silk 12-fold dress, checkered purse, floating rotating ring of 10 ivory teeth,
// 8-ribbed gold lantern cane, and round wooden podium.
import {Set3, T} from '../../../style/pbr/kit.mjs'
import {GOLD, WOOD, BULB} from './looks.mjs'
import {makeCheckeredPurseMaterial, buildLanternCane, buildPodium} from './star/shapes.mjs'
import {addDoll, addToothRing} from './star/doll.mjs'

export const ready = true

// Material palettes (22 meshes total — well under 24-mesh limit)
const PODIUM_WOOD = {...WOOD, a: '#966236', b: '#3c2010', c: '#c49256', wear: 0.62}
const LANTERN_GLOW = {...BULB, a: '#ffd888', c: '#fff8e2', k: [1.5]}

// Doll pivot right on the podium top surface [0.32, 1.05, -10.4] so soles rest solidly on the wood
const PIVOT = [0.32, 1.05, -10.4]
const RING_BASE = [-0.71, 3.47, -10.3]

export function build() {
  const s = new Set3('star')

  // 1. Static Podium (x from -1.08 to 1.79 -> center 0.355, R = 1.435, top y = 1.05, h = 0.35)
  const podium = buildPodium({center: [0.355, 0.70, -10.4], radius: 1.435, height: 0.35})
  for (const g of podium.wood) s.add('wood', g, {smooth: 40, ...PODIUM_WOOD})
  for (const g of podium.gold) s.add('brass', g, {smooth: 40, ...GOLD})

  // 2. Static Lantern Cane (z = -10.3, foot resting on podium [1.32, 1.05] to lamp [1.37, 2.59])
  const cane = buildLanternCane({foot: [1.32, 1.05, -10.3], lampCenter: [1.37, 2.59, -10.3]})
  for (const g of cane.gold) s.add('brass', g, {smooth: 40, ...GOLD})
  s.add('lamp', cane.lampCore, {smooth: 80, ...LANTERN_GLOW})

  // 3. Moving Doll Body (`star_body` sways 2–3° gently in tick())
  const bodyName = 'star_body'
  const bodyPart = s.part(bodyName, PIVOT)
  const home = PIVOT.map(v => -v)
  addDoll(
    (kind, shape, o = {}) => s.add(kind, shape, {...o, into: bodyName, at: (o.at ?? [0, 0, 0]).map((v, i) => v + home[i])}),
    mesh => {
      mesh.position.add(new T.Vector3(...home))
      bodyPart.add(mesh)
    },
    makeCheckeredPurseMaterial(),
  )

  // 4. Eight back teeth that turn over her raised finger
  const ringName = 'tooth_ring', ringPart = s.part(ringName, RING_BASE)
  addToothRing((kind, shape, o = {}) => s.add(kind, shape, {...o, into: ringName}))

  const group = s.finish()

  const ringRelX = RING_BASE[0] - PIVOT[0]
  const ringRelY = RING_BASE[1] - PIVOT[1]

  const tick = t => {
    const sway = Math.sin(t * 1.15) * 0.042
    bodyPart.rotation.z = sway
    const cs = Math.cos(sway)
    const sn = Math.sin(sway)
    ringPart.position.set(
      PIVOT[0] + ringRelX * cs - ringRelY * sn,
      PIVOT[1] + ringRelX * sn + ringRelY * cs,
      RING_BASE[2],
    )
    ringPart.rotation.z = t * 0.55
  }

  return {group, tick}
}
