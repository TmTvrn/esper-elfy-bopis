// The card a lesson is written on: who says it, one sentence, one key. It is a pod of the wrist's glass, in the lesson's own place.
import {addCss, dress, make, place, whoFace} from '../wrist/kit.mjs'

const CSS = `
.dw-glance .lesson{flex:none;box-sizing:border-box;width:var(--side,calc(300*var(--u)));max-width:100%;display:flex;align-items:center;gap:var(--s-12);padding:var(--s-8) var(--s-20) calc(var(--s-12) + var(--sink)) var(--s-12);opacity:0;transform:translateX(calc(-24*var(--u))) scale(.9);transform-origin:0 50%;transition:transform var(--pop),opacity var(--fade)}
.dw-glance .lesson.on{opacity:1;transform:none}.dw-glance .lesson:not(.on){position:absolute;visibility:hidden}
.lesson .dw-lesson-in{display:contents}
.lesson .dw-who{width:calc(48*var(--u));height:calc(48*var(--u));margin:0 var(--s-4)}.lesson .words{flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:var(--s-8)}
.dew .lesson small{display:block}.lesson p{grid-column:1/3;text-wrap:balance;font:var(--f-small);margin:var(--s-2) 0 0}.lesson.done small{display:none}
.lesson .press{display:flex;align-items:center;gap:var(--s-8);grid-row:1;grid-column:2;font:var(--f-small)}.lesson.done .press{grid-column:1/3}
.dw-glance:not([data-loud]) .lesson:not(.done) .dw-key{animation:dwpress 1.5s ease-in-out infinite}
@keyframes dwpress{0%,68%,100%{transform:none}80%{transform:translateY(calc(3*var(--u))) scale(.94)}}
.dw-glance.touch .lesson{width:max-content;padding-block:var(--s-8) calc(var(--s-8) + var(--sink))}
.dw-glance.touch .lesson .words{column-gap:var(--s-16)}.dw-glance.touch .lesson p{grid-column:1}.dw-glance.touch .lesson .press{grid-column:2;grid-row:1/3}
`
/** label(action): what to press. face(id): the picture of a colleague, if there is one. */
export function createLessonCard({label, face}) {
  addCss('dw-lesson-css', CSS)
  const el = make('div', 'lesson')
  el.setAttribute('role', 'status')
  dress(el, {shape: 'pod', lift: 2})
  const inside = make('div', 'dw-lesson-in')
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
          make('div', 'words', [make('small', '', lesson.say), press, make('p', '', lesson.text)]),
        )
        key()
      }
      if (done && press.childNodes.length < 2) press.append('Got it!')
      press?.classList.toggle('told', !!done)
      el.classList.toggle('done', !!done)
      el.classList.toggle('t-good', !!done)
      el.classList.toggle('on', !!lesson)
      if (!lesson) shown = null
    },
    refresh: key,
    remove: leave,
  }
}
