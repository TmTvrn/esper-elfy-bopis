// The page's dialogs: one open at a time, and keys pressed in one stay in it.
import {element} from './html.mjs'

export const releasePointer = () => {
  if (document.pointerLockElement) document.exitPointerLock()
}
/** A walk's mouse capture can land just after a dialog has opened; give the mouse back when it does. */
export const keepPointerFree = d =>
  document.addEventListener('pointerlockchange', () => {
    if (d.open) releasePointer()
  })

/** closePanels: what else must close when a dialog opens. */
export function createDialogs({closePanels}) {
  function dialog(id, label) {
    const d = element('dialog', {id, 'aria-label': label, class: 'glass'})
    document.body.append(d)
    d.addEventListener('click', e => {
      if (e.target === d || e.target.closest('[data-close]')) d.close()
    })
    // keys pressed in a dialog stay there, so WASD does not walk the park behind it
    d.addEventListener('keydown', e => {
      e.stopPropagation()
      if (id === 'map' && e.code === 'KeyM' && !e.repeat) d.close()
    })
    return d
  }
  const shut = () => {
    for (const d of document.querySelectorAll('dialog[open]')) d.close()
    closePanels()
  }
  const busy = () => !!document.querySelector('dialog[open]')
  const show = d => {
    shut()
    d.showModal()
  }
  return {dialog, shut, busy, show}
}
