// The floor of the lagoon and the post where it begins: wet poured resin, five stepping stones in their ripples, the damp tracks of
// whoever hops across them, and the porthole post at the right. The ground is in floor/ground.mjs, the post in floor/post.mjs.
import {Set3} from '../../../style/pbr/kit.mjs'
import {ground} from './floor/ground.mjs'
import {post} from './floor/post.mjs'

export const ready = true
export function build() {
  const s = new Set3('floor'),
    tick = ground(s)
  post(s)
  return {group: s.finish(), tick}
}
