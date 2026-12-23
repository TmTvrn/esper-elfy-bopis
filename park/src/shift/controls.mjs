// The keys, mouse and touch of a shift or a walk, taken from the store game's own input. A day at work has its own
// reading of them, with a gamepad besides: training/input.mjs.
import {EventBus} from '../../../game/src/core/events.js'
import {Keyboard} from '../../../game/src/input/keyboard.js'
import {Controls} from '../../../game/src/input/controls.js'
import {PointerLook} from '../../../game/src/input/pointer-look.js'
import {BINDINGS} from '../../../game/src/input/bindings.js'
import {PLAYER} from '../../../game/src/game/player-state.js'
import {createDayInput} from './training/input.mjs'
import {topFocus} from './wrist/focus.mjs'

const KEYS = {
  hold: BINDINGS.hold,
  press: {
    scan: ['KeyE', 'Space'],
    level: ['KeyR'],
    captureMouse: ['KeyP'],
    slowerLook: ['Minus'],
    fasterLook: ['Equal'],
    mute: ['KeyM'],
    toggleView: ['Tab'],
    releaseMouse: ['Escape'],
    cart: ['KeyC'],
    next: ['KeyQ'],
    ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(n => ['n' + n, ['Digit' + n, 'Numpad' + n]])),
  },
}
const MAX_PITCH = 1.35
const clampPitch = v => Math.max(-MAX_PITCH, Math.min(MAX_PITCH, v))

/** head: {yaw,pitch}, turned by the mouse. dragging(): whether a finger on the picture turns the head now. */
export function createControls({canvas, head, touch, dragging}) {
  const bus = new EventBus(),
    look = new PointerLook(canvas, bus)
  look.preferTouch = touch
  look.enabled = false
  // The shift's and the walk's keys speak through a board of their own, so that a day at work can silence them:
  // there Space drifts and Tab is the cuff.
  const old = new EventBus(),
    controls = new Controls(new Keyboard(window, KEYS, old), look),
    day = createDayInput({bus, look, head, stick: controls.stick, canvas, touch, screen: topFocus})
  controls.input = day
  bus.on('control:active', on => old.emit('control:active', on))
  old.on('action', a => !day.active && bus.emit('action', a))
  bus.on('look', ({dx, dy}) => {
    const {look: speed = 1, invertY} = day.active ? day.settings : {},
      turn = PLAYER.lookSensitivity * speed
    head.yaw += dx * turn
    head.pitch = clampPitch(head.pitch - dy * turn * (invertY ? -1 : 1))
  })
  /** The keys that turn the head, for one step; returns what the feet should do. */
  function steer(dt) {
    if (day.active) return day.steer(dt)
    const i = controls.intent()
    head.yaw -= i.turn * 1.9 * dt
    head.pitch = clampPitch(head.pitch + i.tilt * 1.4 * dt)
    return {
      x: i.x,
      z: -i.z,
      run: i.run || Math.hypot(controls.stick.x, controls.stick.z) > 0.97,
      slow: i.precise,
      yaw: head.yaw,
      pitch: head.pitch,
    }
  }
  function dragToLook() {
    let id = null,
      x = 0,
      y = 0
    canvas.addEventListener('pointerdown', e => {
      if (dragging()) {
        id = e.pointerId
        x = e.clientX
        y = e.clientY
      }
    })
    canvas.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return
      bus.emit('look', {dx: (e.clientX - x) * 2, dy: (e.clientY - y) * 2})
      x = e.clientX
      y = e.clientY
    })
    for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => (id = null))
  }
  return {bus, look, controls, steer, dragToLook}
}
