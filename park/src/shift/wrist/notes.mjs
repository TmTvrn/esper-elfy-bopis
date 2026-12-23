// What people say while you work: a bubble that comes, waits and goes. A flash order comes louder. The newest two are read out in full;
// an older one draws in to the face that said it. It never needs an answer here; the cuff keeps everything.
import {make, dress, icon, whoFace} from './kit.mjs'

const STAY = 6.5, // seconds
  MOST = 2, // bubbles in full; one on a small screen
  SHORT = 520, // pixels of height
  DOTS = 3
/** face(id): the picture of a colleague, if there is one. */
export function createNotes({keyFor, face}) {
  const dots = make('div', 'dots'),
    el = make('div', 'notes', dots),
    up = []
  el.setAttribute('role', 'status')
  function add(node, stay, cls) {
    node.className = 'note ' + cls
    dress(node, {shape: cls === 'flash' ? 'pod' : 'dropRight'})
    el.append(node)
    requestAnimationFrame(() => node.classList.add('on'))
    up.push({node, left: stay})
    const most = el.closest('.touch') || innerHeight < SHORT ? 1 : MOST
    for (const old of up.slice(0, -most))
      if (old.node.parentNode !== dots)
        if (old.node.querySelector('.dw-who')) {
          old.node.classList.add('dot')
          dots.append(old.node)
        } else go(old)
    if (dots.children.length > DOTS) go(up.find(n => n.node === dots.firstChild))
  }
  const go = n => {
    if (up.includes(n)) up.splice(up.indexOf(n), 1)
    n.node.classList.remove('on')
    n.node.classList.add('gone')
    setTimeout(() => n.node.remove(), 220)
  }
  return {
    el,
    event(e) {
      if (e.kind === 'message')
        add(
          make('div', '', [
            whoFace(e.name || e.from || '?', face?.(e.from)),
            make('div', 'said', [
              e.from && make('small', '', e.name || e.from),
              make('p', '', e.text),
              e.reply?.length && make('div', 'hint', [make('span', 'dw-key', keyFor('cuff')), ' answer']),
            ]),
          ]),
          STAY,
          'talk',
        )
      if (e.kind === 'say' || (!e.kind && e.text && !/^(ride|arrive|end|beep|task|tap|scan)$/.test(e.tone || '')))
        add(make('div', '', make('p', '', e.text)), 3.6, 'plain ' + (e.tone || ''))
      if (e.kind === 'flash') {
        const o = e.order || {},
          n = o.lines?.length || 1
        add(
          make('div', '', [
            {html: icon('flash')},
            make('div', '', [
              make('b', '', `Flash order: ${o.guest || 'a guest'}`),
              make('p', '', `${n} ${n > 1 ? 'things' : 'thing'}, double pay`),
            ]),
            make('span', 'dw-key', keyFor('cuff')),
          ]),
          8,
          'flash',
        )
      }
    },
    frame(dt) {
      for (const n of [...up]) if ((n.left -= dt) <= 0) go(n)
    },
  }
}
