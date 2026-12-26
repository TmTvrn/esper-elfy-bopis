// What stands on the desks and hangs on the wall: screens, scale, stamps, parcels, the lost mitten, the sleepy cup. brief.md says what they become.
import {Set3} from '../../../style/pbr/kit.mjs'
export const ready = false
export function build() {
  const s = new Set3('stories')
  return {group: s.finish()}
}
