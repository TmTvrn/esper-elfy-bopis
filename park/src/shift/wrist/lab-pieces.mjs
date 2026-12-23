// The sheet of pieces in the lab: one of each, at an hour of the day.
import * as K from './kit.mjs'
import {LANDS} from '../../core/lands.mjs'

export function labPieces(hour) {
  const face = [10, 40, 65, 95].map(v => K.createFace(v)),
    caption = K.make('h3', '', 'Star Post'),
    tabs = K.tabs(
      [
        {id: 'orders', label: 'Orders', icon: 'orders'},
        {id: 'map', label: 'Map', icon: 'map'},
        {id: 'talk', label: 'Messages', icon: 'message'},
        {id: 'crew', label: 'Crew', icon: 'crew'},
      ],
      {value: 'map'},
    ),
    primary = K.button({label: 'Start the day', key: 'E', tone: 'action', icon: 'week', big: true})
  tabs.dw.count('talk', 2)
  const art = i => {
    const L = Object.values(LANDS)[i]
    return K.make('div', '', {
      html: `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 110%,${L.glow},transparent 60%),linear-gradient(${L.wall[2]},${L.wall[0]})"></div>`,
    })
  }
  const col = (w, ...x) => {
    const e = K.make('div', '', x)
    e.style.cssText = `width:calc(${w}*var(--u));flex:none;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s-12);align-content:start;justify-items:start`
    return e
  }
  const wide = x => ((x.style.width = '100%'), x)
  const faces = K.make(
    'div',
    '',
    face.map(f => ((f.el.style.cssText = 'width:calc(74*var(--u));height:calc(74*var(--u))'), f.el)),
  )
  const small = K.make('div', '', [
    K.badge('Flash', 'sap', 'flash'),
    ' ',
    K.badge('Late', 'alarm'),
    ' ',
    K.badge('Frozen', 'frost', 'frost'),
    ' ',
    K.badge('Right', 'good', 'check'),
  ])
  const totes = K.make('div', '', {html: [0, 1, 2, 3].map(i => K.toteMark(i)).join(' ')})
  const lands = K.make(
    'div',
    '',
    Object.keys(LANDS).slice(0, 13)
      .map(l => K.landMark(l)),
  )
  lands.style.cssText = 'display:flex;gap:7px;flex-wrap:wrap'
  const icons = K.make('div', '', {html: K.iconNames.map(n => K.icon(n)).join(' ')})
  icons.style.cssText = 'font-size:calc(17*var(--u));line-height:1.9'
  const num = K.numeral('10:42')
  num.style.fontSize = 'calc(40*var(--u))'
  const dials = K.make('div', '', [
    K.dial({value: 0.72, words: '72', label: 'smile'}),
    K.dial({value: 0.3, words: '0:41', label: 'left', color: 'var(--alarm)'}),
  ])
  const chosen = [
    K.row({title: 'Chosen', text: 'Brighter glass, aqua edge', cls: 'dw-chosen'}),
    K.row({title: 'Do this next', text: 'The only amber', cls: 't-sap'}),
  ]
  const s = K.openScreen({
    hour,
    cls: 'lab-pieces',
    first: primary,
    back: () => false,
    inside: [
      col(
        392,
        K.make('h1', '', 'Dewglass'),
        K.make('p', 'dw-dim', 'Every piece, at ' + hour + ' o’clock.'),
        K.make('div', '', [primary, ' ', K.button({label: 'Later', key: 'Q'})]),
        K.make('div', '', [K.button({label: 'Quiet', tone: 'quiet', icon: 'back'}), ' ', K.button({label: 'Quit', tone: 'danger'})]),
        tabs,
        wide(K.toggle({label: 'Shapes on totes', text: 'So color is never the only sign', value: true})),
        wide(K.toggle({label: 'Relaxed day'})),
        wide(K.slider({label: 'Clock speed', value: 0.7, ends: ['Slower', 'Faster'], usual: 0.5})),
        wide(K.meter({value: 0.62})),
        wide(K.meter({value: 0.3, tone: 'alarm'})),
        wide(K.make('div', 'dw-list', chosen)),
      ),
      col(
        380,
        faces,
        dials,
        small,
        totes,
        num,
        K.bubble({
          from: 'Ferro, runner',
          text: 'I have two cars and one body. Take bay C?',
          replies: [{id: 'y', label: 'On my way', tone: 'action'}, {id: 'n', label: 'Not now'}],
        }),
        icons,
      ),
      col(
        400,
        lands,
        wide(
          K.grid(
            [0, 1, 2, 3, 4, 5].map(i => K.tile({art: art(i), name: Object.values(LANDS)[i].name})),
            {cols: 3, named: n => (caption.textContent = n)},
          ),
        ),
        caption,
        wide(
          K.list([
            K.row({icon: 'orders', title: 'Pebble rattle', text: 'Pipe Row, shelf B 3', end: '2', press() {}}),
            K.row({icon: 'frost', title: 'Frost pop', text: 'Canopy Market, shelf A 1', end: '1', quiet: true}),
          ]),
        ),
        K.pane([K.make('h2', '', 'A pane'), K.make('p', '', 'For anything longer than a line.')]),
      ),
    ],
  })
  Object.assign(s.el.style, {
    display: 'flex',
    gap: 'calc(28*var(--u))',
    padding: 'calc(26*var(--u))',
    background: hour > 18 || hour < 6 ? 'linear-gradient(#141b45,#2b3f7c)' : 'linear-gradient(#bfe6f3,#eef9fc 60%,#a5d8e6)',
  })
  const stop = K.everyFrame(dt => {
    for (const f of face) f.step(dt)
  })
  return () => {
    stop()
    s.close()
  }
}
