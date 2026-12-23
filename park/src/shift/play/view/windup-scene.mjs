// The wind-up walk as it looks: a felt mat with a mark on it, the toy with its key, and the spring's gauge below.
import * as T from 'three'
import {define, defined, PI} from '../../../core/prop-kit.mjs'
import {V, piece, free, onFloor, plate, ease} from '../../stage/stage-kit.mjs'
import {TOYS, WIND} from '../wind-up.mjs'

const BRASS = '#d9a94b',
  INK = '#142039',
  CREAM = '#fff8e8'
function once(name, build) {
  if (!defined().includes(name)) define(name, build)
}
const eyes = (b, y, z, gap = 0.05) => {
  for (const s of [-1, 1]) {
    b.ball(0.034, s * gap, y, z, {c: CREAM, glow: true})
    b.ball(0.017, s * gap, y, z + 0.028, {c: INK})
  }
}
// Each toy looks along +z of the model, which is away from you once it stands on the mat.
function defineToys() {
  once('play_key', b => {
    b.cyl(0.012, 0.09, 0, 0, 0.045, {c: BRASS, rx: PI / 2, n: 6})
    for (const s of [-1, 1]) b.ring(0.042, 0.011, s * 0.045, 0, 0.09, {c: BRASS, n: 12})
  })
  once('play_bot', b => {
    for (const s of [-1, 1]) b.chamfer(0.07, 0.05, 0.13, s * 0.065, 0.025, 0.01, {c: INK, r: 0.015})
    b.chamfer(0.22, 0.2, 0.17, 0, 0.17, 0, {c: ['#c22a5c', '#ff7f8c'], r: 0.04})
    b.chamfer(0.17, 0.12, 0.14, 0, 0.34, 0, {c: '#53e0c4', r: 0.035})
    eyes(b, 0.355, 0.07)
    b.cyl(0.008, 0.07, 0, 0.43, 0, {c: BRASS, n: 5})
    b.ball(0.025, 0, 0.475, 0, {c: '#ffd45a', glow: true})
  })
  once('play_snail', b => {
    b.chamfer(0.16, 0.07, 0.3, 0, 0.035, 0.02, {c: '#7fe08a', r: 0.03})
    b.cyl(0.13, 0.13, 0, 0.2, -0.04, {c: '#8a3bd0', rz: PI / 2, n: 18})
    for (const r of [0.09, 0.05]) for (const s of [-1, 1]) b.ring(r, 0.012, s * 0.07, 0.2, -0.04, {c: BRASS, ry: PI / 2, n: 18})
    for (const s of [-1, 1])
      b.bar([[s * 0.035, 0.07, 0.13], [s * 0.06, 0.2, 0.17]], 0.012, {c: '#7fe08a', n: 5})
    for (const s of [-1, 1]) {
      b.ball(0.034, s * 0.06, 0.21, 0.175, {c: CREAM, glow: true})
      b.ball(0.016, s * 0.06, 0.21, 0.205, {c: INK})
    }
  })
  once('play_hopper', b => {
    for (const s of [-1, 1]) {
      b.ball(0.06, s * 0.1, 0.06, -0.03, {c: '#2f9e8a', s: [1, 0.8, 1.7]})
      b.ball(0.035, s * 0.07, 0.035, 0.1, {c: '#2f9e8a'})
    }
    b.ball(0.13, 0, 0.17, 0, {c: ['#e0a020', '#ffd45a'], s: [1, 0.85, 1.05], n: 14})
    eyes(b, 0.28, 0.08, 0.06)
    b.box(0.09, 0.012, 0.02, 0, 0.15, 0.135, {c: INK})
  })
  once('play_cup', b => {
    b.cyl(0.036, 0.1, 0, 0.05, 0, {r2: 0.046, c: '#ff7a59', n: 12})
    b.cyl(0.048, 0.012, 0, 0.105, 0, {c: CREAM, n: 12})
    b.bar([[0.01, 0.1, 0], [0.025, 0.18, 0]], 0.006, {c: '#53e0c4', n: 4})
  })
}

