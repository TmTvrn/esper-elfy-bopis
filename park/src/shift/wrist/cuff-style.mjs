// The raised cuff: where wrist, stem and glass stand, and the pages on the glass.
export const cuffCss = `
.dw-cuff{position:fixed;inset:0;z-index:30;overflow:hidden;background:linear-gradient(75deg,#04122c8c,#04122c1f 62%,#04122c00)}
.dw-cuff .c-open{position:absolute;inset:0;animation:cuffopen .52s var(--jelly) both}
.dw-cuff.down .c-open{animation:cuffshut var(--close) both}.dw-cuff.down{background:none;transition:background .2s;pointer-events:none}
.dw-cuff{--jelly:cubic-bezier(.2,1.25,.38,1)}
@keyframes cuffopen{0%{transform:scale(.06,.03) rotate(-14deg);opacity:0}18%{opacity:1}55%{transform:scale(.97,1.05) rotate(.6deg)}100%{transform:none;opacity:1}}
@keyframes cuffshut{0%{transform:none;opacity:1}70%{opacity:1}100%{transform:scale(.05,.03) rotate(-10deg);opacity:0}}
.c-skin{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.c-skin .ga{stop-color:var(--a)}.c-skin .gb{stop-color:var(--b)}.c-skin .gc{stop-color:var(--c)}.c-skin .sun{stop-color:#fff;stop-opacity:.75}.c-skin .sun0{stop-color:#fff;stop-opacity:0}
.c-skin .wa{stop-color:color-mix(in srgb,var(--c) 12%,#4fdcec);stop-opacity:.8}.c-skin .wb{stop-color:color-mix(in srgb,var(--c) 14%,#18a9cd);stop-opacity:.88}
.c-skin .ra{stop-color:#fff}.c-skin .rm{stop-color:var(--rim-b)}.c-skin .rb{stop-color:#c9fbff}.c-skin .ha{stop-color:#fff;stop-opacity:.95}.c-skin .hb{stop-color:#fff;stop-opacity:.1}
.c-skin .shade{fill:#02142c;fill-opacity:.26;transform:translateY(calc(9*var(--u)))}.c-skin .shade2{fill:none;stroke:#02142c;stroke-opacity:.12;stroke-width:calc(20*var(--u));transform:translateY(calc(8*var(--u)))}
.c-skin .glass{fill-opacity:.955}.dw-solid .c-skin .glass{fill-opacity:1}.c-skin .rays{fill:#fff;fill-opacity:.17}
.c-skin .thick{fill:none;stroke:#fff;stroke-opacity:.6;stroke-width:calc(9*var(--u))}.c-skin .thick2{fill:none;stroke:var(--rim-b);stroke-opacity:.2;stroke-width:calc(34*var(--u))}
.c-skin .rim{fill:none;stroke-width:calc(3.2*var(--u))}.c-skin .lip{opacity:.6}.dw-night .c-skin .lip{opacity:.13}.dw-night .c-skin .sun{stop-color:#9fb8ff;stop-opacity:.3}.dw-night .c-skin .rays{fill-opacity:.07}.dw-night .c-skin .wa{stop-color:#1c7fae;stop-opacity:.7}.dw-night .c-skin .wb{stop-color:#0b4d80;stop-opacity:.85}.dw-night .c-skin .thick{stroke-opacity:.16}.c-skin .glint{fill:none;stroke:#fff;stroke-width:calc(5*var(--u));stroke-linecap:round;stroke-opacity:.9}
.c-skin .water{animation:cuffsea 7s linear infinite}.c-skin .water.back{animation:cuffsea2 11s linear infinite}.c-skin .water.back path{fill:var(--rim-b);fill-opacity:.3}.c-skin .water .line{fill:none;stroke:#fff;stroke-opacity:.9;stroke-width:calc(2.4*var(--u))}
@keyframes cuffsea{to{transform:translateX(var(--wave))}}@keyframes cuffsea2{to{transform:translateX(calc(-1*var(--wave2)))}}
.c-skin .air circle{fill:#fff;fill-opacity:.35;stroke:#fff;stroke-width:1.4;animation:cuffair var(--d) ease-in var(--w) infinite}@keyframes cuffair{0%{transform:none;opacity:0}15%{opacity:.9}80%{opacity:.7}100%{transform:translate(12px,var(--up));opacity:0}}
.dw-cuff .c-wrist{position:absolute;left:calc(-16*var(--u));bottom:calc(-26*var(--u));width:calc(286*var(--u));animation:cuffarm var(--open) both;filter:drop-shadow(0 calc(5*var(--u)) calc(9*var(--u)) #02102899)}
.dw-cuff.down .c-wrist{animation:cuffarm var(--close) reverse both}.c-wrist svg{display:block;width:100%;overflow:visible}
.c-wrist .glow{animation:dwbreathe 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}
@keyframes cuffarm{0%{transform:translate(-22%,62%) rotate(26deg)}100%{transform:none}}
.c-sheet{position:absolute;left:calc(218*var(--u));right:calc(40*var(--u));top:calc(46*var(--u));bottom:calc(34*var(--u));display:flex;flex-direction:column;padding:0 calc(34*var(--u)) calc(6*var(--u)) calc(30*var(--u))}
.c-top{display:flex;align-items:flex-end;justify-content:space-between;margin-top:calc(-15*var(--u));padding:0 calc(26*var(--u));margin-bottom:calc(12*var(--u))}.dw-cuff .dw-tabs .vine{display:none}.dw-cuff .dw-tab:not([aria-selected=true]) .dw-skin{opacity:0}.dw-cuff .dw-tab{min-height:calc(max(38px,40*var(--u)))}
.c-facts{display:flex;align-items:center;gap:calc(18*var(--u));font-size:calc(17*var(--t));font-weight:600;padding-bottom:calc(3*var(--u))}.c-facts .dw-num{font-size:calc(29*var(--t))}.dew .c-facts small{font-size:calc(14*var(--t));font-weight:500;color:var(--dim)}.c-facts .fact{display:flex;align-items:center;gap:.35em}
.c-body{flex:1;min-height:0;position:relative}.c-body>.page{position:absolute;inset:0;animation:cuffpage .26s ease-out}
@keyframes cuffpage{from{opacity:0;transform:translateX(calc(18*var(--u)))}}
.c-foot{display:flex;align-items:center;justify-content:space-between;gap:calc(14*var(--u));padding:calc(8*var(--u)) calc(44*var(--u)) 0 calc(4*var(--u))}.dew .c-hints{color:var(--ink)}
.c-ping{display:flex!important;align-items:center;gap:calc(9*var(--u));font:600 calc(17*var(--t)) Fredoka,system-ui;padding:calc(1*var(--u)) calc(16*var(--u)) calc(1*var(--u)) calc(4*var(--u));opacity:.72}.c-ping.full{opacity:1}
.c-ping>.dw-icon{position:absolute;left:calc(18*var(--u));font-size:calc(18*var(--u))}
.c-hints{display:flex;gap:calc(18*var(--u))}

.page.orders{display:grid;grid-template-columns:calc(272*var(--u)) 1fr;gap:calc(20*var(--u))}
.o-rail{padding:calc(4*var(--u)) calc(6*var(--u)) calc(10*var(--u)) calc(4*var(--u))}.o-vine{position:relative;display:grid;gap:calc(7*var(--u))}
.o-vine:before{content:"";position:absolute;left:calc(25*var(--u));top:calc(20*var(--u));bottom:calc(20*var(--u));width:calc(6*var(--u));border-radius:9px;background:linear-gradient(90deg,#ffffffc0,var(--rim-b));opacity:.55}
.dew .o-bud{display:flex;align-items:center;gap:calc(9*var(--u));padding:calc(6*var(--u)) calc(14*var(--u)) calc(7*var(--u)) calc(9*var(--u));min-height:calc(max(44px,52*var(--u)));width:calc(100% - 14*var(--u));transition:transform var(--pop),width var(--pop)}
.o-bud:nth-child(2n){margin-left:calc(9*var(--u))}.o-bud.open{transform:translateX(calc(7*var(--u))) scale(1.03)}
.o-vine.new .o-bud{animation:dwin var(--pop) both;animation-delay:calc(var(--i)*var(--gap))}
.o-bud .mark{width:calc(34*var(--u));flex:none;display:grid;place-items:center;font-size:calc(19*var(--u))}.o-bud .mark b{font-size:calc(29*var(--t));line-height:1}
.o-bud .who{flex:1;min-width:0}.o-bud .who b{display:block;font-size:calc(16.5*var(--t));line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dew .o-bud .who small{font-size:calc(13*var(--t));display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.o-bud.open{--a:#fffdf0;--b:#ffe9ad;--c:#ffc24a;--rim-b:#dd9312;--ink:#352100;--dim:#6a4708;--well:#ffdf95;--deep:#7a4a00;--body:1}
.o-bud.m2:not(.open),.o-bud.m3:not(.open){--a:#fff0e6;--b:#ffd0bd;--c:#ff927c;--rim-b:#d5432f;--ink:#3f0d06;--dim:#6d2115;--deep:#5e0f0a;--well:#ffb9a6}
.o-bud.offer:not(.open) .dw-skin{opacity:.72}.o-bud.hot .mark{color:#c26a00}
.dew .left.dw-num{font-size:calc(17.5*var(--t));padding:0 .3em;border-radius:.6em}.left.soon{background:#ffd069;color:#3d1e00}.left.late{background:#ff6450;color:#2d0503}
.o-open{padding:calc(2*var(--u)) calc(6*var(--u)) calc(12*var(--u));display:flex;flex-direction:column;gap:calc(12*var(--u))}
.o-head{display:flex;flex-wrap:wrap;align-items:center;gap:calc(6*var(--u)) calc(12*var(--u))}.o-head h2{font-size:calc(30*var(--t));line-height:1.05}.o-head .dw-tote{font-size:calc(23*var(--u))}
.o-lines{display:grid;grid-template-columns:1fr 1fr;gap:calc(13*var(--u))}.o-open.new .o-line{animation:dwin var(--pop) both;animation-delay:calc(var(--i)*45ms)}
.dew .o-line{display:flex;align-items:center;gap:calc(12*var(--u));padding:calc(10*var(--u)) calc(16*var(--u)) calc(12*var(--u)) calc(8*var(--u));min-height:calc(172*var(--u));color:var(--ink)}
.o-line .dw-toy{width:calc(142*var(--u));height:calc(142*var(--u));flex:none;margin:calc(-10*var(--u)) 0;filter:drop-shadow(0 calc(5*var(--u)) calc(4*var(--u)) #06203a55)}
.o-line .spot{flex:1;min-width:0}.o-line .at{display:flex;align-items:center;gap:calc(9*var(--u))}.o-line .at .dw-land{font-size:calc(17*var(--u))}
.o-line .at b{font-size:calc(50*var(--t));line-height:.98;white-space:nowrap;letter-spacing:-.01em}.o-line .land{font:600 calc(21*var(--t))/1.15 Fredoka,system-ui;margin-top:calc(2*var(--u))}
.o-line .thing{font-size:calc(14.5*var(--t));color:var(--dim);margin-top:calc(4*var(--u));line-height:1.2}.o-line .tags{display:flex;flex-wrap:wrap;align-items:center;gap:calc(3*var(--u)) calc(8*var(--u));font-size:calc(13*var(--t));margin-top:calc(4*var(--u))}
.dew .size{font:600 calc(13*var(--t))/1 Fredoka,system-ui;padding:.22em .5em .26em;border-radius:.55em .4em .6em .45em;background:var(--well);color:var(--ink)}
.dew .none{color:#8f1d10;background:#ffd3c8;border-radius:.7em;padding:0 .55em;font-weight:600}
.temp{display:inline-flex;align-items:center;gap:.2em;font-weight:600;color:color-mix(in srgb,var(--ink) 62%,#1f7fd0)}.temp .dw-icon{font-size:calc(12*var(--t))}
.o-line.now{--a:#fffdf2;--b:#ffeebd;--c:#ffc95c;--rim-b:#e09a1c;--ink:#352100;--dim:#66460c;--well:#ffe3a0;--body:1}
.one .o-lines{grid-template-columns:1fr}.dew .one .o-line{min-height:calc(230*var(--u));gap:calc(26*var(--u));padding-left:calc(30*var(--u))}.one .o-line .dw-toy{width:calc(226*var(--u));height:calc(226*var(--u))}.one .o-line .at b{font-size:calc(84*var(--t))}.one .o-line .at .dw-land{font-size:calc(27*var(--u))}.one .o-line .land{font-size:calc(31*var(--t))}.one .o-line .thing{font-size:calc(18*var(--t))}
.dew .two .o-line{min-height:calc(214*var(--u));gap:calc(8*var(--u))}.two .o-line .dw-toy{width:calc(150*var(--u));height:calc(150*var(--u));margin-left:calc(-6*var(--u))}.two .o-line .at b{font-size:calc(56*var(--t))}
.o-open{height:100%;box-sizing:border-box}.o-way{flex:1 1 0;min-height:calc(130*var(--u));display:flex;align-items:center;gap:calc(20*var(--u));padding-left:calc(16*var(--u));animation:dwin var(--open) .08s both}.o-way .words{flex:none;width:calc(190*var(--u))}.o-way b{display:block;font:700 calc(30*var(--t))/1.1 Fredoka,system-ui}.dew .o-way p,.dew .o-way small{font-size:calc(15*var(--t))}
.m-sheet.m-slice{position:relative;inset:auto;flex:1;align-self:stretch;cursor:default;pointer-events:none;overflow:hidden;margin:0 calc(24*var(--u)) calc(6*var(--u)) 0;border-radius:calc(70*var(--u)) calc(38*var(--u)) calc(60*var(--u)) calc(44*var(--u))/calc(46*var(--u)) calc(52*var(--u)) calc(40*var(--u)) calc(56*var(--u));background:var(--well);box-shadow:inset 0 0 0 calc(2.5*var(--u)) #ffffffd0,inset 0 calc(5*var(--u)) calc(16*var(--u)) #06203a40,0 0 0 1px var(--rim-b)}.m-slice>svg{position:absolute;inset:0}.m-slice .land:not(.next){fill:color-mix(in srgb,var(--l) 48%,var(--b))}.m-slice .land.next{fill:#ffd873;stroke:#e08a00}
.o-more{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:calc(9*var(--u));animation:dwin var(--pop)}.o-more .dw-button,.o-foot .dw-button:not(.big){font-size:calc(15*var(--t));padding:calc(8*var(--u)) calc(15*var(--u))}
.o-foot{display:flex;flex-wrap:wrap;align-items:center;gap:calc(12*var(--u))}.o-foot .pay{font:600 calc(16*var(--t)) Fredoka,system-ui;display:flex;align-items:center;gap:.4em}
.o-past{display:flex;flex-wrap:wrap;gap:calc(14*var(--u))}.gone{display:flex;align-items:center;gap:calc(5*var(--u));opacity:.8}.gone .dw-toy{width:calc(40*var(--u));height:calc(40*var(--u))}.gone.got .dw-icon{color:var(--good)}
.o-none{padding:calc(70*var(--u)) 0 0;text-align:center}.o-none .idle{width:calc(120*var(--u));height:calc(120*var(--u));margin-bottom:calc(6*var(--u))}
.no-orders>.o-rail{display:none}.no-orders{grid-template-columns:1fr!important}

.talks{display:grid;gap:calc(14*var(--u));justify-items:start;padding:calc(6*var(--u))}.talks .dw-bubble{max-width:calc(620*var(--u));animation:dwin var(--pop) both;animation-delay:calc(var(--i)*40ms)}
.crewlist{display:grid;grid-template-columns:1fr 1fr;gap:calc(13*var(--u));padding:calc(4*var(--u))}
.crewcard{display:flex;align-items:center;gap:calc(14*var(--u));padding:calc(11*var(--u)) calc(20*var(--u)) calc(12*var(--u)) calc(13*var(--u));min-height:calc(94*var(--u))}.crewcard .grow{flex:1;min-width:0}.crewcard .grow>b{font-size:calc(19*var(--t));display:block;line-height:1.1}.crewcard .doing{font-size:calc(14.5*var(--t));margin-top:.2em}
.crewcard .who{width:calc(66*var(--u));height:calc(66*var(--u));flex:none;border-radius:55% 45% 52% 48%/58% 52% 48% 42%;display:grid;place-items:center;overflow:hidden;background:linear-gradient(#ffffffd0,#fff0 46%),radial-gradient(circle at 50% 115%,#fff,transparent 62%),var(--hue);box-shadow:inset 0 0 0 2px #ffffffb8,0 1px 0 1px var(--rim-b);color:#1c1430}.crewcard .who b{font-size:calc(31*var(--u))}.crewcard .who>*{max-width:100%;max-height:100%}
.crewcard.away{opacity:.62}.crewcard.away .who{filter:grayscale(.85)}.crewcard .dw-button{font-size:calc(14*var(--t));padding:calc(7*var(--u)) calc(12*var(--u))}

.page.map{margin:calc(-10*var(--u)) calc(-14*var(--u)) calc(-40*var(--u)) 0}
.m-floors{position:absolute;left:calc(-4*var(--u));top:calc(20*var(--u));z-index:1;display:grid}
.dew .m-floor{display:flex;align-items:center;gap:calc(10*var(--u));margin-bottom:calc(-2*var(--u));z-index:calc(9 - var(--i));transition:transform var(--pop);padding-right:calc(12*var(--u));font:600 calc(17*var(--t)) Fredoka,system-ui;min-height:calc(max(44px,54*var(--u)))}
.m-floor svg{width:calc(112*var(--u));height:calc(50*var(--u));overflow:visible}.m-floor .top{fill:var(--b);stroke:var(--rim-b);stroke-width:2}.m-floor .edge{fill:var(--rim-b);fill-opacity:.7}.m-floor .wet{fill:#fff;fill-opacity:.8}
.m-floor span{opacity:.75}.m-floor[aria-pressed=true]{transform:translateX(calc(20*var(--u))) scale(1.08)}.m-floor[aria-pressed=true] span{opacity:1}.m-floor[aria-pressed=true] .top{fill:#ffd666;stroke:#d9780c}.m-floor[aria-pressed=true] .edge{fill:#d9780c}
.m-floor i{font:700 calc(13*var(--t))/1.45 Fredoka,system-ui;min-width:1.5em;text-align:center;border-radius:1em;background:#ffb52e;color:#3d1e00}.m-floor i:empty{display:none}
.m-floor.here span:after{content:"";display:inline-block;width:.6em;height:.6em;border-radius:50%;background:#ff3d7a;box-shadow:0 0 0 2px #fff;margin-left:.5em}
.m-stage{position:absolute;inset:0}.m-sheet{position:absolute;inset:0 0 0 calc(120*var(--u));cursor:crosshair}.m-sheet>svg{width:100%;height:100%;overflow:visible}
.m-sheet .slabs rect{fill:var(--well);stroke:#fff;stroke-opacity:.6;stroke-width:.6}
.m-sheet .land{fill:color-mix(in srgb,var(--l) 34%,var(--b));stroke:#fff;stroke-width:.8;stroke-opacity:.9;transition:fill .3s}.m-sheet:not(.some) .land{fill:color-mix(in srgb,var(--l) 70%,var(--b))}
.m-sheet .land.want{fill:color-mix(in srgb,var(--l) 88%,#fff);stroke:#ffa61f;stroke-width:1.1;stroke-opacity:1}.m-sheet .land.next{animation:mapglow 1.5s ease-in-out infinite}@keyframes mapglow{50%{stroke:#fff3c4;stroke-width:1.9}}
.m-name{display:flex;flex-direction:column;align-items:center;gap:.1em;font-family:Fredoka,system-ui;font-weight:600;line-height:1.05;text-align:center;color:#10203a;-webkit-text-stroke:.3em #ffffffe0;paint-order:stroke fill}.m-name.mark:not(.want) span{display:none}.m-sheet.some .m-name:not(.want){opacity:.62}.m-name.want{font-size:1.24em}.m-name.want .dw-land{box-shadow:0 0 0 .14em #ffb52e,0 0 .7em #ffb52e}.m-name .dw-land{font-size:.86em;box-shadow:inset 0 0 0 .1em #ffffff8c,0 0 0 .1em var(--w1)}
.m-sheet .baypin{fill:#ffcf5c;stroke:#6b3500;stroke-width:1.6}.m-sheet text{font:700 15px Fredoka,system-ui;text-anchor:middle;fill:#3d1e00}
.m-sheet .cartpin{color:#0f324d}.m-sheet .cartpin path:first-child{fill:#ffb52e}.m-sheet .cartpin .bob>path{fill:#ffb52e;stroke:#fff;stroke-width:3}.m-sheet .cartpin circle{fill:#fff}.m-sheet .cartpin ellipse{fill:#06203a;fill-opacity:.35}.m-sheet .cartpin .bob{animation:mapbob 1.5s ease-in-out infinite}@keyframes mapbob{50%{transform:translateY(-5px)}}
.m-sheet .you path{fill:#ff5d8f;stroke:#fff;stroke-width:2.4}.m-sheet .you circle{fill:#fff}.m-sheet .you .pulse{fill:#ff5d8f;fill-opacity:.3;animation:dwbreathe 1.6s ease-in-out infinite}
.m-sheet .flag{fill:#19c6df;stroke:#04384a;stroke-width:1.4}.m-sheet .pole{stroke:#04384a;stroke-width:2.6;stroke-linecap:round}.m-sheet .flags ellipse{fill:#04384a;opacity:.4}
.m-word{position:absolute;right:calc(6*var(--u));bottom:calc(-34*var(--u));display:none}
.dw-cuff[data-page=messages] .c-body,.dw-cuff[data-page=crew] .c-body{padding:0}
@media(max-height:520px){.c-facts small,.dew .o-way{display:none}.dew .one .o-line,.dew .two .o-line{min-height:104px;padding-left:8px;gap:10px}.dew .two .o-line .dw-toy{width:60px;height:60px;margin-left:0}.dew .two .o-line .at b{font-size:29px}.one .o-line .dw-toy{width:120px;height:120px}.one .o-line .at b{font-size:46px}.c-sheet{left:86px;right:14px;top:30px;bottom:16px;padding:0 20px 2px 18px}.c-top{margin-top:-12px;margin-bottom:5px}.dw-cuff .c-wrist{width:130px}.c-hints:not(:has(.c-away)){display:none}.dew .c-away{min-height:36px;padding:4px 14px}.dew .o-line .dw-toy{width:62px;height:62px}.crewcard{min-height:0}.page.orders{grid-template-columns:218px 1fr;gap:10px}.dew .o-line{min-height:92px}.o-line .at b{font-size:29px}.o-line .land{font-size:15px}.o-head h2{font-size:21px}.o-open{gap:8px}.o-head{order:-2}.o-foot{order:-1}.dew .o-foot .dw-button.big{font-size:17px;min-height:40px;padding:5px 20px}.dew .o-bud{min-height:44px}.c-ping{min-height:34px}.m-sheet{left:96px}.m-floor svg{width:74px;height:33px}}
`
