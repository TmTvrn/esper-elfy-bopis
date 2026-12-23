// What a run or a round came to, on the plate all break games share: the big number, what it means, why, a stamp, again or done.
import {createSurface, pane, make, button, badge, addCss} from '../../wrist/kit.mjs'
import {addPlayStyle} from './play-style.mjs'

const CSS = `
.pl-layer.result{z-index:var(--l-screen)}
.result .pl-plate{min-width:calc(400*var(--u));gap:var(--s-4);animation:dwin var(--open) both}
.result .means{font:var(--f-title)}
.result .stamp{rotate:-5deg;font:var(--f-title);margin-top:var(--s-12);padding:var(--s-8) var(--s-20);animation:pl-lit var(--jelly) var(--slow) both}
`
export function createEndCard(on) {
  let root = null
  const gone = () => {
    root?.dw.end()
    root = null
  }
  const choice = (label, key, tone, word) => {
    const b = button({label, key, tone, press: () => on(word)})
    b.addEventListener('pointerdown', e => e.preventDefault()) // the key is handled once, by the break
    b.tabIndex = -1
    return b
  }
  return {
    /** v: null, or {title, big, unit, lines:[], seal, again, done}: the first line says what the number means; again and done are the keys. */
    set(v) {
      gone()
      if (!v) return
      root = createSurface({cls: 'pl-layer result'})
      addPlayStyle()
      addCss('pl-result-css', CSS)
      const [means, ...why] = v.lines
      root.append(
        pane(
          [
            make('h2', '', v.title),
            make('div', 'big', [make('span', '', v.big), v.unit && make('span', 'unit', v.unit)]),
            means && make('div', 'means', means),
            why.map(line => make('p', 'dw-dim', line)),
            v.seal && badge(v.seal, 'sap stamp', 'star'),
            make('div', 'do', [choice('Again', v.again, 'action', 'again'), choice('Done', v.done, 'plain', 'done')]),
          ],
          'pl-plate',
        ),
      )
    },
    remove: gone,
  }
}
