// The front menu: a clock, the creature that greets you, a caption, and the pods, whose glass is drawn by glass.mjs behind them.
// One margin all round (--edge). Words lie on glass, on deep water, or on a sky that sky.mjs keeps readable at every hour.
export const homeCss = `
.dw-home{overflow:hidden;background:var(--foot);--edge:var(--s-40)}
.dw-home>canvas{position:absolute;inset:0;width:100%;height:100%}
.h-top{position:absolute;left:var(--edge);right:var(--edge);top:var(--edge);height:var(--s-40);display:flex;align-items:center;justify-content:space-between;pointer-events:none;color:var(--sky-ink)}
.h-top .time{display:flex;align-items:center;gap:var(--s-16)}.h-top .time .dw-num{font:var(--f-sign)}.dew .h-top small{color:inherit;font:var(--f-title);font-family:var(--say);font-weight:600}.h-top .bar{width:max(1px,calc(1.5*var(--u)));height:var(--s-32);background:currentColor;opacity:.6}
.dw-home{--say:Dewmarks,Elfy Text,system-ui,sans-serif}.dw-home.dw-night :is(.h-top .time,.h-foot,.h-name){text-shadow:0 calc(1.5*var(--u)) calc(2*var(--u)) color-mix(in srgb,var(--deep) 75%,transparent)}
.dw-home.dw-night{--ink:#fff8ec}
.h-hello{display:flex;align-items:center;gap:var(--s-8)}.h-hello .dw-face{width:calc(74*var(--u));height:calc(74*var(--u))}
.h-face{position:relative;display:block}.h-glad{position:absolute;left:-22%;top:-16%;width:46%;fill:none;stroke:#fff3b0;stroke-width:4.4;stroke-linecap:round;filter:drop-shadow(0 1px 2px color-mix(in srgb,var(--deep) 60%,transparent))} /* own: three strokes of joy, a drawing */
.h-hello .dw-bubble{color:var(--ink);transform-origin:100% 50%;padding:var(--s-12) var(--s-24) calc(var(--s-12) + var(--sink));animation:dwin var(--pop) both}.dew .h-hello .dw-bubble{max-width:calc(540*var(--u))}.h-hello .dw-bubble p{text-wrap:balance;font:var(--f-title);font-family:var(--say)}
.h-pod{position:absolute!important}
/* The names hang on their pods like the tags on presents. In the dark they are plum with light in the edge, by day the glass of the hour. */
.h-names{position:absolute;inset:0;pointer-events:none;z-index:calc(var(--l-ring) + 1)}
.dew .h-name{position:absolute;padding:var(--s-8) var(--s-24) calc(var(--s-8) + var(--sink));font:var(--f-title);white-space:nowrap;transform-origin:50% -40%}
/* A thin dark wall: the words get the room. */
.dw-night .h-name .dw-skin .depth{stroke-opacity:.16}.dw-night .h-name{--b:#291b55;--rim-b:#ff9ce4;--c:color-mix(in srgb,var(--rim-b) 34%,#3f2270);--gleam:.2}.dw-night .h-name .dw-skin .rim{stroke-opacity:1;stroke-width:2.2}
.h-tag{position:absolute}
/* So small a glass has no room for the thread of light under its words. */
.h-name:not(:has(.h-days)) .caustic,.h-tag .caustic{display:none}
.h-name.off{color:var(--dim)}.dw-home .h-name.lit .dw-skin .rim{stroke:color-mix(in srgb,var(--focus) 35%,#fff);stroke-width:2.8;stroke-opacity:1}
.h-name:before{content:"";position:absolute;inset:calc(9*var(--u));z-index:-2;border-radius:calc(20*var(--u));opacity:0;transition:opacity var(--slow);box-shadow:0 0 calc(18*var(--u)) calc(11*var(--u)) color-mix(in srgb,var(--focus) 85%,transparent)}.h-name.lit:before{opacity:1}.dw-strong .h-name:before{display:none} /* own: under the skin of the glass, which lies at -1 */
.dew .h-pod[disabled]{opacity:1}
.dew .h-name:has(.h-days){display:grid;justify-items:center;gap:var(--s-4);padding:var(--s-8) var(--s-32) var(--s-12)}.h-name:has(.h-days)>span{font:var(--f-title)}
.h-name b{font:var(--f-hero);font-size:calc(42*var(--t)) /* own: the one title of this screen */}
.h-days{display:flex;gap:var(--s-8)}.h-days i{width:calc(24*var(--u));height:calc(31*var(--u))}.h-days svg{display:block;width:100%;height:100%;overflow:visible}
.h-days .cup{fill:color-mix(in srgb,var(--well) 80%,var(--deep));stroke:var(--rim-b);stroke-width:1.8}.h-days .core{fill:none}.h-days .shine{fill:none;stroke:#fff;stroke-width:1.6;stroke-linecap:round;opacity:0}
.h-days .done .cup{fill:var(--good);stroke:#d9ffee}.h-days .done .shine,.h-days .now .shine{opacity:.9} /* own: the drops are a drawing */
.h-days .now .cup{fill:var(--focus);stroke:#e6fdff}.h-days .now .core{fill:#e9feff}.h-days .now{filter:drop-shadow(0 0 calc(5*var(--u)) var(--focus));animation:hseed 1.8s ease-in-out infinite}@keyframes hseed{50%{transform:scale(1.1)}} /* own: the same */
.dw-home:not(.dw-night) .h-days .cup{fill:var(--well);stroke:var(--line)}.dw-home:not(.dw-night) .h-days .done .cup{fill:var(--good)}.dw-home:not(.dw-night) .h-days .now .cup{fill:var(--focus)}
.h-foot{position:absolute;left:var(--edge);right:var(--edge);bottom:var(--edge);min-height:var(--s-48);pointer-events:none;display:grid;grid-template-columns:minmax(max-content,1fr) minmax(0,auto) minmax(max-content,1fr);column-gap:var(--s-24);align-items:center;color:#fff}
.h-foot .dw-button{justify-self:start;pointer-events:auto;font:var(--f-title);padding:var(--s-12) var(--s-24) calc(var(--s-12) + var(--sink)) var(--s-20)}.h-foot .dw-icon circle{display:none}.h-foot .dw-icon .l{stroke-width:3.2}
.h-foot .caption{position:relative;text-align:center;text-wrap:balance;padding-inline:var(--s-32)}
.h-foot .caption:before,.h-foot .caption:after{content:"";position:absolute;top:50%;height:var(--s-32);margin-top:calc(var(--s-32)/-2);width:max(1px,calc(1.5*var(--u)));background:currentColor;opacity:.6}.h-foot .caption:before{left:0}.h-foot .caption:after{right:0}.dw-home.names .caption:after{display:none}
.caption .joke{font:var(--f-title);font-family:var(--say)}.caption .wait{display:none;font:var(--f-body)}.caption.waits .wait{display:block}.caption.waits:not(.chose) .joke{display:none}.caption.waits:not(.chose) .wait{font:var(--f-title);font-family:var(--say)}
.caption.new .joke{animation:hcap var(--slow) var(--pop)}@keyframes hcap{0%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:none}}
.h-foot .hint{justify-self:end;display:flex;gap:var(--s-16);font:var(--f-label);font-family:var(--say);font-weight:500}.h-foot .dw-key{display:inline-block;font:var(--f-small);padding:.42em .7em .5em;border-radius:.85em .75em .9em .7em;color:var(--ink);background:linear-gradient(var(--a),var(--b) 60%,color-mix(in srgb,var(--b) 60%,var(--c)));box-shadow:inset 0 0 0 1.5px var(--rim-b),inset 0 0 calc(5*var(--u)) color-mix(in srgb,var(--rim-b) 60%,transparent)}
.dw-home.names .hint{display:none}
.dw-strong .h-top .time,.dw-strong.dw-home .h-top .time{padding:0 var(--s-12);border-radius:var(--s-12);background:var(--sky-ground)}
.dw-strong .h-foot .caption{padding:var(--s-4) var(--s-12);border-radius:var(--s-12);background:var(--foot)}
.dw-home :is(.h-top,.h-foot,.h-inner,.h-names){transition:opacity var(--slow)}
.dw-home:is(.asleep,.under) :is(.h-top,.h-foot,.h-inner,.h-names){opacity:0}
.dw-home.asleep>.dw-ring{visibility:hidden}
.dw-home.leaving :is(.h-top,.h-foot,.h-inner,.h-names){opacity:0;transition:opacity var(--fade)}
.h-boot{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);text-align:center;color:#fff;pointer-events:none;transition:opacity var(--slow);font:var(--f-head)}.h-boot.off{opacity:0}
.h-veil{position:absolute;inset:0;background:color-mix(in srgb,var(--deep) 36%,transparent);opacity:0;pointer-events:none;transition:opacity var(--fade)}.h-veil.on{opacity:1}
@media(max-height:520px){.dw-home{--edge:var(--s-32)}.h-top .time .dw-num{font:var(--f-head)}.dew .h-top small{font:var(--f-label);font-family:var(--say)}.h-foot .dw-button{font:var(--f-label);padding:var(--s-8) var(--s-20)}.h-days i{width:calc(17*var(--t));height:calc(22*var(--t))}.dew .h-name:has(.h-days)>span{font:var(--f-small)}.h-top{height:var(--s-32)}.h-hello .dw-bubble{display:none}.h-hello .dw-face{width:var(--s-64);height:var(--s-64)}.dew .h-name{font:var(--f-small);padding:var(--s-6) var(--s-16)}.dew .h-name:has(.h-days){padding:var(--s-4) var(--s-20) var(--s-12);gap:var(--s-2)}.h-name b{font:var(--f-head)}.caption .joke,.caption.waits:not(.chose) .wait{font:var(--f-label);font-family:var(--say)}.h-foot .hint{font:var(--f-note);font-family:var(--say)}.h-foot .dw-key{font:var(--f-key)}
.tight .h-foot .hint,.tight .h-name:has(.h-days)>span,.tight .caption:after{display:none}.tight .h-foot{grid-template-columns:max-content minmax(0,1fr)}.dew.tight .h-name{padding:var(--s-2) var(--s-12)}.dew.tight .h-name:has(.h-days){padding:var(--s-6) var(--s-20) var(--s-8)}.h-foot{min-height:44px}}
`
