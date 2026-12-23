// The shopping spree, the count after it, and the room it fills.
import {createRunView} from './run-view.mjs'
import {openCount} from './room/count.mjs'
import {openRoom as openRoomScreen} from './room/room.mjs'
import {openSave} from '../day/save.mjs'
import {fileRun, unpackGifts} from './record.mjs'

let outside = null // the room, opened from the front menu with no day running

/** Your room from the front menu. Leaving it brings the menu back. */
export function openRoom(kit) {
  outside ??= openRoomScreen(kit, {
    save: openSave(),
    back() {
      outside.close()
      outside = null
      kit.action('choose')
    },
  })
  return outside
}

export function createSpreePart(kit) {
  let run = null,
    day = null,
    screen = null // the count or the room, whichever is open
  const save = () => day?.save || openSave()
  const show = open => {
    screen?.close()
    screen = open?.() || null
  }
  const room = () => show(() => openRoomScreen(kit, {save: save(), back: () => show(run?.result)}))
  return {
    name: 'spree',
    begin(d) {
      day = d
      if (d.options.mode === 'spree') run = createRunView(kit, d)
    },
    frame(d, eye, dt) {
      run?.frame(eye, Math.min(0.1, dt))
    },
    event(e) {
      run?.event(e)
      if (e.kind === 'dayOver' && run && !run.result) {
        // one thing on screen at a time: the run's own glass is put away, and the run is filed once only
        run.hud.root.hidden = true
        const filed = fileRun(save(), e.summary)
        unpackGifts(save())
        let seen = false
        run.result = () => {
          const on = {room, again: () => kit.action('restart'), done: () => kit.action('leave')},
            open = openCount(kit, {summary: e.summary, filed, seen, on})
          seen = true
          return open
        }
        show(run.result)
      }
    },
    end() {
      show(null)
      run?.dispose()
      run = null
    },
    openRoom: room,
    /** The count or room now open, for pictures and tests. */
    get screen() {
      return screen
    },
  }
}
