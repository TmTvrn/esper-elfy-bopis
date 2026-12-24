// The raised cuff: where wrist, stem and glass stand, and the pages on the glass.
// Three lines carry every page: the rail starts on the first (--one), the open page on the second, and all ends on the third (--end).
// The glass is drawn by cuff-body.mjs around .c-sheet and sways; nothing with words on it leaves these lines.
import {ordersCss} from './cuff-orders-style.mjs'
import {peopleCss} from './cuff-people-style.mjs'
import {mapCss} from './cuff-map-style.mjs'
export const cuffCss = `
.dw-cuff{position:fixed;inset:0;z-index:var(--l-cuff);overflow:hidden;background:linear-gradient(75deg,#04122c8c,#04122c1f 62%,#04122c00) /* own: the park behind gets darker toward the arm */;
--one:calc(48*var(--u));--end:calc(56*var(--u));--rail:calc(136*var(--u) + 136*var(--t));--between:var(--s-24)}
.dw-cuff .c-open{position:absolute;inset:0;animation:cuffopen .52s cubic-bezier(.2,1.25,.38,1) both /* own: the glass bursts out of the dome */}
.dw-cuff.down .c-open{animation:cuffshut var(--close) both}.dw-cuff.down{background:none;transition:background var(--slow);pointer-events:none}
@keyframes cuffopen{0%{transform:scale(.06,.03) rotate(-14deg);opacity:0}18%{opacity:1}55%{transform:scale(.97,1.05) rotate(.6deg)}100%{transform:none;opacity:1}}
@keyframes cuffshut{0%{transform:none;opacity:1}70%{opacity:1}100%{transform:scale(.05,.03) rotate(-10deg);opacity:0}}
.c-skin{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.c-skin .ga{stop-color:var(--a)}.c-skin .gb{stop-color:var(--b)}.c-skin .gc{stop-color:var(--c)}.c-skin .sun{stop-color:#fff;stop-opacity:.75}.c-skin .sun0{stop-color:#fff;stop-opacity:0}
.c-skin .wa{stop-color:color-mix(in srgb,var(--c) 12%,#4fdcec);stop-opacity:.8}.c-skin .wb{stop-color:color-mix(in srgb,var(--c) 14%,#18a9cd);stop-opacity:.88}
.c-skin .ra{stop-color:#fff}.c-skin .rm{stop-color:var(--rim-b)}.c-skin .rb{stop-color:#c9fbff}.c-skin .ha{stop-color:#fff;stop-opacity:.95}.c-skin .hb{stop-color:#fff;stop-opacity:.1}
.c-skin .shade{fill:#02142c;fill-opacity:.26;transform:translate(calc(3*var(--u)),calc(10*var(--u)))} /* own: the cuff's shadow on the park */
.c-skin .shade2{fill:none;stroke:#02142c;stroke-opacity:.12;stroke-width:calc(20*var(--u));transform:translate(calc(2*var(--u)),calc(8*var(--u)))} /* own: the soft part of it */
.c-skin .glass{fill-opacity:.955}.c-skin .rays{fill:#fff;fill-opacity:.17}
.c-skin .thick{fill:none;stroke:#fff;stroke-opacity:.6;stroke-width:calc(8*var(--u))}.c-skin .thick2{fill:none;stroke:var(--rim-b);stroke-opacity:.16;stroke-width:calc(30*var(--u))}
.c-skin .rim{fill:none;stroke-width:calc(3.2*var(--u))}.c-skin .lip{opacity:.6}.c-skin .glint{fill:none;stroke:#fff;stroke-width:calc(5*var(--u));stroke-linecap:round;stroke-opacity:.9}
.c-skin .water{animation:cuffsea 9s linear infinite}.c-skin .water.back{animation:none}.c-skin .water.back path{fill:var(--rim-b);fill-opacity:.3}.c-skin .water .line{fill:none;stroke:#fff;stroke-opacity:.9;stroke-width:calc(2.2*var(--u))}
@keyframes cuffsea{to{transform:translateX(var(--wave))}}
.c-skin .air circle{fill:#fff;fill-opacity:.35;stroke:#fff;stroke-width:1.4;opacity:0}.c-skin .air.up circle{animation:cuffair var(--d) ease-in var(--w)}@keyframes cuffair{0%{transform:none;opacity:0}15%{opacity:.9}80%{opacity:.7}100%{transform:translate(12px,var(--up));opacity:0}}
.dw-night .c-skin .lip{opacity:.12}.dw-night .c-skin .sun{stop-color:#9fb8ff;stop-opacity:.22}.dw-night .c-skin .rays{fill-opacity:.05}.dw-night .c-skin .thick{stroke-opacity:.14}
.dw-night .c-skin .gc{stop-color:color-mix(in srgb,var(--b) 45%,var(--c))}.dw-night .c-skin .wa{stop-color:#155f8e;stop-opacity:.72}.dw-night .c-skin .wb{stop-color:#0b3d6b;stop-opacity:.92}.dw-night .c-skin .water .line{stroke-opacity:.6}
.dw-strong .c-skin .glass{fill-opacity:1}.dw-strong .c-skin :is(.rays,.air,.back,.lip){display:none}.dw-strong .c-skin .rim{stroke-width:calc(4.6*var(--u))}.dw-strong .c-skin .wa,.dw-strong .c-skin .wb{stop-opacity:.4}
.dw-strong.dw-night .c-skin .wa,.dw-strong.dw-night .c-skin .wb{stop-opacity:.9}
.dw-cuff .c-wrist{position:absolute;left:calc(-16*var(--u));bottom:calc(-26*var(--u));width:calc(286*var(--u));animation:cuffarm var(--open) both;filter:drop-shadow(calc(2*var(--u)) calc(6*var(--u)) calc(9*var(--u)) #02102899)}
.dw-cuff.down .c-wrist{animation:cuffarm var(--close) reverse both}.c-wrist svg{display:block;width:100%;overflow:visible}
@keyframes cuffarm{0%{transform:translate(-22%,62%) rotate(26deg)}100%{transform:none}}

.c-sheet{position:absolute;left:calc(218*var(--u));right:calc(40*var(--u));top:calc(30*var(--u));bottom:calc(34*var(--u));display:flex;flex-direction:column;padding:calc(13*var(--u)) var(--end) calc(12*var(--u)) var(--one) /* own: between the lobes of the glass and the words */}
.c-top{flex:none;display:flex;align-items:center;justify-content:space-between;gap:var(--s-16);min-height:calc(max(40px,46*var(--u)));margin-bottom:var(--s-16)}
.dw-cuff .dw-tabs{gap:var(--s-6);align-items:center}.dw-cuff .dw-tabs .vine{display:none}.dw-cuff .dw-tab:not([aria-selected=true]) .dw-skin{opacity:0}.dw-cuff .dw-tab[aria-selected=true]{transform:none}
/* Offers are news and wear frost; the other number is what you have not read yet. */
.dw-cuff .dw-tab .count{background:var(--line);color:#fff}.dw-night .dw-tab .count{background:var(--rim-b);color:var(--deep)}.dw-cuff .dw-tab:first-of-type .count{background:color-mix(in srgb,var(--frost) 62%,#fff);color:#052748} /* own: frost and its ink, as a chip */
.dw-cuff :is(.dw-tab,.o-bud) .caustic{display:none}
.c-facts{display:flex;align-items:center;gap:var(--s-16);flex:none}.c-facts .dw-num{font:var(--f-head)}.c-facts b{font:var(--f-label)}.c-facts .fact{display:flex;align-items:center;gap:var(--s-4);white-space:nowrap}.c-facts .fact.now{gap:var(--s-8)}.c-facts .fact .dw-icon{color:var(--dim)}
.c-top:not([data-room="0"]) .fact small,.c-top[data-room="2"] .dw-tab:not([aria-selected=true]) .dw-icon,.c-top[data-room="3"] .dw-tab:not([aria-selected=true])>span:not(.count){display:none}
/* At night quiet words are a little brighter up here, where the glass is lightest. */
.dw-night .c-top :is(.dw-tab:not([aria-selected=true]),.fact small){color:color-mix(in srgb,var(--ink) 60%,var(--dim))}
.c-top:is([data-room="2"],[data-room="3"]) .now .dw-icon{display:none}
.c-body{flex:1;min-height:0;position:relative}.c-body>.page{position:absolute;inset:0}
.c-body .dw-scroll{margin:calc(-1*var(--s-6))}
.c-foot{flex:none;display:flex;align-items:center;justify-content:space-between;gap:var(--s-16);min-height:calc(max(44px,56*var(--u)));margin-top:var(--s-12)}
.c-hints{display:flex;gap:var(--s-20);font:var(--f-note)}.dew .c-hints{color:var(--ink)}.c-hints>span{display:flex;align-items:center;gap:var(--s-6)}
.dew .c-ping{display:flex;align-items:center;gap:var(--s-8);font:var(--f-label);min-height:44px;padding-right:var(--s-16);color:color-mix(in srgb,var(--ink) 60%,var(--dim))}.dew .c-ping.full{color:var(--ink)}.c-ping .dw-dial{--d:50!important}
.c-ping>.dw-icon{position:absolute;left:calc(25*var(--u));transform:translateX(-50%);font-size:calc(17*var(--u)) /* own: a drawing in the ring */}

${ordersCss}
${peopleCss}
${mapCss}
@media(max-height:520px){
.c-sheet{left:80px;right:max(10px,env(safe-area-inset-right));top:15px;bottom:9px;padding-top:4px;padding-bottom:2px} /* own: a phone held sideways */
.dw-cuff .c-wrist{width:130px}.c-top{margin-bottom:var(--s-12)}.c-foot{margin-top:2px}.c-top .fact small,.c-hints:not(:has(.c-away)){display:none}.dw-cuff .dw-tab{padding-inline:10px} /* own: the same */
.dew .o-line,.dew .one .o-line{min-height:88px;padding-block:var(--s-8)}.dew .o-line .dw-toy{width:60px;height:60px}.dew .one .o-line .dw-toy{width:88px;height:88px}
.dew .o-line .at b{font:var(--f-head)}.dew .one .o-line .at b{font:var(--f-hero)}.dew .o-line .land{font:var(--f-small)}.dew .one .o-line .land{font:var(--f-title)}.dew .o-head h2{font:var(--f-title)}.o-open{gap:var(--s-12)}
.dew .o-foot{order:-1}.dew .o-head{order:-2;min-height:0}.dew .o-foot .dw-button.big{font:var(--f-label);min-height:40px;padding-block:var(--s-6)}
.dew .o-way{min-height:66px;margin-top:0}.dew .o-bud{min-height:48px;padding-block:var(--s-8) var(--s-12)}.crewcard{min-height:0}.dew .o-line .tags{gap:0 var(--s-16);margin-top:0}.dew .o-lines:not(.one) .o-line{padding-block:var(--s-6) var(--s-20)}.dew .o-line :is(.land,.thing){margin-top:0}.m-stage{margin-block:0}.dew .talk:first-child .dw-bubble p{font:var(--f-label);line-height:1.3}.m-floor svg{width:74px;height:33px}.m-word{display:none}}
`
