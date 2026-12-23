// The card a lesson is written on: who says it, one sentence, one key.
import {dress} from './style.mjs'

export function createLessonCard({settings, still, label}) {
  const el = document.createElement('div')
  el.setAttribute('role', 'status')
  el.className = 'tr-lesson'
  document.body.append(el)
  let shown = null

  function key() {
    const kbd = el.querySelector('kbd'),
      text = shown && label(shown.action)
    if (kbd && kbd.textContent !== text) kbd.textContent = text
  }
  return {
    show(lesson, done) {
      dress(el, settings, still)
      if (lesson && lesson !== shown) {
        shown = lesson
        el.dataset.who = lesson.who
        el.innerHTML = `<div class="who"><span class="face">${lesson.who[0]}</span>${lesson.who}</div><q>${lesson.say}</q><p>${lesson.text}</p><div class="tr-key"><kbd></kbd></div>`
        key()
      }
      el.classList.toggle('done', !!done)
      el.classList.toggle('on', !!lesson)
      if (!lesson) shown = null
    },
    refresh: key,
    remove: () => el.remove(),
  }
}
