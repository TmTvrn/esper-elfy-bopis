// The look of what training puts on the screen while you work: the thumb buttons and the few words at the top.
import {addCss} from '../wrist/kit.mjs'

// --k is one pixel of a thumb button. A finger does not grow with the window, so it is a real one on every phone, and larger only on large glass.
// For large text the words grow by a fifth and the disc by a little: more would reach the cars that arrive above.
const CSS = `
.tr-thumbs{position:fixed;inset:0;z-index:var(--l-thumbs);pointer-events:none;--k:max(1px,var(--u));--disc:min(var(--size,1),1.08);--words:min(var(--size,1),1.2);--body:.9}
.tr-thumbs .th{--d:66;position:absolute;width:calc(var(--d)*var(--k)*var(--disc));height:calc(var(--d)*var(--k)*var(--disc));right:calc((var(--x) - var(--d)/2)*var(--k)*var(--disc) + env(safe-area-inset-right));bottom:calc((var(--y) - var(--d)/2)*var(--k)*var(--disc) + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;font:600 calc(14*var(--k)*var(--words))/1 Elfy Name,system-ui,sans-serif /* own: words inside a disc grow with the disc */;transition:transform var(--press)}
.tr-thumbs .th .dw-icon{font-size:calc(21*var(--k)*var(--disc))} /* own: the picture belongs to the disc */
.tr-thumbs .small{--d:48;padding-bottom:calc(6*var(--k));font-size:calc(13*var(--k)*var(--words))} /* own: as above */
.tr-thumbs .small .dw-icon{font-size:calc(17*var(--k)*var(--disc))} /* own: as above */
.tr-thumbs .main{--d:72}
/* The thumb covers the button, so the light that answers it stands around the thumb. */
.tr-thumbs .th:before{content:"";position:absolute;inset:calc(-13*var(--k));border-radius:50%;background:radial-gradient(closest-side,transparent 70%,color-mix(in srgb,var(--focus-a) 85%,transparent) 76%,color-mix(in srgb,var(--focus) 80%,transparent) 84%,transparent);opacity:0;transform:scale(.72);transition:transform var(--jelly),opacity var(--slow)}
.tr-thumbs .down{transform:scale(.93)}.tr-thumbs .down:before{opacity:1;transform:none;transition:transform var(--jelly),opacity 0s}
.tr-note{padding:var(--s-8) var(--s-20) calc(var(--s-8) + var(--sink));width:max-content;max-width:88vw;text-align:center;font:var(--f-label)}
#shift.tr-day .pad .cartb{display:none!important}`

export const addStyle = () => addCss('training-css', CSS)
