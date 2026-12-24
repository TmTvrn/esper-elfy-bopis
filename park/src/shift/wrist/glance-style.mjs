// Where the little that is always on glass sits, and how it moves. Words start on two lines: the glass at 24 from the edge of the
// window, and what is written on it at --line-in behind a picture, whether that is a face, a toy or a colleague.
export const glanceCss = `
.dw-glance{
--pod-w:max(42px*var(--wide),66*var(--u));--pod-h:max(52px,82*var(--u)); /* one tote */
--side:calc(4*var(--pod-w) + 3*var(--s-12)); /* the card and the lesson are as wide as the four totes */
--pic:calc(56*var(--u)); /* whatever stands before words */
--water:#06203a; /* dark water: words without glass are drawn on it, whatever the park shows behind them */
--wet:0 0 calc(5*var(--u)) color-mix(in srgb,var(--water) 60%,transparent)}
.dw-glance .pinned,.dw-glance>.bloom3,.dw-glance>.news{position:absolute}
.dw-glance.behind :is(.totes,.prompt,.answer,.pinger,.notes,.palm,.lesson,.offers,.curb){opacity:0;transition:opacity var(--fade)}
.dw-glance :is(.sun .time,.score .n,.ask .title){color:#fff;-webkit-text-stroke:calc(4*var(--u)) var(--water);paint-order:stroke fill;text-shadow:var(--wet)}
.dw-glance :is(.t-sap,.t-good,.t-alarm,.t-frost){--well:color-mix(in srgb,var(--c) 60%,#fff)} /* what lies in the glass of a tone has that tone too, also at night */
.dw-glance .dw-key{flex:none}.dw-glance.touch :is(.offers,.note,.prompt,.hand,.option) .dw-key{display:none}

/* time that is left: a small pill, so that nobody takes it for the clock */
.due{display:inline-block;flex:none;font:var(--f-small);font-variant-numeric:tabular-nums;line-height:1;min-width:2.9em;text-align:center;white-space:nowrap;padding:.28em .5em .32em;border-radius:1em .9em 1em .85em;background:color-mix(in srgb,var(--well) 80%,transparent);color:var(--ink);transition:background var(--slow)}
.due[hidden]{display:none}.due[class*=t-]{background:var(--b);box-shadow:0 0 0 1.5px var(--rim-b)}.due.bold{background:var(--c)}

.dw-glance.touch .car .due{font:var(--f-key);min-width:2.7em}
.dw-glance.touch .car .name{line-height:1}.dw-glance.touch .car .line{font-size:calc(13px*min(var(--size,1),1.1));line-height:1.1}.dw-glance.touch .car{column-gap:var(--s-4)} /* own: the name grows with the words, this line only as far as it fits */.dw-glance.touch .car:not(.calm,.more){padding-bottom:calc(var(--s-12) + var(--sink))}

.dw-glance .sun{position:relative;margin-top:calc(-1*var(--s-2));width:calc(440*var(--u));max-width:100%;flex:none;text-align:center}
.sun svg{display:block;width:100%;overflow:visible}
.sun .shade{fill:none;stroke:var(--water);stroke-opacity:.42;stroke-width:15;stroke-linecap:round}
.sun .tube{fill:none;stroke:var(--b);stroke-opacity:.9;stroke-width:11.5;stroke-linecap:round}
.sun .spent{fill:none;stroke:url(#dwsun);stroke-width:9;stroke-linecap:round}
.sun .shine{fill:none;stroke:#fff;stroke-opacity:.8;stroke-width:1.8;stroke-linecap:round}
.sun .buds path{fill:var(--b);stroke:var(--water);stroke-opacity:.45;stroke-width:1.2}
.sun .seed{transition:transform 1s linear /* own: it travels one step a second */}
.sun .seed .halo{fill:var(--sap-a);fill-opacity:.42;animation:dwbreathe 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}
@keyframes dwbreathe{0%,100%{transform:scale(.86)}50%{transform:scale(1.16)}}
.sun .time{display:flex;justify-content:center;align-items:baseline;gap:var(--s-8);margin-top:calc(-1*var(--s-12));white-space:nowrap}
.sun .time .dw-num{font:var(--f-title);overflow:visible;-webkit-text-stroke:inherit}.sun .time small{color:#fff;font:var(--f-small)}
.sun .time .dw-num>span{overflow:clip;overflow-clip-margin:calc(3*var(--u))}
.sun.bloom .time{animation:dwbloom var(--jelly)}@keyframes dwbloom{0%{transform:scale(1.4)}100%{transform:none}}

/* The creature's outline starts at 24 and its number on the line of all words; its box is wider than itself. */
.dw-glance .score{position:relative;flex:none;display:flex;align-items:center;margin-left:calc(-9*var(--u)) /* own: the drawing has air around it */}
.score .dw-face{width:calc(70*var(--u));height:calc(70*var(--u));filter:drop-shadow(var(--wet))}
.score .n{font:var(--f-head);width:max-content;margin-left:calc(19*var(--u)) /* own: 104 from the window, like every word below it */}
.score .n .dw-num{overflow:visible}.score .n .dw-num>span{overflow:clip;overflow-clip-margin:calc(4*var(--u))}
.why,.news{display:flex;align-items:baseline;gap:var(--s-6);padding:var(--s-4) var(--s-12) calc(var(--s-4) + var(--sink));font:var(--f-note);white-space:nowrap}
.why b,.news b{font:var(--f-label);font-variant-numeric:tabular-nums}
.score .why{position:absolute;left:100%;margin-left:var(--s-12);opacity:0;transform:translateX(calc(-8*var(--u))) scale(.8);transform-origin:0 50%;transition:transform var(--jelly),opacity var(--fade)}
.score .why.on{opacity:1;transform:none}.news{left:50%;top:58%;pointer-events:none}

.dw-glance .totes{position:relative;flex:none;width:var(--side)}
.totes .vine{display:block;width:calc(var(--side)*1.0667);height:auto;margin-bottom:calc(var(--side)*-.0433) /* own: the pods hang on it */;overflow:visible}
.totes .vine .line{fill:none;stroke:var(--rim-b);stroke-width:6;stroke-linecap:round}.totes .vine .shine{fill:none;stroke:#fff;stroke-opacity:.75;stroke-width:1.5}
.totes .vine .bulb{fill:var(--rim-b)}
.totes .pods{display:flex;gap:var(--s-12);padding-bottom:var(--s-12)}
.tote{width:var(--pod-w);height:var(--pod-h);position:relative;transform-origin:50% 0}
.tote svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(calc(1.5*var(--u)) calc(4*var(--u)) calc(4*var(--u)) color-mix(in srgb,var(--water) 50%,transparent))}
.tote .back{fill:var(--b);fill-opacity:.86}.tote.empty .back{fill-opacity:.5}
.tote .edge{fill:none;stroke:#fff;stroke-width:2.2}.tote.empty .edge{stroke-opacity:.6}
.tote .gleam{fill:#fff;fill-opacity:.62}
/* The water is still until something is poured. */
.tote.pour .wave{animation:dwwave 1.1s linear 2 /* own: two waves pass and are gone */}@keyframes dwwave{to{transform:translateX(-66px)}}
.tote .tag path{fill:#fff;fill-opacity:.94;stroke:var(--mark);stroke-width:1.1}.tote .tag text{font:700 10.5px Elfy Name,system-ui /* own: a digit in a drawing, 12 px or more on every screen */;text-anchor:middle;fill:var(--mark)}
.tote{--mark:#1c1430}.tote.empty .tag{opacity:.6}.tote.empty .tag text{display:none}
.tote .sweat{opacity:0;fill:#fff;fill-opacity:.9;stroke:var(--frost);stroke-width:.8;transition:opacity var(--slow)}.tote.melt .sweat{opacity:1}
.tote .drip{fill:var(--frost);stroke:#fff;stroke-width:1;opacity:0;transform-box:fill-box;transform-origin:50% 0}.tote.drip .drip{opacity:1;animation:dwdrip 1.4s ease-in infinite /* own: a slow tap */}
@keyframes dwdrip{0%{transform:scale(.2);opacity:0}35%{transform:scale(1);opacity:1}100%{transform:translateY(16px);opacity:0}}
.tote .due{position:absolute;left:50%;top:calc(100% - var(--s-12));transform:translateX(-50%) scale(.6);opacity:0;transition:transform var(--jelly),opacity var(--fade)}
.tote.soon .due{opacity:1;transform:translateX(-50%)}
.tote.soon .edge{stroke:var(--alarm);stroke-width:3.5}.tote.late .edge{stroke-width:5.5}
.dw-glance[data-loud=tote] .tote.first svg{animation:dwbeat .7s ease-in-out infinite;transform-origin:50% 0}@keyframes dwbeat{0%,100%{transform:none}35%{transform:scale(1.07,1.04)}}
.tote.lit:before{content:"";position:absolute;inset:calc(-6*var(--u));border-radius:46% 46% 50% 50%/38% 38% 58% 58%;background:var(--focus-a);box-shadow:0 0 0 calc(2*var(--u)) var(--focus),0 0 calc(16*var(--u)) var(--focus)}.dw-glance[data-loud=lit] .tote.lit:before{animation:dwbreathe 1.1s ease-in-out infinite}.tote.lit svg{position:relative}
.tote.whole .tag path{fill:var(--done)}.tote{--done:#c9f8df}

.dew .totes .next{box-sizing:border-box;width:100%;margin-bottom:var(--s-6);padding:var(--s-8) var(--s-16) calc(var(--s-8) + var(--sink)) var(--s-12);display:flex;align-items:center;gap:var(--s-12);opacity:0;transform:translateY(calc(10*var(--u))) scale(.94);transition:opacity var(--fade),transform var(--pop);transform-origin:20% 100%}
.dew .totes .next.on{opacity:1;transform:none}
.totes .pic{position:relative;flex:none;width:var(--pic);height:var(--pic)}.totes .pic .dw-toy{width:100%;height:100%}
.totes .many{position:absolute;right:calc(-4*var(--u));bottom:calc(-2*var(--u));font:var(--f-key);padding:.25em .45em;border-radius:1em;background:var(--ink);color:var(--a)}
.totes .where{flex:1;min-width:0}.totes .land{display:flex;align-items:center;gap:var(--s-8)}.totes .land b{font:var(--f-hero);line-height:1;white-space:nowrap}
.totes .land .dw-land{width:calc(34*var(--u));height:calc(34*var(--u))}
.dw-glance.touch .totes .land{gap:var(--s-12)}.dw-glance.touch .totes .land b{font-size:calc(36px*min(var(--size,1),1.05)) /* own: larger still, and the shelf would push the offers under the thumb */}
.totes .name{font:var(--f-note);color:var(--dim);margin-top:var(--s-2)}
.totes .next .due{margin-left:auto}.dw-glance.touch .pods{padding-bottom:calc(25*var(--t)) /* own: the pills under the totes */}
.totes .neck{position:absolute;left:0;bottom:calc(var(--pod-h) + var(--s-12) - 17*var(--u));width:100%;height:calc(50*var(--u));overflow:visible;opacity:0;transition:opacity var(--slow)}.totes .neck.on{opacity:1}
.totes .neck path{fill:color-mix(in srgb,var(--b) 45%,var(--c));stroke:var(--rim-b);stroke-width:1.2}

.dw-glance .on.taps,.dw-glance .taps:not(.offers){pointer-events:auto;cursor:pointer;touch-action:none}
.dw-glance .offers{flex:none;display:flex;align-items:center;gap:var(--s-8);padding:var(--s-6) var(--s-12) calc(var(--s-6) + var(--sink)) var(--s-16);width:max-content;max-width:100%;font:var(--f-small);opacity:0;transform:translateX(calc(-20*var(--u))) scale(.8);transform-origin:0 50%;transition:opacity var(--fade),transform var(--pop)}.dw-glance .offers.on{opacity:1;transform:none}
.offers b{font:inherit}.offers .dw-icon{font-size:calc(16*var(--u)) /* own: a drawing */}.offers .dw-key{margin-left:var(--s-4)}

/* Guests: where they are, who, how long yet, and how they feel. Four columns that stay where they are, whatever the glass does. */
.dw-glance .curb{flex:1 1 0;min-height:0;display:flex;flex-direction:column;align-items:flex-end;gap:var(--s-8)}
.car{box-sizing:border-box;width:max(200px*var(--wide),292*var(--u));display:grid;grid-template-columns:max(27*var(--t),32*var(--u)) minmax(0,1fr) auto calc(48*var(--u));align-items:center;column-gap:var(--s-8);padding:max(4px,var(--s-6)) var(--s-8) calc(max(4px,var(--s-6)) + var(--sink)) var(--s-12);animation:dwslide var(--open) both; /* own: on a phone the two lines need four whole pixels above and below */ transition:opacity var(--slow)}
.car[hidden]{display:none}.car.off{transform:translateX(120%);opacity:0;transition:transform var(--close),opacity var(--fade)}
@keyframes dwslide{from{transform:translateX(120%) scaleX(1.2)}to{transform:none}}
.car .bay{font:var(--f-head);line-height:1;text-align:center}.car .bay .dw-icon{font-size:calc(18*var(--u)) /* own: a drawing */;color:var(--dim)}
.car .name{font:var(--f-label);line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.car .line{font:var(--f-note);line-height:1.25;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.car .words{min-width:0}
.car .pic{position:relative;grid-column:4;width:calc(48*var(--u));height:calc(48*var(--u))}.car .pic svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.car .pic .dw-face{inset:14%;width:72%;height:72%}
.car .groove{fill:none;stroke:var(--deep);stroke-opacity:.22;stroke-width:5}.car .level{fill:none;stroke:var(--good);stroke-width:5;stroke-linecap:round}
.car.coming .level{stroke:var(--focus)}.car.m2 .level,.car.m3 .level{stroke:var(--rim-b)}
/* In somebody's hands already: less glass around the same words. */
.car.calm,.car.more{--body:.8;padding-block:var(--s-2) calc(var(--s-2) + var(--sink))}.car.calm{padding-block:var(--s-4) calc(var(--s-6) + var(--sink))}.car.calm :is(.name,.line){line-height:1.1}
.car:is(.calm,.more) .pic{width:calc(36*var(--u));height:calc(36*var(--u));justify-self:center}.car.calm .bay,.car.more .bay{font:var(--f-title)}
.car.more{order:99;animation:dwin var(--pop) both}.car.more .name{font:var(--f-small)}
.dw-glance[data-loud=car] .car.m3.first{animation:dwslide var(--open) both,dwnudge .8s ease-in-out .6s infinite /* own: a tap on the shoulder */}@keyframes dwnudge{0%,100%{transform:none}40%{transform:translateX(calc(-9*var(--u)))}}

.dw-glance .charge{position:relative;flex:none;width:calc(460*var(--u));max-width:100%;height:calc(150*var(--u));margin-top:calc(-18*var(--u)) /* own: the canvas has air on top */}
.dw-glance :is(.prompt,.answer){flex:none;box-sizing:border-box;max-width:100%;display:flex;align-items:center;gap:var(--s-8);padding:var(--s-8) var(--s-20) calc(var(--s-8) + var(--sink));font:var(--f-label);opacity:0;transform:translateY(calc(8*var(--u))) scale(.9);transition:opacity var(--quick),transform var(--pop)}
.dw-glance .prompt:has(.dw-key){padding-left:var(--s-12)}
.dw-glance.touch :is(.prompt,.option){padding-inline:calc(18*var(--t)) /* own: no key stands between these words and the rim */}
.dw-glance :is(.prompt,.answer).on{opacity:1;transform:none}.prompt .rest{color:var(--dim)}
.prompt .spot{flex:none;padding-right:var(--s-12);margin-right:var(--s-4);border-right:1.5px solid color-mix(in srgb,var(--ink) 28%,transparent)}.prompt .spot:empty{display:none}
.prompt .dw-key{background:linear-gradient(var(--sap-a),var(--sap));color:var(--on);box-shadow:inset 0 -1.5px 0 var(--edge),0 0 0 1px var(--edge);--on:#3d1e00;--edge:#b0690a}
.dw-glance .answer{font:var(--f-small);margin-top:var(--s-8)}.dw-glance .answer:not(.on){position:absolute;visibility:hidden}

.dw-glance .pinger{position:relative;flex:none;width:calc(64*var(--u));height:calc(64*var(--u));display:grid;place-items:center;font-size:calc(19*var(--u)) /* own: a drawing */;color:var(--dim)}
.pinger>svg:not(.dw-skin,.dw-icon){position:absolute;inset:0;width:100%;height:100%}.pinger .groove{fill:none;stroke:var(--deep);stroke-opacity:.18;stroke-width:4}.pinger .level{fill:none;stroke:var(--focus);stroke-width:4.5;stroke-linecap:round;transition:stroke-dashoffset var(--fade) linear}
.dw-glance .pinger .dw-key{position:absolute;right:calc(100% - var(--s-8));bottom:0;opacity:0;transition:opacity var(--slow);background:var(--ink);color:var(--a);box-shadow:none}.pinger.full{color:var(--ink)}.dw-glance .pinger.full .dw-key{opacity:1}
.pinger.again{animation:dwpop var(--jelly)}@keyframes dwpop{0%{transform:scale(.8)}100%{transform:none}}

.note:not(.dot) .dw-who{width:calc(48*var(--u));height:calc(48*var(--u))}
.dw-glance .notes{position:relative;flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:var(--s-8);max-width:100%}
.dew .note{box-sizing:border-box;max-width:min(100%,calc(332*var(--u)));padding:var(--s-12) var(--s-20) calc(var(--s-12) + var(--sink));opacity:0;transform:translateX(calc(30*var(--u))) scale(.8);transform-origin:100% 100%;transition:transform var(--pop),opacity var(--fade)}
.dew .note.on{opacity:1;transform:none}.note:has(.dw-who){display:flex;gap:var(--s-12);align-items:center}.dew .note:has(.dw-who){padding-left:var(--s-12)}
.notes .dots{display:flex;align-items:center;gap:var(--s-8)}.notes .dots:empty{display:none}
.dew .note.dot{padding:var(--s-4);animation:dwpop var(--pop)}.note.dot .said{display:none}.note.dot .dw-who{width:max(30px,34*var(--u));height:max(30px,34*var(--u));font:var(--f-small)}
.note.dot.asks:before{content:"?";position:absolute;right:-.35em;top:-.35em;z-index:1;min-width:1.5em;text-align:center;font:var(--f-key);padding:.2em 0;border-radius:1em;background:var(--sap);color:var(--on);--on:#3d1e00}
.dew .note.gone{position:absolute;right:0;bottom:0}
.note p{font:var(--f-body)}.dew .note small{font:var(--f-small);display:block;margin-bottom:var(--s-2)}
.note .hint{display:flex;align-items:center;gap:var(--s-6);margin-top:var(--s-8);font:var(--f-small)}
.note.flash{display:flex;align-items:center;gap:var(--s-12)}.note.flash .dw-icon{font-size:calc(24*var(--u)) /* own: a drawing */}.note.flash b{font:var(--f-label)}.dw-glance.touch .note.flash{padding-right:var(--s-32)}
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
