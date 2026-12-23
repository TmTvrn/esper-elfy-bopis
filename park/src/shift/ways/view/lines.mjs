// The lines as part of the floor. One mesh of brass and one of paint for each level.
import * as T from 'three'
import {createStrips, along} from './ribbon.mjs'
import {brassMaterial, laneMaterial, wornTexture} from './line-paint.mjs'
import {HOMEWARD} from '../../../style/floors/inlays.mjs'

const FLOOR = 0.08, // finished floor over the slab
  RISE = {groove: 0.012, brass: 0.016, bead: 0.019, paint: 0.014},
  // a lane's colors: the band, its two edges, the marks down the middle
  LANE = {
    '0': {band: '#14808a', edge: '#ffe9bd', mark: '#ffb35c', glow: 0.1},
    B: {band: '#3b2c6e', edge: '#ffd54a', mark: '#7df0d8', glow: 0.42},
  },
  DIAMOND = [[0.16, 0], [0, 0.04], [-0.16, 0], [0, -0.04]],
  CHEVRON = [[0.24, 0], [0, 0.18], [-0.15, 0.18], [0.09, 0], [-0.15, -0.18], [0, -0.18]] // drawn as a fan from its tip

/** Lays every line the park has not drawn already. Returns {root, show(levels), dispose()}. */
export function createLineView(world, lines) {
  const root = new T.Group()
  root.name = 'ways | lines'
  const map = wornTexture(),
    brass = brassMaterial(),
    lanes = Object.fromEntries(Object.entries(LANE).map(([l, c]) => [l, laneMaterial(map, c.glow)])),
    floors = {}
  for (const line of lines) {
    if (line.drawn) continue
    const y = world.levels[line.l] + FLOOR,
      F = (floors[line.l] ??= {brass: createStrips(), lane: createStrips()})
    if (line.kind === 'brass') inlay(F.brass, line, y)
    else paint(F.lane, line, y, LANE[line.l] || LANE['0'])
  }
  for (const [l, F] of Object.entries(floors))
    for (const [kind, strips] of Object.entries(F)) {
      const g = strips.geometry()
      if (!g.index.count) continue
      const m = new T.Mesh(g, kind === 'brass' ? brass : lanes[l] || lanes['0'])
      m.name = `ways | ${kind} ${l}`
      m.userData.level = l
      m.renderOrder = 1
      root.add(m)
    }
  return {
    root,
    show(levels) {
      for (const m of root.children) m.visible = levels.has(m.userData.level)
    },
    dispose() {
      root.removeFromParent()
      for (const m of root.children) m.geometry.dispose()
      for (const m of [brass, ...Object.values(lanes)]) m.dispose()
      map.dispose()
    },
  }
}

/** Brass in a dark groove, like the way home, with a small lozenge every two meters instead of its arrows. */
function inlay(S, {path, closed}, y) {
  const {groove, brass, bead} = HOMEWARD
  S.strip(path, closed, y + RISE.groove, -0.13, 0.13, groove)
  S.strip(path, closed, y + RISE.brass, -0.085, 0.085, brass)
  S.strip(path, closed, y + RISE.bead, -0.022, 0.022, bead)
  for (const side of [-1, 1]) S.strip(path, closed, y + RISE.brass, side * 0.155, side * 0.18, brass)
  along(path, closed, 2.2, (x, z, way) => {
    S.mark(
      x,
      z,
      y + RISE.bead + 0.002,
      way,
      DIAMOND.map(([a, o]) => [a * 1.35, o * 2.1]),
      groove,
    )
    S.mark(x, z, y + RISE.bead + 0.004, way, DIAMOND, bead)
  })
  if (!closed)
    for (const p of [path[0], path.at(-1)]) {
      // a disc where a line begins, so the end reads as made and not cut off
      const round = r => Array.from({length: 20}, (_, i) => [Math.cos((i / 20) * 6.283) * r, Math.sin((i / 20) * 6.283) * r])
      S.mark(p[0], p[1], y + RISE.bead + 0.003, 0, round(0.26), groove)
      S.mark(p[0], p[1], y + RISE.bead + 0.004, 0, round(0.2), brass)
      S.mark(p[0], p[1], y + RISE.bead + 0.005, 0, round(0.085), bead)
    }
}

/** A painted band with two edge stripes and a chevron now and then. */
function paint(S, {path, closed}, y, c) {
  S.strip(path, closed, y + RISE.paint, -0.3, 0.3, c.band)
  for (const side of [-1, 1]) S.strip(path, closed, y + RISE.paint + 0.002, side * 0.22, side * 0.29, c.edge)
  along(path, closed, 3.4, (x, z, way) => S.mark(x, z, y + RISE.paint + 0.004, way, CHEVRON, c.mark))
}
