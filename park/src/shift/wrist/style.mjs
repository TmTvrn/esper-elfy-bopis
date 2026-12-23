// The look of the kit. One size, --u, is a pixel at 1280 x 720 and grows with the window; words never go below --t.
import {ACCENT} from './tokens.mjs'
import {springCss} from './motion.mjs'

const spring = k => {
  const {ease, seconds} = springCss(k)
  return `--${k}:${seconds}s ${ease};`
}
export const kitCss = () => `
.dew{--u:max(.62px,min(calc(100vw/1280),calc(100vh/720)));--t:calc(max(1px,var(--u))*var(--size,1));
--sap-a:${ACCENT.sap[0]};--sap:${ACCENT.sap[1]};--focus-a:${ACCENT.focus[0]};--focus:${ACCENT.focus[1]};--good:${ACCENT.good[1]};--alarm:${ACCENT.alarm[1]};--frost:${ACCENT.frost[1]};--body:.93;
${['open', 'close', 'pop', 'press', 'settle'].map(spring).join('')}
color:var(--ink);font:500 calc(15*var(--t))/1.35 system-ui,sans-serif;-webkit-user-select:none;user-select:none;text-align:left;-webkit-tap-highlight-color:transparent}
.dew.dw-strong{--body:1}
.dew *{box-sizing:border-box}.dew [hidden]{display:none!important}
.dew h1,.dew h2,.dew h3,.dew p,.dew ul,.dew ol{margin:0;padding:0;list-style:none}
.dew h1,.dew h2,.dew h3,.dew b,.dew strong,.dw-num,.dw-title{font-family:Fredoka,system-ui,sans-serif;font-weight:600;letter-spacing:.002em}
.dew h1{font-size:calc(38*var(--t));line-height:1.08}.dew h2{font-size:calc(25*var(--t));line-height:1.14}.dew h3{font-size:calc(18*var(--t));line-height:1.2}
.dew small,.dw-dim{color:var(--dim);font-size:calc(13.5*var(--t))}
.dw-dressed{position:relative;isolation:isolate}
.dew button.dw-dressed{isolation:isolate}
.dw-skin{position:absolute;inset:0;width:100%;height:100%;z-index:-1;overflow:visible;pointer-events:none;filter:drop-shadow(0 calc(3*var(--u)) calc(5*var(--u)) color-mix(in srgb,var(--deep) 34%,transparent))}
.dw-skin.flat{filter:none}
.dw-skin .body{fill-opacity:var(--body);transition:fill-opacity .2s}
.dw-skin .ga{stop-color:var(--a)}.dw-skin .gb{stop-color:var(--b)}.dw-skin .gc{stop-color:color-mix(in srgb,var(--b) 45%,var(--c))}
.dw-skin .gf{stop-color:var(--c);stop-opacity:.95}.dw-skin .gf0{stop-color:var(--c);stop-opacity:0}
.dw-skin .ra{stop-color:var(--rim-a)}.dw-skin .rm{stop-color:var(--rim-b);stop-opacity:.55}.dw-skin .rb{stop-color:var(--rim-b)}
.dw-skin .ha{stop-color:#fff;stop-opacity:var(--gleam,.92)}.dw-skin .hb{stop-color:#fff;stop-opacity:0}
.dw-skin .rim{fill:none;stroke-width:1.7}.dw-skin .depth{fill:none;stroke:var(--rim-b);stroke-width:9;stroke-opacity:.17}
.dw-skin .gleam{transform:translate(var(--lx,0px),var(--ly,0px))}
.dw-skin .caustic{fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-opacity:.5}
.dw-night .dw-skin .caustic{stroke:var(--rim-b);stroke-opacity:.6}.dw-night{--gleam:.34}
.dw-skin.flat .rim{stroke-width:1.2;stroke-opacity:.8}

.dw-icon{width:1.5em;height:1.5em;flex:none;overflow:visible;vertical-align:-.36em}
.dw-icon .b{fill:currentColor;fill-opacity:.42}.dw-icon .l{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.dw-icon circle{fill:var(--spark,var(--sap));stroke:currentColor;stroke-width:.9}
.dw-tote{width:2em;height:2em;flex:none;overflow:visible}.dw-tote text{font:700 10px Fredoka,system-ui;text-anchor:middle;fill:#1c1430}

.dew :where(button){all:unset;box-sizing:border-box;cursor:pointer;touch-action:manipulation;position:relative;color:var(--ink);min-height:0;background:none;border:0}
.dew button:hover,.dew button[aria-selected=true]{background:none}.dew button:focus-visible{outline:none}
.dew button[disabled]{cursor:default;opacity:.5}
.dew .dw-button,.dew .dw-tab{color:var(--ink)}
:where(.dew .dw-dressed){color:var(--ink)}
.dew.dw-plainfocus :focus-visible{outline:3px solid var(--focus);outline-offset:3px;border-radius:14px}
.dw-button{display:inline-flex;align-items:center;justify-content:center;gap:calc(9*var(--u));padding:calc(10*var(--u)) calc(20*var(--u)) calc(11*var(--u));min-height:calc(max(40px,44*var(--u)));font:600 calc(16.5*var(--t))/1.1 Fredoka,system-ui,sans-serif;transition:transform var(--press);isolation:isolate}
.dw-button:active,.dw-squeeze{transform:scale(.965,.93)}
.dew .dw-button.action{--a:#fff3c9;--b:#ffcf5c;--c:#ff9d2a;--rim-a:#fff;--rim-b:#e57d0c;--deep:#6b3500;--body:1;--gleam:.95;--spark:#fff;color:#3d1e00}
.dew .dw-button.danger{--a:#ffe3da;--b:#ff9c8b;--c:#ff5c4e;--rim-a:#fff;--rim-b:#c22f22;--deep:#5e0f0a;--body:1;--gleam:.9;color:#430905}
.dw-button.quiet .dw-skin{opacity:.55}
.dw-button.big{font-size:calc(21*var(--t));padding:calc(14*var(--u)) calc(30*var(--u)) calc(15*var(--u))}
.dw-key{font:600 calc(13*var(--t))/1 Fredoka,system-ui,sans-serif;min-width:1.75em;padding:.3em .45em .34em;text-align:center;border-radius:.62em .5em .66em .48em;color:var(--ink);background:color-mix(in srgb,var(--well) 78%,transparent);box-shadow:inset 0 -1.5px 0 color-mix(in srgb,var(--deep) 30%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--rim-b) 60%,transparent)}
.action .dw-key{background:#fff3cfb0;color:#3d1e00;box-shadow:inset 0 -1.5px 0 #a8560055,inset 0 0 0 1px #d98a1d}

.dw-pane{padding:calc(16*var(--u) + 9*var(--t)) calc(20*var(--u) + 11*var(--t)) calc(17*var(--u) + 9*var(--t))}
.dw-pod{padding:calc(9*var(--u)) calc(16*var(--u))}
.dw-list{display:grid;gap:calc(8*var(--u))}
.dw-row{display:flex;align-items:center;gap:calc(12*var(--u));padding:calc(5*var(--u) + 5*var(--t)) calc(9*var(--u) + 9*var(--t));min-height:calc(50*var(--u));width:100%;font:inherit}
.dw-row>.grow{flex:1;min-width:0}.dw-row.quiet .dw-skin .body{fill-opacity:.42}
.dw-row .end{text-align:right;font:600 calc(16*var(--t)) Fredoka,system-ui}

.dw-toggle{display:flex;align-items:center;gap:calc(16*var(--u));width:100%;padding:calc(5*var(--u) + 6*var(--t)) calc(12*var(--u) + 10*var(--t));min-height:calc(max(44px,50*var(--u)))}
.dw-toggle .grow,.dw-slider .grow{flex:1;min-width:0}
.dw-toggle .pool{width:calc(58*var(--u));height:calc(30*var(--u));flex:none}
.dw-toggle .pool path{transition:fill .25s}
.dw-slider{display:grid;grid-template-columns:1fr auto;gap:calc(2*var(--u)) calc(14*var(--u));padding:calc(8*var(--u)) calc(14*var(--u)) calc(10*var(--u));width:100%;cursor:pointer;touch-action:none}
.dw-slider .value{font:600 calc(16*var(--t)) Fredoka,system-ui;text-align:right}
.dw-slider .track{grid-column:1/3;height:calc(30*var(--u));position:relative}
.dw-tube{position:absolute;inset:calc(9*var(--u)) 0;border-radius:99px;background:var(--well);box-shadow:inset 0 calc(2*var(--u)) calc(4*var(--u)) color-mix(in srgb,var(--deep) 38%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--rim-b) 65%,transparent),0 1px 0 #ffffff66;overflow:hidden}
.dw-tube>i{position:absolute;inset:0;border-radius:99px;transform-origin:0 50%;background:linear-gradient(#fff9 0 22%,transparent 46%),linear-gradient(90deg,var(--fill-a,#8fefff),var(--fill,var(--focus)));transform:translateX(calc((var(--p,0) - 1)*100%));will-change:transform}
.dw-tube>i:after{content:"";position:absolute;right:0;top:0;bottom:0;width:calc(10*var(--u));border-radius:0 99px 99px 0;background:#ffffffb0;filter:blur(1px)}
.dw-slider .bead{position:absolute;top:0;width:calc(30*var(--u));height:calc(30*var(--u));margin-left:calc(-15*var(--u));left:calc(15*var(--u) + (100% - 30*var(--u))*var(--p,0));}
.dw-meter{position:relative;height:calc(18*var(--u))}.dw-meter .dw-tube{inset:calc(2*var(--u)) 0}
.dw-meter.good{--fill:var(--good);--fill-a:#b8ffd9}.dw-meter.sap{--fill:var(--sap);--fill-a:#fff0b0}.dw-meter.alarm{--fill:var(--alarm);--fill-a:#ffc4b0}.dw-meter.frost{--fill:var(--frost);--fill-a:#e2f5ff}
.dw-meter .dw-tube>i{transition:transform var(--settle)}
.dw-dial{position:relative;display:inline-grid;place-items:center;width:calc(var(--d,96)*var(--u));height:calc(var(--d,96)*var(--u))}
.dw-dial svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.dw-dial .groove{fill:none;stroke:color-mix(in srgb,var(--deep) 26%,var(--well));stroke-width:9;stroke-linecap:round}
.dw-dial .level{fill:none;stroke:var(--fill,var(--focus));stroke-width:9;stroke-linecap:round;transition:stroke-dashoffset var(--settle)}
.dw-dial .shine{fill:none;stroke:#fff;stroke-opacity:.65;stroke-width:2.2;stroke-linecap:round;transition:stroke-dashoffset var(--settle)}
.dw-dial .in{position:relative;text-align:center;line-height:1}.dw-dial .in b{display:block;font-size:calc(var(--d,96)*.3*var(--u))}
.dw-num{display:inline-flex;font-variant-numeric:tabular-nums;line-height:1.1;overflow:hidden;vertical-align:bottom}
.dw-num>span{display:inline-block;width:.61em;height:1.1em;overflow:hidden;text-align:center}.dw-num>span.sep{width:.3em}
.dw-num>span>i{display:block;font-style:normal;transition:transform var(--settle);will-change:transform}.dw-num>span>i>em{display:block;height:1.1em;font-style:normal}
.dw-badge{display:inline-flex;align-items:center;gap:.4em;padding:.24em .7em .28em;font:600 calc(13.5*var(--t))/1.15 Fredoka,system-ui,sans-serif;white-space:nowrap}
.dw-badge.sap{--a:#fff0bf;--b:#ffd069;--c:#ffb13a;--rim-b:#d17a10;color:#3d1e00}.dw-badge.alarm{--a:#ffd9cf;--b:#ffab9b;--c:#ff7a68;--rim-b:#c23a2b;color:#4a0b06}
.dw-badge.good{--a:#e4fff1;--b:#a4efcb;--c:#5bd9a4;--rim-b:#1c8f62;color:#00341f}.dw-badge.frost{--a:#fff;--b:#cbe8ff;--c:#8cccff;--rim-b:#3a86c8;color:#062f57}
.dw-land{width:2.1em;height:2.1em;flex:none;border-radius:50%;display:inline-block;position:relative;background:radial-gradient(circle at 50% 108%,var(--glow),transparent 58%),linear-gradient(var(--w2),var(--w1));box-shadow:inset 0 0 0 1.5px #ffffff8c,0 0 0 1.5px var(--w1),0 2px 4px #0004}
.dw-land img{position:absolute;inset:14%;width:72%;height:72%}
.dw-land:after{content:"";position:absolute;left:16%;right:16%;top:6%;height:36%;border-radius:50%;background:linear-gradient(#ffffffb8,#fff0)}
.dw-toy{position:relative;display:inline-grid;place-items:center;flex:none;width:calc(58*var(--u));height:calc(58*var(--u))}.dw-toy img{width:92%;height:92%;object-fit:contain;filter:drop-shadow(0 calc(3*var(--u)) calc(2*var(--u)) #0b244055)}

.dw-bubble{max-width:calc(440*var(--u));padding:calc(12*var(--u)) calc(20*var(--u)) calc(13*var(--u));transform-origin:0 0}
.dw-bubble b{display:block;font-size:calc(14*var(--t));color:var(--dim)}
.dw-bubble p{font-size:calc(16*var(--t))}
.dw-replies{display:flex;flex-wrap:wrap;gap:calc(8*var(--u));margin-top:calc(9*var(--u))}
.dw-replies .dw-button{font-size:calc(14.5*var(--t));padding:calc(7*var(--u)) calc(14*var(--u));min-height:calc(max(34px,36*var(--u)))}

.dw-tabs{display:flex;position:relative;gap:calc(6*var(--u));align-items:flex-end}
.dw-tabs>svg.vine{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:-1}
.dw-tabs .vine .line{fill:none;stroke:var(--rim-b);stroke-width:calc(5*var(--u));stroke-linecap:round;stroke-opacity:.75}.dw-tabs .vine .shine{fill:none;stroke:#fff;stroke-width:calc(1.4*var(--u));stroke-opacity:.8;stroke-linecap:round}
.dw-tabs .vine .bulb{fill:var(--b);stroke:var(--rim-b);stroke-width:1.4}
.dw-tab{display:flex;align-items:center;gap:.5em;padding:calc(8*var(--u)) calc(15*var(--u)) calc(9*var(--u));min-height:calc(max(40px,42*var(--u)));font:600 calc(15.5*var(--t))/1 Fredoka,system-ui;white-space:nowrap;transition:transform var(--pop)}
.dw-tab .dw-skin{opacity:.62;transition:opacity .15s}.dw-tab[aria-selected=true]{transform:translateY(calc(-4*var(--u))) scale(1.06)}.dw-tab[aria-selected=true] .dw-skin{opacity:1}
.dw-tab .count{min-width:1.5em;padding:.16em .4em;border-radius:1em;background:var(--alarm);color:#2d0503;font-size:.82em;text-align:center}
.dw-tab .count:empty{display:none}
.dw-who{flex:none;width:calc(46*var(--u));height:calc(46*var(--u));border-radius:55% 45% 52% 48%/58% 52% 48% 42%;overflow:hidden;display:grid;place-items:center;font:700 calc(22*var(--u)) Fredoka,system-ui;color:#1c1430;background:linear-gradient(#ffffffd0,#fff0 46%),#ffd069;box-shadow:inset 0 0 0 2px #ffffffb8,0 0 0 1px var(--rim-b)}.dw-who img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block}

.dw-grid{display:grid;grid-template-columns:repeat(var(--cols,4),1fr);gap:calc(20*var(--u))}
.dw-tile{display:block;aspect-ratio:var(--ratio,1.28);transition:transform var(--pop)}
.dw-tile .art{position:absolute;inset:0;overflow:hidden;clip-path:var(--clip)}.dw-tile .art>*{position:absolute;inset:0;width:100%;height:100%}
.dw-tile .glassover{position:absolute;inset:0;pointer-events:none}
.dw-tile .under{position:absolute;left:0;right:0;bottom:8%;text-align:center;font:600 calc(16*var(--t)) Fredoka,system-ui}
.dw-tile[data-lit]{transform:scale(1.045)}
.dw-tile .mark{position:absolute;right:-3%;top:-5%}

.dw-modal{position:fixed;inset:0;display:grid;place-items:center;z-index:60;pointer-events:auto;padding:16px;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--deep) 34%,transparent),color-mix(in srgb,var(--deep) 66%,transparent))}
.dw-modal>.dw-pane{width:min(calc(620*var(--u)),100%);max-height:calc(100dvh - 32px);overflow:visible}
.dw-modal h2+*{margin-top:calc(8*var(--u))}.dw-modal .dw-toggle{margin-top:calc(12*var(--u))}
.dw-actions{display:flex;flex-wrap:wrap;gap:calc(12*var(--u));margin-top:calc(20*var(--u))}
.dw-screen{position:fixed;inset:0;z-index:50;pointer-events:auto;overflow:auto}
.dw-scroll{overflow:auto;scrollbar-width:thin;scrollbar-color:var(--rim-b) transparent;overscroll-behavior:contain;padding:calc(6*var(--u))}

.dw-ring{position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:90;overflow:visible;transition:opacity .15s}
.dw-ring .halo{fill:none;stroke:var(--focus);stroke-opacity:.34;stroke-width:calc(10*var(--u));stroke-linejoin:round}
.dw-ring .edge{fill:none;stroke:var(--focus);stroke-width:calc(4*var(--u));stroke-linejoin:round}.dw-ring .core{fill:none;stroke:#fff;stroke-width:calc(1.6*var(--u));stroke-linejoin:round}
.dw-ring .run{fill:none;stroke:#fff;stroke-width:calc(4.4*var(--u));stroke-linecap:round;stroke-dasharray:5 95;animation:dwrun 3.6s linear infinite}
.dw-ring .drip{fill:var(--focus);fill-opacity:.5}
@keyframes dwrun{to{stroke-dashoffset:-100}}
@keyframes dwin{0%{opacity:0;transform:translateY(calc(16*var(--u))) scale(.86)}30%{opacity:1}100%{opacity:1;transform:none}}
.dw-arrive>*{animation:dwin var(--pop) both;animation-delay:calc(var(--i,0)*35ms)}
@keyframes dwshake{0%,100%{transform:none}25%{transform:translateX(-5px)}60%{transform:translateX(4px)}}
.dw-no{animation:dwshake .26s}
.dw-face{overflow:visible}
@media(prefers-reduced-motion:reduce){.dew *,.dew *:before,.dew *:after{animation:none!important;transition-duration:.01s!important}}
`
