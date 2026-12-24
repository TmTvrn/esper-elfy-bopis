// The settings, built from the training part's own table: groups on a stem, and one control for each line.
import {SETTINGS, fit, loadSettings, saveSettings} from '../training/settings.mjs'
import {askForTips} from '../training/learned.mjs'
import {openKeys} from '../training/keys-page.mjs'
import {addPageCss} from './page-style.mjs'
import {pageGlass} from './page-glass.mjs'
import {pageSky} from './page-sky.mjs'
import {glossy} from './page-pieces.mjs'
import {openScreen, skinOf, make, pane, tabs, toggle, slider, pick, button, showMore, slideIn, suit, voice, addCss, calm} from './kit.mjs'

const css = `
.dw-settings .dw-tabs{padding:var(--s-4) var(--s-32) 0;gap:max(8px,var(--s-12));z-index:1;flex-wrap:wrap} /* own: two targets are never nearer */
.dw-settings .dw-tabs>.vine{display:none}
.dw-settings .dw-pane{margin-top:var(--s-20);padding-top:var(--s-8);padding-bottom:var(--s-16)}
.dw-settings h2{font:var(--f-hero);margin-bottom:var(--s-2)}
@media(max-height:520px){.dw-settings h2{font:var(--f-title);margin-bottom:0}.dw-settings .dw-tabs{padding-top:0}}`
// Rounder than the kit's pods: buds, buttons and the open drop are as smooth as in water.
const DROP = {r: [0.5, 0.5, 0.5, 0.5], bow: 0}
const BUD = {r: [0.47, 0.47, 0.47, 0.47], bow: 1.3}
const smooth = e => {
  for (const b of [e, ...e.querySelectorAll('.dw-button')]) if (b.matches('.dw-button')) skinOf(b)?.shape(DROP)
  return e
}
/** The control for one line of SETTINGS. */
export function control(id, settings, changed) {
  const s = SETTINGS[id],
    put = v => {
      settings[id] = fit(id, v)
      changed(id)
    },
    its = {label: s.name, text: s.note, value: settings[id], change: put}
  if (s.choices) return pick({...its, choices: s.choices})
  if (s.range) {
    const [min, max, step] = s.range
    return slider({
      ...its,
      min,
      max,
      step,
      ends: s.ends,
      usual: s.first,
      show: v => (s.percent ? Math.round(v * 100) + '%' : +v.toFixed(2) + (s.unit || '')),
    })
  }
  return glossy(toggle(its))
}
/** A line whose control is a button. */
const doing = (title, text, act) =>
  make('div', 'dw-row', [make('div', 'grow', [make('b', '', title), make('div', 'dw-dim', text)]), act])

/** The whole window for the game, where the browser can give it. It is no setting to keep: the browser forgets it with the page. */
function fullScreen() {
  const root = document.documentElement
  if (!document.fullscreenEnabled || !root.requestFullscreen) return null
  const line = glossy(toggle({
      label: 'Full screen',
      text: 'The park and nothing around it.',
      value: !!document.fullscreenElement,
      change: on => (on ? root.requestFullscreen() : document.exitFullscreen()).catch(look),
    })),
    look = () => {
      if (!line.isConnected) return document.removeEventListener('fullscreenchange', look)
      line.dw.set(!!document.fullscreenElement)
    }
  document.addEventListener('fullscreenchange', look)
  return line
}

let last = null // the group that was open; it is still open next time
/** settings: the live ones; without them, the saved ones. changed(id) after each change; saving is done here. tips(): give the lessons again. more: buttons beside Back. */
export function openSettings({settings = loadSettings(), changed, back, more = [], tips = askForTips, hour} = {}) {
  addPageCss()
  addCss('dw-settings-css', css)
  const groups = [...new Set(Object.values(SETTINGS).map(s => s.group))],
    list = showMore(make('div', 'dw-lines')),
    tell = id => {
      saveSettings(settings)
      if (id === 'textSize' || id === 'contrast' || id === 'motion') suit(settings)
      changed?.(id)
    }
  const EXTRA = {
    'Your day': () => {
      const again = button({
        label: 'Show again',
        small: true,
        press() {
          tips()
          again.querySelector('span').textContent = 'They are back'
        },
      })
      return doing('Tips', 'Ottaline and the others explain everything once more.', again)
    },
    Controls: () =>
      doing(
        'Keys',
        'Give an action another key, or look up the gamepad.',
        button({
          label: 'Change keys',
          small: true,
          press() {
            screen.el.style.visibility = 'hidden'
            openKeys({settings, changed: tell, hour, back: () => (screen.el.style.visibility = '')})
          },
        }),
      ),
    Seeing: fullScreen,
  }
  function show(g, way = 0) {
    const was = glass.isConnected && glass.offsetHeight
    last = g
    list.replaceChildren(
      ...[
        ...Object.keys(SETTINGS)
          .filter(id => SETTINGS[id].group === g)
          .map(id => control(id, settings, tell)),
        EXTRA[g]?.(),
      ].filter(Boolean).map(smooth),
    )
    list.scrollTop = 0
    if (!was) return
    // The glass flows to the height of the new page, and what is on it comes from the side it lies on.
    if (!calm())
      glass.animate([{height: was + 'px'}, {height: glass.offsetHeight + 'px'}], {duration: 240, easing: 'cubic-bezier(.2,.7,.2,1)'})
    for (const line of list.children) slideIn(line, way)
  }
  const close = () => {
    screen.close()
    back?.()
  }
  if (!groups.includes(last)) last = groups[0]
  const bar = tabs(
      groups.map(g => ({id: g, label: g})),
      {value: last, change: show, shoulders: true},
    ),
    glass = pane([make('h2', '', 'Settings'), list, smooth(make('div', 'dw-actions', [button({label: 'Back', icon: 'back', sound: 'back', press: close}), ...more]))]),
    choose = bar.dw.set
  // the kit's tabs turn from bud to pod; these keep one round shape and only fill with light
  bar.dw.set = id => {
    choose(id)
    for (const b of bar.querySelectorAll('.dw-tab')) skinOf(b).shape(BUD)
  }
  bar.dw.set(last)
  show(last)
  const box = make('div', 'box', [bar, glass])
  const screen = openScreen({
    cls: 'dw-page wet dw-settings',
    hour,
    first: bar.querySelector('[aria-selected=true]'),
    back: () => (voice('back'), close(), true),
    inside: [pageSky(), box],
  })
  pageGlass(box, glass, bar)
  return screen
}
