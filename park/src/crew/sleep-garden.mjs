// The sleep garden of the crew campus on the west Loop: three pods under timber and sage canopies,
// privacy coves, a quiet lounge and a reflecting pool. Dusk indigo and moss green with a peach glow.
import * as T from 'three'
import {ctx, sin} from '../core/scene-context.mjs'
import m16UpholsteryUrl from '../../assets/materials/crew-lounge/m16-crew-upholstery-base-256.webp?inline'
import m16BoucleUrl from '../../assets/materials/crew-lounge/m16-boucle-field-256.webp?inline'
import {requestRedraw} from '../core/redraw.mjs'
import {Y, AMBERL, PEACH} from './campus-kit.mjs'
import {Y, AMBERL, PEACH} from './campus-kit.mjs'
import {createSleepPainter} from './sleep-garden-paint.mjs'
import {buildSleepingPods} from './sleeping-pods.mjs'
import {buildAlcoveArchAndShelves} from './sleep-garden-arch.mjs'
import {buildTreeLounge} from './tree-lounge.mjs'
import {buildLoungers} from './sleep-garden-loungers.mjs'
import {buildReflectingPool} from './reflecting-pool.mjs'
import {buildSleepGardenEdges} from './sleep-garden-edges.mjs'

let m16Tex, m16BoucleTex

function loadCrewTex(url, wrapT) {
  const t = new T.TextureLoader().load(url, requestRedraw)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = T.RepeatWrapping
  t.wrapT = wrapT
  t.anisotropy = 4
  return t
}
const getM16Tex = () => (m16Tex ??= loadCrewTex(m16UpholsteryUrl, T.ClampToEdgeWrapping))
const getM16BoucleTex = () => (m16BoucleTex ??= loadCrewTex(m16BoucleUrl, T.RepeatWrapping))

export function buildSleepGarden(kit) {
  const {put, box, beam, sign, group, rect, cone, planter, bush, fern, tree, lantern, well, i0, up} = kit
  group('crew1')
  const pc = [-63.55, -59.4, -55.25],
    hx = -59.2,
    hz = 12.2
  // All heights below are measured from the finished carpet. The folded surfaces share one
  const {
    batches,
    glow,
    paintInto,
    tri,
    quad,
    gQuad,
    polar,
    o,
    block,
    halo,
    glowPool,
    steam,
    stem,
    disc,
    rosette,
    spray,
    curl,
    drop,
    shadeTree,
  } = createSleepPainter({put, box})
  // Each suite keeps its original plan core. A usable sleeping ledge projects into the cove,
  // stopping well short of the sound screen. Rugs and thresholds are flush with the floor.
  buildSleepingPods({planter, spray, tree, i0, pc, block, quad, tri, halo, o, drop, put, disc, rosette})
  // Warm slatted timber arch framing the central HUSH alcove + moon-leaf crescent sign
  buildAlcoveArchAndShelves({block, quad, sign, o, halo, box, rect, spray, tree, planter, put, stem})
  const {couch, inset, seat} = buildTreeLounge({
    well,
    hx,
    hz,
    block,
    gQuad,
    polar,
    disc,
    shadeTree,
    put,
    rosette,
    spray,
    quad,
    curl,
    tri,
    stem,
    o,
    steam,
    halo,
  })
  buildLoungers({paintInto, group, couch, o, quad, tri, stem, disc, put})
  paintInto('crew1')
  group('crew1')

  buildReflectingPool({rect, disc, block, put, glowPool, quad, o, polar, tri, halo})
  buildSleepGardenEdges({
    beam,
    quad,
    tri,
    stem,
    o,
    disc,
    block,
    halo,
    spray,
    put,
    rect,
    box,
    seat,
    fern,
    planter,
    shadeTree,
    bush,
    lantern,
    sign,
    polar,
    well,
  })
  for (let i = 0; i < 9; i++) disc(-57.5 + 0.25 * sin(i * 1.3), 0.0125, 16.4 - i * 1.05, 0.34, 0.3, '#817396', '#61547a', 9)
  const mat = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})
  for (const [name, b] of batches) {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(b.xyz, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(b.rgb, 3))
    const mesh = new T.Mesh(geometry, mat)
    mesh.name = name === 'people1' ? 'Hush · between shifts' : 'Hush · lantern garden'
    ctx.group(name).add(mesh)
  }
  // M16 (#151) curved backrest inset & M16F (#158) moss boucle seat cushion field (+1 draw call each, 0 net tri delta)
  const addFabric = (buf, map, color, roughness, emissiveIntensity, name) => {
    if (!buf.xyz.length) return
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(buf.xyz, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(buf.uv, 2))
    geo.setAttribute('color', new T.Float32BufferAttribute(buf.rgb, 3))
    geo.computeVertexNormals()
    const m = new T.MeshStandardMaterial({color, map, vertexColors: true, roughness, metalness: 0, emissive: '#ffffff', emissiveIntensity})
    m.customProgramCacheKey = () => 'diffuse-emissive-v1'
    m.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    const mesh = new T.Mesh(geo, m)
    mesh.name = name
    ctx.group('crew1').add(mesh)
  }
  addFabric(inset, getM16Tex(), '#dcdcdc', 0.9, 0.45, 'Hush · banquette backrest upholstery (M16)')
  addFabric(seat, getM16BoucleTex(), '#bebebe', 0.92, 0.42, 'Hush · banquette boucle seat cushions (M16F)')
  // Single merged additive glow mesh (+1 draw call total, zero sprites)
  if (glow.xyz.length) {
    const gGeo = new T.BufferGeometry()
    gGeo.setAttribute('position', new T.Float32BufferAttribute(glow.xyz, 3))
    gGeo.setAttribute('color', new T.Float32BufferAttribute(glow.rgb, 3))
    const gMat = new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
    })
    const gMesh = new T.Mesh(gGeo, gMat)
    gMesh.name = 'Hush · lantern glow'
    ctx.group('crew1').add(gMesh)
  }
  group('night1')
  pc.forEach(cx => put('post', cx, Y + 0.023, 6.51, 1.18, 0.003, 0.54, '#ad594c', 0, 0, 0, true))
  for (let i = 0; i < 9; i++)
    put('stone', -57.5 + 0.25 * sin(i * 1.3), Y + 0.018, 16.4 - i * 1.05, 0.09, 0.007, 0.09, AMBERL, 0, 0, 0, true)
  for (let i = 0; i < 6; i++) put('stone', -53.3, Y + 1.9, 0.9 + i * 1.9, 0.1, 0.1, 0.1, PEACH, 0, 0, 0, true)
}
