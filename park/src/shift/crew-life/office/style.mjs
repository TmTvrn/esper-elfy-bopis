export const CSS = `
.dew .cl-office{position:absolute;right:max(16px,3.5vw);top:50%;translate:0 -50%;width:min(440px,46vw);max-height:calc(100vh - 24px);overflow:auto;padding:20px 24px;text-align:center}
.cl-office h2{margin:0 0 6px}
.cl-office .dw-button.action{width:100%;justify-content:center;margin-top:10px}
.cl-wall{position:fixed;inset:0;pointer-events:none;z-index:4;transition:background 1.2s}
.cl-wall.dark{background:#0d0822}
.cl-said{position:absolute;left:4vw;bottom:5vh;max-width:min(460px,46vw);padding:12px 20px;border-radius:24px 24px 24px 6px;font:650 17px/1.35 system-ui;color:#2a1650;
  background:linear-gradient(170deg,#fffdf4,#efe6ff);box-shadow:0 10px 28px rgba(10,0,30,.5)}
.cl-said:empty{display:none}
.cl-said.in{animation:cl-say .35s cubic-bezier(.3,1.6,.5,1)}
@keyframes cl-say{from{scale:.7;opacity:0}}
.cl-score b{display:block;font:700 76px/1 'Fredoka',system-ui}
.cl-stats{display:flex;justify-content:center;gap:8px;margin:10px 0}
.cl-stat{flex:1;border-radius:16px;background:rgba(124,92,201,.16);padding:6px 2px}
.cl-stat b{display:block;font-size:24px}
.cl-stat span{font-size:13px}
.cl-sub{font-size:13px;opacity:.75;margin:2px 0 8px}
.cl-excuses{display:flex;flex-direction:column;gap:7px;margin:8px 0}
.cl-excuses .dw-button{justify-content:flex-start;text-align:left;white-space:normal;font-size:15px;line-height:1.3;padding:10px 16px;font-family:system-ui;width:100%}
.cl-quote{font-style:italic;font-size:17px;margin:8px 0}
.cl-stamp{display:inline-block;font:900 26px system-ui;letter-spacing:.12em;text-transform:uppercase;color:#d0245c;border:4px solid #d0245c;border-radius:10px;padding:2px 14px;rotate:-9deg;margin:6px 0 10px;animation:cl-stamp .3s cubic-bezier(.5,0,.3,1.6) both}
@keyframes cl-stamp{from{scale:2.6;opacity:0}}
.cl-change b.up{color:#d0245c}.cl-change b.down{color:#127a55}
.cl-bill{max-height:40vh;overflow:auto;text-align:left}
.cl-line{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:6px 2px;border-bottom:1.5px dashed rgba(80,50,140,.3);animation:cl-feed .3s both}
.cl-line small{display:block;opacity:.7;font-size:13px}
.cl-line span{font:700 20px 'Fredoka',system-ui}
@keyframes cl-feed{from{opacity:0;translate:0 -8px}}
.cl-total{display:flex;justify-content:space-between;font-size:22px;padding:8px 2px 0}
.cl-paper{background:#fffdf4;color:#2a1650;border-radius:10px;padding:14px 18px;rotate:-1deg;box-shadow:0 6px 14px rgba(30,10,60,.25)}
.cl-step{display:flex;gap:6px;justify-content:center;margin-bottom:6px}
.cl-step i{width:30px;height:8px;border-radius:5px;background:#e4dbf6}
.cl-step i.on{background:#d0245c}
.cl-story{position:absolute;left:50%;top:50%;translate:-50% -50%;width:min(520px,88vw);text-align:center;color:#f4edff;font:500 20px/1.5 system-ui;z-index:6}
.cl-story p{animation:cl-feed .8s both}
.cl-story .dw-button{margin-top:18px}
@media(max-width:700px){.dew .cl-office{right:8px;left:8px;width:auto;top:auto;bottom:8px;translate:none;max-height:64vh}.cl-said{top:8px;bottom:auto;left:8px;max-width:calc(100vw - 16px)}}
@media(prefers-reduced-motion:reduce){.cl-said.in,.cl-stamp,.cl-line,.cl-story p{animation:none}}
`
