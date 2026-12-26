// The five clerks at desks 2 to 6. brief.md says what they become.
import {Set3} from '../../../style/pbr/kit.mjs'
export const ready = false
export function build() {
  const s = new Set3('clerks')
  return {group: s.finish()}
}
