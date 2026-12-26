import {Set3} from '../../../style/pbr/kit.mjs'
export const ready = false
export function build() {
  const s = new Set3('usher')
  return {group: s.finish()}
}
