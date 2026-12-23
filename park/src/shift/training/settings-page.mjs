// The settings and the keys as a page of plain controls, for the pause screen and the front menu.
import {ACTIONS, labelFor, rebind} from './bindings.mjs'
import {SETTINGS, fit} from './settings.mjs'

const el = (tag, cls, text) => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text != null) e.textContent = text
  return e
}
const shown = (s, v) => (s.percent ? Math.round(v * 100) + '%' : String(v))

function row(id, settings, changed) {
  const s = SETTINGS[id],
    label = el('label')
  label.append(el('span', '', s.name))
  let input
  const set = v => {
    settings[id] = fit(id, v)
    changed(id)
  }
  if (s.choices) {
    input = el('select')
    s.choices.forEach(([, name], i) => input.append(new Option(name, i)))
    input.value = s.choices.findIndex(c => c[0] === settings[id])
    input.onchange = () => set(s.choices[+input.value][0])
    // A button press, as from a gamepad, steps to the next choice.
    input.onclick = e => {
      if (e.isTrusted) return
      input.value = (+input.value + 1) % s.choices.length
      input.onchange()
    }
    label.append(input)
  } else if (s.range) {
    const box = el('span'),
      out = el('output', '', shown(s, settings[id]))
    input = el('input')
    input.type = 'range'
    ;[input.min, input.max, input.step] = s.range
    input.value = settings[id]
    input.oninput = () => {
      set(+input.value)
      out.textContent = shown(s, settings[id])
    }
    box.append(input, out)
    label.append(box)
  } else {
    input = el('input')
    input.type = 'checkbox'
    input.checked = settings[id]
    input.onchange = () => set(input.checked)
    label.append(input)
  }
  input.dataset.setting = id
  if (s.note) label.append(el('small', '', s.note))
  return label
}

export function settingsPage(settings, changed) {
  const page = el('div', 'scroll'),
    groups = {}
  for (const [id, s] of Object.entries(SETTINGS)) {
    if (!groups[s.group]) {
      groups[s.group] = el('fieldset')
      groups[s.group].append(el('legend', '', s.group))
      page.append(groups[s.group])
    }
    groups[s.group].append(row(id, settings, changed))
  }
  return page
}

/** input.capture waits for the next key; changed() after a new one is set. */
export function keysPage(settings, input, changed) {
  const page = el('div', 'scroll'),
    grid = el('div', 'keys')
  page.append(grid)
  function draw(focus) {
    grid.textContent = ''
    for (const [id, a] of Object.entries(ACTIONS)) {
      const b = el('button', '', labelFor(id, 'keys', settings.keys) || 'None')
      b.disabled = !!a.fixed
      b.setAttribute('aria-label', `Change the key for: ${a.name}`)
      b.onclick = () => {
        b.textContent = 'Press a key'
        input.capture(id, code => {
          if (code) {
            settings.keys = rebind(settings.keys, id, code)
            changed('keys')
          }
          draw(id)
        })
      }
      grid.append(el('span', '', a.name), el('kbd', '', labelFor(id, 'pad') || '–'), b)
      if (focus === id) queueMicrotask(() => b.focus())
    }
  }
  const reset = el('button', '', 'Back to the first keys')
  reset.onclick = () => {
    settings.keys = {}
    changed('keys')
    draw()
  }
  page.append(el('p'), reset)
  draw()
  return page
}
