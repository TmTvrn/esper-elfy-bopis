export const CSS = `
.dew .cl-office{position:absolute;right:max(16px,3.5vw);top:50%;translate:0 -50%;width:min(max(440px,450*var(--u)),46vw);padding:calc(20*var(--u)) calc(24*var(--u));text-align:center}
.cl-office h2{margin:0 0 calc(6*var(--u))}
.cl-office .dw-button.action{width:100%;justify-content:center;margin-top:calc(10*var(--u))}
.cl-wall{position:fixed;inset:0;pointer-events:none;z-index:4;transition:background 1.2s}
.cl-wall.dark{background:#0d0822}
.cl-said{position:absolute;left:4vw;bottom:5vh;max-width:min(calc(460*var(--u)),46vw);padding:calc(12*var(--u)) calc(20*var(--u));border-radius:24px 24px 24px 6px;font:650 calc(17*var(--t))/1.35 system-ui;color:#2a1650;
  background:linear-gradient(170deg,#fffdf4,#efe6ff);box-shadow:0 10px 28px rgba(10,0,30,.5)}
.cl-said:empty{display:none}
.cl-said.in{animation:cl-say .35s cubic-bezier(.3,1.6,.5,1)}
@keyframes cl-say{from{scale:.7;opacity:0}}
.cl-score b{display:block;font:700 calc(76*var(--t))/1 'Fredoka',system-ui}
.cl-stats{display:flex;justify-content:center;gap:calc(8*var(--u));margin:calc(10*var(--u)) 0}
.cl-stat{flex:1;border-radius:16px;background:rgba(124,92,201,.16);padding:calc(6*var(--u)) 2px}
.cl-stat b{display:block;font-size:calc(24*var(--t))}
.cl-stat span{font-size:calc(13*var(--t))}
.dew .cl-office .cl-sub{font-size:calc(13*var(--t));opacity:.75;margin:2px 0 calc(8*var(--u))}
.cl-excuses{display:flex;flex-direction:column;gap:calc(7*var(--u));margin:calc(8*var(--u)) 0}
.cl-excuses .dw-button{justify-content:flex-start;text-align:left;white-space:normal;font-size:calc(15*var(--t));line-height:1.3;padding:calc(10*var(--u)) calc(16*var(--u));font-family:system-ui;width:100%}
.dew .cl-office .cl-quote{font-style:italic;font-size:calc(17*var(--t));margin:calc(8*var(--u)) 0}
.cl-stamp{display:inline-block;font:900 calc(26*var(--t)) system-ui;letter-spacing:.12em;text-transform:uppercase;color:#d0245c;border:4px solid #d0245c;border-radius:10px;padding:2px calc(14*var(--u));rotate:-9deg;margin:calc(6*var(--u)) 0 calc(10*var(--u));animation:cl-stamp .3s cubic-bezier(.5,0,.3,1.6) both}
@keyframes cl-stamp{from{scale:2.6;opacity:0}}
.cl-change b.up{color:#d0245c}.cl-change b.down{color:#127a55}
.cl-bill{max-height:40vh;overflow:auto;text-align:left}
.cl-line{display:flex;justify-content:space-between;gap:calc(10*var(--u));align-items:center;padding:calc(6*var(--u)) 2px;border-bottom:1.5px dashed rgba(80,50,140,.3);animation:cl-feed .3s both}
.cl-line small{display:block;opacity:.7;font-size:calc(13*var(--t))}
.cl-line span{font:700 calc(20*var(--t)) 'Fredoka',system-ui}
@keyframes cl-feed{from{opacity:0;translate:0 -8px}}
.cl-total{display:flex;justify-content:space-between;font-size:calc(22*var(--t));padding:calc(8*var(--u)) 2px 0}
.cl-paper{background:#fffdf4;color:#2a1650;border-radius:10px;padding:calc(14*var(--u)) calc(18*var(--u));rotate:-1deg;box-shadow:0 6px 14px rgba(30,10,60,.25)}
.cl-step{display:flex;gap:calc(6*var(--u));justify-content:center;margin-bottom:calc(6*var(--u))}
.cl-step i{width:calc(30*var(--u));height:calc(8*var(--u));border-radius:5px;background:#e4dbf6}
.cl-step i.on{background:#d0245c}
.cl-story{position:absolute;left:50%;top:50%;translate:-50% -50%;width:min(520px,88vw);text-align:center;color:#f4edff;font:500 calc(20*var(--t))/1.5 system-ui;z-index:6}
.cl-story p{animation:cl-feed .8s both}
.cl-story .dw-button{margin-top:calc(18*var(--u))}
@media(max-width:700px){.dew .cl-office{right:8px;left:8px;width:auto;top:auto;bottom:8px;translate:none}.cl-said{top:8px;bottom:auto;left:8px;max-width:calc(100vw - 16px)}}
@media(max-height:520px){.cl-score b{font-size:52px}.cl-said{font-size:15px;padding:9px 16px}.cl-excuses{gap:5px;margin:5px 0}.cl-excuses .dw-button{padding:7px 14px}}
@media(prefers-reduced-motion:reduce){.cl-said.in,.cl-stamp,.cl-line,.cl-story p{animation:none}}
`
