// The keys, a line for each action, in groups under heads that stand still: pick a key and press the new one.
import {ACTIONS, canBind, keyName, labelFor, padMark, rebind} from './bindings.mjs'
import {padInHand} from '../wrist/pad-hand.mjs'
import {addCss, button, make, nextKey, openScreen, pane, showMore, voice} from '../wrist/kit.mjs'
import {addPageCss} from '../wrist/page-style.mjs'

const GROUPS = {
  Moving: ['forward', 'back', 'left', 'right', 'run', 'drift', 'slow'],
  Looking: ['turnLeft', 'turnRight', 'lookUp', 'lookDown', 'level'],
  Working: ['use', 'scan', 'bell', 'ping', 'cart', 'cuff', 'sorry'],
  Choosing: ['choice1', 'choice2', 'choice3', 'choice4'],
  'The rest': ['mute', 'pause'],
}
// What has no button of its own on a gamepad is on a stick or a trigger.
const STICKS = {forward: 'Left stick', left: 'Left stick', right: 'Left stick'}
for (const id of ['turnLeft', 'turnRight', 'lookUp', 'lookDown']) STICKS[id] = 'Right stick'

const css = `
.tr-keys .top{display:grid;gap:var(--s-4)}
.tr-keys .line,.tr-keys .heads{display:grid;grid-template-columns:minmax(0,1fr) calc(108*var(--t)) calc(108*var(--t));gap:var(--s-16);align-items:center}
.tr-keys .line{padding:0 var(--inset)}.tr-keys .line>.dw-key{justify-self:center}.tr-keys .line>.dw-button{width:100%}
.tr-keys .heads{padding:var(--s-16) 0 var(--s-4);font:var(--f-small);color:var(--dim)}.tr-keys .heads>:not(:first-child){text-align:center}
.tr-keys .dw-scroll{display:grid;gap:var(--between)}
.tr-keys .dw-scroll h3{padding:var(--s-16) var(--inset) 0}.tr-keys .dw-scroll h3:first-child{padding-top:0}
.tr-keys.dw-page>.box{width:min(max(540px,calc(640*var(--u))),100%)}
.tr-keys .said{min-height:1.35em}
/* A low screen is for the keys: the help stands beside the title, and what is a key and what a button of the pad shows by itself. */
@media(max-height:520px){.tr-keys .top{display:flex;align-items:baseline;gap:var(--s-16);margin-bottom:var(--s-8)}.tr-keys .top>h2{font:var(--f-title)}.tr-keys .said{flex:1;min-width:0}.tr-keys .heads{display:none}}`

/** The page of keys over whatever opened it. changed('keys') after a new one is set; back() when it is shut. */
export function openKeys({settings, changed, back, hour}) {
  addPageCss()
  addCss('tr-keys-css', css)
  const list = showMore(make('div')),
    said = make('p', 'dw-dim said'),
    caps = {}, // action -> its button
    HOW = 'Pick a key here, then press the one you want instead.'
  said.setAttribute('role', 'status')
  let before = null // the player's keys, as they were when all were put back
  const words = b => b.querySelector('span')
  function set(keys) {
    settings.keys = keys
    changed('keys')
    read()
  }
  function read() {
    const pad = padInHand() || ''
    for (const [id, b] of Object.entries(caps)) {
      words(b).textContent = labelFor(id, 'keys', settings.keys) || 'None'
      b.setAttribute('aria-label', `${ACTIONS[id].name}: ${words(b).textContent}`)
      const mark = b.parentNode.querySelector('.dw-key')
      if (mark) mark.textContent = STICKS[id] || (id === 'back' ? padMark(6, pad) : labelFor(id, 'pad', {}, pad))
    }
    first.hidden = !before && !Object.keys(settings.keys).length
    words(first).textContent = before ? 'Undo' : 'Back to the first keys'
  }
  function ask(id, b) {
    words(b).textContent = 'Press a key'
    b.classList.add('dw-chosen')
    said.textContent = `The new key for “${ACTIONS[id].name}”. Esc leaves it as it is.`
    nextKey(code => {
      b.classList.remove('dw-chosen')
      said.textContent = HOW
      if (code && !canBind(id, code)) {
        voice('deny')
        said.textContent = 'The browser keeps that key for itself. Try another one.'
      } else if (code) {
        const names = () => Object.fromEntries(Object.keys(ACTIONS).map(a => [a, labelFor(a, 'keys', settings.keys)])),
          was = names()
        before = null
        set(rebind(settings.keys, id, code))
        const now = names(),
          other = Object.keys(now).find(a => a !== id && now[a] !== was[a])
        voice('confirm')
        if (other) said.textContent = `${keyName(code)} was taken, so “${ACTIONS[other].name}” is now ${now[other] || 'without a key'}.`
      }
      read()
    })
  }
  const first = button({
    label: 'Back to the first keys',
    tone: 'quiet',
    press() {
      const undo = before
      before = undo ? null : settings.keys
      set(undo || {})
      said.textContent = undo ? 'Your own keys are back.' : 'All keys are as they were on the first day.'
    },
  })
  for (const [group, ids] of Object.entries(GROUPS)) {
    list.append(make('h3', '', group))
    for (const id of ids) {
      const a = ACTIONS[id],
        b = (caps[id] = button({label: '…', small: true, press: () => ask(id, b)})),
        mark = STICKS[id] || a.pad || id === 'back'
      b.disabled = !!a.fixed
      list.append(make('div', 'line', [make('span', '', a.name), mark ? make('span', 'dw-key') : make('span'), b]))
    }
  }
  const close = () => {
    removeEventListener('dw:hand', read)
    screen.close()
    back?.()
  }
  addEventListener('dw:hand', read)
  said.textContent = HOW
  read()
  const screen = openScreen({
    cls: 'dw-page tr-keys',
    hour,
    first: caps.forward,
    back: () => (voice('back'), close(), true),
    inside: make(
      'div',
      'box',
      pane([
        make('div', 'top', [make('h2', '', 'Keys'), said]),
        make('div', 'heads', [make('span', '', 'What it does'), make('span', '', 'Gamepad'), make('span', '', 'Key')]),
        list,
        make('div', 'dw-actions', [button({label: 'Back', icon: 'back', sound: 'back', press: close}), first]),
      ]),
    ),
  })
  return screen
}
