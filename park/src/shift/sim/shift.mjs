// One shift as crew. Plain data, 60 steps a second, the same result every time for the same seed and inputs.
// step(dt,input) moves time. act(name,value) is what the player's hands do. guide() says what to do next and where.
import {makeRng} from '../../../../game/src/core/rng.js'
import {Ledger} from './stock-ledger.mjs'
import {walk,cartAt,dir,turn} from './walker.mjs'
import {RAMP,rampAngle,rampY} from './work-floor.mjs'

export const DEFAULTS={
 seed:1, length:720,
 pickFrom:'mixed',      // 'mixed': one line of every order from a public shelf, the rest from stock control. 'shelf' uses reserve as the backup. 'reserve' sends every pick to stock control.
 minReserve:3,          // smallest reserve per product at opening; the schedule averages 1.6, too thin for a shift
 clockIn:true, side:-1.1, // the day starts at the clock-in machine, this far to its side
 eye:1.62,             // metres from the floor to the player's eyes
 mode:'shift',         // 'practice' is one order and no clock
 overtime:110,         // seconds the shift may run on for guests who still wait
 patience:240, late:120, // a guest leaves after `patience` seconds; a handoff within `late` of pulling in is on time
}
const CREW=['Moss','Tikka','Orrin','Bell'], CREWSIDE=/^(WORK|CREW|BRIEF|HUSH|CAFE|PLAY|PERF)$/
const GUESTS=['Tavi','Brumm','Quenna','Ozzil','Nuvo','Lirr','Pim','Sorrel','Vekk','Jund','Ambra','Zeph','Orla','Dax','Mirro','Fenn','Uli','Kesh','Wren','Bodo','Issa','Hob','Yarrow','Tock']
const LETTERS='ACDEFHJKLMNPRTUVWXY'
export const LEVEL={0:'Station',1:'Loop',2:'Attic',B:'Underway',G:'Grin'}, DECK=LEVEL
/** Seconds a lift or stair takes. */
export const takes=(world,link,from,to)=>(link.kind==='lift'?2.4:1.6)+Math.abs(world.levels[to]-world.levels[from])*(link.kind==='lift'?.2:.35)
const CLASS={ambient:'Ambient',chilled:'Chilled',frozen:'Frozen'}
const over=o=>['done','missed','returned'].includes(o.state), ORDER=['frozen','chilled','ambient']
const near=(a,l,s,r)=>a.l===l&&!a.ramp&&Math.hypot(a.x-s[0],a.z-s[1])<=r
// verb and seconds for each word a plan job may use; any other word gets a plain two seconds
const WORK={fill:['Fill it',2.2],face:['Face it up',2],mop:['Mop',2.6],wind:['Wind it',3],tray:['Clear the trays',1.8],hand:['Hand it over',1.2],till:['Count the drawer',2.4],count:['Count',2.4],escort:['Show the way',1.6],fetch:['Fetch it',1.2],return:['Take it back',1.4],dirty:['Clear it away',2],valve:['Turn the valve',2.4],call:['Answer the call',1.8],scan:['Scan',.8],bench:['Sort the bench',2],pick:['Pick',1]}
// Jobs with their own small play. Any other word is a short wait.
const PLAY={mop:'strokes',wipe:'strokes',wind:'ring',valve:'ring',face:'nudge',fill:'nudge',return:'sort',dirty:'sort',tray:'sort',collect:'sort',till:'belt',pack:'pack'}
export const BINS=['▲ Teal','● Gold','■ Coral']
const HAND=1.35 // metres from the marked place to stand
/** A cart is long: with one you may call the lift from a little further back. */
export const CALL=cart=>cart?2.1:HAND
/** The same at a shelf: with the cart in front you still reach the product. */
export const ARM=(g,cart)=>g.reach||(g.line&&cart?1.9:HAND)

