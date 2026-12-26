// Makes one mesh of everything in a finished room that stands still and has the same material, across all pieces. Saves about a quarter of the draws.
// With `tones` things of one recipe share a mesh even when their colors differ, and the parts that move are joined within themselves: half the draws, the same look.
import {T, mergeGeometries} from './kit.mjs'
import {oneOf, sameKind} from './materials.mjs'

export function joined(group, {tones = false} = {}) {
  const heap = new Map(), all = new T.Group(), kind = m => (tones ? sameKind(m.material) : m.material.uuid) + Object.keys(m.geometry.attributes).sort(),
    fits = m => m.isMesh && !m.isSkinnedMesh && !m.isInstancedMesh && !m.geometry?.index && m.geometry?.attributes.rim3 && !m.children.length && !m.position.lengthSq(),
    note = (into, m) => into.set(kind(m), [...(into.get(kind(m)) ?? []), m]),
    unite = (list, home) => {
      if (list.length < 2) return
      const looks = [...new Set(list.map(q => q.material))]
      if (looks.length > 1)
        for (const q of list) q.geometry.setAttribute('tone', new T.BufferAttribute(new Float32Array(q.geometry.attributes.position.count).fill(looks.indexOf(q.material)), 1))
      const m = new T.Mesh(mergeGeometries(list.map(q => q.geometry)), looks.length > 1 ? oneOf(looks) : looks[0])
      m.name = 'joined ' + list[0].name
      for (const q of list) (q.removeFromParent(), q.geometry.dispose())
      home.add(m)
      return m
    }
  for (const piece of group.children) {
    for (const m of piece.userData.moves ? [] : piece.children) // moves: a piece that its own tick shifts or scales as a whole
      if (fits(m) && !m.userData.moving && m.name.startsWith(piece.name)) note(heap, m)
    if (tones)
      piece.traverse(part => {
        if (part === piece) return
        const own = new Map()
        for (const m of part.children) if (fits(m) && m.userData.moving && !m.rotation.x && !m.rotation.y && !m.rotation.z) note(own, m)
        part.userData.unite = [...own.values()]
      })
  }
  if (tones)
    group.traverse(part => {
      for (const list of part.userData.unite ?? []) {
        const m = unite(list, part)
        if (m) m.userData.moving = true
      }
      delete part.userData.unite
    })
  all.name = 'joined'
  for (const list of heap.values()) unite(list, all)
  group.add(all)
  return group
}
