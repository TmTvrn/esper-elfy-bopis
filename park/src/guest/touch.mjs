// The little things answer. While you walk, the nearest touchable thing ahead offers one action: E, or a tap.
// What is touchable is read from what the plan built: every prop batch whose name belongs to a family in touch/touch-kinds.mjs,
// and whatever says so itself with addTouchable().
//
// touch({ctx,cam,world,work,ready,walking,moving,look,aim,dirty})   call once; does nothing under ?still
//
// With a walk or a shift running, the walker owns the E key:
//   park.work.player?.()  {l,x,y,z,yaw} of the visitor, y the floor under them (null: use the camera)
//   park.touch.act()      do what the prompt offers; true if something answered
//   park.touch.seated     the seat, {x,y,z,turn} in scene coordinates and radians, or null
// On a plain walk the shift reads it: the camera stays at x,y,z and the walker's mouse still turns the head.
import {sing} from '../outdoors/geode-gate.mjs'
import {createTouchPrompt} from './touch/touch-prompt.mjs'
import {createTouchFinder} from './touch/touch-finder.mjs'
import {createMover} from './touch/borrow-and-move.mjs'
import {createSeatCamera} from './touch/seat-camera.mjs'
import {createActions} from './touch/touch-actions.mjs'

const WALK = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])

/** park(): the running park, once there is one. Its passport and map are used, and `touch` is added to it. */
export function touch({ctx, cam, world, work, ready, walking, moving, look, aim, dirty, park = () => window.study}) {
  if (/[?&]still\b/.test(location.search)) return
  const {button: btn, prompt, card, hideCard, tidy} = createTouchPrompt()
  const player = () => work?.player?.() || null
  const mover = createMover({world, moving, dirty})
  const camera = createSeatCamera({cam, look, aim, dirty, player, prompt, card, hideCard, afterwards: () => check()})
  const actions = createActions({run: mover.run, card, sit: camera.sit, zoomIn: camera.zoomIn, sing, work, park})
  let finder = null,
    near = null

  const walked = () => !!player() || document.body.classList.contains('working') // then E belongs to the walker
  // A running shift comes first: stay quiet whenever its own E would do something.
  function gameWants() {
    if (!document.body.classList.contains('working')) return false
    if (document.body.classList.contains('paused') || document.querySelector('#shift .act')?.textContent) return true // its own prompt is up
    const s = work?.shift
    if (!s || s.done) return false
    if (s.choice || s.busy || s.ride || s.hand) return true
    const me = s.me,
      g = s.guide(),
      by = (l, p, r = 1.4) => p && l === me.l && Math.hypot(me.x - p[0], me.z - p[1]) < r
    return (
      !!(g.at && by(g.at.l, g.at.stand)) ||
      !!(g.link && by(me.l, g.link.stops[me.l])) ||
      s.world.links.some(k => by(me.l, k.stops[me.l])) ||
      (!s.cart.held && !s.hand && by(s.cart.l, [s.cart.x, s.cart.z], 1.6))
    )
  }
  const dialog = () => document.querySelector('dialog[open]') // the opening card, the map, the places list
  const usable = () => !dialog() && (!!player() || !!work?.on || walking())
  function check() {
    tidy(performance.now())
    if (camera.check()) return
    near = usable() && !gameWants() ? finder.find() : null
    prompt(near ? `${near.name} · ${near.verb}` : '')
  }
  function act() {
    if (camera.sitting) {
      camera.stand()
      return true
    }
    if (camera.zoomed) return true
    near = finder.find()
    if (!near) return false
    actions[near.kind](near)
    dirty()
    return true
  }
  // the button and the plain viewer only answer what the prompt shows
  const press = () => {
    if (camera.sitting || (check(), near)) act()
  }

  // In the plain viewer E is claimed only while a prompt is up. With a walk or a shift running, E is the walker's.
  addEventListener(
    'keydown',
    e => {
      if (e.ctrlKey || e.metaKey || e.altKey || dialog() || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return
      if (e.code === 'KeyE') camera.hold()
      if (e.target === btn && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault()
        e.stopImmediatePropagation()
        camera.hold()
        if (!e.repeat) press()
        return
      }
      if (camera.sitting && WALK.has(e.code)) return camera.stand() // and the key walks on
      if (e.code !== 'KeyE' || btn.hidden || walked()) return
      e.preventDefault()
      e.stopImmediatePropagation()
      if (!e.repeat) press()
    },
    true,
  )
  addEventListener(
    'keyup',
    e => {
      if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') camera.letGo()
    },
    true,
  )
  btn.addEventListener('pointerdown', e => {
    if (near?.kind === 'scope' && !camera.sitting) {
      btn.setPointerCapture(e.pointerId)
      camera.hold()
      press()
    }
  })
  btn.addEventListener('pointerup', () => {
    if (camera.zoomed) camera.letGo()
    btn.blur()
  })
  btn.addEventListener('pointercancel', () => camera.letGo())
  btn.addEventListener('click', e => {
    if (near?.kind === 'scope' && !camera.sitting) return
    press()
    if (e.detail) btn.blur()
  })
  addEventListener('blur', () => camera.letGo())

  ready.then(() => {
    finder = createTouchFinder({ctx, cam, world, work, player})
    setInterval(check, 200)
    if (park())
      park().touch = {
        act,
        check,
        things: finder.things,
        running: mover.running,
        gone: mover.gone,
        get near() {
          return near
        },
        get seated() {
          return camera.seated
        },
      }
  })
}
