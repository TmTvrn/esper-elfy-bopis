// Pause, on the cuff's glass: carry on, settings, keys, start again or leave. The focus and the look are the wrist's kit.
import {addCss, button, make, modal, openScreen, pane, showMore, suit} from '../wrist/kit.mjs'
import {openSettings} from '../wrist/settings-screen.mjs'
import {openKeys} from './keys-page.mjs'

const CSS = `
.tr-pause{background:var(--veil);display:grid;place-items:center;padding:var(--off) var(--off-side)}
.tr-pause .dw-pane{width:min(max(440px,calc(500*var(--u))),100%);max-height:calc(100dvh - 2*var(--off));display:flex;flex-direction:column;animation:dwin var(--open) both}
.tr-pause :is(h2,h2+p){text-align:center}.tr-pause h2{margin-bottom:var(--s-4)}
.tr-pause .dw-scroll{min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--off) var(--s-16);margin:var(--s-12) calc(-1*var(--s-6)) 0}
.tr-pause .dw-scroll>.wide{grid-column:1/3}
/* Three ranks: go on, look something up, stop. */
.tr-pause .rare{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--between);margin-top:var(--s-8)}
.tr-pause .rare .dw-button{font:var(--f-small);min-height:var(--touch);padding-inline:var(--s-16)}`
const NAV = new Set(['up', 'down', 'left', 'right', 'ok', 'back', 'prev', 'next'])

/** action('begin' | 'restart' | 'leave') goes to the shift. lessons(): the running lessons, or null when all are known. tips(): give them again.
 * kept(): {phase, clock} where the day can go on after leaving, or null. */
export function createPauseScreen({input, settings, action, kept, changed, lessons, tips}) {
  let screen = null,
    above = null, // the settings or the keys, over the pause
    asking = null, // a question over the pause
    off = null

  // One card of glass at a time: the pause is out of sight while its own pages and questions are up.
  const cover = on => screen?.el.style.setProperty('visibility', on ? 'hidden' : '')
  function close() {
    if (!screen) return
    off()
    asking?.close()
    above?.close()
    screen.close()
    screen = above = asking = off = null
  }
  const carryOn = () => {
    close()
    action('begin')
  }
  const stay = () => {
    asking = null
    cover(false)
  }
  /** Leaving keeps the day from where its last part began; before that there is nothing to keep. */
  const leaving = () => {
    const at = kept?.()
    return at
      ? `You can come back and go on from ${at.clock}. What you did since then is lost.`
      : 'What you did today is lost. The rest of your week stays.'
  }
  /** Both ways out lose something, so both ask; to go on working is what is lit. */
  const ask = (title, yes, how, text = () => 'What you did today is lost. The rest of your week stays.') => () => {
    cover(true)
    asking = modal({
      title,
      text: text(),
      choices: [
        {label: 'Keep working', press: stay},
        {
          label: yes,
          tone: 'danger',
          press() {
            asking = null
            close()
            action(how)
          },
        },
      ],
    })
  }
  const up = open => () => {
    cover(true)
    above = open({
      settings,
      changed,
      tips,
      back() {
        above = null
        cover(false)
        tipsLine()
      },
    })
  }
  let noTips = null
  /** The way to stop the lessons stands there only while there are any. */
  const tipsLine = () => (noTips.hidden = !lessons())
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
      const carry = button({label: 'Carry on', tone: 'action', big: true, cls: 'wide', press: carryOn})
      noTips = button({
        label: 'No more tips',
        tone: 'quiet',
        press() {
          lessons()?.skip()
          tipsLine()
          screen.focus.to(carry)
        },
      })
      tipsLine()
      screen = openScreen({
        cls: 'tr-pause',
        first: carry,
        back: () => (carryOn(), true),
        inside: pane([
          make('h2', '', 'Paused'),
          make('p', 'dw-dim', note),
          showMore(
            make('div', '', [
              carry,
              button({label: 'Settings', icon: 'settings', press: up(openSettings)}),
              button({label: 'Keys', icon: 'key', press: up(openKeys)}),
              make('div', 'wide rare', [
                noTips,
                button({label: 'Start the day again', tone: 'quiet', press: ask('Start the day again?', 'Start again', 'restart')}),
                button({label: 'Leave', tone: 'quiet', press: ask('Leave in the middle of the day?', 'Leave', 'leave', leaving)}),
              ]),
            ]),
          ),
        ]),
      })
    },
    close,
    get open() {
      return !!screen
    },
  }
}
