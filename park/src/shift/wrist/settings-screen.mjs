// The settings, built from the training part's own table: groups on a stem, and one control for each line.
import {SETTINGS, fit, loadSettings, saveSettings} from '../training/settings.mjs'
import {openScreen, make, pane, tabs, toggle, slider, button, pod, suit, voice, addCss} from './kit.mjs'

const css = `
.dw-settings{display:grid;place-items:center;padding:calc(20*var(--u))}
.dw-settings .box{width:min(calc(860*var(--u)),100%);height:min(calc(600*var(--u)),100dvh - 24px);display:flex;flex-direction:column;animation:dwin var(--open) both}
.dw-settings .dw-pane{flex:1;min-height:0;display:flex;flex-direction:column;gap:calc(12*var(--u));margin-top:calc(-2*var(--u))}
.dw-settings .dw-scroll{flex:1;min-height:0;display:grid;gap:calc(10*var(--u));align-content:start}
.dw-settings .dw-tabs{padding-left:calc(30*var(--u));z-index:1}
.dw-pick{padding:calc(9*var(--u)) calc(15*var(--u)) calc(11*var(--u))}.dw-pick .set{display:flex;flex-wrap:wrap;gap:calc(8*var(--u));margin-top:calc(7*var(--u))}
.dw-pick .dw-button{font-size:calc(15*var(--t));padding:calc(7*var(--u)) calc(15*var(--u));min-height:calc(max(38px,38*var(--u)))}
.dew .dw-pick .dw-button[aria-checked=true]{--a:#e4fff1;--b:#9ff0ca;--c:#4fd6a0;--rim-b:#1c8f62;--deep:#00341f;--body:1;color:#00341f}`

/** One thing to choose from a few. choices: [[value, words]]. */
export function pick({label, text, value, choices, change}) {
  const set = choices.map(([v, words]) => {
      const b = button({
        label: words,
        sound: 'toggle',
        press: () => {
          show(v)
          change?.(v)
        },
      })
      b.setAttribute('role', 'radio')
      return b
    }),
    show = v => set.forEach((b, i) => b.setAttribute('aria-checked', choices[i][0] === v))
  show(value)
  const e = pod([make('b', '', label), text && make('div', 'dw-dim', text), make('div', 'set', set)], {
    shape: 'slab',
    cls: 'dw-pick',
    flat: true,
  })
  e.setAttribute('role', 'radiogroup')
  e.setAttribute('aria-label', label)
  return e
}
/** The control for one line of SETTINGS. */
export function control(id, settings, changed) {
  const s = SETTINGS[id],
    put = v => {
      settings[id] = fit(id, v)
      changed(id)
    }
  if (s.choices) return pick({label: s.name, text: s.note, value: settings[id], choices: s.choices, change: put})
  if (s.range) {
    const [min, max, step] = s.range
    return slider({
      label: s.name,
      value: settings[id],
      min,
      max,
      step,
      show: v => (s.percent ? Math.round(v * 100) + '%' : String(+v.toFixed(2))),
      change: put,
    })
  }
  return toggle({label: s.name, text: s.note, value: settings[id], change: put})
}
/** settings: the live ones; without them, the saved ones. changed(id) after each change; saving is done here. more: buttons beside Back. */
export function openSettings({settings = loadSettings(), changed, back, more = [], hour} = {}) {
  addCss('dw-settings-css', css)
  const groups = [...new Set(Object.values(SETTINGS).map(s => s.group))],
    list = make('div', 'dw-scroll'),
    tell = id => {
      saveSettings(settings)
      if (id === 'textSize' || id === 'contrast') suit(settings)
      changed?.(id)
    },
    show = g =>
      list.replaceChildren(
        ...Object.keys(SETTINGS)
          .filter(id => SETTINGS[id].group === g)
          .map(id => control(id, settings, tell)),
      ),
    close = () => {
      screen.close()
      back?.()
    },
    bar = tabs(
      groups.map(g => ({id: g, label: g})),
      {change: show},
    ),
    screen = openScreen({
      cls: 'dw-settings',
      hour,
      first: bar.children[1],
      back: () => (voice('back'), close(), true),
      inside: make('div', 'box', [
        bar,
        pane([list, make('div', 'dw-actions', [button({label: 'Back', icon: 'back', sound: 'back', press: close}), ...more])]),
      ]),
    })
  show(groups[0])
  return screen
}
