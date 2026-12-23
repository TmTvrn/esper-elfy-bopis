// The look of the older shift's display: the cards, prompts and doors of Practice, order 4471 and the twelve-minute shift.
// It wears the same morning water as the game's cuff. Its colors, spaces and letters are the page's (src/guest/page.css).
export const CSS = `
body.working header,body.working footer,body.working #readout,body.working #hint{display:none!important}
body.working #view{cursor:none}body.working.paused #view{cursor:default}
#shift{--ok:linear-gradient(168deg,var(--pg-good-a),var(--pg-good-c));--soon:linear-gradient(168deg,var(--pg-soon-a),var(--pg-soon-c));--bad:linear-gradient(168deg,var(--pg-bad-a),var(--pg-bad-c));
position:absolute;inset:0;pointer-events:none;font:var(--pg-body);color:var(--pg-w-ink);user-select:none;-webkit-user-select:none}
#shift[hidden],#shift [hidden]{display:none!important}
#shift b,#shift strong,#shift h1,#shift h2{font-family:var(--pg-name);font-weight:600}
#shift button{pointer-events:auto;touch-action:manipulation;color:var(--pg-w-ink);background:var(--pg-water);border:1.5px solid var(--pg-w-rim);box-shadow:var(--pg-thick-water);font:var(--pg-small);cursor:pointer}
#shift button:hover{background:var(--pg-w-a)}#shift button[disabled]{opacity:.55;cursor:default}
#shift .card,#shift .toasts div,#shift .line,#shift .side button{background:var(--pg-water);border:1.5px solid var(--pg-w-a);box-shadow:var(--pg-thick-water),var(--pg-floating)}
#shift .card{border-radius:var(--pg-slab)}
#shift .cap{color:var(--pg-w-dim);font:var(--pg-key)}
#shift kbd{color:inherit;background:var(--pg-w-well);box-shadow:inset 0 0 0 1px var(--pg-w-rim);margin-right:var(--pg-8)}
/* do this next */
#shift .act,#shift .go button.first,#shift .ways button.first{color:var(--pg-sap-ink);background:var(--pg-sap);border-color:var(--pg-sap-rim);box-shadow:var(--pg-thick-sap)}#shift .act kbd{background:#ffffff80;box-shadow:inset 0 0 0 1px var(--pg-sap-rim)}

/* ---- in play ---- */
#shift .dot{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 2px var(--pg-w-deep)} /* own: the point one aims with */
#shift .dot.on{width:26px;height:26px;margin:-13px;border-color:var(--pg-aqua);border-width:3px} /* own: the point one aims with */
#shift .hand{position:absolute;left:var(--pg-20);top:var(--pg-20);width:284px;padding:var(--pg-12) var(--pg-20) var(--pg-16)}
#shift .hand:empty{display:none}
#shift .top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:var(--pg-8)}
#shift .top b{font:var(--pg-head);font-variant-numeric:tabular-nums}
#shift .order{border-top:1px solid var(--pg-w-rim);padding:var(--pg-8) 0 var(--pg-6);display:grid;grid-template-columns:28px 1fr auto;gap:0 var(--pg-8);align-items:baseline}
#shift .order i{grid-row:1/4;font:var(--pg-small);font-style:normal;width:28px;height:28px;border-radius:10px 7px 11px 8px;display:grid;place-items:center;background:var(--pg-w-well);align-self:start}
#shift .order.now i{background:var(--pg-w-a);box-shadow:inset 0 0 0 2.5px var(--pg-w-rim)}
#shift .order strong{font:var(--pg-label)}#shift .order .due{font:var(--pg-small);font-variant-numeric:tabular-nums;border-radius:9px 7px 10px 7px;padding:var(--pg-2) var(--pg-6)}
#shift .order .soon{background:var(--bad);color:var(--pg-bad-ink);box-shadow:inset 0 0 0 1px var(--pg-bad-rim)}
#shift .order ul{grid-column:2/4;margin:var(--pg-4) 0 0;padding:0;list-style:none;font:var(--pg-note);color:var(--pg-w-dim)}
#shift .order li:has(s){display:flex;justify-content:space-between}#shift .order li s{margin-left:var(--pg-8);text-decoration:none;font:var(--pg-key);color:var(--pg-w-ink)}#shift .order li.now{font-weight:700;color:var(--pg-w-ink)}#shift .order li.got{color:color-mix(in srgb,var(--pg-good-rim) 70%,#000)}
#shift .more{font:var(--pg-note);color:var(--pg-w-dim);border-top:1px solid var(--pg-w-rim);padding-top:var(--pg-8)}
#shift .do{position:absolute;left:50%;bottom:var(--pg-24);transform:translateX(-50%);width:min(560px,calc(100vw - 40px));padding:var(--pg-16) var(--pg-24) var(--pg-20)}
#shift .do .row{display:flex;gap:var(--pg-16);align-items:center}
#shift .do h2{font:var(--pg-title);margin:var(--pg-4) 0 0;text-wrap:balance}
#shift .tip{margin:var(--pg-4) 0 0;font:var(--pg-body);color:var(--pg-w-dim)}
#shift .do .main{flex:1;min-width:0}
#shift .arrow{flex:none;width:48px;height:48px;display:grid;place-items:center;border-radius:var(--pg-bead);background:linear-gradient(168deg,var(--pg-w-a),var(--pg-aqua));box-shadow:inset 0 0 0 2px var(--pg-w-rim)}
#shift .arrow svg{width:28px;height:28px}
#shift .act{flex:none;min-height:48px;font:var(--pg-label)}#shift .act:empty{display:none}
#shift .bar{height:12px;border-radius:7px 5px 8px 6px;background:var(--pg-w-well);box-shadow:inset 0 0 0 1px var(--pg-w-rim);margin-top:var(--pg-12);overflow:hidden}#shift .bar div{height:100%;background:linear-gradient(var(--pg-w-a),var(--pg-aqua) 40%,var(--pg-w-rim));width:0}
#shift .opts{display:grid;gap:var(--pg-8);margin-top:var(--pg-12)}#shift .opts:empty{display:none}#shift .opts.four{grid-template-columns:repeat(4,1fr)}
#shift .opts button{text-align:left;min-height:44px}
#shift .opts button.pick{border:2.5px solid var(--pg-w-rim);background:var(--pg-w-a)}#shift .opts button.off{color:var(--pg-w-dim);border-style:dashed;background:none;box-shadow:none}
#shift .codes{display:flex;gap:var(--pg-12);margin-top:var(--pg-12)}#shift .codes div{background:var(--pg-w-a);box-shadow:inset 0 0 0 1.5px var(--pg-w-rim);border-radius:14px 10px 15px 11px;padding:var(--pg-8) var(--pg-20);font:700 28px/1.1 ui-monospace,monospace;letter-spacing:4px} /* own: two codes to compare letter by letter */
#shift .codes small{display:block;color:var(--pg-w-dim);letter-spacing:0;font:var(--pg-note)}
#shift .toasts{position:absolute;left:50%;top:var(--pg-20);transform:translateX(-50%);display:grid;gap:var(--pg-8);justify-items:center;width:min(440px,calc(100vw - 660px))}
#shift .toasts div{border-radius:var(--pg-pod);padding:var(--pg-8) var(--pg-20);font:var(--pg-small);text-wrap:balance}
#shift .toasts .t-bad{background:var(--bad);border-color:var(--pg-bad-rim);color:var(--pg-bad-ink)}#shift .toasts .t-warn{background:var(--soon);border-color:var(--pg-soon-rim);color:var(--pg-soon-ink)}#shift .toasts .t-crew{font:var(--pg-body)}
#shift .side{position:absolute;right:var(--pg-20);top:var(--pg-20);display:flex;gap:var(--pg-8)}
#shift .side button{min-height:44px}
#shift .line{position:absolute;left:50%;bottom:var(--pg-16);transform:translateX(-50%);display:flex;gap:var(--pg-8);align-items:center;white-space:nowrap;padding:var(--pg-4) var(--pg-8) var(--pg-6) var(--pg-24);border-radius:var(--pg-slab)}#shift .line[hidden]{display:none}
#shift .line b{font:var(--pg-label);margin-right:var(--pg-8)}#shift .line button{min-height:40px;padding:var(--pg-6) var(--pg-12);background:none;border-color:transparent;box-shadow:none}#shift .line button:hover{border-color:var(--pg-w-rim)}#shift .line button.go{background:var(--pg-sap);border-color:var(--pg-sap-rim);color:var(--pg-sap-ink);box-shadow:var(--pg-thick-sap)}#shift .line button.go kbd{background:#ffffff80;box-shadow:inset 0 0 0 1px var(--pg-sap-rim)}

/* ---- the small play of a job ---- */
#shift .toy{display:flex;gap:var(--pg-12);align-items:center;justify-content:center;margin-top:var(--pg-12);font:var(--pg-small)}#shift .toy[hidden]{display:none}#shift .toy:has(button+button+button+button){flex-wrap:wrap}
#shift .toy button{min-width:74px;min-height:48px;transition:transform var(--pg-press)}#shift .toy button.off{transform:rotate(-9deg) translateY(5px);background:var(--soon);border-color:var(--pg-soon-rim)}#shift .toy button.ok{border-color:var(--pg-good-rim);background:var(--ok)}
#shift .toy .dial{width:76px;height:76px;padding:0;border-radius:50%;background:conic-gradient(var(--pg-w-well) 0 68%,var(--pg-w-rim) 68% 94%,var(--pg-w-well) 94%);display:grid;place-items:center;position:relative}#shift .toy .dial:before{content:"";position:absolute;inset:12px;border-radius:50%;background:var(--pg-w-a)}#shift .toy .dial i{position:absolute;left:50%;bottom:50%;width:6px;height:34px;margin-left:-3px;background:var(--pg-w-ink);border-radius:3px;transform-origin:50% 100%} /* own: a clock face */
#shift .toy .belt{position:relative;width:240px;height:54px;padding:0;background:var(--pg-w-deep);overflow:hidden}#shift .toy .belt i{position:absolute;top:10px;width:30px;height:30px;margin-left:-15px;border-radius:10px 7px 11px 8px;background:var(--pg-sap-b)}#shift .toy .belt i:nth-child(3){background:var(--pg-bad-c)}#shift .toy .belt i:nth-child(4){background:var(--pg-good-c)}#shift .toy .belt u{position:absolute;left:40%;width:19%;top:0;bottom:0;background:#7ef0ff59;border:solid var(--pg-aqua);border-width:0 3px} /* own: parcels on a belt */
#shift .toy .rub{position:relative;width:210px;height:34px;border-radius:17px 14px 18px 15px;background:var(--pg-w-well);box-shadow:inset 0 0 0 1.5px var(--pg-w-rim);overflow:hidden}#shift .toy .rub:after{content:"";position:absolute;inset:0;width:var(--p,0%);background:var(--pg-w-rim)}#shift .toy .rub b{position:absolute;top:3px;left:var(--x,8px);width:28px;height:28px;border-radius:var(--pg-bead);background:var(--pg-w-a);box-shadow:inset 0 0 0 2px var(--pg-w-ink);transition:left .14s;z-index:1} /* own: the sponge follows the hand */
#shift .toy .step{padding:var(--pg-6) var(--pg-12);border-radius:10px 7px 11px 8px;background:var(--pg-w-well);font:var(--pg-key)}#shift .toy .step.ok{background:var(--ok);color:var(--pg-good-ink);box-shadow:inset 0 0 0 1px var(--pg-good-rim)}

/* ---- lifts, stairs, trains and the stamp ---- */
#shift .ride{position:absolute;inset:0;color:#fff;background:linear-gradient(#174a70,var(--pg-w-deep));display:grid;place-content:center;text-align:center;opacity:0;transition:opacity .12s;overflow:hidden} /* own: a dive under water */
#shift .ride .cap{color:var(--pg-aqua);font:var(--pg-label)}#shift .ride.on{opacity:1}#shift .ride b{font:var(--pg-hero);display:block;margin-top:var(--pg-4)}
#shift .ride.lift{opacity:1;background:none}#shift .ride.lift:before,#shift .ride.lift:after{content:"";position:absolute;top:0;bottom:0;width:50.2%;transition:transform .42s cubic-bezier(.5,.05,.3,1);background:repeating-linear-gradient(90deg,#1d5178 0 15%,#0f3353 15% 15.8%,#2a688f 15.8% 16.4%)} /* own: the doors of a lift */
#shift .ride.lift:before{left:0;transform:translateX(-101%);border-right:3px solid var(--pg-w-c)}#shift .ride.lift:after{right:0;transform:translateX(101%);border-left:3px solid var(--pg-w-c)}
#shift .ride.lift.on:before,#shift .ride.lift.on:after{transform:none}
#shift .ride>div{position:relative;z-index:1}#shift .ride.lift>div{opacity:0;transition:opacity var(--pg-fade);color:var(--pg-w-ink);background:var(--pg-water);border:2px solid var(--pg-w-a);border-radius:var(--pg-pane);box-shadow:var(--pg-thick-water),var(--pg-floating);padding:var(--pg-20) var(--pg-48) var(--pg-24);min-width:210px}#shift .ride.lift.on>div{opacity:1;transition-delay:.3s} /* own: the number waits for the doors */
#shift .ride.lift .cap{color:var(--pg-w-dim);font:var(--pg-key)}#shift .ride i{display:block;font:600 78px/1 var(--pg-name);font-variant-numeric:tabular-nums}#shift .ride.lift b{font:var(--pg-title)}#shift .ride:not(.lift) i{display:none} /* own: the floor, the one giant number */
#shift .stamp{position:absolute;left:50%;top:38%;border:5px solid var(--pg-good-rim);color:var(--pg-good-ink);border-radius:22px 15px 24px 17px;padding:var(--pg-8) var(--pg-24) var(--pg-12);font:var(--pg-hero);background:var(--ok);box-shadow:var(--pg-raised);transform:translate(-50%,-50%) rotate(-7deg);animation:stamp 1.5s both} /* own: as long as the old one */
#shift .stamp.calm{animation:none}@keyframes stamp{0%{transform:translate(-50%,-50%) rotate(-7deg) scale(2.3);opacity:0}14%{transform:translate(-50%,-50%) rotate(-7deg) scale(1);opacity:1}80%{opacity:1}100%{opacity:0}}

/* ---- the full cards ---- */
#shift .panel{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--pg-w-deep) 35%,transparent),color-mix(in srgb,var(--pg-w-deep) 70%,transparent));pointer-events:auto;overflow:auto;padding:var(--pg-16)}
#shift .panel>div{padding:var(--pg-24) var(--pg-32) var(--pg-32);width:min(660px,100%);border-radius:var(--pg-pane);box-shadow:var(--pg-thick-water),var(--pg-raised)}#shift .panel h1{font:var(--pg-head);margin:var(--pg-4) 0 var(--pg-12);text-wrap:balance}#shift .panel p{margin:0 0 var(--pg-12);max-width:60ch}
#shift .ways{display:grid;gap:var(--pg-8);margin:var(--pg-16) 0 var(--pg-24)}#shift .ways button{display:grid;grid-template-columns:1fr auto;gap:var(--pg-2) var(--pg-16);text-align:left;border-radius:var(--pg-slab);padding:var(--pg-12) var(--pg-20);font:var(--pg-body)}
#shift .ways b{font:var(--pg-label)}#shift .ways span{grid-column:1;color:var(--pg-w-dim)}#shift .ways em{grid-column:2;grid-row:1/3;align-self:center;font:var(--pg-small)}#shift .ways button.first span{color:inherit}
#shift .score{font:var(--pg-sign);margin:0 var(--pg-16) 0 0;vertical-align:-.12em}#shift .panel p:has(.score){display:flex;align-items:center;margin-bottom:var(--pg-16);text-wrap:pretty}#shift .advice{background:var(--pg-w-well);border-radius:16px 12px 17px 12px;padding:var(--pg-12) var(--pg-20)}
#shift .keys{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:var(--pg-8) var(--pg-12);margin:var(--pg-12) 0 var(--pg-24);font:var(--pg-body);align-items:center}#shift .keys kbd{margin:0;justify-self:start;white-space:nowrap}
#shift .go{display:flex;gap:var(--pg-12) var(--pg-16);flex-wrap:wrap;align-items:center;margin-top:var(--pg-24)}#shift .go button{min-height:46px;padding:var(--pg-8) var(--pg-20);font:var(--pg-label)}
#shift table{border-collapse:collapse;width:100%;margin:var(--pg-8) 0 var(--pg-20)}#shift td{padding:var(--pg-8) 0;border-top:1.5px solid var(--pg-w-well)}#shift tr:first-child td{border-top:0}#shift td:last-child{text-align:right;font:var(--pg-label);font-variant-numeric:tabular-nums}

/* beside the cuff only the doors, the cards, the point and the thumbs are left */
#shift.on-the-wrist>:not(.ride,.panel,.dot,.pad,.stamp){display:none!important}
#shift.on-the-wrist .dot{width:7px;height:7px;margin:-3.5px;border:0;background:#fff;box-shadow:0 0 0 1.5px #0b2c48b0} /* own: the point one aims with */
#shift .pad{display:none}
#shift.touch .pad{display:block}#shift.touch .stick{position:absolute;left:22px;bottom:150px;width:120px;height:120px;border-radius:50%;border:2.5px solid #ffffffb8;background:#0b2c4866;box-shadow:0 0 0 1.5px var(--pg-w-deep);pointer-events:auto;touch-action:none} /* own: the thumb's stick, in half shade */
#shift.on-the-wrist.touch .stick{left:26px;bottom:24px}
#shift.touch .stick i{position:absolute;left:33px;top:33px;width:50px;height:50px;border-radius:50%;background:var(--pg-water);box-shadow:var(--pg-thick-water)}
#shift.touch .pad .cartb{position:absolute;right:18px;bottom:150px;min-width:88px;min-height:52px}#shift.touch kbd{display:none}
#shift.stroll>:not(.line,.pad,.ride,.dot){display:none!important}#shift.stroll .cartb{display:none}
#shift.touch .line{bottom:22px;left:auto;right:18px;transform:none;flex-wrap:wrap;max-width:calc(100vw - 190px);white-space:normal}#shift.touch .line button{min-height:44px}
body.strolling #view{cursor:grab}
@media(max-width:900px){#shift .toasts{top:auto;bottom:200px;width:min(440px,calc(100vw - 40px))}#shift .hand{width:250px}}
@media(max-width:560px){#shift .hand{left:10px;top:10px;width:210px;padding:var(--pg-8) var(--pg-12)}#shift .hand .order:not(.now) ul{display:none}#shift .side{right:10px;top:10px;flex-direction:column}#shift .do{bottom:12px;padding:var(--pg-12) var(--pg-16)}#shift .do h2{font:var(--pg-label)}#shift .opts.four{grid-template-columns:1fr 1fr}#shift .arrow{width:40px;height:40px}#shift .toasts{bottom:290px}#shift .panel>div{padding:var(--pg-20)}#shift .keys{grid-template-columns:auto 1fr}}
@media(max-height:520px){#shift .next,#shift .hand .more,#shift .hand:has(.now) .order:not(.now),#shift .order~.order{display:none}#shift .hand:has(.now) .order.now{display:grid}#shift .toasts{top:72px;bottom:auto;left:auto;right:18px;transform:none;justify-items:end;width:min(300px,calc(100vw - 310px))}#shift .do{bottom:8px;padding:var(--pg-8) var(--pg-20) var(--pg-12);width:min(430px,calc(100vw - 24px))}#shift .do h2{font:var(--pg-label)}#shift .opts button{padding:var(--pg-6) var(--pg-12)}#shift .opts kbd{margin-right:var(--pg-4)}#shift.touch .stick,#shift.touch .pad .cartb{bottom:20px}#shift.touch .do{width:min(420px,calc(100vw - 330px))}#shift .panel>div{padding:var(--pg-16) var(--pg-24) var(--pg-20)}
/* a full card held sideways: what to do at the left, what there is at the right */
#shift .card:has(.ways,table){display:grid;grid-template-columns:1fr 1.08fr;grid-template-rows:repeat(5,auto) 1fr;gap:0 var(--pg-24);width:min(812px,100%)}#shift .card:has(.ways,table)>*{grid-column:1}#shift .card>.ways,#shift .card:has(.ways,table)>table{grid-column:2;grid-row:1/8;align-self:center;margin:0}#shift .card>.ways button{padding:var(--pg-6) var(--pg-16) var(--pg-8)}#shift .ways button span{font:var(--pg-note)}
#shift .card:has(.ways,table) h1{font:var(--pg-title);margin:var(--pg-4) 0 var(--pg-8)}#shift .card:has(.ways) p{font:var(--pg-note);margin-bottom:var(--pg-8)}#shift .card:has(table) p{font:var(--pg-note)}#shift .card:has(table) .advice{padding:var(--pg-8) var(--pg-16);margin:0}#shift .keys{gap:var(--pg-4) var(--pg-8);font:var(--pg-note);margin:0}#shift .card:has(.ways,table) .go{gap:var(--pg-8);margin-top:var(--pg-12);align-self:end}#shift .card:has(table) .go button{font:var(--pg-small);min-height:44px;padding-inline:var(--pg-16)}}
`
