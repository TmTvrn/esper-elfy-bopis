// The raised cuff: where wrist, stem and glass stand, and the pages on the glass.
export const cuffCss = `
.dw-cuff{position:fixed;inset:0;z-index:30;overflow:hidden;background:linear-gradient(75deg,#04122c8c,#04122c1f 62%,#04122c00)}
.dw-cuff .c-open{position:absolute;left:calc(206*var(--u));right:calc(34*var(--u));top:calc(24*var(--u));bottom:calc(26*var(--u));display:flex;flex-direction:column;transform-origin:-8% 92%;animation:cuffopen var(--open) both}
.dw-cuff.down .c-open{animation:cuffshut var(--close) both}.dw-cuff.down{background:none;transition:background .2s;pointer-events:none}
@keyframes cuffopen{0%{transform:translate(-4%,16%) scale(.12,.05) rotate(-9deg);opacity:0}25%{opacity:1}100%{transform:none;opacity:1}}
@keyframes cuffshut{0%{transform:none;opacity:1}70%{opacity:1}100%{transform:translate(-4%,18%) scale(.1,.04) rotate(-7deg);opacity:0}}
.dw-cuff .c-wrist{position:absolute;left:calc(-16*var(--u));bottom:calc(-26*var(--u));width:calc(286*var(--u));animation:cuffarm var(--open) both;filter:drop-shadow(0 calc(5*var(--u)) calc(9*var(--u)) #02102899)}
.dw-cuff.down .c-wrist{animation:cuffarm var(--close) reverse both}.c-wrist svg{display:block;width:100%;overflow:visible}
.c-wrist .glow{animation:dwbreathe 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}
@keyframes cuffarm{0%{transform:translate(-22%,62%) rotate(26deg)}100%{transform:none}}
.dw-cuff .c-stem{position:absolute;left:calc(56*var(--u));bottom:calc(52*var(--u));width:calc(300*var(--u));height:calc(260*var(--u));overflow:visible;transform-origin:12% 92%;animation:cuffstem var(--open) both}
.dw-cuff.down .c-stem{opacity:0;transition:opacity .1s}
@keyframes cuffstem{0%{transform:scale(.05,.05)}100%{transform:none}}
.c-stem .back{fill:var(--c);fill-opacity:.62;stroke:var(--rim-b);stroke-width:1.6}.c-stem .shine{fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round;stroke-opacity:.8}
.c-sheet{flex:1;min-height:0;display:flex;flex-direction:column;padding:calc(16*var(--u)) calc(24*var(--u)) calc(14*var(--u));margin-top:calc(-2*var(--u));--body:.965}
.dw-cuff .dw-tabs{padding-left:calc(26*var(--u));z-index:1}
.c-top{position:absolute;right:calc(30*var(--u));top:calc(-39*var(--u));z-index:2}
.c-facts{display:flex;align-items:center;gap:calc(20*var(--u));color:#fff;text-shadow:0 0 calc(3*var(--u)) #04122c,0 1px calc(5*var(--u)) #04122c;font-size:calc(18*var(--t))}.c-facts .dw-num{font-size:calc(27*var(--t))}.c-facts .fact{display:flex;align-items:center;gap:.35em}.c-facts .dw-icon{filter:drop-shadow(0 0 2px #04122c)}
.c-body{flex:1;min-height:0;position:relative}.c-body>.page{position:absolute;inset:0;animation:cuffpage .26s ease-out}
@keyframes cuffpage{from{opacity:0;transform:translateX(calc(18*var(--u)))}}
.c-foot{display:flex;align-items:center;justify-content:space-between;gap:calc(14*var(--u));padding-top:calc(8*var(--u))}
.c-ping{display:flex!important;align-items:center;gap:calc(9*var(--u));font:600 calc(17*var(--t)) Fredoka,system-ui;padding:calc(1*var(--u)) calc(16*var(--u)) calc(1*var(--u)) calc(4*var(--u));opacity:.72}.c-ping.full{opacity:1}
.c-ping>.dw-icon{position:absolute;left:calc(18*var(--u));font-size:calc(18*var(--u))}
.c-hints{display:flex;gap:calc(18*var(--u))}

.page.orders{display:grid;grid-template-columns:1.32fr 1fr;gap:calc(18*var(--u))}.page.orders h3{margin:calc(2*var(--u)) 0 calc(8*var(--u))}
.o-curb{display:grid;gap:calc(8*var(--u));margin-bottom:calc(10*var(--u))}.o-curb:empty{display:none}
.o-car{display:flex;flex-wrap:wrap;align-items:center;gap:calc(6*var(--u)) calc(12*var(--u));padding:calc(8*var(--u)) calc(16*var(--u)) calc(9*var(--u))}
.o-car .bay{font-size:calc(32*var(--t));line-height:1;font-weight:700}.o-car .bay:empty{display:none}.o-car .what{flex:1}.o-car .what b{font-size:calc(17*var(--t))}
.o-car .acts{display:flex;gap:calc(8*var(--u));width:100%}.o-car .acts .dw-button{flex:1;font-size:calc(14.5*var(--t));padding:calc(7*var(--u)) calc(10*var(--u));min-height:calc(max(34px,37*var(--u)))}
.o-car.m2,.o-car.m3{--a:#fff0e6;--b:#ffd0bd;--c:#ff927c;--rim-b:#d5432f;--ink:#3f0d06;--dim:#6d2115;--deep:#5e0f0a;--well:#ffb9a6}
.dew .left.dw-num{font-size:calc(20*var(--t));padding:0 .3em;border-radius:.6em}.left.soon{background:#ffd069;color:#3d1e00}.left.late{background:#ff6450;color:#2d0503}
.o-order{margin-bottom:calc(14*var(--u));display:grid;gap:calc(6*var(--u))}
.o-head{display:flex;align-items:center;gap:calc(9*var(--u))}.o-head>b{font-size:calc(18*var(--t))}.o-head>.left{margin-left:auto}.o-head .dw-tote{font-size:calc(17*var(--u))}
.dew .o-line{display:flex;align-items:center;gap:calc(11*var(--u));width:100%;padding:calc(5*var(--u)) calc(16*var(--u)) calc(5*var(--u)) calc(9*var(--u));min-height:calc(60*var(--u))}
.o-line .dw-toy{width:calc(50*var(--u));height:calc(50*var(--u))}.o-line .what{flex:1;min-width:0}.o-line .what b{font-size:calc(16.5*var(--t));line-height:1.15;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.o-line .tags{display:flex;align-items:center;gap:calc(8*var(--u));font-size:calc(13.5*var(--t))}.dew .size{font:600 calc(13*var(--t))/1 Fredoka,system-ui;padding:.22em .5em .26em;border-radius:.55em .4em .6em .45em;background:var(--well);color:var(--ink)}
.dew .none{color:#8f1d10;background:#ffd3c8;border-radius:.7em;padding:0 .55em;font-weight:600}
.temp{display:inline-flex;align-items:center;gap:.2em;font-weight:600;color:color-mix(in srgb,var(--ink) 62%,#1f7fd0)}.temp .dw-icon{font-size:calc(12*var(--t))}
.o-line .spot{display:flex;align-items:center;gap:calc(9*var(--u));width:calc(174*var(--u))}.o-line .spot b{display:block;font-size:calc(20*var(--t));line-height:1.05}.dew .o-line .spot small{font-size:calc(13*var(--t));line-height:1.15;display:block}
.o-line.now{--b:color-mix(in srgb,#ffe7a6 70%,var(--a));--a:#fffdf2;--c:#ffc34d;--rim-b:#e09a1c;--ink:#352100;--dim:#6a4a10;--well:#ffe3a0;--body:1}
.o-line.past{opacity:.66;min-height:calc(44*var(--u))}.o-line.past .dw-toy{width:calc(36*var(--u));height:calc(36*var(--u))}
.o-more{display:flex;gap:calc(8*var(--u));padding:calc(2*var(--u)) 0 calc(6*var(--u)) calc(20*var(--u));animation:dwin var(--pop)}.o-more .dw-button{font-size:calc(14*var(--t));padding:calc(7*var(--u)) calc(12*var(--u));min-height:calc(max(34px,37*var(--u)))}
.o-offers{display:grid;gap:calc(11*var(--u))}.o-offer{padding:calc(11*var(--u)) calc(16*var(--u)) calc(13*var(--u));animation:dwin var(--pop) both}
.o-offer.hot{--a:#fffbe9;--b:#ffe39a;--c:#ffb347;--rim-b:#d9780c;--ink:#3d1e00;--dim:#6b3f05;--deep:#6b3500;--well:#ffd27a}
.o-toys{display:flex;flex-wrap:wrap;gap:calc(10*var(--u));padding:calc(5*var(--u)) 0}.o-toy{position:relative}.o-toy .dw-land{position:absolute;right:calc(-6*var(--u));bottom:calc(-1*var(--u));font-size:calc(12.5*var(--u))}.o-toy .size,.o-toy .many{position:absolute;left:0;top:0}.o-toy .many{font:700 calc(13*var(--t))/1 Fredoka,system-ui;padding:.25em .4em;border-radius:1em;background:var(--ink);color:#fff}
.o-foot{display:flex;align-items:center;gap:calc(9*var(--u))}.o-foot .left{margin-left:auto}.o-foot .pay{font:600 calc(15*var(--t)) Fredoka,system-ui;white-space:nowrap}.o-foot .dw-button{font-size:calc(15*var(--t));padding:calc(7*var(--u)) calc(14*var(--u)) calc(8*var(--u));min-height:calc(max(36px,38*var(--u)))}

.talks{display:grid;gap:calc(14*var(--u));justify-items:start;padding:calc(6*var(--u))}.talks .dw-bubble{max-width:calc(620*var(--u));animation:dwin var(--pop) both;animation-delay:calc(var(--i)*40ms)}
.crewlist{display:grid;grid-template-columns:1fr 1fr;gap:calc(13*var(--u));padding:calc(4*var(--u))}
.crewcard{display:flex;align-items:center;gap:calc(14*var(--u));padding:calc(11*var(--u)) calc(20*var(--u)) calc(12*var(--u)) calc(13*var(--u));min-height:calc(94*var(--u))}.crewcard .grow{flex:1;min-width:0}.crewcard .grow>b{font-size:calc(19*var(--t));display:block;line-height:1.1}.crewcard .doing{font-size:calc(14.5*var(--t));margin-top:.2em}
.crewcard .who{width:calc(66*var(--u));height:calc(66*var(--u));flex:none;border-radius:55% 45% 52% 48%/58% 52% 48% 42%;display:grid;place-items:center;overflow:hidden;background:linear-gradient(#ffffffd0,#fff0 46%),radial-gradient(circle at 50% 115%,#fff,transparent 62%),var(--hue);box-shadow:inset 0 0 0 2px #ffffffb8,0 1px 0 1px var(--rim-b);color:#1c1430}.crewcard .who b{font-size:calc(31*var(--u))}.crewcard .who>*{max-width:100%;max-height:100%}
.crewcard.away{opacity:.62}.crewcard.away .who{filter:grayscale(.85)}.crewcard .dw-button{font-size:calc(14*var(--t));padding:calc(7*var(--u)) calc(12*var(--u))}

.page.map{display:grid;grid-template-columns:auto 1fr;gap:calc(12*var(--u))}.m-floors{display:grid;gap:calc(8*var(--u));align-content:center}.m-floor[aria-pressed=true]{--b:#ffd666;--a:#fff6d6;--c:#ff9d2a;--rim-b:#d9780c;--ink:#3d1e00}.dew .m-floor[aria-pressed=true]{color:#3d1e00;--body:1}.dew .m-floor{justify-content:flex-start;min-width:calc(128*var(--u))}
.m-floor.here span:before{content:"";display:inline-block;width:.6em;height:.6em;border-radius:50%;background:#ff5d8f;box-shadow:0 0 0 2px #fff;margin-right:.5em}
.m-stage{position:relative;min-width:0;min-height:0}.m-sheet{position:absolute;inset:0;cursor:crosshair}.m-sheet>svg{width:100%;height:100%;overflow:visible}
.m-sheet .slabs rect{fill:var(--well);stroke:var(--rim-b);stroke-opacity:.35;stroke-width:.4}
.m-sheet .land{fill:var(--l);stroke:#fff;stroke-width:.7;stroke-opacity:.85;filter:drop-shadow(0 .5px 0 var(--e))}
.m-name{display:flex;flex-direction:column;align-items:center;gap:.1em;font-family:Fredoka,system-ui;font-weight:600;line-height:1.05;text-align:center;color:#10203a;-webkit-text-stroke:.3em #ffffffe0;paint-order:stroke fill}.m-name.mark span{display:none}.m-name .dw-land{font-size:.86em;box-shadow:inset 0 0 0 .1em #ffffff8c,0 0 0 .1em var(--w1)}
.m-sheet .baypin{fill:#ffcf5c;stroke:#6b3500;stroke-width:1.6}.m-sheet text{font:700 15px Fredoka,system-ui;text-anchor:middle;fill:#3d1e00}
.m-sheet .cartpin circle{fill:#fff;stroke:#0f324d;stroke-width:2}.m-sheet .cartpin{color:#0f324d}
.m-sheet .you path{fill:#ff5d8f;stroke:#fff;stroke-width:2.4}.m-sheet .you circle{fill:#fff}.m-sheet .you .pulse{fill:#ff5d8f;fill-opacity:.3;animation:dwbreathe 1.6s ease-in-out infinite}
.m-sheet .flag{fill:#19c6df;stroke:#04384a;stroke-width:1.4}.m-sheet .pole{stroke:#04384a;stroke-width:2.6;stroke-linecap:round}.m-sheet .flags ellipse{fill:#04384a;opacity:.4}
.m-word{position:absolute;right:calc(6*var(--u));bottom:calc(-34*var(--u));display:none}
@media(max-height:520px){.dw-cuff .c-open{left:90px;right:10px;top:8px;bottom:8px}.dw-cuff .c-wrist{width:130px}.dw-cuff .c-stem{display:none}.c-hints{display:none}.crewcard{min-height:0}}
`
