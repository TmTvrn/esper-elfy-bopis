// The count: the haul tipped out after closing and counted kind by kind, the crew watching, then the scores.
import * as T from 'three'
import {createSet, paint, solid} from './stage-set.mjs'
import {createCountShow, turns} from './count-show.mjs'
import {CSS} from './screen-style.mjs'
import {createSurface, pane, pod, button, numeral, make, dress as glaze, addCss, showMore, createFocus, voice} from '../../wrist/kit.mjs'
import {person} from '../../stage/stage-kit.mjs'
import {board} from '../record.mjs'
import {SPREE} from '../plan.mjs'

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
 * summary: the run's. filed: what fileRun made of it. seen: it has been watched before. on: {again(), room(), done()}.
 * Returns {close(), skip(), set}.
 */
export function openCount(kit, {summary, filed, seen, on}) {
  const set = createSet(kit, {sky: '#141a44', fov: 46, packs: 110}),
    crew = dress(set)
  const root = createSurface({cls: 'dw-screen spc', hour: 21})
  addCss('spc-css', CSS) // after the kit's own rules, which it adds to
  const total = numeral('0'),
    sub = make('div', 'dw-dim', 'Tipping it out...'),
    lines = showMore(make('div')),
    scores = showMore(make('div', 'dw-arrive')),
    buttons = make('div', 'spc-go'),
    head = pane([total, sub], 'spc-total'),
    left = pane([make('h2', '', 'The haul'), lines], 'spc-lines'),
    // the kit's glass is a child too, so the two lines are held by name
    tagName = make('b'),
    tagWorth = make('div', 'worth'),
    tag = pane([tagName, tagWorth], 'spc-tag'),
    shade = make('div', 'spc-shade'),
    frame = make('div', 'spc-frame spc-count', [left, head, buttons])
  root.append(shade, tag, frame)
  left.hidden = true
  tag.hidden = true
  buttons.append(button({label: 'Skip', key: kit.touch ? '' : 'Any key', tone: 'quiet', press: () => skip()}))

  const items = summary.haul
  let wait = 0.6,
    counted = 0,
    stage = 'count', // 'count', 'bonus', 'done'
    step = 0,
    cheer = 0,
    hurry = false,
    shown = 0

  const beat = () => {
    head.classList.remove('beat')
    void head.offsetWidth
    head.classList.add('beat')
  }
  const pop = words => {
    const p = pod(make('span', '', words), {shape: 'drop', cls: 'spc-pop', lift: 2})
    root.append(p)
    setTimeout(() => p.remove(), 1150)
  }
  const show = createCountShow(set, turns(items, summary.best), {
    still: kit.still,
    on: {
      name(turn) {
        const it = turn.items[0],
          worth = turn.items.reduce((a, q) => a + q.value, 0),
          what = it.special === 'golden' ? 'The golden pack' : it.special === 'giant' ? 'The giant thing' : it.name
        tag.hidden = false
        for (const c of ['star', 't-sap', 'bold']) tag.classList.toggle(c, !!turn.star)
        tagName.textContent = turn.items.length > 1 ? `${what}  \u00d7${turn.items.length}` : what
        tagWorth.textContent = turn.star ? `Best find of the night  +${worth}` : `+${worth}`
        tag.classList.remove('in')
        void tag.offsetWidth
        tag.classList.add('in')
      },
      star() {
        shade.classList.add('on')
        voice('open')
        sub.textContent = 'And the best thing...'
      },
      land(item) {
        counted += item.value
        beat()
        voice('tick', {at: Math.min(1, counted / Math.max(1, summary.things))})
        cheer = Math.min(1, cheer + (item === summary.best ? 1 : item.value > 40 ? 0.7 : 0.12))
        if (item === summary.best) {
          voice('confirm')
          pop(YAY[(items.length + item.value) % YAY.length])
        }
      },
    },
  })
  const line = (words, points, cls = '') => {
    lines.append(make('div', 'spc-line ' + cls, [make('span', '', words), make('b', '', points)]))
    lines.scrollTop = lines.scrollHeight
  }

  /** After the things: the list, what was lost, the best thing, then the scores. */
  function tally() {
    left.hidden = false
    const rows = [
      () => line(`${items.length} thing${items.length === 1 ? '' : 's'} brought home`, String(summary.things)),
      ...summary.list.map(q => () => {
        line(q.name, q.got ? `+${SPREE.list.each}` : 'not found', q.got ? 'list' : 'list miss')
        if (q.got) {
          counted += SPREE.list.each
          voice('confirm')
        }
      }),
      summary.list.every(q => q.got) &&
        (() => {
          line('The whole list', `+${SPREE.list.all}`)
          counted += SPREE.list.all
          cheer = 1
        }),
      summary.lost.count && (() => line(`Left on the cart: ${summary.lost.count}`, `\u2212${summary.lost.value}`, 'miss')),
      summary.best && (() => line('Best find', summary.best.name, 'best')),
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
    // The best nine, and your own run in the last line if it stands further down.
    const all = board(filed.record, filed.n).map((s, i) => ({...s, at: i + 1})),
      mine = all.find(s => s.latest),
      list = mine && mine.at > 9 ? [...all.slice(0, 8), mine] : all.slice(0, 9)
    let own = null
    list.forEach((s, i) => {
      const e = make('div', 'spc-score', [
        make('span', 'at', String(s.at)),
        make('b', 'who', s.who),
        make('b', '', String(s.score)),
        make('small', '', s.note),
      ])
      e.style.setProperty('--i', i)
      if (s.latest) {
        glaze((own = e), {shape: 'slab', flat: true})
        e.classList.add('latest', 'dw-chosen')
      }
      scores.append(e)
    })
    frame.append(pane([make('h2', '', 'Spree board'), scores], 'spc-board'))
    // your line is in view, also where the board has to scroll
    if (own) scores.scrollTop = own.offsetTop - scores.offsetTop - scores.clientHeight / 2 + own.offsetHeight / 2
    buttons.textContent = ''
    buttons.append(
      button({label: 'Your room', tone: 'action', press: () => on.room()}),
      button({label: 'Run it again', press: () => on.again()}),
      button({label: 'Leave', tone: 'quiet', press: () => on.done()}),
    )
    focus.keys = true
    buttons.firstChild.focus()
  }
  function skip() {
    if (stage === 'done') return
    hurry = true
    show.rush()
  }
  // Until everything is counted any key, or a tap anywhere, hurries it; after that the keys move the focus.
  const focus = createFocus(root, {back: () => (stage === 'done' ? on.done() : skip()), keys: false, first: buttons.firstChild}),
    keys = e => {
      if (stage === 'done' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(Shift|Control|Alt|Meta|F\d+)$/.test(e.key)) return
      e.preventDefault()
      e.stopImmediatePropagation()
      skip()
    }
  addEventListener('keydown', keys, true)
  root.addEventListener('pointerdown', skip)

  if (seen) skip()

  function draw(t, dt) {
    show.step(dt, t)
    if (stage === 'count' && show.done) {
      stage = 'bonus'
      tag.hidden = true
      shade.classList.remove('on')
      rows = tally()
      sub.textContent = 'The list...'
      wait = 0.6
    } else if (stage === 'bonus') {
      wait -= hurry ? 1 : dt
      if (wait <= 0) {
        if (step < rows.length) rows[step++]()
        else finish()
        wait = 0.42
        beat()
      }
    }
    shown += (counted - shown) * Math.min(1, dt * 14)
    total.dw.set(Math.round(Math.abs(counted - shown) < 1 ? counted : shown))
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
  set.run(draw)

  return {
    set,
    skip,
    close() {
      removeEventListener('keydown', keys, true)
      focus.end()
      root.dw.end()
      for (const p of crew) p.removeFromParent()
      set.dispose()
    },
  }
}
