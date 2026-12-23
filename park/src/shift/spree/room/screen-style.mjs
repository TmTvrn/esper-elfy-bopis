// The count and the room over their sets: pieces of the cuff's glass, placed for these two. Both keep the middle free for what stands there.
export const CSS = `
.spc{--edge:var(--s-24);pointer-events:auto;overflow:hidden}
.spc-frame{position:absolute;inset:0;padding:var(--edge) calc(var(--edge) + env(safe-area-inset-right)) calc(var(--edge) + env(safe-area-inset-bottom)) calc(var(--edge) + env(safe-area-inset-left));display:grid;gap:var(--s-16);pointer-events:none}
.spc-frame .dw-pane,.spc-frame .dw-button{pointer-events:auto}
/* ---- the count ---- */
.spc-count{grid-template:"lines total board" auto "lines . board" minmax(0,1fr) "lines go board" auto/calc(330*var(--u)) minmax(0,1fr) calc(350*var(--u));align-items:start}
.spc-total{grid-area:total;justify-self:center;text-align:center;min-width:calc(270*var(--u));padding:var(--s-16) var(--s-32) var(--s-20);transform-origin:50% 0}
.spc-total .dw-num{font:var(--f-giant);line-height:1.05}
.spc-total.beat{animation:spc-beat var(--jelly)}
.spc-lines,.spc-board{display:flex;flex-direction:column;gap:var(--s-12);max-height:100%;min-height:0;padding:var(--s-20) var(--s-24)}
.spc-lines{grid-area:lines}.spc-board{grid-area:board}
.spc-lines h2,.spc-board h2{font:var(--f-title);flex:none;padding-left:var(--s-8)}
.spc-lines .dw-scroll,.spc-board .dw-scroll{min-height:0;margin:0 calc(-1*var(--s-12))}
.spc-line{display:grid;grid-template-columns:1fr auto;align-items:baseline;gap:0 var(--s-16);padding:var(--s-4) var(--s-16);animation:dwin var(--pop) both}
.spc-line b,.spc-score b{font:var(--f-label);font-variant-numeric:tabular-nums;text-align:right}
.spc-line small,.spc-score small{grid-column:1/-1}
.spc-line.miss,.spc-line.miss b{color:var(--dim);font-weight:500}
.spc-line.list{padding-left:var(--s-32)}
.spc-line.best{margin-top:var(--s-12);grid-template-columns:1fr}.spc-line.best b{text-align:left}
.spc-score{display:grid;grid-template-columns:1.4em 1fr auto;align-items:baseline;gap:0 var(--s-8);padding:var(--s-6) var(--s-16)}
.spc-score .who{text-align:left}
.spc-score .at{font:var(--f-label);font-weight:500;color:var(--dim);text-align:right;font-variant-numeric:tabular-nums}
.spc-score small{grid-column:2/-1}
.spc-score.latest{margin:var(--s-4) 0;padding-block:var(--s-8)}
.spc-go{grid-area:go;display:flex;flex-wrap:wrap;gap:var(--s-16);justify-content:center;white-space:nowrap}
.spc-count:not(:has(.spc-board)) .spc-go{justify-content:flex-end;grid-column:1/-1} /* while things are named, the name has the middle */
.spc-tag,.spc-pop{position:absolute;left:50%;text-align:center}
.spc-tag{bottom:calc(var(--edge) + env(safe-area-inset-bottom));transform:translateX(-50%);padding:var(--s-16) var(--s-32) var(--s-20)}
.spc-tag b{display:block;font:var(--f-head)}
.spc-tag .worth{font:var(--f-title);font-variant-numeric:tabular-nums}
.spc-tag.in{animation:spc-tag var(--jelly)}
.spc-tag.star b{font:var(--f-hero)}
.spc-pop{top:40%;padding:var(--s-8) var(--s-20);font:var(--f-title);white-space:nowrap;pointer-events:none;animation:spc-pop 1.1s ease-out forwards} /* own: as long as it takes to read */
.spc-shade{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 34% 40% at 50% 52%,transparent 40%,color-mix(in srgb,var(--deep) 82%,transparent));opacity:0;transition:opacity var(--slow)}
.spc-shade.on{opacity:1}
/* ---- your room ---- */
.spc-room{grid-template:"title title" auto ". ." minmax(0,1fr) "back card" auto/auto minmax(0,1fr);align-items:end}
.spc-title{grid-area:title;justify-self:start;padding:var(--s-16) var(--s-24)}
.spc-title h2{font:var(--f-title)}
.spc-back{grid-area:back}
/* what it is on the left, what to do with it on the right: low, so that the shelves stay in view */
.spc-card{grid-area:card;justify-self:center;display:flex;align-items:center;gap:var(--s-24);max-width:calc(820*var(--u));padding:var(--s-16) var(--s-24)}
.spc-card .words{flex:1;min-width:calc(250*var(--u));max-width:32em}
.spc-card b{display:block;font:var(--f-title)}
.spc-card p,.spc-card b{text-wrap:pretty}
.spc-card .do{display:flex;gap:var(--s-16);flex:none;white-space:nowrap}
.spc-card .do:empty{display:none}
.spc-empty{grid-area:1/1/-1/-1;place-self:center;max-width:calc(460*var(--u))}
@keyframes spc-tag{from{scale:.75}}
@keyframes spc-beat{from{scale:1.06 .93}}
@keyframes spc-pop{0%{opacity:0;scale:.6}12%{opacity:1;scale:1.06}20%,75%{opacity:1;scale:1}100%{opacity:0;scale:1}}
/* a phone on its side */
@media (max-height:500px){.spc{--edge:var(--s-16)}
.spc-count{gap:var(--s-12) var(--s-24);grid-template:"lines total board" auto "lines . board" minmax(0,1fr) "go go go" auto/minmax(0,1fr) auto minmax(0,1fr)}
.spc-total .dw-num{font:var(--f-sign)}
.spc-lines,.spc-board{padding:var(--s-20) var(--s-24)}.spc-lines h2,.spc-board h2{padding-left:var(--s-16)}.spc-line,.spc-score{padding-inline:var(--s-24)}.spc-line.list{padding-left:var(--s-40)}.spc-title,.spc-card{padding:var(--s-16) var(--s-48) var(--s-20)}.spc-card{max-width:none}.spc-card .words{min-width:calc(200*var(--t))}.spc-card b{font:var(--f-label)}}
/* a phone held upright: one thing below the other, and the set in between */
@media (max-aspect-ratio:4/5){.spc-count{grid-template:"total" auto "." minmax(0,1fr) "lines" minmax(0,auto) "board" minmax(0,26dvh) "go" auto/minmax(0,1fr)}
.spc-lines{max-height:24dvh}.spc-room{grid-template:"title" auto "." minmax(0,1fr) "card" auto "back" auto/auto;justify-items:start}
.spc-card{flex-direction:column;align-items:stretch;justify-self:stretch;gap:var(--s-12)}}
`
