// Words that name a key can be pressed themselves: a thumb goes where the eye is.
export function taps(el, press) {
  if (!press) return el
  el.classList.add('taps')
  el.addEventListener('pointerdown', e => {
    e.preventDefault()
    e.stopPropagation()
    press()
  })
  return el
}
