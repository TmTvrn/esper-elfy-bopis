// The moving parts of the Goo Sluice.
import {sway} from '../../motion/spring-boats.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {hung} from '../../motion/machine-kit.mjs'

// Goo Sluice: the hand wheel over the return turns to and fro. The drops that fall belong to the finished room (falls-room/hand.mjs).
export function runGooSluice() {
  const at = (x, y, z) => [x - 34, y, z + 18]
  runNearCamera('goo valve', '0', () => {
    const [x, y, z] = at(2.54, 6.04, 7)
    const g = hung({
      name: 'hand wheel',
      src: undefined,
      instanced: true,
      box: [x - 0.45, z - 0.45, 0.9, 0.9],
      y: [y - 0.045, y + 0.05],
      pivot: [x, y, z],
    })
    return (
      g &&
      (t => {
        g.rotation.y = 4.4 * sway(t, 6)
      })
    )
  })
}
