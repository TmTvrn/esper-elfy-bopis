// The page without the park: every card, list, panel and map over a painted evening, for looking and measuring in a second.
//   npm run dev, then http://127.0.0.1:5180/page-lab      page.welcome() .map('0') .places('xyz') .passport('friend', 9) .more() .times() …
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {LANDS} from '../core/lands.mjs'
import {icon, emblem} from '../style/signs/pictograms.mjs'
import {lettering} from '../style/lettering.mjs'
import {PIER, LOOKOUT} from '../outdoors/lake.mjs'
import {LAKE, WALK} from '../outdoors/shore.mjs'
import {collectViews} from './views/index.mjs'
import {levels} from './views/tours.mjs'
import {page as openPage} from './page.mjs'
import {createTouchPrompt} from './touch/touch-prompt.mjs'
import {element, byId} from './html.mjs'
import {film} from './film-tour.mjs'
import {Hud} from '../shift/hud.mjs'

await lettering
byId('loading').hidden = true
byId('view').style.background = 'linear-gradient(#39509c,#e79a86 62%,#4a4f77)'
const views = collectViews(),
  cam = new T.PerspectiveCamera(60, 1.6, 0.1, 900),
  choose = id => {
    const [name, level, , , , words] = views[id] || views.Arrival
    byId('title').textContent = name
    byId('tag').textContent = levels[level] || 'Whole site'
    byId('key').textContent = words || ''
  }
cam.position.set(-6, 1.6, 12)
cam.lookAt(0, 1.6, -40)
const start = element('button', {id: 'work-start'}, 'Work a shift')
byId('brand').append(start)
const work = {guide: () => true, start() {}, stroll() {}, player: () => null},
  park = {ready: new Promise(() => {}), opened: 0, work, hour: () => 18, finaleOn: () => false},
  names = n => Array.from({length: n}, (_, i) => ({slug: 'f' + i, name: ['Old Bramble', 'Pip of the Pipes', 'Madame Fold', 'The Tuggle'][i % 4] + ' ' + (i + 1)}))
localStorage.clear()
openPage({
  ctx: {...ctx, groups: {}},
  cam,
  views,
  levels,
  choose,
  state: () => ({deck: '0', cut: false}),
  shore: {lake: LAKE, walk: WALK, pier: PIER, lookout: LOOKOUT, beach: [48.8, -28.4, 14.5, 8.2]},
  painter: {icon, emblem},
  friends: names(40),
  prizes: names(24).map(f => f.name),
  park,
})
let hud = null
const still = byId('view').getContext('2d')
still.fillStyle = '#6a3f8c'
still.fillRect(0, 0, 999, 999)
const nothing = () => {},
  tour = film({canvas: byId('view'), pose: nothing, draw: nothing, hour: nothing, home: nothing, left: nothing, ready: () => true, props: {turn: nothing, march: nothing, finale: nothing, motion: nothing}}),
  prompt = createTouchPrompt(),
  shut = () => {
    for (const d of document.querySelectorAll('dialog[open]')) d.close()
    byId('more').hidden = byId('times').hidden = byId('fastnote').hidden = true
    byId('guide')?.remove()
    byId('placename').classList.remove('on')
    prompt.prompt('')
    prompt.hideCard()
    document.querySelector('#shift')?.remove()
    document.body.classList.remove('working', 'paused')
    hud = null
    tour.stop()
  }
prompt.prompt('')
// The older shift's display with a made-up moment in it.
const oldShift = (touch = false) => {
    shut()
    hud ??= new Hud({action() {}, choose() {}, pin() {}, stick() {}}, touch)
    hud.show(true)
    return hud
  },
  product = (name, lane) => ({name, lane: lane && {label: lane}}),
  moment = o => ({
    t: 100,
    clock: () => '11:42',
    phase: 'Morning rush',
    clocked: true,
    by: new Map([['a', product('Tuggle, mustard')], ['b', product('Mend-it kit', 'R 4')], ['c', product('Lantern apple')]]),
    options: {mode: 'shift', late: 90},
    me: {l: '0'},
    events: [],
    orders: [
      {id: 1, tote: 0, guest: 'Old Bramble', state: 'carted', due: 210, temp: 'bag', parts: [], lines: [{key: 'a', qty: 2, got: 2}, {key: 'b', qty: 1, got: 0, from: 'reserve'}, {key: 'c', qty: 1, got: 0}]},
      {id: 2, tote: 1, guest: 'Pip of the Pipes', state: 'carted', due: 132, temp: 'bag', parts: [], lines: [{key: 'c', qty: 3, got: 0}]},
      {id: 3, tote: 2, guest: 'Madame Fold', state: 'staged', due: 400, temp: 'cold', parts: [], lines: []},
      {id: 4, tote: 3, guest: 'The Tuggle', state: 'waiting', due: 500, temp: 'bag', parts: [], lines: []},
    ],
    ...o,
  })
