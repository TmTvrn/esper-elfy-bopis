// The run's own screen: where the kit's glass stands over the park, and the few things that are not glass.
export const CSS = `
.spr{position:fixed;inset:0;z-index:40;pointer-events:none;user-select:none}
/* the old handheld stays in the drawer while a spree or its screens are up */
body:has(.spr,.spc) #shift>:is(.hand,.do,.side,.dot,.toasts,.ride),body:has(.spr,.spc) #shift .cartb{display:none!important}
.spr .spr-clock{position:absolute;left:50%;top:calc(10*var(--u));transform:translateX(-50%);padding:calc(6*var(--u)) calc(40*var(--u)) calc(10*var(--u));text-align:center}
.spr-clock small{display:block;letter-spacing:.16em;margin-bottom:calc(-2*var(--u))}
.spr-clock .dw-num{font-size:calc(52*var(--t))}
.spr .spr-clock.low,.spr .spr-home.urgent{--a:#ffe3da;--b:#ff9c8b;--c:#ff5c4e;--rim-a:#fff;--rim-b:#c22f22;--deep:#5e0f0a;--body:1;color:#430905}
.spr-clock.beat{animation:spr-beat .42s ease-out}
.spr .spr-bank{position:absolute;left:calc(16*var(--u));top:calc(14*var(--u));width:calc(250*var(--u));padding:calc(14*var(--u)) calc(22*var(--u))}
.spr-bank .line{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.spr-bank .line .dw-num{font-size:calc(32*var(--t))}
.spr-bank .line>span:first-child{font-size:calc(15*var(--t))}
.spr-bank .dw-meter{margin-top:calc(8*var(--u))}
.spr-bank .dw-meter u{position:absolute;top:0;bottom:0;width:2px;background:var(--ink);opacity:.6}
.spr-note{margin-top:calc(6*var(--u));font-size:calc(14*var(--t));min-height:1.25em}
.spr .spr-list{position:absolute;right:calc(16*var(--u));top:calc(14*var(--u));padding:calc(12*var(--u)) calc(30*var(--u)) calc(14*var(--u)) calc(20*var(--u));min-width:calc(210*var(--u));max-width:calc(310*var(--u))}
.spr-list li{display:flex;align-items:center;gap:calc(8*var(--u));margin:calc(2*var(--u)) 0;font-size:calc(16*var(--t))}
.spr-list .dw-toy{width:calc(34*var(--u));height:calc(34*var(--u))}
.spr-list small{display:block}
.spr-list small:empty{display:none}
.spr-list li.near .dw-toy{width:calc(46*var(--u));height:calc(46*var(--u))}
.spr-list li.got{animation:spr-got .7s cubic-bezier(.2,1.8,.4,1)}
.spr-list li.got>span>b{text-decoration:line-through;text-decoration-thickness:2px;opacity:.6}
.spr-list li.got .dw-toy::after{content:'\\2713';position:absolute;right:-2px;bottom:-2px;width:1.25em;height:1.25em;border-radius:50%;display:grid;place-items:center;font-weight:800;background:#2fbf86;color:#fff;animation:spr-pop .4s cubic-bezier(.2,2,.4,1)}
.spr-list li.got .dw-toy::before{content:'';position:absolute;inset:0;border-radius:50%;border:3px solid #ffd166;animation:spr-ring .7s ease-out forwards}
.spr-big{position:absolute;left:0;right:0;top:30%;text-align:center;font-size:calc(150*var(--u));font-weight:900;color:#fff6dc;-webkit-text-stroke:calc(5*var(--u)) #142a4a;paint-order:stroke fill;text-shadow:0 10px 30px rgba(4,9,32,.6);opacity:0}
.spr-big small{display:block;font-size:.24em;-webkit-text-stroke-width:calc(3*var(--u))}
.spr-big.show{animation:spr-big .95s cubic-bezier(.2,1.4,.4,1) forwards}
.spr-big.hold{animation:spr-pop .4s cubic-bezier(.2,2,.4,1) forwards;opacity:1}
.spr-big.red{color:#ffb19a}
.spr-aim{position:absolute;left:0;top:0;width:calc(34*var(--u));height:calc(34*var(--u));margin:calc(-17*var(--u));border-radius:46% 54% 52% 48%;border:2.5px solid #fff;box-shadow:0 0 0 2px rgba(20,42,74,.7),0 0 14px #52dcea;opacity:0;transition:opacity .1s}
.spr-aim.on{opacity:.95}
.spr-aim b{position:absolute;left:50%;top:112%;transform:translateX(-50%);white-space:nowrap;font-size:calc(15*var(--u));text-shadow:0 1px 3px #000,0 0 8px #000}
.spr-aim b em{font-style:normal;color:#ffe08a;margin-left:.4em}
.spr-plus{position:absolute;left:0;top:0;font-size:calc(26*var(--u));font-weight:800;color:#ffe08a;-webkit-text-stroke:3px #142a4a;paint-order:stroke fill;animation:spr-plus .8s ease-out forwards}
.spr-plus.big{font-size:calc(44*var(--u));color:#fff0a0}
.spr-combo{position:absolute;left:calc(50% + 96*var(--u));bottom:34%;font-size:calc(34*var(--u));font-weight:900;font-style:italic;color:#9df3dc;-webkit-text-stroke:4px #142a4a;paint-order:stroke fill;opacity:0;transition:opacity .25s}
.spr-combo.on{opacity:1}
.spr-combo.tick{animation:spr-beat .2s}
.spr .spr-home{position:absolute;left:50%;top:calc(118*var(--u));transform:translateX(-50%);padding:calc(6*var(--u)) calc(20*var(--u));display:flex;align-items:center;gap:calc(10*var(--u));opacity:0;transition:opacity .25s;white-space:nowrap}
.spr .spr-home.on{opacity:1}
.spr-home i{display:grid}
.spr-home svg{width:calc(30*var(--u));height:calc(30*var(--u))}
.spr .spr-hint{position:absolute;left:50%;bottom:calc(20*var(--u));transform:translateX(-50%);padding:calc(8*var(--u)) calc(22*var(--u));white-space:nowrap;transition:opacity .4s}
.spr .spr-grab{position:absolute;right:5vmin;bottom:22vmin;pointer-events:auto;touch-action:none;display:none}
.spr.touch .spr-grab{display:block}
.spr.touch .spr-hint,.spr.touch .spr-list small{display:none}
.spr-flash{position:absolute;inset:0;background:radial-gradient(transparent 55%,rgba(255,80,60,.55));opacity:0;transition:opacity .3s}
@keyframes spr-beat{0%{scale:1.16}100%{scale:1}}
@keyframes spr-got{0%{translate:0 0;scale:1}25%{translate:-14px 0;scale:1.18}100%{translate:0 0;scale:1}}
@keyframes spr-ring{0%{scale:.6;opacity:1}100%{scale:2.8;opacity:0}}
@keyframes spr-pop{0%{scale:.3}100%{scale:1}}
@keyframes spr-big{0%{opacity:0;scale:1.7}22%{opacity:1;scale:1}72%{opacity:1;scale:1.02}100%{opacity:0;scale:.86}}
@keyframes spr-plus{0%{opacity:0;translate:-50% 0;scale:.5}18%{opacity:1;scale:1.15}100%{opacity:0;translate:-50% calc(-70*var(--u));scale:1}}
@media (prefers-reduced-motion:reduce){.spr *{animation-duration:.01s!important;transition:none!important}.spr-big.show,.spr-plus{animation-duration:1s!important}}
`
