// node --test park/src/shift/ways/test/
import test from 'node:test'
import assert from 'node:assert/strict'
import {register} from 'node:module'
import {pathToFileURL} from 'node:url'
import {threeFile} from '../../../../tools/lib/paths.mjs'

// the page finds 'three' through its import map; here we point at the same file
const hook = `export const resolve = (s, c, next) => next(s === 'three' ? ${JSON.stringify(pathToFileURL(threeFile).href)} : s, c)`
register('data:text/javascript,' + encodeURIComponent(hook))
const T = await import('three'),
  {takeLeaves} = await import('../view/door-leaves.mjs')

const door = {l: '0', x: -40, z: 17, w: 1.6}
/** Two triangles in the doorway, one each side of its middle, with only the attributes named. */
const ctx = names => {
  const at = z => [-40, 0.5, -z, -40, 1.5, -z, -40, 0.5, -z - 0.1],
    g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([...at(16.5), ...at(17.5)], 3))
  for (const n of names) g.setAttribute(n, new T.Float32BufferAttribute(new Array(18).fill(0.5), 3))
  const group = new T.Group().add(new T.Mesh(g, new T.MeshBasicMaterial()))
  return {groups: {doors0: group}, g}
}

test('both leaves come out whatever the mesh carries, and go back', () => {
  for (const names of [[], ['color'], ['color', 'normal']]) {
    const {g, ...c} = ctx(names),
      was = [...g.attributes.position.array],
      {sides, restore} = takeLeaves(c, door, 0)
    for (const side of sides) {
      assert.equal(side.length, 1)
      assert.deepEqual(Object.keys(side[0].geometry.attributes), ['position', ...names])
      assert.equal(side[0].geometry.attributes.position.count, 3)
    }
    assert.notDeepEqual([...g.attributes.position.array], was)
    restore()
    assert.deepEqual([...g.attributes.position.array], was)
  }
})