window.page = {
  film(shot = 3) {
    shut()
    tour.play(shot)
    for (let t = 0; t < 40; t++) tour.step(t * 100)
  },
  old(kind = 'play', touch = false) {
    const h = oldShift(touch),
      s = moment(),
      g = {line: {order: s.orders[0], line: s.orders[0].lines[1]}, text: 'Mend-it kit, for Old Bramble', where: 'Reserve R 4', dist: 38, bearing: 0.7, verb: 'Scan', why: 'The shelf in the shop is empty.', at: {l: '0'}}
    h.screen('')
    if (kind === 'intro') return h.intro(true, {shift: 82, practice: 214})
    if (kind === 'pause') return h.pause()
    if (kind === 'summary')
      return h.summary({mode: 'shift', score: 84, handed: 11, orders: 12, onTime: 92, rightItems: 96, clean: 88, chores: 4, refills: 2, returns: 1, power: 1, helped: 3, metres: 6420, missed: 0}, {old: 79, better: true})
    if (kind === 'choice') s.choice = {title: 'Which label is it?', code: ['K7Q', 'K7O'], options: [{label: 'The same'}, {label: 'Different'}, {label: 'Ask the guest'}, {label: 'Not now', off: true}]}
    if (kind === 'toy') s.toy = {kind: 'ring', label: 'Turn the valve back', got: 1, need: 3}
    if (kind === 'ride') (s.ride = {link: {kind: 'lift'}, from: '0', to: '1', at: 98, until: 101}), (s.world = {levels: {B: -6, 0: 0, 1: 6, 2: 12, G: 3}})
    h.frame(s, g, kind === 'near')
    h.toast('Old Bramble has parked in Bay C', 'info')
    if (kind !== 'ride') h.toast('That is the wrong one. ◆ is on the right', 'bad')
  },
  bare: shut,
  welcome: () => (shut(), byId('home').click()),
  more: () => (shut(), byId('morebtn').click()),
  times: () => (shut(), byId('night').click()),
  map(level = '0', choose = false) {
    shut()
    byId('mapbtn').click()
    document.querySelector(`#map [data-level="${level}"]`).click()
    if (choose) document.querySelector('#map [data-go^="land:"],#map [data-go]').dispatchEvent(new MouseEvent('click', {bubbles: true}))
  },
  places(find = '') {
    shut()
    byId('placesbtn').click()
    byId('find').value = find
    byId('find').dispatchEvent(new Event('input'))
  },
  passport(tab = 'stamp', found = 0, asking = false) {
    shut()
    const keys = {stamp: Object.keys(LANDS), friend: names(40).map(f => f.slug), prize: names(24).map((_, i) => i)}
    for (const [kind, list] of Object.entries(keys)) for (const k of list.slice(0, found)) park.passport.add(kind, k)
    if (found < 14) byId('stamped').hidden = true
    park.passport.open()
    document.querySelector(`#passport [data-page=${tab}]`).click()
    if (asking) document.querySelector('#passport [data-again]').click()
  },
  notes() {
    shut()
    byId('fastnote').hidden = false
    document.body.append(element('div', {id: 'guide', class: 'glass'}, '<span role="status">To Canopy Market · 84 m, by the stairs to Loop</span><button aria-label="Stop showing the way">×</button>'))
    prompt.prompt('Press the stamp')
    prompt.card('Old Bramble', 'You are early. The lanterns are still ripening, and so am I.', 60)
  },
  banner(land = 'market', words = 'Warm plates under striped awnings.') {
    shut()
    const b = byId('placename')
    b.innerHTML = `<b>${LANDS[land].name}</b><span>${words}</span>`
    b.style.setProperty('--accent', LANDS[land].glow)
    b.classList.add('on')
  },
}
choose('Arrival')
