// One run as it is seen: the gate and crew, the packs in the cart, and the screen over it all.
import {Vector3} from 'three'
import shelves from '../../../data/shelf-fill.json'
import {itemsFromShelves, price} from './catalog.mjs'
import {createArena} from './view/arena.mjs'
import {createHaulView} from './view/haul.mjs'
import {createSpreeHud} from './view/hud.mjs'
import {createReach} from './view/reach.mjs'
import {SPREE} from './plan.mjs'
import {openSave} from '../day/save.mjs'
import {drawnRide} from '../drive/view/pose.mjs'
import {wrapAngle} from '../../core/math.mjs'

const CROWDS = /^(people|walkers|friends)/

/** kit: what the parts of a day may use. spree: the rules of this run, not yet stocked. */
export function createRunView(kit, spree) {
  const {ctx, world, scene, cam, canvas, still} = kit,
    shelf = ctx.stock
  spree.save ??= openSave()
  const week = spree.save.week
  spree.earn(week.saved || 0) // what the week put by for this
  spree.fill(price(itemsFromShelves(shelf, shelves.products), shelves.products, world.levels))

  const arena = createArena({scene, world, gate: spree.gate, still}),
    haul = createHaulView({scene, shelf, still})
  const reach = on => spree.act('reach', on),
    hands = createReach(canvas, reach),
    hud = createSpreeHud({touch: kit.touch, reach: on => hands.button(on)})
  if (spree.bonus.golden) haul.prize(spree.bonus.golden)
  if (spree.bonus.giant) haul.prize(spree.bonus.giant)
  const at = new Vector3()
  let t = 0

  function screen(x, y, z) {
    at.set(x, y, -z).project(cam)
    return at.z < 1 ? {x: ((at.x + 1) / 2) * innerWidth, y: ((1 - at.y) / 2) * innerHeight} : null
  }
  /** The cart drive draws. The shift's stage places it in a day; a spree runs without the stage, so it is placed here. */
  function cart(eye) {
    const q = kit.stage?.player?.cart
    if (!q) return null
    const p = spree.me.ride?.on ? drawnRide(spree.me, eye) : eye,
      yaw = spree.me.ride?.on ? p.heading : eye.yaw + (spree.me.swing || 0)
    q.position.set(p.x + Math.sin(yaw) * 0.82, p.y, -(p.z + Math.cos(yaw) * 0.82))
    q.rotation.y = -yaw
    q.visible = true
    kit.stage.player.showTotes?.(false)
    q.updateMatrixWorld(true)
    return q
  }

  const view = {
    arena,
    haul,
    hud,
    frame(eye, dt) {
      t += dt
      // after closing there is nobody about
      for (const [name, group] of Object.entries(ctx.groups)) if (CROWDS.test(name)) group.visible = false
      if (kit.stage?.player?.hold) kit.stage.player.hold.visible = false
      const urgent = spree.state === 'go' && spree.left <= 10 ? 1 : 0
      arena.frame(t, dt, spree.me, urgent)
      haul.frame(cart(eye), spree, t, dt)
      let aimed = null
      if (spree.state === 'go') {
        const it = spree.store.aim(spree.me, SPREE.arm.tap, null, q => spree.pile.fits(q)),
          p = it && screen(it.x, it.y + it.h / 2, it.z)
        if (p) aimed = {...p, name: it.name, value: it.value}
      }
      const g = spree.gate,
        away = Math.hypot(g.x - spree.me.x, g.z - spree.me.z),
        turn = Math.atan2(g.x - spree.me.x, g.z - spree.me.z) - eye.yaw
      hud.frame(spree, t, dt, {
        aimed,
        bearing: wrapAngle(turn),
        distance: away,
        showHome: spree.state === 'go' && !spree.inGate(spree.me) && (spree.left <= 30 || spree.pile.wobble > 0.3),
      })
    },
    event(e) {
      if (e.kind === 'grab') {
        if (e.full) return hud.say('The cart is full. Bank it at the gate.', t)
        haul.gone(e.item.id)
        haul.take(e.item)
        const p = screen(e.item.x, e.item.y + e.item.h, e.item.z)
        if (p) hud.plus('+' + e.value, p.x, p.y, !!e.item.special || e.value >= 40)
        hud.combo(e.combo, t)
        if (e.item.special) {
          hud.shout(e.item.special === 'golden' ? 'GOLDEN PACK!' : 'THE BIG ONE!', {small: e.item.name})
          arena.burst(0.4)
        }
      } else if (e.kind === 'dropped') {
        haul.spill(e.items)
        hud.hurt()
        hud.say(e.why === 'turn' ? 'Too fast round the corner!' : 'Bump! Some fell off.', t)
      } else if (e.kind === 'spree') {
        if (e.state === 'ready') hud.shout(String(e.left))
        else if (e.state === 'go') {
          if (e.left === spree.options.length) {
            // the week's seconds are spent once the run is under way
            if (spree.earned) spree.save.week = {...spree.save.week, saved: 0}
            hud.shout('GO!')
            arena.cheer(1)
            arena.burst(0.6)
          } else if (e.left === 30) hud.shout('30', {small: 'seconds'})
          else if (e.left <= 10) {
            hud.beat()
            hud.shout(String(e.left), {red: true})
          }
        } else if (e.state === 'bank') {
          haul.unload(arena.heap(new Vector3()))
          arena.burst(Math.min(1, e.value / 300))
          arena.cheer(1)
          if (spree.state === 'go') hud.shout('+' + e.value, {small: 'banked'})
        } else if (e.state === 'horn') {
          hud.shout(e.home ? 'TIME!' : 'TOO LATE!', {
            red: !e.home,
            hold: true,
            small: e.home ? 'all home' : e.lost.length ? `${e.lost.length} things left on the cart` : 'but nothing to lose',
          })
          if (e.home) arena.burst(1)
          else haul.spill(spree.lost.map(q => ({...q, loose: true})))
        }
      }
    },
    dispose() {
      hands.dispose()
      hud.dispose()
      haul.dispose()
      arena.dispose()
    },
  }
  return view
}
