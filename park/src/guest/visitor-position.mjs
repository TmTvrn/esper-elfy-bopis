// Where the visitor is. park.work gives real walking when it is there; without it, or with nobody walking, the camera is the visitor.
import {Vector3} from 'three'

export function createVisitorPosition({park, cam, state, plan: {Y, roomAt}}) {
  const walker = () => park.work?.player?.() || null
  const look = new Vector3()
  function where() {
    const p = walker()
    if (p) return {level: String(p.l), x: p.x, y: p.y, z: p.z, cut: false, whole: false, heading: p.yaw}
    const {deck, cut} = state(),
      x = cam.position.x,
      y = cam.position.y,
      z = -cam.position.z
    let level = String(deck)
    if (!(level in Y) || (!cut && Math.abs(y - Y[level] - 1.6) > 4))
      level = ['2', '1', 'G', '0', 'B'].filter(l => l in Y && y >= Y[l] - 0.5).find(l => l !== 'G' || roomAt('G', x, z)) || '0'
    cam.getWorldDirection(look)
    return {level, x, z, y, cut, whole: deck === 'all', heading: Math.atan2(look.x, -look.z)}
  }
  return {walker, where}
}
