// Two sample pages of the kit, at an hour of the day: 1 what everything is made of, 2 one of each piece in each of its states.
import * as K from './kit.mjs'
import {LANDS} from '../../core/lands.mjs'
import {SPACE, TYPE, TONE} from './scale.mjs'
import {shapePath} from './shapes.mjs'

const css = `
.lab-pieces{padding:var(--s-24) var(--s-40) var(--s-40)}
.lab-pieces .day{background:linear-gradient(#cdeaf5,#f1fafd 60%,#b5dfea)}.lab-pieces .night{background:linear-gradient(#141b45,#2b3f7c)}
.lab-pieces .ground{position:fixed;inset:0;z-index:-1}
.lab-pieces .head{display:flex;align-items:baseline;gap:var(--s-16);margin-bottom:var(--s-16)}
.lab-pieces .page{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--s-20) var(--s-40);align-items:start}
.lab-pieces section{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s-12);margin-bottom:var(--s-20)}
.lab-pieces section>h4{margin:0;font:var(--f-small);color:var(--dim);border-bottom:1px solid var(--rim-b);padding-bottom:var(--s-4)}
.lab-pieces .side{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-12) var(--s-16)}
.lab-pieces .steps{display:grid;grid-template-columns:auto 1fr auto 1.6fr;gap:var(--s-6) var(--s-12);align-items:center}.lab-pieces .steps small{text-align:right;font-variant-numeric:tabular-nums}
.lab-pieces .steps i{height:calc(10*var(--u));width:calc(var(--n)*var(--u));background:var(--focus);border-radius:calc(2*var(--u))}
.lab-pieces .type{display:flex;align-items:baseline;gap:var(--s-12)}.lab-pieces .type>small{width:calc(84*var(--t));flex:none}.lab-pieces .type>span{white-space:nowrap;overflow:hidden;line-height:1.15}
.lab-pieces .tone{padding:var(--s-8) var(--s-16);font:var(--f-label)}.lab-pieces .tone .dw-dim{font:var(--f-note)}
.lab-pieces .tones{display:grid;grid-template-columns:1fr 1fr;gap:var(--s-12) var(--s-16)}
.lab-pieces .height{width:calc(118*var(--u));height:calc(52*var(--u));display:grid;place-items:center;font:var(--f-small)}
.lab-pieces .shape{width:calc(60*var(--u));height:calc(40*var(--u));overflow:visible}.lab-pieces .shape path{fill:var(--b);stroke:var(--rim-b);stroke-width:1.7}
.lab-pieces .lands{gap:var(--s-12)}.lab-pieces .faces{gap:var(--s-8)}.lab-pieces .faces>*{width:calc(56*var(--u));height:calc(56*var(--u))}.lab-pieces .icons{font-size:calc(16*var(--u));line-height:1.75}
.lab-pieces .more{height:calc(116*var(--u))}`
const TONES = {sap: ['Do this next', 'Do it now'], good: ['It worked', 'All right'], alarm: ['Late', 'Too late'], frost: ['New', 'Frozen']}

