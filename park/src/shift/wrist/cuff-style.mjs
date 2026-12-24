// The raised cuff: where wrist, stem and glass stand, and the pages on the glass.
// Three lines carry every page: the rail starts on the first (--one), the open page on the second, and all ends on the third (--end).
// The glass is drawn by cuff-body.mjs around .c-sheet and sways; nothing with words on it leaves these lines.
import {ordersCss} from './cuff-orders-style.mjs'
import {peopleCss} from './cuff-people-style.mjs'
import {mapCss} from './cuff-map-style.mjs'
export const cuffCss = `
.dw-cuff{position:fixed;inset:0;z-index:var(--l-cuff);overflow:hidden;background:linear-gradient(75deg,#04122c70,#04122c14 55%,#04122c00) /* own: the park behind gets darker toward the arm */;
--lit:#ffffffb8;--lit-2:#ffffff70;--hair:color-mix(in srgb,var(--dim) 46%,transparent);--slate:color-mix(in srgb,color-mix(in srgb,var(--ink) 66%,#4f9cc0) 88%,var(--b)) /* own: blue slate */;--glass-a:var(--a);--glass-b:var(--b);--glass-c:var(--c);--glass-deep:color-mix(in srgb,var(--b) 70%,var(--rim-b));
--one:calc(48*var(--u));--end:calc(56*var(--u));--rail:calc(136*var(--u) + 136*var(--t));--between:var(--s-24)}
.dw-cuff.dw-night{--lit:#ffffff30;--lit-2:#ffffff16;--slate:color-mix(in srgb,var(--ink) 78%,var(--b))}
.dw-cuff .c-open{position:absolute;inset:0;animation:cuffopen .52s cubic-bezier(.2,1.25,.38,1) both /* own: the glass bursts out of the dome */}
.dw-cuff.down .c-open{animation:cuffshut var(--close) both}.dw-cuff.down{background:none;transition:background var(--slow);pointer-events:none}
@keyframes cuffopen{0%{transform:scale(.06,.03) rotate(-14deg);opacity:0}18%{opacity:1}55%{transform:scale(.97,1.05) rotate(.6deg)}100%{transform:none;opacity:1}}
@keyframes cuffshut{0%{transform:none;opacity:1}70%{opacity:1}100%{transform:scale(.05,.03) rotate(-10deg);opacity:0}}
.dw-cuff .c-pour{pointer-events:none}
.c-skin{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}.c-skin canvas,.c-stream{position:absolute;display:block}.c-skin .inside,.c-skin .wash{position:absolute;inset:0}
.c-skin .sea{animation:cuffsea 16s linear infinite /* own: the pool drifts, slowly */}@keyframes cuffsea{to{transform:translateX(var(--wave))}}
.c-skin .spot{position:absolute;left:calc(-90*var(--u));top:calc(-90*var(--u));width:calc(180*var(--u));height:calc(180*var(--u));border-radius:50%;background:radial-gradient(#fffc,#9df6ff66 38%,#9df6ff00 70%);opacity:0;transition:transform .5s cubic-bezier(.2,.8,.3,1),opacity var(--slow) /* own: light runs along the edge */}
.dw-night .c-skin .spot{background:radial-gradient(#8fefffa0,#4fdcea50 38%,#4fdcea00 70%)}.dw-strong .c-skin :is(.spot,.air){display:none} /* own: the light in the edge */
.c-skin .air{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.c-skin .air circle{fill:#fff;fill-opacity:.35;stroke:#fff;stroke-width:1.4;opacity:0}.c-skin .air.up circle{animation:cuffair var(--d) ease-in var(--w)}@keyframes cuffair{0%{transform:none;opacity:0}15%{opacity:.9}80%{opacity:.7}100%{transform:translate(12px,var(--up));opacity:0}}
.dw-cuff .c-wrist{position:absolute;left:calc(-14.4*var(--u));bottom:calc(-14*var(--u));width:calc(276*var(--u));aspect-ratio:276/204;animation:cuffarm var(--open) both /* own: ARM in cuff-hand.mjs */}
.dw-cuff.down .c-wrist{animation:cuffarm var(--close) reverse both}.c-wrist img{display:block;width:100%;height:100%}
@keyframes cuffarm{0%{transform:translate(-22%,62%) rotate(26deg)}100%{transform:none}}

.c-sheet{isolation:isolate;position:absolute;left:calc(218*var(--u));right:calc(40*var(--u));top:calc(30*var(--u));bottom:calc(34*var(--u));display:flex;flex-direction:column;padding:calc(13*var(--u)) var(--end) calc(12*var(--u)) var(--one) /* own: between the lobes of the glass and the words */}
.c-top{flex:none;display:flex;align-items:center;justify-content:space-between;gap:var(--s-8);min-height:calc(max(40px,46*var(--u)));margin-bottom:var(--s-16)}
/* Tabs and numbers stand in front of a shelf of light in the glass. */
.c-sheet:before{content:"";position:absolute;z-index:-1;left:17%;right:calc(43*var(--u));top:calc(9*var(--u));height:calc(max(44px,54*var(--u)));border-radius:0 calc(27*var(--u)) calc(27*var(--u)) 0;background:linear-gradient(90deg,var(--lit-2),var(--lit-2) 72%,var(--lit));border-bottom:1px solid var(--lit);mask-image:linear-gradient(90deg,transparent,#000 14%) /* own: a drawing */}
.dw-strong .c-sheet:before{display:none}
/* Icons are cut from slate: a solid body with its lines in it. The loose drop stays out of small print. */
.dw-cuff :is(.dw-tab,.fact,.o-bud .mark)>.dw-icon{color:var(--slate);font-size:1.18em}.dw-cuff :is(.dw-tab,.fact,.o-bud .mark)>.dw-icon .b{fill-opacity:1}.dw-cuff :is(.dw-tab,.fact,.o-bud .mark)>.dw-icon .l{stroke:color-mix(in srgb,var(--slate) 55%,var(--ink));stroke-width:2}.dw-cuff :is(.dw-tab,.fact,.o-bud .mark,.c-ping)>.dw-icon circle{display:none}
.dw-cuff.dw-night :is(.dw-tab,.fact,.o-bud .mark)>.dw-icon .l{stroke:color-mix(in srgb,var(--slate) 50%,var(--deep))}
.dw-cuff .dw-tabs{gap:var(--s-4);align-items:center}.dw-cuff .dw-tabs .vine{display:none}.dw-cuff .dw-tab:not([aria-selected=true]) .dw-skin{opacity:0}.dw-cuff .dw-tab[aria-selected=true]{transform:none}
.dw-cuff .dw-tab{font:var(--f-label);line-height:1;padding-inline:var(--s-8);color:var(--ink)}.dw-cuff .dw-tab[aria-selected=true]{padding-inline:var(--s-16)}
/* Chosen: light runs around it. A bright aqua line, a dark one in it, a white one in that. */
.dw-cuff :is(.dw-tab[aria-selected=true],.o-bud.open)>.dw-skin{--rim-b:#17cfe0;filter:drop-shadow(0 0 calc(.9*var(--u)) #35f6ff) drop-shadow(0 0 calc(.9*var(--u)) #35f6ff) drop-shadow(0 0 calc(1.2*var(--u)) #35f6ff) drop-shadow(0 0 calc(5*var(--u)) #1fe6f6a0) /* own: neon */}
.dw-cuff :is(.dw-tab[aria-selected=true],.o-bud.open)>.dw-skin .rim{stroke:#077f8f;stroke-width:calc(2.6*var(--u));stroke-opacity:1} /* own: neon, a drawing */
.dw-cuff :is(.dw-tab[aria-selected=true],.o-bud.open)>.dw-skin .wall{stroke:#c9fdff;stroke-width:calc(8*var(--u));stroke-opacity:1}.dw-cuff :is(.dw-tab[aria-selected=true],.o-bud.open)>.dw-skin .depth{stroke:#23dcea;stroke-width:calc(17*var(--u));stroke-opacity:.42} /* own: neon, a drawing */
.dw-night.dw-cuff :is(.dw-tab[aria-selected=true],.o-bud.open)>.dw-skin .wall{stroke:#3fb6cc;stroke-opacity:.5}.dw-night.dw-cuff .o-bud.open>.dw-skin .depth{stroke-opacity:.12}.dew.dw-night .o-bud.open>.dw-skin,.dw-night .o-bud.open>.dw-skin{--a:var(--glass-b)} /* own: neon, a drawing */
.dw-cuff .dw-ring .halo{stroke:#2df5ff;stroke-opacity:.72;stroke-width:calc(9.6*var(--u))}.dw-cuff .dw-ring .edge{stroke:#23ecf8}.dw-cuff .dw-ring .line{stroke:#0a8c9d;stroke-width:max(4.6px,calc(5.8*var(--u)))}.dw-cuff .dw-ring .core{stroke-width:calc(1.8*var(--u))} /* own: neon, a drawing */
/* Offers are news and wear frost; the other number is what you have not read yet. */
.dw-cuff .dw-tab .count{min-width:2em;height:2em;padding:0 .4em;display:grid;place-items:center;background:color-mix(in srgb,var(--line) 88%,#003a3a);color:#fff;box-shadow:none}.dw-cuff .dw-tab .count:empty{display:none}.dw-night .dw-tab .count{background:var(--rim-b);color:var(--deep)}.dw-cuff .dw-tab:first-of-type .count{background:color-mix(in srgb,var(--frost) 16%,#fff);color:#052748;box-shadow:inset 0 0 0 calc(1.8*var(--u)) #2f7fa6} /* own: frost and its ink, as a ring */
.dw-cuff :is(.dw-tab,.o-bud) .caustic{display:none}
.c-facts{display:flex;align-items:center;gap:var(--s-12);flex:none;padding-left:var(--s-16);background:linear-gradient(var(--hair),var(--hair)) 0 50%/1px 60% no-repeat}.c-facts .dw-num{font:var(--f-head)}.c-facts b{font:var(--f-label)}.c-facts .fact{display:flex;align-items:center;gap:var(--s-4);white-space:nowrap}.c-facts .fact.now{gap:var(--s-8)}
.c-top:not([data-room="0"]) .fact small,.c-top[data-room="2"] .dw-tab:not([aria-selected=true]) .dw-icon,.c-top[data-room="3"] .dw-tab:not([aria-selected=true])>span:not(.count){display:none}
/* Quiet words are a little stronger up here, where the glass is lightest. */
.dew .c-top .fact small{margin-top:var(--s-4);color:color-mix(in srgb,var(--ink) 60%,var(--dim))}
.c-top:is([data-room="2"],[data-room="3"]) .now .dw-icon{display:none}
.c-body{flex:1;min-height:0;position:relative}.c-body>.page{position:absolute;inset:0}
.c-body .dw-scroll{margin:calc(-1*var(--s-6))}.dew .o-open.dw-scroll{margin-inline:calc(-1*var(--s-16));padding-inline:var(--s-16)} /* own: room for the glow of the cards */
.c-foot{flex:none;display:flex;align-items:center;justify-content:space-between;gap:var(--s-16);min-height:calc(max(44px,56*var(--u)));margin-top:var(--s-12)}
.c-hints{display:flex;gap:var(--s-12);font:var(--f-body)}.dew .c-hints{color:var(--ink)}.c-hints>span{display:flex;align-items:center;gap:var(--s-8)}.c-hints>span:not(:has(.c-away)){padding-left:var(--s-16);background:linear-gradient(var(--hair),var(--hair)) 0 50%/1px 90% no-repeat}
/* Key caps are little stones that stand up out of the water. */
.dw-cuff .c-hints .dw-key{font:var(--f-small);line-height:1;min-width:2em;padding:.42em .5em .46em;border-radius:.5em;background:linear-gradient(color-mix(in srgb,var(--a) 92%,#fff),color-mix(in srgb,var(--b) 80%,var(--a)));box-shadow:inset 0 0 0 1.2px #ffffffc0,0 0 0 1.4px color-mix(in srgb,var(--ink) 45%,var(--rim-b)),0 2px 2px color-mix(in srgb,var(--deep) 45%,transparent)}
.dw-night.dw-cuff .c-hints .dw-key{box-shadow:inset 0 0 0 1px #ffffff40,0 0 0 1.2px color-mix(in srgb,var(--rim-b) 70%,var(--deep)),0 2px 2px var(--deep)}
.dew .c-ping{display:flex;align-items:center;gap:var(--s-12);font:var(--f-title);min-height:44px;padding-right:var(--s-16);color:color-mix(in srgb,var(--ink) 80%,var(--dim))}.dew .c-ping.full{color:var(--ink)}.c-ping .dw-dial{--d:50!important;--fill:#7dfaff}.c-ping .dw-dial :is(.groove,.level){stroke-width:4.5}.c-ping .dw-dial .groove{stroke:#7df3fa;stroke-opacity:.28} /* own: the ring of water */
.c-ping>.dw-icon{position:absolute;left:calc(25*var(--u));transform:translateX(-50%);font-size:calc(24*var(--u)) /* own: a drawing in the ring */}.c-ping>.dw-icon .b{fill-opacity:1}

${ordersCss}
${peopleCss}
${mapCss}
@media(max-height:520px){
.c-sheet{left:80px;right:max(10px,env(safe-area-inset-right));top:15px;bottom:9px;padding-top:4px;padding-bottom:2px} /* own: a phone held sideways */
.dw-cuff .c-wrist{width:130px;left:-7px;bottom:-7px}.c-top{margin-bottom:var(--s-12)}.c-foot{margin-top:2px;padding-left:12px}.c-top .fact small,.c-hints:not(:has(.c-away)){display:none}.dw-cuff .dw-tab{padding-inline:10px} /* own: the same */
.dew .o-line,.dew .one .o-line{min-height:88px;padding-block:var(--s-8)}.dew .o-line .dw-toy{width:60px;height:60px}.dew .one .o-line .dw-toy{width:88px;height:88px}
.dew .o-line .at b{font:var(--f-head)}.dew .one .o-line .at b{font:var(--f-hero)}.dew .o-line .land{font:var(--f-small)}.dew .one .o-line .land{font:var(--f-title)}.dew .o-head h2{font:var(--f-title)}.o-open{gap:var(--s-12)}
.dew .o-foot{order:-1}.dew .o-head{order:-2;min-height:0}.dew .o-foot .dw-button.big{font:var(--f-label);min-height:40px;padding-block:var(--s-6)}
.dew .o-way{min-height:66px;margin-top:0}.dew .o-bud{min-height:48px;padding-block:var(--s-8) var(--s-12)}.crewcard{min-height:0}.dew .o-line .tags{gap:0 var(--s-16);margin-top:0}.dew .o-lines:not(.one) .o-line{padding-block:var(--s-6) var(--s-20)}.dew .o-line :is(.land,.thing){margin-top:0}.m-stage{margin-block:0}.dew .talk:first-child .dw-bubble p{font:var(--f-label);line-height:1.3}.m-word{display:none}.o-way .words b{font:var(--f-title)}}
`
