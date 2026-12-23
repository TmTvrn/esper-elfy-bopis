// Borrows the visitor's camera: to sit down on a seat, and to look through a scope. It gives the camera back exactly as it was.
import * as T from 'three'
import {cue} from '../../sound/index.mjs'

/** afterwards: called when the camera is the visitor's again. */
export function createSeatCamera({cam, look, aim, dirty, player, prompt, card, hideCard, afterwards}) {
  let sat = null,
    zoom = null,
    held = false // held: the key or finger that asked for the scope is still down
  function sit(t) {
    cue('tap_sit')
    const {yaw, tilt} = look(),
      was = cam.position.clone(),
      turn = cam.quaternion.clone(),
      front = new T.Vector3(0, 0, 1).transformDirection(t.matrix)
    const seat = t.local.getCenter(new T.Vector3()).setY(0).applyMatrix4(t.matrix).addScaledVector(front, 0.12)
    seat.y = t.pos.y + t.eye
    const from = player(),
      walker = !!from
    cam.position.copy(seat)
    let off = 0 // what the walker's yaw needs added to face out from the seat
    if (walker) {
      cam.lookAt(seat.x + front.x, seat.y - 0.08, seat.z + front.z)
      off = Math.atan2(-front.x, -front.z) + from.yaw
      dirty()
    } else aim(Math.atan2(front.x, -front.z), -0.08)
    sat = {was, turn, yaw, tilt, walker, from, off, seat: seat.clone()}
    hideCard()
    prompt('Stand up')
  }
  function stand() {
    const s = sat
    sat = null
    if (!s) return
    cam.position.copy(s.was)
    if (s.walker) {
      cam.quaternion.copy(s.turn)
      dirty()
    } else aim(s.yaw, s.tilt)
    afterwards()
  }
  function unzoom() {
    if (!zoom) return
    clearTimeout(zoom.timer)
    cam.fov = zoom.fov
    cam.updateProjectionMatrix()
    zoom = null
    dirty()
    afterwards()
  }
  function zoomIn(t) {
    cue('tap_click')
    card(t.name, held ? 'Let go to stop looking.' : 'A long look.', 2)
    zoom = {fov: cam.fov, timer: held ? 0 : setTimeout(unzoom, 3000)} // a press with no key or finger down times out
    cam.fov = zoom.fov * 0.32
    cam.updateProjectionMatrix()
    dirty()
    prompt('Looking')
  }
  /** True while the camera is still in use here. A new viewpoint or a walker takes it away: then the seat is just forgotten. */
  function check() {
    if (sat) {
      const p = sat.walker && player()
      if (cam.position.distanceTo(sat.seat) > 0.05 || (sat.walker && !p))
        sat = null // a new view, or the walk ended
      else if (p && Math.hypot(p.x - sat.from.x, p.z - sat.from.z) > 0.3) {
        stand()
        return true
      } // walked off with a stick
      else {
        prompt('Stand up')
        return true
      }
    }
    return !!zoom
  }
  return {
    sit,
    stand,
    zoomIn,
    check,
    hold() {
      held = true
    },
    letGo() {
      held = false
      unzoom()
    },
    get sitting() {
      return !!sat
    },
    get zoomed() {
      return !!zoom
    },
    get seated() {
      return sat ? {x: sat.seat.x, y: sat.seat.y, z: sat.seat.z, turn: sat.off} : null
    },
  }
}
