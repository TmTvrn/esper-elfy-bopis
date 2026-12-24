// Where the little that is always on glass sits, and how it moves. Words start on two lines: the glass at 24 from the edge of the
// window, and what is written on it at --line-in behind a picture, whether that is a face, a toy or a colleague.
import {glassCss} from './glance-glass.mjs'

export const glanceCss = `
${glassCss}.dw-glance{
--pod-w:max(42px*var(--wide),70*var(--u));--pod-h:calc(var(--pod-w)*1.257); /* one tote */
--side:calc(4*var(--pod-w) + 3*var(--s-12)); /* the card and the lesson are as wide as the four totes */
--pic:calc(56*var(--u)); /* whatever stands before words */
--water:#06203a; /* dark water: words without glass are drawn on it, whatever the park shows behind them */
--wet:0 0 calc(5*var(--u)) color-mix(in srgb,var(--water) 60%,transparent)}
.dw-glance .pinned,.dw-glance>.bloom3,.dw-glance>.news{position:absolute}
.dw-glance.behind :is(.totes,.prompt,.answer,.pinger,.notes,.palm,.lesson,.offers,.curb){opacity:0;transition:opacity var(--fade)}
.dw-glance :is(.sun .time,.score .n,.ask .title){color:#fffdf1;-webkit-text-stroke:calc(2.2*var(--u)) var(--water);paint-order:stroke fill;text-shadow:var(--wet)}
.dw-glance :is(.t-sap,.t-good,.t-alarm,.t-frost){--well:color-mix(in srgb,var(--c) 60%,#fff)} /* what lies in the glass of a tone has that tone too, also at night */
.dw-glance.touch .dw-key{font:var(--f-key)}.dw-glance.touch .sun .time .dw-num{font:var(--f-title)}.dew.dw-glance.touch .sun .time small{font:var(--f-label)}
.dw-glance.touch :is(.offers,.note,.prompt,.hand,.option) .dw-key{display:none}

/* time that is left: a small pill, so that nobody takes it for the clock */
.due{display:inline-block;flex:none;font:var(--f-small);font-variant-numeric:tabular-nums;line-height:1;min-width:2.9em;text-align:center;white-space:nowrap;padding:.28em .5em .32em;border-radius:1em;background:color-mix(in srgb,var(--a) 34%,transparent);color:var(--ink);transition:background var(--slow)}
.due[hidden]{display:none}.due[class*=t-]{background:linear-gradient(var(--a),var(--c));box-shadow:inset 0 0 0 1.5px #ffffffb0,0 0 0 calc(2*var(--u)) var(--edge)}.dw-strong .due[class*=t-]{box-shadow:0 0 0 2px var(--rim-b)}

.car:not(.more) .due:not([class*=t-]),.next .due:not([class*=t-]){background:none}.car .due{font:var(--f-label);font-size:calc(19*var(--t))}
.dw-glance.touch .tote .due{font:var(--f-small)}.dw-glance.touch .car .due{font:var(--f-key);min-width:2.7em}
.dw-glance.touch .car .name{line-height:1}.dw-glance.touch .car .line{font-size:calc(13px*min(var(--size,1),1.1));line-height:1.1}.dw-glance.touch .car{column-gap:var(--s-4)} /* own: the name grows with the words, this line only as far as it fits */.dw-glance.touch .car:not(.calm,.more){padding-bottom:calc(var(--s-12) + var(--sink))}

.dw-glance .sun{position:relative;margin-top:calc(-1*var(--s-2));width:calc(440*var(--u));max-width:100%;flex:none;text-align:center}
.sun .arc{position:relative}.sun .arc>svg{display:block;width:100%;overflow:visible}
.sun .arc>svg>path{fill:none;stroke-linecap:round}
.sun .air{stroke:#b9ecff;stroke-opacity:.2;stroke-width:21}.sun .shade{stroke:var(--water);stroke-opacity:.34;stroke-width:16.8}.sun .rim{stroke:#fbfeff;stroke-width:14.4}
.sun .tube{stroke:url(#dwsky);stroke-width:10.4}.sun .spent{stroke:url(#dwsun);stroke-width:10.4}
.sun .dark{stroke:#0b3c78;stroke-opacity:.1;stroke-width:3.4}.sun .shine{stroke:#fff;stroke-opacity:.72;stroke-width:2.2}
.sun .buds path{fill:#f2fbff;stroke:var(--water);stroke-opacity:.72;stroke-width:1.5}
.sun .seed{position:absolute;inset:0;pointer-events:none;transition:transform 1s linear /* own: it travels one step a second */}
.sun .seed svg,.sun .halo{position:absolute;width:calc(42*var(--u));height:calc(42*var(--u));left:calc(-21*var(--u));top:calc(-21*var(--u));overflow:visible}
.sun .halo{border-radius:50%;background:radial-gradient(circle,#ffc24ad0 30%,#ffb03a55 52%,transparent 70%);animation:dwsunny 2.8s ease-in-out infinite}
@keyframes dwsunny{0%,100%{transform:scale(1.02);opacity:.75}50%{transform:scale(1.3);opacity:1}}
.sun .time{display:flex;justify-content:center;align-items:baseline;gap:var(--s-8);margin-top:calc(-1*var(--s-8));white-space:nowrap}
.sun .time .dw-num{font:var(--f-head);font-size:calc(12*var(--u) + 16*var(--t));overflow:visible;-webkit-text-stroke:inherit}.dew .sun .time small{color:inherit;font:var(--f-title)}
.sun .time .dw-num>span{overflow:clip;overflow-clip-margin:calc(3*var(--u))}
.sun.bloom .time{animation:dwbloom var(--jelly)}@keyframes dwbloom{0%{transform:scale(1.4)}100%{transform:none}}

/* The creature's outline starts at 24 and its number on the line of all words; its box is wider than itself. */
.dw-glance .score{position:relative;flex:none;display:flex;align-items:center;margin-left:calc(-9*var(--u)) /* own: the drawing has air around it */}
.score .dw-face{width:calc(74*var(--u));height:calc(74*var(--u))}
.score .n{font:var(--f-hero);font-size:calc(17*var(--u) + 27*var(--t));width:max-content;margin-left:calc(14*var(--u)) /* own: 104 from the window, like every word below it */}
.score .n .dw-num{overflow:visible}.score .n .dw-num>span{overflow:clip;overflow-clip-margin:calc(4*var(--u))}
.why,.news{display:flex;align-items:baseline;gap:var(--s-6);padding:var(--s-4) var(--s-16) calc(var(--s-4) + var(--sink));font:var(--f-body);font-size:calc(15*max(1px,var(--u))*min(var(--size,1),1.1)) /* own: it must end before the day begins */;white-space:nowrap}
.why{font-weight:700;color:#4a0d10}.dw-strong .why,.dw-night .why{color:var(--ink)}.why b,.news b{font:var(--f-label);font-variant-numeric:tabular-nums}
.score .why{position:absolute;left:100%;margin-left:var(--s-12);opacity:0;transform:translateX(calc(-8*var(--u))) scale(.8);transform-origin:0 50%;transition:transform var(--jelly),opacity var(--fade)}
.score .why.on{opacity:1;transform:none}.news{left:50%;top:58%;pointer-events:none}

.dw-glance .totes{position:relative;flex:none;width:var(--side)}
.totes .vine{display:block;width:100%;height:auto;margin:calc(-1*var(--u)) 0 calc(-2*var(--u)) /* own: the drops hang on it */;overflow:visible}
.vine path{fill:none;stroke-linecap:round}.vine .air{stroke:var(--edge);stroke-opacity:.16;stroke-width:11.5}.vine .dark{stroke:var(--water);stroke-opacity:.5;stroke-width:8.6}
.vine .line{stroke:var(--edge);stroke-width:6.6}.vine .core{stroke:color-mix(in srgb,var(--edge) 52%,#fff);stroke-width:3.8}.vine .shine{stroke:#fff;stroke-opacity:.9;stroke-width:1.3}
.vine .peg{fill:color-mix(in srgb,var(--edge) 62%,#fff);stroke:var(--edge);stroke-width:1.4}
.vine .neck{opacity:0;transition:opacity var(--slow)}.next.on+.vine .neck{opacity:1}
.vine .neck path:first-child{fill:url(#dwneck)}.vine .n0{stop-color:color-mix(in srgb,var(--b) 20%,var(--c))}.vine .n1{stop-color:color-mix(in srgb,var(--c) 40%,#fff)}
.vine .sides{stroke:var(--edge);stroke-width:3}.vine .wet{stroke:#fff;stroke-opacity:.9;stroke-width:1.8}
.totes .pods{display:flex;gap:var(--s-12);padding-bottom:var(--s-8)}
.tote{width:var(--pod-w);height:var(--pod-h);position:relative;transform-origin:50% 0}
.tote svg{position:relative;display:block;width:100%;height:100%;overflow:visible}
/* The light behind a drop lies still; only its strength changes, when this is the tote that is lost first. */
.tote .glow{position:absolute;inset:9% 6% 5%;border-radius:50% 50% 50% 50%/56% 56% 44% 44%;box-shadow:0 0 calc(9*var(--u)) calc(3*var(--u)) color-mix(in srgb,#fff 34%,transparent),calc(2*var(--u)) calc(7*var(--u)) calc(12*var(--u)) color-mix(in srgb,var(--water) 60%,transparent)}
.tote.empty .glow{box-shadow:calc(1*var(--u)) calc(4*var(--u)) calc(9*var(--u)) color-mix(in srgb,var(--water) 50%,transparent)}
.tote.soon .glow{box-shadow:0 0 calc(8*var(--u)) calc(6*var(--u)) color-mix(in srgb,var(--alarm) 70%,transparent),0 0 calc(24*var(--u)) calc(6*var(--u)) color-mix(in srgb,var(--alarm) 52%,transparent)}
.tote .a0{stop-color:#eef8ff}.tote .a1{stop-color:#9db9d2}.tote .back{fill-opacity:.95}
.tote.empty .a0{stop-color:#c0ccdb}.tote.empty .a1{stop-color:#7889a3}.tote.empty .back{fill-opacity:.82}
.tote .l0{stop-color:color-mix(in srgb,var(--full) 78%,#fff)}.tote .l1{stop-color:var(--full)}.tote .l2{stop-color:color-mix(in srgb,var(--full) 88%,#12305a)}
.tote .far{fill:color-mix(in srgb,var(--full) 55%,#fff)}.tote .crest{fill:none;stroke:#fff;stroke-opacity:.85;stroke-width:1.8}
.tote .bounce{fill:#fff;fill-opacity:.34}
.tote .edge{fill:none;stroke:#fff;stroke-width:2.6;stroke-linejoin:round}.tote.empty .edge{stroke:#d5e0ee;stroke-width:2}
.tote .line{display:none}
/* The water is still until something is poured. */
.tote.pour .wave{animation:dwwave 1.1s linear 2 /* own: two waves pass and are gone */}@keyframes dwwave{to{transform:translateX(-66px)}}
.tote .tag path{fill:color-mix(in srgb,var(--full) 9%,#fff);stroke:var(--mark);stroke-width:1.25;stroke-linejoin:round}.tote .tag text{font:700 11.6px Elfy Name,system-ui /* own: a digit in a drawing, 12 px or more on every screen */;text-anchor:middle;fill:var(--mark)}
.tote{--mark:#0e1534}.tote.empty .tag path{fill:#d3dcea;stroke-width:1.05}.tote.empty .tag text{display:none}
.tote .sweat{opacity:0;fill:#fff;fill-opacity:.9;stroke:var(--frost);stroke-width:.8;transition:opacity var(--slow)}.tote.melt .sweat{opacity:1}
.tote .drip{position:absolute;left:calc(50% - 5*var(--u));top:100%;width:calc(10*var(--u));height:calc(10*var(--u));border-radius:0 50% 50%;rotate:45deg;background:linear-gradient(135deg,#fff,var(--frost));opacity:0}.tote.drip .drip{opacity:1;animation:dwdrip 1.4s ease-in infinite /* own: a slow tap */}
@keyframes dwdrip{0%{transform:scale(.2);opacity:0}35%{transform:scale(1);opacity:1}100%{transform:translate(calc(12*var(--u)),calc(12*var(--u)));opacity:0}}
.tote .due{font:var(--f-label);box-shadow:0 0 0 calc(2.6*var(--u)) var(--edge),0 0 calc(7*var(--u)) calc(2.6*var(--u)) color-mix(in srgb,var(--edge) 60%,transparent);position:absolute;left:50%;top:calc(100% - var(--s-20));transform:translateX(-50%) scale(.6);opacity:0;transition:transform var(--jelly),opacity var(--fade)}
.tote.soon .due{opacity:1;transform:translateX(-50%)}
.tote.soon .edge{stroke:color-mix(in srgb,var(--alarm) 88%,#ffb0a8);stroke-width:4.6}.tote.late .edge{stroke-width:5.6}.tote.soon .line{display:inline;fill:none;stroke:#fff;stroke-opacity:.62;stroke-width:1.5}
.dw-glance[data-loud=tote] .tote.first svg{animation:dwbeat .7s ease-in-out infinite;transform-origin:50% 0}@keyframes dwbeat{0%,100%{transform:none}35%{transform:scale(1.07,1.04)}}
.tote.lit:before{content:"";position:absolute;inset:calc(-5*var(--u));border-radius:50% 50% 50% 50%/58% 58% 42% 42%;background:var(--focus-a);box-shadow:0 0 0 calc(2*var(--u)) var(--focus),0 0 calc(16*var(--u)) var(--focus)}.dw-glance[data-loud=lit] .tote.lit:before{animation:dwlit 1.1s ease-in-out infinite}@keyframes dwlit{0%,100%{transform:none;opacity:.7}50%{transform:scale(1.07);opacity:1}}
.tote.whole .tag path{fill:var(--done)}.tote{--done:#c9f8df}

.dew .totes .next{box-sizing:border-box;width:100%;padding:var(--s-8) var(--s-20) calc(var(--s-8) + var(--sink)) var(--s-20);--lit:100%;--band:2.7;--line:2.3;--spill:color-mix(in srgb,var(--edge) 60%,var(--rim-a));display:flex;align-items:center;gap:var(--s-12);opacity:0;transform:translateY(calc(10*var(--u))) scale(.94);transition:opacity var(--fade),transform var(--pop);transform-origin:20% 100%}
.dew .totes .next.on{opacity:1;transform:none}
.totes .pic{position:relative;flex:none;width:var(--pic);height:var(--pic)}.totes .pic .dw-toy{width:100%;height:100%}
.totes .many{position:absolute;right:calc(-4*var(--u));bottom:calc(-2*var(--u));font:var(--f-key);padding:.25em .45em;border-radius:1em;background:var(--ink);color:var(--a)}
.totes .where{flex:1;min-width:0}.totes .land{display:flex;align-items:center;gap:var(--s-8)}.totes .land b{font:var(--f-hero);font-size:calc(46*var(--t)) /* own: the largest word in play, as large as the card can hold */;line-height:.95;white-space:nowrap}
.totes .land .dw-land{width:calc(38*var(--u));height:calc(38*var(--u))}
.dw-glance.touch .totes .land{gap:var(--s-12)}.dw-glance.touch .totes .land b{font-size:calc(36px*min(var(--size,1),1.05)) /* own: larger still, and the shelf would push the offers under the thumb */}
.totes .name{font:var(--f-body);line-height:1.2;margin-top:var(--s-2)}
.totes .next .due{margin-left:auto;font:var(--f-title)}.dw-glance.touch .pods{padding-bottom:calc(25*var(--t)) /* own: the pills under the totes */}

.dw-glance .on.taps,.dw-glance .taps:not(.offers){pointer-events:auto;cursor:pointer;touch-action:none}
.dw-glance .offers{--lit:30%;--band:2;--line:1.5;flex:none;display:flex;align-items:center;gap:var(--s-8);padding:var(--s-6) var(--s-12) calc(var(--s-6) + var(--sink)) var(--s-16);width:max-content;max-width:100%;font:var(--f-small);opacity:0;transform:translateX(calc(-20*var(--u))) scale(.8);transform-origin:0 50%;transition:opacity var(--fade),transform var(--pop)}.dw-glance .offers.on{opacity:1;transform:none}
.offers b{font:inherit}.offers .dw-icon{font-size:calc(16*var(--u)) /* own: a drawing */}.offers .dw-key{margin-left:var(--s-4)}

/* Guests: where they are, who, how long yet, and how they feel. Four columns that stay where they are, whatever the glass does. */
.dw-glance .curb{flex:1 1 0;min-height:0;display:flex;flex-direction:column;align-items:flex-end;gap:var(--s-8)}
.car{--lit:46%;--band:2.2;box-sizing:border-box;width:max(200px*var(--wide),(240 + 56*var(--size,1))*var(--u));display:grid;grid-template-columns:max(27*var(--t),32*var(--u)) minmax(0,1fr) auto calc(48*var(--u));align-items:center;column-gap:var(--s-8);padding:max(4px,var(--s-6)) var(--s-8) calc(max(4px,var(--s-6)) + var(--sink)) var(--s-12);animation:dwslide var(--open) both; /* own: on a phone the two lines need four whole pixels above and below */ transition:opacity var(--slow)}
.car[hidden]{display:none}.car.off{transform:translateX(120%);opacity:0;transition:transform var(--close),opacity var(--fade)}
@keyframes dwslide{from{transform:translateX(120%) scaleX(1.2)}to{transform:none}}
.car .bay{font:var(--f-hero);line-height:1;text-align:center}.car .bay .dw-icon{font-size:calc(18*var(--u)) /* own: a drawing */;color:var(--dim)}
.car .name{font:var(--f-title);line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.car .line{font:var(--f-body);font-size:calc(16*max(1px,var(--u))*min(var(--size,1),1.1)) /* own: grows only as far as it fits */;line-height:1.2;color:color-mix(in srgb,var(--ink) 84%,var(--dim));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.car .words{min-width:0}
.car .pic{position:relative;grid-column:4;width:calc(50*var(--u));height:calc(50*var(--u));margin:calc(-1*var(--u))}.car .pic svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.car .pic .dw-face{inset:15% 17% 19%;width:66%;height:66%}.car .bed{fill:color-mix(in srgb,var(--a) 72%,transparent)}
.car .groove{fill:none;stroke:color-mix(in srgb,var(--deep) 34%,var(--b));stroke-width:5.6}.car .level{fill:none;stroke:color-mix(in srgb,var(--good) 70%,#00a45c);stroke-width:6}.dw-night .car .level{stroke:var(--good)}
.car.coming .level{stroke:var(--focus)}.car.m2 .level,.car.m3 .level{stroke:var(--rim-b)}
/* In somebody's hands already: less glass around the same words. */
.car.calm,.car.more{--lit:34%;--band:1.8;--line:1.3;padding-block:var(--s-2) calc(var(--s-2) + var(--sink))}.car.calm{padding-block:var(--s-4) calc(var(--s-6) + var(--sink))}.car.calm :is(.name,.line){line-height:1.1}
.car:is(.calm,.more) .pic{width:calc(39*var(--u));height:calc(39*var(--u));margin:calc(-1.5*var(--u)) 0;justify-self:center}.car.calm .bay,.car.more .bay{font:var(--f-title)}
.car.more{order:99;animation:dwin var(--pop) both}.car.more .name{font:var(--f-label)}
.dw-glance[data-loud=car] .car.m3.first{animation:dwslide var(--open) both,dwnudge .8s ease-in-out .6s infinite /* own: a tap on the shoulder */}@keyframes dwnudge{0%,100%{transform:none}40%{transform:translateX(calc(-9*var(--u)))}}

.dw-glance .charge{position:relative;flex:none;width:calc(460*var(--u));max-width:100%;height:calc(150*var(--u));margin-top:calc(-18*var(--u)) /* own: the canvas has air on top */}
.dw-glance :is(.prompt,.answer){flex:none;box-sizing:border-box;max-width:100%;display:flex;align-items:center;gap:var(--s-8);padding:var(--s-8) var(--s-20) calc(var(--s-8) + var(--sink));font:var(--f-label);opacity:0;transform:translateY(calc(8*var(--u))) scale(.9);transition:opacity var(--quick),transform var(--pop)}
.dw-glance .prompt:has(.dw-key){padding-left:var(--s-12)}
.dw-glance.touch :is(.prompt,.option){padding-inline:calc(18*var(--t)) /* own: no key stands between these words and the rim */}
.dw-glance :is(.prompt,.answer).on{opacity:1;transform:none}.prompt .rest{color:color-mix(in srgb,var(--ink) 55%,var(--dim))}.dw-glance.touch .lesson small{color:color-mix(in srgb,var(--ink) 65%,var(--dim))}
.prompt .spot{flex:none;padding-right:var(--s-12);margin-right:var(--s-4);border-right:1.5px solid color-mix(in srgb,var(--ink) 28%,transparent)}.prompt .spot:empty{display:none}
.dw-glance .prompt .dw-key{background:linear-gradient(var(--sap-a),var(--sap));color:var(--on);box-shadow:inset 0 -1.5px 0 var(--edge),0 0 0 1px var(--edge);--on:#3d1e00;--edge:#b0690a}
.dw-glance .answer{font:var(--f-small);margin-top:var(--s-8)}.dw-glance .answer:not(.on){position:absolute;visibility:hidden}

.dw-glance .pinger{--lit:26%;--band:1.8;--line:1.2;position:relative;flex:none;width:calc(72*var(--u));height:calc(72*var(--u));display:grid;place-items:center;font-size:calc(25*var(--u)) /* own: a drawing */;color:var(--dim)}.dw-glance .pinger.full{--lit:80%}
.pinger>svg:not(.dw-skin,.dw-icon){position:absolute;inset:0;width:100%;height:100%}.pinger>.dw-icon{position:relative}.pinger .groove{fill:none;stroke:color-mix(in srgb,var(--deep) 22%,var(--b));stroke-width:5.6}.pinger .level{fill:none;stroke:color-mix(in srgb,var(--focus) 90%,#00d8e8);stroke-width:5.8;transition:stroke-dashoffset var(--fade) linear}
.pinger .lens{stroke:#fff;stroke-opacity:.9;stroke-width:1.4}.dw-night .pinger .lens{stroke-opacity:.35}.pinger .p0{stop-color:color-mix(in srgb,var(--a) 70%,#fff)}.pinger .p1{stop-color:var(--b)}.pinger .p2{stop-color:var(--c)}.pinger .gleam{fill:#fff;fill-opacity:var(--gleam,.7)}
.pinger .dw-icon .b{fill-opacity:1}.pinger .dw-icon .l{stroke-width:2.6}
.dw-glance .pinger .dw-key{position:absolute;right:calc(100% - var(--s-8));bottom:0;opacity:0;transition:opacity var(--slow);font:var(--f-label);background:#0c2346;color:#fff;box-shadow:inset 0 0 0 calc(2*var(--u)) #a9ddf5,0 calc(2*var(--u)) calc(4*var(--u)) #0006}.pinger.full{color:var(--ink)}.dw-glance .pinger.full .dw-key{opacity:1}
.pinger.again{animation:dwpop var(--jelly)}@keyframes dwpop{0%{transform:scale(.8)}100%{transform:none}}

.dw-glance :is(.note:not(.dot),.cl-pa,.lesson) .dw-who{width:calc(52*var(--u));height:calc(52*var(--u))}
.dw-glance .cl-pa b{font:var(--f-label);font-size:calc(19.5*var(--t));color:var(--ink)}.dw-glance:not(.touch) .lesson p{font:var(--f-label);line-height:1.15}.dew.dw-glance:not(.touch) .lesson small{font:var(--f-body);line-height:1.25;color:var(--ink)}
.dw-glance .notes{position:relative;flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:var(--s-8);max-width:100%}
.dew .note{box-sizing:border-box;max-width:min(100%,calc(332*var(--u)));padding:var(--s-12) var(--s-20) calc(var(--s-12) + var(--sink));opacity:0;transform:translateX(calc(30*var(--u))) scale(.8);transform-origin:100% 100%;transition:transform var(--pop),opacity var(--fade)}
.dew .note.on{opacity:1;transform:none}.note:has(.dw-who){display:flex;gap:var(--s-12);align-items:center}.dew .note:has(.dw-who){padding-left:var(--s-12)}
.notes .dots{display:flex;align-items:center;gap:var(--s-8)}.notes .dots:empty{display:none}
.dew .note.dot{padding:var(--s-4);--lit:30%;--band:1.8;--line:1.2;animation:dwpop var(--pop)}.note.dot .said{display:none}.note.dot .dw-who{width:max(30px,37*var(--u));height:max(30px,37*var(--u));font:var(--f-small)}
.note.dot.asks:before{content:"?";position:absolute;right:-.35em;top:-.4em;z-index:1;min-width:1.45em;text-align:center;font:var(--f-label);line-height:1;padding:.2em 0 .25em;border-radius:1em;background:linear-gradient(var(--sap-a),var(--sap) 60%);color:var(--on);--on:#3d1e00}
.dew .note.gone{position:absolute;right:0;bottom:0}
.note p{font:var(--f-body)}.dew .note small{font:var(--f-label);color:var(--ink);display:block;margin-bottom:var(--s-2)}
.note .hint{display:flex;align-items:center;gap:var(--s-6);margin-top:var(--s-8);font:var(--f-small)}
.note.flash{display:flex;align-items:center;gap:var(--s-12)}.note.flash .dw-icon{font-size:calc(24*var(--u)) /* own: a drawing */}.note.flash .dw-icon .b{fill-opacity:1}.offers .dw-icon .b{fill-opacity:.86}.note.flash b{font:var(--f-title);font-size:calc(20*max(.85px,var(--u))*min(var(--size,1),1.15)) /* own: grows only as far as two lines hold it */}.dw-glance.touch .note.flash{padding-right:var(--s-32)}
.note.flash.on{animation:dwbeat .6s ease-in-out .4s 3 /* own: three beats */}
.dw-glance.touch .notes{align-items:center}.dw-glance.touch .note{max-width:100%}.dw-glance.touch .note:not(.dot){padding-block:var(--s-8) calc(var(--s-8) + var(--sink))}

.dw-glance .pinned{left:0;top:0;display:flex;align-items:center;gap:var(--s-8);padding:var(--s-6) var(--s-16) calc(var(--s-6) + var(--sink)) var(--s-8);opacity:0;will-change:transform;transition:opacity var(--slow)}
.dw-glance .pinned.on{opacity:1}.pinned .dw-toy{width:calc(44*var(--u));height:calc(44*var(--u))}.pinned b{display:block;font:var(--f-label);white-space:nowrap}.pinned small{white-space:nowrap}.pinned .way{width:calc(20*var(--u));height:calc(20*var(--u));background:var(--ink);clip-path:polygon(50% 0,100% 92%,50% 70%,0 92%)}
.bloom3{left:100%;top:100%;width:0;height:0}.bloom3 i{position:absolute;left:calc(-56*var(--u));top:calc(-56*var(--u));width:0;height:0}
.bloom3 i:before{content:"";position:absolute;width:200vmax;height:200vmax;margin:-100vmax;border-radius:50%;border:calc(26*var(--u)) solid var(--focus-a);background:radial-gradient(circle,transparent 60%,color-mix(in srgb,var(--focus) 40%,transparent));animation:dwbloom3 1.1s cubic-bezier(.12,.6,.3,1) both /* own: sound running through the store */}
.bloom3 i:nth-child(2):before{animation-delay:.12s;border-width:calc(12*var(--u));border-color:#fff}.bloom3 i:nth-child(3):before{animation-delay:.26s;border-width:calc(5*var(--u))} /* own: ring after ring */
@keyframes dwbloom3{0%{transform:scale(.01);opacity:0}8%{opacity:.85}100%{transform:scale(1.15);opacity:0}}

.dw-glance .palm{flex:none;max-width:100%;display:flex;flex-direction:column;align-items:center;gap:var(--s-12)}
.dw-glance .hand{opacity:0;transform:translateY(calc(16*var(--u))) scale(.8);transition:opacity var(--fade),transform var(--pop);padding:var(--s-6) var(--s-20) calc(var(--s-6) + var(--sink)) var(--s-12)}.dw-glance .hand.on{opacity:1;transform:none}
.hand .in{display:flex;align-items:center;gap:var(--s-12)}.hand .dw-toy{width:calc(46*var(--u));height:calc(46*var(--u))}.hand b{display:block;font:var(--f-label)}.hand .bag{font-size:calc(24*var(--u)) /* own: a drawing */}
.hand small{display:flex;align-items:center;gap:var(--s-6)}
.hand .codes{display:flex;gap:var(--s-16)}.dew .hand .code{font:var(--f-title);letter-spacing:.1em}
.palm .ask{display:none;flex-direction:column;align-items:center;gap:var(--s-12)}.palm .ask.on{display:flex}
.ask .title{font:var(--f-title);text-align:center}
.ask .options{display:flex;gap:var(--s-16) var(--s-12);flex-wrap:wrap;justify-content:center;max-width:100%}
.dw-glance .option{pointer-events:auto;display:flex;align-items:center;gap:var(--s-8);min-height:max(44px,46*var(--u));padding:var(--s-8) var(--s-20) calc(var(--s-8) + var(--sink)) var(--s-12);font:var(--f-label);animation:dwin var(--pop) both;animation-delay:calc(var(--i)*35ms) /* own: one after the other */}
.dw-glance.touch .ask{gap:var(--s-4)}.dw-glance.touch .ask .option{font:var(--f-small);padding-inline:calc(14*var(--t)) /* own: as in the prompt */}.dw-glance.touch .ask .options{gap:var(--s-12) var(--s-8);width:calc(100% + 140px);max-width:none;margin-inline:-70px /* own: under both side columns there is room, so four answers stay two rows */}
.dw-glance:has(.ask.on) .prompt{display:none}
.dw-glance.dw-still .sun .seed{transition:none}
`
