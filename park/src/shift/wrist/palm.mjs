// What is in your hand, and what you are asked to choose from. Both sit low in the middle, where the hands are.
import {make, dress, toy, icon, voice} from './kit.mjs'

const letters = codes => codes.map(c => `<b class="code">${c}</b>`).join('')
/** act(name, value) goes to the day. keyFor(action): what to press for it. */
export function createPalm({act, keyFor}) {
  const el = make('div', 'palm'),
    hand = make('div', 'hand'),
    ask = make('div', 'ask', [make('b', 'title'), make('div', 'options')]),
    title = ask.firstChild,
    options = ask.lastChild
  dress(hand, {shape: 'pod', lift: 2})
  el.append(ask, hand)
  let held = '',
    asked = ''
  return {
    el,
    read(v) {
      const h = v.hand,
        c = v.choice,
        now = h ? [h.kind, h.key, h.scanned, h.right, h.codes].join() + keyFor('scan') : '',
        q = c ? c.title + c.options.map(o => o.label).join('|') : ''
      if (now !== held) {
        held = now
        hand.classList.toggle('on', !!h)
        if (h) {
          const words =
            h.kind === 'bags'
              ? make('div', '', {html: `<small>${h.codes.length > 1 ? 'Bags' : 'Bag'} for</small><div class="codes">${letters(h.codes)}</div>`})
              : make('div', '', [
                  make('b', '', h.name),
                  make(
                    'small',
                    '',
                    h.scanned
                      ? h.right
                        ? 'Scanned. It belongs to you'
                        : 'Not on any of your lists'
                      : [make('span', 'dw-key', keyFor('scan')), 'Scan it'],
                  ),
                ])
          hand.querySelector('.in')?.remove()
          hand.append(make('div', 'in', [h.kind === 'bags' ? make('span', 'bag', {html: icon('orders')}) : toy(h.key), words]))
          hand.classList.toggle('t-good', h.right === true)
          hand.classList.toggle('t-alarm', h.right === false)
        }
      }
      if (q !== asked) {
        asked = q
        ask.classList.toggle('on', !!c)
        if (c) {
          title.textContent = c.title
          options.replaceChildren(
            ...c.options.slice(0, 4).map((o, i) => {
              const b = make('button', 'option', {html: `<span class="dw-key">${keyFor('choice' + (i + 1)) || i + 1}</span><span></span>`})
              b.type = 'button'
              b.lastChild.textContent = o.label
              b.style.setProperty('--i', i)
              b.addEventListener('click', () => {
                voice('tick')
                act('choose', i)
              })
              return b
            }),
          )
          for (const b of options.children) dress(b, {shape: i4(b), lift: 2})
        }
      }
    },
  }
}
/** Every option its own drop: the outer ones lean outward. */
const i4 = b => (b === b.parentNode.firstChild ? 'bean' : 'pod')
