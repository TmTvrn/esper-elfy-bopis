// The front menu: a clock, the creature that greets you, a caption, and the pods, whose glass is drawn by glass.mjs behind them.
// One margin all round (--edge). Words lie on glass, on deep water, or on a sky that sky.mjs keeps readable at every hour.
export const homeCss = `
.dw-home{overflow:hidden;background:var(--foot);--edge:var(--s-48)}
.dw-home>canvas{position:absolute;inset:0;width:100%;height:100%}
.h-top{position:absolute;left:var(--edge);right:var(--edge);top:var(--edge);height:var(--s-40);display:flex;align-items:center;justify-content:space-between;pointer-events:none;color:var(--sky-ink)}
.h-top .time{display:flex;align-items:baseline;gap:var(--s-12)}.h-top .time .dw-num{font:var(--f-hero)}.dew .h-top small{color:inherit;font:var(--f-label)}
.h-hello{display:flex;align-items:center;gap:var(--s-8)}.h-hello .dw-face{width:calc(74*var(--u));height:calc(74*var(--u))}
.h-hello .dw-bubble{color:var(--ink);transform-origin:100% 0;animation:dwin var(--pop) both}
.h-pod{position:absolute!important}
/* The names hang on their pods like the tags on presents. */
.h-names{position:absolute;inset:0;pointer-events:none;z-index:calc(var(--l-ring) + 1)}
.dew .h-name{position:absolute;padding:var(--s-4) var(--s-12) calc(var(--s-4) + var(--sink));font:var(--f-label);white-space:nowrap;transform-origin:50% -40%}
.h-tag{position:absolute}
/* So small a glass has no room for the thread of light under its words. */
.h-name:not(:has(.h-days)) .caustic,.h-tag .caustic{display:none}
/* Nor, in the dark, for a bright window over them. */
.dw-night .h-name{--gleam:.08}
.h-name.off{color:var(--dim)}.h-name.lit .dw-skin .rim{stroke:var(--focus);stroke-width:2.6;stroke-opacity:1}
.dew .h-pod[disabled]{opacity:1}
.dew .h-name:has(.h-days){display:grid;justify-items:center;gap:var(--s-4);padding:var(--s-8) var(--s-24) var(--s-16)}
.h-name b{font:var(--f-hero)}
.h-days{display:flex;gap:var(--s-8)}.h-days i{width:calc(16*var(--u));height:calc(20*var(--u));border-radius:50% 50% 52% 48%/64% 64% 40% 40%;background:var(--well);box-shadow:inset 0 0 0 1.5px var(--line)}
.h-days i.done{background:linear-gradient(#fff9,transparent 60%),var(--good)}.h-days i.now{background:#fff;box-shadow:inset 0 0 0 2.5px var(--line),0 0 0 3px var(--focus);animation:hseed 1.8s ease-in-out infinite}@keyframes hseed{50%{transform:scale(1.14)}}
.h-foot{position:absolute;left:var(--edge);right:var(--edge);bottom:var(--edge);min-height:var(--s-48);pointer-events:none;display:grid;grid-template-columns:minmax(max-content,1fr) minmax(0,auto) minmax(max-content,1fr);column-gap:var(--s-24);align-items:center;color:#fff}
.h-foot .dw-button{justify-self:start;pointer-events:auto}
.h-foot .caption{text-align:center;text-wrap:balance}
.caption .joke{font:var(--f-title)}.caption .wait{display:none;font:var(--f-body)}.caption.waits .wait{display:block}.caption.waits:not(.chose) .joke{display:none}.caption.waits:not(.chose) .wait{font:var(--f-title)}
.caption.new .joke{animation:hcap var(--slow) var(--pop)}@keyframes hcap{0%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:none}}
.h-foot .hint{justify-self:end;display:flex;gap:var(--s-16);font:var(--f-body)}.dw-home.names .hint{display:none}
.dw-strong .h-top .time,.dw-strong.dw-home .h-top .time{padding:0 var(--s-12);border-radius:var(--s-12);background:var(--sky-ground)}
.dw-strong .h-foot .caption{padding:var(--s-4) var(--s-12);border-radius:var(--s-12);background:var(--foot)}
.dw-home :is(.h-top,.h-foot,.h-inner,.h-names){transition:opacity var(--slow)}
.dw-home:is(.asleep,.under) :is(.h-top,.h-foot,.h-inner,.h-names){opacity:0}
.dw-home.asleep>.dw-ring{visibility:hidden}
.dw-home.leaving :is(.h-top,.h-foot,.h-inner,.h-names){opacity:0;transition:opacity var(--fade)}
.h-boot{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);text-align:center;color:#fff;pointer-events:none;transition:opacity var(--slow);font:var(--f-head)}.h-boot.off{opacity:0}
.h-veil{position:absolute;inset:0;background:color-mix(in srgb,var(--deep) 36%,transparent);opacity:0;pointer-events:none;transition:opacity var(--fade)}.h-veil.on{opacity:1}
@media(max-height:520px){.h-top{height:var(--s-32)}.h-hello .dw-bubble{display:none}.h-hello .dw-face{width:var(--s-64);height:var(--s-64)}.dew .h-name{font:var(--f-small);padding:var(--s-2) var(--s-8)}.dew .h-name:has(.h-days){padding:var(--s-4) var(--s-20) var(--s-12);gap:var(--s-2)}.h-name b{font:var(--f-head)}.caption .joke,.caption.waits:not(.chose) .wait{font:var(--f-label)}.h-foot{min-height:44px}}
`
