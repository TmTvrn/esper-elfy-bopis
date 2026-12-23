// The two things in the room that tell the crew where they are: the order board over the packing benches and the clock-in machine.
import * as T from 'three'
import {V, INK, CREAM, GOLD, MINT, CORAL, piece} from './stage-kit.mjs'

export class OrderBoards {
  constructor(root, world) {
    this.root = root
    this.world = world
    this.boards = this.board()
  }
  /** The order board between the packing benches: to pick, on the shelves, and who is here. */
  board() {
    const L = this.world.of('bench'),
      b = L[0]
    if (!b) return []
    // One over the far edge of each bench, at reading height, so it is in view while the hands are packing.
    const face = [-1.22, 0, 1.22].map(() => {
      const c = document.createElement('canvas')
      c.width = 530
      c.height = 370
      const t = new T.CanvasTexture(c)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 8
      return {c, t}
    })
    return L.map(b => {
      const nx = b.stand[0] - b.x,
        nz = b.stand[1] - b.z,
        k = Math.hypot(nx, nz) || 1,
        g = piece('orderboard')
      face.forEach(({t}, i) => {
        const f = new T.Mesh(new T.PlaneGeometry(1.06, 0.74), new T.MeshBasicMaterial({map: t, toneMapped: false}))
        f.position.set((i - 1) * 1.22, 2.95, 0.128)
        g.add(f)
      })
      g.panels = face
      g.scale.setScalar(0.92)
      g.position.copy(V(b.stand[0] - (nx / k) * 2.75, this.world.levels[b.l] - 0.1, b.stand[1] - (nz / k) * 2.75))
      g.rotation.y = Math.atan2(nx, -nz)
      g.level = b.l
      this.root.add(g)
      return g
    })
  }
  /** The clock-in machine says the time and what to do. */
  machine(p) {
    if (!p) return
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 336
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    const g = new T.Group(),
      f = new T.Mesh(new T.PlaneGeometry(0.3, 0.197), new T.MeshBasicMaterial({map: t, toneMapped: false}))
    f.position.set(-0.06, 1.45, 0.075)
    g.add(f)
    g.position.copy(V(p[2], this.world.levels[p[1]] + 0.08 + (p[5] || 0), p[3]))
    g.rotation.y = p[4] || 0
    this.root.add(g)
    this.dial = {c, t}
  }
  writeClock(s) {
    if (!this.dial) return
    const said = !s.clocked ? 'Clock in' : s.t < 20 ? (s.t < 0.6 ? 'You are in' : s.want().text) : s.closing ? 'Good night' : 'On shift',
      top = !s.clocked ? 'Good morning, crew 27' : s.t < 20 ? 'Have a good one' : 'Crew 27',
      time = s.options.mode === 'practice' ? '5:30' : s.clock(),
      text = time + said + top
    if (text === this.dial.text) return
    this.dial.text = text
    const {c, t} = this.dial,
      x = c.getContext('2d')
    x.fillStyle = '#0d2c3a'
    x.fillRect(0, 0, 512, 336)
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillStyle = MINT
    x.font = '700 40px system-ui'
    x.fillText(top, 256, 40, 480)
    x.fillStyle = CREAM
    x.font = `800 ${time.length > 5 ? 72 : 128}px system-ui`
    x.fillText(time, 256, 134, 480)
    x.fillStyle = s.clocked ? MINT : GOLD
    x.fillRect(24, 214, 464, 94)
    x.fillStyle = INK
    x.font = '800 60px system-ui'
    x.fillText(said, 256, 263, 440)
    t.needsUpdate = true
  }
  frame(s) {
    this.writeClock(s)
    this.writeBoard(s)
    for (const g of this.boards) g.visible = g.level === s.me.l
  }
  /** Whether anything the board shows has changed since it was last written. */
  changed(orders) {
    let n = 0,
      news = !this.seen
    const seen = (this.seen ??= [])
    const note = v => {
      if (seen[n] !== v) {
        seen[n] = v
        news = true
      }
      n++
    }
    for (const o of orders) {
      note(o.no)
      note(o.state)
      note(o.due)
      note(o.bay)
      note(o.counter)
      note(o.guest)
      note(o.code)
      note(o.car?.state)
      note(o.said)
    }
    if (seen.length !== n) {
      seen.length = n
      news = true
    }
    return news
  }
  /** The same three columns from a day's picture, where a car has a mood and an order may still be on the cart. */
  dayColumns(s) {
    const all = s.view().orders,
      waiting = all.filter(o => !o.car && o.state !== 'walking')
    return [
      ['To pick', MINT, waiting.filter(o => o.state !== 'staged' && !o.theirs).map(o => [o.guest, o.promised])],
      ['On the shelf', GOLD, waiting.filter(o => o.state === 'staged').map(o => [o.guest, o.code])],
      ['Here now', CORAL, all.filter(o => o.car).map(o => [o.guest, 'Bay ' + o.car.bay])],
    ]
  }
  shiftColumns(s) {
    const live = s.orders.filter(o => !['done', 'missed', 'returned'].includes(o.state)).sort((a, b) => a.due - b.due),
      due = o => (o.due < Infinity ? s.clock(o.due) : '')
    const cols = [
      ['To pick', MINT, live.filter(o => !o.bay && o.state !== 'staged').map(o => [o.guest, due(o)])],
      ['On the shelf', GOLD, live.filter(o => !o.bay && o.state === 'staged').map(o => [o.guest, o.code])],
      ['Here now', CORAL, live.filter(o => o.bay).map(o => [o.guest, o.counter ? 'Counter' : 'Bay ' + o.bay.tag])],
    ]
    return cols
  }
  writeBoard(s) {
    if (!this.boards.length || !this.changed(s.orders)) return
    const cols = s.options.mode === 'day' ? this.dayColumns(s) : this.shiftColumns(s),
      text = JSON.stringify(cols)
    if (text === this.boardText) return
    this.boardText = text
    for (const g of this.boards.slice(0, 1))
      g.panels.forEach(({c, t}, i) => {
        const x = c.getContext('2d'),
          [head, ink, rows] = cols[i]
        x.fillStyle = '#101a30'
        x.fillRect(0, 0, 530, 370)
        x.textBaseline = 'middle'
        x.textAlign = 'left'
        x.fillStyle = ink
        x.font = '800 50px system-ui'
        x.fillText(head, 24, 46)
        rows.slice(0, 3).forEach(([a, b], j) => {
          const y = 138 + j * 88
          x.fillStyle = j % 2 ? '#1b2947' : '#22335a'
          x.fillRect(12, y - 39, 506, 78)
          x.fillStyle = CREAM
          x.textAlign = 'left'
          x.font = '800 48px system-ui'
          x.fillText(a, 28, y, 250)
          x.textAlign = 'right'
          x.font = '700 44px system-ui'
          x.fillStyle = ink
          x.fillText(b, 502, y, 225)
        })
        t.needsUpdate = true
      })
  }
}
