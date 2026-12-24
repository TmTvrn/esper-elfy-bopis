// The look of the office. His talk is glass like every other screen; the form, the bill and the warning are printed matter:
// real paper with one ink, thin rules and straight corners. The more serious the printing, the funnier what it says.
export const CSS = `
.cl-wall{position:fixed;inset:0;pointer-events:none;z-index:4;transition:background 1.2s} /* own: the lights go out slowly */
.cl-wall.dark{background:#0d0822} /* own: a dark room */
.cl-wall .dw-bubble{position:absolute;left:var(--s-32);bottom:var(--s-40);max-width:min(calc(560*var(--u)),46vw);transform-origin:80% 0;animation:dwin var(--pop) both}
.cl-wall .dw-bubble p{font:var(--f-title);line-height:1.25;text-wrap:balance}
.cl-office{position:absolute;right:max(var(--s-16),2.6vw);inset-block:var(--s-16);margin-block:auto;width:min(max(calc(400px*var(--size)),calc(450*var(--u))),calc(34vw + 14vw*var(--size)));height:fit-content;max-height:calc(100dvh - 2*var(--s-16));display:flex;flex-direction:column;animation:dwin var(--open) both}
.cl-office.receipt{width:min(max(calc(330px*var(--size)),calc(380*var(--u))),46vw)}
.cl-office .dw-actions{flex-direction:column}
.cl-office.printed .dw-actions{margin-top:var(--s-20)}
.cl-middle{min-height:0;margin:0 calc(-1*var(--s-6));display:grid;gap:var(--s-16)}

.cl-count{font:var(--f-giant);line-height:.86}.cl-what{font:var(--f-label);color:var(--dim)}
.cl-lift{display:flex;flex-direction:column;min-height:0;filter:drop-shadow(0 calc(1*var(--u)) calc(1*var(--u)) #0004) drop-shadow(calc(4*var(--u)) calc(14*var(--u)) calc(16*var(--u)) #0006)}
.cl-paper{--ink:#2a1650;--dim:#65527f;--rule:#2a165047;--stamp:#c01d50;--rim-b:#65527f;color:var(--ink);background:linear-gradient(168deg,#fffdf6,#fbf3e2)} /* own: paper and its two inks do not change with the hour */
.cl-paper{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;gap:var(--s-16);padding:var(--s-24) var(--s-32)}
.cl-paper h2{color:var(--ink)}
/* The day goes into a folder, and its name onto the tab. folder.mjs draws the card, the sheets in it and the clip. */
.cl-office.folder{translate:0 calc(9*var(--u));width:min(max(calc(400px*var(--size)),calc(478*var(--u))),calc(34vw + 14vw*var(--size)))}
.cl-folder{position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:-1}.folder .cl-lift{position:relative;isolation:isolate}
.cl-clip{position:absolute;right:calc(70*var(--u));top:calc(24*var(--u));width:calc(29*var(--u));height:calc(66*var(--u));rotate:14deg;overflow:visible}
.cl-paper.filed{--dim:#4a2a58;background:none;padding:var(--s-6) var(--s-32) var(--s-20);gap:var(--s-6)} /* own: ink on buff */
.cl-paper.filed .cl-top{justify-content:flex-start;align-items:flex-end;border-bottom:0;position:relative;padding-bottom:var(--s-16)}.cl-paper.filed .cl-top:after{content:"";position:absolute;left:0;right:0;bottom:0;height:calc(4*var(--u));border-radius:9px;background:var(--ink)}
.cl-paper.filed .cl-count{font-size:calc(124*var(--u));line-height:.8;margin-left:calc(-5*var(--u))}.cl-paper.filed .cl-count .dw-num>span{width:.54em}.cl-paper.filed .cl-count{margin-block:calc(-10*var(--u)) calc(-15*var(--u))}.cl-paper.filed .cl-count.full{font-size:calc(92*var(--u))}.cl-paper.filed .cl-what{font:var(--f-title);color:var(--ink);padding-bottom:var(--s-4)} /* own: the one number of the day */
.cl-grin{position:absolute;right:calc(-14*var(--u));bottom:var(--s-16);width:calc(116*var(--u));color:#c4452c;opacity:.6;mix-blend-mode:multiply} /* own: his stamp, nearly dry */
.cl-paper.filed .cl-fields{grid-template-columns:repeat(4,1fr);gap:0;margin-inline:calc(-1*var(--s-16))}.cl-paper.filed .cl-field{text-align:center;padding-inline:var(--s-8)}.cl-paper.filed .cl-field+.cl-field{border-left:1.5px solid #8a5a3080}.cl-paper.filed .cl-field small{font:var(--f-label);color:var(--ink)}.cl-paper.filed .cl-field b{font:var(--f-head);font-size:calc(34*var(--t));line-height:1} /* own: a pencil line */
.dew .cl-tab{align-self:flex-start;color:#2a1650;font-size:calc(31*var(--t));padding:var(--s-12) var(--s-24) var(--s-2) calc(38*var(--u))} /* own: the same ink */
/* Honey in blue glass; it stands clear of the paper. */
.dew :is(.cl-office,.cl-story) .dw-button.action{min-height:calc(max(48px,70*var(--u)));font:var(--f-head);font-size:calc(17*var(--u) + 17*var(--t));gap:var(--s-12);--wall-w:6.5;--thread:2.2;--lit:#fff6da}.dew :is(.cl-office,.cl-story) .action .dw-key{font:var(--f-label);font-size:calc(20*var(--t));padding:.36em .6em .4em;background:#fff1cd} /* own: a key of horn, and the word as large as the button wants */
:is(.cl-office,.cl-story) .action>.tg-skin{--thick:#2cb6ea;filter:drop-shadow(0 0 calc(6*var(--u)) #35c9ff) drop-shadow(calc(2*var(--u)) calc(6*var(--u)) calc(7*var(--u)) #0a0420a0)} /* own: light, not a surface */
:is(.cl-office,.cl-story) .action>.tg-skin .a{stop-color:#ffe184}:is(.cl-office,.cl-story) .action>.tg-skin .b{stop-color:#ffb526}:is(.cl-office,.cl-story) .action>.tg-skin .c{stop-color:#f59200} /* own: honey */
:is(.cl-office,.cl-story) .action>.tg-skin .edge{stroke:#d5f8ff} /* own: the same light */
.cl-wall.cl-wall .dw-bubble{--a:#3f62b8;--b:#23357f;--c:#1f6fb4;--rim-b:#35c4f6;padding:var(--s-16) var(--s-32) calc(var(--s-16) + var(--sink));--wall-w:5} /* own: night in a glass */
.gleam.white{fill:#fff;fill-opacity:.92}.gleam.blue{fill:#6fe3ff;fill-opacity:.9}.gleam.gold{fill:#fff0a8;fill-opacity:.9} /* own: light on glass */
/* A form is punched for the file. */
.cl-paper.punched{padding-left:var(--s-48);border-radius:2px;--hole:radial-gradient(circle calc(7*var(--u)) at calc(22*var(--u)) 50%,#0000 94%,#000);mask:var(--hole) 0 0/100% 50%}
.cl-top{display:flex;justify-content:space-between;align-items:flex-end;gap:var(--s-16);padding-bottom:var(--s-12);border-bottom:3px solid var(--ink)}
.cl-top small{display:block;margin-top:var(--s-2)}
.cl-code{font:var(--f-sign);line-height:.76;white-space:nowrap}
.cl-fields{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;gap:var(--s-16)}
.cl-field small{display:block}.cl-field b{font:var(--f-label);font-variant-numeric:tabular-nums}
.cl-field s{color:var(--dim);text-decoration-thickness:2px}
.cl-field .up{color:var(--stamp)}.cl-field .down{color:#0b6a47} /* own: his green pen */
.cl-fields>:last-child{text-align:right}
.cl-choose{display:flex;justify-content:space-between;align-items:baseline;gap:var(--s-16);margin-bottom:calc(-1*var(--s-4))}.cl-choose b{font:var(--f-label)}
.dew .cl-other{font:var(--f-small);color:var(--dim);text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:.25em;padding-left:var(--s-8)}
.cl-excuses{display:block}
.dew .cl-row{display:flex;gap:var(--s-12);align-items:center;width:100%;min-height:var(--touch);padding:var(--s-8) 0;border-top:1px solid var(--rule);font:var(--f-body);color:var(--ink)}
.cl-excuses>:last-child{border-bottom:1px solid var(--rule)}
.cl-box{flex:none;width:calc(22*var(--t));height:calc(22*var(--t));border:2px solid var(--ink);border-radius:2px;background:#fff}
.cl-box path{fill:none;stroke:var(--stamp);stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:40;stroke-dashoffset:40;transition:stroke-dashoffset var(--slow)}
.cl-answer .cl-box path{stroke-dashoffset:0}
.cl-box{overflow:visible}
.cl-stamp{justify-self:end;color:var(--stamp);border:4px solid;border-radius:8px;padding:var(--s-4) var(--s-16);rotate:-8deg;margin:0 var(--s-8) var(--s-8);font:var(--f-head);mix-blend-mode:multiply;animation:cl-stamp var(--jelly) .25s both} /* own: it falls after his answer has begun */
@keyframes cl-stamp{from{scale:2.6;opacity:0}}

/* The bill comes off a roll: torn at both ends. */
.cl-paper.roll{gap:var(--s-12);padding:var(--s-32) var(--s-24);--w:calc(12*var(--u));--h:calc(7*var(--u));
mask:conic-gradient(from 135deg at top,#0000,#000 1deg 89deg,#0000 90deg) 50% 0/var(--w) var(--h) repeat-x,conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50% 100%/var(--w) var(--h) repeat-x,linear-gradient(#000 0 0) 50%/100% calc(100% - 2*var(--h) + 1px) no-repeat}
.cl-roll-top{text-align:center}
.cl-bill{min-height:0;margin:0 calc(-1*var(--s-6))}
.cl-line{padding:var(--s-6) 0;animation:dwin var(--pop) both;animation-delay:calc(.1s + var(--i)*70ms)} /* own: a roll prints line by line */
.cl-line div,.cl-total{display:flex;align-items:baseline;gap:var(--s-8);font:var(--f-label)}
.cl-line div:after{content:"";order:1;flex:1;border-bottom:2px dotted var(--rule)}
.cl-line span{order:2;font-variant-numeric:tabular-nums}.cl-line small{display:block}
.cl-total small{flex:1}.cl-total{border-top:3px double var(--ink);padding-top:var(--s-8);font:var(--f-title)}.cl-total b{font:var(--f-head);font-variant-numeric:tabular-nums}
.cl-bars{height:calc(30*var(--u));flex:none;background:repeating-linear-gradient(90deg,var(--ink) 0 2px,#0000 2px 5px,var(--ink) 5px 6px,#0000 6px 10px,var(--ink) 10px 14px,#0000 14px 17px)}

/* A warning is a letter, with a card that is stamped four times at most. */
.cl-letter{display:grid;gap:var(--s-16)}
.cl-letter p{text-wrap:pretty}
.cl-star{width:calc(44*var(--u));height:calc(44*var(--u));flex:none;rotate:12deg;overflow:visible}.cl-star path{fill:#ffc73d;stroke:#b36b00;stroke-width:1.6;stroke-linejoin:round} /* own: a gold sticker */
.cl-steps{display:flex;gap:var(--s-12)}
.cl-steps i{position:relative;display:grid;place-items:center;width:calc(44*var(--u));height:calc(44*var(--u));border:1.5px dashed var(--dim);border-radius:50%;font:var(--f-label);font-style:normal;color:var(--dim)}
.cl-steps i.on:after{content:"";position:absolute;inset:0;border-radius:50%;border:calc(4*var(--u)) solid var(--stamp);background:radial-gradient(circle,#0000 52%,color-mix(in srgb,var(--stamp) 18%,#0000) 53%);transform:rotate(var(--turn)) scale(1.08,1.02);opacity:.88}
.cl-steps i.on{color:var(--stamp);border-color:#0000}
.cl-steps i.new:after{animation:cl-stamp var(--jelly) .25s both} /* own: as above */
.cl-sign{display:flex;align-items:baseline;gap:var(--s-8);font:var(--f-label);color:var(--dim)}.cl-sign:after{content:"";flex:1;border-bottom:1.5px solid var(--ink)}

.cl-story{position:absolute;inset:0;margin:auto;height:fit-content;width:min(calc(560*var(--t)),88vw);display:grid;gap:var(--s-24);justify-items:center;text-align:center;color:#f4edff;font:var(--f-title);line-height:1.4} /* own: words in a dark room */
.cl-story p{text-wrap:balance;animation:cl-tell .8s both;animation-delay:calc(.2s + var(--i)*1.1s)} /* own: told slowly; the button does not wait */
@keyframes cl-tell{from{opacity:0;translate:0 calc(-8*var(--u))}}
.dew.dw-strong .cl-paper{--dim:var(--ink);--rule:var(--ink)}
@media(pointer:coarse){.cl-office .dw-key,.cl-story .dw-key{display:none}}
@media(max-height:520px){.cl-office .dw-actions,.cl-office.printed .dw-actions{margin-top:var(--s-16)}.cl-count{font:var(--f-sign)}.cl-paper{gap:var(--s-12);padding-block:var(--s-20)}.cl-letter{gap:var(--s-12)}.cl-bars{display:none}.cl-paper.roll{padding-block:var(--s-20);gap:var(--s-6)}.cl-line{padding:var(--s-2) 0}.cl-roll-top{display:flex;justify-content:space-between;align-items:baseline}.cl-code{font:var(--f-hero);line-height:.76}.cl-wall .dw-bubble p{font:var(--f-body)}.cl-wall .dw-bubble{left:var(--s-24);bottom:var(--s-24)}}
@media(max-height:520px){.cl-paper.filed .cl-count,.cl-paper.filed .cl-count.full{font-size:calc(68*var(--u))}.cl-paper.filed .cl-count.cl-count{margin-block:0 calc(-4*var(--u))}.cl-grin{width:calc(88*var(--u));right:calc(64*var(--u))}} /* own: the same number and stamp on a phone */
@media(max-width:700px){.cl-office,.cl-office.folder,.cl-office.receipt{inset:auto var(--s-8) var(--s-8);width:auto;max-height:62dvh}.cl-wall .dw-bubble{inset:var(--s-8) auto auto var(--s-8);max-width:calc(100vw - 2*var(--s-8))}}
`
