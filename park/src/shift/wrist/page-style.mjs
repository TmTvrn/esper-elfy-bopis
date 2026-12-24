// One page of glass over everything, as tall as what is on it: the settings and the keys.
// .dw-page lays it out. .dw-page.wet also wears the thick wet glass that page-glass.mjs paints, and the pieces that belong to it.
import {addCss} from './kit.mjs'
import {skyCss} from './page-sky.mjs'
import {piecesCss} from './page-pieces.mjs'

// Words begin at --edge in the heading, the lines and the buttons; the glass of a lit line reaches --inset further out.
const css = `
.dw-page{--edge:var(--s-40);background:var(--veil);display:grid;justify-items:center;align-content:start;padding:max(var(--off),6vh) max(var(--off-side),env(safe-area-inset-right)) max(var(--off),env(safe-area-inset-bottom)) max(var(--off-side),env(safe-area-inset-left))}
.dw-page>.box{width:min(max(700px,calc(880*var(--u))),100%);max-height:calc(100dvh - max(var(--off),6vh) - var(--off));display:flex;flex-direction:column;animation:dwin var(--open) both}
.dw-page .dw-pane{flex:0 1 auto;min-height:0;display:flex;flex-direction:column;padding:var(--s-20) var(--edge) var(--s-24)}
.dw-page .dw-scroll{flex:0 1 auto;min-height:0;margin-inline:calc(-1*var(--inset) - var(--s-6))}
.dw-page .dw-actions{margin-top:var(--s-16);justify-content:space-between;align-items:center}
/* What the wet glass is made of. The gold of its edge is light, not a sign: nothing here is filled with amber. */
.dw-page{--steel:color-mix(in srgb,var(--line) 66%,#8db4c6);--gilt:var(--rim-b);--gilt-low:var(--rim-b);--gilt-a:#fff} /* page-glass.mjs sets the last three for the hour */
.dw-page.wet{background:none}
.dw-page.wet>.box{margin-top:calc(-7*var(--u));position:relative;isolation:isolate;--edge:var(--s-48);width:min(max(700px,calc(904*var(--u))),100%)}
.page-glass{position:absolute;z-index:-1;pointer-events:none}
.dw-pane.painted>.dw-skin{display:none}
.dw-page.wet:not(.dw-night)>.box{--name:color-mix(in srgb,var(--ink) 45%,#1a0630);color:var(--name)}.dw-page.wet:not(.dw-night)>.box :is(.dw-dressed,b,.said,.value){color:var(--name)}
.dw-page.wet:not(.dw-night) .dw-pane{--dim:color-mix(in srgb,var(--ink) 62%,#1a0630)}
.dw-page.wet :is(.dw-tab:not([aria-selected=true]),.dw-button:not(.action,.danger))>.dw-skin .gf{stop-color:color-mix(in srgb,var(--b) 55%,var(--gilt-a));stop-opacity:.85}
/* tabs: buds of the same sap; the open one is a drop of bright water */
.dw-page.wet .dw-tab{font:var(--f-label);line-height:1;color:var(--ink);padding-inline:calc(var(--s-12) + var(--s-2));min-height:calc(max(40px,42*var(--u)))}
.dw-page.wet .dw-tab .dw-skin{opacity:1}
.dw-page.wet :is(.dw-tab,.dw-button:not(.action,.danger))>.dw-skin{--wall:1;filter:drop-shadow(0 0 calc(3*var(--u)) color-mix(in srgb,var(--gilt) 62%,transparent)) drop-shadow(0 calc(3*var(--u)) calc(3*var(--u)) color-mix(in srgb,var(--deep) 34%,transparent))}
.dw-page.wet :is(.dw-tab,.dw-button:not(.action,.danger))>.dw-skin .ra{stop-color:var(--gilt-a)}
.dw-page.wet :is(.dw-tab,.dw-button:not(.action,.danger))>.dw-skin .rm{stop-color:var(--gilt);stop-opacity:1}
.dw-page.wet :is(.dw-tab,.dw-button:not(.action,.danger))>.dw-skin .rb{stop-color:color-mix(in srgb,var(--gilt) 62%,var(--gilt-low))}
.dw-page.wet :is(.dw-tab,.dw-button:not(.action,.danger))>.dw-skin .rim{stroke-width:calc(2.6*var(--u))}
.dw-page.wet :is(.dw-tab,.dw-button)>.dw-skin .caustic{display:none}
.dw-page.wet :is(.dw-tab,.dw-button:not(.action,.danger))>.dw-skin .depth{stroke:var(--gilt);stroke-width:calc(15*var(--u));stroke-opacity:.26}
.dw-page.wet :is(.dw-tab,.dw-button:not(.action,.danger))>.dw-skin .wall{stroke:var(--gilt-a);stroke-width:calc(6.5*var(--u))}
.dw-page.wet .dw-tab[aria-selected=true]{--a:#c4fbff;--b:#5fe0f2;--c:#2fc9e6;--ink:#0b1f3c;--deep:#06384a;--gleam:.9;transform:translateY(calc(-7*var(--u))) scale(1.14);margin-inline:var(--s-8) var(--s-12)} /* own: bright water, at every hour */
.dw-page.wet .dw-tab[aria-selected=true]>.dw-skin{filter:drop-shadow(0 0 calc(6*var(--u)) #35d8f5b0)} /* own: as above */
.dw-page.wet .dw-tab[aria-selected=true]>.dw-skin .ga{stop-color:var(--a)}.dw-page.wet .dw-tab[aria-selected=true]>.dw-skin .gb{stop-color:var(--b)}
.dw-page.wet .dw-tab[aria-selected=true]>.dw-skin .rim{stroke:#0a7f9e;stroke-width:calc(2.4*var(--u))} /* own: as above */
.dw-page.wet .dw-tab[aria-selected=true]>.dw-skin .depth{stroke:#0b93b4;stroke-width:calc(13*var(--u));stroke-opacity:.72} /* own: as above */
.dw-page.wet .dw-tab[aria-selected=true]>.dw-skin .wall{stroke:#a9f8ff;stroke-width:calc(4.6*var(--u))} /* own: as above */
.dw-page.wet .dw-tab[aria-selected=true] .dw-skin .gleam{fill-opacity:.8}
/* lines */
.dw-page.wet .dw-lines{gap:0}
.dw-page.wet .dw-lines>*{padding-block:var(--s-6)}
.dw-page.wet .dw-lines :is(.dw-row,.dw-toggle,.dw-slider,.dw-pick){min-height:calc(max(56px,60*var(--u)))}
.dw-page.wet .dw-lines>*+*:before{top:-1px;height:2px;background:linear-gradient(color-mix(in srgb,var(--gilt) 62%,color-mix(in srgb,var(--deep) 40%,var(--b))) 50%,color-mix(in srgb,#fff 45%,transparent) 50%);opacity:1}
.dw-night.wet .dw-lines>*+*:before{background:linear-gradient(var(--rim-b) 50%,transparent 50%)!important;opacity:.6!important}
.dw-page.wet .dw-lines :is(b,.value){font:var(--f-title)}
.dw-page.wet .dw-lines .dw-dim{font:var(--f-body);line-height:1.15}.dw-page.wet .dw-lines b{line-height:1.12}
.dw-page.wet .dw-lines .said{font:var(--f-label);color:var(--ink)}
.dw-page.wet .dw-lines .dw-toggle{gap:var(--s-16)}
.dw-page.wet .dw-lines .ends{font:var(--f-body);color:var(--dim);line-height:1.2}
.dw-page.wet .dw-lines .dw-button{font:var(--f-label);min-height:calc(max(40px,46*var(--u)));padding-inline:var(--s-20)}
/* The ring says where you are; the browser's own line around a slider would show behind it. */
:where(.dw-page) .dw-slider:focus-visible{outline:none}
/* slider: glowing water in a tube, and a bead of it to hold */
.dw-page.wet .dw-slider .track{height:calc(max(30px,35*var(--u)));--bead:calc(max(27px,29*var(--u)))}
.dw-page.wet .dw-slider .dw-tube{inset:22% 0;overflow:visible;background:color-mix(in srgb,var(--well) 76%,transparent);box-shadow:inset 0 calc(2.5*var(--u)) calc(4*var(--u)) color-mix(in srgb,var(--deep) 42%,transparent),inset 0 0 0 calc(1.6*var(--u)) color-mix(in srgb,var(--steel) 66%,transparent),0 calc(1.6*var(--u)) 0 #ffffffb0}
.dw-page.wet .dw-slider .dw-tube:before{content:"";position:absolute;inset:0 auto 0 0;width:calc(var(--bead)/2 + (100% - var(--bead))*var(--p,0));border-radius:99px;box-shadow:0 0 calc(8*var(--u)) #2fd8f4c0,0 0 calc(2*var(--u)) #7ff3ff;background:
radial-gradient(circle at 13% 62%,#ffffffd0 0 calc(1.3*var(--u)),#fff0 calc(2*var(--u))),radial-gradient(circle at 34% 70%,#ffffffa0 0 calc(1*var(--u)),#fff0 calc(1.7*var(--u))),radial-gradient(circle at 62% 60%,#ffffffc0 0 calc(1.6*var(--u)),#fff0 calc(2.3*var(--u))),radial-gradient(circle at 80% 72%,#ffffff90 0 calc(.9*var(--u)),#fff0 calc(1.6*var(--u))),
linear-gradient(#fff0 8%,#ffffffd8 13% 21%,#ffffff20 34%,#fff0 62%,#b7fbff 84%,#ffffff60 92%),linear-gradient(90deg,#12b9da,#35d6ee 40%,#19c6e4)} /* own: the water in it */
.dw-page.wet .dw-slider .dw-tube:after{content:"";position:absolute;inset:0;border-radius:99px;box-shadow:inset 0 0 0 calc(1.5*var(--u)) #0f8fae;clip-path:inset(0 calc(100% - var(--bead)/2 - (100% - var(--bead))*var(--p,0)) 0 0)} /* own: as above */
.dw-page.wet .dw-slider .dw-tube>i{display:none}
.dw-page.wet .dw-slider .bead>.dw-skin{display:none}
.dw-page.wet .dw-slider .bead{border-radius:50%;background:radial-gradient(circle at 36% 26%,#fff 0 9%,#fff0 17%),radial-gradient(circle at 70% 76%,#fff 0 4%,#fff0 9%),radial-gradient(circle at 60% 90%,#e4ffffd8,#fff0 36%),radial-gradient(circle at 40% 32%,#e6faff,#a3e0f4 40%,#58b9db 76%,#2787ad);box-shadow:0 0 0 calc(1.8*var(--u)) #1d86a6,0 0 0 calc(3*var(--u)) #a6f3ffd0,0 calc(4*var(--u)) calc(6*var(--u)) calc(2*var(--u)) color-mix(in srgb,var(--deep) 42%,transparent),inset 0 0 calc(5*var(--u)) #ffffff90} /* own: as above */
.dw-page.wet .dw-slider .usual{height:16%;top:-2%;width:3px;opacity:.85}
@container (min-width:34em){.dw-page.wet .dw-lines .dw-slider{grid-template-columns:minmax(0,1fr) calc(max(200px,268*var(--u))) 3.2em;min-height:calc(max(60px,66*var(--u)));row-gap:var(--s-2)}.dw-page.wet .dw-lines .dw-slider>.value{justify-self:end}}
/* the great button at the foot */
.dw-page.wet .dw-actions .dw-icon circle{display:none}
.dw-page.wet .dw-actions{margin-top:var(--s-6)}
.dw-page.wet .dw-actions .dw-button{font:var(--f-title);padding:var(--s-12) var(--s-24) calc(var(--s-12) + var(--sink));gap:var(--s-12)}
.dw-page.dw-strong{--steel:var(--ink)}
.dw-page.dw-strong .dw-pane{--dim:var(--ink)}
@media(max-height:520px){.dw-page.wet .dw-lines :is(b,.value){font:var(--f-label)}.dw-page.wet .dw-lines>*{padding-block:var(--s-8)}.dw-page.wet .dw-actions .dw-button{font:var(--f-label);padding-block:var(--s-8)}.dw-page.wet .dw-tab{font:var(--f-small)}.dw-page.wet .dw-pane{padding-top:var(--s-16)}}
${piecesCss}${skyCss}`
export const addPageCss = () => addCss('dw-page-css', css)
