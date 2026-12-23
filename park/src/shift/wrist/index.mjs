// The cuff during a day: what is on glass while you work, and the device itself when you raise it.
// kit.parts.wrist gives other parts: up (is the cuff raised), raise(page), lower() and hide(on) for a scene of their own.
import {giveVoice, suit} from './kit.mjs'
import {createGlance} from './glance.mjs'
import {createCuff} from './cuff.mjs'
import {picturesFrom} from './toy-pictures.mjs'
import {remember} from './catalog.mjs'

const CAPS = {use: 'E', cuff: 'Tab', ping: 'Q'} // until the training part says what is pressed

export function createWristPart(kit) {
  let glance = null,
    cuff = null,
    now = null, // the running day
    off = null,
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
    if (!now || hidden || now.ownsScreen) return false
    if (a === 'cuff') {
      part.up ? cuff.lower() : part.raise()
      return true
    }
    return cuff.act(a)
  }
  /** Q turns the page, and the numbers choose, also when the training part's input is off. */
  function keys(e) {
    if (
      !e.defaultPrevented &&
      cuff?.up &&
      (e.code === 'KeyQ' || /^Digit\d$/.test(e.code)) &&
      listen(e.code === 'KeyQ' ? 'next' : 'choice' + e.code[5])
    ) {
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
      glance = createGlance({
        face: id => kit.parts.crew?.portrait?.(id),
        touch: () => (input ? input.device === 'touch' : kit.touch),
        keyFor,
        still: kit.still,
        act,
        raise: () => listen('cuff'),
        sonar: {scene: kit.scene, cam: kit.cam, spotOf},
      })
      cuff = createCuff({
        ask: {act, keyFor, touch: () => input?.device === 'touch', portrait: id => kit.parts.crew?.portrait?.(id)},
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
      if (!glance) return
      // A spree draws its own screen.
      if (glance.root.hidden !== (hidden || day.done || !!day.ownsScreen)) glance.root.hidden = !glance.root.hidden
      if (day.ownsScreen) return cuff.up && cuff.lower()
      const s = [kit.settings.textSize, kit.settings.contrast].join()
      if (s !== dressed) {
        dressed = s
        suit(kit.settings)
      }
      if (hidden) return
      glance.frame(day, dt, t)
      cuff.frame(dt, glance.view)
    },
    event(e, day) {
      if (e.kind === 'dayOver') return cuff?.lower()
      if (e.kind === 'picked' && e.key) remember(e.key)
      if (!hidden) glance?.event(e, day)
    },
    /** The same from the shift's own keys: Tab is still called by its old name there. */
    action: a => listen(a === 'toggleView' ? 'cuff' : a),
    end() {
      off?.()
      removeEventListener('keydown', keys, true)
      cuff?.end()
      glance?.end()
      glance = cuff = now = off = null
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
      if (glance) glance.root.hidden = on // now: a scene may end the day before the next frame
      if (on) cuff?.lower()
    },
  }
  return part
}
