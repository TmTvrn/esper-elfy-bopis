import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { buildFloor } from '../floor/plan.js'
import { shelfScreens } from '../floor/visibility.js'

const threeUrl = new URL('../../../../game/node_modules/three/build/three.module.js', import.meta.url).href
const hooks = registerHooks({ resolve: (id, ctx, next) => (id === 'three' ? { url: threeUrl, shortCircuit: true } : next(id, ctx)) })
const { Box3, BoxGeometry, Color, InstancedMesh, Matrix4, MeshBasicMaterial, PerspectiveCamera, Scene, Vector3 } = await import('three')
const { watchStore } = await import('../floor/renderer.js')
const { createAim } = await import('../floor/figure-aim.js')
hooks.deregister()

const box = (min, max) => ({ min: new Vector3(...min), max: new Vector3(...max) })
const eyeAt = (x, y, z) => new Vector3(x, y, z)

test('W0-3a today shelfScreens occludes E-W opaqueBacks but misses constant-x N-S opaqueBacks (d > w)', () => {
  const ewWall = { x: 0, y: 2, z: 10, w: 10, h: 4, d: 0.4 }
  const nsWall = { x: 0, y: 2, z: 10, w: 0.4, h: 4, d: 10 }

  const ew = shelfScreens([], [ewWall])
  const ewEye = eyeAt(0, 1.6, 6)
  ew.prepare(ewEye)
  assert.equal(ew.hides(ewEye, box([-0.5, 0.5, 13], [0.5, 2.0, 14])), true)

  const ns = shelfScreens([], [nsWall])
  const nsEye = eyeAt(-4, 1.6, 10)
  ns.prepare(nsEye)
  assert.equal(ns.hides(nsEye, box([3, 0.5, 9.5], [4, 2.0, 10.5])), false)
})

test('W0-3a M58: shelfScreens treats constant-x opaqueBacks (d > w) as N-S occluders without false culls', { todo: 'M58' }, () => {
  const nsWall = { x: 0, y: 2, z: 10, w: 0.4, h: 4, d: 10 }
  const ns = shelfScreens([], [nsWall])
  const nsEye = eyeAt(-4, 1.6, 10)
  ns.prepare(nsEye)
  assert.equal(ns.hides(nsEye, box([3, 0.5, 9.5], [4, 2.0, 10.5])), true)
  // Target on the same side of the wall must never be falsely culled.
  assert.equal(ns.hides(nsEye, box([-2, 0.5, 9.5], [-1, 2.0, 10.5])), false)
})

test('W0-3b watchStore hall-chunk pooling matches expected visible instance counts across camera turns', () => {
  const scene = new Scene()
  scene.userData.opaqueBacks = []
  const nearGeo = new BoxGeometry(1, 1, 1)
  const farGeo = new BoxGeometry(1, 1, 1)
  const mat = new MeshBasicMaterial()
  const positions = [
    [0, 1, 8], [0, 1, 15], [0, 1, 25], [0, 1, 35],
    [10, 1, 20], [-10, 1, 20], [0, 1, -8], [15, 1, 10], [-15, 1, 10],
  ]
  const scales = [0.2, 0.09, 0.06, 0.02] // covers all 4 sizeTiers thresholds [0, .04, .075, .11]
  const m4 = new Matrix4()
  const color = new Color(0xffffff)
  const cells = positions.map(([px, py, pz]) => {
    const inst = new InstancedMesh(nearGeo, mat, scales.length)
    scales.forEach((s, i) => {
      m4.makeScale(s, s, s).setPosition(px, py, pz)
      inst.setMatrixAt(i, m4)
      inst.setColorAt(i, color)
    })
    inst.userData.cell = true
    inst.userData.distant = farGeo
    scene.add(inst)
    return inst
  })

  watchStore(scene, { bays: [] }, new URLSearchParams(), [])
  const pooled = scene.children.filter(c => c.isInstancedMesh && !c.userData.cell)
  assert.equal(pooled.length, 2, 'expected near and far hall pools')

  const camera = new PerspectiveCamera(70, 16 / 10, 0.1, 120)
  camera.position.set(0, 1.65, 2)
  const drawn = () => pooled.reduce((sum, m) => sum + (m.visible ? m.count : 0), 0)

  const snapshots = []
  for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    camera.rotation.set(0, yaw, 0, 'YXZ')
    camera.updateMatrixWorld(true)
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert()
    scene.onBeforeRender(null, scene, camera)
    assert.ok(cells.every(c => !c.visible), 'source cells stay hidden while clipped')
    snapshots.push(drawn())
  }
  assert.deepEqual(snapshots, [4, 3, 14, 3])
})

// 10 named figures from N7-02 positioned directly behind the solid Staff wall (x = -30,
// z = 6.46..38.94) from a crew-wing eye at x = -32 looking east (+x) into the main floor.
const occludedSample = [
  'goggle_strider', 'mab_milktooth', 'hush_behind', 'pocket_wren', 'cinder_imp',
  'palm_sentinel', 'star_gloom', 'moss_hopper', 'glass_naut', 'bramble_kin',
]

function buildOccludedAim() {
  const { extras } = buildFloor()
  const aim = createAim(extras)
  const geo = new BoxGeometry(0.4, 0.4, 0.4)
  const mat = new MeshBasicMaterial()
  const m4 = new Matrix4()
  const placements = occludedSample.map((model, i) => ({
    model,
    display: `0/-28/${16 + i * 2}`,
    size: 0.4,
    ry: -Math.PI / 2, // facing -x toward Staff wall
  }))
  const mesh = new InstancedMesh(geo, mat, placements.length)
  placements.forEach((p, i) => {
    m4.makeTranslation(-28, 1.65, 16 + i * 2)
    mesh.setMatrixAt(i, m4)
  })
  aim.register(mesh, 'occluded_pack', placements)
  return { aim, placements }
}

test('W0-3c today figure-aim picks all 10 sample figures straight through the Staff wall', () => {
  const { aim } = buildOccludedAim()
  let leaked = 0
  occludedSample.forEach((model, i) => {
    const player = { x: -32, y: 0, z: 16 + i * 2, yaw: -Math.PI / 2, pitch: 0 }
    if (aim.hit(player, 1.65, true)?.model === model) leaked++
  })
  assert.equal(leaked, occludedSample.length)
})

test('W0-3c M57: figure-aim rejects all 10 sample figures occluded behind the Staff wall', { todo: 'M57' }, () => {
  const { aim } = buildOccludedAim()
  occludedSample.forEach((model, i) => {
    const player = { x: -32, y: 0, z: 16 + i * 2, yaw: -Math.PI / 2, pitch: 0 }
    assert.equal(aim.hit(player, 1.65, true)?.model, undefined, `${model} must not be pickable through Staff wall`)
  })
})
