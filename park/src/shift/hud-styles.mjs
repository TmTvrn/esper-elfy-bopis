// The look of the handheld and everything else on glass.
export const CSS = `
#work-start{display:block;margin-top:9px;background:#ffda85;color:#141e36;border-color:#ffda85}#work-start:hover{background:#ffe7ae}
body.working header,body.working footer,body.working #readout,body.working #hint{display:none!important}
body.working #view{cursor:none}body.working.paused #view{cursor:default}
#shift{position:absolute;inset:0;pointer-events:none;font:15px/1.35 system-ui,sans-serif;color:#fff8e8;user-select:none;-webkit-user-select:none}
#shift[hidden],#shift [hidden]{display:none!important}
#shift button{pointer-events:auto;touch-action:manipulation}
#shift .card{background:#142039ec;border:1px solid #fff3;border-radius:12px;box-shadow:0 6px 24px #0b122388}
#shift .cap{color:#a2f8e5;font:bold 11px system-ui;letter-spacing:1.6px;text-transform:uppercase}
#shift .dot{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border:2px solid #fff8e8;border-radius:50%;box-shadow:0 0 0 2px #142039b0}
#shift .dot.on{width:26px;height:26px;margin:-13px;border-color:#ffda85;border-width:3px}
#shift .hand{position:absolute;left:18px;top:18px;width:272px;padding:12px 14px}
#shift .top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}
#shift .top b{font:bold 22px system-ui;letter-spacing:-.4px}
#shift .order{border-top:1px solid #fff2;padding:7px 0 5px;display:grid;grid-template-columns:28px 1fr auto;gap:0 8px;align-items:baseline}
#shift .order i{grid-row:1/4;font:bold 15px system-ui;width:26px;height:26px;border-radius:6px;display:grid;place-items:center;background:#fff2;align-self:start}
#shift .order.now i{background:#ffda85;color:#141e36}
#shift .order strong{font-weight:650}#shift .order .due{font-variant-numeric:tabular-nums;font-size:13px}
#shift .order .soon{background:#ff9f7a;color:#141e36;border-radius:4px;padding:0 5px;font-weight:700}
#shift .order ul{grid-column:2/4;margin:2px 0 0;padding:0;list-style:none;font-size:13px;color:#e9e4d6}
#shift .order li:has(s){display:flex;justify-content:space-between}#shift .order li s{margin-left:8px;text-decoration:none;font:600 12px/18px system-ui;color:#a2f8e5}#shift .order li.got{color:#a2f8e5}#shift .order li.now{font-weight:700;color:#fff}
#shift .more{font-size:13px;color:#d9d5ca;border-top:1px solid #fff2;padding-top:6px}
#shift .do{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);width:min(560px,calc(100vw - 36px));padding:13px 18px 14px}
#shift .do .row{display:flex;gap:14px;align-items:center}
#shift .do h2{font:600 22px/1.2 system-ui;letter-spacing:-.3px;margin:2px 0 0;text-wrap:balance}
#shift .tip{margin:3px 0 0;font-size:14px;color:#e9e4d6}
#shift .do .main{flex:1;min-width:0}
#shift .arrow{flex:none;width:46px;height:46px;display:grid;place-items:center;border-radius:50%;background:#a2f8e5}
#shift .arrow svg{width:28px;height:28px}
#shift .act{flex:none;background:#ffda85;color:#141e36;border:0;border-radius:9px;padding:10px 14px;font:700 15px system-ui;cursor:pointer}
#shift kbd{font:700 12px system-ui;border:1px solid currentColor;border-radius:4px;padding:1px 6px;margin-right:7px}
#shift .next{border-top:1px solid #fff3;margin-top:7px;padding-top:6px;font:600 14px/1.3 system-ui;color:#fff8e8}#shift .next span{color:#a2f8e5;font:700 11px system-ui;letter-spacing:1px;text-transform:uppercase;margin-right:7px}
#shift .toy{display:flex;gap:12px;align-items:center;justify-content:center;margin-top:10px;font:600 14px system-ui}#shift .toy[hidden]{display:none}
#shift .toy button{min-width:74px;min-height:48px;border-radius:9px;border:2px solid #fff5;background:#26385a;color:#fff8e8;font:700 15px system-ui;cursor:pointer;transition:transform .15s}#shift .toy button.off{transform:rotate(-9deg) translateY(5px);border-color:#ffda85}#shift .toy button.ok{border-color:#a2f8e5;background:#1f5a58}
#shift .toy .dial{width:74px;height:74px;border-radius:50%;background:conic-gradient(#fff3 0 68%,#a2f8e5 68% 94%,#fff3 94%);display:grid;place-items:center;position:relative}#shift .toy .dial:before{content:"";position:absolute;inset:11px;border-radius:50%;background:#142039}#shift .toy .dial i{position:absolute;left:50%;bottom:50%;width:5px;height:34px;margin-left:-2.5px;background:#ffda85;border-radius:3px;transform-origin:50% 100%}
#shift .toy .belt{position:relative;width:240px;height:52px;background:#0d1526;overflow:hidden;border-color:#fff4}#shift .toy .belt i{position:absolute;top:9px;width:30px;height:30px;margin-left:-15px;border-radius:6px;background:#ffda85}#shift .toy .belt i:nth-child(3){background:#ff9f7a}#shift .toy .belt i:nth-child(4){background:#a2f8e5}#shift .toy .belt u{position:absolute;left:40%;width:19%;top:0;bottom:0;background:#a2f8e566;border:solid #a2f8e5;border-width:0 2px}
#shift .toy .rub{position:relative;width:210px;height:34px;border-radius:17px;background:#fff2;overflow:hidden}#shift .toy .rub:after{content:"";position:absolute;inset:0;width:var(--p,0%);background:#a2f8e5}#shift .toy .rub b{position:absolute;top:3px;left:var(--x,8px);width:28px;height:28px;border-radius:8px;background:#ffda85;transition:left .14s;z-index:1}
#shift .toy .step{padding:5px 9px;border-radius:7px;background:#fff2;font:600 13px system-ui}#shift .toy .step.ok{background:#a2f8e5;color:#141e36}
#shift .bar{height:8px;border-radius:4px;background:#fff3;margin-top:10px;overflow:hidden}#shift .bar div{height:100%;background:#ffda85;width:0}
#shift .opts{display:grid;gap:7px;margin-top:10px}#shift .opts.four{grid-template-columns:repeat(4,1fr)}
#shift .opts button{text-align:left;background:#26385a;color:inherit;border:1px solid #fff4;border-radius:8px;padding:10px 12px;font:600 15px system-ui;cursor:pointer;min-height:44px}
#shift .opts button:hover{background:#38507a}#shift .opts button.pick{border:2px solid #ffda85}#shift .opts button.off{color:#ffffff9c;border-style:dashed}
#shift .codes{display:flex;gap:12px;margin-top:8px}#shift .codes div{background:#fff8e8;color:#141e36;border-radius:8px;padding:6px 14px;font:800 26px ui-monospace,monospace;letter-spacing:4px}
#shift .codes small{display:block;color:#3d4760;letter-spacing:0;text-transform:none;font:600 11px system-ui}
#shift .toasts{position:absolute;left:50%;top:18px;transform:translateX(-50%);display:grid;gap:6px;justify-items:center;width:min(440px,calc(100vw - 620px))}
#shift .toasts div{background:#142039ec;border-left:5px solid #a2f8e5;border-radius:7px;padding:7px 13px;font-weight:600}
#shift .toasts .t-bad{border-color:#ff9f7a}#shift .toasts .t-warn{border-color:#ffda85}#shift .toasts .t-crew{border-color:#b7bfd1;font-weight:450}
#shift .side{position:absolute;right:18px;top:18px;display:flex;gap:6px}
#shift .side button,#shift .pad button{background:#142039ec;color:inherit;border:1px solid #fff4;border-radius:8px;padding:9px 12px;font:600 13px system-ui;cursor:pointer}
#shift .ride{position:absolute;inset:0;background:#142039;display:grid;place-content:center;text-align:center;opacity:0;transition:opacity .12s;overflow:hidden}
#shift .ride.on{opacity:1}#shift .ride b{font:600 40px system-ui}
#shift .ride.lift{opacity:1;background:none}#shift .ride.lift:before,#shift .ride.lift:after{content:"";position:absolute;top:0;bottom:0;width:50.2%;transition:transform .42s cubic-bezier(.5,.05,.3,1);background:repeating-linear-gradient(90deg,#26375c 0 15%,#1b2947 15% 15.8%,#2f4470 15.8% 16.4%)}
#shift .ride.lift:before{left:0;transform:translateX(-101%);border-right:3px solid #ffda85}#shift .ride.lift:after{right:0;transform:translateX(101%);border-left:3px solid #ffda85}
#shift .ride.lift.on:before,#shift .ride.lift.on:after{transform:none}
#shift .ride>div{position:relative;z-index:1}#shift .ride.lift>div{opacity:0;transition:opacity .15s;background:#0d1526;border:3px solid #ffda85;border-radius:14px;padding:14px 34px 16px;min-width:190px}#shift .ride.lift.on>div{opacity:1;transition-delay:.3s}
#shift .ride i{display:block;font:800 84px/1 system-ui;color:#ffda85;font-variant-numeric:tabular-nums}#shift .ride.lift b{font-size:24px}#shift .ride:not(.lift) i{display:none}
#shift .stamp{position:absolute;left:50%;top:38%;border:5px solid #a2f8e5;color:#a2f8e5;border-radius:12px;padding:8px 22px;font:800 38px system-ui;letter-spacing:2px;text-transform:uppercase;background:#142039d9;transform:translate(-50%,-50%) rotate(-7deg);animation:stamp 1.5s both}
#shift .stamp.calm{animation:none}@keyframes stamp{0%{transform:translate(-50%,-50%) rotate(-7deg) scale(2.3);opacity:0}14%{transform:translate(-50%,-50%) rotate(-7deg) scale(1);opacity:1}80%{opacity:1}100%{opacity:0}}
#shift .ways{display:grid;gap:9px;margin:4px 0 14px}#shift .ways button{display:grid;grid-template-columns:1fr auto;gap:2px 14px;text-align:left;background:#26385a;color:inherit;border:1px solid #fff4;border-radius:10px;padding:12px 16px;font:15px/1.35 system-ui;cursor:pointer}#shift .ways button:hover{background:#38507a}
#shift .ways b{font:700 18px system-ui}#shift .ways span{grid-column:1;color:#e9e4d6}#shift .ways em{grid-column:2;grid-row:1/3;align-self:center;font:600 13px system-ui;color:#a2f8e5}#shift .ways button.first{background:#ffda85;color:#141e36;border-color:#ffda85}#shift .ways button.first span,#shift .ways button.first em{color:#3a4258}
#shift .score{font:700 44px system-ui;margin:0 12px 0 0}#shift .advice{border-left:4px solid #a2f8e5;padding:4px 0 4px 12px}
#shift .panel{position:absolute;inset:0;display:grid;place-items:center;background:#0b1223a8;pointer-events:auto;overflow:auto;padding:16px}
#shift .panel>div{padding:26px 30px;width:min(620px,100%)}#shift .panel h1{margin:2px 0 10px}#shift .panel p{margin:0 0 12px;max-width:56ch}
#shift .keys{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:6px 12px;margin:12px 0 18px;font-size:14px;align-items:baseline}#shift .keys kbd{margin:0;justify-self:start;white-space:nowrap}
#shift .go{display:flex;gap:8px;flex-wrap:wrap}#shift .go button{background:#26385a;color:inherit;border:1px solid #fff4;border-radius:8px;padding:12px 18px;font:650 15px system-ui;cursor:pointer}
#shift .go button.first{background:#ffda85;color:#141e36;border-color:#ffda85}
#shift table{border-collapse:collapse;width:100%;margin:4px 0 18px}#shift td{padding:7px 0;border-top:1px solid #fff2}#shift td:last-child{text-align:right;font:700 17px system-ui;font-variant-numeric:tabular-nums}
#shift.on-the-wrist>:not(.ride,.panel,.dot,.pad,.stamp){display:none!important}
#shift.on-the-wrist .dot{width:7px;height:7px;margin:-3.5px;border:0;background:#fff;box-shadow:0 0 0 1.5px #0b2c48b0}
#shift .pad{display:none}
#shift.touch .pad{display:block}#shift.touch .stick{position:absolute;left:22px;bottom:150px;width:120px;height:120px;border-radius:50%;border:2px solid #fff8;background:#14203977;pointer-events:auto;touch-action:none}
#shift.on-the-wrist.touch .stick{left:26px;bottom:24px}
#shift.touch .stick i{position:absolute;left:36px;top:36px;width:48px;height:48px;border-radius:50%;background:#fff8e8dd}
#shift.touch .pad .cartb{position:absolute;right:18px;bottom:150px;min-width:88px;min-height:52px}#shift.touch .act kbd,#shift.touch .side kbd{display:none}
#shift .act:empty{display:none}
#shift .line{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);display:flex;gap:16px;align-items:center;white-space:nowrap;padding:8px 14px;border-radius:9px;background:#142039d9;font-size:14px}#shift .line[hidden]{display:none}
#shift .line b{font:650 14px system-ui}#shift .line button{background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:4px 0}#shift .line button.go{color:#ffda85;font-weight:700}
#shift.stroll>:not(.line,.pad,.ride,.dot){display:none!important}#shift.stroll .cartb{display:none}
#shift.touch .line{bottom:22px;left:auto;right:18px;transform:none;flex-wrap:wrap;max-width:calc(100vw - 190px);white-space:normal}#shift.touch .line kbd{display:none}#shift.touch .line button{min-height:44px;padding:4px 8px}
body.strolling #view{cursor:grab}
@media(max-width:900px){#shift .toasts{top:auto;bottom:190px;width:min(440px,calc(100vw - 36px))}#shift .hand{width:236px}}
@media(max-width:560px){#shift .hand{left:10px;top:10px;width:200px;padding:9px 10px;font-size:13px}#shift .hand .order:not(.now) ul{display:none}#shift .side{right:10px;top:10px;flex-direction:column}#shift .do{bottom:12px;padding:10px 12px}#shift .do h2{font-size:18px}#shift .opts.four{grid-template-columns:1fr 1fr}#shift .arrow{width:38px;height:38px}#shift .toasts{bottom:290px}#shift .panel>div{padding:18px}#shift .keys{grid-template-columns:auto 1fr}}
@media(max-height:520px){#shift .next,#shift .hand .more,#shift .hand:has(.now) .order:not(.now),#shift .order~.order{display:none}#shift .hand:has(.now) .order.now{display:grid}#shift .toasts{top:62px;bottom:auto;left:auto;right:18px;transform:none;justify-items:end;width:min(300px,calc(100vw - 290px))}#shift .do{bottom:8px;padding:8px 14px;width:min(430px,calc(100vw - 24px))}#shift .do h2{font-size:18px}#shift.touch .stick,#shift.touch .pad .cartb{bottom:20px}#shift.touch .do{width:min(420px,calc(100vw - 330px))}}
@media(prefers-reduced-motion:reduce){#shift .ride{transition:none}}
`
