// The look of the map on the raised cuff, and of the piece of it beside an order.
export const mapCss = `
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
.page.map,.o-way{--you:#f03a78;--ground:var(--well)}
.dw-night .page.map,.dw-night .o-way{--you:#ff6f9e;--ground:color-mix(in srgb,var(--well) 28%,var(--b))}
.m-stage{position:relative;min-width:0;margin-block:calc(-1*var(--s-12))}.m-sheet{position:absolute;inset:0;cursor:crosshair}.m-sheet>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.m-sheet .slabs rect{fill:var(--ground)}
.m-sheet .land{fill:var(--calm);stroke:var(--shore);stroke-width:.7;transition:fill var(--slow)}
.m-sheet .land.want{fill:var(--lit);stroke:var(--edge);stroke-width:.9}
.m-sheet .land.next{fill:#ffcf5c;stroke:#e57d0c;stroke-width:.8;animation:mapglow 1.6s ease-in-out infinite} /* own: bold sap, as a land */
@keyframes mapglow{50%{stroke:var(--sap-a);stroke-width:1.4}}
.pin{transform:scale(var(--pin,1))}
.m-over{position:absolute;inset:0;pointer-events:none}.m-over>*{position:absolute;left:0;top:0;will-change:transform}.m-over .off{visibility:hidden}
.m-over .dw-land,.m-slice>.dw-land{font-size:max(9.5px,calc(12*var(--u))) /* own: a drawing */;box-shadow:inset 0 0 0 1.5px #ffffff8c,0 0 0 1.5px var(--w1)}
.dew .m-name{font:var(--f-key);line-height:1.1;white-space:nowrap;color:var(--word,var(--dim));-webkit-text-stroke:.34em color-mix(in srgb,var(--b) 88%,transparent);paint-order:stroke fill}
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
`
