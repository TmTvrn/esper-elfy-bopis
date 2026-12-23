// One display and one shelf section fall without a page: the pieces come loose, tip over, and the scene ends exactly as it was.
import '../../../../tools/lib/three-in-node.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {MODULES} from '../../../../tools/lib/paths.mjs'

// the page's builder takes data files without being told what they are
registerHooks({load: (url, context, next) => next(url, url.endsWith('.json') ? {...context, importAttributes: {type: 'json'}} : context)})

const T = await import('three'),
  {createPile} = await import('../pile.mjs'),
  {createFalling} = await import('../falling.mjs'),
  {piecesOf} = await import('../pieces.mjs'),
  {keepClear} = await import('../near-eye.mjs'),
  {createFolding} = await import('../folding.mjs'),
  {Grid} = await import('../../sim/floor-grid.mjs'),
  {default: R} = await import(pathToFileURL(join(MODULES, '@dimforge/rapier3d-compat/dist/rapier.mjs')))
await R.init()

function room(how) {
  const grid = new Grid('0', 0, 0, 0, 12, 12)
  grid.rect([1, 1, 10, 10], 1)
  const b = {
      id: 'a',
      what: 'display',
      kind: 'plain',
      how,
      l: '0',
      x: 6,
      z: 6,
      w: 1,
      d: 0.5,
      h: 1.6,
      turn: 0,
      mass: 40,
      part: 0,
      of: 1,
      run: 'a',
    },
    list = Object.assign([b], {near: () => [b], get: () => b}),
    scene = new T.Scene(),
    // three boxes on each other, and three small ones on top
    mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), 6)
  for (let i = 0; i < 6; i++) {
    const s = i < 3 ? [0.95, 0.5, 0.45] : [0.15, 0.15, 0.15]
    mesh.setMatrixAt(i, new T.Matrix4().makeScale(...s).setPosition(6 + (i < 3 ? 0 : (i - 4) * 0.3), i < 3 ? 0.35 + i * 0.52 : 1.75, -6))
  }
  scene.add(mesh)
  scene.updateMatrixWorld(true)
  const record = {copies: [0, 1, 2, 3, 4, 5].map(i => [mesh, i]), faces: new Map(), packs: []},
    pile = createPile(R, {levels: {0: 0}, grids: {0: grid}, breakables: list}),
    falling = createFalling({
      scene,
      ctx: {groups: {}},
      pile,
      census: {of: () => record, along: () => record},
      levels: {0: 0},
      folding: createFolding(),
      unhide: () => () => {},
      still: false,
    }),
    was = mesh.instanceMatrix.array.slice(),
    run = seconds => {
      for (let i = 0; i < seconds * 60; i++) {
        pile.run(1 / 60)
        falling.frame(1 / 60)
      }
    }
  return {b, list, mesh, was, pile, falling, run}
}
const blow = {x: 6, z: 5.7, dx: 0, dz: 1, speed: 9}

for (const how of ['tips', 'slides', 'bursts', 'bounces', 'floats'])
  test(`what ${how} comes loose and is put back to the last number`, () => {
    const {b, list, mesh, was, pile, falling, run} = room(how)
    b.down = true
    falling.fall(b, list, blow)
    assert.notDeepEqual(mesh.instanceMatrix.array, was, 'the standing one is folded away')
    assert.ok(pile.bodies.size > 0)
    run(4)
    if (how === 'tips') {
      const up = new T.Vector3(0, 1, 0).applyQuaternion([...pile.bodies][0].q1)
      assert.ok(up.y < 0.6, 'it lies down, up is ' + up.y)
    }
    b.down = false
    falling.clear(b, 0)
    run(3)
    assert.equal(falling.down.size, 0)
    assert.equal(pile.bodies.size, 0)
    assert.deepEqual(mesh.instanceMatrix.array, was)
  })
test('a slow bump only shakes it, and it stands as before', () => {
  const {b, list, mesh, was, falling, run} = room('tips')
  falling.rattle(b, list, 3)
  assert.equal(falling.down.size, 1)
  run(1)
  assert.equal(falling.down.size, 0)
  assert.deepEqual(mesh.instanceMatrix.array, was)
})

test('a table and two chairs drawn as one model fall as three', () => {
  const at = [[0, 0.7, 0, 1, 0.1, 0.8], [0, 0.35, 0, 0.2, 0.62, 0.2], [-0.9, 0.3, 0, 0.4, 0.5, 0.4], [0.9, 0.3, 0, 0.4, 0.5, 0.4]],
    corners = at.map(([x, y, z, ...s]) => new T.BoxGeometry(...s).toNonIndexed().translate(x + 6, y, z - 6)),
    geometry = new T.BufferGeometry()
  for (const k of ['position', 'normal'])
    geometry.setAttribute(k, new T.BufferAttribute(Float32Array.from(corners.flatMap(g => [...g.attributes[k].array])), 3))
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial()),
    b = {what: 'display', how: 'tips', x: 6, z: 6, w: 2.4, d: 1, h: 1, turn: 0, of: 1, part: 0},
    record = {copies: [], faces: new Map([[mesh, Array.from({length: 48}, (_, i) => i)]]), packs: []},
    p = piecesOf(b, {of: () => record}, 0)
  assert.equal(p.lumps.length, 2)
  assert.deepEqual(
    p.lumps.map(l => +Math.abs(l.at.x).toFixed(2)),
    [0.9, 0.9],
  )
  assert.equal(p.frame.length, 2)
})

test('what has fallen shrinks away from the eye, and is back when you have gone', () => {
  const {b, list, pile, falling, run} = room('tips')
  b.down = true
  falling.fall(b, list, blow)
  run(3)
  const frame = [...pile.bodies][0],
    look = eye => {
      for (let i = 0; i < 120; i++) keepClear(pile, new T.Vector3(...eye), 1 / 60)
      return frame.size
    }
  assert.ok(look([frame.p1.x, 0.9, frame.p1.z]) < 0.4)
  assert.equal(look([frame.p1.x, 1.1, frame.p1.z + 4.5]), 1)
})
