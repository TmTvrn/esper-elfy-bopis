// The cuff during a day: what is on glass while you work, the device itself when you raise it, and the result when the lights go down.
// kit.parts.wrist gives other parts: up (is the cuff raised), raise(page), lower(), hide(on) for a scene of their own, result(summary).
import {giveVoice, suit} from './kit.mjs'
import {createGlance} from './glance.mjs'
import {createCuff} from './cuff.mjs'
import {openResult} from './result.mjs'
import {picturesFrom} from './toy-pictures.mjs'
import {remember} from './catalog.mjs'

const CAPS = {use: 'E', cuff: 'Tab', ping: 'F'} // until the training part says what is pressed

export function createWristPart(kit) {
  let glance = null,
    cuff = null,
    now = null, // the running day
    off = null,
    result = null,
    hidden = false,
    dressed = ''
  const input = kit.controls?.input,
    keyFor = a => input?.label?.(a) || CAPS[a] || ''
  /** Where the shelf of a line is, in the plan. */
  function spotOf(line) {
    const a = now?.by?.get(line.key)
    if (!a) return null
    if (line.reserve && a.lane) return {l: a.lane.l, x: a.lane.x, y: now.world.levels[a.lane.l] + 1.1, z: a.lane.z}
    const p = a.packs?.[0]
    return p
      ? {l: a.l, x: p.x, y: p.y + 0.15, z: p.z}
      : {l: a.l, x: a.x ?? a.stand[0], y: now.world.levels[a.l] + 1.2, z: a.z ?? a.stand[1]}
  }
  const act = (name, value) => now?.act(name, value)
  function listen(a) {
    if (!now || result) return false
    if (a === 'cuff') {
      part.up ? cuff.lower() : part.raise()
      return true
    }
    return cuff.act(a)
  }
  /** Without the training part's input, Tab and Q are ours. */
  function keys(e) {
    if (e.code === 'Tab' && !e.repeat) {
      e.preventDefault()
      e.stopImmediatePropagation()
      listen('cuff')
    } else if (cuff?.up && (e.code === 'KeyQ' || /^Digit\d$/.test(e.code)) && listen(e.code === 'KeyQ' ? 'next' : 'choice' + e.code[5])) {
      e.preventDefault()
      e.stopImmediatePropagation()
    }
  }
  const part = {
    name: 'wrist',
    begin(day) {
      now = day
      picturesFrom({renderer: kit.renderer, hold: kit.ctx.stock.hold})
      giveVoice((n, o) => kit.parts.sound?.play?.(n, o))
      suit(kit.settings)
      glance = createGlance({keyFor, still: kit.still, touch: kit.touch, act, sonar: {scene: kit.scene, cam: kit.cam, spotOf}})
      cuff = createCuff({
        ask: {act, keyFor, portrait: id => kit.parts.crew?.portrait?.(id)},
        map: {
          ctx: kit.ctx,
          where: () => ({l: day.me.l, x: day.me.x, z: day.me.z, yaw: kit.head.yaw}),
          bays: kit.world.of('bay').map(b => ({tag: b.tag, l: String(b.l), x: (b.car || b.stand)[0], z: (b.car || b.stand)[1]})),
        },
        changed(up) {
          glance?.dim(up)
          input?.menu?.(up, {owner: 'cuff', root: null, back: () => cuff.lower()})
        },
      })
      if (input?.on) off = input.on(listen)
      addEventListener('keydown', keys, true)
    },
    frame(day, eye, dt, t) {
      const s = [kit.settings.textSize, kit.settings.contrast].join()
      if (s !== dressed) {
        dressed = s
        suit(kit.settings)
      }
      if (hidden || result) return
      glance.frame(day, dt, t)
      cuff.frame(dt, glance.view)
    },
    event(e, day) {
      if (e.kind === 'dayOver') {
        cuff?.lower()
        // The crew part may have a scene in the office first; it then calls result() itself.
        if (!kit.parts.crew?.hasOffice) part.result(e.summary)
        return
      }
      if (e.kind === 'picked' && e.key) remember(e.key)
      if (!hidden) glance?.event(e, day)
    },
    end() {
      off?.()
      removeEventListener('keydown', keys, true)
      result?.close()
      cuff?.end()
      glance?.end()
      glance = cuff = now = off = result = null
    },
    get up() {
      return !!cuff?.up
    },
    raise(page) {
      if (!hidden && !now?.ride) cuff?.raise(glance.view || now.view(), page)
    },
    lower: () => cuff?.lower(),
    /** Clears the glass for a scene of another part, and brings it back. */
    hide(on = true) {
      hidden = on
      if (on) cuff?.lower()
      if (glance) glance.root.hidden = on
    },
    /** The result of the day. choices: other buttons than the usual ones. */
    result(summary = now?.summary(), choices) {
      if (result || !now) return
      glance.root.hidden = true
      const go = a => () => {
        result?.close()
        result = null
        kit.action(a)
      }
      result = openResult(
        summary,
        choices || [
          {
            label: summary.letGo ? 'Be rehired on Monday' : summary.weekday >= 4 ? 'On to the next week' : 'Clock in tomorrow',
            icon: 'week',
            press: go('restart'),
          },
          {label: 'Home', icon: 'home', press: go('choose')},
        ],
      )
      return result
    },
  }
  return part
}
