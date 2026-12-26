// Makes one mesh of everything in a finished room that stands still and has the same material, across all pieces. Saves about a quarter of the draws.
import {T, mergeGeometries} from './kit.mjs'

export function joined(group) {
  const heap = new Map(), all = new T.Group()
  for (const piece of group.children)
    for (const m of piece.userData.moves ? [] : piece.children) { // moves: a piece that its own tick shifts or scales as a whole
      const g = m.geometry
      if (!m.isMesh || m.isInstancedMesh || m.userData.moving || g?.index || !g?.attributes.rim3 || m.children.length || m.position.lengthSq() || !m.name.startsWith(piece.name)) continue
      const key = m.material.uuid + Object.keys(g.attributes).sort()
      heap.set(key, [...(heap.get(key) ?? []), m])
    }
  all.name = 'joined'
  for (const list of heap.values()) {
    if (list.length < 2) continue
    const m = new T.Mesh(mergeGeometries(list.map(q => q.geometry)), list[0].material)
    m.name = 'joined ' + list[0].name
    for (const q of list) (q.removeFromParent(), q.geometry.dispose())
    all.add(m)
  }
  group.add(all)
  return group
}
