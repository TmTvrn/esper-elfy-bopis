// The guest lot: eight VEYR hover cars (two models from one maker, on four hover pads), the commuter pods, their families,
// the court markings, verge planting and guest walk. Stall positions come from layout.json (D.stalls).
import {ctx, cos, sin} from '../core/scene-context.mjs'
import {veyrCanvas} from './painted-finishes.mjs'
import {WAYS, paint, rig, scout} from './guest-car-models.mjs'
import {family, farTraveler, commuter} from './guest-lot-people.mjs'
import {parkingCourt, verge, guestWalk} from './guest-lot-court.mjs'
import {PLAN} from './guest-lot-plan.mjs'

// Stall centres come from layout.json (D.stalls). The lot has two rows of 15 on a 3 m pitch either side of the drive lane z -29..-21.
export function buildGuestLot() {
  const {D, sign} = ctx
  ctx.group('Site')
  // The generic guest cars in model.mjs skip every third stall (G01, G04 ... G28). G01 and G16, the 5 m stalls beside the Walk,
  // stay empty (shortest walk; they may be accessible bays). The other eight empty stalls take the VEYRs.
  const art = paint()
  parkingCourt(art, D)
  for (const id of [6, 9]) {
    // G08 is the way through to the lawn
    const [x, X, z, Z] = D.stalls['G0' + id]
    commuter(rig(art, (x + X) / 2, (z + Z) / 2, Math.PI / 2), id)
  }
  farTraveler(art)
  art.finish('Guest court · commuter pods and docking lights')
  PLAN.forEach(([k, model, way], i) => {
    const [x, X, z, Z] = D.stalls[k],
      w = WAYS[way]
    const south = Z < -25 // both rows park nose toward the lane, so the faces look across it
    const jitter = (((i * 37) % 11) - 5) / 5 // -1..1, fixed
    const yaw = (south ? Math.PI / 2 : -Math.PI / 2) + jitter * 0.03
    const f = rig(art, (x + X) / 2 + jitter * 0.04, (z + Z) / 2 + (south ? 0.15 : -0.15), yaw, 1.05, k === 'G07')
    scout(f, w, model === 11, i)
    if (f.hero) {
      family(f)
      veyrCanvas(f.P, 1.05)
      art.finish('VEYR · G07 and G04')
    }
    // VEYR plate on the tail, facing straight back
    const [tx, tz] = f.P(-1.732, 0),
      back = yaw + Math.PI
    sign('VEYR', tx, 0.96 * 1.05, tz, 0.62, 0.14, '#1b1a24', Math.atan2(cos(back), -sin(back)), w.trim)
  })
  art.finish('VEYR · guest fleet')
  verge(art, D)
  art.finish('Guest approach · fern bank and valley')
  guestWalk()
}
