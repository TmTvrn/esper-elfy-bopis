// Where the little that is always on glass sits, and how it moves.
export const glanceCss = `
.dw-glance{position:fixed;inset:0;pointer-events:none;z-index:20;contain:layout style;overflow:hidden;transition:opacity .2s}
.dw-glance.dw-glance>*{position:absolute}
.dw-glance.behind>.totes,.dw-glance.behind>.prompt,.dw-glance.behind>.pinger,.dw-glance.behind>.notes{opacity:0;transition:opacity .15s}
.dw-glance .sun{left:50%;top:calc(-2*var(--u));width:calc(440*var(--u));transform:translateX(-50%);text-align:center}
.sun svg{display:block;width:100%;overflow:visible}
.sun .shade{fill:none;stroke:#06203a;stroke-opacity:.42;stroke-width:15;stroke-linecap:round}
.sun .tube{fill:none;stroke:var(--b);stroke-opacity:.9;stroke-width:11.5;stroke-linecap:round}
.sun .spent{fill:none;stroke:url(#dwsun);stroke-width:9;stroke-linecap:round}
.sun .shine{fill:none;stroke:#fff;stroke-opacity:.8;stroke-width:1.8;stroke-linecap:round}
.sun .buds path{fill:var(--b);stroke:#06203a;stroke-opacity:.45;stroke-width:1.2}
.sun .seed{transition:transform 1s linear}.sun .seed .halo{fill:#ffe9a3;fill-opacity:.42;animation:dwbreathe 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}
@keyframes dwbreathe{0%,100%{transform:scale(.86)}50%{transform:scale(1.16)}}
.sun .time{position:absolute;left:50%;top:calc(50*var(--u));transform:translateX(-50%);display:flex;align-items:baseline;gap:calc(8*var(--u));white-space:nowrap;color:#fff;text-shadow:0 0 calc(3*var(--u)) #06203ae6,0 calc(1*var(--u)) calc(5*var(--u)) #06203ae6,0 0 1px #06203a}
.sun .time .dw-num{font-size:calc(23*var(--t))}.dew .sun .time small{color:#fff;font:600 calc(14*var(--t)) Fredoka,system-ui}
.sun.bloom .time{animation:dwbloom .9s var(--pop)}@keyframes dwbloom{0%{transform:translateX(-50%) scale(1)}30%{transform:translateX(-50%) scale(1.5)}100%{transform:translateX(-50%) scale(1)}}

.dw-glance .score{left:calc(18*var(--u));top:calc(8*var(--u));display:flex;align-items:center;gap:calc(4*var(--u))}
.score .dw-face{width:calc(70*var(--u));height:calc(70*var(--u));filter:drop-shadow(0 calc(3*var(--u)) calc(4*var(--u)) #06203a88)}
.score .n{font-size:calc(30*var(--t));color:#fff;-webkit-text-stroke:calc(4*var(--u)) #0b2f4e;paint-order:stroke fill;text-shadow:0 calc(1*var(--u)) calc(5*var(--u)) #06203a99}
.score .why{font:700 calc(20*var(--t)) Fredoka,system-ui;padding:0 .5em .08em;border-radius:1em;opacity:0;transform:translate(-30%,20%) scale(.5);transition:transform var(--pop),opacity .15s}
.score .why.on{opacity:1;transform:none}.score .why.up{background:#c9f8df;color:#00502f}.score .why.down{background:#ffcabf;color:#7a160b}

.dw-glance .totes{left:calc(22*var(--u));bottom:calc(27*var(--u));width:calc(304*var(--u))}
.totes .vine{display:block;width:calc(324*var(--u));height:calc(40*var(--u));margin-bottom:calc(-13*var(--u));overflow:visible}
.totes .vine .line{fill:none;stroke:var(--rim-b);stroke-width:6;stroke-linecap:round}.totes .vine .shine{fill:none;stroke:#fff;stroke-opacity:.75;stroke-width:1.5}
.totes .vine .bulb{fill:var(--rim-b)}
.totes .pods{display:flex;gap:calc(10*var(--u))}
.tote{width:calc(66*var(--u));height:calc(82*var(--u));position:relative;transform-origin:50% 0}
.tote svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 calc(3*var(--u)) calc(4*var(--u)) #06203a80)}
.tote .back{fill:var(--b);fill-opacity:.86}.tote.empty .back{fill-opacity:.5}
.tote .edge{fill:none;stroke:#fff;stroke-width:2.2}.tote.empty .edge{stroke-opacity:.6}
.tote .gleam{fill:#fff;fill-opacity:.62}
.tote .wave{animation:dwwave 2.6s linear infinite}@keyframes dwwave{to{transform:translateX(-66px)}}.tote.empty .wave{animation:none}
.tote .tag path{fill:#fff;fill-opacity:.9;stroke:#1c1430;stroke-width:1.1}.tote .tag text{font:700 10.5px Fredoka,system-ui;text-anchor:middle;fill:#1c1430}
.tote.empty .tag{opacity:.55}
.tote .sweat{opacity:0;fill:#fff;fill-opacity:.9;stroke:#3a86c8;stroke-width:.8;transition:opacity .5s}.tote.melt .sweat{opacity:1}
.tote.melt .sweat circle{animation:dwsweat 2.1s ease-in infinite}.tote.melt .sweat circle:nth-child(2){animation-delay:.6s}.tote.melt .sweat circle:nth-child(3){animation-delay:1.1s}.tote.melt .sweat circle:nth-child(4){animation-delay:1.5s}
@keyframes dwsweat{0%{transform:translateY(-6px);opacity:0}25%{opacity:1;transform:none}80%{opacity:1}100%{transform:translateY(34px);opacity:0}}
.tote .drip{fill:#a9dcff;stroke:#3a86c8;stroke-width:1;opacity:0;transform-box:fill-box;transform-origin:50% 0}.tote.drip .drip{animation:dwdrip 1.1s ease-in infinite}
@keyframes dwdrip{0%{transform:scale(.2);opacity:0}35%{transform:scale(1);opacity:1}100%{transform:translateY(26px);opacity:0}}
.tote .left{position:absolute;left:50%;bottom:calc(-7*var(--u));transform:translateX(-50%) scale(.6);opacity:0;font:700 calc(15*var(--t))/1 Fredoka,system-ui;font-variant-numeric:tabular-nums;padding:.22em .5em .26em;border-radius:.9em;background:#ffe08a;color:#3d1e00;box-shadow:0 0 0 1.5px #fff;transition:transform var(--pop),opacity .15s;white-space:nowrap}
.tote.soon .left{opacity:1;transform:translateX(-50%)}.tote.late .left{background:#ff6450;color:#2d0503}
.tote.late .edge{stroke:#ff6450;stroke-width:5}.tote.soon:not(.late) .edge{stroke:#ffc23d;stroke-width:3.5}
.tote.late svg{animation:dwbeat .7s ease-in-out infinite;transform-origin:50% 0}@keyframes dwbeat{0%,100%{transform:none}35%{transform:scale(1.07,1.04)}}
.tote.lit:before{content:"";position:absolute;inset:calc(-6*var(--u));border-radius:46% 46% 50% 50%/38% 38% 58% 58%;background:#7ff4ff;box-shadow:0 0 calc(16*var(--u)) #7ff4ff;opacity:.85;animation:dwbreathe 1.1s ease-in-out infinite}.tote.lit svg{position:relative}
.tote.whole .tag path{fill:#d7ffe9}

.totes .next{width:calc(292*var(--u));padding:calc(9*var(--u)) calc(18*var(--u)) calc(10*var(--u)) calc(10*var(--u));display:flex;align-items:center;gap:calc(10*var(--u));opacity:0;transform:translateY(10px) scale(.94);transition:opacity .18s,transform var(--pop);margin-bottom:calc(6*var(--u));transform-origin:20% 100%}
.totes .next.on{opacity:1;transform:none}
.totes .next .dw-toy{width:calc(66*var(--u));height:calc(66*var(--u))}.totes .pic{position:relative}
.totes .many{position:absolute;right:calc(-4*var(--u));bottom:calc(-2*var(--u));font:700 calc(13*var(--t))/1 Fredoka,system-ui;padding:.25em .45em;border-radius:1em;background:var(--ink);color:var(--a)}
.totes .where{flex:1;min-width:0}.totes .land{display:flex;align-items:center;gap:calc(8*var(--u))}.totes .land b{font-size:calc(25*var(--t));line-height:1;white-space:nowrap}
.totes .name{font:600 calc(15*var(--t))/1.2 Fredoka,system-ui;color:var(--dim);margin-top:calc(3*var(--u));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.totes .next .time{align-self:flex-start;font-size:calc(19*var(--t));margin-top:calc(8*var(--u));padding:0 .3em;border-radius:.6em}
.totes .next.soon .time{background:#ffd069;color:#3d1e00}.totes .next.last .time{background:#ff6450;color:#2d0503}
.totes .neck{position:absolute;left:0;top:calc(90*var(--u));width:calc(304*var(--u));height:calc(50*var(--u));overflow:visible;opacity:0;transition:opacity .2s}.totes .neck.on{opacity:1}
.totes .neck path{fill:var(--c);fill-opacity:.9;stroke:var(--rim-b);stroke-width:1}

.dw-glance .curb{right:calc(-14*var(--u));top:calc(16*var(--u));display:flex;flex-direction:column;align-items:flex-end;gap:calc(9*var(--u))}
.car{display:flex;align-items:center;gap:calc(9*var(--u));padding:calc(5*var(--u)) calc(30*var(--u)) calc(6*var(--u)) calc(7*var(--u));min-width:calc(206*var(--u));animation:dwslide var(--open) both;transition:transform var(--open),opacity .3s}
.car.off{transform:translateX(120%)!important;opacity:0}
@keyframes dwslide{from{transform:translateX(110%) scaleX(1.3)}to{transform:none}}
.car .pic{position:relative;width:calc(52*var(--u));height:calc(52*var(--u));flex:none}.car .pic svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.car .pic .dw-face{inset:14%;width:72%;height:72%}
.car .groove{fill:none;stroke:var(--deep);stroke-opacity:.22;stroke-width:5}.car .level{fill:none;stroke:var(--good);stroke-width:5;stroke-linecap:round}
.car.coming .level{stroke:var(--focus)}.car.m1 .level{stroke:var(--sap)}.car.m2 .level,.car.m3 .level{stroke:var(--alarm)}
.car .words{flex:1}.car .name{font:600 calc(16*var(--t))/1.15 Fredoka,system-ui}.car .line{font-size:calc(13*var(--t));color:var(--dim);font-variant-numeric:tabular-nums}
.car .bay{font-size:calc(31*var(--t));line-height:1;min-width:1em;text-align:center;font-weight:700}.car .bay .dw-icon{font-size:calc(17*var(--t));color:var(--dim)}
.car.calm{--body:.72;transform:scale(.9);transform-origin:100% 50%}
.car.m2:not(.calm),.car.m3:not(.calm){--a:#fff0e6;--b:#ffc9b4;--c:#ff8b74;--rim-b:#d5432f;--ink:#3f0d06;--dim:#6d2115;--deep:#5e0f0a}
.car.m3:not(.calm){animation:dwslide var(--open) both,dwnudge .8s ease-in-out .6s infinite}@keyframes dwnudge{0%,100%{transform:none}40%{transform:translateX(calc(-9*var(--u)))}}

.dw-glance .charge{left:50%;bottom:calc(18*var(--u));width:calc(460*var(--u));height:calc(150*var(--u));transform:translateX(-50%)}
.dw-glance .prompt{left:50%;top:61%;display:flex;align-items:center;gap:calc(10*var(--u));padding:calc(8*var(--u)) calc(20*var(--u)) calc(9*var(--u)) calc(11*var(--u));opacity:0;transform:translate(-50%,8px) scale(.8);transition:opacity .12s,transform var(--pop);max-width:60vw}
.prompt.on{opacity:1!important;transform:translate(-50%,0)!important}.prompt b{font-size:calc(17.5*var(--t));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.prompt .dw-key{background:var(--ink);color:var(--a);font-size:calc(16*var(--t));box-shadow:none}
.dw-glance .pinger{right:calc(24*var(--u));bottom:calc(24*var(--u));width:calc(64*var(--u));height:calc(64*var(--u));display:grid;place-items:center;font-size:calc(19*var(--u));color:var(--dim)}
.pinger>svg:not(.dw-skin,.dw-icon){position:absolute;inset:0;width:100%;height:100%}.pinger .groove{fill:none;stroke:var(--deep);stroke-opacity:.18;stroke-width:4}.pinger .level{fill:none;stroke:var(--focus);stroke-width:4.5;stroke-linecap:round;transition:stroke-dashoffset .15s linear}
.pinger .dw-key{position:absolute;left:calc(-12*var(--u));bottom:calc(-5*var(--u));opacity:0;transition:opacity .2s;background:var(--ink);color:var(--a)}.pinger.full{color:var(--ink)}.pinger.full .dw-key{opacity:1}
.pinger.again{animation:dwpop .5s var(--pop)}@keyframes dwpop{0%{transform:scale(.8)}35%{transform:scale(1.18)}100%{transform:none}}

.dw-glance .notes{right:calc(26*var(--u));bottom:calc(104*var(--u));display:flex;flex-direction:column;align-items:flex-end;gap:calc(9*var(--u))}
.dew .note{max-width:calc(340*var(--u));padding:calc(12*var(--u)) calc(20*var(--u)) calc(14*var(--u));opacity:0;transform:translateX(30px) scale(.7);transform-origin:100% 100%;transition:transform var(--pop),opacity .18s}
.note.on{opacity:1;transform:none}.note p{font-size:calc(15.5*var(--t));line-height:1.3}.dew .note small{font:600 calc(13.5*var(--t)) Fredoka,system-ui;display:block}
.note .hint{margin-top:calc(5*var(--u));font-size:calc(13.5*var(--t));color:var(--dim)}
.note.flash{--a:#fff6d4;--b:#ffd566;--c:#ff9d2a;--rim-b:#d9780c;--ink:#3d1e00;--dim:#6b3a00;--deep:#6b3500;--spark:#fff;--body:1;display:flex}.note.flash>div{display:flex;align-items:center;gap:calc(12*var(--u))}.note.flash .dw-icon{font-size:calc(24*var(--u))}.note.flash b{font-size:calc(18*var(--t))}
.note.flash.on{animation:dwbeat .6s ease-in-out .4s 3}
.note.warn,.note.bad{--rim-b:#ff6450}

.dw-glance .pinned{left:0;top:0;display:flex;align-items:center;gap:calc(8*var(--u));padding:calc(5*var(--u)) calc(16*var(--u)) calc(6*var(--u)) calc(8*var(--u));opacity:0;will-change:transform;transition:opacity .2s .2s}
.pinned.on{opacity:1}.pinned .dw-toy{width:calc(44*var(--u));height:calc(44*var(--u))}.pinned b{display:block;font-size:calc(17*var(--t));line-height:1.1;white-space:nowrap}.pinned .way{width:calc(20*var(--u));height:calc(20*var(--u));background:var(--ink);clip-path:polygon(50% 0,100% 92%,50% 70%,0 92%)}
.bloom3{left:100%;top:100%;width:0;height:0}.bloom3 i{position:absolute;left:calc(-56*var(--u));top:calc(-56*var(--u));width:0;height:0}
.bloom3 i:before{content:"";position:absolute;width:200vmax;height:200vmax;margin:-100vmax;border-radius:50%;border:calc(26*var(--u)) solid #bff6ff;background:radial-gradient(circle,transparent 60%,#7ef0ff66);animation:dwbloom3 1.1s cubic-bezier(.12,.6,.3,1) both}
.bloom3 i:nth-child(2):before{animation-delay:.12s;border-width:calc(12*var(--u));border-color:#fff}.bloom3 i:nth-child(3):before{animation-delay:.26s;border-width:calc(5*var(--u))}
@keyframes dwbloom3{0%{transform:scale(.01);opacity:0}8%{opacity:.85}100%{transform:scale(1.15);opacity:0}}

.dw-glance .palm{left:50%;bottom:calc(150*var(--u));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:calc(10*var(--u))}
.palm .hand{opacity:0;transform:translateY(16px) scale(.8);transition:opacity .15s,transform var(--pop);padding:calc(5*var(--u)) calc(20*var(--u)) calc(6*var(--u)) calc(10*var(--u))}.palm .hand.on{opacity:1;transform:none}
.hand .in{display:flex;align-items:center;gap:calc(10*var(--u))}.hand .dw-toy{width:calc(46*var(--u));height:calc(46*var(--u))}.hand b{display:block;font-size:calc(17*var(--t));line-height:1.15}.hand .bag{font-size:calc(24*var(--u))}
.hand .code{display:inline-block;letter-spacing:.12em;margin-right:.5em;font-size:calc(22*var(--t))}
.hand.good{--rim-b:#1c8f62;--c:#8fe8c4}.hand.bad{--rim-b:#d5432f;--c:#ffb09e;--b:#ffd9cd;--a:#fff4ee;--ink:#470b05;--dim:#7a2115}
.palm .ask{display:none;flex-direction:column;align-items:center;gap:calc(7*var(--u))}.palm .ask.on{display:flex}
.ask .title{font-size:calc(20*var(--t));color:#fff;-webkit-text-stroke:calc(4*var(--u)) #0b2f4e;paint-order:stroke fill;text-shadow:0 calc(1*var(--u)) calc(5*var(--u)) #06203a99;text-align:center}
.ask .options{display:flex;gap:calc(8*var(--u));flex-wrap:wrap;justify-content:center;max-width:94vw}
.dew .option{pointer-events:auto;display:flex;align-items:center;gap:calc(9*var(--u));min-height:calc(max(44px,46*var(--u)));padding:calc(7*var(--u)) calc(19*var(--u)) calc(8*var(--u)) calc(11*var(--u));font:600 calc(16.5*var(--t)) Fredoka,system-ui;color:var(--ink);animation:dwin var(--pop) both;animation-delay:calc(var(--i)*40ms)}
.option .dw-key{background:var(--ink);color:var(--a);box-shadow:none}
.dw-glance:has(.ask.on)>.prompt{opacity:0!important}.dw-glance.behind>.palm{opacity:0}
@media(max-height:520px){.totes .next .time{display:none}.dw-glance .palm{bottom:96px}.dw-glance .totes{left:10px;bottom:8px}.dw-glance .score .why{display:none}.dw-glance .prompt{top:56%}}
`
