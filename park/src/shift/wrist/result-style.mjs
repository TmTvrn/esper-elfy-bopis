// The look of the day's end: what is written lies in a folder, which is paper and keeps its ink at every hour; the speech plate and the buttons are glass.
export const resultCss = `
.dw-result{--paper:#f8d998;--edge:var(--s-32);display:grid;grid-template:minmax(0,1fr) auto/minmax(0,1fr) min(calc(608*var(--u)),54vw);gap:var(--s-16) var(--s-24);padding:var(--s-16) var(--s-32) var(--s-24);align-items:end;background:#33205c} /* own: a folder and the wall behind it */
.dw-result .office{position:fixed;inset:0;width:100%;height:100%}
.dw-result.out .office{filter:brightness(.6) saturate(.8)}
.dw-result.dw-strong .office{opacity:.55}
.dw-result>:not(.office,.tide,.dw-ring){position:relative}

/* what the creature says */
.dw-result .plate{grid-area:1/1/3/2;justify-self:start;max-width:100%;padding:var(--s-16) var(--s-40) calc(var(--s-16) + var(--sink));margin-bottom:var(--s-16);--a:#2f6bbd;--b:#29449c;--c:#24317e;--rim-a:#d6fbff;--rim-b:#37d3f6;--deep:#0b1440;--ink:#fff;--body:.86;--wall:1;--gleam:.32;color:#fff;animation:dwin var(--open) .2s both} /* own: dark water, for white words at every hour */
.dw-result .plate h1{font:var(--f-head);text-wrap:balance;text-shadow:0 1px 3px #0b1440} /* own: as above */
.plate>.dw-skin{filter:drop-shadow(0 0 calc(7*var(--u)) #35cdf59a) drop-shadow(0 calc(6*var(--u)) calc(7*var(--u)) #12082ea0)} /* own: its light on the desk */
.dw-result .plate>.dw-skin .rim{stroke:#8ff2ff;stroke-width:calc(2.2*var(--u))}.dw-result .plate>.dw-skin .depth{stroke:#24b4ea;stroke-width:calc(17*var(--u));stroke-opacity:.8}.dw-result .plate>.dw-skin .wall{stroke:#7fe6ff;stroke-width:calc(3.4*var(--u));stroke-opacity:.9}.dw-result .plate>.dw-skin .caustic{display:none} /* own: as above */
.dw-result .plate:before,.dw-result .plate:after{content:"";position:absolute;border-radius:50%;background:radial-gradient(closest-side,#fff,#fff0)}
.dw-result .plate:before{left:calc(17*var(--u));top:calc(11*var(--u));width:calc(16*var(--u));height:calc(7*var(--u));rotate:-34deg}.dw-result .plate:after{right:calc(15*var(--u));bottom:calc(12*var(--u));width:calc(10*var(--u));height:calc(6*var(--u));rotate:-34deg}
.dw-result.out .plate{--a:#a8305a;--b:#7a1c3c;--c:#5e1432;--rim-b:#ff7a6a;--deep:#2a0618}.dw-result.out .plate>.dw-skin :is(.rim,.wall){stroke:#ffb4a4}.dw-result.out .plate>.dw-skin .depth{stroke:#ff5a50} /* own: the last word */

/* the folder: a back, two sheets, a tab, and the front with the day on it */
.dw-result .folder{grid-area:1/2;align-self:end;min-height:0;max-height:100%;display:flex;flex-direction:column;position:relative;animation:dwin var(--open) both;
--ink:#2c1240;--dim:#573d63;--rim-a:#fff3cc;--rim-b:#a8743a;--well:#dcb068;--deep:#5b3412;--line:#5b2f56;--a:#fff3cf;--b:#fbe2a6;--c:#f3ca7e;--body:1;--gleam:.6;--wall:.8;color:var(--ink)} /* own: a buff folder and one ink */
.dw-result .tab{align-self:flex-start;position:relative;z-index:1;display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-4) var(--s-12);margin-left:var(--s-12);padding:var(--s-12) var(--s-24) var(--s-6) var(--s-24);min-height:calc(46*var(--u));max-width:74%;isolation:isolate}
.dw-result .tab h2{font:var(--f-head);color:var(--ink)}
.dw-result .tab:before{content:"";position:absolute;z-index:-1;inset:0 calc(-14*var(--u)) calc(-10*var(--u)) 30%;border-radius:calc(14*var(--u)) calc(16*var(--u)) 0 0;transform:skewX(26deg);transform-origin:100% 100%;background:linear-gradient(#ffe9b4,#f6d28a);box-shadow:inset calc(-2*var(--u)) calc(2*var(--u)) 0 #fff4cf} /* own: the buff of the folder */
.dw-result .tab:after{content:"";position:absolute;z-index:-1;inset:0 40% calc(-10*var(--u)) 0;border-radius:calc(15*var(--u)) 0 0 0;background:linear-gradient(#ffe9b4,#f6d28a);box-shadow:inset calc(2*var(--u)) calc(2*var(--u)) 0 #fff4cf} /* own: the same buff */
.dw-result .sheets{position:absolute;inset:0;pointer-events:none}
.dw-result .sheets i{position:absolute;right:var(--at);top:var(--up);width:52%;height:calc(70*var(--u));border-radius:calc(4*var(--u)) calc(6*var(--u)) 0 0;background:linear-gradient(#fffaf6,#e6dcea);box-shadow:0 0 0 1px #b8a6c6,0 calc(-2*var(--u)) calc(8*var(--u)) #1b0c3a50} /* own: paper */
.dw-result .sheets b{position:absolute;left:calc(-6*var(--u));top:calc(14*var(--u));width:12%;bottom:calc(8*var(--u));border-radius:calc(14*var(--u)) 0 0 calc(12*var(--u));background:linear-gradient(#e9b964,#c98f3c);box-shadow:inset calc(1.5*var(--u)) calc(1.5*var(--u)) 0 #ffe2a0} /* own: its back */
.dw-result .front{position:relative;min-height:0;display:flex;flex-direction:column;border-radius:calc(12*var(--u)) calc(16*var(--u)) calc(15*var(--u)) calc(13*var(--u));padding:var(--s-16) 0 var(--s-16);
background:linear-gradient(to top right,#c98d3a00 49%,#fff2c6b0 49.6% 50.4%,#c98d3a00 51%) 100% 100%/calc(34*var(--u)) calc(34*var(--u)) no-repeat,linear-gradient(to top left,#c98d3a00 49%,#fff2c6b0 49.6% 50.4%,#c98d3a00 51%) 0 100%/calc(30*var(--u)) calc(38*var(--u)) no-repeat,var(--fibers),radial-gradient(90% 70% at 42% 22%,#ffeab8,#fff0),linear-gradient(170deg,#fadb9a,#f5cf86 62%,#eec070); /* own: fibers and folded corners */
box-shadow:inset 0 0 0 calc(1.2*var(--u)) #fff0c0,inset 0 calc(3*var(--u)) calc(2*var(--u)) #fff6d8d0,inset 0 calc(-4*var(--u)) calc(5*var(--u)) #b9762a90,inset 0 0 calc(20*var(--u)) #d99a4860,0 calc(1.5*var(--u)) 0 #a8672a,0 calc(4*var(--u)) calc(4*var(--u)) #1b0c3a70,calc(5*var(--u)) calc(16*var(--u)) calc(26*var(--u)) #160a33a0} /* own: as above */
.dw-result .clip{position:absolute;z-index:2;right:calc(58*var(--u));top:calc(16*var(--u));width:calc(34*var(--u));height:calc(72*var(--u));rotate:4deg;overflow:visible}
.dw-result .front>.dw-scroll{padding:0 var(--edge);display:grid;grid-auto-rows:max-content;gap:var(--s-16);align-content:start}
.dw-result .front>.dw-scroll>*{min-width:0}

.dw-result .top{display:flex;align-items:center;gap:var(--s-20);padding:0 0 var(--s-12);border-bottom:calc(4*var(--u)) solid var(--ink);border-radius:0 0 2px 2px}
.dw-result .count{font:600 calc(118*var(--t))/.84 Elfy Name,system-ui,sans-serif;font-weight:900;letter-spacing:-.02em} /* own: the one great number of the day */
.dw-result .count .dw-num{line-height:1;vertical-align:top}
.dw-result .how{flex:1;min-width:0;display:grid;gap:var(--s-4)}
.dw-result .what{font:var(--f-title)}
.dw-result .gauge{position:relative}
.dw-result .gauge .dw-meter{height:calc(20*var(--u))}
.dw-result .gauge .dw-tube{box-shadow:inset 0 calc(2.5*var(--u)) calc(4*var(--u)) #6b3f1280,inset 0 0 0 calc(1.5*var(--u)) #6b3a4ea0,0 calc(1.5*var(--u)) 0 #fff4d0} /* own: a tube let into the paper */
.dw-result .gauge .ends{position:relative;height:1.35em;font:var(--f-key);color:var(--dim)}
.dw-result .gauge .ends i{position:absolute;left:calc(var(--at)*1%);translate:-50%;font-style:normal;padding-top:var(--s-2)}
.dw-result .gauge .ends i:before{content:"";position:absolute;left:50%;bottom:100%;width:2px;height:calc(20*var(--u));translate:-50%;background:var(--ink)}
.dw-result .rule{font:var(--f-note);color:var(--dim)}.dw-result .rule span{display:inline-block;margin-right:.3em}
.dw-result .stamp{flex:none;width:calc(112*var(--u));height:calc(108*var(--u));rotate:-9deg;color:#b8412f;opacity:.62;mix-blend-mode:multiply;margin-top:var(--s-16);animation:rstamp var(--jelly) 1.5s both} /* own: red ink, and it falls when the number stands */
@keyframes rstamp{from{scale:2.2;opacity:0}}
.dw-result .slip{display:flex;align-items:center;gap:var(--s-12);padding:var(--s-8) var(--s-20) calc(var(--s-8) + var(--sink))}
.dw-result .slip>div{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 var(--s-12)}.dw-result .slip p{font:var(--f-body)}
.dw-result .facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,calc(116*var(--t))),1fr));gap:var(--s-12) 0;overflow:clip}
.dw-result .fact{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center;gap:var(--s-2);padding:0 var(--s-6);margin-left:-1.5px;border-left:1.5px solid color-mix(in srgb,var(--dim) 45%,transparent)} /* own: the line of one column lies on the last */
.dw-result .fact span{font:var(--f-small);font-family:Elfy Text,system-ui,sans-serif;line-height:1.12;text-wrap:balance;margin-block:auto}.dw-result .fact b{font:var(--f-title);line-height:1.05}
.dw-result .moments,.dw-result .gifts{display:grid;gap:var(--s-6)}
.dw-result .moments{padding-top:var(--s-12);border-top:1.5px solid color-mix(in srgb,var(--dim) 45%,transparent)}
.dw-result .moment,.dw-result .gifts>div{display:flex;align-items:baseline;gap:var(--s-12);font:var(--f-body);line-height:1.25}
.dw-result .moment time{flex:none;width:2.7em;text-align:right;font:var(--f-label);font-variant-numeric:tabular-nums}
.dw-result .gifts{grid-template-columns:repeat(auto-fit,minmax(min(100%,calc(220*var(--t))),1fr))}
.dw-result .gifts>div{align-items:center;gap:var(--s-8)}.dw-result .gifts b{font:var(--f-label)}
.dw-result .dw-icon{width:calc(22*var(--t));height:calc(22*var(--t))}

/* the way on: amber water in the ring's light */
.dw-result .dw-actions{grid-area:2/2;margin:0;gap:var(--s-12) var(--s-20)}
.dw-result .dw-actions .dw-button{min-height:calc(max(48px,62*var(--u)))}
.dw-result .dw-actions .action{flex:1 0 auto;font:var(--f-head);padding-inline:var(--s-24)}
.dw-result .dw-actions:has(:nth-child(3)){gap:var(--s-12)}.dw-result .dw-actions:has(:nth-child(3)) .action{font:var(--f-title)}.dw-result .dw-actions:has(:nth-child(3)) .dw-button:not(.action){flex:1 0 auto;font:var(--f-small);padding-inline:var(--s-16)}
.dw-result .action{--ink:#33123a} /* own: the ink of the folder */
.dw-result .action>.dw-skin{--a:#ffe486;--b:#ffc02e;--c:#ff9d12;filter:drop-shadow(0 0 calc(7*var(--u)) #ffb52e90) drop-shadow(0 calc(5*var(--u)) calc(6*var(--u)) #160a3390)}
.dw-result .action>.dw-skin .rim{stroke:#a85a08}.dw-result .action>.dw-skin .wall{stroke:#fff3b8;stroke-width:calc(4.5*var(--u))}.dw-result .action>.dw-skin .depth{stroke:#f08a08;stroke-width:calc(18*var(--u));stroke-opacity:.5}.dw-result .action>.dw-skin .gf{stop-color:#fff0a0;stop-opacity:.85}.dw-result .action>.dw-skin .caustic{display:none} /* own: as above */
.dw-result .action:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:99px;background:radial-gradient(closest-side,#fff,#fff8 60%,#fff0) calc(20*var(--u)) calc(11*var(--u))/calc(26*var(--u)) calc(13*var(--u)) no-repeat,radial-gradient(circle closest-side,#fff0 62%,#fffb 78%,#fff0) calc(100% - 22*var(--u)) calc(100% - 13*var(--u))/calc(12*var(--u)) calc(12*var(--u)) no-repeat,radial-gradient(circle closest-side,#fff0 60%,#fffb 78%,#fff0) calc(100% - 38*var(--u)) calc(12*var(--u))/calc(8*var(--u)) calc(8*var(--u)) no-repeat}
.dw-result .in{animation:dwin var(--pop) both;animation-delay:calc(var(--when)*1s)} /* own: --when is counted in the code */
.dw-result .all .in,.dw-result .all .stamp{animation-delay:0s;animation-duration:.01s} /* own: at once */
.dw-result .tide{position:absolute;inset:0;overflow:hidden;pointer-events:none}.dw-result .tide i{position:absolute;bottom:calc(-60*var(--u));width:calc(var(--s)*var(--u));height:calc(var(--s)*var(--u));border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff 0 9%,#fff0 16%),radial-gradient(circle,#fff0 58%,#ffffff9c 70%,#ffffff30);animation:rise var(--d) linear var(--w) both}
@keyframes rise{to{transform:translateY(-115vh) translateX(30px)}}
.dw-result.dw-strong .folder{--dim:var(--ink)}.dw-result.dw-strong .front{background:#ffe9b8}.dw-result.dw-strong .stamp{display:none} /* own: plain buff */
@media(max-height:520px){
.dw-result{grid-template-columns:minmax(0,1fr) min(60vw,calc(420px + 90px*var(--size)));padding:var(--s-12) max(var(--s-16),env(safe-area-inset-right)) var(--s-12) max(var(--s-16),env(safe-area-inset-left));gap:var(--s-12) var(--s-16)}
.dw-result .plate{padding:var(--s-12) var(--s-24);margin-bottom:var(--s-4)}.dw-result .plate h1{font:var(--f-label)}
.dw-result .tab{min-height:0;padding-block:var(--s-8) var(--s-2)}.dw-result .tab h2{font:var(--f-title)}
.dw-result .count{font-size:calc(66px*var(--size))}.dw-result .stamp{width:64px;height:62px;margin-top:0}.dw-result .clip{right:var(--s-24);top:var(--s-4);width:22px;height:46px} /* own: the great number on a phone */
.dw-result .front{padding-block:20px var(--s-12)}.dw-result .front>.dw-scroll{gap:var(--s-12);padding-inline:var(--s-24)}.dw-result .what{font:var(--f-label)} /* own: the tab hangs over it */
.dw-result .dw-actions .action{font:var(--f-label)}.dw-result .dw-actions .dw-button{min-height:44px}.dw-result .dw-button:not(.action) .dw-icon{display:none}}
@media(max-width:700px){.dw-result{grid-template:auto minmax(0,1fr) auto/minmax(0,1fr);padding:var(--s-16)}.dw-result .plate{grid-area:1/1;margin:0}.dw-result .folder{grid-area:2/1}.dw-result .dw-actions{grid-area:3/1;flex-wrap:wrap}}`
