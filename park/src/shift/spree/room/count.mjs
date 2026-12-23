// The count: the haul tipped out after closing and counted piece by piece, the crew watching, then the scores.
import * as T from 'three'
import {createSet, paint, solid} from './stage-set.mjs'
import {CSS} from './screen-style.mjs'
import {createSurface, pane, button, make, addCss, createFocus, voice} from '../../wrist/kit.mjs'
import {person} from '../../stage/stage-kit.mjs'
import {board, fileRun, unpackGifts} from '../record.mjs'

const CREW = [
  // x, z, seed, role, the pose they cheer with
  [-2.5, -0.6, 1, 'host', 'wave'],
  [-1.75, -1.6, 4, 'clerk', 'serve'],
  [-0.7, -2.1, 7, 'picker', 'reach'],
  [0.8, -2.1, 2, 'stocker', 'lift'],
  [1.85, -1.55, 5, 'cleaner', 'mop'],
  [2.55, -0.5, 6, 'technician', 'reach'],
]
const YAY = ['Ooh.', 'Nice.', 'Look at that.', 'Mine now?', 'Into the van!', 'Quill will hear of this.']

function dress(set) {
  const {scene, mesh, sprites} = set
  scene.add(new T.HemisphereLight('#c9ddff', '#4a2f55', 1.5))
  const sun = new T.DirectionalLight('#ffe2b8', 2.1)
  sun.position.set(2, 5, 3)
  scene.add(sun)
  const floor = paint(512, 512, (x, w) => {
    x.fillStyle = '#31406e'
    x.fillRect(0, 0, w, w)
    for (let r = 250; r > 0; r -= 42) {
      x.fillStyle = (r / 42) % 2 > 1 ? '#3d5288' : '#2b3862'
      x.beginPath()
      x.arc(w / 2, w / 2, r, 0, 7)
      x.fill()
    }
  })
  mesh(new T.CircleGeometry(7, 48).rotateX(-Math.PI / 2), solid('#fff', {map: floor}))
  mesh(new T.CylinderGeometry(1.05, 1.15, 0.12, 40), solid('#e9d7b0'), 0, 0.06, 0)
  mesh(new T.TorusGeometry(1.05, 0.035, 10, 48).rotateX(Math.PI / 2), solid('#d9a93f', {metalness: 0.7, roughness: 0.3}), 0, 0.125, 0)
  // bunting across the back
  const colors = ['#ff7a8a', '#ffd166', '#5ee6c8', '#9d8cff']
  for (let i = 0; i < 34; i++) {
    const u = i / 33,
      f = mesh(new T.ConeGeometry(0.11, 0.26, 3), solid(colors[i % 4]), -3.6 + u * 7.2, 2.45 - Math.sin(u * Math.PI * 2) ** 2 * 0.35, -2.7)
    f.rotation.x = Math.PI
  }
  for (const [x, y, s] of [[-2.8, 2.2, 1.5], [2.9, 2.5, 1.9], [0, 3.1, 2.6]]) {
    const glow = sprites.make('gold', s)
    glow.position.set(x, y, -3.1)
    glow.material.opacity = 0.5
    scene.add(glow)
  }
  return CREW.map(([x, z, seed, role, cheers]) => {
    const p = person(seed, 'stand', role)
    p.position.set(x, 0, z)
    p.rotation.y = Math.atan2(x, z) // figures face -z: turned to the middle
    p.base = {cheers, phase: seed * 1.3}
    scene.add(p)
    return p
  })
}

/**
 * summary: the run's. save: the day's save. on: {again(), room(), done()}.
 * Returns {close(), skip(), set}.
 */
