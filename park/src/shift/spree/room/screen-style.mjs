// The count and the room over their sets: pieces of the cuff's glass, placed for these two.
export const CSS = `
.spc .dw-pane{position:absolute;pointer-events:auto}
.spc-total{left:50%;top:14px;transform:translateX(-50%);text-align:center;min-width:calc(260*var(--u));padding-block:calc(10*var(--u))!important}
.spc-total b{display:block;font-size:calc(64*var(--u));line-height:1;font-variant-numeric:tabular-nums}
.spc-total b.beat{animation:spc-beat .25s ease-out}
.spc-total .dw-dim{font-size:calc(15*var(--u))}
.spc-lines{left:16px;top:16px;width:calc(330*var(--u));max-height:calc(100dvh - 32px);overflow:auto}
.spc-board{right:16px;top:16px;width:calc(360*var(--u));max-height:calc(100dvh - 32px);overflow:auto}
.spc h3{margin:0 0 calc(8*var(--u));font-size:calc(17*var(--u));letter-spacing:.06em}
.spc-line{display:flex;justify-content:space-between;gap:12px;margin:calc(5*var(--u)) 0;animation:spc-in .3s cubic-bezier(.2,1.6,.4,1)}
.spc-line.miss{opacity:.55}
.spc-score{display:grid;grid-template-columns:1fr auto;gap:0 10px;padding:calc(4*var(--u)) calc(10*var(--u));border-radius:14px}
.spc-score small{grid-column:1/-1;opacity:.72;font-size:calc(13*var(--u))}
.spc-score.you{background:color-mix(in srgb,#ffe08a 45%,transparent)}
.spc-score.latest{animation:spc-glow 1.1s ease-in-out 3}
.spc-buttons{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);display:flex;gap:12px;pointer-events:auto;white-space:nowrap}
.spc-pop{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);font-size:calc(26*var(--u));font-weight:800;color:#fff8e8;text-shadow:0 2px 4px #000,0 0 14px #000;white-space:nowrap;animation:spc-pop 1.1s ease-out forwards;pointer-events:none}
.spc-card{left:50%;bottom:86px;transform:translateX(-50%);width:min(calc(520*var(--u)),92vw);text-align:center}
.spc-card b{font-size:calc(22*var(--u));display:block}
.spc-card p{margin:calc(6*var(--u)) 0 0}
.spc-title{left:16px;top:16px}
.spc-tag{left:50%;bottom:84px;transform:translateX(-50%);text-align:center;white-space:nowrap}
.spc-tag b{display:block;font-size:calc(30*var(--u))}
.spc-tag span{font-size:calc(22*var(--u));font-weight:800;color:#ffe08a}
.spc-tag.in{animation:spc-tag .22s cubic-bezier(.2,1.8,.4,1)}
.spc-tag.star b{font-size:calc(44*var(--u))}
.spc-shade{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 34% 40% at 50% 52%,transparent 40%,rgba(8,6,30,.78));opacity:0;transition:opacity .35s}
.spc-shade.on{opacity:1}
@keyframes spc-tag{0%{scale:.6;opacity:0}100%{scale:1;opacity:1}}
@keyframes spc-beat{0%{scale:1.14}100%{scale:1}}
@keyframes spc-in{0%{opacity:0;translate:-24px 0}100%{opacity:1;translate:0 0}}
@keyframes spc-pop{0%{opacity:0;scale:.6}15%{opacity:1;scale:1.06}75%{opacity:1}100%{opacity:0;translate:-50% -30px}}
@keyframes spc-glow{50%{box-shadow:0 0 0 3px #ffe08a,0 0 22px #ffb52e}}
@media (max-width:900px){.spc-lines,.spc-board{position:static!important;width:auto;margin:8px;max-height:30dvh}.spc-board{margin-top:44dvh}}
@media (prefers-reduced-motion:reduce){.spc *{animation:none!important}}
`
