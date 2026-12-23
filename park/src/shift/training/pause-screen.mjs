// Pause, and behind it the settings and the keys. It stands in the shift's own card, so its buttons that leave,
// restart and carry on are the shift's.
import {keysPage, settingsPage} from './settings-page.mjs'
import {dress} from './style.mjs'

export function createPauseScreen({hud, input, settings, still, changed, lessons}) {
  let open = false

  const button = (text, attrs = {}, cls = '') => {
    const b = document.createElement('button')
    b.textContent = text
    b.className = cls
    Object.assign(b.dataset, attrs)
    return b
  }
  function page(title, note, ...rest) {
    hud.screen('<div class="tr-page"></div>')
    const root = hud.panel.querySelector('.tr-page')
    dress(root, settings, still)
    root.innerHTML = `<h2></h2><p></p>`
    root.querySelector('h2').textContent = title
    root.querySelector('p').textContent = note
    root.append(...rest)
    return root
  }
  function row(...buttons) {
    const d = document.createElement('div')
    d.className = 'row'
    d.append(...buttons)
    return d
  }
  function sub(title, note, body) {
    const back = button('Back', {}, 'first'),
      root = page(title, note, body, row(back))
    back.onclick = e => {
      e.stopPropagation()
      main()
    }
    input.menu(true, {owner: 'pause', root, back: main})
    back.focus({preventScroll: true})
  }
  function main(note = 'The clock is waiting for you.') {
    const carry = button('Carry on', {do: 'begin'}, 'first'),
      prefs = button('Settings'),
      keys = button('Keys'),
      tips = lessons?.() && button('No more tips'),
      root = page(
        'Paused',
        note,
        row(carry, prefs, keys, ...(tips ? [tips] : [])),
        row(button('Start the day again', {do: 'restart'}), button('Leave', {do: 'leave'})),
      )
    prefs.onclick = () => sub('Settings', 'Changes count at once.', settingsPage(settings, apply))
    keys.onclick = () =>
      sub('Keys', 'Pick one, then press the new key. The middle column is the gamepad.', keysPage(settings, input, changed))
    if (tips)
      tips.onclick = () => {
        lessons().skip()
        tips.remove()
        carry.focus()
      }
    input.menu(true, {owner: 'pause', root, back: () => carry.click()})
    carry.focus({preventScroll: true})
  }
  function apply(id) {
    changed(id)
    const root = hud.panel.querySelector('.tr-page')
    if (root) dress(root, settings, still)
  }
  return {
    show(note) {
      open = true
      main(note)
    },
    close() {
      if (!open) return
      open = false
      input.menu(false, {owner: 'pause'})
    },
    /** Start on the gamepad carries on. */
    carryOn: () => hud.panel.querySelector('[data-do=begin]')?.click(),
    get open() {
      return open
    },
  }
}
