// The look of the orders on the raised cuff.
export const ordersCss = `
/* ---- orders ---- */
.page.orders{display:grid;grid-template-columns:var(--rail) minmax(0,1fr);gap:var(--s-16)}
.o-rail{position:relative}.o-vine{position:relative;display:grid;gap:var(--s-8)}
.dew .o-new{display:flex;align-items:center;gap:var(--s-12);background:linear-gradient(var(--hair),var(--hair)) calc(29*var(--u)) 0/1.5px 50% no-repeat;margin-top:calc(-1*var(--s-8));padding:var(--s-16) var(--s-20) var(--s-8) calc(17*var(--u)) /* own: the line begins before the marks and ends under the times */;font:var(--f-body);line-height:1.2}
.o-new:before,.o-new:after{content:"";height:1.5px;background:var(--hair)}.o-new:before{width:calc(24*var(--u)) /* own: up to where the names begin */}.o-new:after{flex:1}
.dew .o-new:first-child{padding-top:0;margin-top:0;background:none}
.dew .o-bud{display:flex;align-items:center;gap:var(--s-8);padding:var(--s-2) var(--s-12) calc(var(--s-2) + var(--sink));min-height:calc(max(44px,46*var(--u)));width:calc(100% - var(--s-8))}
.o-bud>.dw-skin .rim{stroke-width:1.8}.o-bud>.dw-skin .wall{stroke-width:calc(6*var(--u))}.dw-night .o-bud>.dw-skin .gleam{opacity:.35}
/* The open one is pulled toward the hand it came from, and reaches over to its page; its words stay where they are. */
.dew .o-bud.open{width:calc(100% + var(--pull));margin-left:calc(-1*var(--pull));padding:var(--s-4) var(--s-20) calc(var(--s-4) + var(--sink)) calc(var(--s-12) + var(--pull))}
.dew .o-rail{--pull:calc(25*var(--u));margin-left:calc(-6*var(--u) - var(--pull) - var(--s-8));padding-left:calc(6*var(--u) + var(--pull) + var(--s-8)) /* own: room for the pull, inside what scrolls */}
.o-vine.new .o-bud{animation:dwin var(--pop) both;animation-delay:calc(min(var(--i),8)*.035s) /* own: STAGGER */}
.o-bud.fresh{animation:dwin var(--pop) both}.o-bud.fresh:before{content:"";position:absolute;inset:calc(-3*var(--u));z-index:-2;border-radius:calc(28*var(--u));background:var(--frost);filter:blur(calc(6*var(--u)));animation:budglow 2.6s ease-out both /* own: it cools down slowly */}
@keyframes budglow{0%{opacity:0}20%,55%{opacity:.95}100%{opacity:0}}
.o-bud .mark{width:calc(34*var(--u));flex:none;display:grid;place-items:center;font-size:calc(18*var(--u)) /* own: the mark is a drawing */}.o-bud .mark b{font:var(--f-title)}
.o-bud .who{flex:1;min-width:0}.o-bud .who b{display:block;font:var(--f-title);line-height:1.08;overflow-wrap:anywhere}.dew .o-bud .who small{display:block;font:var(--f-note);line-height:1.2;color:color-mix(in srgb,var(--ink) 70%,var(--dim))}
.dew .o-bud .dw-key{font:var(--f-small);line-height:1;min-width:0;width:1.75em;height:1.75em;padding:0;display:grid;place-items:center;border-radius:50%;background:var(--lit-2);box-shadow:inset 0 0 0 1.6px color-mix(in srgb,var(--rim-b) 62%,var(--ink))}
.dew .left.dw-num{font:var(--f-title);line-height:1.1;padding:.12em var(--s-8);border-radius:.85em;background:color-mix(in srgb,var(--well) 42%,transparent);box-shadow:inset 0 1px 2px color-mix(in srgb,var(--deep) 20%,transparent),0 0 0 1.4px var(--lit-2)}
.dew .left.soon{background:#ffcfc4;color:#4a0b06} /* own: the soft alarm, as a chip */
.dew .left.late{background:#ff7464;color:#3a0704} /* own: the bold alarm, as a chip */
.o-open{display:flex;flex-direction:column;gap:var(--s-16)}.o-open>*{flex:none}
.o-head{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-4) var(--s-12);min-height:calc(40*var(--u))}.dew .o-head h2{font:var(--f-hero);line-height:1}.o-head .dw-tote{font-size:calc(22*var(--u)) /* own: a drawing */;margin:0 calc(-1*var(--s-4))}.dew .o-head .dw-dim{font:var(--f-body);font-size:1.1em;padding-left:var(--s-12);background:linear-gradient(var(--hair),var(--hair)) 0 50%/1px 1.5em no-repeat;color:color-mix(in srgb,var(--ink) 60%,var(--dim))}
.o-lines{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,calc(96*var(--u) + 150*var(--t))),1fr));gap:var(--s-16)}.o-open.new .o-line{animation:dwin var(--pop) both;animation-delay:calc(var(--i)*.035s) /* own: STAGGER */}
.dew .o-line{display:flex;align-items:center;gap:var(--s-8);padding:var(--s-16) var(--s-16) calc(var(--s-16) + var(--sink)) var(--s-12);min-height:calc(202*var(--u));color:var(--ink);--a:color-mix(in srgb,var(--glass-a) 80%,var(--glass-c));--b:color-mix(in srgb,color-mix(in srgb,var(--glass-b) 74%,var(--glass-c)) 94%,#7fc4c4)}
/* Thick wet rims: color outside, a white line of light in it, and light that soaks inward. */
.o-line>.dw-skin .gleam,.o-line>.dw-skin .caustic{display:none}.o-line>.dw-skin{filter:drop-shadow(0 0 calc(2*var(--u)) #5fe3f0a0) drop-shadow(0 calc(3*var(--u)) calc(5*var(--u)) color-mix(in srgb,var(--deep) 30%,transparent)) /* own: a glow and a shade */}
.o-line>.dw-skin .rim{stroke:#7fe4ee;stroke-width:calc(2.4*var(--u))}.o-line>.dw-skin .wall{stroke-width:calc(8*var(--u));stroke-opacity:1}.o-line>.dw-skin .depth{stroke:#a9f1f6;stroke-width:calc(24*var(--u));stroke-opacity:.6;filter:blur(calc(5*var(--u))) /* own: soaking light, drawn once */}
.dw-night .o-line:not(.now)>.dw-skin .rim{stroke:var(--rim-b)}.dw-night .o-line:not(.now)>.dw-skin .wall{stroke-opacity:.42}.dw-night .o-line:not(.now)>.dw-skin .depth{stroke:var(--rim-b);stroke-opacity:.2}
.dew .o-line.now{--a:#fff3b8;--b:#ffe68e;--c:#ffcd4e /* own: the soft sap with the sun behind it; its ink stays 7 to 1 */}
.o-line.now>.dw-skin{filter:drop-shadow(0 0 calc(3*var(--u)) #ffe9a0) drop-shadow(0 0 calc(9*var(--u)) #ffcf6a90)}.o-line.now>.dw-skin .rim{stroke:#f7a01c;stroke-width:calc(2.6*var(--u))}.o-line.now>.dw-skin .wall{stroke:#fff8d8;stroke-width:calc(8.4*var(--u))}.o-line.now>.dw-skin .depth{stroke:#ffb52c;stroke-width:calc(24*var(--u));stroke-opacity:.46} /* own: sunlit amber */
/* The sun behind the toy. */
.o-line.now .dw-toy:before{content:"";position:absolute;inset:-34%;z-index:-1;background:repeating-conic-gradient(from 8deg,#fff6c800 0deg 7deg,#fff8d6b0 11deg 13deg,#fff6c800 18deg 24deg),radial-gradient(#fffbe4,#fff3b8a0 45%,#fff3b800 70%);mask-image:radial-gradient(#000 30%,transparent 68%);opacity:.85} /* own: the sun */
.o-line .dw-toy{isolation:isolate}.o-line .dw-toy:after{content:"";position:absolute;z-index:-1;left:12%;right:4%;bottom:9%;height:13%;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--deep) 62%,transparent),color-mix(in srgb,var(--deep) 26%,transparent) 55%,transparent)}
.o-line .dw-toy{width:calc(164*var(--u));height:calc(164*var(--u));margin:calc(-1*var(--s-16)) calc(-1*var(--s-8))}
.o-line .spot{flex:1;min-width:0}.o-line .at{display:flex;align-items:center;gap:var(--s-6)}.o-line .at .dw-land{font-size:calc(19*var(--u)) /* own: a drawing */}
.o-line .at b{font:var(--f-sign);white-space:nowrap}.o-line .land{font:var(--f-title);line-height:1.05;margin-top:var(--s-4)}
.dew .o-line .thing,.dew .o-line .tags .dw-dim{font:var(--f-body);font-size:1.1em;line-height:1.2;color:var(--ink)}.o-line .thing{margin-top:var(--s-6)}.o-line .tags{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-4) var(--s-16);margin-top:var(--s-4)}
.dew .one .o-line{min-height:calc(216*var(--u));gap:var(--s-32);padding-left:var(--s-32)}.one .o-line .dw-toy{width:calc(200*var(--u));height:calc(200*var(--u))}.one .o-line .at b{font:var(--f-giant)}.one .o-line .at .dw-land{font-size:calc(24*var(--u)) /* own: a drawing */}.one .o-line .land{font:var(--f-head)}
/* Three or more: smaller, and an odd one takes the whole width, so that all are seen at once. */
.dew .o-open:not(.one,.two) .o-line{min-height:calc(168*var(--u));padding-block:var(--s-12) calc(var(--s-12) + var(--sink))}.o-open:not(.one,.two) .o-line .dw-toy{width:calc(124*var(--u));height:calc(124*var(--u))}.dew .o-open:not(.one,.two) .o-line :is(.thing,.tags .dw-dim){line-height:1.15}.o-open:not(.one,.two) .o-line .thing{margin-top:var(--s-2)}
.o-open:not(.one,.two) .o-line:last-child:nth-child(odd){grid-column:1/-1;min-height:calc(140*var(--u))}
.o-more{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:var(--s-12);animation:dwin var(--pop)}
.o-foot{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-12) var(--s-16)}.o-foot .pay{font:var(--f-label);display:flex;align-items:center;gap:var(--s-6)}
.o-past{display:flex;flex-wrap:wrap;gap:var(--s-8) var(--s-24)}.gone{display:flex;align-items:center;gap:var(--s-8);color:var(--dim)}.gone .dw-toy{width:calc(40*var(--u));height:calc(40*var(--u))}.gone.got>.dw-icon{color:color-mix(in srgb,var(--good) 55%,var(--ink))}
.dew .o-way{flex:1 1 0;min-height:calc(136*var(--u));max-height:calc(260*var(--u));display:flex;align-items:center;animation:dwin var(--open) .08s both /* own: a beat after the cards */}
/* Nothing left to fetch: the way to the bench gets the room. */
.dew .o-open:not(:has(.o-line)) .o-way{max-height:none}
/* A bright pane: white light all around its edge, most of it along the top. */
.dew .o-way>.dw-skin{--a:color-mix(in srgb,var(--glass-b) 72%,#fff);--b:color-mix(in srgb,var(--glass-b) 94%,var(--glass-deep));--c:color-mix(in srgb,var(--glass-b) 78%,var(--glass-deep));filter:drop-shadow(0 0 calc(2*var(--u)) #7fe6f2) drop-shadow(0 calc(3*var(--u)) calc(4*var(--u)) color-mix(in srgb,var(--deep) 28%,transparent)) /* own: a glow and a shade */}
.dw-night .o-way>.dw-skin{--a:var(--glass-a);--b:var(--glass-b);--c:var(--glass-b)}
.o-way>.dw-skin .rim{stroke:#fff;stroke-width:calc(2.5*var(--u));stroke-opacity:.92}.dw-night .o-way>.dw-skin .rim{stroke:var(--rim-b);stroke-width:calc(2*var(--u))}
.o-way:before{content:"";position:absolute;z-index:0;inset:calc(3*var(--u));border-radius:calc(28*var(--u));pointer-events:none;box-shadow:inset 0 0 calc(9*var(--u)) var(--lit-2),inset 0 calc(12*var(--u)) calc(16*var(--u)) calc(-8*var(--u)) var(--lit) /* own: soaking light */}
.dw-cuff:not(.dw-night,.dw-strong) .o-way:before{background:radial-gradient(120% 60% at 100% 104%,#ffffff9c,#ffffff00 32%),linear-gradient(155deg,#ffffff66,#ffffff00 34%),linear-gradient(330deg,#8fc3e29c,#8fc3e200 60%)} /* own: light in the pane */
.o-way .words{position:relative;flex:none;width:calc(120*var(--u) + 100*var(--t));padding-left:calc(6px + 18*var(--u)) /* own: the round end of the glass */}.o-way .words b{display:block;font:var(--f-head)}.o-way .words p{margin-top:var(--s-2);color:var(--ink)}
:is(.talks,.crewlist):has(>.dw-nothing){height:100%;grid-template-columns:1fr}.no-orders>.o-rail{display:none}.no-orders{grid-template-columns:1fr!important}.no-orders .dw-nothing,.talks .dw-nothing,.crewlist .dw-nothing{flex:1;grid-column:1/-1}
`