export function openCount(kit, {summary, save, on}) {
  addCss('spc-css', CSS)
  const set = createSet(kit, {sky: '#141a44', fov: 46, packs: 110}),
    crew = dress(set),
    filed = fileRun(save, summary)
  unpackGifts(save)
  const root = createSurface({cls: 'dw-screen spc', hour: 21}),
    total = make('b', '', '0'),
    sub = make('div', 'dw-dim', 'Tipping it out...'),
    lines = make('div'),
    scores = make('div'),
    buttons = make('div', 'spc-buttons')
  const head = pane([total, sub], 'spc-total'),
    left = pane([make('h3', '', 'The haul'), lines], 'spc-lines')
  root.append(head, left, buttons)
  left.hidden = true
  const skipHint = button({label: 'Skip', key: 'E', tone: 'quiet', press: () => skip()})
  buttons.append(skipHint)

  // Dearest last: the count builds.
  const items = [...summary.haul].sort((a, b) => !!a.special - !!b.special || a.value - b.value),
    pace = Math.max(0.06, Math.min(0.32, 6 / Math.max(1, items.length))),
    falling = [],
    heap = []
  let next = 0,
    wait = 0.8,
    counted = 0,
    stage = 'count', // 'count', 'bonus', 'done'
    step = 0,
    cheer = 0,
    hurry = false,
    shown = 0
  const q = new T.Quaternion(),
    e = new T.Euler(),
    v = new T.Vector3()

  const beat = () => {
    total.classList.remove('beat')
    void total.offsetWidth
    total.classList.add('beat')
  }
  const pop = words => {
    const p = make('div', 'spc-pop', words)
    root.append(p)
    setTimeout(() => p.remove(), 1150)
  }
  function drop(item) {
    const handle = set.packs.add(item.key),
      i = heap.length,
      a = i * 2.39996,
      r = item.special === 'giant' ? 0 : Math.min(0.86, 0.16 * Math.sqrt(i % 34)),
      size = handle?.size,
      f = !size ? 1 : item.special === 'giant' ? 0.9 / Math.max(size.x, size.y) : Math.min(1, 0.42 / Math.max(size.x, size.y, size.z)),
      rest = new T.Vector3(Math.cos(a) * r, 0.125 + Math.floor(i / 34) * 0.17, Math.sin(a) * r * 0.75),
      rec = {handle, item, f, rest, t: hurry || kit.still ? 1 : 0, turn: (a % 1.6) - 0.8}
    heap.push(rec)
    falling.push(rec)
  }
  function land(rec) {
    counted += rec.item.value
    beat()
    voice('tick', {at: Math.min(1, counted / Math.max(1, summary.things))})
    cheer = Math.min(1, cheer + (rec.item.value > 40 ? 0.9 : 0.22))
    if (rec.item.special || rec.item.value >= 60)
      pop(
        `${rec.item.special === 'golden' ? 'Golden pack! ' : rec.item.special === 'giant' ? 'The big one! ' : ''}${rec.item.name}  +${rec.item.value}`,
      )
    else if (heap.length % 9 === 0) pop(YAY[((heap.length / 9) % YAY.length) | 0])
  }
  const line = (words, points, cls = '') => lines.append(make('div', 'spc-line ' + cls, [make('span', '', words), make('b', '', points)]))

  /** After the things: the list, what was lost, the best thing, then the scores. */
  function tally() {
    left.hidden = false
    const rows = [
      () => line(`${items.length} thing${items.length === 1 ? '' : 's'} brought home`, String(summary.things)),
      ...summary.list.map(q => () => {
        line(q.name, q.got ? '+30' : 'not found', q.got ? '' : 'miss')
        if (q.got) {
          counted += 30
          voice('confirm')
        }
      }),
      summary.list.every(q => q.got) &&
        (() => {
          line('The whole list', '+60')
          counted += 60
          cheer = 1
        }),
      summary.lost.count && (() => line(`Left on the cart: ${summary.lost.count}`, `-${summary.lost.value}`, 'miss')),
      summary.best &&
        (() => {
          line('Best find', summary.best.name)
          const rec = heap.find(r => r.item === summary.best)
          if (rec) rec.star = 0.001
        }),
    ].filter(Boolean)
    return rows
  }
  let rows = null
  function finish() {
    stage = 'done'
    counted = summary.score
    beat()
    cheer = 1
    sub.textContent = !summary.score
      ? 'Nothing came home. The crew are being very kind about it.'
      : filed.best
        ? 'Your best run yet!'
        : filed.beaten.length
          ? `You beat ${filed.beaten.map(c => c.who).join(' and ')}.`
          : 'Counted and yours.'
    const list = board(filed.record, filed.n).slice(0, 9)
    for (const s of list)
      scores.append(
        make('div', `spc-score ${s.you ? 'you' : ''} ${s.latest ? 'latest' : ''}`, [
          make('b', '', s.who),
          make('b', '', String(s.score)),
          make('small', '', s.note),
        ]),
      )
    root.append(pane([make('h3', '', 'Spree board'), scores], 'spc-board'))
    buttons.textContent = ''
    buttons.append(
      button({label: 'Your room', tone: 'action', big: true, press: () => on.room()}),
      button({label: 'Run it again', press: () => on.again()}),
      button({label: 'Done', tone: 'quiet', press: () => on.done()}),
    )
    focus.refresh?.()
    buttons.firstChild.focus()
  }
  function skip() {
    if (stage !== 'done') hurry = true
  }
  const focus = createFocus(root, {back: () => (stage === 'done' ? on.done() : skip()), keys: true}),
    keys = e => e.code === 'KeyE' && !e.repeat && stage !== 'done' && skip()
  addEventListener('keydown', keys)

  function frame(t, dt) {
    if (stage === 'count') {
      wait -= hurry ? 1 : dt
      while (wait <= 0 && next < items.length) {
        drop(items[next++])
        wait += hurry ? 0.001 : pace
        if (!hurry) break
      }
      if (next >= items.length && !falling.length) {
        stage = 'bonus'
        rows = tally()
        sub.textContent = 'The list...'
        wait = 0.6
      }
    } else if (stage === 'bonus') {
      wait -= hurry ? 1 : dt
      if (wait <= 0) {
        if (step < rows.length) rows[step++]()
        else finish()
        wait = 0.42
        beat()
      }
    }
    for (let i = falling.length - 1; i >= 0; i--) {
      const r = falling[i]
      r.t = Math.min(1, r.t + dt / 0.42)
      if (r.t >= 1) {
        falling.splice(i, 1)
        land(r)
      }
    }
    for (const r of heap) {
      if (!r.handle) continue
      const fall = 1 - r.t * r.t
      v.copy(r.rest)
      v.y += fall * 2.6
      if (r.star) {
        r.star = Math.min(1, r.star + dt * 1.4)
        const s = r.star * r.star * (3 - 2 * r.star)
        v.lerp(set.camera.position.clone().set(0, 1.28, 0.9), s)
      }
      q.setFromEuler(e.set(fall * 4, r.star ? t * 1.2 : r.turn + fall * 3, fall * 2))
      r.handle.set(v, q, r.f)
    }
    shown += (counted - shown) * Math.min(1, dt * 14)
    total.textContent = Math.round(Math.abs(counted - shown) < 1 ? counted : shown)
    cheer = Math.max(0, cheer - dt * 0.5)
    for (const p of crew) {
      p.position.y = kit.still ? 0 : Math.abs(Math.sin(t * 6.5 + p.base.phase)) * 0.16 * cheer
      p.pose(cheer > 0.45 && Math.sin(t * 6 + p.base.phase) > -0.2 ? p.base.cheers : 'stand')
    }
    const a = set.camera.aspect < 1.2 ? 1.25 : 1,
      sway = kit.still ? 0 : Math.sin(t * 0.22) * 0.25
    set.camera.position.set(sway, 2.15 * a, 3.5 * a)
    set.camera.lookAt(0, 0.62, -0.25)
  }
  set.run(frame)

  return {
    set,
    skip,
    close() {
      removeEventListener('keydown', keys)
      focus.end()
      root.dw.end()
      for (const p of crew) p.removeFromParent()
      set.dispose()
    },
  }
}
