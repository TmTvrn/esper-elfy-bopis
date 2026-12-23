// What the lab lays out. A card of the shift is imitated, so the pause pages stand as they do in a day.
import {labelFor} from './bindings.mjs'
import {readSettings} from './settings.mjs'
import {LESSONS} from './lessons.mjs'
import {createLessonCard} from './lesson-card.mjs'
import {createPauseScreen} from './pause-screen.mjs'
import {createThumbs} from './thumbs.mjs'
import {CSS} from '../hud-styles.mjs'
import {addStyle} from './style.mjs'

export function createScreens(query) {
  const settings = readSettings({textSize: +query.get('text') || 1, contrast: query.has('contrast')}),
    device = query.get('device') || 'keys',
    input = {device, label: (a, d = device) => labelFor(a, d), menu() {}, thumb() {}, capture() {}}
  document.head.append(Object.assign(document.createElement('style'), {textContent: CSS}))
  addStyle()
  document.body.style.cssText = 'margin:0;min-height:100vh;background:linear-gradient(160deg,#bfe7e2,#7fb7c9 40%,#c99d6d)'
  const card = createLessonCard({settings, still: true, label: input.label})
  card.show(LESSONS.find(l => l.id === query.get('card')) || (query.has('page') ? null : LESSONS[4]))
  if (query.has('thumbs')) createThumbs({input, settings, still: true}).frame(false, true)
  if (!query.has('page')) return
  const root = Object.assign(document.createElement('div'), {id: 'shift', innerHTML: '<div class="panel"></div>'}),
    panel = root.firstChild
  document.body.append(root)
  const hud = {panel, screen: html => (panel.innerHTML = `<div class="card">${html}</div>`)}
  createPauseScreen({hud, input, settings, still: true, changed() {}, lessons: () => ({skip() {}})}).show()
  const page = {settings: 'Settings', keys: 'Keys'}[query.get('page')]
  if (page) [...panel.querySelectorAll('button')].find(b => b.textContent === page).click()
}
