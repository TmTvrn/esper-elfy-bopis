// Work a shift in the park, or just walk about in it. main.mjs calls workShift(view) once and knows nothing else about the game.
// view: {canvas,renderer,world,cam,ctx,draw,back}. Nothing here runs or is built until someone presses the button.
// This file starts, steps and ends the two. What each needs has a file of its own beside it, and the rules are in sim/.
import {Vector3} from 'three'
import layout from '../../data/layout.json'
import stock from '../../data/stock.json'
import products from '../../data/shift-products.json'
import spots from '../../data/fallback-job-spots.json'
import {FixedLoop} from '../../../game/src/core/loop.js'
import {createScanAudio} from '../../../game/src/ui/scan-audio.js'
import {hold} from '../people/walking-crowds.mjs'
import {LEVELS} from '../style/signage.mjs'
import {lawn, WALK, LAKE} from '../outdoors/shore.mjs'
import {PIER, LOOKOUT} from '../outdoors/lake.mjs'
import {buildWorld, shelfWork, shelfPlaces, audit} from './sim/work-floor.mjs'
import {Shift} from './sim/shift.mjs'
import {ARM} from './sim/work-terms.mjs'
import {Race} from './sim/flashfold-race.mjs'
import {Day} from './day/day.mjs'
import {createParts} from './day/parts.mjs'
import {createHome} from './wrist/home.mjs'
import {loadSettings} from './training/settings.mjs'
import {Spree} from './spree/spree-rules.mjs'
import {openRoom} from './spree/index.mjs'
import {Bot} from './sim/bot.mjs'
import {Stroll, grounds} from './sim/stroll.mjs'
import {burnScene} from './scene-solids.mjs'
import {Stage} from './stage.mjs'
import {Goods} from './order-packs.mjs'
import {fleet} from './guest-cars.mjs'
import {Hud} from './hud.mjs'
import {Feel} from './work-sounds.mjs'
import {createShiftSounds} from './shift-sounds.mjs'
import {createControls} from './controls.mjs'
import {createCameraTakeover} from './camera-takeover.mjs'
import {createParkLights} from './park-lights.mjs'
import {createCoaches} from './coaches.mjs'
import {createLevelCulling} from './level-culling.mjs'
import {createViewEasing} from './view-easing.mjs'
import {shiftMap} from './shift-map.mjs'
import {showway} from './show-the-way.mjs'
import {best, keep} from './personal-bests.mjs'
import {wrapAngle} from '../core/math.mjs'

// ?eye=1.05 walks and works at the height of somebody in a wheelchair or a cart seat.
const EYE = Math.min(1.9, Math.max(0.9, +new URLSearchParams(location.search).get('eye') || 1.62))
// The crowds step round whoever walks: hold() tells each floor's crowd where that is, and this that nobody does.
const alone = () => {
  for (const level of '012BG') hold(null, null, level)
}
const openDialog = () => document.querySelector('dialog[open]')
// The kinds of shift that are played with a day's parts.
const worksWithParts = mode => mode === 'day' || mode === 'spree'

