// What the player moves: the cart with its four totes, and the two hands in view with whatever they carry.
import * as T from 'three'
import {TOTES} from '../work-tools.mjs'
import {drop} from '../order-packs.mjs'
import {wireLight} from '../../render/light.mjs'
import {V, CREAM, plate, piece, parcel, ease, free} from './stage-kit.mjs'
import {buildCart, buildTotes} from '../drive/view/cart-model.mjs'
import {drawnRide} from '../drive/view/pose.mjs'

export class CartAndHands {
  constructor(root, world, cam, goods) {
    this.world = world
    this.goods = goods
    this.cart = this.makeCart()
    root.add(this.cart)
    this.hold = new T.Group()
    cam.add(this.hold)
    this.hands()
  }
  makeCart() {
    const g = piece('cart_pick')
    this.totes = TOTES.map((c, i) => {
      const t = piece('tote_pick_' + i),
        n = plate(i + 1, 0.125, 0.1, {size: 0.95, px: 160, bg: CREAM})
      n.position.set(0, 0.335, 0.177)
      t.add(n)
      t.position.set(i % 2 ? 0.14 : -0.14, 0.648, i < 2 ? 0.19 : -0.19)
      t.items = []
      t.units = []
      g.add(t)
      return t
    })
    this.grips = [-0.18, 0.18].map(x => {
      const h = piece('hand_bar')
      h.position.set(x, 1.0, 0.47)
      g.add(h)
      return h
    })
    return g
  }
  /**
   * A day at work rides, so it gets a cart that can be ridden, dented and heaped. Its named parts are in cart.userData:
   * corners {fl, fr, bl, br}, wheels, load (a group on the basket floor), bar, bell, lamps. drive/view moves them.
   */
  dayCart(root) {
    for (const t of this.totes) for (const m of [...t.items]) drop(m)
    root.remove(this.cart)
    free(this.cart)
    this.cart = buildCart()
    this.totes = buildTotes(this.cart.userData.load)
    this.grips = this.cart.userData.grips
    wireLight(this.cart)
    root.add(this.cart)
    return this.cart
  }
  /** Without its totes the cart is one open basket. */
  showTotes(on) {
    for (const t of this.totes) t.visible = on
  }
  /** Two hands in view: the scanner on the right, whatever is carried on the left or between both. */
  hands() {
    const H = this.hold
    this.gun = piece('hand_scan')
    this.palm = piece('hand_hold')
    this.left = piece('hand_side')
    this.right = piece('hand_side')
    this.right.scale.x = -1
    this.load = new T.Group()
    H.add(this.gun, this.palm, this.left, this.right, this.load)
    this.bob = 0
  }
  /** scanning: whether the scanner's flash is still in the air. */
  frame(s, g, here, scanning, eye, t, move) {
    const a = g.at,
      lv = this.world.levels,
      c = s.cart,
      q = this.cart
    q.visible = s.options.mode !== '4471' && (c.l === s.me.l || c.held)
    for (const h of this.grips) h.visible = c.held && !s.hand
    // At a shelf the cart stands beside you, so it never hides the product.
    const side = here && g.line && !g.line.label && Math.hypot(a.stand[0] - s.me.x, a.stand[1] - s.me.z) < 1.4 ? 0.95 : 0,
      since = Math.min(0.1, t - (this.cartAt ?? t))
    this.cartAt = t
    this.aside = move ? (this.aside || 0) + (side - (this.aside || 0)) * (1 - Math.exp(-7 * since)) : side
    if (c.held && s.me.ride?.on) {
      const p = drawnRide(s.me, eye)
      q.position.set(p.x + Math.sin(p.heading) * 0.82, p.y, -(p.z + Math.cos(p.heading) * 0.82))
      q.rotation.y = -p.heading
      this.aside = 0
    } else if (c.held) {
      const yw = eye.yaw + (s.me.swing || 0) + this.aside
      q.position.set(eye.x + Math.sin(yw) * 0.82, eye.y, -(eye.z + Math.cos(yw) * 0.82))
      q.rotation.y = -yw
    } else {
      q.position.copy(V(c.x, lv[c.l], c.z))
      q.rotation.y = -c.yaw
    }
    q.scale.setScalar(s.options.eye < 1.3 ? 0.7 : 1) // a low cart for a low eye: you look over the handle and into the totes
    q.updateMatrixWorld(true)
    this.fillTotes(s, t, move)
    this.carry(s, scanning, t, move)
  }
  fillTotes(s, t, move) {
    s.cart.totes.forEach((o, i) => {
      const T0 = this.totes[i],
        packed = o?.state === 'packed',
        want = !o
          ? []
          : packed
            ? o.parts.filter(p => p.at === 'cart').map(p => 'box ' + p.temp + o.no)
            : o.bag
              ? o.bag.filter(b => !b.loose && !b.tube).map(b => b.key)
              : o.lines.flatMap(l => Array(l.got).fill(l.key)),
        have = T0.units
      if (want.join() !== have.join()) {
        let k = 0
        while (k < have.length && have[k] === want[k]) k++
        while (T0.items.length > k) {
          drop(T0.items.pop())
          have.pop()
        }
        for (; k < want.length; k++) {
          const box = want[k].startsWith('box '),
            q = box ? parcel(o.parts.filter(p => p.at === 'cart')[k].temp, o) : this.goods.copy(want[k]),
            z = q.size || [0.34, 0.24, 0.26],
            turned = z[1] > 0.34 && !box,
            f = box ? 0.66 : Math.min(1, 0.2 / z[0], 0.27 / (z[1] * (turned ? 0.75 : 1)), 0.25 / z[2], want.length > 2 ? 0.15 / z[0] : 1)
          q.scale.setScalar(f)
          q.rest = box
            ? [0, 0.04 + k * 0.17, 0]
            : [(k % 2 ? 0.05 : -0.05) * (want.length > 1), 0.02 + Math.floor(k / 4) * 0.09, (k % 4 < 2 ? 0.05 : -0.07) * (want.length > 1)]
          q.rotation.y = box ? 0 : ((k * 0.7) % 1.2) - 0.4
          q.rotation.x = box ? 0 : -0.12
          q.position.set(...q.rest)
          if (this.fromHand && t - this.fromHand.t < 0.6 && !box && k === want.length - 1) {
            q.start = T0.worldToLocal(this.fromHand.at.clone())
            q.t0 = t
          }
          T0.add(q)
          T0.items.push(q)
          have.push(want[k])
        }
      }
      // A short arc from the hand into the tote.
      for (const q of T0.items)
        if (q.start) {
          const f = (t - q.t0) / (move ? 0.38 : 0.01)
          if (f >= 1) {
            q.position.set(...q.rest)
            q.start = null
          } else {
            const e = ease(f)
            q.position.set(
              q.start.x + (q.rest[0] - q.start.x) * e,
              q.start.y + (q.rest[1] - q.start.y) * e + 0.34 * 4 * f * (1 - f) * 0.6,
              q.start.z + (q.rest[2] - q.start.z) * e,
            )
          }
        }
    })
  }
  carry(s, scanning, t, move) {
    const h = s.hand,
      id = h ? h.type + (h.key || h.order?.code || '') + (h.n || '') + (h.more || []).map(o => o.code).join('') : '',
      H = this.hold
    if (this.held && this.load.children.length && this.held.startsWith('item'))
      this.fromHand = {t: id === this.held ? t : (this.fromHand?.t ?? t), at: this.load.getWorldPosition(new T.Vector3())}
    if (id !== this.held) {
      this.held = id
      for (const m of [...this.load.children]) drop(m)
      this.grabbed = t
      if (h) {
        let q, z
        if (h.type === 'item') {
          q = this.goods.copy(h.key)
          z = q.size
          const k = Math.min(1, 0.4 / Math.max(...z))
          q.scale.setScalar(k)
          z = z.map(v => v * k)
        } else if (h.type === 'order') {
          q = new T.Group()
          const put = (temp, o) => {
            const b = parcel(temp, o)
            b.position.y = q.children.length * 0.245
            b.rotation.y = q.children.length * 0.06
            q.add(b)
          }
          for (const o of [...(h.more || [])].reverse()) put(o.parts[0].temp, o)
          const mine = h.order.parts.filter(p => p.at === 'hand')
          for (const p of mine) put(p.temp, h.order)
          if (!mine.length) put('ambient', h.order)
          z = [0.34, 0.24 * q.children.length, 0.26]
        } else if (h.type === 'box') {
          q = piece('carton_open')
          const p = this.goods.copy(h.key),
            f = Math.min(0.75, 0.24 / Math.max(...p.size))
          p.scale.setScalar(f)
          p.position.y = 0.05
          q.add(p)
          z = [0.34, 0.24, 0.26]
        } else {
          q = piece('bag_litter')
          z = [0.36, 0.4, 0.36]
        }
        this.load.add(q)
        this.load.size = z
        wireLight(this.load)
      }
    }
    const v = Math.hypot(s.me.vx, s.me.vz)
    this.bob += v * 0.035 * move
    const sway = Math.min(1, v / 3) * move,
      bx = Math.sin(this.bob * 2.4) * 0.008 * sway,
      by = Math.abs(Math.cos(this.bob * 2.4)) * 0.011 * sway,
      up = move ? ease((t - (this.grabbed || 0)) / 0.22) : 1,
      both = h && h.type !== 'item',
      z = this.load.size || [0.2, 0.2, 0.1]
    const busy = !!s.busy || !!s.ride
    H.visible = !s.ride
    H.position.set(bx, by - (busy && !h ? 0.12 : 0), 0)
    // At work the cuff does the scanning.
    this.gun.visible = s.options.mode !== 'day' && !both && !(s.cart.held && !h)
    this.palm.visible = h?.type === 'item'
    this.left.visible = this.right.visible = !!both
    const aim = scanning ? 0.018 : 0
    this.gun.position.set(0.25, -0.235 + aim * 0.4, -0.5 + aim)
    this.gun.rotation.set(0.1, 0.2, 0)
    if (h?.type === 'item') {
      const y = -0.12 - z[1] * 0.42,
        d = -0.6 - Math.max(0, Math.max(...z) - 0.2) * 1.1
      this.load.position.set(-0.17, y - 0.12 * (1 - up), d)
      this.load.rotation.set(0.08, 0.32, 0)
      this.palm.position.set(-0.17, y - 0.12 * (1 - up) - 0.002, d)
      this.palm.rotation.set(0.1, 0.1, 0)
    }
    if (both) {
      const y = -0.36 - 0.1 * (1 - up) - (z[1] > 0.3 ? z[1] - 0.2 : 0)
      this.load.position.set(0, y, -0.72)
      this.load.rotation.set(0.2, 0, 0)
      for (const [q, x] of [[this.left, -1], [this.right, 1]]) {
        q.position.set(x * (z[0] / 2 + 0.004), y + 0.1, -0.66)
        q.rotation.set(0.14, 0, 0)
      }
    }
  }
  dispose() {
    for (const m of [...this.load.children]) drop(m)
    for (const t of this.totes) for (const m of [...t.items]) drop(m)
  }
}
