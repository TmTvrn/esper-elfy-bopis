// Pause, on the cuff's glass: carry on, settings, keys, start again or leave. The focus and the look are the wrist's kit.
import {addCss, button, make, openScreen, pane, suit} from '../wrist/kit.mjs'
import {openSettings} from '../wrist/settings-screen.mjs'
import {keysPage} from './keys-page.mjs'

const CSS = `
.tr-pause{display:grid;place-items:center;padding:calc(20*var(--u))}
.tr-pause .dw-pane{width:min(calc(520*var(--u)),100%);max-height:calc(100dvh - 24px);overflow:auto;display:flex;flex-direction:column;gap:calc(12*var(--u));text-align:center;animation:dwin var(--open) both}
.tr-pause h2,.tr-pause p{margin:0}
.tr-pause .two{display:grid;grid-template-columns:1fr 1fr;gap:calc(10*var(--u))}`
const NAV = new Set(['up', 'down', 'left', 'right', 'ok', 'back'])

export function createPauseScreen({input, settings, action, changed, lessons}) {
  let screen = null,
    above = null, // the settings or the keys, over the pause
    off = null

  // One card of glass at a time: the pause is out of sight while its own pages are up.
  const cover = on => screen?.el.style.setProperty('visibility', on ? 'hidden' : '')
  const shut = () => {
    above?.close()
    above = null
    cover(false)
  }
  function close() {
    if (!screen) return
    off()
    shut()
    screen.close()
    screen = off = null
  }
  const carryOn = () => {
    close()
    action('begin')
  }
  const leave = how => () => {
    close()
    action(how)
  }
  function settingsUp() {
    cover(true)
    above = openSettings({
      settings,
      changed,
      back() {
        above = null
        cover(false)
      },
    })
  }
  function keysUp() {
    const back = () => (shut(), true),
      done = button({label: 'Back', icon: 'back', sound: 'back', press: back})
    cover(true)
    above = openScreen({
      cls: 'tr-pause',
      back,
      first: done,
      inside: pane([
        make('h2', '', 'Keys'),
        make('p', 'dw-dim', 'Pick one, then press the new key. The middle column is the gamepad.'),
        keysPage(settings, input, changed),
        done,
      ]),
    })
  }
  return {
    show(note = 'The clock is waiting for you.') {
      close()
      addCss('tr-pause-css', CSS)
      suit(settings)
      // While this is up the game's own actions go nowhere, and Start carries on.
      off = input.on(a => {
        if (a === 'pause') carryOn()
        return !NAV.has(a)
      })
      const carry = button({label: 'Carry on', tone: 'action', big: true, press: carryOn}),
        tips =
          lessons() &&
          button({
            label: 'No more tips',
            press: () => {
              lessons()?.skip()
              tips.remove()
              screen.focus.to(carry)
            },
          })
      screen = openScreen({
        cls: 'tr-pause',
        first: carry,
        back: () => (carryOn(), true),
        inside: pane([
          make('h2', '', 'Paused'),
          make('p', 'dw-dim', note),
          carry,
          make('div', 'two', [button({label: 'Settings', press: settingsUp}), button({label: 'Keys', press: keysUp})]),
          tips,
          make('div', 'two', [
            button({label: 'Start the day again', press: leave('restart')}),
            button({label: 'Leave', tone: 'quiet', press: leave('leave')}),
          ]),
        ]),
      })
    },
    close,
    get open() {
      return !!screen
    },
  }
}
