// The look of the run's own screen: glass pods over the park, big numbers, little motion.
export const CSS = `
.spr{position:fixed;inset:0;z-index:40;pointer-events:none;font:600 16px/1.25 system-ui,sans-serif;color:#f0f8ff;--u:min(1px,.135vmin);user-select:none}
.spr *{box-sizing:border-box}
/* the old handheld stays in the drawer while a spree or its screens are up */
body:has(.spr,.spc) #shift>:is(.hand,.do,.side,.dot,.toasts,.ride),body:has(.spr,.spc) #shift .cartb{display:none!important}
.spr .glass{background:linear-gradient(170deg,rgba(80,112,182,.9),rgba(24,34,92,.9) 55%,rgba(30,140,168,.9));border:1.5px solid rgba(214,238,255,.75);box-shadow:0 8px 24px rgba(4,9,32,.45),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -10px 22px rgba(82,220,234,.22)}
.spr-clock{position:absolute;left:50%;top:calc(14*var(--u));transform:translateX(-50%);border-radius:44% 44% 50% 50%/60% 60% 40% 40%;padding:calc(6*var(--u)) calc(44*var(--u)) calc(10*var(--u));font-size:calc(52*var(--u));font-weight:800;font-variant-numeric:tabular-nums;text-align:center}
.spr-clock small{display:block;font-size:calc(14*var(--u));letter-spacing:.16em;color:#9df3dc;margin-bottom:calc(-4*var(--u))}
.spr-clock.low{background:linear-gradient(170deg,#ff9a6a,#a92443 60%,#ff6450);color:#fff}
.spr-clock.beat{animation:spr-beat .42s ease-out}
.spr-bank{position:absolute;left:calc(16*var(--u));top:calc(14*var(--u));border-radius:calc(30*var(--u)) calc(18*var(--u)) calc(30*var(--u)) calc(18*var(--u));padding:calc(12*var(--u)) calc(20*var(--u));width:calc(250*var(--u))}
.spr-bank .row{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.spr-bank b{font-size:calc(34*var(--u));font-variant-numeric:tabular-nums}
.spr-bank span{color:#b3c9ea;font-size:calc(15*var(--u))}
.spr-bank .cart b{color:#ffe08a}
.spr-fill{position:relative;height:calc(18*var(--u));border-radius:99px;background:rgba(5,10,40,.7);margin-top:calc(8*var(--u));overflow:hidden;border:1px solid rgba(214,238,255,.45)}
.spr-fill i{position:absolute;inset:0 auto 0 0;width:0;background:linear-gradient(#b8ffe8,#24c296);border-radius:99px;transition:width .18s cubic-bezier(.2,1.6,.4,1)}
.spr-fill.tall i{background:linear-gradient(#ffe9a0,#ffa42c)}
.spr-fill u{position:absolute;top:0;bottom:0;width:2px;background:#fff;opacity:.85}
.spr-note{margin-top:calc(6*var(--u));font-size:calc(14*var(--u));color:#ffd9a0;min-height:1.25em}
.spr-list{position:absolute;right:calc(16*var(--u));top:calc(14*var(--u));border-radius:calc(16*var(--u)) calc(28*var(--u)) calc(16*var(--u)) calc(28*var(--u));padding:calc(10*var(--u)) calc(16*var(--u));min-width:calc(180*var(--u));max-width:calc(250*var(--u))}
.spr-list ul{margin:0;padding:0}
.spr-list li{position:relative;list-style:none;display:grid;grid-template-columns:calc(18*var(--u)) 1fr;gap:calc(8*var(--u));margin:calc(3*var(--u)) 0;font-size:calc(17*var(--u))}
.spr-list li i{width:calc(16*var(--u));height:calc(16*var(--u));border-radius:45% 55% 50% 50%;border:2px solid #b3c9ea;margin-top:calc(3*var(--u));position:relative}
.spr-list li small{display:block;color:#9df3dc;font-size:calc(13*var(--u));font-weight:500}
.spr-list li small:empty{display:none}
.spr-list li.near{font-size:calc(19*var(--u))}
.spr-list li.gold i{border-color:#ffd166;border-radius:50%}
.spr-list li.got{color:#9df3dc;animation:spr-got .7s cubic-bezier(.2,1.8,.4,1)}
.spr-list li.got span{text-decoration:line-through;text-decoration-thickness:2px;opacity:.75}
.spr-list li.got i{background:#35c795;border-color:#c9f8df;animation:spr-pop .4s cubic-bezier(.2,2,.4,1)}
.spr-list li.got i::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:3px solid #fff0a0;animation:spr-ring .7s ease-out forwards}
.spr-list li.gold.got i{background:#ffd166}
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
.spr-home{position:absolute;left:50%;top:calc(118*var(--u));transform:translateX(-50%);border-radius:99px;padding:calc(6*var(--u)) calc(18*var(--u));display:flex;align-items:center;gap:calc(10*var(--u));opacity:0;transition:opacity .25s;white-space:nowrap}
.spr-home.on{opacity:1}
.spr-home.urgent{background:linear-gradient(170deg,#ff9a6a,#a92443 60%,#ff6450)}
.spr-home svg{width:calc(30*var(--u));height:calc(30*var(--u))}
.spr-hint{position:absolute;left:50%;bottom:calc(22*var(--u));transform:translateX(-50%);border-radius:99px;padding:calc(8*var(--u)) calc(20*var(--u));font-size:calc(16*var(--u));white-space:nowrap;transition:opacity .4s}
.spr-hint kbd{font:700 .85em system-ui;border:1.5px solid #d6eeff;border-radius:6px;padding:0 .45em;margin:0 .15em}
.spr-grab{position:absolute;right:5vmin;bottom:22vmin;width:104px;height:104px;border-radius:46% 54% 52% 48%;pointer-events:auto;touch-action:none;color:#fff;font:800 18px system-ui;display:none}
.spr.touch .spr-grab{display:block}
.spr.touch .spr-hint{display:none}
.spr-flash{position:absolute;inset:0;background:radial-gradient(transparent 55%,rgba(255,80,60,.55));opacity:0;transition:opacity .3s}
@keyframes spr-beat{0%{scale:1.16}100%{scale:1}}
@keyframes spr-got{0%{translate:0 0;scale:1}25%{translate:-14px 0;scale:1.18}100%{translate:0 0;scale:1}}
@keyframes spr-ring{0%{scale:.6;opacity:1}100%{scale:2.8;opacity:0}}
@keyframes spr-pop{0%{scale:.3}100%{scale:1}}
@keyframes spr-big{0%{opacity:0;scale:1.7}22%{opacity:1;scale:1}72%{opacity:1;scale:1.02}100%{opacity:0;scale:.86}}
@keyframes spr-plus{0%{opacity:0;translate:-50% 0;scale:.5}18%{opacity:1;scale:1.15}100%{opacity:0;translate:-50% calc(-70*var(--u));scale:1}}
@media (prefers-reduced-motion:reduce){.spr *{animation-duration:.01s!important;transition:none!important}.spr-big.show,.spr-plus{animation-duration:1s!important}}
`
