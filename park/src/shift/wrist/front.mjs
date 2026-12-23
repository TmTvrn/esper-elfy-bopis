// The way into the game. The shift asks for its front card; this shows the menu instead, and hands the choice back as the same actions.
import {createHome} from './home/home.mjs'
import {everyFrame, giveVoice, make, modal, suit, toggle} from './kit.mjs'
import {openCatalog, found} from './catalog.mjs'
import {picturesFrom} from './toy-pictures.mjs'
import {openSettings} from './settings-screen.mjs'
import {openSave} from '../day/save.mjs'
import {nameShelves} from '../day/shelf-signs.mjs'
import {saveSettings} from '../training/settings.mjs'
import {theSound} from '../sound/device.mjs'
import {padKeys} from './pad-keys.mjs'
import {mmss} from './tote-pods.mjs'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
let woken = false // the cuff wakes up once a visit
/** Has this player seen it wake before? From then on it does so in half the time. */
function visited() {
  try {
    const was = localStorage.getItem('park.day.menu')
    localStorage.setItem('park.day.menu', '1')
    return !!was
  } catch {
    return false
  }
}

/** kit: what the shift gives its parts. pages: {id: ({back}) => screen}, for what opens above the menu instead of leaving it. */
export function createFront(kit, pages = {}) {
  let home = null,
    ready = false,
    best = {},
    pad = null,
    hum = null // keeps the music going while no day does
  const action = a => kit.action(a),
    sounds = theSound()
  let save = openSave()
  const asked = DAYS.findIndex(d => d.toLowerCase() === new URLSearchParams(location.search).get('day')?.toLowerCase())
  if (asked >= 0) save.week = {...save.week, day: asked} // ?day=friday goes there at once, to try one day
  const start = how => {
    me.hide()
    action('start:' + how)
  }
  let signs = null
  /** Where a toy lives, as the shelf itself says it: {land, landName, sign}. Known once the park is. */
  const shelfOf = key => {
    if (!signs && kit.world?.addresses) signs = nameShelves(kit.world)
    return signs?.get(key)
  }
  function weekPage() {
    const w = save.week,
      settings = kit.settings
    home.above(true)
    const relaxed = toggle({
      label: 'Relaxed day',
      text: 'Patient guests, a line on the floor, no write-ups',
      value: settings.relaxed,
      change: v => {
        settings.relaxed = v
        saveSettings(settings)
      },
    })
    modal({
      hour: home.hour,
      title: `${DAYS[w.day]}, week ${w.number}`,
      text: w.writeUps ? `${w.writeUps} of 4 write-ups. ${w.writeUps > 2 ? 'Careful now.' : 'A day over 80 takes one off.'}` : TEASE[w.day],
      inside: make('div', 'dw-lines', relaxed),
      choices: [
        {label: 'Clock in', icon: 'week', tone: 'action', sound: 'launch', press: () => start('day')},
        ...(w.day ? [{label: 'Start over', press: again}] : []),
        {label: 'Not yet', tone: 'quiet', sound: 'back', press: () => home.above(false)},
      ],
    })
  }
  const again = () =>
    modal({
      hour: home.hour,
      title: 'Start the week again?',
      text: 'Starting over wipes the scores of this week. You keep your keys, your gifts and everything you know.',
      choices: [
        {label: 'Keep this week', tone: 'action', press: weekPage},
        {
          label: 'Start over',
          tone: 'danger',
          press: () => {
            save.restart()
            weekPage()
          },
        },
      ],
    })
  /** Chosen on the menu. The answer 'above' means that a page opened over the pods. */
  function open(id, {peek} = {}) {
    if (id === 'week') return (weekPage(), 'above')
    const page = {catalog: openCatalog, settings: openSettings, ...pages}[id]
    if (page) {
      home.above(true)
      const back = () => home?.above(false)
      page({back, hour: home.hour, settings: kit.settings, where: shelfOf, start: ready ? () => start('day') : null})
      return 'above'
    }
    if (peek) return
    if (id !== 'room') return start(id)
    action('room') // it takes the menu down itself
    if (!home) return
    home.above(true)
    modal({
      hour: home.hour,
      title: 'The room is locked',
      text: 'Somebody is still painting it. Try again soon.',
      choices: [{label: 'Back to the menu', icon: 'back', press: () => home?.above(false)}],
    })
    return 'above'
  }
  const unlock = () => sounds.unlock()
  const me = {
    get open() {
      return !!home
    },
    show(isReady, bests) {
      ready = isReady
      best = bests || {}
      const hold = kit.ctx?.stock?.hold
      if (ready && hold) picturesFrom({renderer: kit.renderer, hold})
      if (home) return home.refresh()
      save = openSave() // a day has kept its own since
      suit(kit.settings)
      giveVoice((n, o) => sounds.play(n, o))
      sounds.mood('menu')
      addEventListener('pointerdown', unlock, {once: true})
      addEventListener('keydown', unlock, {once: true})
      home = createHome({
        open,
        boot: !woken && (visited() ? 'short' : 'long'),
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
      pad ??= padKeys()
      hum ??= everyFrame(dt => sounds.tick(dt))
    },
    hide() {
      if (home) sounds.mood(null)
      home?.close()
      pad?.()
      hum?.()
      home = pad = hum = null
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
