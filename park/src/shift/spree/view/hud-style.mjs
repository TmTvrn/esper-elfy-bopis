// The run's own screen: where the kit's glass stands over the park, and the few things that are not glass.
// Two numbers are giants, the seconds and how full the cart is. Everything else whispers.
export const CSS = `
.spr{position:fixed;inset:0;z-index:var(--l-cuff);pointer-events:none;--edge:var(--s-24)}
/* the old handheld stays in the drawer while a spree or its screens are up */
body:has(.spr,.spc) #shift>:is(.hand,.do,.side,.dot,.toasts,.ride),body:has(.spr,.spc) #shift .cartb{display:none!important}
.spr-left,.spr-over,.spr-right{position:absolute;top:var(--s-20);display:flex;flex-direction:column;gap:var(--s-8)}
.spr-left{left:calc(var(--edge) + env(safe-area-inset-left));align-items:flex-start}
.spr-right{right:calc(var(--edge) + env(safe-area-inset-right))}
.spr-over{left:50%;transform:translateX(-50%);align-items:center}
/* the two giants are one design: a quiet word, the number, what belongs to it */
.spr .spr-plate{padding:var(--s-12) var(--s-24) var(--s-16)}
.spr-plate .big{display:flex;align-items:baseline;gap:var(--s-4);font:var(--f-title)}
.spr-plate .big .dw-num{font:var(--f-giant);line-height:1.05}
.spr-clock{min-width:calc(236*var(--u));display:grid;justify-items:center}
.spr-clock .dw-num>span:last-child>i{transition:none} /* tenths are too quick to roll */
.spr-clock.beat{animation:spr-beat var(--jelly)}
.spr-cart{width:calc(268*var(--u))}
.spr-cart .dw-meter{height:calc(26*var(--u));margin-bottom:var(--s-8)}
.spr-cart .dw-meter u{position:absolute;top:0;bottom:0;width:2px;border-radius:2px;background:var(--ink)}
.spr-cart .line{display:flex;justify-content:space-between;align-items:baseline;gap:var(--s-8);color:var(--dim)}
.spr-cart .line .dw-num{font:var(--f-label);color:var(--ink)}
.spr-cart.caught{animation:spr-caught var(--jelly)}
.spr-cart.shaken{animation:dwshake var(--slow)}
.spr-note{max-width:calc(300*var(--u));transition:opacity var(--fade)}
.spr-note:not(.on){opacity:0}
.spr-list{padding:var(--s-16) var(--s-24);min-width:calc(220*var(--u));max-width:calc(320*var(--u))}
.spr-list ul{display:grid;gap:var(--s-8)}
.spr-list li{display:flex;align-items:center;gap:var(--s-12);min-height:calc(44*var(--u))}
.spr-list .art{position:relative;flex:none;width:calc(44*var(--u));height:calc(44*var(--u));display:grid;place-items:center}
.spr-list .dw-toy{width:90%;height:90%}
.spr-list li b{font:var(--f-label)}
.spr-list small{display:block}
.spr-list small:empty{display:none}
.spr-list li.got b{text-decoration:line-through;text-decoration-thickness:2px;font-weight:500;color:var(--dim)}
.spr-list li.got .art{animation:spr-got var(--jelly)}
.spr-list .tick{position:absolute;right:-14%;bottom:-10%;width:max(18px,calc(26*var(--u)));height:max(18px,calc(26*var(--u)));display:grid;place-items:center;animation:spr-pop var(--jelly)}
.spr-list li:not(.got) .tick{display:none}
.spr-list .tick .dw-icon{width:82%;height:82%;--spark:transparent}
.spr-home{display:flex;align-items:center;gap:var(--s-12);font:var(--f-label);white-space:nowrap;opacity:0;transition:opacity var(--fade)}
.spr-home.on{opacity:1}
.spr-home i{display:grid}
.spr-home i svg{width:calc(28*var(--u));height:calc(28*var(--u));fill:currentColor}
/* Lettering without glass is only for what is shouted, thrown or gone in a second: white with a dark edge reads on any shelf. */
.spr-big,.spr-plus{color:#fff;-webkit-text-stroke:calc(6*var(--u)) var(--deep);paint-order:stroke fill;font-variant-numeric:tabular-nums}
.spr-big{position:absolute;left:0;right:0;top:33%;text-align:center;font:600 calc(140*var(--u))/1 Elfy Name,system-ui,sans-serif;opacity:0} /* own: a shout across the whole park, larger than any word on glass */
.spr-big span{display:block;color:#fff;font:var(--f-hero)}
.spr-big.show{animation:spr-big .95s ease-out forwards} /* own: as long as a word takes to read */
.spr-big.hold{animation:spr-pop var(--jelly) forwards;opacity:1}
.spr-big.red{color:var(--alarm)}
.spr-plus{position:absolute;left:0;top:0;font:var(--f-head);animation:spr-plus .8s ease-out forwards} /* own: the way of one thing into the cart */
.spr-plus.big{font:var(--f-sign);color:var(--sap-a)}
.spr-aim{position:absolute;left:0;top:0;width:calc(36*var(--u));height:calc(36*var(--u));margin:calc(-18*var(--u)) 0 0 calc(-18*var(--u));opacity:0;transition:opacity var(--quick)} /* own: half its size, so that the ring is around the thing */
.spr-aim:before{content:"";position:absolute;inset:0;border-radius:46% 54% 52% 48%;border:3px solid #fff;box-shadow:0 0 0 2px var(--deep),inset 0 0 0 1.5px var(--deep)}
.spr-aim.on{opacity:1}
.spr-aim .tag{position:absolute;left:50%;top:calc(100% + var(--s-8));transform:translateX(-50%);display:flex;gap:var(--s-8);padding:var(--s-4) var(--s-12);font:var(--f-small);white-space:nowrap}
.spr-aim.hush .tag{animation:spr-hush .95s ease-out} /* own: as long as the shout it steps aside for */
.spr-combo{position:absolute;left:calc(50% + 96*var(--u));bottom:32%;font:var(--f-head);opacity:0;transition:opacity var(--slow)}
.spr-combo.on{opacity:1}
.spr-combo.tick{animation:spr-pop var(--jelly)}
.spr-hint{position:absolute;left:50%;bottom:var(--edge);transform:translateX(-50%);max-width:calc(100% - 2*var(--edge));transition:opacity var(--slow)}
.spr .spr-grab{position:absolute;right:calc(5vmin + env(safe-area-inset-right));bottom:22vmin;min-height:calc(1.5*var(--touch));min-width:calc(2.4*var(--touch));pointer-events:auto;touch-action:none;display:none}
.spr.touch .spr-grab{display:flex}
.spr.touch .spr-hint,.spr.touch .spr-list small{display:none}
.spr-flash{position:absolute;inset:0;background:radial-gradient(transparent 55%,color-mix(in srgb,var(--alarm) 55%,transparent));opacity:0;transition:opacity var(--slow)}
@keyframes spr-beat{from{scale:1.1}}
@keyframes spr-caught{from{scale:1.07 .9}}
@keyframes spr-got{from{scale:1.5 1.2}}
@keyframes spr-pop{from{scale:.5}}
@keyframes spr-hush{0%,76%{opacity:0}100%{opacity:1}}
@keyframes spr-big{0%{opacity:0;scale:1.5}18%{opacity:1;scale:.97}28%{scale:1}76%{opacity:1;scale:1}100%{opacity:0;scale:.9}}
@keyframes spr-plus{0%{opacity:0;translate:-50% 0;scale:.5}18%{opacity:1;scale:1.12}100%{opacity:0;translate:-50% calc(-70*var(--u));scale:1}}
/* a phone on its side: the same glass with less air, and the giants one size down */
@media (max-height:500px){.spr{--edge:var(--s-16)}.spr-left,.spr-over,.spr-right{top:var(--s-12)}.spr-plate .big .dw-num{font:var(--f-sign)}.spr .spr-plate{padding:var(--s-16) var(--s-32) var(--s-20)}.spr-cart{width:max(calc(300*var(--u)),calc(172*var(--t)))}.spr-list{max-width:none}.spr-note{padding:var(--s-12) var(--s-24)}.spr-list{padding:var(--s-16) var(--s-32) var(--s-20)}.spr-list{min-width:0;padding-inline:var(--s-40)}.spr-big{top:calc(28% + 46*var(--t))}.spr-combo{bottom:20%}.spr-list ul{gap:var(--s-4)}}
/* a phone held upright: the clock goes on top, the cart and the list share the row below it */
@media (max-aspect-ratio:4/5){.spr-left,.spr-right{top:calc(var(--s-20) + 7.5em)}.spr-plate .big .dw-num{font:var(--f-sign)}.spr-big{font-size:21vw}.spr-big span{font:var(--f-head)}.spr-list small{display:none}}
/* Shouts and thrown numbers still come and go when nothing may move; they only fade. */
@keyframes spr-read{0%,100%{opacity:0}15%,75%{opacity:1}}
.spr.dw-still .spr-big.show,.spr.dw-still .spr-plus{animation:spr-read .95s linear forwards!important} /* own: as above */
@media (prefers-reduced-motion:reduce){.spr .spr-big.show,.spr .spr-plus{animation:spr-read .95s linear forwards!important}} /* own: as above */
`
