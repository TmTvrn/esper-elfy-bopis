// What the lab lays out: a lesson card, the thumb buttons, the pause screen and its pages.
import {labelFor} from './bindings.mjs'
import {readSettings} from './settings.mjs'
import {LESSONS} from './lessons.mjs'
import {createLessonCard} from './lesson-card.mjs'
import {createPauseScreen} from './pause-screen.mjs'
import {createThumbs} from './thumbs.mjs'
import {addStyle} from './style.mjs'
import {glanceCss} from '../wrist/glance-style.mjs'
import {addCss, suit, topFocus} from '../wrist/kit.mjs'
import {usePad} from '../wrist/pad-hand.mjs'
import {padFamily} from './gamepad.mjs'
import {place, touchPlaces} from '../wrist/places.mjs'
import {createSunArc} from '../wrist/sun-arc.mjs'

/** ?pad=dualsense shows the marks of that pad, ?motion=none and ?contrast the choices of the same name, ?down=use a pressed thumb button. */
export function createScreens(query) {
  const settings = readSettings({textSize: +query.get('text') || 1, contrast: query.has('contrast'), motion: query.get('motion')}),
    pad = query.get('pad'),
    device = query.get('device') || (pad == null ? 'keys' : 'pad'),
    family = padFamily(pad || ''),
    input = {device, label: (a, d = device) => labelFor(a, d, settings.keys, family), on: () => () => {}, thumb() {}},
    done = new Set()
  let open = true
  addStyle()
  addCss('dw-glance-css', glanceCss) // a lesson wears the look of the glass in play
  suit(settings)
  if (pad != null) usePad(pad)
  document.body.style.cssText = 'margin:0;min-height:100vh;background:linear-gradient(160deg,#bfe7e2,#7fb7c9 40%,#c99d6d)'
  const card = createLessonCard({label: input.label})
  card.show(LESSONS.find(l => l.id === query.get('card')) || (query.has('page') ? null : LESSONS[4]))
  if (!query.has('page')) {
    const sun = createSunArc() // as in the shift, where a lesson hangs under it
    place('sun', sun.el)
    sun.read({clock: '8:03', phase: {name: 'Morning'}, sun: 0.03})
  }
  touchPlaces(device === 'touch')
  if (query.has('thumbs')) {
    createThumbs({input}).frame(false, true, query.has('waiting'))
    if (query.has('down'))
      document
        .querySelector(`[data-action=${query.get('down')}]`)
        .dispatchEvent(new PointerEvent('pointerdown', {pointerId: 1, bubbles: true}))
  }
  if (!query.has('page')) return
  const pause = createPauseScreen({
    input,
    settings,
    action: a => done.add(a),
    changed() {},
    lessons: () => (open ? {skip: () => (open = false)} : null),
    tips: () => (open = true),
  })
  pause.show()
  const page = {settings: 'Settings', keys: 'Keys', leave: 'Leave', restart: 'Start the day again'}[query.get('page')]
  if (page) [...document.querySelectorAll('.tr-pause button')].find(b => b.textContent === page).click()
  window.lab = {done, focus: topFocus, settings}
}
