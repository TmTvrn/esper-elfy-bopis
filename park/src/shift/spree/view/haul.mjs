// What you have taken, as things: packs fly from the shelf into the cart, pile up over the rim, sway, and fall off.
import * as T from 'three'
import {createPackBatch} from './pack-batch.mjs'
import {createSprites} from './sprites.mjs'
import {SPREE} from '../plan.mjs'

// The inside of the basket that drive draws: x across, z along, the floor 0.65 up.
const BASKET = {w: 0.52, d: 0.74, y: 0.65, cols: 3, rows: 4, rim: 0.3}
const FLIGHT = 0.3,
  FALL = 0.55
const Y = new T.Vector3(0, 1, 0),
  Z = new T.Vector3(0, 0, 1)
const jitter = i => Math.sin(i * 91.7 + 13.1) % 1

export function createHaulView({scene, shelf, still}) {
  const pile = createPackBatch(shelf, 110),
    loose = createPackBatch(shelf, 60),
    sprites = createSprites(),
    basket = new T.Group(),
    extras = new T.Group()
  basket.position.y = BASKET.y
  basket.add(pile.root)
  extras.add(loose.root)
  scene.add(extras)
  const inCart = [], // {item, handle, at, q, f, top}
    flights = [], // {handle, from, to(), t, dur, arc, spin, done()}
    lying = new Map(), // item id -> {handle, halo}
    heights = new Float32Array(BASKET.cols * BASKET.rows),
    taken = new Set()
  const q = new T.Quaternion(),
    r = new T.Quaternion(),
    v = new T.Vector3(),
    w = new T.Vector3()
  let cart = null,
    lean = 0,
    leanV = 0,
    bounce = 0,
    number = 0

  /** Where the next pack comes to rest: the lowest corner of the pile. */
  function place(item, size) {
    const giant = item.special === 'giant',
      // Big toys are drawn a little small so that a cart reads as holding what it holds.
      f = giant ? Math.min(0.5 / size.x, 0.7 / size.z, 0.55 / size.y) : Math.min(1, 0.3 / size.x, 0.34 / size.y, 0.3 / size.z, 0.85),
      i = number++
    if (giant) return {at: new T.Vector3(0, 0.02, 0.04), f, turn: 0.08, tip: 0, height: size.y * f}
    let best = 0
    for (let c = 1; c < heights.length; c++) if (heights[c] < heights[best] - 0.005) best = c
    const col = best % BASKET.cols,
      row = Math.floor(best / BASKET.cols),
      h = Math.min(size.y, size.z * 1.6) * f,
      // flat boxes lie down once the basket floor is covered
      at = new T.Vector3(
        ((col + 0.5) / BASKET.cols - 0.5) * BASKET.w + jitter(i) * 0.02,
        heights[best],
        ((row + 0.5) / BASKET.rows - 0.5) * BASKET.d + jitter(i + 7) * 0.02,
      )
    heights[best] += Math.max(0.035, h * (heights[best] > BASKET.rim ? 0.6 : 0.82))
    return {at, f, turn: jitter(i + 3) * 0.7, tip: jitter(i + 5) * 0.28, height: h, cell: best}
  }

  function settle() {
    heights.fill(0)
    number = 0
    for (const p of inCart) Object.assign(p, place(p.item, p.handle.size))
  }

  function fly(handle, from, to, {dur = FLIGHT, arc = 0.45, spin = 6, factor = 1, done}) {
    flights.push({handle, from: from.clone(), to, t: 0, dur: still ? 0.01 : dur, arc, spin, factor, done})
  }

  /** The shelf loses the pack; the cart gets it after a short flight. */
  function take(item) {
    if (!item.loose && shelf.take(item.id)) taken.add(item.id)
    const down = lying.get(item.id)
    let from
    if (down) {
      from = down.at
      drop(item.id)
    } else from = new T.Vector3(item.x, item.y, -item.z)
    const handle = pile.add(item.key)
    if (!handle) return
    const p = {item, handle, ...place(item, handle.size), flying: true}
    inCart.push(p)
    handle.visible(false)
    const air = loose.add(item.key),
      done = () => {
        air?.remove()
        p.flying = false
        handle.visible(true)
        bounce = Math.min(1.4, bounce + 0.5)
      }
    if (!air) return done()
    fly(air, from, () => basket.localToWorld(w.copy(p.at)), {factor: p.f, done})
  }

  /** A pack on the floor, or the hidden and giant ones where they stand. */
  function lay(item, y = item.y) {
    const handle = loose.add(item.key)
    if (!handle) return null
    const at = new T.Vector3(item.x, y, -item.z),
      f = item.scale || 1,
      turn = item.special ? Math.PI - item.ang : (item.x * 7 + item.z * 3) % 6.28
    handle.set(at, q.setFromAxisAngle(Y, turn), f)
    const rec = {handle, at, item, turn, f}
    lying.set(item.id, rec)
    return rec
  }
  function drop(id) {
    const rec = lying.get(id)
    if (!rec) return
    rec.handle?.remove() // the golden pack is still the shelf's own: only its light to put out
    for (const s of rec.sprites || []) s.removeFromParent()
    lying.delete(id)
  }

  /** The golden pack and the giant thing: each with a light over it that can be seen across a room. */
  function prize(item) {
    let rec
    if (item.special === 'giant') rec = lay(item)
    else rec = {at: new T.Vector3(item.x, item.y, -item.z), item}
    if (!rec) return
    lying.set(item.id, rec)
    const big = item.special === 'giant',
      height = big ? (rec.handle.size.y * rec.f) / 1 : item.h,
      halo = sprites.make('gold', big ? 2.6 : 0.9),
      star = sprites.make('star', big ? 0.5 : 0.22, {glowing: false})
    halo.position.set(item.x, item.y + height / 2, -item.z)
    star.position.set(item.x, item.y + height + (big ? 0.5 : 0.22), -item.z)
    star.userData.base = star.position.y
    extras.add(halo, star)
    rec.sprites = [halo, star]
  }

  return {
    /** Shows a real shelf pack as gone and gives back nothing: used when a run ends. */
    prize,
    take,
    /** The top of the pile falls off: each pack flies from the cart to where the rules put it. */
    spill(items) {
      for (const item of items) {
        const i = inCart.findLastIndex(p => p.item.key === item.key && p.item.id === item.id)
        if (i < 0) continue
        const [p] = inCart.splice(i, 1),
          from = basket.localToWorld(new T.Vector3().copy(p.at))
        p.handle.remove()
        const rec = lay(item)
        if (!rec) continue
        rec.handle.visible(false)
        const air = loose.add(item.key)
        const done = () => {
          air?.remove()
          rec.handle.visible(true)
        }
        if (air) fly(air, from, () => rec.at, {dur: FALL, arc: 0.7, spin: 11, factor: 1, done})
        else done()
      }
      settle()
    },
    /** The cart is emptied at the gate: everything hops out to `to` (scene meters). */
    unload(to) {
      for (const [i, p] of inCart.splice(0).entries()) {
        const from = basket.localToWorld(new T.Vector3().copy(p.at)),
          air = loose.add(p.item.key)
        p.handle.remove()
        if (!air) continue
        air.set(from, q.identity(), p.f)
        const goal = to.clone()
        goal.x += jitter(i) * 0.9
        goal.z += jitter(i + 2) * 0.9
        fly(air, from, () => goal, {dur: 0.45 + i * 0.012, arc: 0.9, spin: 8, factor: p.f, done: () => air.remove()})
      }
      settle()
    },
    get count() {
      return inCart.length
    },
    /** yaw and place of the cart are drive's; this adds the basket to it and sways the pile. */
    frame(cartObject, spree, t, dt) {
      if (cartObject && cart !== cartObject) {
        cart = cartObject
        const load = cart.userData.load
        if (load) load.add(pile.root)
        else cart.add(basket)
      }
      const tall = spree.pile.wobble,
        side = spree.sway.side
      // a spring: the pile leans out of a corner and rocks back
      leanV += (-side * 0.011 * (0.25 + tall) - lean) * 90 * dt - leanV * 7 * dt
      lean = still ? 0 : Math.max(-0.3, Math.min(0.3, lean + leanV * dt))
      bounce = Math.max(0, bounce - dt * 4)
      const speed = Math.hypot(spree.me.vx, spree.me.vz)
      for (const [i, p] of inCart.entries()) {
        if (p.flying) continue
        const high = Math.max(0, p.at.y - 0.12),
          shake = still ? 0 : Math.sin(t * (13 + (i % 5)) + i) * 0.006 * Math.min(1, speed / 4) * (1 + tall * 2)
        v.copy(p.at)
        v.x += Math.sin(lean) * high * 1.2 + shake
        v.y += Math.abs(shake) * 0.6 + (i === inCart.length - 1 ? Math.sin(bounce * Math.PI) * 0.03 : 0)
        q.setFromAxisAngle(Y, p.turn).multiply(r.setFromAxisAngle(Z, p.tip - lean * high * 2.2))
        p.handle.set(v, q, p.f)
      }
      basket.updateWorldMatrix(true, false)
      pile.root.updateWorldMatrix(true, false)
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i]
        f.t += dt
        const k = Math.min(1, f.t / f.dur),
          e = k * k * (3 - 2 * k)
        v.lerpVectors(f.from, f.to(), e)
        v.y += Math.sin(k * Math.PI) * f.arc
        q.setFromAxisAngle(Z, (1 - k) * f.spin * 0.4).multiply(r.setFromAxisAngle(Y, k * f.spin))
        f.handle.set(v, q, 1 + (f.factor - 1) * e)
        if (k >= 1) {
          flights.splice(i, 1)
          f.done()
        }
      }
      for (const rec of lying.values())
        if (rec.sprites) {
          const [halo, star] = rec.sprites,
            pulse = still ? 0 : Math.sin(t * 3)
          halo.material.opacity = 0.75 + pulse * 0.25
          star.position.y = star.userData.base + pulse * 0.05
          star.material.rotation = still ? 0 : t * 0.8
          halo.visible = star.visible = rec.item.l === spree.me.l
        }
    },
    /** A floor pack has been picked up or a prize taken. */
    gone: drop,
    /** Everything back on its shelf. */
    dispose() {
      for (const id of taken) shelf.put(id)
      pile.dispose()
      loose.dispose()
      sprites.dispose()
      basket.removeFromParent()
      extras.removeFromParent()
    },
  }
}

/** How full the cart is for the gauge: 0..1, with where the rim lies. */
export const fillOf = spree => ({at: Math.min(1, spree.pile.liters / SPREE.cart.max), rim: SPREE.cart.rim / SPREE.cart.max})
