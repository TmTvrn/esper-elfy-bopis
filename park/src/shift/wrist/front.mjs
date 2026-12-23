// The way into the game. The shift asks for its front card; this shows the menu instead, and hands the choice back as the same actions.
import {createHome} from './home/home.mjs'
import {giveVoice, make, modal, suit, toggle} from './kit.mjs'
import {openCatalog, found} from './catalog.mjs'
import {picturesFrom} from './toy-pictures.mjs'
import {openSettings} from './settings-screen.mjs'
import {openSave} from '../day/save.mjs'
import {loadSettings, saveSettings} from '../training/settings.mjs'
import {mmss} from './tote-pods.mjs'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
let woken = false // the cuff wakes up once a visit

/**
 * action(name): the shift's own actions, 'start:day' and so on. pages: {id: ({back}) => screen}, for what opens
 * above the menu instead of leaving it. sounds: what theSound() gives, if there is any.
 */
export function createFront({action, pages = {}, sounds}) {
  let home = null,
    ready = false,
    best = {}
  const save = openSave()
  const start = (how, then) => {
    then?.()
    me.hide()
    action('start:' + how)
  }
  function weekPage() {
    const w = save.week,
      settings = loadSettings()
    home.above(true)
    const relaxed = toggle({
      label: 'Relaxed day',
      text: 'Patient guests, a line on the floor, no write-ups',
      value: settings.relaxed,
      change: v => saveSettings({...settings, relaxed: v}),
    })
    modal({
      title: `${DAYS[w.day]}, week ${w.number}`,
      text: w.writeUps ? `${w.writeUps} of 4 write-ups. ${w.writeUps > 2 ? 'Careful now.' : 'A day over 80 takes one off.'}` : TEASE[w.day],
      inside: make('div', '', relaxed),
      choices: [
        {label: 'Clock in', icon: 'week', tone: 'action', sound: 'launch', press: () => start('day')},
        ...(w.day ? [{label: 'Start over on Monday', press: again}] : []),
        {label: 'Not yet', tone: 'quiet', sound: 'back', press: () => home.above(false)},
      ],
    })
  }
  const again = () =>
    modal({
      title: 'Start the week again?',
      text: 'You keep your keys, your gifts and everything you know. The scores of this week go.',
      choices: [
        {
          label: 'Yes, Monday',
          tone: 'action',
          press: () => {
            save.restart()
            weekPage()
          },
        },
        {label: 'No, carry on', press: weekPage},
      ],
    })
  /** Chosen on the menu. The answer 'above' means that a page opened over the pods. */
  function open(id, {peek} = {}) {
    if (id === 'week') return (weekPage(), 'above')
    const page = {catalog: openCatalog, settings: openSettings, ...pages}[id]
    if (page) {
      home.above(true)
      const back = () => home?.above(false)
      if (page({back, start: how => start(how)}) === null) back()
      return 'above'
    }
    if (peek) return
    if (id !== 'room') return start(id)
    me.hide()
    action('room')
  }
  const me = {
    get open() {
      return !!home
    },
    show(state = {}) {
      ready = state.ready ?? ready
      best = state.best ?? best
      const s = window.study
      if (ready && s?.ctx?.stock?.hold) picturesFrom({renderer: s.renderer, hold: s.ctx.stock.hold})
      if (home) return home.refresh()
      suit(loadSettings())
      if (sounds) {
        giveVoice((n, o) => sounds.play(n, o))
        sounds.mood?.('menu')
        addEventListener('pointerdown', () => sounds.unlock?.(), {once: true})
        addEventListener('keydown', () => sounds.unlock?.(), {once: true})
      }
      home = createHome({
        open,
        boot: !woken,
        leave: () => {
          me.hide()
          action('leave')
        },
        week: () => save.week,
        off: () => (ready ? [] : ['week', 'spree', 'practice', 'shift', '4471', 'room']),
        tags: () => ({
          shift: best.shift != null && `Best ${best.shift}`,
          practice: best.practice != null && `Best ${mmss(best.practice)}`,
          4471: best['4471'] != null && `Best ${best['4471'].toFixed(1)} s`,
          catalog: found() && `${found()} found`,
          ...pages.tags?.(),
        }),
      })
      woken = true
    },
    hide() {
      sounds?.mood?.(null)
      home?.close()
      home = null
    },
  }
  return me
}
const TEASE = [
  'A quiet start. Everybody is here, and everybody is watching how you hold the cart.',
  'One runner today. Listen for cars.',
  'Today you are the runner. Comfortable shoes.',
  'Half the crew called in. The orders did not.',
  'Everything at once. Then the gates shut, and the carts are yours.',
]
