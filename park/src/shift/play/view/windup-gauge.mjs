// The spring's gauge on glass: whose turn it is, how tight it is wound, and one button.
import {meter, addCss} from '../../wrist/kit.mjs'
import {createGlass, words, make} from './glass.mjs'

const CSS = `
.pl-gauge{position:relative;width:min(calc(380*var(--u)),76vw)}
.pl-gauge .dw-meter{width:100%}
.pl-gauge s{position:absolute;top:25%;bottom:25%;width:2px;background:var(--rim-b);opacity:.6}
.pl-gauge.strain{animation:pl-shake .12s linear infinite}
`
export function createWindupGauge(press) {
  addCss('pl-gauge-css', CSS)
  const title = make('h3'),
    spring = meter({tone: 'sap', label: 'How tight the spring is'}),
    marks = [25, 50, 75].map(p => Object.assign(make('s'), {style: `left:${p}%`})),
    gauge = make('div', 'pl-gauge', [spring, ...marks]),
    glass = createGlass({where: 'low', inside: [title, gauge], word: 'Wind', key: 'E', press})
  return {
    /** v: {title, tension 0..1, winding, can, key} */
    set({title: text, tension, winding, can, key}) {
      words(title, text)
      spring.dw.set(tension, tension >= 1 ? 'alarm' : 'sap')
      gauge.classList.toggle('strain', winding && tension >= 1)
      glass.button({word: winding ? 'Let go' : 'Wind', key, off: !can})
    },
    show: on => void (glass.root.hidden = !on),
    remove: glass.remove,
  }
}
