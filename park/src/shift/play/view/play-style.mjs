// How a break looks, for all its games at once: one plate for the clock, the score and the result, and the words that are shouted.
// The slip lies among the cuff's places; everything else stands on a surface of its own.
import {addCss} from '../../wrist/kit.mjs'

const CSS = `
.pl-layer{position:fixed;inset:0;z-index:var(--l-cuff);display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;
  padding:var(--s-16) calc(var(--s-16) + env(safe-area-inset-right)) calc(var(--s-16) + env(safe-area-inset-bottom)) calc(var(--s-16) + env(safe-area-inset-left))}
.pl-layer.top{justify-content:flex-start;gap:var(--s-16)}
.pl-layer.low{justify-content:flex-end;padding-bottom:var(--s-32)}
/* the one plate: what it is, the number, what belongs to it, what to do */
.pl-plate{display:flex;flex-direction:column;align-items:center;gap:var(--s-8);padding:var(--s-20) var(--s-32) var(--s-24);max-width:100%;text-align:center;pointer-events:auto}
.pl-plate h2{font:var(--f-title)}
.pl-plate .big,.pl-plate .big .dw-num{font:var(--f-giant);line-height:1.05;font-variant-numeric:tabular-nums}
.pl-plate .big{display:flex;justify-content:center;align-items:baseline;gap:var(--s-6)}
.pl-plate .unit{font:var(--f-title)}
.pl-plate .dw-button{min-width:calc(150*var(--u))}
.pl-plate .do{display:flex;gap:var(--s-16);margin-top:var(--s-16);white-space:nowrap}
/* the slip of the break */
.pl-slip{width:max(calc(344*var(--u)),calc(240*var(--t) + 84px));margin-right:var(--s-16);padding:var(--s-20) var(--s-16) var(--s-16);pointer-events:auto}
.pl-slip .head{display:flex;justify-content:space-between;align-items:center;padding:0 var(--s-12)}
.pl-slip .head h3{font:var(--f-title)}
.pl-slip .clock{padding:var(--s-2) var(--s-12);margin-right:calc(-1*var(--s-12))}
.pl-slip .clock:not(.bold)>.dw-skin{opacity:0}
.pl-slip .clock .dw-num{font:var(--f-head);line-height:1.1}
.pl-slip .dw-meter{margin:var(--s-8) var(--s-12) var(--s-12)}
.pl-slip .dw-list{gap:var(--s-8)}
.pl-slip .dw-row{padding-inline:var(--s-12);min-height:calc(max(var(--touch),54*var(--u)))}
.pl-slip .dw-row .end{display:grid;grid-template-columns:auto auto auto;align-items:baseline;column-gap:var(--s-4)}
.pl-slip .dw-row .end small{grid-column:3;text-align:left}
/* the line below the name has the whole width; the best result stands beside the name */
.pl-slip .dw-row{position:relative}
.pl-slip .dw-row .end{position:absolute;right:var(--s-12);top:var(--s-8)}
.pl-slip .heading{text-align:right;font:var(--f-note);color:var(--dim);margin:calc(-1*var(--s-4)) var(--s-12) var(--s-4)}
.pl-slip .leave{margin-top:var(--s-16)}
.pl-slip .dw-row .end b{grid-column:2}
.pl-slip .dw-row .end .dw-icon{grid-column:1;width:1.2em;height:1.2em;vertical-align:0;align-self:center}
.pl-say{display:flex;align-items:center;gap:var(--s-8);font:var(--f-label);white-space:nowrap}
/* the start: three drops that fill */
.pl-lights{display:flex;gap:var(--s-16);padding:var(--s-16) var(--s-24)}
.pl-lights i{width:calc(36*var(--u));height:calc(36*var(--u));border-radius:50%;background:var(--well);box-shadow:inset 0 0 0 2px var(--rim-b)}
.pl-lights i.on{background:var(--sap);box-shadow:inset 0 0 0 2px #fff,0 0 calc(18*var(--u)) var(--sap);animation:pl-lit var(--jelly)}
.pl-flash{position:absolute;left:0;right:0;top:31%;text-align:center;font:var(--f-giant);color:#fff;-webkit-text-stroke:calc(6*var(--u)) var(--deep);paint-order:stroke fill;animation:pl-shout .9s ease-out forwards} /* own: as long as a word takes to read */
.pl-fade{position:absolute;inset:0;background:var(--a);animation:pl-fade .45s ease-out forwards} /* own: the blink of being taken somewhere */
@keyframes pl-lit{from{scale:1.35}}
@keyframes pl-shout{0%{opacity:0;scale:1.5}18%{opacity:1;scale:1}75%{opacity:1}100%{opacity:0}}
@keyframes pl-fade{from{opacity:.85}to{opacity:0}}
@media (max-height:500px){.pl-plate .big,.pl-plate .big .dw-num{font:var(--f-sign)}.pl-slip .dw-key,.pl-slip .dw-row .dw-dim{display:none}.pl-slip .dw-row .end{position:static;grid-template-columns:auto auto auto}.pl-slip .dw-row .end small.points{display:none}.pl-slip{padding-inline:var(--s-12)}.pl-slip .dw-row{padding-inline:var(--s-16);gap:var(--s-4)}.pl-slip{width:max(calc(312*var(--u)),calc(150*var(--t) + 76px))}.pl-slip .head{padding:0 var(--s-16)}.pl-slip .heading{margin-inline:var(--s-16)}.pl-slip .leave{margin-top:var(--s-12)}
.pl-slip .head h3{font:var(--f-label)}.pl-slip .clock .dw-num{font:var(--f-title)}.pl-slip .dw-list{gap:var(--s-4)}}
`
export const addPlayStyle = () => addCss('pl-style', CSS)
