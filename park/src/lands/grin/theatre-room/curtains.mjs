import {Set3} from '../../../style/pbr/kit.mjs'

export const ready = false // set to true with your first shape: the old thing disappears and yours stands there
export function build() {
  const s = new Set3('curtains')
  return {group: s.finish()}
}