export class Shift{
 constructor(world,options={}){
   const o=this.options={...DEFAULTS,...options};this.world=world
   this.rng=makeRng(o.seed);this.ledger=new Ledger(world.addresses,o)
   this.by=new Map(world.addresses.map(a=>[a.key,a]))
   const s=world.of('start')[0]||world.of('carts')[0]
   this.me={l:s.l,x:s.stand[0],z:s.stand[1],y:world.levels[s.l],yaw:s.yaw||0,pitch:0,vx:0,vz:0,walked:0,ramp:null}
   // The day starts a few steps from the clock-in machine, to one side of it, with the hall in view.
   this.site=s;this.clocked=o.mode==='4471'||!world.of('start').length||!o.clockIn
   if(!this.clocked){const nx=s.stand[0]-s.x,nz=s.stand[1]-s.z,k=Math.hypot(nx,nz)||1,q=world.nav[s.l].easy(s.x+nx/k*3.5-nz/k*o.side,s.z+nz/k*3.5+nx/k*o.side,1);if(q){this.me.x=q[0];this.me.z=q[1]}this.me.yaw=Math.atan2(s.x-this.me.x,s.z-this.me.z)-Math.sign(o.side)*.24}
   const c=world.of('carts').slice().sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0]
   this.cart={l:c.l,x:c.x,z:c.z,stand:c.stand,yaw:Math.PI,held:false,totes:[null,null,null,null]}
   this.t=0;this.n=0;this.orders=[];this.cars=[];this.tasks=[];this.events=[];this.done=false
   this.hand=null;this.choice=null;this.busy=null;this.ride=null;this.job=null;this.pinned=null;this.line=null
   this.bins=world.of('bin').map((b,i)=>({...b,fill:.15+.55*this.rng.next(),rate:.0006+.0005*this.rng.next()}))
   this.power=[];this.lights=new Map();this.mess=0;this.no=4473
   this.stats={onTime:0,late:0,missed:0,lines:0,right:0,slips:0,scans:0,refills:0,cleaned:0,helped:0,cartons:0,trips:0,power:0}
   this.schedule();this.think()
 }
 /** Nothing runs before this: no clock, no orders. */
 clockIn(){
   this.clocked=true;this.say('Good morning','morning')
   if(this.options.mode==='practice')return void this.order(this.options.pickFrom==='mixed'?3:2,true)
   for(const k of this.dusk||[])this.light(k,1,this.site.stand)
 }
 /** The all-lands lever: the park comes up land by land, nearest first. One land stays dark, and somebody has to go. */
 wake(){
   const b=this.lever,up=this.world.of('power').filter(p=>p!==this.spare).sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)+(p.l===b.l?0:30)-Math.hypot(q.x-b.x,q.z-b.z)-(q.l===b.l?0:30))
   up.forEach((p,i)=>this.agenda.push([this.t+.5+i*.8,()=>this.flip(p,1)]));this.agenda.sort((a,b)=>a[0]-b[0])
 }
 say(text,tone='info',extra){this.events.push({text,tone,...extra})}
 // ---------------------------------------------------------------- the day
 schedule(){
   if(this.options.mode==='practice'){this.agenda=[];this.waves=[];return this.clocked?void this.order(this.options.pickFrom==='mixed'?3:2,true):undefined}
   const T=this.options.length/720,q=this.agenda=[],at=(t,f)=>q.push([t*T,f])
   // Before the doors open only the crew side has light. The first land is the player's, the rest of the crew do theirs.
   const lands=this.world.of('power'),near=lands.slice().sort((a,b)=>this.far(a)-this.far(b)),mine=near[0],spare=near.slice(1).filter(s=>s.l!=='G').at(this.rng.int(0,1))
   this.light('all',0,null,true);for(const [k,r] of Object.entries(this.world.rooms))if(CREWSIDE.test(r.p)||r.level==='B')this.light(k,1,null,true);this.light('underB',1,null,true)
   this.spare=spare;const lever=this.lever=this.world.of('task').find(s=>s.word==='power'&&s.land==='all')
   if(lever){
     if(!this.clocked){this.dusk=Object.entries(this.world.rooms).filter(([,r])=>r.level==='0'&&CREWSIDE.test(r.p)).map(([k])=>k).concat('crew0');for(const k of this.dusk)this.light(k,.55,null,true)}
     at(.6,()=>this.task({type:'power',site:lever,why:'all',step:0,title:'Wake the park'}))
   }else{if(mine)at(1,()=>this.switchOn(mine,'open'));near.filter(s=>s!==mine&&s!==spare).forEach((s,i)=>at(16+i*9,()=>this.flip(s,1,true)))}
   if(spare)at(58,()=>this.switchOn(spare,'open'))
   // Orders come in waves from one part of the park, so one walk fills several totes. The next one waits until the cart is free.
   const wave=(from,n,temp='')=>({from:from*T,n,temp})
   this.waves=[wave(8,2),wave(70,3),wave(140,3),wave(210,3),wave(290,3,'chilled'),wave(370,3),wave(440,3,'frozen'),wave(500,3),wave(560,2)]
   const odd=this.options.rare??(this.rng.next()*3|0),grin=lands.find(s=>s.l==='G') // two rare evenings, never both
   at(292,()=>this.change());at(425,()=>this.change())
   for(const t of [350,510])at(t,()=>this.returned())
   if(odd===1&&spare)at(280,()=>this.cut(this.rng.pick(near.filter(s=>s.l!=='G'))))
   if(odd===2&&grin)at(556,()=>this.lastOrder(grin))
   // Closing. Lands go down to their cases behind the last guests, then out. The player closes one of them.
   const last=near.slice().reverse().filter(s=>s!==mine)
   last.forEach((s,i)=>at(636+i*7,()=>s===spare?this.switchOn(s,'close'):this.flip(s,.25,true)));if(mine)at(690,()=>this.flip(mine,.25,true))
   at(704,()=>{for(const s of near)if(s!==mine)this.flip(s,0);const c=this.world.of('department').find(d=>d.l==='0');if(c){this.light(c.tag,1);this.cleaning=c}})
   for(const t of [130,385])at(t,()=>this.delivery())
   for(const t of [210,370,540])at(t,()=>this.spill())
   for(const t of [150,320,480])at(t,()=>this.lost())
   for(let t=80;t<600;t+=48)at(t,()=>this.chore())
   for(let t=20;t<700;t+=11)at(t,()=>this.shopper())
   q.sort((a,b)=>a[0]-b[0])
 }
 get phase(){if(this.options.mode==='practice')return 'Practice';const p=this.t/this.options.length;return p<.1?'Opening':p<.34?'Morning':p<.57?'Afternoon':p<.78?'Rush':p<.87?'Evening':'Closing'}
 /** Time of day, 0 to 24. The shift is one working day: in before sunrise, out after dark. */
 get hour(){return this.options.mode==='practice'?10:5.5+16*Math.min(1,this.t/this.options.length)}
 // ---------------------------------------------------------------- lights
 light(key,value,from,now){this.lights.set(key,value);this.power.push({key,value,from,now})}
 flip(s,v,said){if(this.lights.get(s.key)===v)return;this.light(s.key,v,s.stand);if(said)this.say(`${this.rng.pick(CREW)} ${v===1?'opens':'closes'} ${s.name}`,'crew')}
 switchOn(s,why){this.task({type:'power',site:s,why,step:0,title:why==='open'?`Open ${s.name}`:why==='close'?`Close ${s.name}`:`Reset the lights in ${s.name}`})}
 cut(s){this.light(s.key,0,null,true);this.out=s;this.say(`The lights are out in ${s.name}`,'warn');this.switchOn(s,'cut')}
 /** One last order, from a theatre that has already gone dark. */
 lastOrder(s){
   if((this.lap||0)>170||this.orders.filter(o=>o.state==='carted'||o.state==='waiting').length>1){this.flip(s,0);return}
   this.flip(s,0);this.order(1,false,'','G');const o=this.orders.at(-1);if(!o||this.by.get(o.lines[0].key).l!=='G')return
   o.due=Math.min(this.t+110,this.options.length-40);o.late=true;this.late=o;this.say('The last order is in the Grin Theatre. Your flashlight is on','warn')
 }
 /** Units on the shelf that no open order is counting on. */
 loose(a){let n=this.ledger.shelf(a.key);for(const o of this.orders)if(o.state==='waiting'||o.state==='carted')for(const l of o.lines)if(l.key===a.key&&!l.dropped)n-=l.qty-l.got;return n}
 /** The next wave, once the cart is free for it. */
 surge(){
   const w=this.waves?.[0],busy=this.orders.filter(o=>o.state==='waiting'||o.state==='carted').length
   if(!w||this.t<w.from||busy)return
   this.waves.shift();if(this.late&&!over(this.late))return
   const from=this.orders.length,near=this.waves.length%3!==0
   // One place to start from. Far lands come up now and then, and then with a full cart.
   const {rng,ledger}=this,free=this.world.addresses.filter(a=>a.l!=='G'&&ledger.free(a.key)>0&&this.loose(a)>0&&a.zone!==this.zone&&(!w.temp||a.temp===w.temp)),ok=near?free.filter(a=>this.far(a)<101):free,a=rng.pick(ok.length?ok:free)
   // Never one that this pair of hands cannot finish: the last walks say how quick they are.
   if(!a||this.t+Math.max(95+this.far(a)*.8,(this.lap||0)*(.5+this.far(a)/180)+50)>this.options.length)return
   this.began=this.t
   this.zone=a.zone;const n=(this.lap||0)>(this.t>this.options.length*.6?135:175)?2:w.n;for(let i=0;i<n;i++)this.order(rng.pick(this.options.pickFrom==='mixed'?[3,3,3,4]:[2,2,3,3]),false,i?'':w.temp,null,a)
   // They share the walk, so each may take as long as the whole cart needs. Guests come one after another.
   const mine=this.orders.slice(from),units=mine.reduce((s,o)=>s+o.lines.reduce((s,l)=>s+l.qty,0),0)
   mine.forEach((o,i)=>o.due=Math.min(this.t+Math.max(95+12*units+this.far(a),(this.lap||0)*1.25)+i*5,this.options.length-20+i*5))
 }
 order(want,easy,temp,only,by){
   const {rng,world,ledger}=this,open=this.orders.filter(o=>!over(o)&&o.state!=='staged'&&!o.bay)
   // The other pickers take what this player has no room for.
   if(!only&&!by&&(open.length>=3||this.cars.filter(c=>c.state==='in').length>=2&&open.length>=2)){this.say(`${rng.pick(CREW)} takes the next order`,'crew');return}
   const free=world.addresses.filter(a=>ledger.free(a.key)>0&&(this.options.mode!=='practice'||ledger.shelf(a.key)>1)),cold=temp?free.filter(a=>a.temp===temp):[],all=cold.length?cold:free,deck=only||(easy||rng.next()<.62?'0':rng.pick(['1','1','2','G'])),close=r=>all.filter(a=>a.l===by.l&&Math.hypot(a.x-by.x,a.z-by.z)<r&&this.loose(a)>0),some=by?close(14).length>4?close(14):close(26):all.filter(a=>a.l===deck),ok=some.length?some:all
   if(!ok.length)return
   const first=easy?ok.slice().sort((a,b)=>this.far(a)-this.far(b))[rng.int(0,Math.min(18,ok.length-1))]:rng.pick(ok)
   const n=want||rng.pick(temp?[2,3,3]:[1,2,2,2,3,3,4]),lines=[{key:first.key,qty:rng.next()<.18&&ledger.free(first.key)>1&&(!by||this.loose(first)>1)?2:1}]
   const more=(temp?free.filter(a=>!by||this.loose(a)>0):ok).filter(a=>a.l===first.l&&(a.temp===first.temp||temp&&a.temp==='ambient')&&a.key!==first.key&&Math.hypot(a.x-first.x,a.z-first.z)<(by?26:45))
   if(temp&&n>1){const near=more.filter(a=>a.temp!==first.temp).sort((a,b)=>Math.hypot(a.x-first.x,a.z-first.z)-Math.hypot(b.x-first.x,b.z-first.z)).slice(0,8);if(near.length)lines.push({key:rng.pick(near).key,qty:1})}
   while(lines.length<n&&more.length){const [a]=more.splice(rng.int(0,more.length-1),1);if(!lines.some(l=>l.key===a.key))lines.push({key:a.key,qty:1})}
   for(const l of lines){l.ask=l.key;l.got=0;l.slip=false;l.from=this.options.pickFrom}
   if(this.options.pickFrom==='mixed')this.split(lines)
   for(const l of lines)ledger.commit(l.key,l.qty)
   const units=lines.reduce((s,l)=>s+l.qty,0),lead=125+26*units+this.far(first)*.85
   const used=new Set(this.orders.map(o=>o.code));let code;do code=[0,0,0].map(()=>LETTERS[rng.int(0,LETTERS.length-1)]).join('');while(used.has(code))
   const o={no:this.no++,guest:GUESTS[this.orders.length%GUESTS.length],code,temp:first.temp,lines,made:this.t,due:this.options.mode==='practice'?Infinity:Math.min(this.t+lead,this.options.length-70),state:'waiting',tote:-1,bay:null,parts:[]}
   if(this.options.mode==='shift'&&!only){ // most guests drive up, some collect at the counter, and once in a while nobody comes
     if(world.of('counter').length&&this.orders.length%9===4)o.counter=true
     else if(!this.ghost&&this.orders.length>=3&&this.t<this.options.length*.5&&rng.next()<.4)this.ghost=o
   }
   this.orders.push(o);this.say(`New order. ${o.guest}, ${units} item${units>1?'s':''}${o.due<Infinity?`, due ${this.clock(o.due)}`:''}`,'order',{order:o})
   // Join the trip under way only if nobody on it is in a hurry.
   if(this.cart.held&&this.picking()&&!this.trip.some(q=>q.due-this.t<125))this.load()
 }
 /** Units in stock control that no open order is counting on. */
 stocked(key){let n=this.by.get(key).lane?this.ledger.of(key).reserve:0;for(const o of this.orders)if(o.state==='waiting'||o.state==='carted')for(const l of o.lines)if(l.key===key&&l.from==='reserve'&&!l.dropped)n-=l.qty-l.got;return n}
 /** Orders come from stock control. The line it holds least of comes from the public shelf, so every order walks the park. */
 split(lines){
   const left=l=>this.stocked(l.key)-l.qty,fits=lines.filter(l=>this.loose(this.by.get(l.key))>=l.qty),shelf=(fits.length?fits:lines).slice().sort((a,b)=>left(a)-left(b))[0]
   for(const l of lines)l.from=l!==shelf&&left(l)>=0?'reserve':'shelf'
 }
 /** A guest changes their mind: one more thing, or one thing less. Only while there is time to act on it. */
 change(){
   const {rng,ledger}=this,o=this.orders.find(o=>!o.changed&&o.state==='carted'&&o.lines.some(l=>l.got<l.qty&&l.from!=='reserve'&&this.by.get(l.key).l===this.me.l));if(!o||o.due-this.t<70)return
   o.changed=true
   const drop=o.lines.length>1&&o.lines.find(l=>!l.got&&!l.dropped&&this.line?.line!==l&&this.hand?.line!==l&&(this.options.pickFrom!=='mixed'||l.from==='reserve'))
   if(drop&&rng.next()<.35){ledger.release(drop.key,drop.qty);o.lines.splice(o.lines.indexOf(drop),1);this.say(`${o.guest} no longer wants ${this.by.get(drop.key).name}`,'order',{order:o})}
   else{
     const f=this.by.get(o.lines[0].key),a=this.world.addresses.filter(a=>a.l===f.l&&a.temp===o.temp&&ledger.free(a.key)>0&&!o.lines.some(l=>l.key===a.key)).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0]
     if(!a||o.lines.length>3)return
     ledger.commit(a.key,1);o.lines.push({key:a.key,ask:a.key,qty:1,got:0,slip:false,from:this.options.pickFrom==='mixed'?this.stocked(a.key)>0?'reserve':'shelf':this.options.pickFrom});o.due=Math.min(o.due+30,this.options.length-70)
     this.say(`${o.guest} adds ${a.name}`,'order',{order:o})
   }
   this.g=null
 }
 returned(){
   const b=this.world.of('bench')[0],a=this.rng.pick(this.world.addresses.filter(a=>a.temp==='ambient'));if(!b||!a)return
   this.task({type:'return',site:b,key:a.key,opened:this.rng.next()<.5,step:0,title:`Check a returned ${a.name}`})
 }
 /** Metres to push a cart from the packing bench, lifts counted. One field per level, kept for the shift. */
 far(a){
   const b=this.world.of('bench')[0],r=this.base??=this.world.routes.to({l:b.l,x:b.stand[0],z:b.stand[1]},true)
   const d=this.world.routes.cost(this.world.routes.level(r,a.l,true),a.l,a.stand);return d<Infinity?d:150
 }
 shopper(){
   const rows=this.world.addresses.filter(a=>this.ledger.shelf(a.key)>0),a=rows.length&&this.rng.pick(rows)
   // Never sell the last unit an order is counting on.
   if(a&&this.ledger.free(a.key)>0&&this.loose(a)>0){this.ledger.sell(a.key);this.shorts()}
 }
 shorts(){
   if(this.t<90||this.closing||this.options.mode!=='shift')return
   const open=this.tasks.filter(t=>t.type==='refill');if(open.length>=2)return
   const a=this.world.addresses.find(a=>{const r=this.ledger.of(a.key);return a.lane&&r.front+r.behind===0&&r.reserve-Math.max(0,r.committed)>0&&!open.some(t=>t.key===a.key)&&!this.orders.some(o=>o.lines.some(l=>l.key===a.key&&l.got<l.qty))})
   if(a)this.task({type:'refill',key:a.key,step:0,title:`Refill ${a.name}`})
 }
 delivery(){
   const s=this.world.of('receive')[0];if(!s)return
   const low=this.world.addresses.filter(a=>a.lane).sort((a,b)=>this.ledger.of(a.key).reserve-this.ledger.of(b.key).reserve).slice(0,40),cartons=[]
   for(let i=0;i<4;i++){const [a]=low.splice(this.rng.int(0,low.length-1),1);cartons.push({key:a.key,n:this.rng.int(2,4),damaged:false})}
   cartons[this.rng.int(0,3)].damaged=true
   this.task({type:'delivery',site:s,cartons,step:0,title:'Scan the delivery'})
 }
 spill(){
   const d=this.world.of('department').filter(d=>d.l==='0'),s=d.length&&this.rng.pick(d)
   if(s)this.task({type:'spill',site:{...s,x:s.stand[0],z:s.stand[1],y:.05},step:0,title:`Mop a spill by ${s.name}`})
 }
