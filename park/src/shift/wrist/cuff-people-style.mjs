// The look of messages and crew on the raised cuff.
export const peopleCss = `
/* ---- people ---- */
.talks{display:grid;gap:var(--s-16)}.talks.new .talk{animation:dwin var(--pop) both;animation-delay:calc(min(var(--i),8)*.035s) /* own: STAGGER */}
.talks{grid-template-columns:1fr 1fr}
/* Answers stand clear of the bend of the bubble, which grows with it. */
.talk .dw-replies{padding-left:calc(18*var(--t))} /* own: the bend follows the size of the words */
.talk{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--s-12);align-items:start}.talk .dw-who{width:calc(56*var(--u));height:calc(56*var(--u))}
/* The newest is said aloud: a large face and large words. The older ones stand under it, two and two. */
.talk:nth-child(even):last-child{grid-column:1/-1}
.talk:first-child{grid-column:1/-1;gap:var(--s-20);margin-bottom:var(--s-8)}.talk:first-child .dw-who{width:calc(132*var(--u));height:calc(132*var(--u));font-size:calc(60*var(--u)) /* own: an initial instead of a portrait */}.dew .talk:first-child .dw-bubble p{font:var(--f-title);line-height:1.3;margin-block:var(--s-4) var(--s-8)}.dew .talk:first-child .dw-bubble{min-height:calc(132*var(--u))}
.dew .talk .dw-bubble{max-width:none;padding:var(--s-12) calc(8*var(--u) + 20*var(--t)) calc(8*var(--u) + 12*var(--t) + var(--sink)) max(18px,var(--s-20))} /* own: the round end of the bubble keeps its size on a phone */.talk .by{display:flex;align-items:baseline;justify-content:space-between;gap:var(--s-16)}.talk .by small{font-variant-numeric:tabular-nums}
.talk.fresh .by small:before{content:"";display:inline-block;width:.6em;height:.6em;margin-right:var(--s-6);border-radius:50%;background:var(--line)}
.talk.asks .dw-bubble>.dw-skin .gb{stop-color:color-mix(in srgb,var(--sap-a) var(--warm),var(--a))}.talk.asks .dw-bubble>.dw-skin .gc{stop-color:color-mix(in srgb,var(--sap-a) var(--warm),var(--b))}.talk.asks .dw-bubble>.dw-skin .rim{stroke:color-mix(in srgb,var(--sap) 80%,var(--ink));stroke-width:2.2}.talk{--warm:48%}.dw-night .talk{--warm:9%}
.crewlist{display:grid;grid-template-columns:1fr 1fr;gap:var(--s-16)}
.crewcard{display:flex;align-items:center;gap:var(--s-20);padding:var(--s-12) var(--s-20) calc(var(--s-12) + var(--sink)) var(--s-16);min-height:calc(136*var(--u))}.crewcard .grow{flex:1;min-width:0}.crewcard small b{font:var(--f-small)}.crewcard .doing{font:var(--f-title);margin-top:var(--s-2)}
.crewcard .dw-who{width:calc(100*var(--u));height:calc(100*var(--u));font-size:calc(46*var(--u)) /* own: an initial instead of a portrait */;background:linear-gradient(#ffffffd0,#fff0 46%),radial-gradient(circle at 50% 115%,#fff,transparent 62%),var(--hue)}
.crewcard.away .dw-who{filter:grayscale(.85)}.crewcard.away .dw-skin .body{fill-opacity:.35}.dew .crewcard.away .doing{color:var(--dim)}
`
