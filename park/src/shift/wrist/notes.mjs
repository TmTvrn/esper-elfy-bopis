// What people say while you work. At most two voices speak at a time: a lesson and the loudspeaker count, and while the
// loudspeaker talks nobody else does. The others wait their turn; one that waited too long, or was talked over, is only the
// little face of who said it. Nothing is lost: the cuff keeps every message.
import {make, dress, icon, whoFace} from './kit.mjs'
import {taps} from './taps.mjs'

const STAY = 6.5, // seconds a bubble is up
  READ = 3, // at least this long before another may take its place
  WAIT = 14, // after this a waiting message is only a face
  VOICES = 2,
  SHORT = 520, // pixels of height: one voice less
  DOTS = 3,
  LOOK_EVERY = 0.2
/** face(id): the picture of a colleague, if there is one. */
export function createNotes({keyFor, face, raise}) {
  const dots = make('div', 'dots'),
    el = make('div', 'notes', dots)
  el.setAttribute('role', 'status')
  let up = [], // bubbles, the oldest first: {node, left, age, who}
    faces = [],
    queue = [],
    look = 0
  const beside = q => el.closest('.dw-glance')?.querySelector(q)
  /** How many bubbles there is room for now. */
  function room() {
    if (beside('.banner-at>:not([hidden],.out)')) return 0
    const small = innerHeight < SHORT || beside('.dw-places')?.parentNode.classList.contains('touch')
    return Math.max(0, VOICES - (beside('.lesson.on') ? 1 : 0) - (small ? 1 : 0))
  }
  function fade(n) {
    n.node.classList.remove('on')
    n.node.classList.add('gone')
    setTimeout(() => n.node.remove(), 220)
  }
  function show(n) {
    n.node.className = `note ${n.cls}${n.node.classList.contains('taps') ? ' taps' : ''}`
    dress(n.node, {shape: n.cls === 'flash' ? 'pod' : 'dropRight'})
    el.append(n.node)
    requestAnimationFrame(() => n.node.classList.add('on'))
    n.age = 0
    up.push(n)
  }
  function toFace(n) {
    if (!n.who) return n.node.parentNode && fade(n)
    if (!n.node.classList.contains('note')) {
      n.node.className = `note ${n.cls}${n.node.classList.contains('taps') ? ' taps' : ''}`
      dress(n.node, {shape: 'dropRight'})
    }
    n.node.classList.add('dot', 'on')
    n.left = STAY
    dots.append(n.node)
    faces.push(n)
    if (faces.length > DOTS) fade(faces.shift())
  }
  const say = n => (n.node.querySelector('.dw-key') && taps(n.node, raise), n.now ? (show(n), turns()) : queue.push({...n, waited: 0}))
  function turns() {
    const most = room()
    // What answers your own hand is shown at once and pushes the oldest aside.
    while (up.length > Math.max(most, up.at(-1)?.now ? 1 : 0)) toFace(up.shift())
    if (!queue.length || !most) return
    if (up.length === most && up[0].age < READ) return
    if (up.length === most) toFace(up.shift())
    show(queue.shift())
  }
  return {
    el,
    event(e) {
      if (e.kind === 'message')
        say({
          node: make('div', '', [
            whoFace(e.name || e.from || '?', face?.(e.from)),
            make('div', 'said', [
              e.from && make('small', '', e.name || e.from),
              make('p', '', e.text),
              e.reply?.length && make('div', 'hint', [make('span', 'dw-key', keyFor('cuff')), ' answer']),
            ]),
          ]),
          left: STAY,
          cls: 'talk',
          who: e.from || '?',
        })
      if (e.kind === 'say' || (!e.kind && e.text && !/^(ride|arrive|end|beep|task|tap|scan)$/.test(e.tone || '')))
        say({node: make('div', '', make('p', '', e.text)), left: 3.6, cls: 'plain ' + (e.tone || ''), now: true})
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
          left: 8,
          cls: 'flash',
          now: true,
        })
      }
    },
    frame(dt) {
      const live = n => ((n.age += dt), (n.left -= dt) > 0 || (fade(n), false))
      up = up.filter(live)
      faces = faces.filter(live)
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