/** A floor job the land builders wrote into the plan. */
 chore(){
   if(this.tasks.filter(t=>t.type==='chore'&&t.state==='open').length>=2)return
   const done=new Set(this.tasks.filter(t=>t.type==='chore').map(t=>t.site)),me=this.me
   const list=this.world.of('task').filter(s=>!done.has(s)&&s!==this.lever&&(!s.open||s.open())).sort((a,b)=>this.near2(a)-this.near2(b));if(!list.length)return
   // Every second job is a real gap or a crooked pack on a shelf nearby.
   const shelf=list.filter(s=>s.fix&&s.l===me.l),L=(this.turnabout=!this.turnabout)&&shelf.length?shelf:list
   const site=L[this.rng.int(0,Math.min(5,L.length-1))],w=WORK[site.word]||[]
   this.task({type:'chore',site,step:0,title:site.note||w[0]||'Lend a hand',verb:w[0]||'Do it',secs:w[1]||2})
 }
 lost(){
   const d=this.world.of('department'),here=this.rng.pick(d.filter(d=>d.l==='0'));if(!here)return
   const want=this.rng.pick(d.filter(q=>q!==here))
   this.task({type:'guest',site:{...here,y:1.4,x:here.stand[0],z:here.stand[1]},want,step:0,title:`Help a lost guest by ${here.name}`})
 }
 task(t){t.made=this.t;t.id=(this.tid=(this.tid||0)+1);t.state='open';this.tasks.push(t);this.say(t.title,'task',{task:t})}
 clock(t=this.t){if(this.options.mode==='practice')return 'No clock';const m=Math.floor(5.5*60+t/this.options.length*16*60),h=Math.floor(m/60);return `${(h+11)%12+1}:${String(m%60).padStart(2,'0')}`}
 get closing(){return this.t>this.options.length*.89}
 // ---------------------------------------------------------------- time
 step(dt,input={}){
   if(this.done)return
   this.n++;if(!this.clocked){if(input.yaw!=null)this.me.yaw=input.yaw;if(input.pitch!=null)this.me.pitch=input.pitch;walk(this.world,this.me,input,dt,false);return}
   this.t+=dt
   while(this.agenda.length&&this.agenda[0][0]<=this.t)this.agenda.shift()[1]()
   if(input.yaw!=null)this.me.yaw=input.yaw
   if(input.pitch!=null)this.me.pitch=input.pitch
   if(this.ride){
     if(this.t>=this.ride.until){
       const {link,to}=this.ride,s=link.stops[to],f=link.face[to];Object.assign(this.me,{l:to,x:s[0],z:s[1],y:this.world.levels[to],vx:0,vz:0,yaw:Math.atan2(-f[0],-f[1])})
       this.ride=null;this.say(LEVEL[to],'arrive')
     }
   }else if(this.toy){
     const q=this.toy;this.me.vx=this.me.vz=0
     // Side to side, by key, stick or a swing of the view, is one stroke each way.
     const d=turn(q.yaw,this.me.yaw);q.yaw=this.me.yaw;q.swing=Math.sign(d)===Math.sign(q.swing)?q.swing+d:d
     const way=Math.abs(input.x||0)>.4?Math.sign(input.x):Math.abs(q.swing)>.16?Math.sign(q.swing):0
     if(q.kind==='strokes'&&way&&way!==q.way){q.way=way;this.tap()}
     q.away=(input.z||q.kind!=='strokes'&&input.x)?(q.away||0)+dt:0;if(this.toy&&q.away>.5)this.toy=null
   }else if(this.busy){
     this.me.vx=this.me.vz=0
     if((input.x||input.z)&&this.t-this.busy.from>.35)this.busy=null
     else if(this.t>=this.busy.until){const f=this.busy.then;this.busy=null;f();this.think()}
   }else if(!this.choice||input.x||input.z){
     walk(this.world,this.me,input,dt,this.cart.held)
     if(this.choice&&!this.hand&&!near(this.me,this.choice.at.l,this.choice.at.stand,2.4))this.choice=null
   }
   if(this.cart.held){const c=cartAt(this.me);Object.assign(this.cart,{l:this.me.l,x:c.x,z:c.z,yaw:this.me.yaw+(this.me.swing||0),y:this.me.y})}
   // guests pull in when they said they would
   if(this.options.mode==='practice'){const o=this.orders[0];if(o?.state==='staged'&&o.due===Infinity)o.due=this.t+1}
   for(const o of this.orders)if(!o.bay&&this.t>=o.due&&!over(o)){
     if(o===this.ghost){ // held for a while, then it goes back on the shelf
       if(o.state==='staged'&&this.t-o.due>60&&!o.unclaimed){o.unclaimed=true;this.task({type:'unclaimed',site:this.stage(o.parts[0].temp),order:o,step:0,title:`${o.guest} never came. Put ${o.code} back into stock`})}
       continue
     }
     this.arrive(o)
   }
   for(const c of this.cars){
     if(c.state==='in'&&this.options.mode==='shift'&&this.t-c.at>this.options.patience){
       c.state='out';c.left=this.t;this.miss(c.order)
     }
     if(c.state==='out'&&this.t-c.left>6)c.state='gone'
   }
   for(const b of this.bins){
     b.fill=Math.min(1.3,b.fill+b.rate*dt)
     if(b.fill>.8&&!b.task&&!this.closing&&this.options.mode==='shift'){
       if(this.tasks.some(t=>t.type==='bin'&&t.state==='open')){b.fill=0;continue} // the rest of the crew have this one
       b.task=true;this.task({type:'bin',site:b,bin:b,step:0,title:`Empty the bin ${b.tag&&!/^\d*$/.test(b.tag)?'by '+b.tag:'on '+LEVEL[b.l]}`})}
     if(b.fill>=1)this.mess+=dt
   }
   for(const t of this.tasks)if(t.state==='open'){
     if(t.type==='spill')this.mess+=dt
     // Nobody works alone. What you leave long enough, someone else on the crew does.
     if(this.t-t.made>(t.type==='delivery'?200:t.type==='power'?t.why==='open'?t.site===this.world.of('power')[0]?60:70:t.why==='close'?45:80:130)&&!t.step&&this.job?.task!==t)this.other(t)
   }
   if(this.inboundAt&&this.t>this.inboundAt){this.inboundAt=0;const n=this.ledger.putAway();if(n)this.say(`${n} units put away in stock control`,'good')}
   if(this.n%30===0){this.surge();this.shorts();this.think()}
   // Nobody is sent away at the last minute: the shift runs on a little while a guest still waits for a bag.
   const open=this.orders.some(o=>!over(o)&&o!==this.ghost)
   if(this.t>=this.options.length&&open&&this.options.mode==='shift'&&!this.extra){this.extra=true;this.say('The doors are closed. See the last guests off','order')}
   if(this.t>=this.options.length+(open?this.options.overtime:0)){this.done=true;for(const o of this.orders)if(!over(o)){if(o===this.ghost)this.back(o);else this.miss(o,true)};this.say('Shift over','end')}
 }
 arrive(o){
   const free=this.world.of(o.counter?'counter':'bay').filter(b=>!this.cars.some(c=>c.bay===b&&(c.state==='in'||c.state==='out'&&this.t-c.left<3)));if(!free.length)return
   // Two who come together get bays side by side.
   const last=this.cars.at(-1),beside=last?.state==='in'&&this.t-last.at<20?last.bay:null
   const c={order:o,bay:beside&&!o.counter?free.sort((a,b)=>Math.hypot(a.x-beside.x,a.z-beside.z)-Math.hypot(b.x-beside.x,b.z-beside.z))[0]:this.rng.pick(free),at:this.t,state:'in',hue:this.cars.length};o.bay=c.bay;o.car=c;this.cars.push(c)
   this.say(`${o.guest} is ${o.counter?'at the counter':'in bay '+c.bay.tag}`,'car',{order:o})
 }
 miss(o,quiet){
   for(const l of o.lines){
     if(l.got){this.ledger.toReserve(l.key,l.got);l.back=l.got;l.got=0}
     const open=l.qty-(l.back||0)-(this.hand?.line===l?this.hand.n:0);if(open>0&&!l.dropped)this.ledger.release(l.key,open)
   }
   if(this.hand?.more?.includes(o))this.hand.more=this.hand.more.filter(q=>q!==o)
   if(this.hand?.order===o){const more=this.hand.more||[];if(this.hand.key&&this.hand.type==='item'){this.ledger.toReserve(this.hand.key,this.hand.n)}this.hand=null;this.choice=null;if(more.length)this.carry(more[0],more.slice(1))}
   if(o.tote>=0)this.cart.totes[o.tote]=null
   o.state='missed';this.stats.missed++;this.line=null
   if(!quiet)this.say(`${o.guest} could not wait and left`,'bad',{order:o})
   this.think()
 }
 /** Nobody came for it: every unit goes home to stock control. */
 back(o){for(const l of o.lines){if(l.got)this.ledger.toReserve(l.key,l.got);const open=l.qty-l.got-(this.hand?.line===l?this.hand.n:0);if(open>0&&!l.dropped)this.ledger.release(l.key,open);l.back=l.got}if(this.hand?.order===o){if(this.hand.type==='item')this.ledger.toReserve(this.hand.key,this.hand.n);this.hand=null;this.choice=null}if(o.tote>=0)this.cart.totes[o.tote]=null;o.state='returned'}
 // ---------------------------------------------------------------- what to do next
 picking(){return !this.cart.totes.some(o=>o&&o.state==='packed')&&!this.packing}
 get trip(){return this.cart.totes.filter(Boolean)}
 load(){
   for(const o of this.orders.filter(o=>o.state==='waiting').sort((a,b)=>a.due-b.due)){
     const i=this.cart.totes.indexOf(null);if(i<0)return
     o.tote=i;o.state='carted';this.cart.totes[i]=o
     this.say(`Tote ${i+1} is for ${o.guest}`,'order',{order:o})
   }
 }
 jobs(){
   if(!this.clocked)return [{id:'clock',type:'clock',title:'Clock in',score:0}]
   const out=[],me=this.me,t=this.trip,wait=this.orders.filter(o=>o.state==='waiting')
   if(t.length||wait.length){
     const all=t.length?t:wait,due=Math.min(...all.map(o=>o.due))
     out.push({id:'trip',type:'trip',title:t.length?`Orders on the cart: ${t.map(o=>o.guest).join(', ')}`:`${wait.length} order${wait.length>1?'s':''} to pick`,score:t.length?1:2,due})
   }
   for(const o of this.orders)if(o.bay&&(o.state==='staged'||o.state==='walking')){
     const w=this.t-o.car.at,busy=t.length&&this.picking()&&this.job?.id==='trip'&&this.line
     out.push({id:'o'+o.no,type:'handoff',order:o,title:o.counter?`Take ${o.guest}’s order to the counter`:`Walk ${o.guest}’s order to bay ${o.bay.tag}`,score:(busy&&w<40||t.some(o=>o.state==='packed')&&w<60?1.5:0)-w/1000,due:o.car.at+this.options.late})
   }
   // With guests' orders pressing, only a job right at hand is worth a stop.
   const calm=![...t,...wait].some(o=>o.due-this.t<100)
   const base={chore:2.5,spill:2.1,guest:2.1,return:2.45,unclaimed:2.2,power:2.3,delivery:2.4,refill:2.35,bin:2.7}
   for(const k of this.tasks)if(k.state==='open'){
     const s=this.placeOf(k),d=s.l===me.l?Math.hypot(s.x-me.x,s.z-me.z):99
     // Straight across a wall is not on the way.
     const beside=d<11&&(this.job?.id==='t'+k.id||(k.beside=k.beside?.at===this.n-this.n%30?k.beside:{at:this.n-this.n%30,d:this.walkTo(s)}).d<13)
     let score=base[k.type];if(k.step)score=-1;else if(k.type==='power'&&(this.t<30||k.why==='all'||k.why==='cut'&&d<60))score=.4;else if((beside&&d<(calm?11:3.5)||this.job?.id==='t'+k.id)&&['spill','guest','power','chore'].includes(k.type)&&!this.hand)score=.5 // on the way; once started, stay with it
     out.push({id:'t'+k.id,type:k.type,task:k,title:k.title,score:score+Math.min(d,99)/2000})
   }
   return out.sort((a,b)=>a.score-b.score)
 }
 placeOf(k){
   if(k.type==='refill')return k.step?this.by.get(k.key):this.by.get(k.key).lane
   if(k.type==='unclaimed'){const p=k.order.parts.find(p=>p.at==='shelf');return p?this.stage(p.temp):this.by.get(k.order.lines[0].key).lane||this.closest('bench')}
   if(k.type==='bin')return k.step?this.world.of('compactor')[0]:k.site
   return k.site
 }
 think(){
   if(this.hand||this.choice||this.busy||this.ride)return
   const list=this.jobs();let j
   if(this.pinned){j=list.find(q=>q.id===this.pinned);if(!j)this.pinned=null}
   const was=this.job&&list.find(q=>q.id===this.job.id)
   if(!j){j=list[0];if(was&&j&&was.score-j.score<.45)j=was}
   if(j?.id!==this.job?.id)this.line=null
   this.job=j||null
 }
 pin(id){if(this.hand||this.busy){this.say('Finish what is in your hands first','warn');return}this.pinned=id;this.choice=null;this.think()}
 /** Metres on foot, walls and lifts counted. A spot behind the wall beside you is far. */
 walkTo(s){const w=this.world.routes.from(this.world.routes.to({l:s.l,x:s.stand[0],z:s.stand[1]},this.cart.held),this.me,this.cart.held);const p=w.path?.[0];return w.dist<Infinity&&(!p||Math.hypot(p[0]-this.me.x,p[1]-this.me.z)<1)?w.dist:400}
 nextLine(){
   if(this.line&&this.line.order.state==='carted'&&this.line.line.got<this.line.line.qty&&!this.line.line.dropped)return this.line
   let best=null,bd=1e9
   for(const order of this.trip)if(order.state==='carted')for(const line of order.lines)if(line.got<line.qty&&!line.dropped){
     // Stock control is on the way back to the bench, so what comes from there waits until the shelves are done.
     const a=this.source(line),d=this.walkTo(a)+(a.l===this.me.l?0:25)+(line.from==='reserve'?200:0)
     if(d<bd){bd=d;best={order,line}}
   }
   return this.line=best
 }
 source(line){const a=this.by.get(line.key);return line.from==='reserve'&&a.lane?a.lane:a}
 /** The one next thing: {text, verb, at:{l,x,y,z,stand}, act}. */
 want(){
   const j=this.job,C=this.cart,name=k=>this.by.get(k).name
   if(!j){
     const o=this.orders.find(o=>o.state==='staged'&&!o.bay)
     const due=o||this.orders.find(o=>o.state==='staged'||o.state==='walking')
     return {text:due?`${due.guest} is on the way`:this.t<20&&this.options.mode==='shift'?this.stats.power?'The lights are coming up':'Good morning':'All caught up. Walk the floor.',idle:true,wait:!!o}
   }
   if(j.type==='clock')return {text:'Clock in',where:'Crew hall',verb:'Clock in',reach:2.9,at:{...this.site,y:1.45},act:()=>{this.job=null;this.clockIn()}}
   if(j.type==='trip'){
     if(!C.held){
       const st=this.world.nav[C.l].stand(C.x-Math.sin(C.yaw)*.8,C.z-Math.cos(C.yaw)*.8,1.8)||C.stand||[C.x,C.z]
       return {text:this.trip.length?'Go back to your cart':'Take a pick cart',verb:'Take the cart',at:{l:C.l,x:C.x,z:C.z,y:1.1,stand:C.stand||st},act:()=>this.grab()}
     }
     if(!this.trip.length)return {text:'Load the waiting orders',verb:'Load',at:{l:this.me.l,x:this.me.x,z:this.me.z,y:1,stand:[this.me.x,this.me.z]},act:()=>this.load()}
     if(this.hand?.type==='item'){const o=this.hand.order;return {text:`Put it in tote ${o.tote+1} for ${o.guest}`,choose:true}}
     const p=this.nextLine()
     if(p){
       const a=this.by.get(p.line.key),s=this.source(p.line),n=p.line.qty-p.line.got,res=s!==a
       const mixed=this.options.pickFrom==='mixed',why=res?mixed?'Online orders come from stock control.':'':mixed?a.lane?'Stock control has the fewest of this. Take it from the shelf.':'Stock control has none. Take it from the shelf.':''
       return {text:`Pick ${n>1?n+' × ':''}${a.name}`,why,where:res?`Stock control, lane ${s.label}`:this.world.rooms[a.zone]?.name||'Pantry Row',verb:'Scan',at:s,line:p,act:()=>this.scan(p,s,res)}
     }
     const pack=this.trip.find(o=>o.state==='carted')
     if(pack){
       const b=this.closest('bench');this.packing=true
       return {text:!pack.lines.some(l=>l.got&&this.by.get(l.key).temp!=='ambient')?`Pack and label ${pack.guest}’s order`:`Pack ${pack.guest}’s order with ice and label it`,where:'Packing bench',verb:'Pack',at:b,act:()=>this.play('pack','Packing',Math.min(4,pack.lines.filter(l=>l.got).length)+2,()=>{pack.state='packed';pack.parts=ORDER.filter(t=>pack.lines.some(l=>l.got&&this.by.get(l.key).temp===t)).map(temp=>({temp,at:'cart'}));if(!pack.parts.length)pack.parts=[{temp:'ambient',at:'cart'}];this.say(`Label ${pack.code} printed for ${pack.guest}`,'good')})}
     }
     const st=this.trip.find(o=>o.state==='packed'),part=st.parts.find(p=>p.at==='cart'),s=this.stage(part.temp)
     return {text:`Stage ${st.guest}’s ${st.parts.length>1?part.temp+' part':'order'} in ${CLASS[part.temp]}`,where:'Staging',verb:'Put on the shelf',at:s,act:()=>this.shelve(st,part)}
   }
   if(j.type==='handoff'){
     const o=j.order
     const part=o.parts.find(p=>p.at==='shelf'),to=o.counter?'at the counter':`in bay ${o.bay.tag}`
     if(part)return {text:`Take ${o.guest}’s ${o.parts.length>1?part.temp+' part':'order'} ${o.code} from ${CLASS[part.temp]}`,where:'Staging',verb:'Take the order',at:this.stage(part.temp),act:()=>this.collect(o,part)}
     return {text:`Walk it to ${o.guest} ${to}`,where:o.counter?'Guest care':'Drive up',verb:'Check the code',at:o.bay,act:()=>this.code(o)}
   }
   const k=j.task,at=this.placeOf(k)
   if(k.type==='refill')return k.step
     ?{text:`Fill the shelf with ${name(k.key)}`,where:this.world.rooms[at.zone]?.name,verb:'Fill the shelf',at,act:()=>this.work(1.6,'Filling',()=>{this.ledger.toShelf(k.key,this.hand.n);this.hand=null;this.stats.refills++;this.finish(k,`${name(k.key)} is full again`)})}
     :{text:`Get a box of ${name(k.key)} from reserve ${at.label}`,where:'Stock control',verb:'Take the box',at,act:()=>this.work(.8,'Taking the box',()=>{
        const r=this.ledger.of(k.key),n=this.ledger.fromReserve(k.key,Math.min(r.cap-r.front-r.behind,r.reserve))
        if(!n)return this.finish(k,'Nothing left in reserve','warn')
        this.park();this.hand={type:'box',key:k.key,n,task:k};k.step=1})}
   if(k.type==='unclaimed'){
     const o=k.order,part=o.parts.find(p=>p.at==='shelf')
     if(part)return {text:`Take ${o.guest}’s unclaimed order from ${CLASS[part.temp]}`,where:'Staging',verb:'Take the order',at,act:()=>{k.step=1;this.collect(o,part)}}
     return {text:`Put ${o.guest}’s order back into stock`,where:'Stock control',verb:'Put it back',at,act:()=>this.work(1.8,'Putting it back',()=>{this.back(o);this.hand=null;this.stats.returns=(this.stats.returns||0)+1;this.finish(k,'Back in stock')})}
   }
   if(k.type==='power'&&k.why==='all')return {text:k.title,where:'Power',verb:'Pull the lever',at,act:()=>this.work(.9,'Pulling the lever',()=>{this.wake();this.stats.power++;this.finish(k,'The park is waking up')})}
   if(k.type==='power')return {text:k.title,where:k.why==='cut'?'Power':LEVEL[at.l],verb:k.why==='close'?'Lights down':'Lights on',at,act:()=>this.work(.7,k.title,()=>{
     this.light(at.key,k.why==='close'?.25:1,at.stand);if(k.why==='cut')this.out=null;this.stats.power++;this.finish(k,k.why==='open'?`${at.name} is awake`:k.why==='cut'?`${at.name} has light again`:`${at.name} is closed`)})}
   if(k.type==='bin')return k.step
     ?{text:'Take the bag to the compactor',where:'Waste bay',verb:'Drop the bag in',at,act:()=>this.work(1,'Compacting',()=>{this.hand=null;this.stats.cleaned++;this.finish(k,'Waste bay done')})}
     :{text:k.title,verb:'Change the bag',at,act:()=>this.work(1.5,'Changing the bag',()=>{this.park();k.bin.fill=0;k.bin.task=false;k.step=1;this.hand={type:'bag',task:k}})}
   if(k.type==='spill')return {text:k.title,verb:'Mop',at,act:()=>this.play('mop','Mopping',2.6,()=>{this.stats.cleaned++;this.finish(k,'Floor is dry')})}
   if(k.type==='chore')return {text:k.title,where:this.world.rooms[at.room]?.name,verb:k.verb,at,act:()=>this.play(/(till|checkout)$/i.test(k.site.note||'')&&k.site.word==='scan'?'till':k.site.word,k.title,k.secs,()=>{this.stats.chores=(this.stats.chores||0)+1;k.site.fix?.();this.finish(k,'Done')})}
   if(k.type==='return')return {text:k.title,where:'Packing bench',verb:'Look it over',at,act:()=>{
     this.choice={title:`${name(k.key)}. ${k.opened?'The seal is torn and a piece is missing':'Still sealed, box is clean'}`,at,right:k.opened?'aside':'back',options:[{id:'back',label:'Back into stock'},{id:'aside',label:'Set aside'}],on:id=>{
       this.choice=null;const good=id==='back';this.ledger.receive(k.key,1,good);if(good===k.opened)this.slip(good?'That one was opened':'That one was fine to sell');if(good)this.inboundAt=this.t+25
       this.stats.returns=(this.stats.returns||0)+1;this.finish(k,good?'It goes back to reserve':'Set aside',good===k.opened?'warn':'good')}}}}
   if(k.type==='guest')return {text:k.title,verb:'Talk',at,act:()=>this.direct(k)}
   if(k.type==='delivery'){const c=k.cartons[k.step];return {text:`Scan carton ${k.step+1} of ${k.cartons.length}`,where:'Air freight',verb:'Scan the carton',at,act:()=>this.carton(k,c)}}
 }
 closest(kind){return this.world.of(kind).slice().sort((a,b)=>this.near2(a)-this.near2(b))[0]}
 near2(a){return Math.hypot(a.x-this.me.x,a.z-this.me.z)+(a.l===this.me.l?0:80)}
 stage(temp){return this.world.of('stage').find(s=>s.temp===temp)||this.world.of('stage')[0]}
 finish(k,text,tone='good'){k.state='done';this.job=null;this.pinned=null;this.say(text,tone);this.think()}
 /** Instruction, plus the way there: the line on this level and any lift to take. Cached for a quarter second. */
 guide(){
   const w=this.want(),me=this.me;if(this.choice||w.idle||w.choose)return {...w,choice:this.choice}
   const key=[w.at.l,...w.at.stand,this.cart.held,me.l,!!me.ramp].join()
   if(this.g&&this.g.key===key&&this.clocked&&this.t-this.g.t<.25&&!this.g.stale)return {...w,...this.g.way}
   let way
   if(me.ramp){
     const end=this.world.landings.slice().sort((a,b)=>Math.abs(a.s-me.ramp.s)-Math.abs(b.s-me.ramp.s)).find(l=>l.l===w.at.l)||this.world.landings.slice().sort((a,b)=>Math.abs(a.s-me.ramp.s)-Math.abs(b.s-me.ramp.s))[0]
     const path=[],n=Math.ceil(Math.abs(end.s-me.ramp.s)/.5),e=this.world.eye
     for(let i=0;i<=Math.min(n,60);i++){const s=me.ramp.s+(end.s-me.ramp.s)*i/(n||1),a=rampAngle(s);path.push([e.x+RAMP.mid*Math.cos(a),e.z+RAMP.mid*Math.sin(a),rampY(s)])}
     path.push([end.x,end.z,this.world.levels[end.l]]);way={path,dist:Math.abs(end.s-me.ramp.s),ramp:end}
   }else{
     const r=this.world.routes.to({l:w.at.l,x:w.at.stand[0],z:w.at.stand[1]},this.cart.held);way=this.world.routes.from(r,me,this.cart.held)
     if(!way.path.length||way.dist===Infinity)way.lost=true
   }
   this.g={key,t:this.t,way};return {...w,...way}
 }
 /** Another crew member does a job the player left. It counts for the park, not for the player. */
 other(t){
   t.state='other';const who=this.rng.pick(CREW)
   if(t.type==='bin'){t.bin.fill=0;t.bin.task=false}
   if(t.type==='power'&&t.why==='all')this.wake()
   else if(t.type==='power'){this.light(t.site.key,t.why==='close'?.25:1,t.site.stand);this.out=null}
   if(t.type==='unclaimed')this.back(t.order)
   if(t.type==='delivery'){for(const c of t.cartons)this.ledger.receive(c.key,c.n,!c.damaged);this.inboundAt=this.t+25}
   if(t.type==='refill'){const r=this.ledger.of(t.key),n=this.ledger.fromReserve(t.key,Math.min(Math.max(0,r.cap-r.front-r.behind),Math.max(0,r.reserve-r.committed)));if(n)this.ledger.toShelf(t.key,n)}
   this.say(`${who}: ${t.title}. Done`,'crew')
 }
 // ---------------------------------------------------------------- hands
 /** Angle between the player's gaze and the edge of a product, radians. Zero or less is dead on it. */
 off(a,range=2.7){
   const m=this.me;if(a.l!==m.l)return 9
   const [sx,sz]=dir(m.yaw),cp=Math.cos(m.pitch),x=a.x-m.x,y=a.y-this.options.eye,z=a.z-m.z,d=Math.hypot(x,y,z)
   return d>range?9:Math.acos(Math.min(1,(x*sx*cp+y*Math.sin(m.pitch)+z*sz*cp)/d))-Math.atan2(Math.max(a.w,a.h)/2,d)
 }
 aimed(){let best=null,ba=.42;for(const a of this.world.addresses){const o=this.off(a);if(o<ba){ba=o;best=a}}return best}
 act(what,value){
   if(this.done||this.ride||this.busy)return
   if(this.toy)return what==='choose'||what==='use'?this.tap(value,what==='use'):undefined
   if(what==='choose')return this.choose(value)
   if(what==='cart')return this.cart.held?this.park(true):this.grab()
   if(what!=='use')return
   if(this.choice){this.say(this.choice.hint||'Choose one first','warn');return}
   const g=this.guide(),me=this.me
   if(g.act&&near(me,g.at.l,g.at.stand,ARM(g,this.cart.held))){g.act();this.g=null;this.think();return}
   if(g.link&&near(me,me.l,g.link.stops[me.l],CALL(this.cart.held))&&!(this.cart.held&&g.link.kind==='stair'))return this.board(g.link,g.link.out)
   // Off the line: ride any lift, or pick up a cart you walked away from.
   const p=!me.ramp&&this.world.links.find(p=>p.stops[me.l]&&near(me,me.l,p.stops[me.l],CALL(this.cart.held))&&!(this.cart.held&&p.kind==='stair'))
   if(p){
     const to=Object.keys(p.stops).filter(l=>l!==me.l)
     if(to.length===1)return this.board(p,to[0])
     this.choice={title:p.kind==='lift'?'Which floor?':'Which way?',at:{l:me.l,stand:p.stops[me.l]},options:to.map(l=>({id:l,label:LEVEL[l]})),on:l=>{this.choice=null;this.board(p,l)}};return
   }
   if(!this.cart.held&&!this.hand&&near(me,this.cart.l,[this.cart.x,this.cart.z],1.6))return this.grab()
   if(this.elsewhere?.())return // a bin, a bench, a fountain
   if(g.at)this.say(g.at.l===me.l?'Follow the line on the floor':`That is on ${LEVEL[g.at.l]}. Follow the line to the lift`,'warn')
 }
 board(link,to){this.ride={link,from:this.me.l,to,at:this.t,until:this.t+takes(this.world,link,this.me.l,to)};this.say(`${link.kind==='lift'?'Lift':'Stairs'} to ${LEVEL[to]}`,'ride')}
 /** Start the small play of a job, or just take the time it needs. */
 play(word,label,secs,then){
   const kind=PLAY[word];if(!kind)return this.work(secs,label,then)
   this.toy={kind,label,then,got:0,need:kind==='pack'?secs:kind==='strokes'?5:kind==='belt'?20:3,beat:-1,from:this.t,yaw:this.me.yaw,swing:0,way:0,right:kind==='nudge'?0:kind==='sort'?this.rng.int(0,2):null,set:[false,false,false]};this.me.vx=this.me.vz=0
 }
 /** Where the pointer of the ring is, 0 to 1; the lit part is from .68 to .94. */
 get dial(){return this.toy?((this.t-this.toy.from)*(this.toy.kind==='belt'?1.25:.62))%1:0}
 tap(v,used){
   const q=this.toy;v=v==null?null:+v
   if(q.kind==='belt'){ // four guests, five things each; one scan for each thing that crosses the light
     const n=Math.floor((this.t-q.from)/.8),d=this.dial;if(n===q.beat)return;q.beat=n
     if(d<.52||d>.9){this.say('Wait for the light','tap');return}
     q.got++;this.stats.scans++;this.say('','beep');if(q.got%5===0&&q.got<q.need)this.say(`Guest ${q.got/5} is done. Next, please`,'good')
   }else if(q.kind==='ring')q.got+=this.dial>=.68&&this.dial<=.94?1:.34
   else if(q.kind==='nudge'){const i=used||v==null?q.set.indexOf(false):v;if(!(i>=0&&i<3)||q.set[i])return;q.set[i]=true;q.got++;q.right=q.set.indexOf(false)}
   else if(q.kind==='sort'){if(used||v==null){this.say('Press 1, 2 or 3 for the crate','warn');return}if(v!==q.right){this.slip('Other crate. Look at the shape');return}q.got++;q.right=(q.right+this.rng.int(1,2))%3}
   else q.got++
   if(q.kind!=='belt')this.say('','tap')
   if(q.got>=q.need-.01){this.toy=null;q.then();this.think()}
 }
 work(s,label,then){this.busy={label,from:this.t,until:this.t+s,then};this.me.vx=this.me.vz=0}
 grab(){
   const c=this.cart;if(this.hand){this.say('Your hands are full','warn');return}
   if(!near(this.me,c.l,[c.x,c.z],2)){this.say('Your cart is not here','warn');return}
   c.held=true;c.stand=null;if(!this.trip.length)this.stats.trips++
   this.packing=false;this.load();this.think()
 }
 park(said){
   if(!this.cart.held)return
   this.cart.held=false;this.cart.stand=[this.me.x,this.me.z];if(said)this.say('Cart parked','info')
 }
 slip(text,line){this.stats.slips++;if(line)line.slip=true;this.say(text,'bad')}
 scan(p,s,reserve){
   const {order,line}=p,L=this.ledger;this.stats.scans++
   if(!reserve){
     const a=this.aimed(),t=this.by.get(line.key);if(a&&a!==t&&this.off(t)>.3){this.stats.slips++;this.say(`That is ${a.name}. Look for ${this.by.get(line.key).name}`,'bad');return}
   }
   const need=line.qty-line.got,n=reserve?L.fromReserve(line.key,need):L.fromShelf(line.key,need)
   if(n){
     L.release(line.key,n);this.hand={type:'item',key:line.key,n,order,line}
     this.say(`${this.by.get(line.key).name}${n>1?' × '+n:''}`,'scan')
     this.choice={title:'Which tote?',hint:`Press ${order.tote+1} for tote ${order.tote+1}`,at:s,right:order.tote,
       options:this.cart.totes.map((o,i)=>({id:i,label:o?o.guest:'empty',off:!o})),on:i=>this.tote(i)}
     return
   }
   const res=L.of(line.key).reserve>0,opts=[]
   if(reserve&&this.options.pickFrom==='mixed'&&L.shelf(line.key)>0)opts.push({id:'shelf',label:'Take it from the shelf'})
   if(res&&!reserve)opts.push({id:'reserve',label:`Get it from reserve ${this.by.get(line.key).lane.label}`})
   if(this.offer(line))opts.push({id:'swap',label:`Offer ${this.by.get(this.offer(line)).name}`})
   opts.push({id:'drop',label:'Refund it'})
   this.say(reserve?'Reserve is empty too':'The shelf is empty','warn')
   this.choice={title:`No ${this.by.get(line.key).name} ${reserve?'in reserve':'on the shelf'}`,at:s,options:opts,right:opts[0].id,on:id=>{
     this.choice=null
     if(id==='reserve'||id==='shelf'){line.from=id;this.line=id==='shelf'?null:p}
     else if(id==='drop')this.drop(line)
     else{
       const sub=this.offer(line)
       if(this.rng.next()<.8){L.release(line.key,line.qty-line.got);L.commit(sub,line.qty-line.got);line.key=sub;line.from=this.options.pickFrom==='mixed'?'shelf':this.options.pickFrom;line.swapped=true;this.say(`${order.guest} says yes to ${this.by.get(sub).name}`,'good')}
       else if(res&&!reserve){line.from='reserve';this.say(`${order.guest} would rather wait. Try reserve`,'warn')}
       else{this.say(`${order.guest} said no thanks`,'warn');this.drop(line)}
     }
   }}
 }
 drop(line){this.ledger.release(line.key,line.qty-line.got);line.dropped=true;line.slip=true;this.line=null}
 offer(line){const a=this.by.get(line.key),b=this.world.addresses.find(b=>b.key!==a.key&&b.zone===a.zone&&b.l===a.l&&b.temp===a.temp&&this.ledger.shelf(b.key)>0&&this.ledger.free(b.key)>=line.qty);return b?.key}
 tote(i){
   const {order,line,n}=this.hand,o=this.cart.totes[i]
   if(o!==order){this.slip(o?`Tote ${i+1} is ${o.guest}’s. This is for ${order.guest}`:`Tote ${i+1} is empty. This is for ${order.guest}`,line);return}
   line.got+=n;this.hand=null;this.choice=null;if(line.got>=line.qty)this.line=null
   this.say(`In tote ${i+1}`,'good')
 }
 /** Each temperature has its own shelf. The order is ready once every part is on one. */
 shelve(o,part){
   part.at='shelf'
   if(o.parts.some(p=>p.at==='cart')){this.say(`${CLASS[part.temp]} part is on its shelf`,'good');return}
   const total=o.lines.filter(l=>l.got).length
   this.cart.totes[o.tote]=null;o.tote=-1
   if(!total){o.state='missed';this.stats.missed++;this.say(`Nothing left to hand over. ${o.guest} was refunded`,'warn')}
   else{o.state='staged';this.say(`${o.guest} is ready in ${o.parts.map(p=>CLASS[p.temp]).join(' and ')}`,'good')}
   if(this.trip.length)return
   this.packing=false;if(this.began)this.lap=Math.max(this.t-this.began,(this.lap||0)*.8)
   // Ready is ready: the message goes out and those guests pull in while you are still at the shelves.
   let i=0;for(const q of this.orders)if(q.state==='staged'&&!q.bay&&q!==this.ghost)q.due=Math.min(q.due,this.t+1.5+i++*.4)
 }
 collect(o,part){
   this.park();part.at='hand';const n=o.parts.filter(p=>p.at==='hand').length;this.hand={type:'order',order:o,n}
   if(n<o.parts.length)this.say(`${n} of ${o.parts.length} parts. The ${o.parts.find(p=>p.at==='shelf').temp} one is next`,'scan')
   else if(o.bay){
     o.state='walking'
     // Guests who wait for a bag from the same shelf are served on the same walk, three bags at most.
     for(const q of this.orders)if(!q.bay&&!q.counter&&q!==this.ghost&&q.state==='staged'&&q.due-this.t<25)this.arrive(q)
     const more=o.counter?[]:this.orders.filter(q=>q!==o&&q.bay&&!q.counter&&q.state==='staged'&&q.parts.length===1&&q.parts[0].at==='shelf'&&q.parts[0].temp===part.temp).slice(0,3-n)
     for(const q of more){q.parts[0].at='hand';q.state='walking'}
     this.hand.more=more;if(more.length)this.next(o.bay)
     const all=[this.hand.order,...this.hand.more];this.say(o.counter?`Counter, ${o.guest}`:all.map(q=>`Bay ${q.bay.tag}, ${q.guest}`).join(' · '),'info')
   }
 }
 /** Of the bags in the arms, the one for the nearest bay comes first. */
 next(){
   const all=[this.hand.order,...this.hand.more].sort((a,b)=>this.near2(a.bay)-this.near2(b.bay)),o=all.shift();this.carry(o,all)
 }
 carry(o,more){this.hand={type:'order',order:o,n:o.parts.length,more};this.job={id:'o'+o.no,type:'handoff',order:o};this.pinned=null;this.g=null}

 code(o){
   const wrong=o.tried||this.options.mode==='practice'?false:this.rng.next()<.18,shown=wrong?this.rng.pick(this.orders.filter(q=>q!==o).map(q=>q.code).concat('KVT')):o.code
   this.choice={title:`${o.guest} shows ${shown}. Your label says ${o.code}`,at:o.bay,right:wrong?'no':'yes',code:[shown,o.code],
     options:[{id:'yes',label:'They match. Hand it over'},{id:'no',label:'They do not match'}],on:id=>{
       this.choice=null
       if(id==='no'){o.tried=true;this.say(wrong?`Good catch. ${o.guest} opens the right order`:'Look again. The codes are the same',wrong?'good':'bad');if(!wrong)this.stats.slips++;return}
       if(wrong){for(const l of o.lines)l.slip=true;this.stats.slips++;this.say('Those codes were different','bad')}
       const more=this.hand.more||[];this.hand=null;o.state='done';o.handed=this.t;const c=o.car;c.state='out';c.left=this.t
       const ok=this.t-c.at<=this.options.late;this.stats[ok?'onTime':'late']++
       for(const l of o.lines)if(l.got)this.ledger.handOver(l.key,l.got)
       this.say(ok?`${o.guest} has the order, on time`:`${o.guest} has the order. A bit late`,ok?'good':'warn',{order:o});this.job=null;if(more.length){this.hand={order:more[0],more:more.slice(1)};this.next()}if(this.options.mode==='practice')this.done=true
     }}
 }
 direct(k){
   const {want,site}=k,tell=d=>{
     const up=this.world.levels[d.l]-this.world.levels[site.l],x=d.x-site.x,z=d.z-site.z
     const way=Math.abs(z)>Math.abs(x)*2?(z>0?'north':'south'):Math.abs(x)>Math.abs(z)*2?(x>0?'east':'west'):(z>0?'north ':'south ')+(x>0?'east':'west')
     return (d.l===site.l?'This floor, ':`${up>0?'Up':'Down'} to ${LEVEL[d.l]}, `)+way}
   const right=tell(want),pool=[...new Set(this.world.of('department').map(tell))].filter(s=>s!==right),opts=[right]
   while(opts.length<3&&pool.length)opts.push(...pool.splice(this.rng.int(0,pool.length-1),1))
   const at=this.rng.int(0,opts.length-1);[opts[0],opts[at]]=[opts[at],opts[0]]
   this.choice={title:`“Where is ${want.name}?”`,at:site,right:at,options:opts.map((label,id)=>({id,label})),on:id=>{
     this.choice=null;if(id===at){this.stats.helped++;this.finish(k,'The guest is on the way')}else{this.stats.slips++;this.finish(k,`${want.name} is the other way: ${right.toLowerCase()}`,'bad')}}}
 }
 carton(k,c){
   const a=this.by.get(c.key)
   this.choice={title:`${c.n} × ${a.name}. ${c.damaged?'One corner is crushed and wet':'Box is clean and sealed'}`,at:k.site,right:c.damaged?'aside':'ok',damaged:c.damaged,
     options:[{id:'ok',label:'Accept'},{id:'aside',label:'Set aside'}],on:id=>{
       this.choice=null;const good=id==='ok';this.ledger.receive(c.key,c.n,good);c.state=id
       if(good===c.damaged){this.stats.slips++;this.say(good?'That one was damaged':'That one was fine','bad')}else{this.stats.cartons++;this.say(good?'Accepted':'Set aside for returns','good')}
       if(++k.step>=k.cartons.length){this.inboundAt=this.t+25;this.finish(k,'Delivery scanned. It goes to reserve next')}
     }}
 }
 choose(id){
   const c=this.choice;if(!c)return
   const o=c.options.find((o,i)=>o.id===id||i===id&&!c.options.some(q=>q.id===id));if(!o||(o.off&&!this.hand))return
   c.on(o.id);this.g=null;this.think()
 }
 // ---------------------------------------------------------------- the end
 summary(){
   const s=this.stats,due=this.orders.filter(o=>['done','missed'].includes(o.state)&&!(o===this.ghost)),pct=(a,b)=>b?Math.round(100*a/b):100
   const lines=due.flatMap(o=>o.lines),right=due.filter(o=>o.state==='done').flatMap(o=>o.lines).filter(l=>!l.slip&&l.got>=l.qty)
   const shelves=this.world.addresses,full=shelves.filter(a=>this.ledger.shelf(a.key)>0)
   const sources=this.bins.length+1
   const clean=Math.max(0,Math.round(100*(1-this.mess/(sources*Math.max(1,this.t))))),score=Math.round(.45*pct(s.onTime,due.length)+.25*pct(right.length,lines.length)+.15*clean+.15*Math.min(100,14*(s.refills+s.helped+s.cleaned+(s.chores||0)+(s.returns||0)+s.power+s.cartons/4)))
   return {score,orders:due.length,handed:s.onTime+s.late,onTime:pct(s.onTime,due.length),rightItems:pct(right.length,lines.length),
     shelvesFilled:pct(full.length,shelves.length),refills:s.refills,clean:Math.max(0,Math.round(100*(1-this.mess/(sources*Math.max(1,this.t))))),
     metres:Math.round(this.me.walked),helped:s.helped,cartons:s.cartons,mode:this.options.mode,seconds:Math.round(this.t),power:s.power,chores:s.chores||0,returns:s.returns||0,slips:s.slips,missed:s.missed}
 }
}
export {turn}
