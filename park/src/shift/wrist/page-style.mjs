// One page of glass over everything, as tall as what is on it: the settings and the keys.
import {addCss} from './kit.mjs'

// Words begin at --edge in the heading, the lines and the buttons; the glass of a lit line reaches --inset further out.
const css = `
.dw-page{--edge:var(--s-40);background:var(--veil);display:grid;justify-items:center;align-content:start;padding:max(var(--off),6vh) max(var(--off-side),env(safe-area-inset-right)) max(var(--off),env(safe-area-inset-bottom)) max(var(--off-side),env(safe-area-inset-left))}
.dw-page>.box{width:min(max(700px,calc(880*var(--u))),100%);max-height:calc(100dvh - max(var(--off),6vh) - var(--off));display:flex;flex-direction:column;animation:dwin var(--open) both}
.dw-page .dw-pane{flex:0 1 auto;min-height:0;display:flex;flex-direction:column;padding:var(--s-20) var(--edge) var(--s-24)}
.dw-page .dw-scroll{flex:0 1 auto;min-height:0;margin-inline:calc(-1*var(--inset) - var(--s-6))}
.dw-page .dw-actions{margin-top:var(--s-16);justify-content:space-between;align-items:center}`
export const addPageCss = () => addCss('dw-page-css', css)
