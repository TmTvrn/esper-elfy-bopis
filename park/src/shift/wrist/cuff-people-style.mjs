// The look of messages and crew on the raised cuff.
export const peopleCss = `
/* ---- people ---- */
/* The water behind the cards is a little deeper than under the lists, and light runs along every card. */
.crewlist{position:relative;isolation:isolate}.crewlist:before{content:"";position:absolute;z-index:-1;inset:-14% -12% -34%;pointer-events:none;background:radial-gradient(closest-side,color-mix(in srgb,var(--rim-b) 34%,transparent),color-mix(in srgb,var(--rim-b) 22%,transparent) 55%,transparent)}.dw-strong .crewlist:before,.dw-night .crewlist:before{display:none}
.crewcard .tg-skin{--thick:color-mix(in srgb,var(--rim-b) 50%,var(--b))}.crewcard .tg-skin .b{stop-color:color-mix(in srgb,var(--rim-b) 7%,var(--b))}.crewcard .tg-skin .c{stop-color:color-mix(in srgb,var(--rim-b) 32%,var(--b))}.dw-night .crewcard .tg-skin .c{stop-color:color-mix(in srgb,var(--c) 72%,var(--b))}
/* The light on the water, in the room that six cards leave. */
.crew-light{position:absolute;z-index:-1;pointer-events:none;left:calc(-32*var(--u));right:calc(-8*var(--u));bottom:calc(-14*var(--u));height:calc(64*var(--u));-webkit-mask-image:linear-gradient(90deg,#0000,#000 7%,#000 90%,#0000);mask-image:linear-gradient(90deg,#0000,#000 7%,#000 90%,#0000)}.crewcard .tg-orb img{filter:saturate(1.22) contrast(1.05)}.crew-light svg{display:block;width:100%;height:100%;overflow:visible;fill:none;stroke:#f1feff;stroke-linecap:round}.crew-light ellipse{fill:url(#cl-star);stroke:none}.dw-night .crew-light{opacity:.4}.dw-strong .crew-light{display:none}@media(max-height:520px){.crew-light{display:none}} /* own: a drawing */
.talks{display:grid;gap:var(--s-16)}.talks.new .talk{animation:dwin var(--pop) both;animation-delay:calc(min(var(--i),8)*.035s) /* own: STAGGER */}
.talks{grid-template-columns:1fr 1fr}
/* Answers stand clear of the bend of the bubble, which grows with it. */
.talk .dw-replies{padding-left:calc(18*var(--t))} /* own: the bend follows the size of the words */
.talk{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--s-12);align-items:start}.talk .dw-who{width:calc(64*var(--u));height:calc(64*var(--u));margin:var(--s-4)}
/* The newest is said aloud: a large face and large words. The older ones stand under it, two and two. */
.talk:nth-child(even):last-child{grid-column:1/-1}
.talk:first-child{grid-column:1/-1;gap:var(--s-20);margin-bottom:var(--s-8)}.talk:first-child .dw-who{width:calc(132*var(--u));height:calc(132*var(--u));font-size:calc(60*var(--u)) /* own: an initial instead of a portrait */}.dew .talk:first-child .dw-bubble p{font:var(--f-title);line-height:1.3;margin-block:var(--s-4) var(--s-8)}.dew .talk:first-child .dw-bubble{min-height:calc(132*var(--u))}
.dew .talk .dw-bubble{max-width:none;padding:var(--s-16) calc(16*var(--u) + 20*var(--t)) calc(8*var(--u) + 12*var(--t) + var(--sink)) max(20px,var(--s-24))} /* own: the round end of the bubble keeps its size on a phone */
.dew .talk .by b{font:var(--f-label);color:var(--ink)}.talk .by{display:flex;align-items:baseline;justify-content:space-between;gap:var(--s-16)}.talk .by small{font-variant-numeric:tabular-nums}
.talk.fresh .by small:before{content:"";display:inline-block;width:.6em;height:.6em;margin-right:var(--s-6);border-radius:50%;background:var(--line)}
/* What waits for an answer has a warm wall. */
.talk.asks .tg-skin{--thick:color-mix(in srgb,var(--sap) 62%,var(--b))}.talk.asks .tg-skin .edge{stroke:color-mix(in srgb,var(--sap) 78%,var(--deep))}.dw-night .talk.asks .tg-skin{--thick:color-mix(in srgb,var(--sap) 48%,var(--b))}
.crewlist{display:grid;grid-template-columns:1fr 1fr;gap:calc(11*var(--u)) var(--s-12)}
.crewcard{display:flex;align-items:center;gap:var(--s-16);padding:calc(7*var(--u)) var(--s-24) calc(7*var(--u)) calc(7*var(--u));min-height:calc(138*var(--u))} /* own: the portrait fills the round end of the glass */
.crewcard .grow{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-6) var(--s-12)}.crewcard .words{min-width:0;padding-bottom:var(--s-6)}
.dew .crewcard small{font:var(--f-body);font-size:calc(18.5*var(--t));line-height:1.15;color:color-mix(in srgb,var(--ink) 82%,var(--dim))}.dew .crewcard small b{font:var(--f-title);font-size:calc(20*var(--t));color:var(--ink)}.crewcard .doing{font:var(--f-head);font-size:calc(14*var(--u) + 19.5*var(--t));line-height:1.05;margin-top:var(--s-2)} /* own: six cards fill the page, read at a glance */
.crewcard .dw-who{width:calc(123*var(--u));height:calc(123*var(--u));font-size:calc(46*var(--u))} /* own: an initial instead of a portrait */
@media(max-height:520px){.dew .crewcard small{font:var(--f-note)}.dew .crewcard small b{font:var(--f-label)}.dew .crewcard .doing{font:var(--f-title);margin-top:0}.crewcard .words{padding-bottom:var(--s-2)}.crewcard{padding-right:var(--s-16)}.crewcard .dw-who{width:64px;height:64px}}
.crewcard.away .dw-who{filter:grayscale(.85)}.crewcard.away .tg-skin{--tg-body:.45}.dew .crewcard.away .doing{color:var(--dim)}
`
