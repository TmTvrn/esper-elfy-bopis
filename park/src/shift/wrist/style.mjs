// The look of the kit. One size, --u, is a pixel at 1280 x 720 and grows with the window; words never go below --t.
// Spaces (--s-8), whole fonts (--f-body), fades and layers come from scale.mjs, the glass of the hour from glass-hours.mjs.
import {ACCENT, TONE} from './tokens.mjs'
import {scaleVars, toneVars} from './scale.mjs'
import {springCss} from './motion.mjs'

const spring = k => {
  const {ease, seconds} = springCss(k)
  return `--${k}:${seconds}s ${ease};`
}
const tones = Object.entries(TONE)
  .map(([n, {soft, bold}]) => {
    const also = {sap: ',.dew .dw-button.action', alarm: ',.dew .dw-button.danger'}[n] || ''
    return `.dew .t-${n},.dew .dw-badge.${n}{${toneVars(soft)}}.dew .t-${n}.bold${also}{${toneVars(bold)}}`
  })
  .join('\n')
/** Nothing slides or swells; what comes and goes still fades. */
const still = root =>
  `${root} *,${root} *:before,${root} *:after{animation:none!important;transition-property:opacity,fill-opacity,stop-color!important;transition-duration:.12s!important}`

export const kitCss = () => `
.dew{--u:max(.62px,min(calc(100vw/1280),calc(100vh/720)));--t:calc(max(1px,var(--u))*var(--size,1));
${scaleVars()}
--sink:calc(1*var(--u)); /* light pools at the bottom of the glass, so words look centered when they sit this much higher */
--inset:var(--s-20); /* where the words of every row begin and end, so that a list has one edge */
--veil:color-mix(in srgb,var(--deep) 42%,transparent); /* what lies behind a page steps back */
--touch:44px;
--between:max(8px,var(--s-8)); /* two things a finger must tell apart */
--off:max(12px,var(--s-12));--off-side:max(16px,var(--s-16)); /* a page of glass and the edge of the window */
--sap-a:${ACCENT.sap[0]};--sap:${ACCENT.sap[1]};--focus-a:${ACCENT.focus[0]};--focus:${ACCENT.focus[1]};--good:${ACCENT.good[1]};--alarm:${ACCENT.alarm[1]};--frost:${ACCENT.frost[1]};
--line:${ACCENT.focus[2]}; /* the dark edge of whatever must be seen on pale glass: ring, switch, groove */
--body:.94;
${['open', 'close', 'pop', 'jelly', 'press', 'settle'].map(spring).join('')}
color:var(--ink);font:var(--f-body);-webkit-user-select:none;user-select:none;text-align:left;-webkit-tap-highlight-color:transparent}
.dew.dw-night{--line:var(--rim-b)}
.dew.dw-strong{--body:1}
.dew *{box-sizing:border-box}.dew [hidden]{display:none!important}
.dew h1,.dew h2,.dew h3,.dew p,.dew ul,.dew ol{margin:0;padding:0;list-style:none}
.dew h1{font:var(--f-hero)}.dew h2{font:var(--f-head)}.dew h3{font:var(--f-label)}
.dew b,.dew strong,.dw-num,.dw-title{font-family:Elfy Name,system-ui,sans-serif;font-weight:600}
.dew small,.dw-dim{color:var(--dim);font:var(--f-note)}
.dw-dressed{position:relative;isolation:isolate}
.dew button.dw-dressed{isolation:isolate}
.dw-skin{position:absolute;inset:0;width:100%;height:100%;z-index:-1;overflow:visible;pointer-events:none;filter:drop-shadow(0 0 calc(2.5*var(--u)) color-mix(in srgb,var(--rim-b) 55%,transparent)) drop-shadow(calc(.5*var(--u)) calc(2*var(--u)) calc(2*var(--u)) color-mix(in srgb,var(--deep) 32%,transparent))}
.dw-skin.lift2{filter:drop-shadow(0 0 calc(1.5*var(--u)) color-mix(in srgb,var(--deep) 26%,transparent)) drop-shadow(calc(1.5*var(--u)) calc(6*var(--u)) calc(7*var(--u)) color-mix(in srgb,var(--deep) 34%,transparent))}
.dw-skin.lift3{filter:drop-shadow(0 0 calc(3*var(--u)) color-mix(in srgb,var(--deep) 30%,transparent)) drop-shadow(calc(4*var(--u)) calc(14*var(--u)) calc(18*var(--u)) color-mix(in srgb,var(--deep) 42%,transparent))}
.dw-skin.flat{filter:none}
.dw-skin .body{fill-opacity:var(--body);transition:fill-opacity var(--slow)}
.dw-skin .ga{stop-color:var(--a)}.dw-skin .gb{stop-color:var(--b)}.dw-skin .gc{stop-color:color-mix(in srgb,var(--b) 45%,var(--c))}
.dw-skin .gf{stop-color:var(--c);stop-opacity:.95}.dw-skin .gf0{stop-color:var(--c);stop-opacity:0}
.dw-skin .ra{stop-color:var(--rim-a)}.dw-skin .rm{stop-color:var(--rim-b);stop-opacity:.55}.dw-skin .rb{stop-color:var(--rim-b)}
.dw-skin .ha{stop-color:#fff;stop-opacity:var(--gleam,.7)}.dw-skin .hb{stop-color:#fff;stop-opacity:0}
/* A wall as thick as a tumbler's: a colored edge, a white line of light inside it, and color that soaks inward. */
.dw-skin .rim{fill:none;stroke-width:2.2}.dw-skin .depth{fill:none;stroke:var(--rim-b);stroke-width:18;stroke-opacity:.2}.dw-skin .wall{fill:none;stroke:#fff;stroke-width:7;stroke-opacity:var(--wall,.9)}
.dw-night{--wall:.2}.dw-night .dw-skin .depth{stroke-width:14;stroke-opacity:.3}
.dw-skin .gleam{transform:translate(var(--lx,0px),var(--ly,0px))}
.dw-skin .caustic{fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-opacity:.5}
.dw-night .dw-skin .caustic{stroke:var(--rim-b);stroke-opacity:.6}.dw-night{--gleam:.26}
.dw-skin.flat .rim{stroke-width:1.2;stroke-opacity:.8}
/* In the dark, what lies nearer is lighter. */
.dw-night .dw-dressed .dw-dressed:not([class*=t-],.action,.danger,.dw-badge)>.dw-skin .ga{stop-color:color-mix(in srgb,var(--a) 92%,#fff)}
.dw-strong .dw-skin .caustic,.dw-strong .dw-skin :is(.depth,.wall){display:none}.dw-strong .dw-skin .rim{stroke-width:2.4;stroke-opacity:1}
/* Chosen, or open: brighter glass with an aqua edge. Amber is only for what to do next, the ring only for where you are. */
:is(.dw-chosen,.dw-tab[aria-selected=true])>.dw-skin .ga{stop-color:color-mix(in srgb,var(--a) 88%,#fff)}:is(.dw-chosen,.dw-tab[aria-selected=true])>.dw-skin .gb{stop-color:color-mix(in srgb,var(--b) 88%,var(--focus-a))}
:is(.dw-chosen,.dw-tab[aria-selected=true])>.dw-skin .rim{stroke:color-mix(in srgb,var(--line) 70%,var(--focus));stroke-width:2.4;stroke-opacity:1}.dw-chosen{font-weight:600}
${tones}

.dw-icon{width:1.5em;height:1.5em;flex:none;overflow:visible;vertical-align:-.36em}
.dw-icon .b{fill:currentColor;fill-opacity:.56}.dw-icon .l{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.dw-icon circle{fill:var(--spark,var(--sap));stroke:currentColor;stroke-width:.9}
.dw-tote{width:2em;height:2em;flex:none;overflow:visible}.dw-tote text{font:700 11.5px Elfy Name,system-ui;text-anchor:middle;fill:#1c1430}

.dew :where(button){all:unset;box-sizing:border-box;cursor:pointer;touch-action:manipulation;position:relative;color:var(--ink);min-height:0;background:none;border:0}
.dew button:hover{background:none}
/* The page around the game dresses every pressed button and open tab it finds; not those on the glass. */
.dew.dew button:is([aria-selected=true],[aria-pressed=true]){background:none;border:0}
.dew button:focus-visible{outline:none}
.dew button[disabled]{cursor:default;opacity:.5}
.dew .dw-button,.dew .dw-tab{color:var(--ink)}
:where(.dew .dw-dressed){color:var(--ink)}
.dew.dw-plainfocus :focus-visible{outline:3px solid var(--focus);outline-offset:3px;border-radius:14px;box-shadow:0 0 0 7.5px var(--line)}
/* What answers a finger is never less than 44 px high, however slim the glass is drawn. */
.dw-button:after,.dw-tab:after,.dw-reach:after{content:"";position:absolute;left:0;right:0;top:min(0px,calc((100% - var(--touch))/2));bottom:min(0px,calc((100% - var(--touch))/2))}
.dw-button{display:inline-flex;align-items:center;justify-content:center;text-align:center;gap:var(--s-8);padding:var(--s-8) var(--s-20) calc(var(--s-8) + var(--sink));min-height:calc(max(40px,44*var(--u)));font:var(--f-label);line-height:1.1;transition:transform var(--press);isolation:isolate}
.dw-button:active,.dw-squeeze{transform:scale(.98,.95)}
.dew .dw-button.action,.dew .dw-button.danger{--spark:#fff}
.dw-button.quiet .dw-skin{opacity:.55}
.dw-button.big{font:var(--f-title);padding:var(--s-12) var(--s-32) calc(var(--s-12) + var(--sink))}
.dw-button.small{font:var(--f-small);padding:var(--s-6) var(--s-16) calc(var(--s-6) + var(--sink));min-height:calc(max(34px,36*var(--u)))}
.dw-key{font:var(--f-key);min-width:1.75em;padding:.3em .45em .34em;text-align:center;border-radius:.62em .5em .66em .48em;color:var(--ink);background:color-mix(in srgb,var(--well) 78%,transparent);box-shadow:inset 0 -1.5px 0 color-mix(in srgb,var(--deep) 30%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--rim-b) 60%,transparent)}
.action .dw-key{background:#fff3cfb0;color:#3d1e00;box-shadow:inset 0 -1.5px 0 #a8560055,inset 0 0 0 1px #d98a1d}

.dw-pane{padding:var(--s-24) var(--s-32)}
.dw-pod{padding:var(--s-8) var(--s-16)}
.dw-list{display:grid;grid-template-columns:minmax(0,1fr);grid-auto-rows:max-content;gap:var(--s-8)}
button.dw-row{min-height:calc(max(44px,50*var(--u)))}
.dw-row{display:flex;align-items:center;gap:var(--s-12);padding:var(--s-8) var(--inset);min-height:calc(50*var(--u));width:100%;font:inherit}
.dw-row b,.dw-toggle b,.dw-slider b{font:var(--f-label)}
.dw-row>.grow{flex:1;min-width:0}.dw-row.quiet .dw-skin .body{fill-opacity:.42}
.dw-row .end{text-align:right;font:var(--f-label);font-variant-numeric:tabular-nums}

.dw-toggle{display:flex;align-items:center;gap:var(--s-12);width:100%;padding:var(--s-8) var(--inset);min-height:calc(max(44px,56*var(--u)))}
.dw-toggle .grow,.dw-slider .grow{flex:1;min-width:0}
.dw-toggle .said{font:var(--f-key);color:var(--dim);min-width:2em;text-align:right}.dw-toggle[aria-checked=true] .said{color:var(--ink)}
.dw-toggle .pool{width:calc(58*var(--u));height:calc(30*var(--u));flex:none}
.dw-toggle .bed{fill:var(--well);stroke:color-mix(in srgb,var(--line) 78%,var(--dim));stroke-width:1.8;transition:fill var(--slow)}.dw-toggle[aria-checked=true] .bed{fill:var(--good);stroke:#00603f}
.dw-toggle .bead{transition:transform var(--jelly)}.dw-toggle[aria-checked=true] .bead{transform:translateX(28px)}
.dw-toggle .ball{fill:#fff;stroke:color-mix(in srgb,var(--line) 78%,var(--dim));stroke-width:1.5}.dw-toggle .heart{fill:var(--dim);transform-origin:15px 15px;transform:scale(.8);transition:opacity var(--fade)}
.dw-toggle .tick{fill:none;stroke:#00603f;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;opacity:0;transition:opacity var(--fade)}
.dw-toggle[aria-checked=true] .heart{opacity:0}.dw-toggle[aria-checked=true] .tick{opacity:1}
.dw-slider{display:grid;grid-template-columns:1fr auto;gap:var(--s-2) var(--s-16);padding:var(--s-8) var(--inset) var(--s-12);width:100%;cursor:pointer;touch-action:none}
.dw-slider .value{font:var(--f-label);text-align:right;font-variant-numeric:tabular-nums}
.dw-slider .dw-dim,.dw-slider .track{grid-column:1/3}
.dw-slider .track{height:calc(max(28px,30*var(--u)));--bead:calc(max(28px,30*var(--u)));position:relative}
.dw-slider .ends{grid-column:1/3;display:flex;justify-content:space-between;color:var(--dim);font:var(--f-note)}
.dw-slider .usual{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;border-radius:2px;background:var(--line);opacity:.7;left:calc(var(--bead)/2 + (100% - var(--bead))*var(--usual,0));height:22%}
.dw-pick{padding:var(--s-8) var(--inset)}.dw-pick b{font:var(--f-label)}
.dw-pick .set{display:flex;flex-wrap:wrap;gap:var(--between);margin-top:var(--s-8)}
.dw-pick .choice{gap:var(--s-6);padding-left:var(--s-12)}
.dw-drop{width:.95em;height:.95em;flex:none;overflow:visible}.dw-drop .cup{fill:var(--well);stroke:color-mix(in srgb,var(--line) 78%,var(--dim));stroke-width:1.5}
.dw-drop .fill{fill:var(--focus);stroke:var(--line);stroke-width:1.5;transform-origin:8px 13px;transform:scale(0);transition:transform var(--jelly)}[aria-checked=true]>.dw-drop .fill{transform:none}
/* Settings: lines instead of a rim around each. The glass comes when a line is lit, a thread of water parts it from the next. */
.dw-lines{display:grid;grid-template-columns:minmax(0,1fr);grid-auto-rows:max-content;gap:var(--s-4);container-type:inline-size;font:var(--f-body)}
.dw-lines>*{position:relative}.dw-lines>.dw-dressed>.dw-skin{opacity:0;transition:opacity var(--fade)}.dw-lines>[data-lit]>.dw-skin{opacity:1}
.dw-lines>*+*:before{content:"";position:absolute;left:var(--inset);right:var(--inset);top:calc(-2.5*var(--u));height:1px;background:color-mix(in srgb,var(--rim-b) 62%,transparent)}
@container (min-width:34em){ /* side by side: words at the left, what the hand moves at the right */
.dw-lines .dw-pick{display:flex;align-items:center;gap:var(--s-16);min-height:calc(max(44px,56*var(--u)))}.dw-lines .dw-pick .grow{flex:1;min-width:0}.dw-lines .dw-pick .set{margin:0;justify-content:flex-end}
.dw-lines .dw-slider{grid-template-columns:minmax(0,1fr) calc(max(200px,260*var(--u))) 3.4em;align-items:center;align-content:center;row-gap:0;min-height:calc(max(44px,56*var(--u)));padding-bottom:var(--s-8)}
.dw-lines .dw-slider>b{grid-area:1/1}.dw-lines .dw-slider>.dw-dim{grid-area:2/1;align-self:start}.dw-lines .dw-slider>.track{grid-area:1/2;margin-block:calc(-.25*var(--bead))}.dw-lines .dw-slider>.value{grid-area:1/3}.dw-lines .dw-slider>.ends{grid-area:2/2;align-self:start}
}
.dw-tube{position:absolute;inset:30% 0;border-radius:99px;background:var(--well);box-shadow:inset 0 calc(2*var(--u)) calc(4*var(--u)) color-mix(in srgb,var(--deep) 38%,transparent),inset 0 0 0 1.5px color-mix(in srgb,var(--line) 60%,transparent),0 1px 0 #ffffff66;overflow:hidden}
.dw-tube>i{position:absolute;inset:0;border-radius:99px;transform-origin:0 50%;background:linear-gradient(#fff9 0 22%,transparent 46%),linear-gradient(90deg,var(--fill-a,#8fefff),var(--fill,var(--focus)));transform:translateX(calc((var(--p,0) - 1)*100%));will-change:transform}
.dw-tube>i:after{content:"";position:absolute;right:0;top:0;bottom:0;width:calc(10*var(--u));border-radius:0 99px 99px 0;background:#ffffffb0;filter:blur(1px)}
.dw-slider .bead{position:absolute;top:0;width:var(--bead);height:var(--bead);margin-left:calc(var(--bead)/-2);left:calc(var(--bead)/2 + (100% - var(--bead))*var(--p,0));--a:#fff;--b:#e6f7fc;--c:#a8e0ee;--rim-b:var(--line);--gleam:.9}
.dw-meter{position:relative;height:calc(18*var(--u))}.dw-meter .dw-tube{inset:calc(2*var(--u)) 0}
.dw-meter.good{--fill:var(--good);--fill-a:#b8ffd9}.dw-meter.sap{--fill:var(--sap);--fill-a:#fff0b0}.dw-meter.alarm{--fill:var(--alarm);--fill-a:#ffc4b0}.dw-meter.frost{--fill:var(--frost);--fill-a:#e2f5ff}
.dw-meter .dw-tube>i{transition:transform var(--settle)}
.dw-dial{position:relative;display:inline-grid;place-items:center;width:calc(var(--d,96)*var(--u));height:calc(var(--d,96)*var(--u))}
.dw-dial svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.dw-dial .groove{fill:none;stroke:color-mix(in srgb,var(--deep) 26%,var(--well));stroke-width:9;stroke-linecap:round}
.dw-dial .level{fill:none;stroke:var(--fill,var(--focus));stroke-width:9;stroke-linecap:round;transition:stroke-dashoffset var(--settle)}
.dw-dial .shine{fill:none;stroke:#fff;stroke-opacity:.65;stroke-width:2.2;stroke-linecap:round;transition:stroke-dashoffset var(--settle)}
.dw-dial .in{position:relative;text-align:center;line-height:1}.dw-dial .in b{display:block;font-size:calc(var(--d,96)*.3*var(--u))}
.dw-num{display:inline-flex;font-variant-numeric:tabular-nums;line-height:1.1;overflow:hidden;vertical-align:-.22em}
.dw-num>span{display:inline-block;width:.57em;height:1.1em;overflow:hidden;text-align:center}.dw-num>span.sep{width:.3em}
/* A 1 is narrow. Where numbers change slowly it takes only its own room; a countdown keeps even cells, or it would wobble. */
:is(.time,.fact,.score,.count,.cl-count) .dw-num>span.one{width:.43em}:is(.time,.fact,.score,.count,.cl-count) .dw-num>span.one em{margin-inline:-.1em}
.dw-num>span>i{display:block;font-style:normal;transition:transform var(--settle);will-change:transform}.dw-num>span>i>em{display:block;height:1.1em;font-style:normal}
.dw-badge{display:inline-flex;align-items:center;gap:var(--s-4);padding:var(--s-4) var(--s-12);font:var(--f-key);white-space:nowrap}
.dw-land{width:2.1em;height:2.1em;flex:none;border-radius:50%;display:inline-block;position:relative;background:radial-gradient(circle at 50% 108%,var(--glow),transparent 58%),linear-gradient(var(--w2),var(--w1));box-shadow:inset 0 0 0 1.5px #ffffff8c,0 0 0 1.5px var(--w1),0 2px 4px #0004}
.dw-land img{position:absolute;inset:14%;width:72%;height:72%}
.dw-land:after{content:"";position:absolute;left:16%;right:16%;top:6%;height:36%;border-radius:50%;background:linear-gradient(#ffffffb8,#fff0)}
.dw-toy{position:relative;display:inline-grid;place-items:center;flex:none;width:calc(58*var(--u));height:calc(58*var(--u))}.dw-toy img{width:92%;height:92%;object-fit:contain;filter:drop-shadow(0 calc(3*var(--u)) calc(2*var(--u)) #0b244055)}

.dw-bubble{max-width:calc(440*var(--u));padding:var(--s-12) var(--s-20);transform-origin:0 0}
.dw-bubble b{display:block;font:var(--f-small);color:var(--dim)}
.dw-bubble p{font:var(--f-body)}
.dw-replies{display:flex;flex-wrap:wrap;gap:var(--between);margin-top:var(--s-12)}

.dw-tabs{display:flex;position:relative;gap:max(4px,var(--s-8));align-items:flex-end}
.dw-tabs>svg.vine{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:-1}
.dw-tabs .vine .line{fill:none;stroke:var(--rim-b);stroke-width:calc(5*var(--u));stroke-linecap:round;stroke-opacity:.75}.dw-tabs .vine .shine{fill:none;stroke:#fff;stroke-width:calc(1.4*var(--u));stroke-opacity:.8;stroke-linecap:round}
.dw-tabs .vine .bulb{fill:var(--b);stroke:var(--rim-b);stroke-width:1.4}
.dw-tab{display:flex;align-items:center;gap:var(--s-8);padding:var(--s-8) var(--s-16) calc(var(--s-8) + var(--sink));min-height:calc(max(40px,42*var(--u)));font:var(--f-small);line-height:1;white-space:nowrap;transition:transform var(--pop)}
.dew .dw-tab{color:var(--dim)}.dew .dw-tab[aria-selected=true]{color:var(--ink)}
.dw-tab .dw-skin{opacity:.84;transition:opacity var(--fade)}.dw-tab[aria-selected=true]{transform:translateY(calc(-4*var(--u))) scale(1.06)}.dw-tab[aria-selected=true] .dw-skin{opacity:1}
.dw-tab[aria-selected=true] .dw-icon .b{fill-opacity:.85}
.dw-tab .count{min-width:1.6em;padding:.22em .4em .26em;border-radius:1em;background:${TONE.frost.bold.b};color:${TONE.frost.bold.ink};box-shadow:0 0 0 1.5px ${TONE.frost.bold.rimB};font:var(--f-key);text-align:center}
.dw-tab .count:empty{display:none}
.dw-tabs .turn{align-self:center;display:none}.dw-by-pad .dw-tabs .turn{display:block}
.dw-who{flex:none;width:calc(46*var(--u));height:calc(46*var(--u));border-radius:55% 45% 52% 48%/58% 52% 48% 42%;overflow:hidden;display:grid;place-items:center;font:700 calc(22*var(--u)) Elfy Name,system-ui;color:#1c1430;background:linear-gradient(#ffffffd0,#fff0 46%),#ffd069;box-shadow:inset 0 0 0 2px #ffffffb8,0 0 0 1px var(--rim-b)}.dw-who img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block}

.dw-grid{display:grid;grid-template-columns:repeat(var(--cols,4),1fr);gap:var(--s-20)}
.dw-tile{display:block;aspect-ratio:var(--ratio,1.28);transition:transform var(--pop)}
.dw-tile .art{position:absolute;inset:0;overflow:hidden;clip-path:var(--clip)}.dw-tile .art>*{position:absolute;inset:0;width:100%;height:100%}
.dw-tile .glassover{position:absolute;inset:0;pointer-events:none}
.dw-tile .under{position:absolute;left:0;right:0;bottom:8%;text-align:center;font:var(--f-label)}
.dw-tile[data-lit]{transform:scale(1.045)}
.dw-tile .mark{position:absolute;right:-3%;top:-5%}

.dw-modal{position:fixed;inset:0;display:grid;place-items:center;z-index:var(--l-modal);pointer-events:auto;padding:16px;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--deep) 40%,transparent),color-mix(in srgb,var(--deep) 70%,transparent))}
.dw-modal>.dw-pane{display:flex;flex-direction:column;width:min(max(440px,calc(620*var(--u))),100%);max-height:calc(100dvh - 32px);overflow:visible}
.dw-modal h2+*{margin-top:var(--s-8)}.dw-modal .dw-toggle{margin-top:var(--s-12)}
.dw-modal .dw-middle{min-height:0;margin-inline:calc(-1*var(--s-8));padding-inline:var(--s-8)}
.dw-actions{display:flex;flex-wrap:wrap;gap:var(--s-16);margin-top:var(--s-24);flex:none}
.dw-screen{position:fixed;inset:0;z-index:var(--l-screen);pointer-events:auto;overflow:auto}
/* The edge behind which there is more fades, so nobody misses it. */
.dw-scroll{overflow:auto;scrollbar-width:thin;scrollbar-color:var(--rim-b) transparent;overscroll-behavior:contain;padding:var(--s-6);mask-image:linear-gradient(transparent,#000 var(--above,0px),#000 calc(100% - var(--below,0px)),transparent)}
/* A place with nothing in it: who says so, what is the case, and what to do about it. */
.dw-nothing{display:grid;justify-items:center;align-content:center;gap:var(--s-8);text-align:center;padding:var(--s-24);min-height:min(100%,calc(240*var(--u)))}
.dw-nothing .art{width:calc(112*var(--u));margin-bottom:var(--s-8)}.dw-nothing .art>*{width:100%;height:auto}
.dw-nothing h3{font:var(--f-title)}.dw-nothing p{max-width:34em;color:var(--dim)}.dw-nothing .dw-button{margin-top:var(--s-12)}

.dw-ring{position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:var(--l-ring);overflow:visible;transition:opacity var(--fade)}
.dw-ring .halo{fill:none;stroke:var(--focus);stroke-opacity:.34;stroke-width:calc(10*var(--u));stroke-linejoin:round}
.dw-ring .line{fill:none;stroke:${ACCENT.focus[2]};stroke-width:max(5px,calc(6.4*var(--u)));stroke-linejoin:round}
.dw-ring .edge{fill:none;stroke:var(--focus);stroke-width:max(2.8px,calc(4*var(--u)));stroke-linejoin:round}.dw-ring .core{fill:none;stroke:#fff;stroke-width:calc(1.4*var(--u));stroke-linejoin:round}
.dw-ring .run{fill:none;stroke:#fff;stroke-width:calc(4.4*var(--u));stroke-linecap:round;stroke-dasharray:5 95;stroke-dashoffset:-104}
.dw-ring .drip{fill:var(--focus);fill-opacity:.5}
@keyframes dwin{0%{opacity:0;transform:translateY(calc(12*var(--u))) scale(.92)}30%{opacity:1}100%{opacity:1;transform:none}}
.dw-arrive>*{animation:dwin var(--pop) both;animation-delay:calc(min(var(--i,0),8)*35ms)}
@keyframes dwshake{0%,100%{transform:none}25%{transform:translateX(-5px)}60%{transform:translateX(4px)}}
.dw-no{animation:dwshake .26s}
.dw-face{overflow:visible}
${still('.dew.dw-still')}
@media(prefers-reduced-motion:reduce){${still('.dew')}}
`