export function labPieces(hour, sheet = 1) {
  K.addCss('lab-pieces-css', css)
  const {make, button} = K,
    part = (title, ...x) => make('section', '', [make('h4', '', title), ...x]),
    side = (...x) => make('div', 'side', x),
    face = [10, 40, 65, 95].map(v => K.createFace(v)),
    caption = make('h3', '', 'Star Post')
  const type = Object.entries(TYPE).map(([name, [size]]) =>
      make('div', 'type', [
        make('small', '', `${name} ${size}`),
        ((e = make('span', '', name === 'sign' ? 'B 3' : name === 'giant' ? '84' : size > 30 ? 'Clock in' : 'Your cart is in love')) => ((e.style.font = `var(--f-${name})`), e))(),
      ]),
    ),
    steps = make(
      'div',
      'steps',
      SPACE.map((_, i) => SPACE[(i >> 1) + (i % 2) * 6]).flatMap(n => [make('small', '', String(n)), ((e = make('i')) => (e.style.setProperty('--n', n), e))()]),
    ),
    tones = make(
      'div',
      'tones',
      Object.keys(TONE).flatMap(n => TONES[n].map((w, i) => K.pod([w, make('div', 'dw-dim', `${n} ${i ? 'bold' : 'soft'}`)], {shape: 'slab', cls: `tone t-${n} ${i ? 'bold' : ''}`}))),
    ),
    heights = side(
      ...[['Lying', {flat: true}], ['Resting', {}], ['Floating', {lift: 2}], ['Raised', {lift: 3}]].map(([w, o]) => K.pod(w, {shape: 'slab', cls: 'height', ...o})),
    ),
    shapes = side(...['slab', 'pod', 'bean', 'pressed', 'bud', 'drop'].map(s => make('div', '', {html: `<svg class="shape" viewBox="0 0 60 40"><path d="${shapePath(60, 40, s)}"/></svg><br><small>${s}</small>`})))
  const primary = button({label: 'Start the day', key: 'E', tone: 'action', icon: 'week', big: true}),
    held = button({label: 'Pressed'}),
    off = button({label: 'Asleep'})
  off.disabled = true
  requestAnimationFrame(() => held.dwPress(true))
  const bar = K.tabs([{id: 'orders', label: 'Orders'}, {id: 'map', label: 'Map', icon: 'map'}, {id: 'crew', label: 'Crew'}], {value: 'map'})
  bar.dw.count('crew', 2)
  const lines = make('div', 'dw-lines', [
      K.toggle({label: 'Shapes on totes', text: 'So color is never the only sign', value: true}),
      K.toggle({label: 'Relaxed day'}),
      K.slider({label: 'Clock speed', value: 0.7, ends: ['Slower', 'Faster'], usual: 0.5}),
      K.pick({label: 'Text size', value: 1, choices: [[1, 'Normal'], [2, 'Large'], [3, 'Largest']]}),
    ]),
    more = K.showMore(make('div', 'more', K.list(['Pebble rattle', 'Frost pop', 'Moon soap', 'Bell plum'].map((t, i) => K.row({title: t, end: String(i + 1)}))))),
    art = L => make('div', '', {html: `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 110%,${L.glow},transparent 60%),linear-gradient(${L.wall[2]},${L.wall[0]})"></div>`}),
    num = K.numeral('10:42')
  num.style.font = 'var(--f-hero)'
  const stuff = () => [
      [part('Type: ten names, eight sizes', ...type)],
      [part('Tones: soft is a hint, bold is now', tones), part('Four heights', heights)],
      [
        part('Space', steps),
        part('Shapes, each can become any other', shapes),
        part('Badges and key caps', side(K.badge('Flash', 'sap', 'flash'), K.badge('Late', 'alarm', 'clock'), K.badge('Frozen', 'frost', 'frost'), K.badge('Right', 'good', 'check')), side(...['E', 'Shift', 'LB', '✕', '△', '◒', '⇡'].map(k => make('span', 'dw-key', k)))),
      ],
      [
        part('Icons', make('div', 'icons', {html: K.iconNames.map(n => K.icon(n)).join(' ')})),
        part('Lands', make('div', 'side lands', Object.keys(LANDS).slice(0, 13).map(l => K.landMark(l)))),
        part('Totes', side({html: [0, 1, 2, 3].map(i => K.toteMark(i)).join(' ')})),
        part('Moods', make('div', 'side faces', face.map(f => f.el))),
      ],
    ],
    pieces = () => [
      [
        part('Buttons: one of them amber', primary, side(button({label: 'Later', key: 'Q'}), button({label: 'Small', small: true})), side(button({label: 'Quiet', tone: 'quiet', icon: 'back'}), button({label: 'Start over', tone: 'danger'}))),
        part('Pressed, chosen, asleep', side(held, button({label: 'Chosen', cls: 'dw-chosen'}), off)),
        part('Pages, and a count', bar),
      ],
      [part('Settings: lines, not boxes', lines), part('Somebody says something', K.bubble({from: 'Ferro, runner', text: 'I have two cars and one body. Take bay C?', replies: [{id: 'y', label: 'On my way', tone: 'action'}, {id: 'n', label: 'Not now'}]}))],
      [
        part('Rows', K.list([K.row({icon: 'orders', title: 'Chosen', text: 'Brighter glass, aqua edge', end: '2', press() {}, cls: 'dw-chosen'}), K.row({icon: 'frost', title: 'Not chosen', text: 'Canopy Market, shelf A 1', end: '1', press() {}})])),
        part('There is more below', more),
        part('Values', side(K.dial({value: 0.72, words: '72', label: 'smile', size: 78}), K.dial({value: 0.3, words: '0:41', label: 'left', size: 78, color: 'var(--alarm)'}), num), K.meter({value: 0.62})),
      ],
      [
        part('Tiles', K.grid(Object.values(LANDS).slice(0, 4).map(L => K.tile({art: art(L), name: L.name})), {cols: 2, named: n => (caption.textContent = n)}), caption),
        part('Nothing there', K.nothing({title: 'Nobody is here yet', line: 'The first cars come at nine.', action: button({label: 'Look at the map', icon: 'map', small: true})})),
      ],
    ],
    page = make('div', 'page', (sheet === 2 ? pieces : stuff)().map(c => make('div', '', c)))
  const s = K.openScreen({
    hour,
    cls: 'lab-pieces',
    first: sheet === 2 ? primary : undefined,
    back: () => false,
    inside: [make('div', 'ground ' + (hour > 18.4 || hour < 6.5 ? 'night' : 'day')), make('div', 'head', [make('h1', '', 'Dewglass'), make('p', 'dw-dim', `${sheet === 2 ? 'Every piece' : 'What everything is made of'}, at ${hour} o’clock.`)]), page],
  })
  const stop = K.everyFrame(dt => {
    for (const f of face) f.step(dt)
  })
  return () => {
    stop()
    s.close()
  }
}
