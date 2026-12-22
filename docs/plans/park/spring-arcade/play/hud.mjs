// The handheld and everything else on glass. Reads the shift, never changes it: taps go back through `on`.
import {LEVEL,BINS} from './sim/shift.mjs'
const CSS=`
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
#shift .top b{font:bold 22px Georgia,serif;letter-spacing:-.4px}
#shift .order{border-top:1px solid #fff2;padding:7px 0 5px;display:grid;grid-template-columns:28px 1fr auto;gap:0 8px;align-items:baseline}
#shift .order i{grid-row:1/4;font:bold 15px system-ui;width:26px;height:26px;border-radius:6px;display:grid;place-items:center;background:#fff2;align-self:start}
#shift .order.now i{background:#ffda85;color:#141e36}
#shift .order strong{font-weight:650}#shift .order .due{font-variant-numeric:tabular-nums;font-size:13px}
#shift .order .soon{background:#ff9f7a;color:#141e36;border-radius:4px;padding:0 5px;font-weight:700}
#shift .order ul{grid-column:2/4;margin:2px 0 0;padding:0;list-style:none;font-size:13px;color:#e9e4d6}
#shift .order li.got{color:#a2f8e5}#shift .order li.now{font-weight:700;color:#fff}
#shift .more{font-size:13px;color:#d9d5ca;border-top:1px solid #fff2;padding-top:6px}
#shift .do{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);width:min(560px,calc(100vw - 36px));padding:13px 18px 14px}
#shift .do .row{display:flex;gap:14px;align-items:center}
#shift .do h2{font:600 22px/1.2 Georgia,serif;letter-spacing:-.3px;margin:2px 0 0;text-wrap:balance}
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
#shift .ride.on{opacity:1}#shift .ride b{font:600 40px Georgia,serif}
#shift .ride.lift{opacity:1;background:none}#shift .ride.lift:before,#shift .ride.lift:after{content:"";position:absolute;top:0;bottom:0;width:50.2%;transition:transform .42s cubic-bezier(.5,.05,.3,1);background:repeating-linear-gradient(90deg,#26375c 0 15%,#1b2947 15% 15.8%,#2f4470 15.8% 16.4%)}
#shift .ride.lift:before{left:0;transform:translateX(-101%);border-right:3px solid #ffda85}#shift .ride.lift:after{right:0;transform:translateX(101%);border-left:3px solid #ffda85}
#shift .ride.lift.on:before,#shift .ride.lift.on:after{transform:none}
#shift .ride>div{position:relative;z-index:1}#shift .ride.lift>div{opacity:0;transition:opacity .15s;background:#0d1526;border:3px solid #ffda85;border-radius:14px;padding:14px 34px 16px;min-width:190px}#shift .ride.lift.on>div{opacity:1;transition-delay:.3s}
#shift .ride i{display:block;font:800 84px/1 system-ui;color:#ffda85;font-variant-numeric:tabular-nums}#shift .ride.lift b{font-size:24px}#shift .ride:not(.lift) i{display:none}
#shift .stamp{position:absolute;left:50%;top:38%;border:5px solid #a2f8e5;color:#a2f8e5;border-radius:12px;padding:8px 22px;font:800 38px system-ui;letter-spacing:2px;text-transform:uppercase;background:#142039d9;transform:translate(-50%,-50%) rotate(-7deg);animation:stamp 1.5s both}
#shift .stamp.calm{animation:none}@keyframes stamp{0%{transform:translate(-50%,-50%) rotate(-7deg) scale(2.3);opacity:0}14%{transform:translate(-50%,-50%) rotate(-7deg) scale(1);opacity:1}80%{opacity:1}100%{opacity:0}}
#shift .ways{display:grid;gap:9px;margin:4px 0 14px}#shift .ways button{display:grid;grid-template-columns:1fr auto;gap:2px 14px;text-align:left;background:#26385a;color:inherit;border:1px solid #fff4;border-radius:10px;padding:12px 16px;font:15px/1.35 system-ui;cursor:pointer}#shift .ways button:hover{background:#38507a}
#shift .ways b{font:700 18px system-ui}#shift .ways span{grid-column:1;color:#e9e4d6}#shift .ways em{grid-column:2;grid-row:1/3;align-self:center;font:600 13px system-ui;color:#a2f8e5}#shift .ways button.first{background:#ffda85;color:#141e36;border-color:#ffda85}#shift .ways button.first span,#shift .ways button.first em{color:#3a4258}
#shift .score{font:700 44px Georgia,serif;margin:0 12px 0 0}#shift .advice{border-left:4px solid #a2f8e5;padding:4px 0 4px 12px}
#shift .panel{position:absolute;inset:0;display:grid;place-items:center;background:#0b1223a8;pointer-events:auto;overflow:auto;padding:16px}
#shift .panel>div{padding:26px 30px;width:min(620px,100%)}#shift .panel h1{margin:2px 0 10px}#shift .panel p{margin:0 0 12px;max-width:56ch}
#shift .keys{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:6px 12px;margin:12px 0 18px;font-size:14px;align-items:baseline}#shift .keys kbd{margin:0;justify-self:start;white-space:nowrap}
#shift .go{display:flex;gap:8px;flex-wrap:wrap}#shift .go button{background:#26385a;color:inherit;border:1px solid #fff4;border-radius:8px;padding:12px 18px;font:650 15px system-ui;cursor:pointer}
#shift .go button.first{background:#ffda85;color:#141e36;border-color:#ffda85}
#shift table{border-collapse:collapse;width:100%;margin:4px 0 18px}#shift td{padding:7px 0;border-top:1px solid #fff2}#shift td:last-child{text-align:right;font:700 17px system-ui;font-variant-numeric:tabular-nums}
#shift .list{position:absolute;right:18px;top:64px;width:min(420px,calc(100vw - 36px));padding:14px;pointer-events:auto;max-height:calc(100vh - 220px);overflow:auto}
#shift .list canvas{width:100%;border-radius:8px;display:block;margin-bottom:10px;background:#0b1223}
#shift .list .opts button{padding:7px 10px;font-size:14px;min-height:38px}
#shift .pad{display:none}
#shift.touch .pad{display:block}#shift.touch .stick{position:absolute;left:22px;bottom:150px;width:120px;height:120px;border-radius:50%;border:2px solid #fff8;background:#14203977;pointer-events:auto;touch-action:none}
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
const el=(tag,cls,html='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;return e}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const mmss=t=>{const s=Math.max(0,Math.ceil(t));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
// Said the first two times a job comes up, then never again on this device.
const TIPS={'Take the cart':'Each tote holds one order.','Scan':'Face the glowing product and scan it.','Pack':'Packing prints the label with the guest’s code.','Put on the shelf':'Cold orders have their own shelves.','Take the order':'The guest is here. The cart can stay.','Check the code':'Compare the two codes before you hand it over.','Take the box':'Reserve stock fills an empty shelf.','Change the bag':'Then take it to the compactor.','Lights on':'The light runs out from your hand.','Lights down':'The cases keep a soft glow.','Put it back':'Everything goes back to reserve.','Load':'One order for each tote.','Ride':'The line carries on when you get out.','Scan the carton':'Set crushed or wet boxes aside.'}
export class Hud{
 constructor(on,touch){
   this.on=on;this.touch=touch
   if(!document.getElementById('shift-css')){const s=el('style');s.id='shift-css';s.textContent=CSS;document.head.append(s)}
   const r=this.root=el('div');r.id='shift';r.classList.toggle('touch',touch);r.hidden=true
   const add=(name,cls,html)=>{const e=this[name]=el('div',cls,html);r.append(e);return e}
   add('rideCard','ride','<div><span class="cap"></span><i></i><b></b></div>')
   add('dot','dot');add('hand','hand card');add('toasts','toasts');this.toasts.setAttribute('role','status')
   add('side','side','<button data-do="toggleView"><kbd>Tab</kbd>Map and jobs</button><button data-do="releaseMouse"><kbd>Esc</kbd>Pause</button>')
   add('list','list card','<div class="cap"></div><canvas></canvas><div class="opts"></div>');this.list.hidden=true
   add('pad','pad','<div class="stick"><i></i></div><button class="cartb" data-do="cart">Cart</button>')
   add('box','do card','<div class="row"><div class="arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2 20 21 12 16.5 4 21Z" fill="#141e36"/></svg></div><div class="main"><div class="cap"></div><h2></h2><p class="tip" hidden></p></div><button class="act" data-do="scan"></button></div><div class="codes" hidden></div><div class="opts"></div><div class="bar" hidden><div></div></div>')
   add('line','line');this.line.hidden=true
   add('panel','panel');this.panel.hidden=true
   r.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.blur();if(b.dataset.do)on.action(b.dataset.do);if(b.dataset.pick!=null)on.choose(+b.dataset.pick);if(b.dataset.job)on.pin(b.dataset.job)})
   this.memo={};try{this.seen=JSON.parse(localStorage.getItem('park.shift.tips'))||{}}catch{this.seen={}}
   document.body.append(r)
   if(touch)this.stick()
 }
 stick(){
   const s=this.pad.querySelector('.stick'),k=s.querySelector('i');let id=null
   const move=e=>{const b=s.getBoundingClientRect();let x=(e.clientX-b.x)/b.width*2-1,z=(e.clientY-b.y)/b.height*2-1;const n=Math.max(1,Math.hypot(x,z));x/=n;z/=n;k.style.transform=`translate(${x*36}px,${z*36}px)`;this.on.stick(x,z)}
   const end=()=>{id=null;k.style.transform='';this.on.stick(0,0)}
   s.onpointerdown=e=>{id=e.pointerId;s.setPointerCapture(id);move(e)};s.onpointermove=e=>{if(e.pointerId===id)move(e)};s.onpointerup=s.onpointercancel=end
 }
 set(node,key,html){if(this.memo[key]!==html){this.memo[key]=html;node.innerHTML=html;return true}}
 show(v){this.root.hidden=!v;document.body.classList.toggle('working',v)}
 screen(html){this.panel.hidden=!html;document.body.classList.toggle('paused',!!html);this.panel.innerHTML=html?`<div class="card">${html}</div>`:'';if(html)this.panel.querySelector('.first')?.focus({preventScroll:true})}
 intro(ready,best={}){
   const k=this.touch?[['Left stick','walk'],['Drag','look'],['Gold button','do the job'],['Cart','take or leave it']]
     :[['W A S D','walk'],['Mouse','look'],['E','do the job'],['1 – 4','choose'],['Shift','run'],['C','take or leave the cart'],['Tab','map and jobs'],['Esc','pause']]
   const way=(id,name,text,b)=>`<button data-do="start:${id}"${id==='shift'?' class="first"':''}${ready?'':' disabled'}><b>${name}</b><span>${text}</span><em>${b}</em></button>`
   this.screen(`<span class="cap">Wonder Wheel crew</span><h1>Work a shift</h1><p>Guests order ahead. You pick, pack, stage and hand over. The line on the floor always leads to the next job.</p><div class="ways">${way('shift','Shift','One working day in twelve minutes, lights on to lights off',best.shift!=null?'Best '+best.shift:'12 min')}${way('practice','Practice','One order, no clock, every step explained',best.practice!=null?'Best '+mmss(best.practice):'No clock')}${way('4471','Order 4471','Beat a guest to the last ◆ Flashfold',best['4471']!=null?'Best '+best['4471'].toFixed(1)+' s':'Race')}</div><div class="keys">${k.map(([a,b])=>`<kbd>${a}</kbd><span>${b}</span>`).join('')}</div><div class="go"><button data-do="leave">Back to the tour</button>${ready?'':'<span>Setting up…</span>'}</div>`)
 }
 stroll(on){this.rideCard.classList.remove('lift');this.root.classList.toggle('stroll',on);document.body.classList.toggle('strolling',on);this.line.hidden=!on;this.memo={}}
 /** The one line of a plain walk. */
 wander(s,{prompt,map,free}){
   const C=s.choice,b=(k,t,a,c='')=>`<button ${a} class="${c}"><kbd>${k}</kbd>${esc(t)}</button>`,said=s.events.length?(this.saidAt=performance.now(),this.said=s.events.splice(0).filter(e=>e.tone==='info').at(-1)?.text||''):performance.now()-(this.saidAt||0)<2600?this.said:''
   const R=s.ride
   this.set(this.line,'line',C?`<b>${esc(C.title)}</b>`+C.options.map((o,i)=>b(i+1,o.label,`data-pick="${i}"`,'go')).join('')
     :`<b>${esc(said||(s.aboard?'On the train':s.outside?'Outdoors':LEVEL[s.me.l]))}</b>`+(prompt&&!R?b('E',prompt,'data-do="scan"','go'):'')+(map?b('M','Map','data-do="mute"'):'')+b('P','Passport','data-do="passport"')+b('Esc','Stop walking','data-do="releaseMouse"'))
   this.dot.hidden=!free||!!R;this.dot.classList.toggle('on',!!prompt)
   this.riding(R,s)
 }
 /** Lift doors close, the floor counts, they open. Stairs and trains get a plain card. */
 riding(R,s){
   const C=this.rideCard,lift=R?!R.train&&R.link.kind==='lift':C.classList.contains('lift');if(R)C.classList.toggle('lift',lift);C.classList.toggle('on',!!R);if(!R)return
   this.set(C.querySelector('.cap'),'rc',R.train?'Train':lift?'Lift':'Stairs')
   if(!lift)return this.set(C.querySelector('b'),'rb',R.train?'Next stop':`${LEVEL[R.from]} to ${LEVEL[R.to]}`)
   const y=s.world.levels,at=R.at??R.until-2.6,f=Math.min(1,Math.max(0,((s.t??0)-at-.6)/Math.max(.2,R.until-at-1.1))),h=y[R.from]+(y[R.to]-y[R.from])*f,l=['B','0','1','2'].concat(R.from==='G'||R.to==='G'?['G']:[]).sort((a,b)=>Math.abs(y[a]-h)-Math.abs(y[b]-h))[0]
   this.set(C.querySelector('i'),'ri',l);this.set(C.querySelector('b'),'rb',LEVEL[l])
 }
 stamp(text,calm){const d=el('div','stamp'+(calm?' calm':''),esc(text));this.root.append(d);setTimeout(()=>d.remove(),1500)}
 pause(){this.screen('<span class="cap">Shift</span><h1>Paused</h1><div class="go"><button class="first" data-do="begin">Carry on</button><button data-do="restart">Start again</button><button data-do="choose">Other ways to play</button><button data-do="leave">Back to the tour</button></div>')}
 summary(s,{old,better}={}){
   this.root.querySelectorAll('.stamp').forEach(e=>e.remove())
   const again=(t='Again')=>`<div class="go"><button class="first" data-do="restart">${t}</button><button data-do="choose">Other ways to play</button><button data-do="leave">Back to the tour</button></div>`,rows=r=>`<table>${r.map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`
   if(s.mode==='4471'){const pb=better&&s.onTime?(old!=null?`Your best yet, ${(old-s.seconds).toFixed(1)} s quicker. `:'Your first time on the board. '):old!=null?`Your best is ${old.toFixed(1)} s. `:''
     return this.screen(`<span class="cap">Order 4471</span><h1>${s.reserve?'The guest got there first. The order still made it':'You beat the guest to it'}</h1><p><span class="score">${s.seconds.toFixed(1)} s</span>${pb}</p>${rows([['Last ◆ on the shelf',s.reserve?'Guest took it':'Yours'],['Shelf to bay clock',`${s.pickup.toFixed(1)} s of 30`],['Wrong scans',s.slips]])}<p class="advice">${s.reserve?'Run to the stand in a straight line. The ◆ is on the right.':s.slips?'Check the shape before you scan. ◆ is on the right, ● on the left.':'Turn for the drive up while you scan. The line is already there.'}</p>${again()}`)}
   if(s.mode==='practice')return this.screen(`<span class="cap">Practice</span><h1>That is the whole job</h1><p>You picked, packed, staged and handed over an order in ${mmss(s.seconds)}${s.slips?`, with ${s.slips} thing${s.slips>1?'s':''} to look at twice`:', without a slip'}.</p><p class="advice">On a shift you carry up to four orders at once. Each has its own tote, and the numbers match your keys.</p><div class="go"><button class="first" data-do="start:shift">Work a shift</button><button data-do="restart">Practise again</button><button data-do="leave">Back to the tour</button></div>`)
   const tip=s.missed?'Open the job list with Tab when two guests wait. The one who came first goes first.':s.rightItems<92?'If a shelf is empty, reserve usually has one. It beats a refund.':s.onTime<90?'Leave the cart by the staging shelves when a guest pulls in. Your hands are quicker.':s.clean<85?'Small spills sit near the line. Mop as you pass and the floor stays dry.':s.refills<1?'A refill between orders saves you a trip to reserve later.':'Load four orders before you set off. The line finds the shortest round.'
   const said=s.handed?`${s.handed} guest${s.handed>1?'s':''} went home with the right thing in their hands${s.helped?`, and ${s.helped} more found their way because of you`:''}.`:'It was a hard one. The park is still glad you came.'
   this.screen(`<span class="cap">The lights are down</span><h1>${s.score>=90?'A shift to remember':s.score>=75?'A strong shift':s.score>=55?'A good day’s work':'The park got through it'}</h1><p><span class="score">${s.score}</span>${better&&old!=null?`Your best yet, up from ${old}. `:old!=null?`Your best is ${old}. `:''}${said}</p>${rows([['Orders handed over',`${s.handed} of ${s.orders}`],['On time',s.onTime+'%'],['Right items',s.rightItems+'%'],['Clean floor',s.clean+'%'],['Jobs on the floor',s.chores+s.refills+s.returns+s.power+s.helped],['Distance walked',(s.metres/1000).toFixed(1)+' km']])}<p class="advice">${tip}</p>${again('Work another shift').replace('<button data-do="leave">','<button data-do="show">Watch the fireworks</button><button data-do="leave">')}`)
 }
 toast(text,tone){
   const d=el('div','t-'+tone,esc(text));this.toasts.append(d);while(this.toasts.children.length>3)this.toasts.firstChild.remove();setTimeout(()=>d.remove(),tone==='bad'||tone==='warn'?5200:3600)
 }
 /** Called every frame; writes to the page only when words change. */
 frame(s,g,near){
   const by=k=>s.by.get(k).name,now=g.line?.order||s.hand?.order,C=s.choice,B=s.busy
   const live=s.orders.filter(o=>!['done','missed','returned'].includes(o.state)).sort((a,b)=>(b.state==='carted')-(a.state==='carted')||a.due-b.due),show=live.slice(0,3)
   const line=l=>{const n=l.qty-l.got;return `<li class="${l.got>=l.qty?'got':g.line?.line===l?'now':''}">${l.dropped?'– ':l.got>=l.qty?'✓ ':''}${esc(by(l.key))}${l.qty>1?` × ${l.qty}`:''}${l.dropped?' (refunded)':''}</li>`}
   const what={waiting:'New',carted:'Picking',packed:'Packed',staged:'Staged',walking:'Walking out'}
   this.set(this.hand,'hand',`<div class="top"><b>${s.clock()}</b><span class="cap">${s.phase}</span></div>${show.map(o=>{
     const wait=o.bay?s.options.late-(s.t-o.car.at):o.due-s.t,free=s.options.mode==='practice',due=o.bay?`${o.counter?'Counter':'Bay '+o.bay.tag}${free?'':' '+(wait>0?mmss(wait):'late')}`:wait<Infinity&&!free?mmss(wait):''
     return `<div class="order${o===now?' now':''}"><i>${o.tote>=0?o.tote+1:'·'}</i><strong>${esc(o.guest)}</strong><span class="due ${wait<45&&!free?'soon':''}">${due}</span><ul>${o.state==='waiting'||o.state==='carted'?o.lines.map(line).join(''):`<li>${what[o.state]}, ${esc((o.parts.length?o.parts.map(p=>p.temp):[o.temp]).join(' and '))}</li>`}</ul></div>`}).join('')}${live.length>3?`<div class="more">${live.length-3} more waiting</div>`:''}${live.length?'':'<div class="more">No orders waiting</div>'}<div class="next"><span>Next</span>${esc(g.idle&&!g.wait?'Walk the floor':g.text||'')}</div>`)
   const opts=C?C.options.map((o,i)=>`<button data-pick="${i}" class="${o.off?'off':''}"><kbd>${i+1}</kbd>${esc(o.label)}</button>`).join(''):''
   const [,cap,h2]=[0,this.box.querySelector('.cap'),this.box.querySelector('h2')]
   const lift=g.link&&g.at&&g.link.stops[s.me.l]&&!C
   const place=C?'Choose':B||s.toy?'Working':lift?`${g.link.kind==='lift'?'Lift':'Stairs'} to ${LEVEL[g.link.out]}`:g.idle?LEVEL[s.me.l]:(g.where||LEVEL[g.at?.l]||'')
   const far=!C&&!B&&!s.toy&&g.dist>1.5&&g.dist<900?` · ${Math.round(g.dist)} m`:''
   this.set(cap,'cap',esc(place+far));this.set(h2,'h2',esc(C?C.title:B?B.label:s.toy?s.toy.label:g.text||''))
   const ob=this.box.querySelector('.opts');if(this.set(ob,'opts',opts))ob.className='opts'+(C?.options.length===4?' four':'')
   const cd=this.box.querySelector('.codes');cd.hidden=!C?.code;if(C?.code)this.set(cd,'codes',`<div><small>Guest shows</small>${C.code[0]}</div><div><small>Your label</small>${C.code[1]}</div>`)
   this.toy(s)
   const act=this.box.querySelector('.act'),verb=s.toy?'':C||B||!near?'':lift&&near==='link'?'Ride':g.verb||''
   this.set(act,'act',verb?`<kbd>E</kbd>${esc(verb)}`:'')
   const tip=lift?'Ride':g.verb,key=C||B?'':g.tip||tip&&TIPS[tip]||'',te=this.box.querySelector('.tip')
   if(tip!==this.tipFor){if(this.tipOn)try{localStorage.setItem('park.shift.tips',JSON.stringify(this.seen))}catch{};this.tipFor=tip;this.tipOn=!!key&&(s.options.mode==='practice'||(this.seen[tip]||0)<2);if(this.tipOn)this.seen[tip]=(this.seen[tip]||0)+1}
   te.hidden=!!s.toy||!(this.tipOn&&key);if(!te.hidden)this.set(te,'tip',esc(key))
   const bar=this.box.querySelector('.bar');bar.hidden=!B;if(B)bar.firstChild.style.width=100*(s.t-B.from)/(B.until-B.from)+'%'
   const ar=this.box.querySelector('.arrow');ar.hidden=!!(C||B||s.toy||g.idle||near||g.bearing==null);if(g.bearing!=null)ar.firstChild.style.transform=`rotate(${Math.round(g.bearing*57.3)}deg)`
   this.dot.classList.toggle('on',!!near);this.dot.hidden=!!C
   this.riding(s.ride,s)
   if(!this.list.hidden)this.map(s,g)
 }
 /** The small play of a floor job: strokes, a turning ring, three packs, or three crates. */
 toy(s){
   const q=s.toy,E=this.toyBox??=(()=>{const d=el('div','toy');this.box.append(d);return d})();E.hidden=!q;if(!q){this.memo.toy='';return}
   const how=this.touch?{strokes:'Swipe left and right',ring:'Tap in the bright part',nudge:'Tap each crooked pack',sort:'Tap the crate'}:{strokes:'A and D, or swing the mouse',ring:'E in the bright part',nudge:'1, 2, 3 push each pack straight',sort:'1, 2 or 3 for the crate'}
   if(q.kind==='strokes'){this.set(E,'toy',`<div class="rub"><b></b></div><span>${how.strokes}</span>`);const r=E.firstChild;r.style.setProperty('--p',100*q.got/q.need+'%');r.style.setProperty('--x',q.way>0?'174px':'8px')}
   else if(q.kind==='ring'){this.set(E,'toy',`<button data-do="scan" class="dial" style="border:0"><i></i></button><span></span>`);E.querySelector('i').style.transform=`rotate(${s.dial*360}deg)`;E.lastChild.textContent=`${how.ring} · ${Math.floor(q.got+.02)} of ${q.need}`}
   else if(q.kind==='belt'){this.set(E,'toy',`<button data-do="scan" class="belt"><u></u><i></i><i></i><i></i></button><span></span>`);E.querySelectorAll('i').forEach((e,i)=>{e.style.left=((s.dial+i-1)*50+14)+'%'});E.lastChild.textContent=`${this.touch?'Tap':'E'} in the light · guest ${Math.min(4,1+Math.floor(q.got/5))}/4 · ${q.got%5}/5`}
   else if(q.kind==='nudge')this.set(E,'toy',q.set.map((ok,i)=>`<button data-pick="${i}" class="${ok?'ok':'off'}">${i+1}</button>`).join('')+`<span>${how.nudge}</span>`)
   else this.set(E,'toy',`<strong style="font-size:22px">${BINS[q.right]}</strong>`+BINS.map((b,i)=>`<button data-pick="${i}">${i+1} ${b.split(' ')[0]}</button>`).join(''))
 }
 map(s,g){
   if(this.mapAt&&s.t-this.mapAt<.2&&s.t>=this.mapAt)return;this.mapAt=s.t
   const n=s.world.nav[s.me.l],c=this.list.querySelector('canvas'),x=c.getContext('2d')
   if(this.mapFor!==n){this.mapFor=n;c.width=n.w*2;c.height=n.h*2;const im=x.createImageData(n.w,n.h);for(let k=0;k<n.part.length;k++){const j=(n.h-1-Math.floor(k/n.w))*n.w+k%n.w,v=n.part[k]===n.main;im.data.set(v?[62,84,124,255]:[20,32,57,255],j*4)}const t=document.createElement('canvas');t.width=n.w;t.height=n.h;t.getContext('2d').putImageData(im,0,0);this.mapBase=t}
   const X=v=>(v-n.grid.x0)*8,Z=v=>c.height-(v-n.grid.z0)*8
   x.imageSmoothingEnabled=false;x.drawImage(this.mapBase,0,0,c.width,c.height)
   if(g.path?.length){x.strokeStyle='#a2f8e5';x.lineWidth=7;x.lineJoin='round';x.beginPath();g.path.forEach((p,i)=>x[i?'lineTo':'moveTo'](X(p[0]),Z(p[1])));x.stroke()}
   if(!s.cart.held&&s.cart.l===s.me.l){x.fillStyle='#fff8e8';x.fillRect(X(s.cart.x)-9,Z(s.cart.z)-9,18,18)}
   if(g.at?.l===s.me.l){x.fillStyle='#ffda85';x.beginPath();x.arc(X(g.at.x),Z(g.at.z),13,0,7);x.fill()}
   x.save();x.translate(X(s.me.x),Z(s.me.z));x.rotate(s.me.yaw);x.fillStyle='#ff9f7a';x.strokeStyle='#142039';x.lineWidth=3;x.beginPath();x.moveTo(0,-22);x.lineTo(14,16);x.lineTo(0,8);x.lineTo(-14,16);x.closePath();x.fill();x.stroke();x.restore()
   this.set(this.list.querySelector('.cap'),'lc',LEVEL[s.me.l])
   this.set(this.list.querySelector('.opts'),'lo',s.jobs().slice(0,6).map((j,i)=>`<button data-job="${j.id}" class="${j.id===s.job?.id?'pick':''}"><kbd>${i+1}</kbd>${esc(j.title)}</button>`).join(''))
 }
}
