// Keys, mouse, touch and gamepad become the same actions in a day at work. The game never asks which one it was.
import {ACTIONS, canBind, keysFor, labelFor} from './bindings.mjs'
import {PAD, readPad} from './gamepad.mjs'
import {readSettings} from './settings.mjs'
import {steerFocus} from './focus.mjs'

const NAV = {ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'ok', Escape: 'back', Backspace: 'back'}
const PAD_NAV = {0: 'ok', 1: 'back', 12: 'up', 13: 'down', 14: 'left', 15: 'right'}
// What the shift's own handler already answers to; the others are passed on by the training part.
const OLD = {
  use: 'scan',
  cart: 'cart',
  choice1: 'n1',
  choice2: 'n2',
  choice3: 'n3',
  choice4: 'n4',
  cuff: 'cuff',
  level: 'level',
  mute: 'mute',
  pause: 'releaseMouse',
}
const STICK_REPEAT = [0.38, 0.14]
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const actionOfButton = (kind, button) => Object.keys(ACTIONS).find(id => ACTIONS[id][kind]?.includes(button))

// screen(): the focus of whatever screen is up (the wrist's), which the pad must be able to work.
export function createDayInput({bus, look, head, stick, canvas, touch, screen = () => null}) {
  const down = new Set(),
    held = new Set(), // held by a thumb on a touch button
    listeners = [],
    watchers = new Set(), // told when the device or the pad changes
    menus = new Map() // owner -> {root, back}
  let on = false,
    device = touch ? 'touch' : 'keys',
    pad = null, // the last reading
    padId = null,
    raf = 0,
    capture = null,
    settings = readSettings(),
    runOn = false,
    driftOn = false,
    wasRun = false,
    rung = false,
    rim = 0,
    still = 0,
    repeat = {way: null, at: 0},
    openedAt = 0,
    keys = keysFor()

  const tell = what => {
    for (const fn of [...watchers]) fn(what)
  }
  const use = name => {
    if (device === name) return
    device = name
    tell('device')
  }
  const actionOf = code => Object.keys(ACTIONS).find(id => keys[id].includes(code))
  const top = () => [...menus.values()].at(-1)
  /** The stick and A and B work a screen, not the feet. */
  const inMenu = () => menus.size > 0 || (!look.active && !!screen())

  function release() {
    down.clear()
    held.clear()
    runOn = driftOn = wasRun = rung = false
  }
  /** Offers an action to whoever listens, the newest first; true if somebody took it. */
  const offer = action => [...listeners].reverse().some(fn => fn(action) === true)
  function fire(action) {
    if (!on) return
    if (action === 'run' && settings.toggleRun) runOn = !runOn
    if (action === 'drift' && settings.toggleDrift) driftOn = !driftOn
    if (ACTIONS[action]?.held) return
    if (offer(action)) return
    if (action === 'bell') rung = true
    if (OLD[action]) bus.emit('action', OLD[action])
  }
  function navigate(way) {
    if (offer(way)) return
    const m = top()
    if (!m) return void screen()?.act(way)
    if (way !== 'back') return steerFocus(way, m.root || document.body)
    // The press that opened a screen must not shut it again.
    if (performance.now() - openedAt > 300) m.back?.()
  }

  function keydown(e) {
    if (!on) return
    if (capture) {
      e.preventDefault()
      e.stopImmediatePropagation()
      const done = capture
      capture = null
      return done.fn(e.code !== 'Escape' && canBind(done.action, e.code) ? e.code : null)
    }
    if (e.metaKey || e.altKey || e.ctrlKey) return
    use('keys')
    const action = actionOf(e.code)
    if (menus.size) {
      // Enter, Space and Tab already work a focused button; only the rest is ours.
      const way = NAV[e.code]
      if (way && way !== 'ok') {
        e.preventDefault()
        navigate(way)
      } else if (action && !e.repeat && offer(action)) e.preventDefault()
      return
    }
    if (!action || !look.active) return
    e.preventDefault()
    down.add(e.code)
    if (!e.repeat) fire(action)
  }
  const keyup = e => down.delete(e.code)
  const mousedown = e => {
    use('keys')
    // The first button is already the pointer's own 'use'.
    const action = e.button && actionOfButton('mouse', e.button)
    if (!action || !look.active || menus.size) return
    e.preventDefault()
    fire(action)
  }
  const pointerdown = e => e.pointerType === 'touch' && use('touch')
  const contextmenu = e => look.active && e.preventDefault()

  function padButtons(now) {
    for (let i = 0; i < now.down.length; i++) {
      if (!now.down[i]) continue
      const action = actionOfButton('pad', i)
      if (inMenu()) {
        if (PAD_NAV[i]) navigate(PAD_NAV[i])
        else if (action) offer(action)
      } else if (action && look.active) fire(action)
    }
    if (!inMenu()) return
    const {x, y} = now.move,
      way = Math.hypot(x, y) < 0.5 ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up',
      t = performance.now() / 1000
    if (way && (way !== repeat.way || t > repeat.at)) {
      repeat.at = t + STICK_REPEAT[way !== repeat.way ? 0 : 1]
      navigate(way)
    }
    repeat.way = way
  }
  // Before and after a day the pad still works the cards of the shift, so a day can be started from the sofa.
  function panel() {
    const card = document.querySelector('#shift:not([hidden]) .panel:not([hidden])')
    if (card) menus.set('card', {root: card})
    else menus.delete('card')
  }
  function poll() {
    raf = requestAnimationFrame(poll)
    if (!on) panel()
    const found = [...(navigator.getGamepads?.() || [])].filter(p => p?.connected),
      // The one in use, or else whichever is being touched.
      p = found.find(p => p.id === padId) || found.find(p => readPad(p).used) || found[0]
    if (!p) {
      if (padId == null) return
      padId = null
      pad = null
      release()
      return tell('unplugged')
    }
    padId = p.id
    const now = readPad(p, pad)
    // A trigger counts as pressed for the toggle, like its key.
    if (settings.toggleRun && now.gas > 0.5 && !(pad?.gas > 0.5) && !inMenu()) runOn = !runOn
    pad = now
    if (now.used) use('pad')
    padButtons(now)
  }

  /** The feet and hands for one step of the game. */
  function steer(dt) {
    const any = id => keys[id].some(c => down.has(c)) || held.has(id),
      padHeld = id => !!ACTIONS[id].pad?.some(i => pad?.buttons[i])
    let x = Number(any('right')) - Number(any('left')),
      z = Number(any('forward')) - Number(any('back')),
      gas = 0,
      brake = 0
    head.yaw -= (Number(any('turnLeft')) - Number(any('turnRight'))) * 1.9 * dt
    head.pitch += (Number(any('lookUp')) - Number(any('lookDown'))) * 1.4 * dt
    if (pad) {
      if (pad.move.r) [x, z] = [pad.move.x, -pad.move.y]
      gas = pad.gas
      brake = pad.brake
      if (gas) z = Math.max(z, gas)
      if (brake) z = Math.min(z, 1 - 2 * brake)
      rim = pad.look.r > 0.98 ? rim + dt : 0
      const speed = settings.stickLook * (1 + PAD.boost * clamp((rim - PAD.boostAfter) * 4, 0, 1))
      head.yaw += pad.look.x * PAD.yaw * speed * dt
      head.pitch -= pad.look.y * PAD.pitch * speed * (settings.invertY ? -1 : 1) * dt
    }
    head.pitch = clamp(head.pitch, -1.35, 1.35)
    const thumb = device === 'touch' ? Math.hypot(stick.x, stick.z) : 0
    if (thumb && !x && !z) [x, z] = [stick.x, -stick.z]
    still = x || z ? 0 : still + dt
    if (still > 0.35) runOn = driftOn = false // a toggle lets go when you stop
    const rimmed = thumb > 0.97,
      run = rimmed || (settings.toggleRun ? runOn : any('run') || padHeld('run') || gas > 0.3),
      drift = settings.toggleDrift ? driftOn : any('drift') || padHeld('drift'),
      input = {
        x,
        z,
        run,
        kick: run && !wasRun,
        gas,
        brake,
        drift,
        bell: rung,
        slow: any('slow'),
        assist: settings.assist,
        yaw: head.yaw,
        pitch: head.pitch,
      }
    wasRun = run
    rung = false
    return input
  }

  window.addEventListener('gamepadconnected', () => {
    cancelAnimationFrame(raf)
    poll()
  })

  const LISTEN = [['keydown', keydown, true], ['keyup', keyup], ['blur', release], ['pointerdown', pointerdown, true]]
  return {
    steer,
    /** Start and stop listening, at the start and end of a day. */
    day(yes) {
      if (yes === on) return
      on = yes
      const way = yes ? 'addEventListener' : 'removeEventListener'
      for (const args of LISTEN) window[way](...args)
      canvas[way]('mousedown', mousedown)
      canvas[way]('contextmenu', contextmenu)
      release()
      menus.clear()
      cancelAnimationFrame(raf)
      if (yes) return poll()
      if (padId != null) raf = requestAnimationFrame(poll)
      listeners.length = 0
      watchers.clear()
      pad = capture = null
    },
    get active() {
      return on
    },
    /** The settings the input obeys: the live object, so a change counts at once. */
    use(live) {
      settings = live
      keys = keysFor(live.keys)
    },
    get settings() {
      return settings
    },
    rekey: () => void (keys = keysFor(settings.keys)),
    on(fn) {
      listeners.push(fn)
      return () => {
        const i = listeners.indexOf(fn)
        if (i >= 0) listeners.splice(i, 1)
      }
    },
    watch(fn) {
      watchers.add(fn)
      return () => watchers.delete(fn)
    },
    /** A screen that takes the stick is open or shut. back(): what 'back' does. root: where the focus moves. */
    menu(yes, {owner = 'menu', root, back} = {}) {
      if (!yes) return void menus.delete(owner)
      menus.set(owner, {root, back})
      openedAt = performance.now()
      release()
    },
    fire,
    /** A touch button is down or up. */
    thumb(action, yes) {
      use('touch')
      if (!yes) return void held.delete(action)
      held.add(action)
      fire(action)
    },
    /** The next key pressed goes to fn(code), or null if it may not be used. */
    capture(action, fn) {
      capture = {action, fn}
    },
    get device() {
      return device
    },
    get pad() {
      return pad
    },
    label: (action, which = device) => labelFor(action, which, settings.keys),
    rumble(strength = 0.5, ms = 120) {
      if (!settings.vibration || padId == null || device !== 'pad') return
      const p = [...navigator.getGamepads()].find(p => p?.id === padId)
      p?.vibrationActuator ?.playEffect('dual-rumble', {duration: ms, strongMagnitude: strength, weakMagnitude: strength * 0.7})
        .catch(() => {})
    },
  }
}
