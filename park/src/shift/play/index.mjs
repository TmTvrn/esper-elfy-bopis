// What there is to do on a break: the hoverboard line, a cabinet, the wind-up toys, and somebody to sit with.
// The rules of each are in this folder; view/ draws them and activities/ joins the two.
import {makeRng} from '../../../../game/src/core/rng.js'
import {BREAK, BOARD_STAMP} from './tuning.mjs'
import {BOARD, boardGround, helpRamp} from './board-line.mjs'
import {SPOTS} from './spots.mjs'
import {record} from './bests.mjs'
import {goTo, where, mount} from './visit.mjs'
import {definePlayModels} from './view/models.mjs'
import {buildBoardScene, gatePlace} from './view/board-scene.mjs'
import {createPlayCard} from './view/play-card.mjs'
import {createCompany} from './view/company.mjs'
import {createTimedActivity} from './activities/timed.mjs'
import {createRadbugActivity} from './activities/radbug.mjs'
import {createMarblesActivity} from './activities/marbles.mjs'
import {createWindupActivity} from './activities/windup.mjs'

const PRESS = new Set(['use', 'ok', 'drift', 'scan:use'])

export function createPlayPart(kit) {
  let day = null,
    card = null,
    company = null,
    board = null,
    input = null,
    off = null
  let open = false, // the break is on, or something begun in it still is
    over = false, // the break ended while you were still busy
    buzzed = false,
    started = 0,
    doing = null,
    result = null,
    home = null,
    near = null,
    seed = 1

  const key = action => input?.label(action) || {use: 'E', scan: 'F', pause: 'Esc'}[action] || action.replace('choice', '')
  const env = {
    get day() {
      return day
    },
    get world() {
      return kit.world
    },
    get card() {
      return card
    },
    scene: kit.scene,
    still: kit.still,
    key,
    rng: () => makeRng(day.options.seed * 31 + seed++),
    gatePlace: g => gatePlace(kit.world, g),
    face(yaw, pitch = -0.1) {
      kit.head.yaw = day.me.yaw = yaw
      kit.head.pitch = day.me.pitch = pitch
    },
    /** Work's own glass is put away while you play. */
    quiet(on) {
      kit.parts?.wrist?.hide?.(on)
      if (kit.hud?.root) kit.hud.root.style.visibility = on ? 'hidden' : ''
    },
    /** A sound, for whoever makes them. */
    cue: (cue, value) => day.tell('play', {cue, value}),
    result(v) {
      result = v
      if (doing?.menu) menu(true)
      card.end({...v, again: key('use'), done: key('scan')})
    },
    stop(text) {
      finish()
      if (text) card.say(text, 3)
    },
  }
  // ---- the break ----
  const left = () => Math.max(0, BREAK.length - (day.t - started))
  function start() {
    if (open) return
    open = true
    over = buzzed = false
    started = day.t
    definePlayModels()
    board = buildBoardScene(kit.world, kit.still)
    kit.scene.add(board.root)
    kit.draw && (kit.ctx.changed = true)
  }
  function close() {
    finish()
    open = over = false
    company?.leave()
    board?.dispose()
    board = null
    card?.list(null)
    card?.say('')
  }
  /** Back to work: to where you were when you went off to play. */
  function clockBackIn() {
    finish()
    if (home) {
      goTo(day, home)
      env.face(home.yaw)
      card.blink()
    }
    home = null
    day.act('back')
    close()
  }

  // ---- one thing at a time ----
  function menu(on) {
    input?.menu(on, {owner: 'play', back: () => choose('done')})
  }
  function make(id) {
    if (id === 'board')
      return createTimedActivity(env, {
        course: BOARD,
        vehicle: 'board',
        stampAt: BOARD_STAMP,
        seal: 'Long Way Up',
        ground: boardGround,
        scene: board,
      })
    if (id === 'radbug') return createRadbugActivity(env)
    if (id === 'marbles') return createMarblesActivity(env)
    return createWindupActivity(env)
  }
  function begin(id) {
    const spot = SPOTS.find(s => s.id === id)
    if (!spot) return
    if (doing) stopDoing()
    home ??= where(day.me)
    company.leave()
    card.say('')
    card.list(null)
    day.playing = true
    doing = make(id)
    result = null
    if (!doing.run) {
      mount(day, 'foot')
      goTo(day, {...spot, y: undefined})
      env.face(spot.yaw, -0.2)
      card.blink()
    }
    env.quiet(true)
    doing.begin()
    if (doing.menu) menu(true)
  }
  function stopDoing() {
    menu(false)
    doing.end()
    env.quiet(false)
    doing = result = null
    day.playing = false
    card.end(null)
  }
  function finish() {
    if (!doing) return
    stopDoing()
    if (over) clockBackIn()
  }
  function choose(word) {
    if (word === 'back') return clockBackIn()
    if (word === 'again') {
      result = null
      doing?.again()
      if (doing?.menu) menu(true)
      return
    }
    if (word === 'done') return finish()
    if (word.startsWith('spot:')) begin(word.slice(5))
  }

  /** Keys, buttons and taps. True when the break took it, so nobody else does. */
  function action(a) {
    if (!open || !day) return false
    if (doing) {
      if (result) {
        if (PRESS.has(a)) return (choose('again'), true)
        if (a === 'scan' || a === 'back') return (choose('done'), true)
        return !!doing.menu && a !== 'pause'
      }
      if (a === 'back') return (finish(), true)
      if (doing.press && PRESS.has(a)) return (doing.press(), true)
      if (doing.run && a === 'scan') return (finish(), true)
      return doing.menu ? a !== 'pause' : false
    }
    if (a === 'use' && near) return (begin(near.id), true)
    if (a === 'scan') return (clockBackIn(), true)
    const n = /^choice(\d)$/.exec(a)?.[1]
    if (n && SPOTS[n - 1]) return (begin(SPOTS[n - 1].id), true)
    return false
  }
  // In a lab there is no input of the day's to listen to.
  const KEYS = {
    KeyE: 'use',
    Space: 'drift',
    KeyF: 'scan',
    Escape: 'back',
    Digit1: 'choice1',
    Digit2: 'choice2',
    Digit3: 'choice3',
    Digit4: 'choice4',
  }
  const keydown = e => {
    if (!e.repeat && KEYS[e.code] && action(KEYS[e.code])) e.preventDefault()
  }

  function slip() {
    if (doing || over) return card.list(null)
    card.list({
      left: left(),
      length: BREAK.length,
      back: key('scan'),
      rows: SPOTS.map((spot, i) => ({spot, ...record(day, spot.id), key: key('choice' + (i + 1))})),
    })
    near = SPOTS.find(s => s.l === day.me.l && !day.me.ramp && Math.hypot(day.me.x - s.x, day.me.z - s.z) < s.stand)
    card.say(near ? `<kbd>${key('use')}</kbd> ${near.verb}` : '')
  }

  return {
    name: 'play',
    begin(d) {
      day = d
      card = createPlayCard(choose)
      company = createCompany(kit.scene, kit.world, kit.still)
      input = kit.controls?.input || null
      off = input?.on(action)
      if (!input) addEventListener('keydown', keydown)
    },
    fixed(d, dt) {
      if (!open) return
      doing?.fixed(dt)
      if (!over && !buzzed && left() <= BREAK.buzz) {
        buzzed = true
        day.tell('say', {text: `${BREAK.buzz} seconds of break left`, tone: 'warn'})
        kit.parts?.wrist?.buzz?.()
        env.cue('buzz')
      }
    },
    frame(d, eye, dt, now) {
      if (!open) return
      board?.frame(doing?.run, doing?.trail, now)
      doing?.frame(now)
      if (card) slip()
      const said = company.update(day.me, !doing && !over, now)
      if (said) card.say(said, 4)
    },
    event(e) {
      if (e.kind === 'phase') {
        if (e.id === 'break') return start()
        if (!open) return
        if (!doing) return close()
        over = true
        card.say('Break is over. Finish up and clock back in.', 4)
      }
      // The rules end a break on their own too: the cart was touched, or an order taken.
      if (e.kind === 'dayOver') close()
    },
    end() {
      close()
      off?.()
      removeEventListener('keydown', keydown)
      card?.remove()
      card = null
    },
    /** For a test or a lab: go and do one of them. */
    play: begin,
    open: start,
    get doing() {
      return doing
    },
  }
}
