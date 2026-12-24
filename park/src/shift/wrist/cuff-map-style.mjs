// The look of the map on the raised cuff, and of the piece of it beside an order. The relief itself is paint: cuff-map-relief.mjs.
export const mapCss = `
/* ---- map ---- */
.page.map{display:grid;grid-template-columns:calc(118*var(--u) + 138*var(--t)) minmax(0,1fr);gap:0}
.page.map,.o-way{--you:#f0285f;--plate-a:#fff;--plate-b:color-mix(in srgb,var(--b) 55%,#fff);--plate-rim:color-mix(in srgb,var(--deep) 22%,transparent)}
.dw-night .page.map,.dw-night .o-way{--you:#ff5f92;--plate-a:var(--a);--plate-b:var(--b);--plate-rim:color-mix(in srgb,var(--rim-b) 60%,transparent)}
/* The floors: small models on plates of glass, close above each other. The open one lies in a lit capsule. */
.m-floors{display:grid;margin-left:calc(-1*var(--s-12))}
.dew .m-floor{display:flex;align-items:center;gap:var(--s-12);z-index:calc(1 + var(--i));padding:0 var(--s-16) 0 var(--s-6);font:var(--f-title);min-height:calc(max(44px,57*var(--u)));color:var(--ink);isolation:isolate}
.m-floor svg{width:calc(134*var(--u));height:calc(94*var(--u));margin-block:calc(-20*var(--u)) calc(-17*var(--u));margin-inline:calc(-6*var(--u));overflow:visible;flex:none;transition:transform var(--pop)} /* own: the models overlap */
.m-floor .under{fill:var(--deep);fill-opacity:.2;filter:blur(3px)}.m-floor .top{fill:color-mix(in srgb,var(--b) 40%,#46a9dc);fill-opacity:.82;stroke:#fff;stroke-width:2.4;transition:fill var(--slow)}.m-floor .edge{fill:var(--rim-b);fill-opacity:.75;stroke:var(--rim-a);stroke-width:1}.m-floor .wet{fill:#fff;fill-opacity:.55}
.dw-night .m-floor .top{stroke:var(--rim-a)}.dw-night .m-floor .wet{fill-opacity:.14}
.m-floor+.m-floor:after{content:"";position:absolute;right:0;top:0;height:1.5px;left:calc(132*var(--u));background:linear-gradient(90deg,transparent,#ffffffb0 30%,transparent);opacity:.8}.dw-night .m-floor+.m-floor:after{opacity:.3}
.m-floor:before{content:"";position:absolute;inset:calc(1*var(--u)) 0;z-index:-1;border-radius:99px;opacity:0;transition:opacity var(--fade);background:linear-gradient(#ffffffe0,color-mix(in srgb,var(--focus-a) 80%,transparent));box-shadow:0 0 0 calc(2.2*var(--u)) #fff,0 0 0 calc(4.6*var(--u)) var(--focus),0 0 calc(16*var(--u)) calc(4*var(--u)) color-mix(in srgb,var(--focus) 62%,transparent),inset 0 0 calc(8*var(--u)) color-mix(in srgb,var(--focus) 45%,transparent)}
.dw-night .m-floor:before{background:color-mix(in srgb,var(--a) 82%,var(--focus));box-shadow:0 0 0 calc(2*var(--u)) var(--focus-a),0 0 0 calc(4.2*var(--u)) var(--focus),0 0 calc(18*var(--u)) calc(4*var(--u)) color-mix(in srgb,var(--focus) 50%,transparent)}
.m-floor[aria-pressed=true]:before{opacity:1}.m-floor[aria-pressed=true] svg{transform:scale(1.04)}
.m-floor i{font:var(--f-small);line-height:1.6;min-width:1.6em;text-align:center;border-radius:1em;background:linear-gradient(var(--plate-a),var(--plate-b));color:var(--ink);box-shadow:0 0 0 1.5px var(--plate-rim),0 2px 3px color-mix(in srgb,var(--deep) 25%,transparent)}.m-floor i:empty{display:none}
.m-floor i.next{background:linear-gradient(var(--sap-a),var(--sap) 60%);color:#3d1e00;box-shadow:0 0 0 1.5px #d98a1d} /* own: ink on sap, as a chip */
.m-floor.here span:after{content:"";display:inline-block;width:.62em;height:.62em;border-radius:50%;background:var(--you);box-shadow:0 0 0 2px #fff,0 2px 4px color-mix(in srgb,var(--deep) 45%,transparent);margin-left:var(--s-12);vertical-align:.04em}
.m-floor span{white-space:nowrap}
.m-word{margin-top:var(--s-32);margin-left:var(--s-8);color:var(--ink);font:var(--f-body);max-width:14em;position:relative}
.m-word:empty{display:none}.m-word:before{content:"";position:absolute;left:0;right:calc(-3*var(--s-12));top:calc(-1*var(--s-16));height:1.5px;background:linear-gradient(90deg,transparent,#ffffffc0 25% 70%,transparent)}.dw-night .m-word:before{opacity:.3}
.m-stage{position:relative;min-width:0;margin-block:calc(-1*var(--s-8)) 0}.m-sheet{position:absolute;inset:0;cursor:crosshair}.m-sheet>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.m-art{position:absolute;pointer-events:none}
/* The next land breathes: only this line of light moves, the relief is a still picture. */
.m-sheet .glow{fill:none;stroke:#fff3c0;stroke-width:calc(2.6*var(--u));vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 calc(5*var(--u)) var(--sap));animation:mapglow 1.8s ease-in-out infinite} /* own: light on amber */
@keyframes mapglow{0%,100%{opacity:.25}50%{opacity:1}}
.pin{transform:scale(var(--pin,1))}
.m-over{position:absolute;inset:0;pointer-events:none}.m-over>*{position:absolute;left:0;top:0;will-change:transform}.m-over .off{visibility:hidden}
.m-over .dw-land,.m-slice>.dw-land{font-size:max(11px,calc(14.5*var(--u))) /* own: a drawing */;box-shadow:inset 0 0 0 1.5px #ffffff50,0 0 0 calc(2.2*var(--u)) #f4f7ff,0 0 0 calc(3.2*var(--u)) color-mix(in srgb,var(--deep) 30%,transparent),0 calc(4*var(--u)) calc(6*var(--u)) color-mix(in srgb,#081c48 50%,transparent)}
.dew .m-name{font:var(--f-small);line-height:1.1;white-space:nowrap;padding:var(--s-4) calc(10*var(--u)) calc(var(--s-4) + 1px) /* own: snug */;border-radius:99px;color:var(--ink);background:linear-gradient(var(--plate-a) 40%,var(--plate-b));box-shadow:0 0 0 1px var(--plate-rim),inset 0 1.5px 0 #ffffffc0,0 calc(3*var(--u)) calc(5*var(--u)) color-mix(in srgb,#081c48 45%,transparent)} /* own: the shade of the emblem on the paint, the same at every hour */
.dw-night .dew .m-name,.dw-night .m-name{box-shadow:0 0 0 1px var(--plate-rim),0 calc(3*var(--u)) calc(6*var(--u)) #04081c} /* own: the same */
.dew .m-name.next{font:var(--f-label);line-height:1.1;box-shadow:0 0 0 calc(2*var(--u)) var(--sap),0 calc(3*var(--u)) calc(6*var(--u)) color-mix(in srgb,#081c48 50%,transparent)} /* own: the same */
.m-over .dw-land.next{box-shadow:0 0 0 calc(3*var(--u)) #fff,0 0 0 calc(5.4*var(--u)) var(--sap),0 calc(5*var(--u)) calc(8*var(--u)) color-mix(in srgb,#081c48 50%,transparent)} /* own: the same */
.dw-strong .m-name{outline:2px solid var(--ink)}.dw-strong .m-name.next{outline-offset:2px}
/* On the paint of its own land an emblem is a darker stone, or it would drown in it. */
.m-over .dw-land,.m-slice>.dw-land{background:radial-gradient(circle at 50% 112%,var(--glow),transparent 46%),linear-gradient(color-mix(in srgb,var(--w2) 62%,#170f4c),color-mix(in srgb,var(--w1) 66%,#0b0830))}.m-over .dw-land:after{opacity:.24}
/* A bay is a drop of glass with its letter. One where a guest waits is lit. */
.m-bay{display:grid;place-items:center;font:var(--f-title);line-height:1;padding-bottom:var(--sink);width:max(24px,calc(34*var(--u)));height:max(24px,calc(34*var(--u)));border-radius:50%;color:var(--ink);background:radial-gradient(ellipse 62% 40% at 50% 14%,#ffffffd0,transparent),linear-gradient(var(--a),color-mix(in srgb,var(--b) 70%,var(--focus-a)) 60%,color-mix(in srgb,var(--c) 70%,#fff));box-shadow:inset 0 0 0 calc(1.8*var(--u)) #ffffffd0,0 0 0 calc(1.5*var(--u)) color-mix(in srgb,var(--focus) 60%,var(--line)),0 calc(4*var(--u)) calc(6*var(--u)) color-mix(in srgb,var(--deep) 42%,transparent)}
.dw-night .m-bay{background:radial-gradient(ellipse 62% 40% at 50% 14%,#ffffff30,transparent),linear-gradient(var(--a),var(--b));box-shadow:inset 0 0 0 1.5px #ffffff50,0 0 0 calc(2*var(--u)) var(--focus),0 calc(4*var(--u)) calc(6*var(--u)) #04081c} /* own: the same */
.m-bay.waits{box-shadow:inset 0 0 0 calc(1.8*var(--u)) #fff,0 0 0 calc(3*var(--u)) var(--focus),0 0 calc(14*var(--u)) calc(5*var(--u)) color-mix(in srgb,var(--focus) 75%,transparent)}
.m-sheet .cartpin{color:var(--ink);filter:drop-shadow(0 3px 3px #0826484d)}.m-sheet .cartpin .bob>path{fill:var(--line);stroke:#fff;stroke-width:3}.m-sheet .cartpin .bob>circle{fill:var(--a)}.m-sheet .cartpin ellipse{fill:var(--deep);fill-opacity:.35}
.m-sheet .you .drop{fill:var(--you);stroke:#fff;stroke-width:3.4}.m-sheet .you .eye{fill:var(--you);stroke:#fff;stroke-width:4}.m-sheet .you .lit{fill:none;stroke:#fff;stroke-opacity:.75;stroke-width:2.6;stroke-linecap:round}.m-sheet .you .spot{fill:var(--deep);fill-opacity:.4}.m-sheet .you .look{fill:var(--you);fill-opacity:.42;stroke:#fff;stroke-opacity:.8;stroke-width:1.4;stroke-linejoin:round}.m-sheet .you .pulse{fill:var(--you);fill-opacity:.24}.m-sheet:not(.m-slice) .you .pulse{animation:dwbreathe 1.6s ease-in-out infinite}@keyframes dwbreathe{50%{transform:scale(1.25);opacity:.6}}
.m-sheet .flag{fill:var(--focus);stroke:var(--deep);stroke-width:1.4}.m-sheet .pole{stroke:var(--deep);stroke-width:2.6;stroke-linecap:round}.m-sheet .flags ellipse{fill:var(--deep);opacity:.4}
/* The piece beside an order: map and words lie in one glass, and the map fades out under the words. */
.m-slice{inset:3px 3px 4px calc(130*var(--u) + 70*var(--t))!important;overflow:hidden;cursor:default;pointer-events:none;border-radius:0 30px 52px 0;mask-image:linear-gradient(90deg,transparent,#000 calc(90*var(--u)),#000 calc(100% - 40*var(--u)),transparent),linear-gradient(transparent,#000 calc(20*var(--u)),#000 calc(100% - 20*var(--u)),transparent);mask-composite:intersect}
.m-slice>.dw-land{position:absolute;left:0;top:0;font-size:max(10px,calc(12*var(--u))) /* own: a drawing */}
@media(max-height:520px){.dew .m-floor svg{width:88px;height:62px;margin-block:-12px -9px}.dew .m-floor{font:var(--f-label)}} /* own: a phone held sideways */
`
