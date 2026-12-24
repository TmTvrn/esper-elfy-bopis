// The look of the orders on the raised cuff.
export const ordersCss = `
/* ---- orders ---- */
.page.orders{display:grid;grid-template-columns:var(--rail) minmax(0,1fr);gap:var(--s-16)}
.o-rail{position:relative}.o-vine{position:relative;display:grid;gap:var(--s-8)}
.o-vine:before{content:"";position:absolute;left:calc(31*var(--u));top:calc(20*var(--u));bottom:calc(20*var(--u));width:calc(5*var(--u));border-radius:9px;background:linear-gradient(90deg,#ffffffc0,var(--rim-b));opacity:.45}
.o-new{padding:var(--s-8) 0 0 calc(12*var(--u) + 34*var(--u) + var(--s-8)) /* own: under the names */}
.o-new:first-child{padding-top:0}
.dew .o-bud{display:flex;align-items:center;gap:var(--s-8);padding:var(--s-4) var(--s-12) calc(var(--s-4) + var(--sink));min-height:calc(max(44px,48*var(--u)));width:calc(100% - var(--s-8));transition:width var(--pop)}
/* The open one reaches over to its page; its words stay where they are. */
.dew .o-bud.open{width:100%;padding-right:var(--s-20)}
.o-vine.new .o-bud{animation:dwin var(--pop) both;animation-delay:calc(min(var(--i),8)*.035s) /* own: STAGGER */}
.o-bud.fresh{animation:dwin var(--pop) both}.o-bud.fresh:before{content:"";position:absolute;inset:calc(-3*var(--u));z-index:-2;border-radius:calc(28*var(--u));background:var(--frost);filter:blur(calc(6*var(--u)));animation:budglow 2.6s ease-out both /* own: it cools down slowly */}
@keyframes budglow{0%{opacity:0}20%,55%{opacity:.95}100%{opacity:0}}
.o-bud .mark{width:calc(34*var(--u));flex:none;display:grid;place-items:center;font-size:calc(18*var(--u)) /* own: the mark is a drawing */}.o-bud .mark b{font:var(--f-title)}
.o-bud .who{flex:1;min-width:0}.o-bud .who b{display:block;font:var(--f-label);line-height:1.15;overflow-wrap:anywhere}.o-bud .who small{display:block;line-height:1.25}
.dew .left.dw-num{font:var(--f-label);padding:0 var(--s-6);border-radius:.6em;background:color-mix(in srgb,var(--well) 70%,transparent)}
.dew .left.soon{background:#ffcfc4;color:#4a0b06} /* own: the soft alarm, as a chip */
.dew .left.late{background:#ff7464;color:#3a0704} /* own: the bold alarm, as a chip */
.o-open{display:flex;flex-direction:column;gap:var(--s-16)}.o-open>*{flex:none}
.o-head{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-4) var(--s-12);min-height:calc(40*var(--u))}.o-head h2{line-height:1.05}.o-head .dw-tote{font-size:calc(21*var(--u)) /* own: a drawing */;margin:0 calc(-1*var(--s-4))}.o-head .dw-dim{font:var(--f-body)}
.o-lines{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,calc(96*var(--u) + 150*var(--t))),1fr));gap:var(--s-16)}.o-open.new .o-line{animation:dwin var(--pop) both;animation-delay:calc(var(--i)*.035s) /* own: STAGGER */}
.dew .o-line{display:flex;align-items:center;gap:var(--s-12);padding:var(--s-16) var(--s-16) calc(var(--s-16) + var(--sink)) var(--s-12);min-height:calc(176*var(--u));color:var(--ink)}
.o-line .dw-toy{width:calc(132*var(--u));height:calc(132*var(--u));margin-block:calc(-1*var(--s-8))}
.o-line .spot{flex:1;min-width:0}.o-line .at{display:flex;align-items:center;gap:var(--s-8)}.o-line .at .dw-land{font-size:calc(16*var(--u)) /* own: a drawing */}
.o-line .at b{font:var(--f-sign);white-space:nowrap}.o-line .land{font:var(--f-title);margin-top:var(--s-4)}
.o-line .thing{font:var(--f-body);line-height:1.25;margin-top:var(--s-4)}.o-line .tags{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-4) var(--s-16);margin-top:var(--s-4)}
.dew .one .o-line{min-height:calc(216*var(--u));gap:var(--s-32);padding-left:var(--s-32)}.one .o-line .dw-toy{width:calc(200*var(--u));height:calc(200*var(--u))}.one .o-line .at b{font:var(--f-giant)}.one .o-line .at .dw-land{font-size:calc(24*var(--u)) /* own: a drawing */}.one .o-line .land{font:var(--f-head)}
.o-more{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:var(--s-12);animation:dwin var(--pop)}
.o-foot{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-12) var(--s-16)}.o-foot .pay{font:var(--f-label);display:flex;align-items:center;gap:var(--s-6)}
.o-past{display:flex;flex-wrap:wrap;gap:var(--s-8) var(--s-24)}.gone{display:flex;align-items:center;gap:var(--s-8);color:var(--dim)}.gone .dw-toy{width:calc(40*var(--u));height:calc(40*var(--u))}.gone.got>.dw-icon{color:color-mix(in srgb,var(--good) 55%,var(--ink))}
.dew .o-way{flex:1 1 0;min-height:calc(150*var(--u));max-height:calc(260*var(--u));margin-top:var(--s-8);display:flex;align-items:center;animation:dwin var(--open) .08s both /* own: a beat after the cards */}
/* Nothing left to fetch: the way to the bench gets the room. */
.dew .o-open:not(:has(.o-line)) .o-way{max-height:none}
.o-way .words{position:relative;flex:none;width:calc(120*var(--u) + 100*var(--t));padding-left:calc(6px + 18*var(--u)) /* own: the round end of the glass */}.o-way .words b{display:block;font:var(--f-title)}.o-way .words p{margin-top:var(--s-2)}
:is(.talks,.crewlist):has(>.dw-nothing){height:100%;grid-template-columns:1fr}.no-orders>.o-rail{display:none}.no-orders{grid-template-columns:1fr!important}.no-orders .dw-nothing,.talks .dw-nothing,.crewlist .dw-nothing{flex:1;grid-column:1/-1}
`
