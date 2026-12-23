// The keys, one line for each action: pick one and press the new key.
import {ACTIONS, labelFor, rebind} from './bindings.mjs'
import {button, make} from '../wrist/kit.mjs'

// What has no button of its own on a gamepad is on a stick or a trigger.
const STICKS = {forward: 'Left stick', left: 'Left stick', right: 'Left stick', back: 'LT'}
for (const id of ['turnLeft', 'turnRight', 'lookUp', 'lookDown']) STICKS[id] = 'Right stick'

/** input.capture waits for the next key; changed('keys') after a new one is set. */
export function keysPage(settings, input, changed) {
  const grid = make('div', 'tr-keys')
  function set(keys) {
    settings.keys = keys
    changed('keys')
  }
  function draw(focus) {
    grid.textContent = ''
    for (const [id, a] of Object.entries(ACTIONS)) {
      const b = button({
        label: labelFor(id, 'keys', settings.keys) || 'None',
        press: () => {
          b.firstElementChild.textContent = 'Press a key'
          input.capture(id, code => {
            if (code) set(rebind(settings.keys, id, code))
            draw(id)
          })
        },
      })
      b.disabled = !!a.fixed
      b.setAttribute('aria-label', `Change the key for: ${a.name}`)
      const pad = STICKS[id] || labelFor(id, 'pad')
      grid.append(make('span', '', a.name), pad ? make('span', 'dw-key', pad) : make('span'), b)
      if (focus === id) queueMicrotask(() => b.focus())
    }
  }
  draw()
  return make('div', 'tr-scroll', [
    grid,
    button({
      label: 'Back to the first keys',
      press: () => {
        set({})
        draw()
      },
    }),
  ])
}
