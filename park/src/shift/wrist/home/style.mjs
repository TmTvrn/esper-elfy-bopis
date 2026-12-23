// The front menu: a caption, a clock, the creature that greets you, and the pods, whose glass is drawn by glass.mjs behind them.
export const homeCss = `
.dw-home{overflow:hidden;background:#04101c}
.dw-home>canvas{position:absolute;inset:0;width:100%;height:100%}
.dw-home .h-top{position:absolute;left:calc(44*var(--u));right:calc(44*var(--u));top:calc(22*var(--u));display:flex;align-items:center;justify-content:space-between;pointer-events:none;color:#fff;text-shadow:0 0 calc(8*var(--u)) #05305299,0 calc(1*var(--u)) calc(2*var(--u)) #0530528c}
.h-top .time{display:flex;align-items:baseline;gap:calc(12*var(--u))}.h-top .time .dw-num{font-size:calc(38*var(--t))}.dew .h-top small{color:#fff;font:600 calc(16*var(--t)) Fredoka,system-ui}
.h-hello{display:flex;align-items:center;gap:calc(8*var(--u))}.h-hello .dw-face{width:calc(74*var(--u));height:calc(74*var(--u));filter:drop-shadow(0 calc(3*var(--u)) calc(5*var(--u)) #05305266)}
.h-hello .dw-bubble{text-shadow:none;color:var(--ink);padding:calc(9*var(--u)) calc(18*var(--u)) calc(10*var(--u));max-width:calc(430*var(--u));transform-origin:100% 0;animation:dwin var(--pop) both}
.h-pod{position:absolute!important;border-radius:40px}
.h-pod .name{position:absolute;left:50%;bottom:calc(-25*var(--u));transform:translateX(-50%);font:600 calc(15*var(--t)) Fredoka,system-ui;color:#fff;white-space:nowrap;text-shadow:0 0 6px #053052,0 1px 3px #053052;display:none}.dw-home.names .h-pod .name{display:block}.dw-home.names .h-pod:has(.h-week) .name{display:none}
.h-week{position:absolute;left:0;right:0;bottom:calc(20*var(--u));display:flex;flex-direction:column;align-items:center;gap:calc(9*var(--u));pointer-events:none}
.h-week b{font-size:calc(34*var(--t));line-height:1;color:#fff;text-shadow:0 0 calc(10*var(--u)) #1b1340b0,0 calc(2*var(--u)) calc(3*var(--u)) #1b134099}
.h-days{display:flex;gap:calc(9*var(--u))}.h-days i{width:calc(17*var(--u));height:calc(21*var(--u));border-radius:50% 50% 52% 48%/64% 64% 40% 40%;background:#ffffff80;box-shadow:inset 0 0 0 calc(1.6*var(--u)) #fff,0 1px 3px #1b134088}.h-days i.done{background:linear-gradient(#ffe99f,#ffb52e)}.h-days i.now{background:#fff;box-shadow:0 0 0 calc(3*var(--u)) #ffb52e,0 0 calc(16*var(--u)) #ffd97a;animation:dwbreathe 1.8s ease-in-out infinite}
.h-tag{position:absolute;right:4%;top:-3%;pointer-events:none}
.h-foot{position:absolute;left:0;right:0;bottom:calc(18*var(--u));height:calc(86*var(--u));pointer-events:none;display:grid;grid-template-columns:minmax(max-content,1fr) minmax(0,auto) minmax(max-content,1fr);column-gap:calc(26*var(--u));padding:0 calc(44*var(--u));align-items:end}
.h-foot .caption{grid-area:1/2;align-self:end;margin-bottom:calc(8*var(--u));text-align:center;color:#fff;text-wrap:balance;text-shadow:0 0 calc(9*var(--u)) #052a48cc,0 calc(1*var(--u)) calc(3*var(--u)) #052a48cc}.caption h2{font-size:calc(31*var(--t))}.caption p{font-size:calc(16.5*var(--t))}
.caption.new{animation:hcap .3s var(--pop)}@keyframes hcap{0%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:none}}
.h-foot .dw-button{grid-area:1/3;justify-self:end;margin-bottom:calc(12*var(--u));pointer-events:auto}
.h-foot .hint{grid-area:1/1;margin-bottom:calc(22*var(--u));display:flex;gap:calc(16*var(--u));color:#fff;text-shadow:0 1px 4px #052a48}.dw-home.names .hint{display:none}
.dw-home.asleep .h-top,.dw-home.asleep .h-foot,.dw-home.asleep .h-inner{opacity:0}.dw-home .h-top,.dw-home .h-foot,.dw-home .h-inner{transition:opacity .5s}
.dw-home.leaving .h-top,.dw-home.leaving .h-foot,.dw-home.leaving .h-inner{opacity:0;transition:opacity .18s}
.h-boot{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);text-align:center;color:#dff8ff;pointer-events:none;transition:opacity .4s;font:600 calc(19*var(--t)) Fredoka,system-ui}.h-boot.off{opacity:0}
.h-veil{position:absolute;inset:0;background:#0a2c4a59;opacity:0;pointer-events:none;transition:opacity .2s}.h-veil.on{opacity:1}
@media(max-height:520px){.h-foot{height:52px;bottom:4px}.h-foot .caption p{display:none}.h-hello .dw-bubble{display:none}.dw-home.names .h-pod .name{bottom:6px}}
`
