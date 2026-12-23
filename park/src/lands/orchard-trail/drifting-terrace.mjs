// Builds the Drifting Terrace garden on the Attic plaza, the Seed Duty nursery and ring tree beside it, and the dock carts.
// Coordinates: x, height, north (plan metres).
import * as T from 'three'
import {V, ctx} from '../../core/scene-context.mjs'
import {PI} from './terrace-palette.mjs'
import {buildRingTree} from './ring-tree.mjs'
import {plantTerrace} from './terrace-planting.mjs'
import {buildSeedDutyNursery} from './seed-duty-nursery.mjs'
import {buildTerraceCharacters} from './terrace-characters.mjs'
import {buildTerracePoolsAndTree} from './terrace-pools-and-tree.mjs'
import {cladTerraceTiles} from './terrace-tiles-cladding.mjs'
import {buildTerraceStonework} from './terrace-stonework.mjs'
import {buildDockFieldCarts} from '../../props/dock-field-carts.mjs'
import {buildPlatformEdges} from '../../props/platform-edges.mjs'

export function buildDriftingTerrace() {
  const {put, box, beam, tube, sign, group} = ctx
  const add = (name, m) => {
    ctx.groups[name].add(m)
  }

  // ---- additive glow pool for the night layer ---------------------------------------------------------------------
  let poolMat
  const disc = new T.CircleGeometry(1, 24)
  function glow(x, y, z, r) {
    if (!poolMat) {
      const cv = document.createElement('canvas')
      cv.width = cv.height = 128
      const a = cv.getContext('2d'),
        g = a.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, 'rgba(255,200,120,0.8)')
      g.addColorStop(0.5, 'rgba(255,170,90,0.3)')
      g.addColorStop(1, 'rgba(255,140,60,0)')
      a.fillStyle = g
      a.fillRect(0, 0, 128, 128)
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      poolMat = new T.MeshBasicMaterial({
        map: t,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    }
    const m = new T.Mesh(disc, poolMat)
    m.rotation.x = -PI / 2
    m.position.copy(V(x, y, z))
    m.scale.setScalar(r)
    add('nightL2', m)
  }

  // Also the two dock pieces that share group Site: platform edge bands and field carts.
  group('Site')
  buildPlatformEdges({put})
  buildDockFieldCarts({glow, add, sign})
  const {
    blade,
    ink,
    gold,
    sun,
    green,
    jade,
    rose,
    offset,
    local,
    xyz,
    rgb,
    tri,
    quad,
    facet,
    loft,
    gem,
    rod,
    line,
    shade,
    block,
    chip,
    XW,
    zc,
    gaps,
    sand,
    caps,
    flag,
    guide,
    creviceMoss,
    waterPool,
    waterSpill,
    lantern,
  } = buildTerraceStonework({group, box, put})
  cladTerraceTiles({XW, zc, add, gaps, flag, caps})
  const {curl, tree, pendant} = buildTerracePoolsAndTree({
    blade,
    waterPool,
    waterSpill,
    block,
    sand,
    shade,
    creviceMoss,
    lantern,
    glow,
    quad,
    gold,
    loft,
    rod,
    guide,
    local,
    tri,
    gem,
    sun,
    line,
    add,
    put,
    sign,
    green,
    ink,
    offset,
    chip,
    jade,
    rose,
  })
  const {eye, bean, tuft, cushion, starBloom, terraPot} = buildTerraceCharacters({
    local,
    block,
    shade,
    loft,
    gold,
    green,
    tri,
    sun,
    gem,
    ink,
    quad,
    chip,
    sand,
    line,
    offset,
    curl,
    rod,
    glow,
    blade,
    facet,
    rose,
    jade,
    sign,
    pendant,
  })
  buildSeedDutyNursery({shade, put, loft, gold, sun, terraPot, line, beam, sign, bean, gem, green, glow})
  plantTerrace({
    shade,
    tri,
    cushion,
    starBloom,
    local,
    rod,
    line,
    gem,
    sun,
    tuft,
    tree,
    loft,
    blade,
    eye,
    ink,
    rose,
    chip,
    gold,
    glow,
    xyz,
    rgb,
    add,
  })
  buildRingTree({put, tube, beam, glow})
}
