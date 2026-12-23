// The raised cuff: where wrist, stem and glass stand, and the pages on the glass.
// Three lines carry every page: the rail starts on the first (--one), the open page on the second, and all ends on the third (--end).
// The glass is drawn by cuff-body.mjs around .c-sheet and sways; nothing with words on it leaves these lines.
export const cuffCss = `
.dw-cuff{position:fixed;inset:0;z-index:var(--l-cuff);overflow:hidden;background:linear-gradient(75deg,#04122c8c,#04122c1f 62%,#04122c00) /* own: the park behind gets darker toward the arm */;
--one:calc(48*var(--u));--end:calc(56*var(--u));--rail:calc(136*var(--u) + 136*var(--t));--between:var(--s-24)}
.dw-cuff .c-open{position:absolute;inset:0;animation:cuffopen .52s cubic-bezier(.2,1.25,.38,1) both /* own: the glass bursts out of the dome */}
.dw-cuff.down .c-open{animation:cuffshut var(--close) both}.dw-cuff.down{background:none;transition:background var(--slow);pointer-events:none}
@keyframes cuffopen{0%{transform:scale(.06,.03) rotate(-14deg);opacity:0}18%{opacity:1}55%{transform:scale(.97,1.05) rotate(.6deg)}100%{transform:none;opacity:1}}
@keyframes cuffshut{0%{transform:none;opacity:1}70%{opacity:1}100%{transform:scale(.05,.03) rotate(-10deg);opacity:0}}
.c-skin{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.c-skin .ga{stop-color:var(--a)}.c-skin .gb{stop-color:var(--b)}.c-skin .gc{stop-color:var(--c)}.c-skin .sun{stop-color:#fff;stop-opacity:.75}.c-skin .sun0{stop-color:#fff;stop-opacity:0}
.c-skin .wa{stop-color:color-mix(in srgb,var(--c) 12%,#4fdcec);stop-opacity:.8}.c-skin .wb{stop-color:color-mix(in srgb,var(--c) 14%,#18a9cd);stop-opacity:.88}
.c-skin .ra{stop-color:#fff}.c-skin .rm{stop-color:var(--rim-b)}.c-skin .rb{stop-color:#c9fbff}.c-skin .ha{stop-color:#fff;stop-opacity:.95}.c-skin .hb{stop-color:#fff;stop-opacity:.1}
.c-skin .shade{fill:#02142c;fill-opacity:.26;transform:translate(calc(3*var(--u)),calc(10*var(--u)))} /* own: the cuff's shadow on the park */
.c-skin .shade2{fill:none;stroke:#02142c;stroke-opacity:.12;stroke-width:calc(20*var(--u));transform:translate(calc(2*var(--u)),calc(8*var(--u)))} /* own: the soft part of it */
.c-skin .glass{fill-opacity:.955}.c-skin .rays{fill:#fff;fill-opacity:.17}
.c-skin .thick{fill:none;stroke:#fff;stroke-opacity:.6;stroke-width:calc(8*var(--u))}.c-skin .thick2{fill:none;stroke:var(--rim-b);stroke-opacity:.16;stroke-width:calc(30*var(--u))}
.c-skin .rim{fill:none;stroke-width:calc(3.2*var(--u))}.c-skin .lip{opacity:.6}.c-skin .glint{fill:none;stroke:#fff;stroke-width:calc(5*var(--u));stroke-linecap:round;stroke-opacity:.9}
.c-skin .water{animation:cuffsea 9s linear infinite}.c-skin .water.back{animation:none}.c-skin .water.back path{fill:var(--rim-b);fill-opacity:.3}.c-skin .water .line{fill:none;stroke:#fff;stroke-opacity:.9;stroke-width:calc(2.2*var(--u))}
@keyframes cuffsea{to{transform:translateX(var(--wave))}}
.c-skin .air circle{fill:#fff;fill-opacity:.35;stroke:#fff;stroke-width:1.4;opacity:0}.c-skin .air.up circle{animation:cuffair var(--d) ease-in var(--w)}@keyframes cuffair{0%{transform:none;opacity:0}15%{opacity:.9}80%{opacity:.7}100%{transform:translate(12px,var(--up));opacity:0}}
.dw-night .c-skin .lip{opacity:.12}.dw-night .c-skin .sun{stop-color:#9fb8ff;stop-opacity:.22}.dw-night .c-skin .rays{fill-opacity:.05}.dw-night .c-skin .thick{stroke-opacity:.14}
.dw-night .c-skin .gc{stop-color:color-mix(in srgb,var(--b) 45%,var(--c))}.dw-night .c-skin .wa{stop-color:#155f8e;stop-opacity:.72}.dw-night .c-skin .wb{stop-color:#0b3d6b;stop-opacity:.92}.dw-night .c-skin .water .line{stroke-opacity:.6}
.dw-strong .c-skin .glass{fill-opacity:1}.dw-strong .c-skin :is(.rays,.air,.back,.lip){display:none}.dw-strong .c-skin .rim{stroke-width:calc(4.6*var(--u))}.dw-strong .c-skin .wa,.dw-strong .c-skin .wb{stop-opacity:.4}
.dw-strong.dw-night .c-skin .wa,.dw-strong.dw-night .c-skin .wb{stop-opacity:.9}
.dw-cuff .c-wrist{position:absolute;left:calc(-16*var(--u));bottom:calc(-26*var(--u));width:calc(286*var(--u));animation:cuffarm var(--open) both;filter:drop-shadow(calc(2*var(--u)) calc(6*var(--u)) calc(9*var(--u)) #02102899)}
.dw-cuff.down .c-wrist{animation:cuffarm var(--close) reverse both}.c-wrist svg{display:block;width:100%;overflow:visible}
@keyframes cuffarm{0%{transform:translate(-22%,62%) rotate(26deg)}100%{transform:none}}

.c-sheet{position:absolute;left:calc(218*var(--u));right:calc(40*var(--u));top:calc(30*var(--u));bottom:calc(34*var(--u));display:flex;flex-direction:column;padding:calc(13*var(--u)) var(--end) calc(12*var(--u)) var(--one) /* own: between the lobes of the glass and the words */}
.c-top{flex:none;display:flex;align-items:center;justify-content:space-between;gap:var(--s-16);min-height:calc(max(40px,46*var(--u)));margin-bottom:var(--s-16)}
.dw-cuff .dw-tabs{gap:var(--s-6);align-items:center}.dw-cuff .dw-tabs .vine{display:none}.dw-cuff .dw-tab:not([aria-selected=true]) .dw-skin{opacity:0}.dw-cuff .dw-tab[aria-selected=true]{transform:none}
/* Offers are news and wear frost; the other number is what you have not read yet. */
.dw-cuff .dw-tab .count{background:var(--line);color:#fff}.dw-night .dw-tab .count{background:var(--rim-b);color:var(--deep)}.dw-cuff .dw-tab:first-of-type .count{background:color-mix(in srgb,var(--frost) 62%,#fff);color:#052748} /* own: frost and its ink, as a chip */
.dw-cuff :is(.dw-tab,.o-bud) .caustic{display:none}
.c-facts{display:flex;align-items:center;gap:var(--s-16);flex:none}.c-facts .dw-num{font:var(--f-head)}.c-facts b{font:var(--f-label)}.c-facts .fact{display:flex;align-items:center;gap:var(--s-4);white-space:nowrap}.c-facts .fact.now{gap:var(--s-8)}.c-facts .fact .dw-icon{color:var(--dim)}
.c-top:not([data-room="0"]) .fact small,.c-top[data-room="2"] .dw-tab:not([aria-selected=true]) .dw-icon,.c-top[data-room="3"] .dw-tab:not([aria-selected=true])>span:not(.count){display:none}
/* At night quiet words are a little brighter up here, where the glass is lightest. */
.dw-night .c-top :is(.dw-tab:not([aria-selected=true]),.fact small){color:color-mix(in srgb,var(--ink) 60%,var(--dim))}
.c-top:is([data-room="2"],[data-room="3"]) .now .dw-icon{display:none}
.c-body{flex:1;min-height:0;position:relative}.c-body>.page{position:absolute;inset:0}
.c-body .dw-scroll{margin:calc(-1*var(--s-6))}
.c-foot{flex:none;display:flex;align-items:center;justify-content:space-between;gap:var(--s-16);min-height:calc(max(44px,56*var(--u)));margin-top:var(--s-12)}
.c-hints{display:flex;gap:var(--s-20);font:var(--f-note)}.dew .c-hints{color:var(--ink)}.c-hints>span{display:flex;align-items:center;gap:var(--s-6)}
.dew .c-ping{display:flex;align-items:center;gap:var(--s-8);font:var(--f-label);min-height:44px;padding-right:var(--s-16);color:color-mix(in srgb,var(--ink) 60%,var(--dim))}.dew .c-ping.full{color:var(--ink)}.c-ping .dw-dial{--d:50!important}
.c-ping>.dw-icon{position:absolute;left:calc(25*var(--u));transform:translateX(-50%);font-size:calc(17*var(--u)) /* own: a drawing in the ring */}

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

/* ---- map ---- */
.page.map{display:grid;grid-template-columns:calc(108*var(--u) + 118*var(--t)) minmax(0,1fr);gap:0}
.m-floors{display:grid;margin-left:calc(-1*var(--s-4))}
.dew .m-floor{display:flex;align-items:center;gap:var(--s-12);z-index:calc(9 - var(--i));padding:0 var(--s-12) 0 0;font:var(--f-label);min-height:calc(max(44px,56*var(--u)));color:var(--dim)}
.m-floor svg{width:calc(108*var(--u));height:calc(48*var(--u));overflow:visible;flex:none;transition:transform var(--pop)}.m-floor .top{fill:var(--b);stroke:var(--rim-b);stroke-width:2;transition:fill var(--slow)}.m-floor .edge{fill:var(--rim-b);fill-opacity:.7}.m-floor .wet{fill:#fff;fill-opacity:.8}.dw-night .m-floor .wet{fill-opacity:.25}
.dew .m-floor[aria-pressed=true]{color:var(--ink)}.m-floor[aria-pressed=true] svg{transform:scale(1.08)}
.m-floor[aria-pressed=true] .top{fill:color-mix(in srgb,var(--a) 62%,var(--focus-a));stroke:color-mix(in srgb,var(--line) 70%,var(--focus));stroke-width:3.4}.m-floor[aria-pressed=true] .edge{fill:color-mix(in srgb,var(--line) 70%,var(--focus));fill-opacity:1}
.dw-night .m-floor[aria-pressed=true] .top{fill:color-mix(in srgb,var(--a) 70%,var(--focus))}
.m-floor i{font:var(--f-key);line-height:1.5;min-width:1.6em;text-align:center;border-radius:1em;background:color-mix(in srgb,var(--well) 80%,transparent);color:var(--ink)}.m-floor i:empty{display:none}
.m-floor i.next{background:var(--sap);color:#3d1e00} /* own: ink on sap, as a chip */
.m-floor.here span:after{content:"";display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--you);box-shadow:0 0 0 2px #fff;margin-left:var(--s-8)}
.m-floor span{white-space:nowrap}
.m-word{margin-top:var(--s-24);color:var(--dim);font:var(--f-note);max-width:14em}
.page.map,.o-way{--you:#f03a78;--ground:var(--well);--shore:#ffffff;--bright:.85;--deepen:52%}
.dw-night .page.map,.dw-night .o-way{--you:#ff6f9e;--ground:color-mix(in srgb,var(--well) 28%,var(--b));--shore:var(--rim-b);--bright:.3;--deepen:32%}
.m-stage{position:relative;min-width:0;margin-block:calc(-1*var(--s-12))}.m-sheet{position:absolute;inset:0;cursor:crosshair}.m-sheet>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.m-sheet .slabs rect{fill:var(--ground)}
.m-sheet .land{fill:color-mix(in srgb,var(--l) var(--deepen),var(--b));stroke:var(--shore);stroke-width:.7;stroke-opacity:var(--bright);transition:fill var(--slow)}
.m-sheet .land.want{fill:color-mix(in srgb,var(--l) 82%,var(--b));stroke:var(--e);stroke-width:.9;stroke-opacity:1}.dw-night .m-sheet .land.want:not(.next){fill:color-mix(in srgb,var(--l) 46%,var(--b));stroke:color-mix(in srgb,var(--l) 72%,var(--b))}
.m-sheet .land.next{fill:#ffcf5c;stroke:#e57d0c;stroke-width:.8;stroke-opacity:1;animation:mapglow 1.6s ease-in-out infinite} /* own: bold sap, as a land */
@keyframes mapglow{50%{stroke:var(--sap-a);stroke-width:1.4}}
.pin{transform:scale(var(--pin,1))}
.m-over{position:absolute;inset:0;pointer-events:none}.m-over>*{position:absolute;left:0;top:0;will-change:transform}.m-over .off{visibility:hidden}
.m-over .dw-land,.m-slice>.dw-land{font-size:max(9.5px,calc(12*var(--u))) /* own: a drawing */;box-shadow:inset 0 0 0 1.5px #ffffff8c,0 0 0 1.5px var(--w1)}
.dew .m-name{font:var(--f-key);line-height:1.1;white-space:nowrap;color:var(--dim);-webkit-text-stroke:.34em color-mix(in srgb,var(--b) 88%,transparent);paint-order:stroke fill}
.dew .m-name:is(.want,.m-you){color:var(--ink)}
.dew .m-name.next{font:var(--f-small);color:#3d1e00;-webkit-text-stroke:.34em #ffe7a6} /* own: words on the amber land */
.m-over .dw-land.next{box-shadow:0 0 0 .14em #fff,0 0 0 .3em var(--sap)}
.m-bay{display:grid;place-items:center;font:var(--f-small);width:max(22px,calc(28*var(--u)));height:max(22px,calc(28*var(--u)));border-radius:50% 46% 52% 48%;color:var(--ink);background:linear-gradient(var(--a),var(--b));box-shadow:0 0 0 1.4px var(--rim-b),0 1px 3px color-mix(in srgb,var(--deep) 40%,transparent)}
.m-bay.waits{box-shadow:0 0 0 2.4px var(--line),0 0 0 5px color-mix(in srgb,var(--focus) 40%,transparent)}
.m-sheet .cartpin{color:var(--ink)}.m-sheet .cartpin .bob>path{fill:var(--line);stroke:#fff;stroke-width:3}.m-sheet .cartpin .bob>circle{fill:var(--a)}.m-sheet .cartpin ellipse{fill:var(--deep);fill-opacity:.35}
.m-sheet .you path{fill:var(--you);stroke:#fff;stroke-width:2.4}.m-sheet .you circle{fill:#fff}.m-sheet .you .pulse{fill:var(--you);fill-opacity:.24}.m-sheet:not(.m-slice) .you .pulse{animation:dwbreathe 1.6s ease-in-out infinite}@keyframes dwbreathe{50%{transform:scale(1.25);opacity:.6}}
.m-sheet .flag{fill:var(--focus);stroke:var(--deep);stroke-width:1.4}.m-sheet .pole{stroke:var(--deep);stroke-width:2.6;stroke-linecap:round}.m-sheet .flags ellipse{fill:var(--deep);opacity:.4}
/* The piece beside an order: map and words lie in one glass, and the map fades out under the words. */
.m-slice{inset:3px 3px 4px calc(130*var(--u) + 70*var(--t))!important;overflow:hidden;cursor:default;pointer-events:none;border-radius:0 30px 52px 0;mask-image:linear-gradient(90deg,transparent,#000 calc(90*var(--u)),#000 calc(100% - 40*var(--u)),transparent),linear-gradient(transparent,#000 calc(20*var(--u)),#000 calc(100% - 20*var(--u)),transparent);mask-composite:intersect}
.m-slice>.dw-land{position:absolute;left:0;top:0}.m-slice .land.next{animation:none}

@media(max-height:520px){
.c-sheet{left:80px;right:max(10px,env(safe-area-inset-right));top:15px;bottom:9px;padding-top:4px;padding-bottom:2px} /* own: a phone held sideways */
.dw-cuff .c-wrist{width:130px}.c-top{margin-bottom:var(--s-12)}.c-foot{margin-top:2px}.c-top .fact small,.c-hints:not(:has(.c-away)){display:none}.dw-cuff .dw-tab{padding-inline:10px} /* own: the same */
.dew .o-line,.dew .one .o-line{min-height:88px;padding-block:var(--s-8)}.dew .o-line .dw-toy{width:60px;height:60px}.dew .one .o-line .dw-toy{width:88px;height:88px}
.dew .o-line .at b{font:var(--f-head)}.dew .one .o-line .at b{font:var(--f-hero)}.dew .o-line .land{font:var(--f-small)}.dew .one .o-line .land{font:var(--f-title)}.dew .o-head h2{font:var(--f-title)}.o-open{gap:var(--s-12)}
.dew .o-foot{order:-1}.dew .o-head{order:-2;min-height:0}.dew .o-foot .dw-button.big{font:var(--f-label);min-height:40px;padding-block:var(--s-6)}
.dew .o-way{min-height:66px;margin-top:0}.dew .o-bud{min-height:48px;padding-block:var(--s-8) var(--s-12)}.crewcard{min-height:0}.dew .o-line .tags{gap:0 var(--s-16);margin-top:0}.dew .o-lines:not(.one) .o-line{padding-block:var(--s-6) var(--s-20)}.dew .o-line :is(.land,.thing){margin-top:0}.m-stage{margin-block:0}.dew .talk:first-child .dw-bubble p{font:var(--f-label);line-height:1.3}.m-floor svg{width:74px;height:33px}.m-word{display:none}}
`
