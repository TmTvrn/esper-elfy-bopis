// An order somebody wants you to take: a small bud over the shelf card with the key that opens the cuff. It shows while there is
// an order to take and a tote free for it.
import {taps} from './taps.mjs'
import {make, dress, icon} from './kit.mjs'

export function createOffers({keyFor, raise}) {
  const words = make('b'),
    key = make('span', 'dw-key'),
    el = make('div', 'offers', [{html: icon('orders')}, words, key])
  dress(el, {shape: 'bean'})
  taps(el, raise)
  let was = ''
  return {
    el,
    read(v) {
      const n = v.offers.length,
        full = v.orders.filter(o => o.tote >= 0).length >= 4,
        now = !n || full ? '' : `${n}|${keyFor('cuff')}|${n === 1 ? `${v.offers[0].guest} wants something` : `${n} new orders`}`
      if (now === was) return
      const more = +now.split('|')[0] > +was.split('|')[0]
      was = now
      el.classList.toggle('on', !!now)
      if (!now) return
      words.textContent = now.split('|')[2]
      key.textContent = keyFor('cuff')
      if (more)
        el.animate?.([{transform: 'scale(.86)'}, {transform: 'scale(1.06)'}, {transform: 'none'}], {duration: 340, easing: 'ease-out'})
    },
  }
}