export function buildWindupScene(world, spot, still) {
  defineToys()
  const root = new T.Group()
  root.name = 'break · wind-up walk'
  root.position.copy(V(spot.x, world.levels[spot.l], spot.z))
  root.rotation.y = -spot.yaw
  // The mat starts a step ahead of you and runs away, 1 to 1.
  const mat = new T.Group()
  mat.position.set(0, 0.02, -0.95)
  root.add(mat)
  const flat = (w, d, color, z, y = 0, x = 0) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), onFloor(color))
    m.rotation.x = -PI / 2
    m.position.set(x, y, z)
    mat.add(m)
    return m
  }
  flat(0.9, WIND.mat + 0.3, '#1f6a56', -WIND.mat / 2)
  for (const s of [-1, 1]) flat(0.04, WIND.mat + 0.3, '#d9a94b', -WIND.mat / 2, 0.003, s * 0.43)
  for (let m = 0.5; m < WIND.mat; m += 0.5) flat(m % 1 ? 0.14 : 0.26, 0.012, '#bfe8dc', -m, 0.004, -0.27)
  const mark = new T.Group()
  mat.add(mark)
  for (const [r, c] of [[0.2, '#fff8e8'], [0.13, '#ff7a59'], [0.06, '#ffd45a']]) {
    const m = new T.Mesh(new T.CircleGeometry(r, 28), onFloor(c))
    m.rotation.x = -PI / 2
    m.position.y = 0.006 + (0.2 - r) * 0.02
    mark.add(m)
  }
  const toy = new T.Group(),
    body = new T.Group(),
    key = piece('play_key')
  key.position.set(0, 0.18, 0.1)
  const models = TOYS.map(t => {
    const g = piece('play_' + t.id)
    body.add(g)
    return g
  })
  body.add(key)
  toy.add(body)
  // The hall may not be powered up yet: the toys keep their own colors in any light.
  const lit = new T.MeshBasicMaterial({vertexColors: true, color: '#d8d8d8'})
  body.traverse(q => q.isMesh && (q.material = lit))
  mat.add(toy)
  let tag = null,
    round = -1
  return {
    root,
    frame(game, now) {
      const t = now / 1000
      if (game.round !== round) {
        round = game.round
        models.forEach((m, i) => (m.visible = i === round))
        tag && (free(tag), tag.removeFromParent())
        tag = plate(game.toy.name, 0.5, 0.11, {px: 384, bg: '#142039', fg: '#fff8e8'})
        tag.position.set(0.66, 0.08, 0)
        tag.rotation.x = -0.6
        mat.add(tag)
      }
      mark.position.z = -game.mark
      const walking = game.state === 'walking',
        step = game.at / 0.075,
        fell = game.at >= WIND.mat,
        sprung = game.state === 'sprung'
      toy.position.set(0, 0, -game.at)
      body.rotation.z = !still && walking ? Math.sin(step * PI) * game.toy.waddle * 2.2 : fell ? 1.4 * ease(game.t * 3) : 0
      body.rotation.x = !still && game.state === 'winding' && game.tension >= 1 ? Math.sin(t * 60) * 0.05 : 0
      body.position.y = still
        ? 0
        : walking
          ? Math.abs(Math.sin(step * PI * (game.toy.id === 'hopper' ? 0.5 : 1))) * (game.toy.id === 'hopper' ? 0.09 : 0.012)
          : sprung
            ? Math.max(0, Math.sin(Math.min(1, game.t * 1.6) * PI)) * 0.5
            : 0
      body.rotation.y = !still && sprung ? Math.min(1, game.t * 1.6) * 4 * PI : 0
      // The key turns with the winding and unwinds as it walks.
      key.rotation.z = game.state === 'winding' ? game.tension * 14 : walking ? (game.goal - game.at) * 9 : 0
    },
    dispose() {
      root.removeFromParent()
      free(root)
      lit.dispose()
    },
  }
}
