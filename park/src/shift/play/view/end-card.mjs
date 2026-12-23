// What a run or a round came to, on the cuff's glass: the big number, a few words, a stamp, again or done.
import {createSurface, pane, make, button, badge, addCss} from '../../wrist/kit.mjs'

const CSS = `
.pl-result{position:fixed;inset:0;z-index:31;display:flex;align-items:center;justify-content:center;pointer-events:none}
.pl-result .dw-pane{width:auto;min-width:calc(360*var(--u));display:flex;flex-direction:column;align-items:center;gap:calc(6*var(--u));
  text-align:center;pointer-events:auto;padding:calc(18*var(--u)) calc(34*var(--u)) calc(22*var(--u))}
.pl-result .big{font:600 calc(60*var(--t))/1.05 Fredoka,system-ui;font-variant-numeric:tabular-nums}
.pl-result .stamp{rotate:-5deg;font-size:calc(18*var(--t))}
.pl-result .row{display:flex;gap:calc(12*var(--u));margin-top:calc(8*var(--u))}
.pl-result .dw-button{min-width:calc(140*var(--u));justify-content:center}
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
    /** v: null, or {title, big, lines:[], seal, again, done}: again and done are the keys. */
    set(v) {
      gone()
      if (!v) return
      addCss('pl-result-css', CSS)
      root = createSurface({cls: 'pl-result'})
      root.append(
        pane([
          make('h3', '', v.title),
          make('div', 'big', v.big),
          v.lines.map(line => make('div', '', line)),
          v.seal && badge(v.seal, 'sap stamp', 'star'),
          make('div', 'row', [choice('Again', v.again, 'action', 'again'), choice('Done', v.done, 'plain', 'done')]),
        ]),
      )
    },
    remove: gone,
  }
}