/** view.park(): the running park (its hour, power, map, passport and touch); by default window.study. */
export function workShift(view) {
  const {canvas, renderer, world: scene, cam, ctx, park = () => window.study} = view,
    query = new URLSearchParams(location.search)
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches,
    touch = matchMedia('(pointer:coarse)').matches
  const head = {yaw: 0, pitch: 0},
    feel = new Feel() // head: which way the visitor looks
  const camera = createCameraTakeover({canvas, renderer, cam, ctx}),
    easing = createViewEasing({head, still, eyeHeight: EYE}),
    parkLights = createParkLights({park, feel, still})
  let hud, look, controls, steer, audio, sounds, loop // made at the first start
  let world,
    coaches,
    cull,
    goods = null,
    lot = null,
    out = null // read from the park once
  let shift = null,
    stage = null,
    bot = null,
    parts = null, // what draws, sounds and shows a day at work
    home = null, // the cuff outside a day: its menu, pause and result, where it has them
    mode = 'shift' // a shift
  let roam = null,
    resting = false,
    guide = null // a walk
  let raf = 0,
    running = false,
    from = null
  const button = document.createElement('button')
  button.id = 'work-start'
  button.textContent = 'Work a shift'
  button.onclick = () => open()
  document.querySelector('header>div').append(button)

  // ---- taking over ----
  function setup() {
    // once
    let bus, dragToLook
    ;({bus, look, controls, steer, dragToLook} = createControls({canvas, head, touch, dragging: () => camera.taken && running}))
    audio = createScanAudio()
    sounds = createShiftSounds({audio, feel})
    hud = new Hud(
      {
        action,
        choose: i => (roam ? roam.choose(i) : shift?.act('choose', i)),
        pin: id => {
          if (!shift) return
          shift.pin(id)
        },
        stick: (x, z) => {
          controls.stick.x = x
          controls.stick.z = z
        },
      },
      touch,
    )
    home = createHome(kit())
    bus.on('action', action)
    bus.on('control:active', on => {
      if (!on && running && !bot && !roam) {
        running = false
        pause()
      }
    })
    loop = new FixedLoop().add({fixedUpdate, frame})
    // The mouse was let go: a click or a step takes it again. A second Esc ends the walk, unless the map had the first.
    const again = () => {
      if (roam && !touch && !look.active) {
        resting = false
        look.capture()
      }
    }
    canvas.addEventListener('pointerdown', again)
    window.addEventListener('keydown', e => {
      if (!roam || look.active || e.defaultPrevented) return
      if (e.code === 'Escape') {
        if (!(resting && openDialog())) stroll(false)
      } else if (/^(Key[WASDE]|Arrow)/.test(e.code)) {
        again()
        if (e.code !== 'KeyE') controls.keyboard.down.add(e.code)
      }
    }) // the key that wakes the walk is already held, so it must count
    if (touch) dragToLook()
  }
  function enter() {
    // take the camera and the keys from the viewer
    if (!hud) setup()
    view.whole?.()
    camera.take()
  }
  function plan() {
    if (world) return world
    world = buildWorld({layout, stock, products, spots, burn: burnScene(scene, ctx, stage ? [stage.root] : [])})
    // The shelves themselves say what needs filling or turning.
    // What no shelf holds cannot be ordered.
    if (ctx.stock?.where) {
      world.astray = shelfPlaces(world, products, ctx.stock.where)
      world.addresses = world.addresses.filter(a => a.packs?.length)
    }
    const S = ctx.stock,
      name = p => world.addresses.find(a => a.key === 'stock/' + p)?.name,
      at = (q, word, note, open, fix) => ({l: String(q.level), x: q.x, y: q.y, z: q.z, ang: q.ang, word, note, open, fix})
    if (S)
      world.shelf = [
        S.gaps.length,
        S.untidy.length,
        shelfWork(world, [
          ...S.gaps.map(g =>
            at(
              g,
              'fill',
              `Fill the gap${name(g.product) ? ': ' + name(g.product) : ' on the shelf'}`,
              () => g.need > 0,
              () => S.restock(g),
            ),
          ),
          ...S.untidy.map(q =>
            at(
              q,
              'face',
              `Straighten ${name(q.product) || 'the shelf'}`,
              () => S.untidy.includes(q),
              () => S.faceUp(q),
            ),
          ),
        ]),
      ]
    coaches = createCoaches({scene, levels: world.levels, stops: layout.stops, eyeHeight: EYE})
    cull = createLevelCulling({ctx, world})
    return world
  }

  // ---- a shift ----
  function open() {
    if (roam) stroll(false)
    if (camera.taken) return
    enter()
    hud.show(true)
    menu(!!world)
    setTimeout(
      () => {
        if (!camera.taken || shift) return
        // The menu stands before the old shift, as on the first visit: a spree or a day behind it would show its own glass.
        prepare({mode: 'shift'})
        if (running) return
        menu(true)
      },
      world ? 0 : 60,
    )
  }
  function prepare(options = {}) {
    plan()
    goods ??= new Goods(scene, ctx, world)
    lot ??= fleet(scene, layout)
    const o = {seed: +query.get('seed') || 1 + Math.floor(Math.random() * 9999), mode, ...options}
    mode = o.mode
    parts?.end(shift)
    parts = null
    stage?.dispose()
    const Kind = {4471: Race, day: Day, spree: Spree}[mode] || Shift
    shift = new Kind(world, {...o, eye: EYE})
    stage = new Stage(scene, cam, world, still, goods, lot)
    stage.machine((ctx.P?.props || []).find(p => p[0] === 'timeclock'))
    parkLights.lights(shift, true)
    head.yaw = shift.me.yaw
    head.pitch = 0
    from = null
    // Start facing the way the line goes.
    easing.stop()
    const line = shift.clocked && shift.guide()?.path,
      ahead = line && line.find(p => Math.hypot(p[0] - shift.me.x, p[1] - shift.me.z) > 2.2)
    if (ahead) head.yaw = shift.me.yaw = Math.atan2(ahead[0] - shift.me.x, ahead[1] - shift.me.z)
    ctx.parked?.(false)
    shift.elsewhere = touching
    camera.lens()
    hud.day(worksWithParts(mode))
    if (worksWithParts(mode)) {
      parts = createParts(kit())
      parts.begin(shift)
    }
    loop.reset()
    place(1)
    frame(1, 0, performance.now())
  }
  // The cuff shows these when it can; the cards of the old shift stand in for what it lacks.
  function menu(ready) {
    if (!home?.menu) return hud.intro(ready, best())
    hud.screen('')
    home.menu(ready, best())
  }
  const pause = () => (parts && home?.pause ? home.pause(shift) : hud.pause())
  const result = r => (parts && home?.result ? home.result(r, shift) : hud.summary(r, keep(r)))
  function clear() {
    hud.screen('')
    home?.clear?.()
  }
  const settings = loadSettings() // one object for the whole visit; what changes in it counts at once
  /** What the parts of a day may use. docs/game-day.md says how they meet. */
  const kit = () => ({
    scene,
    cam,
    renderer,
    canvas,
    ctx,
    get world() {
      return world
    },
    get goods() {
      return goods
    },
    get stage() {
      return stage
    },
    get lot() {
      return lot
    },
    hud,
    head,
    park,
    layout,
    still,
    touch,
    feel,
    audio,
    controls,
    eyeHeight: EYE,
    settings,
    draw: view.draw,
    action,
    /** Holds the clock, for a screen that needs the mouse; the returned function lets it go on. */
    rest() {
      const s = shift
      running = false
      look.release()
      return () => {
        if (shift !== s || s.done) return
        running = true
        loop.reset()
        if (!bot) look.capture()
      }
    },
  })
  function begin() {
    if (!shift) return
    if (shift.done) prepare()
    look.enabled = true
    feel.unlock()
    clear()
    running = true
    audio.unlock()
    loop.reset()
    if (!bot) look.capture()
    if (!raf) raf = requestAnimationFrame(tick)
  }
  function close() {
    if (!camera.taken) return
    alone()
    running = false
    bot = null
    look.enabled = false
    look.release()
    cancelAnimationFrame(raf)
    raf = 0
    parkLights.daylight()
    ctx.parked?.(true)
    parts?.end(shift)
    parts = null
    stage?.dispose()
    stage = null
    shift = null
    clear()
    hud.show(false)
    camera.release()
    view.back()
    button.focus()
  }
  // The park's own map, with the jobs and the cart on it. The clock waits while it is open.
  function chart() {
    if (!park()?.map || shift.ride) return
    running = false
    look.release()
    const s = shift
    park().map(
      shiftMap(s, () => {
        if (shift !== s || s.done) return
        running = true
        loop.reset()
        if (!bot) look.capture()
      }),
    )
  }

  // ---- a walk without a shift ----
  const touching = () => {
    const t = park()?.touch
    return typeof t?.act === 'function' && t.act() !== false
  }
  // M opens the map over the walk. Its own Esc closes it, and the walk goes on where it stood.
  function openMap() {
    resting = !!park()?.map
    if (!resting) return
    look.release()
    park().map()
    openDialog()?.addEventListener(
      'close',
      () =>
        setTimeout(() => {
          if (!roam || openDialog()) return
          resting = false
          if (!touch) look.capture()
        }, 0),
      {once: true},
    )
  }
  function stroll(on = true) {
    if (!on) {
      if (!roam) return api
      guide?.clear()
      const l = roam.me.l,
        {yaw, pitch} = head
      alone()
      const at = cam.position.clone()
      roam = null
      running = false
      look.enabled = false
      look.release()
      cancelAnimationFrame(raf)
      raf = 0
      hud.stroll(false)
      hud.show(false)
      camera.release()
      view.stay?.(l, at, yaw, pitch)
      return api
    }
    if (shift) close()
    if (roam) return api
    const c = cam.position.clone(),
      d = cam.getWorldDirection(new Vector3())
    enter()
    plan()
    out ??= grounds(layout, world, burnScene(scene, ctx), {
      walk: WALK,
      lake: LAKE,
      beach: [48.8, -28.4, 13, 7],
      pier: PIER,
      lookout: LOOKOUT,
      height: lawn,
      way: [[37, -24.4], [40, -23.8], [44, -23.5], [48, -24.6], [51, -27.6], [53, -29.8], [54.6, -31.6]],
    })
    roam = new Stroll(world, out, layout)
    // Start where the camera is, if there is floor under it and room to stand.
    const l = Object.keys(world.levels)
      .sort((a, b) => Math.abs(c.y - EYE - world.levels[a]) - Math.abs(c.y - EYE - world.levels[b]))
      .find((l, i) => i < 2 && Math.abs(c.y - EYE - world.levels[l]) < 1.4 && roam.world.nav[l].stand(c.x, -c.z, 0.9))
    if (l != null) roam.go(l, c.x, -c.z, Math.atan2(d.x, -d.z), 0.9)
    head.yaw = roam.me.yaw
    head.pitch = 0
    from = null
    camera.lens()
    hud.show(true)
    hud.stroll(true)
    hud.screen('')
    look.enabled = true
    running = true
    audio.unlock()
    loop.reset()
    if (document.hasFocus() && !touch) look.capture()
    if (!raf) raf = requestAnimationFrame(tick)
    return api
  }
  function use() {
    // E on a walk
    let t = coaches.atPlatform(roam)
    if (t === 'wait' && !view.moving?.()) t = null // the park is held still: ride in the blink of an eye
    if (!roam.use(t)) touching()
  }

  // ---- keys and buttons ----
  function action(a) {
    if (a === 'begin') return begin()
    if (/^start:/.test(a)) {
      mode = a.slice(6)
      prepare({mode})
      return begin()
    }
    if (a === 'choose') {
      hud.root.hidden = false
      return menu(true)
    }
    if (a === 'room') {
      hud.screen('')
      hud.root.hidden = true // the backdrop shift's own glass would lie over the room
      home?.clear?.()
      return openRoom(kit())
    }
    if (a === 'leave') return close()
    if (a === 'show') {
      const h = parkLights.visitorHour
      close()
      park()?.choose?.('Ridge')
      park()?.hour?.('night')
      const m = document.querySelector('#motion'),
        off = m && !m.classList.contains('active')
      if (off) m.click()
      park()?.finale?.()
      setTimeout(
        () => {
          if (off && m.classList.contains('active')) m.click()
          if (!shift && !roam && h != null) park()?.hour?.(h)
        },
        off ? 80e3 : 47e3,
      )
      return
    }
    if (a === 'restart') {
      prepare({mode})
      return begin()
    }
    if (!running) return
    if (roam)
      return a === 'passport'
        ? park()?.passport?.open()
        : a === 'scan'
          ? use()
          : a === 'level'
            ? void (head.pitch = 0)
            : a === 'mute'
              ? openMap()
              : a === 'releaseMouse'
                ? stroll(false)
                : /^n\d$/.test(a)
                  ? roam.choose(+a[1] - 1)
                  : void 0
    if (parts?.action(a, shift)) return
    if (a === 'scan') shift.act('use')
    else if (a === 'cart') shift.act('cart')
    else if (a === 'level') head.pitch = 0
    else if (a === 'mute') hud.toast(sounds.toggleMute() ? 'Sound off' : 'Sound on')
    else if (a === 'toggleView') chart()
    else if (a === 'next') {
      const j = shift.jobs()
      if (j.length > 1) shift.pin(j[(j.findIndex(q => q.id === shift.job?.id) + 1) % j.length].id)
    } else if (a === 'releaseMouse' && bot) {
      running = false
      pause()
    } else if (/^n\d$/.test(a)) {
      const i = +a[1] - 1
      shift.act('choose', i)
    }
  }

  // ---- sixty steps a second ----
  function fixedUpdate(dt) {
    if (!running) return
    const m = (shift || roam).me,
      was = m.l
    from = {x: m.x, y: m.y, z: m.z, l: m.l}
    if (roam) {
      coaches.watch(dt)
      roam.step(dt, steer(dt))
      if (roam.aboard) from = null
      else if ((m.l !== was && !m.ramp) || Math.abs(m.yaw - head.yaw) > 1e-6) head.yaw = m.yaw
      return
    }
    if (bot) {
      shift.step(dt, bot.input(dt))
      head.yaw = m.yaw
      head.pitch = m.pitch
    } else {
      shift.step(dt, steer(dt))
      if (m.l !== was && !m.ramp) head.yaw = m.yaw
    }
    sounds.work(shift)
    if (!bot) easing.step(shift, dt)
    parts?.fixed(shift, dt)
    for (const e of shift.events.splice(0)) {
      if (parts) parts.event(e, shift)
      if (!e.kind) report(e)
    }
    parkLights.lights(shift)
    sounds.pack(shift, stage)
    if (shift.done) {
      running = false
      look.release()
      const r = shift.summary()
      parts?.event({kind: 'dayOver', t: shift.t, summary: r}, shift)
      if (!shift.ownsScreen) result(r)
    }
  }
  const UNSAID = new Set(['ride', 'arrive', 'end', 'beep', 'task'])
  function report(e) {
    if (e.tone === 'morning') easing.toTheLine()
    if (!UNSAID.has(e.tone) && !(e.tone === 'tap' && !e.text) && e.text !== 'Done') hud.toast(e.text, e.tone)
    sounds.event(e)
    if (e.tone === 'scan') stage.scanned()
    if (e.tone === 'ride') feel.lift(shift.ride ? shift.ride.until - shift.t : 2)
    if (e.tone === 'arrive') feel.arrive()
    if (/^.+ has the order/.test(e.text) || /^Order 4471 is/.test(e.text)) {
      hud.stamp(/late$/.test(e.text) ? 'Handed over' : 'Collected', still)
      feel.stamp()
      dispatchEvent(new CustomEvent('park:handed'))
    }
  }

  // ---- every picture ----
  const eye = {x: 0, y: 0, z: 0, yaw: 0}
  function place(a) {
    const m = (shift || roam).me
    if (roam?.aboard) {
      coaches.carry(roam, head)
      eye.x = m.x
      eye.y = m.y
      eye.z = m.z
      eye.yaw = head.yaw
      cam.position.copy(coaches.seat)
      cam.rotation.set(head.pitch, -head.yaw, 0, 'YXZ')
      return
    }
    const f = from && from.l === m.l && Math.hypot(from.x - m.x, from.z - m.z) < 1 ? from : m
    eye.x = f.x + (m.x - f.x) * a
    eye.y = f.y + (m.y - f.y) * a
    eye.z = f.z + (m.z - f.z) * a
    eye.yaw = head.yaw
    // A guest who sits looks from the seat: scene metres, and the turn of the seat in radians.
    const seat = roam && park()?.touch?.seated
    if (seat) {
      cam.position.set(seat.x, seat.y, seat.z)
      cam.rotation.set(head.pitch, -head.yaw + (seat.turn || 0), 0, 'YXZ')
      return
    }
    cam.position.set(eye.x, eye.y + EYE, -eye.z)
    cam.rotation.set(head.pitch, -head.yaw, 0, 'YXZ')
  }
  /** Close enough to act: 'at' the job, or at the 'link' that leads there. */
  function reach(g) {
    const m = shift.me
    if (m.ramp || shift.ride || !g.at) return null
    const d = s => Math.hypot(m.x - s[0], m.z - s[1])
    if (g.at.l === m.l) return d(g.at.stand) < ARM(g, shift.cart.held) ? 'at' : null
    return g.link?.stops[m.l] && d(g.link.stops[m.l]) < (shift.cart.held ? 2.1 : 1.35) ? 'link' : null
  }
  // Hold the frame rate by drawing fewer pixels when a machine falls behind.
  let cost = 0,
    slow = 0
  const spare = dt => {
    if (running && dt) {
      slow += ((dt > 0.026 ? 1 : dt < 0.018 ? -0.25 : 0) - slow) * 0.03
      const r = renderer.getPixelRatio()
      if (slow > 0.5 && r > 0.7) {
        renderer.setPixelRatio(Math.max(0.7, r - 0.25))
        slow = 0
      }
    }
  }
  const draw = dt => {
    const t = performance.now()
    view.draw()
    cost = performance.now() - t
    spare(dt)
  }
  /** Puts the camera where `who` stands, and shows only the floors seen from there. */
  function stand(who, alpha) {
    place(running ? alpha : 1)
    cull(who, camera.groups)
    view.deck?.(who.me.l)
    hold(who.me.x, who.me.z, who.me.l)
  }
  function wander(alpha, dt) {
    stand(roam, alpha)
    guide?.update(roam, performance.now())
    const p = roam.link(),
      k = roam.stop(),
      free = touch || look.active
    hud.wander(roam, {
      prompt: roam.aboard ? (roam.aboard.at ? 'Get out' : '') : p ? (p.kind === 'lift' ? 'Lift' : 'Stairs') : k ? 'Board the train' : '',
      map: !!park()?.map,
      free,
    })
    draw(dt)
  }
  /** The shift's own screen and stage: the line on the floor, the marker, the cart and hands. */
  function guided(now) {
    const g = shift.guide(),
      near = reach(g)
    if (g.path?.length > 1) {
      const w = stage.drawn(g.path) || g.path,
        p = w.find(p => Math.hypot(p[0] - eye.x, p[1] - eye.z) > 1.4) || w.at(-1),
        b = Math.atan2(p[0] - eye.x, p[1] - eye.z) - head.yaw
      g.bearing = wrapAngle(b)
    }
    hud.frame(shift, g, near)
    stage.frame(shift, g, eye, now)
  }
  function frame(alpha, dt, now) {
    if (roam) return wander(alpha, dt)
    if (!shift) return
    stand(shift, alpha)
    if (!shift.ownsScreen) guided(now)
    parts?.frame(shift, eye, dt || 0, now)
    parkLights.follow(shift, now, dt || 0)
    draw(dt)
  }
  function tick(now) {
    raf = requestAnimationFrame(tick)
    if (running) loop.tick(now)
  }
  // For tests and the scripted run: play without drawing, then draw one frame.
  const api = {
    get on() {
      return !!raf && running
    },
    open,
    begin,
    /** Open and begin one kind of shift at once: 'day', 'shift', 'practice' or '4471'. */
    start(kind, options) {
      if (!camera.taken) open()
      mode = kind
      prepare({mode, ...options})
      begin()
      return api
    },
    close,
    audit: () => audit(world),
    get shift() {
      return shift
    },
    get world() {
      return world
    },
    get cost() {
      return cost
    },
    get goods() {
      return goods
    },
    get stage() {
      return stage
    },
    get parts() {
      return parts
    },
    stroll,
    get strolling() {
      return !!roam
    },
    get walker() {
      return roam
    },
    /** Lay the line on a walk to {l,x,z,name}, starting the walk if nobody is walking. False during a shift. */
    guide(goal) {
      if (shift || (camera.taken && !roam)) return false
      if (!goal) {
        guide?.clear()
        return true
      }
      if (!roam) stroll(true)
      ;(guide ??= showway({scene, levelName: LEVELS})).set(goal)
      return true
    },
    get guiding() {
      return guide?.goal || null
    },
    player() {
      const m = roam?.me || (camera.taken && shift?.me)
      return m ? {l: m.l, x: m.x, y: m.y, z: m.z, yaw: head.yaw} : null
    },
    /** Put the walker at a spot, or as near as there is room. Starts a walk if there is none. */
    go(l, x, z, y, p) {
      if (shift) return false
      if (!roam) stroll(true)
      const ok = roam.go(l, x, z, y ?? head.yaw, 6)
      head.yaw = roam.me.yaw
      head.pitch = p ?? head.pitch
      from = null
      return ok
    },
    auto(options) {
      if (!camera.taken) open()
      prepare(options)
      bot = new Bot(shift, {think: options?.think})
      hud.screen('')
      running = true
      return api
    },
    /** Advance until test(shift) or for `limit` seconds; returns true if the test passed. */
    run(test, limit = 900) {
      for (let i = 0; i < limit * 60 && !shift.done; i++) {
        fixedUpdate(1 / 60)
        if (test?.(shift)) return true
      }
      return !test
    },
    look(y, p) {
      shift.me.yaw = head.yaw = y
      shift.me.pitch = head.pitch = p ?? head.pitch
    },
    draw() {
      from = null
      parkLights.settle(shift)
      frame(1, 0, performance.now())
      return {calls: renderer.info.render.calls, tris: renderer.info.render.triangles}
    },
    play() {
      loop.reset()
      if (!raf) raf = requestAnimationFrame(tick)
    },
  }
  if (query.get('shift') === 'bot') setTimeout(() => api.auto().play(), 0)
  else if (query.has('shift')) setTimeout(open, 0)
  return api
}
