// What people say while you work. At most two voices speak at a time: a lesson and the loudspeaker count, and while the
// loudspeaker talks nobody else does. The others wait their turn; one that waited too long, or was talked over, is only the
// little face of who said it. A question keeps its face until it is answered. Nothing is lost: the cuff keeps every message.
// What answers your own hand stands beside it, under the prompt.
import {make, dress, icon, whoFace} from './kit.mjs'
import {taps} from './taps.mjs'
import {PILL} from './glance-glass.mjs'

const STAY = [5, 9], // seconds a bubble is up: at least, and at most
  LETTERS = 13, // read in a second, by somebody who is also pushing a cart
  ANSWER = 4, // seconds for what you just did
  WARNING = 8, // and for something that went wrong
  READ = 3, // at least this long before another may take its place
  WAIT = 14, // after this a waiting message is only a face
  VOICES = 2,
  SHORT = 520, // pixels of height: one voice less
  DOTS = 3,
  FAST = 2.2, // at this speed the middle of the picture belongs to the road
  LOOK_EVERY = 0.2
/** Longer words stay longer. */
export const staysFor = text => Math.min(STAY[1], Math.max(STAY[0], 2.5 + text.length / LETTERS))
const TONE = {warn: 't-alarm', bad: 't-alarm', good: 't-good', flash: 't-frost'}

/** face(id): the picture of a colleague, if there is one. */
export function createNotes({keyFor, face, raise}) {
  const dots = make('div', 'dots'),
    el = make('div', 'notes', dots),
    answer = make('div', 'answer'),
    said = make('span')
  answer.append(said)
  dress(answer, {shape: PILL, lift: 2})
  for (const e of [el, answer]) e.setAttribute('role', 'status')
  let up = [], // bubbles, the oldest first: {node, left, age, who}
    faces = [],
    queue = [],
    open = null, // the questions nobody has answered yet
    speed = 0,
    look = 0,
    quiet = 0
  const beside = q => el.closest('.dw-glance')?.querySelector(q)
  /** How many bubbles there is room for now. */
  function room() {
    if (beside('.banner-at>:not([hidden],.out)')) return 0
    const small = innerHeight < SHORT || beside('.dw-places')?.parentNode.classList.contains('touch')
    return Math.max(0, VOICES - (beside('.lesson.on') ? 1 : 0) - (small ? 1 : 0))
  }
  const asking = n => n.asks != null && (open ? open.has(n.asks) : true)
  function fade(n) {
    n.node.classList.remove('on')
    n.node.classList.add('gone')
    setTimeout(() => n.node.remove(), 220)
  }
  function wear(n) {
    n.node.className = `note ${n.cls} ${TONE[n.tone] || ''} ${n.node.classList.contains('taps') ? 'taps' : ''}`
    dress(n.node, {shape: PILL, lift: 2})
  }
  function show(n) {
    wear(n)
    el.append(n.node)
    requestAnimationFrame(() => n.node.classList.add('on'))
    n.age = 0
    up.push(n)
  }
  function toFace(n) {
    if (!n.who) return n.node.parentNode && fade(n)
    if (!n.node.classList.contains('note')) wear(n)
    n.node.classList.add('dot', 'on')
    n.node.classList.toggle('asks', n.asks != null)
    n.left = STAY[0]
    dots.append(n.node)
    faces.push(n)
    // A question is the last to go.
    if (faces.length > DOTS) fade(faces.splice(Math.max(0, faces.findIndex(f => !asking(f))), 1)[0])
  }
  function say(n) {
    if (n.node.querySelector('.dw-key')) taps(n.node, raise)
    if (!n.now) return queue.push({...n, waited: 0})
    show(n)
    turns()
  }
  function turns() {
    const most = room()
    // What answers your own hand is shown at once and pushes the oldest aside.
    while (up.length > Math.max(most, up.at(-1)?.now ? 1 : 0)) toFace(up.shift())
    if (!queue.length || !most) return
    if (up.length === most && up[0].age < READ) return
    if (up.length === most) toFace(up.shift())
    show(queue.shift())
  }
  /** One line under the prompt; the same line again only stays longer. */
  function reply(text, tone) {
    said.textContent = text
    answer.classList.toggle('t-alarm', TONE[tone] === 't-alarm')
    answer.classList.toggle('t-good', TONE[tone] === 't-good')
    answer.classList.add('on')
    quiet = TONE[tone] === 't-alarm' ? WARNING : ANSWER
  }
  return {
    el,
    answer,
    read(v) {
      speed = v.drive.speed
      if (v.messages?.some(m => m.id != null) || open) open = new Set(v.messages.filter(m => m.reply).map(m => m.id))
    },
    event(e) {
      if (e.kind === 'message')
        say({
          node: make('div', '', [
            whoFace(e.name || e.from || '?', face?.(e.from)),
            make('div', 'said', [
              e.from && make('small', '', e.name || e.from),
              make('p', '', e.text),
              e.reply?.length && make('div', 'hint', [make('span', 'dw-key', keyFor('cuff')), 'Answer']),
            ]),
          ]),
          left: staysFor(e.text),
          cls: 'voice',
          who: e.from || '?',
          asks: e.reply?.length ? (e.id ?? 0) : null,
        })
      if (e.kind === 'say' || (!e.kind && e.text && !/^(ride|arrive|end|beep|task|tap|scan)$/.test(e.tone || ''))) {
        if (speed < FAST) return reply(e.text, e.tone)
        say({
          node: make('div', '', make('p', '', e.text)),
          left: TONE[e.tone] === 't-alarm' ? WARNING : ANSWER,
          cls: 'plain',
          tone: e.tone,
          now: true,
        })
      }
      if (e.kind === 'flash') {
        const o = e.order || {},
          n = o.lines?.length || 1
        say({
          node: make('div', '', [
            {html: icon('flash')},
            make('div', '', [
              make('b', '', `Flash order: ${o.guest || 'a guest'}`),
              make('p', '', `${n} ${n > 1 ? 'things' : 'thing'}, double pay`),
            ]),
            make('span', 'dw-key', keyFor('cuff')),
          ]),
          left: WARNING,
          cls: 'flash',
          tone: 'flash',
          now: true,
        })
      }
    },
    frame(dt) {
      if (quiet > 0 && ((quiet -= dt) <= 0 || speed > FAST)) {
        answer.classList.remove('on')
        quiet = 0
      }
      const live = n => ((n.age += dt), (n.left -= dt) > 0 || (fade(n), false))
      // A question that was not answered in time shrinks to its face; the face waits.
      for (const n of up.filter(n => n.left <= dt && asking(n))) {
        up.splice(up.indexOf(n), 1)
        toFace(n)
      }
      up = up.filter(live)
      faces = faces.filter(n => asking(n) || live(n))
      if ((look -= dt) > 0) return
      look = LOOK_EVERY
      for (const n of queue) n.waited += LOOK_EVERY
      const late = queue.filter(n => n.waited > WAIT)
      queue = queue.filter(n => n.waited <= WAIT)
      late.forEach(toFace)
      turns()
    },
  }
}
