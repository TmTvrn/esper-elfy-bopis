// How a break's own glass looks: a slip in the corner, the clock of a run, and the little screens.
const CSS = `
.pl{position:fixed;z-index:30;font:600 15px/1.35 system-ui,sans-serif;color:#142039;pointer-events:none;user-select:none}
.pl button{font:inherit;color:inherit;pointer-events:auto;cursor:pointer}
.pl-card{background:linear-gradient(180deg,rgba(255,252,244,.95),rgba(230,250,246,.9));border:1.5px solid #fff;
  border-radius:22px 22px 22px 8px;box-shadow:0 10px 30px rgba(20,32,57,.28),inset 0 1px 0 #fff;backdrop-filter:blur(8px)}
.pl-break{right:16px;top:16px;width:292px;padding:12px 12px 10px}
.pl-break h3{margin:0;display:flex;justify-content:space-between;align-items:baseline;font-size:19px;font-weight:800}
.pl-break h3 b{font-variant-numeric:tabular-nums;color:#0e7f74}
.pl-break h3 b.soon{color:#d9462a}
.pl-bar{height:6px;border-radius:9px;background:#d5e8e6;overflow:hidden;margin:7px 0 9px}
.pl-bar i{display:block;height:100%;background:linear-gradient(90deg,#53e0c4,#ffd45a);border-radius:9px}
.pl-row{display:flex;gap:9px;align-items:center;width:100%;text-align:left;border:0;background:rgba(255,255,255,.72);
  border-radius:13px;padding:7px 9px;margin-top:5px;box-shadow:0 1px 3px rgba(20,32,57,.14)}
.pl-row:hover{background:#fff}
.pl-row span{flex:1}
.pl-row small{display:block;font-weight:500;color:#52627f;font-size:12.5px}
.pl-row em{font-style:normal;font-size:13px;color:#0e7f74;font-variant-numeric:tabular-nums}
.pl kbd{display:inline-block;min-width:21px;text-align:center;border-radius:7px;background:#142039;color:#fff8e8;font:700 12px/21px system-ui;padding:0 3px}
.pl-stamp{color:#e0532f;font-size:15px}
.pl-back{background:transparent;box-shadow:none}
.pl-say{left:50%;bottom:104px;transform:translateX(-50%);padding:9px 18px;white-space:nowrap;border-radius:30px}
.pl-run{left:50%;top:14px;transform:translateX(-50%);text-align:center;padding:6px 24px 8px;min-width:190px}
.pl-run .t{font-size:38px;font-weight:850;font-variant-numeric:tabular-nums;line-height:1.1}
.pl-run .sub{display:flex;gap:12px;justify-content:center;font-size:13px;color:#52627f}
.pl-run .d{font-weight:800}.pl-run .d.good{color:#0e8f62}.pl-run .d.bad{color:#d9462a}
.pl-flash{left:50%;top:31%;transform:translate(-50%,-50%);font-size:44px;font-weight:900;color:#fff8e8;white-space:nowrap;
  text-shadow:0 3px 0 #142039,0 0 18px rgba(20,32,57,.6);animation:pl-pop .9s ease-out forwards}
.pl-lights{left:50%;top:30%;transform:translate(-50%,-50%);display:flex;gap:14px;padding:14px 18px;border-radius:40px;background:#142039}
.pl-lights i{width:30px;height:30px;border-radius:50%;background:#33436b}
.pl-lights i.on{background:#ffd45a;box-shadow:0 0 18px #ffd45a}
.pl-end{left:50%;top:50%;transform:translate(-50%,-50%);padding:18px 26px 14px;text-align:center;min-width:300px}
.pl-end h2{margin:0 0 2px;font-size:17px;color:#52627f}
.pl-end .big{font-size:54px;font-weight:900;line-height:1.1;font-variant-numeric:tabular-nums}
.pl-end p{margin:4px 0;font-weight:700}
.pl-end .row{display:flex;gap:10px;margin-top:12px}
.pl-end .row button{flex:1;border:0;border-radius:14px;padding:10px;background:#142039;color:#fff8e8}
.pl-end .row button+button{background:#dcebe9;color:#142039}
.pl-end .seal{display:inline-block;margin:6px 0 0;padding:5px 14px;border:3px solid #e0532f;border-radius:12px;color:#e0532f;
  font-weight:900;transform:rotate(-6deg);animation:pl-seal .5s cubic-bezier(.2,1.6,.4,1)}
.pl-screen{left:50%;top:50%;transform:translate(-50%,-50%);padding:14px;text-align:center;border-radius:26px;
  background:linear-gradient(180deg,#e07a2a,#a5500f);border:3px solid #ffd45a;box-shadow:0 18px 60px rgba(0,0,0,.45);color:#fff8e8;pointer-events:auto}
.pl-screen h2{margin:0 0 8px;font:900 21px system-ui;letter-spacing:2px;color:#ffd45a}
.pl-screen canvas{display:block;margin:0 auto;border-radius:14px;border:4px solid #150d24;width:min(360px,80vw,52vh);height:auto;touch-action:none}
.pl-screen .hint{margin-top:9px;font-size:13.5px}
.pl.pl-screen button{margin-top:8px;border:0;border-radius:14px;padding:9px 34px;background:#fff8e8;color:#142039;font-weight:800}
.pl-wind{left:50%;bottom:30px;transform:translateX(-50%);padding:11px 18px 10px;width:min(420px,90vw);text-align:center}
.pl.pl-wind button{border:0;border-radius:14px;padding:9px 30px;background:#142039;color:#fff8e8;font-weight:800}
.pl.pl-wind button:disabled{opacity:.35}
.pl-spring{position:relative;height:20px;border-radius:12px;background:#d5e8e6;overflow:hidden;margin:7px 0}
.pl-spring i{display:block;height:100%;background:linear-gradient(90deg,#53e0c4,#ffd45a 70%,#ff7a59)}
.pl-spring.strain{animation:pl-shake .12s linear infinite}
.pl-spring s{position:absolute;top:0;bottom:0;width:2px;background:rgba(20,32,57,.25)}
.pl-fade{inset:0;background:#fff8e8;animation:pl-fade .45s ease-out forwards}
@keyframes pl-pop{0%{opacity:0;scale:1.6}18%{opacity:1;scale:1}75%{opacity:1}100%{opacity:0;translate:0 -18px}}
@keyframes pl-seal{from{scale:2.4;opacity:0}to{scale:1;opacity:1}}
@keyframes pl-shake{50%{translate:3px 0}}
@keyframes pl-fade{from{opacity:1}to{opacity:0}}
@media (max-width:640px){.pl-break{width:230px;top:8px;right:8px}.pl-break small{display:none}}
@media (prefers-reduced-motion:reduce){.pl *,.pl{animation-duration:.01s!important}.pl-flash{animation-duration:.9s!important}.pl-spring.strain{animation:none}}
`
export function addPlayStyle() {
  if (document.getElementById('pl-style')) return
  const s = document.createElement('style')
  s.id = 'pl-style'
  s.textContent = CSS
  document.head.append(s)
}
