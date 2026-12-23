// The card a lesson is written on: who says it, one sentence, one key. It is a pod of the wrist's glass, in the lesson's own place.
import {dress, make, place, whoFace} from '../wrist/kit.mjs'

/** label(action): what to press. face(id): the picture of a colleague, if there is one. */
export function createLessonCard({label, face}) {
  const el = make('div', 'lesson')
  el.setAttribute('role', 'status')
  dress(el, {shape: 'pod'})
  const inside = make('div', 'dw-lesson-in')
  inside.style.display = 'contents'
  el.append(inside)
  const leave = place('lesson', el)
  let shown = null,
    cap = null,
    press = null

  function key() {
    const text = shown && label(shown.action)
    if (cap && cap.textContent !== text) cap.textContent = text
  }
  return {
    show(lesson, done) {
      if (lesson && lesson !== shown) {
        shown = lesson
        cap = make('span', 'dw-key')
        press = make('div', 'press', cap)
        inside.replaceChildren(
          whoFace(lesson.who, face?.(lesson.who.toLowerCase())),
          make('div', 'words', [make('small', '', lesson.say), make('p', '', lesson.text), press]),
        )
        key()
      }
      if (done && press.childNodes.length < 2) press.append('Got it!')
      press?.classList.toggle('told', !!done)
      el.classList.toggle('done', !!done)
      el.classList.toggle('on', !!lesson)
      if (!lesson) shown = null
    },
    refresh: key,
    remove: leave,
  }
}
