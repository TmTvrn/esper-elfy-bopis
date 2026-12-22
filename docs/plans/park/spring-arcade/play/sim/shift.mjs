// One shift as crew. Plain data, 60 steps a second, the same result every time for the same seed and inputs.
// step(dt,input) moves time. act(name,value) is what the player's hands do. guide() says what to do next and where.
import {makeRng} from '../../../../../../game/src/core/rng.js'
import {Ledger} from './ledger.mjs'
import {walk,cartAt,dir,turn} from './walk.mjs'
import {RAMP,rampAngle,rampY} from './world.mjs'

export const DEFAULTS={
 seed:1, length:720,
 pickFrom:'shelf',      // 'shelf' uses reserve as the backup. 'reserve' sends every pick to stock control.
 minReserve:3,          // smallest reserve per product at opening; the schedule averages 1.6, too thin for a shift
 patience:240, late:120, // a guest leaves after `patience` seconds; a handoff within `late` of pulling in is on time
}
const GUESTS=['Tavi','Brumm','Quenna','Ozzil','Nuvo','Lirr','Pim','Sorrel','Vekk','Jund','Ambra','Zeph','Orla','Dax','Mirro','Fenn','Uli','Kesh','Wren','Bodo','Issa','Hob','Yarrow','Tock']
const LETTERS='ACDEFHJKLMNPRTUVWXY'
export const LEVEL={0:'Station',1:'Loop',2:'Attic',B:'Underway',G:'Grin'}, DECK=LEVEL
/** Seconds a lift or stair takes. */
export const takes=(world,link,from,to)=>(link.kind==='lift'?2.4:1.6)+Math.abs(world.levels[to]-world.levels[from])*(link.kind==='lift'?.2:.35)
const CLASS={ambient:'Ambient',chilled:'Chilled',frozen:'Frozen'}
const near=(a,l,s,r)=>a.l===l&&!a.ramp&&Math.hypot(a.x-s[0],a.z-s[1])<=r
// verb and seconds for each word a plan job may use; any other word gets a plain two seconds
const WORK={fill:['Fill it',2.2],face:['Face it up',2],mop:['Mop',2.6],wind:['Wind it',3],tray:['Clear the trays',1.8],hand:['Hand it over',1.2],till:['Count the till',2.4],count:['Count',2.4],escort:['Show the way',1.6],fetch:['Fetch it',1.2],return:['Take it back',1.4],dirty:['Clear it away',2],valve:['Turn the valve',2.4],call:['Answer the call',1.8],scan:['Scan',.8],bench:['Sort the bench',2],pick:['Pick',1]}
const HAND=1.35 // metres from the marked place to stand

export class Shift{
 constructor(world,options={}){
   const o=this.options={...DEFAULTS,...options};this.world=world
   this.rng=makeRng(o.seed);this.ledger=new Ledger(world.addresses,o)
   this.by=new Map(world.addresses.map(a=>[a.key,a]))
   const s=world.of('start')[0]||world.of('carts')[0]
   this.me={l:s.l,x:s.stand[0],z:s.stand[1],y:world.levels[s.l],yaw:s.yaw||0,pitch:0,vx:0,vz:0,walked:0,ramp:null}
   const c=world.of('carts').slice().sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0]
   this.cart={l:c.l,x:c.x,z:c.z,stand:c.stand,yaw:Math.PI,held:false,totes:[null,null,null,null]}
   this.t=0;this.n=0;this.orders=[];this.cars=[];this.tasks=[];this.events=[];this.done=false
   this.hand=null;this.choice=null;this.busy=null;this.ride=null;this.job=null;this.pinned=null;this.line=null
   this.bins=world.of('bin').map((b,i)=>({...b,fill:.25+.12*i,rate:.0010+.0002*this.rng.next()}))
   this.lit=new Set();this.mess=0;this.no=4473
   this.stats={onTime:0,late:0,missed:0,lines:0,right:0,slips:0,scans:0,refills:0,cleaned:0,helped:0,cartons:0,trips:0}
   this.schedule();this.think()
 }
 say(text,tone='info',extra){this.events.push({text,tone,...extra})}
 // ---------------------------------------------------------------- the day
 schedule(){
   const T=this.options.length/720,q=this.agenda=[],at=(t,f)=>q.push([t*T,f])
   at(0,()=>this.order(2,true));at(62,()=>this.order(1,true));at(150,()=>this.order());at(232,()=>this.order(2,true))
   for(const t of [285,318,360,410])at(t,()=>this.order(0,false,t===285?'chilled':t===360?'frozen':''))   // the rush, with a cold run in it
   at(262,()=>this.change());at(385,()=>this.change())
   for(const t of [340,500])at(t,()=>this.returned())
   at(525,()=>this.order(2,true))
   at(1,()=>this.departments('open',2))
   at(645,()=>this.departments('close',2))
   for(const t of [100,400])at(t,()=>this.delivery())
   for(const t of [210,370,540])at(t,()=>this.spill())
   for(const t of [150,320,480])at(t,()=>this.lost())
   for(let t=80;t<600;t+=48)at(t,()=>this.chore())
   for(let t=20;t<700;t+=11)at(t,()=>this.shopper())
   q.sort((a,b)=>a[0]-b[0])
 }
 get phase(){const p=this.t/this.options.length;return p<.16?'Opening':p<.38?'Steady':p<.68?'Rush':p<.88?'Easing off':'Closing'}
 order(want,easy,temp){
   const {rng,world,ledger}=this,open=this.orders.filter(o=>!['done','missed','staged'].includes(o.state)&&!o.bay)
   // The other pickers take what this player has no room for.
   if(open.length>=4||this.cars.filter(c=>c.state==='in').length>=2&&open.length>=2){this.say(`${rng.pick(['Moss','Tikka','Orrin','Bell'])} takes the next order`,'crew');return}
   const free=world.addresses.filter(a=>ledger.free(a.key)>0),cold=temp?free.filter(a=>a.temp===temp):[],all=cold.length?cold:free,deck=easy||rng.next()<.62?'0':rng.pick(['1','1','2','G']),some=all.filter(a=>a.l===deck),ok=some.length?some:all
   if(!ok.length)return
   const first=easy?ok.slice().sort((a,b)=>this.far(a)-this.far(b))[rng.int(0,Math.min(18,ok.length-1))]:rng.pick(ok)
   const n=want||rng.pick([1,2,2,2,3,3,4]),lines=[{key:first.key,qty:rng.next()<.18&&ledger.free(first.key)>1?2:1}]
   const more=ok.filter(a=>a.l===first.l&&a.temp===first.temp&&a.key!==first.key&&Math.hypot(a.x-first.x,a.z-first.z)<45)
   while(lines.length<n&&more.length){const [a]=more.splice(rng.int(0,more.length-1),1);lines.push({key:a.key,qty:1})}
   for(const l of lines){l.ask=l.key;l.got=0;l.slip=false;l.from=this.options.pickFrom;ledger.commit(l.key,l.qty)}
   const units=lines.reduce((s,l)=>s+l.qty,0),lead=125+26*units+this.far(first)*.85
   const used=new Set(this.orders.map(o=>o.code));let code;do code=[0,0,0].map(()=>LETTERS[rng.int(0,LETTERS.length-1)]).join('');while(used.has(code))
   const o={no:this.no++,guest:GUESTS[this.orders.length%GUESTS.length],code,temp:first.temp,lines,made:this.t,due:Math.min(this.t+lead,this.options.length-70),state:'waiting',tote:-1,bay:null}
   this.orders.push(o);this.say(`New order. ${o.guest}, ${units} item${units>1?'s':''}, due ${this.clock(o.due)}`,'order',{order:o})
   // Join the trip under way only if nobody on it is in a hurry.
   if(this.cart.held&&this.picking()&&!this.trip.some(q=>q.due-this.t<95))this.load()
 }
 /** A guest changes their mind: one more thing, or one thing less. Only while there is time to act on it. */
 change(){
   const {rng,ledger}=this,o=this.orders.find(o=>o.state==='carted'||o.state==='waiting');if(!o||o.due-this.t<70)return
   const drop=o.lines.length>1&&o.lines.find(l=>!l.got&&!l.dropped&&this.line?.line!==l&&this.hand?.line!==l)
   if(drop&&rng.next()<.35){ledger.release(drop.key,drop.qty);o.lines.splice(o.lines.indexOf(drop),1);this.say(`${o.guest} no longer wants ${this.by.get(drop.key).name}`,'order',{order:o})}
   else{
     const f=this.by.get(o.lines[0].key),a=this.world.addresses.filter(a=>a.l===f.l&&a.temp===o.temp&&ledger.free(a.key)>0&&!o.lines.some(l=>l.key===a.key)).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0]
     if(!a||o.lines.length>3)return
     ledger.commit(a.key,1);o.lines.push({key:a.key,ask:a.key,qty:1,got:0,slip:false,from:this.options.pickFrom});o.due=Math.min(o.due+30,this.options.length-70)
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
   if(a&&this.ledger.free(a.key)>0){this.ledger.sell(a.key);this.shorts()}
 }
 shorts(){
   if(this.t<90||this.closing)return
   const open=this.tasks.filter(t=>t.type==='refill');if(open.length>=2)return
   const a=this.world.addresses.find(a=>{const r=this.ledger.of(a.key);return a.lane&&r.front+r.behind===0&&r.reserve-Math.max(0,r.committed)>0&&!open.some(t=>t.key===a.key)&&!this.orders.some(o=>o.lines.some(l=>l.key===a.key&&l.got<l.qty))})
   if(a)this.task({type:'refill',key:a.key,step:0,title:`Refill ${a.name}`})
 }
 departments(kind,n){
   const s=this.world.of('department'),zones=this.orders.filter(o=>o.state==='waiting'||o.state==='carted').flatMap(o=>o.lines.map(l=>this.by.get(l.key).zone))
   const list=s.slice().sort((a,b)=>(zones.includes(b.tag)-zones.includes(a.tag))||this.far(a)-this.far(b)).slice(0,n)
   for(const d of list)this.task({type:kind,site:d,step:0,title:`${kind==='open'?'Open':'Close'} ${d.name}`})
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
   const list=this.world.of('task').filter(s=>!done.has(s)).sort((a,b)=>this.near2(a)-this.near2(b));if(!list.length)return
   const site=list[this.rng.int(0,Math.min(5,list.length-1))],w=WORK[site.word]||[]
   this.task({type:'chore',site,step:0,title:site.note||w[0]||'Lend a hand',verb:w[0]||'Do it',secs:w[1]||2})
 }
 lost(){
   const d=this.world.of('department'),here=this.rng.pick(d.filter(d=>d.l==='0'));if(!here)return
   const want=this.rng.pick(d.filter(q=>q!==here))
   this.task({type:'guest',site:{...here,y:1.4,x:here.stand[0],z:here.stand[1]},want,step:0,title:`Help a lost guest by ${here.name}`})
 }
 task(t){t.made=this.t;t.id=(this.tid=(this.tid||0)+1);t.state='open';this.tasks.push(t);this.say(t.title,'task',{task:t})}
 clock(t=this.t){const m=Math.floor(8*60+45+t/this.options.length*12.25*60),h=Math.floor(m/60);return `${(h+11)%12+1}:${String(m%60).padStart(2,'0')}`}
 get closing(){return this.t>this.options.length*.89}
 // ---------------------------------------------------------------- time
 step(dt,input={}){
   if(this.done)return
   this.t+=dt;this.n++
   while(this.agenda.length&&this.agenda[0][0]<=this.t)this.agenda.shift()[1]()
   if(input.yaw!=null)this.me.yaw=input.yaw
   if(input.pitch!=null)this.me.pitch=input.pitch
   if(this.ride){
     if(this.t>=this.ride.until){
       const {link,to}=this.ride,s=link.stops[to],f=link.face[to];Object.assign(this.me,{l:to,x:s[0],z:s[1],y:this.world.levels[to],vx:0,vz:0,yaw:Math.atan2(-f[0],-f[1])})
       this.ride=null;this.say(LEVEL[to],'arrive')
     }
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
   for(const o of this.orders)if(!o.bay&&this.t>=o.due&&o.state!=='done'&&o.state!=='missed'){
     const free=this.world.of('bay').filter(b=>!this.cars.some(c=>c.bay===b&&c.state!=='gone'));if(!free.length)continue
     const c={order:o,bay:this.rng.pick(free),at:this.t,state:'in',hue:this.cars.length};o.bay=c.bay;o.car=c;this.cars.push(c)
     this.say(`${o.guest} is in bay ${c.bay.tag}`,'car',{order:o})
   }
   for(const c of this.cars){
     if(c.state==='in'&&this.t-c.at>this.options.patience){
       c.state='out';c.left=this.t;this.miss(c.order)
     }
     if(c.state==='out'&&this.t-c.left>6)c.state='gone'
   }
   for(const b of this.bins){
     b.fill=Math.min(1.3,b.fill+b.rate*dt)
     if(b.fill>.8&&!b.task&&!this.closing){b.task=true;this.task({type:'bin',site:b,bin:b,step:0,title:`Empty the bin by ${b.tag||'the court'}`})}
     if(b.fill>=1)this.mess+=dt
   }
   for(const t of this.tasks)if(t.state==='open'){
     if(t.type==='spill')this.mess+=dt
     // Nobody works alone. What you leave long enough, someone else on the crew does.
     if(this.t-t.made>(t.type==='delivery'?200:130)&&!t.step&&this.job?.task!==t)this.other(t)
   }
   if(this.inboundAt&&this.t>this.inboundAt){this.inboundAt=0;const n=this.ledger.putAway();if(n)this.say(`${n} units put away in stock control`,'good')}
   if(this.n%30===0){this.shorts();this.think()}
   if(this.t>=this.options.length){this.done=true;for(const o of this.orders)if(!['done','missed'].includes(o.state))this.miss(o,true);this.say('Shift over','end')}
 }
 miss(o,quiet){
   for(const l of o.lines){
     if(l.got){this.ledger.toReserve(l.key,l.got);l.back=l.got;l.got=0}
     const open=l.qty-(l.back||0);if(open>0&&!l.dropped)this.ledger.release(l.key,open)
   }
   if(this.hand?.order===o){if(this.hand.key&&this.hand.type==='item'){this.ledger.toReserve(this.hand.key,this.hand.n);this.ledger.of(this.hand.key).committed+=0}this.hand=null;this.choice=null}
   if(o.tote>=0)this.cart.totes[o.tote]=null
   o.state='missed';this.stats.missed++;this.line=null
   if(!quiet)this.say(`${o.guest} could not wait and left`,'bad',{order:o})
   this.think()
 }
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
   const out=[],me=this.me,t=this.trip,wait=this.orders.filter(o=>o.state==='waiting')
   if(t.length||wait.length){
     const all=t.length?t:wait,due=Math.min(...all.map(o=>o.due))
     out.push({id:'trip',type:'trip',title:t.length?`Orders on the cart: ${t.map(o=>o.guest).join(', ')}`:`${wait.length} order${wait.length>1?'s':''} to pick`,score:t.length?1:2,due})
   }
   for(const o of this.orders)if(o.bay&&(o.state==='staged'||o.state==='walking')){
     const w=this.t-o.car.at,busy=t.length&&this.picking()&&this.job?.id==='trip'&&this.line
     out.push({id:'o'+o.no,type:'handoff',order:o,title:`Walk ${o.guest}’s order to bay ${o.bay.tag}`,score:(busy&&w<40||t.some(o=>o.state==='packed')&&w<60?1.5:0)-w/1000,due:o.car.at+this.options.late})
   }
   const base={chore:2.5,spill:2.1,guest:2.1,return:2.45,open:2.3,close:2.3,delivery:2.4,refill:2.6,bin:2.7}
   for(const k of this.tasks)if(k.state==='open'){
     const s=this.placeOf(k),d=s.l===me.l?Math.hypot(s.x-me.x,s.z-me.z):99
     let score=base[k.type];if(k.step)score=-1;else if((d<11||this.job?.id==='t'+k.id)&&['spill','guest','open','close','chore'].includes(k.type)&&!this.hand)score=.5 // on the way; once started, stay with it
     out.push({id:'t'+k.id,type:k.type,task:k,title:k.title,score:score+Math.min(d,99)/2000})
   }
   return out.sort((a,b)=>a.score-b.score)
 }
 placeOf(k){
   if(k.type==='refill')return k.step?this.by.get(k.key):this.by.get(k.key).lane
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
 nextLine(){
   if(this.line&&this.line.order.state==='carted'&&this.line.line.got<this.line.line.qty&&!this.line.line.dropped)return this.line
   let best=null,bd=1e9
   for(const order of this.trip)if(order.state==='carted')for(const line of order.lines)if(line.got<line.qty&&!line.dropped){
     const a=this.source(line),d=Math.hypot(a.x-this.me.x,a.z-this.me.z)+(a.l===this.me.l?0:70)
     if(d<bd){bd=d;best={order,line}}
   }
   return this.line=best
 }
 source(line){const a=this.by.get(line.key);return line.from==='reserve'&&a.lane?a.lane:a}
 /** The one next thing: {text, verb, at:{l,x,y,z,stand}, act}. */
 want(){
   const j=this.job,C=this.cart,name=k=>this.by.get(k).name
   if(!j)return {text:'All caught up. Walk the floor.',idle:true}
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
       return {text:`${res?`Get ${n>1?n+' × ':''}${a.name} from reserve ${s.label}`:`Pick ${n>1?n+' × ':''}${a.name}`}`,where:res?'Stock control':this.world.rooms[a.zone]?.name||'Pantry Row',verb:'Scan',at:s,line:p,act:()=>this.scan(p,s,res)}
     }
     const pack=this.trip.find(o=>o.state==='carted')
     if(pack){
       const b=this.closest('bench');this.packing=true
       return {text:pack.temp==='ambient'?`Pack and label ${pack.guest}’s order`:`Pack ${pack.guest}’s order with ice and label it`,where:'Packing bench',verb:'Pack',at:b,act:()=>this.work(2.2,'Packing',()=>{pack.state='packed';this.say(`Label ${pack.code} printed for ${pack.guest}`,'good')})}
     }
     const st=this.trip.find(o=>o.state==='packed'),s=this.stage(st.temp)
     return {text:`Stage ${st.guest}’s order in ${CLASS[st.temp]}`,where:'Staging',verb:'Put on the shelf',at:s,act:()=>this.shelve(st)}
   }
   if(j.type==='handoff'){
     const o=j.order
     if(o.state==='staged')return {text:`Take ${o.guest}’s order ${o.code} from ${CLASS[o.temp]}`,where:'Staging',verb:'Take the order',at:this.stage(o.temp),act:()=>{this.park();o.state='walking';this.hand={type:'order',order:o};this.say(`Bay ${o.bay.tag}, ${o.guest}`,'info')}}
     return {text:`Walk it to ${o.guest} in bay ${o.bay.tag}`,where:'Drive up',verb:'Check the code',at:o.bay,act:()=>this.code(o)}
   }
   const k=j.task,at=this.placeOf(k)
   if(k.type==='refill')return k.step
     ?{text:`Fill the shelf with ${name(k.key)}`,where:this.world.rooms[at.zone]?.name,verb:'Fill the shelf',at,act:()=>this.work(1.6,'Filling',()=>{this.ledger.toShelf(k.key,this.hand.n);this.hand=null;this.stats.refills++;this.finish(k,`${name(k.key)} is full again`)})}
     :{text:`Get a box of ${name(k.key)} from reserve ${at.label}`,where:'Stock control',verb:'Take the box',at,act:()=>this.work(.8,'Taking the box',()=>{
        const r=this.ledger.of(k.key),n=this.ledger.fromReserve(k.key,Math.min(r.cap-r.front-r.behind,r.reserve))
        if(!n)return this.finish(k,'Nothing left in reserve','warn')
        this.park();this.hand={type:'box',key:k.key,n,task:k};k.step=1})}
   if(k.type==='bin')return k.step
     ?{text:'Take the bag to the compactor',where:'Waste bay',verb:'Drop the bag in',at,act:()=>this.work(1,'Compacting',()=>{this.hand=null;this.stats.cleaned++;this.finish(k,'Waste bay done')})}
     :{text:k.title,verb:'Change the bag',at,act:()=>this.work(1.5,'Changing the bag',()=>{this.park();k.bin.fill=0;k.bin.task=false;k.step=1;this.hand={type:'bag',task:k}})}
   if(k.type==='spill')return {text:k.title,verb:'Mop',at,act:()=>this.work(2.6,'Mopping',()=>{this.stats.cleaned++;this.finish(k,'Floor is dry')})}
   if(k.type==='chore')return {text:k.title,where:this.world.rooms[at.room]?.name,verb:k.verb,at,act:()=>this.work(k.secs,k.title,()=>{this.stats.chores=(this.stats.chores||0)+1;this.finish(k,'Done')})}
   if(k.type==='return')return {text:k.title,where:'Packing bench',verb:'Look it over',at,act:()=>{
     this.choice={title:`${name(k.key)}. ${k.opened?'The seal is torn and a piece is missing':'Still sealed, box is clean'}`,at,right:k.opened?'aside':'back',options:[{id:'back',label:'Back into stock'},{id:'aside',label:'Set aside'}],on:id=>{
       this.choice=null;const good=id==='back';this.ledger.receive(k.key,1,good);if(good===k.opened)this.slip(good?'That one was opened':'That one was fine to sell');if(good)this.inboundAt=this.t+25
       this.stats.returns=(this.stats.returns||0)+1;this.finish(k,good?'It goes back to reserve':'Set aside',good===k.opened?'warn':'good')}}}}
   if(k.type==='open'||k.type==='close')return {text:k.title,verb:k.type==='open'?'Lights on':'Lights off',at,act:()=>this.work(.7,k.title,()=>{k.type==='open'?this.lit.add(k.site.tag):this.lit.delete(k.site.tag);this.finish(k,`${k.site.name} is ${k.type==='open'?'open':'closed'}`)})}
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
   if(this.g&&this.g.key===key&&this.t-this.g.t<.25&&!this.g.stale)return {...w,...this.g.way}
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
   t.state='other';const who=this.rng.pick(['Moss','Tikka','Orrin','Bell'])
   if(t.type==='bin'){t.bin.fill=0;t.bin.task=false}
   if(t.type==='open')this.lit.add(t.site.tag)
   if(t.type==='close')this.lit.delete(t.site.tag)
   if(t.type==='delivery'){for(const c of t.cartons)this.ledger.receive(c.key,c.n,!c.damaged);this.inboundAt=this.t+25}
   if(t.type==='refill'){const r=this.ledger.of(t.key),n=this.ledger.fromReserve(t.key,Math.min(Math.max(0,r.cap-r.front-r.behind),Math.max(0,r.reserve-r.committed)));if(n)this.ledger.toShelf(t.key,n)}
   this.say(`${who} did it: ${t.title.toLowerCase()}`,'crew')
 }
 // ---------------------------------------------------------------- hands
 /** Angle between the player's gaze and the edge of a product, radians. Zero or less is dead on it. */
 off(a,range=2.7){
   const m=this.me;if(a.l!==m.l)return 9
   const [sx,sz]=dir(m.yaw),cp=Math.cos(m.pitch),x=a.x-m.x,y=a.y-1.6,z=a.z-m.z,d=Math.hypot(x,y,z)
   return d>range?9:Math.acos(Math.min(1,(x*sx*cp+y*Math.sin(m.pitch)+z*sz*cp)/d))-Math.atan2(Math.max(a.w,a.h)/2,d)
 }
 aimed(){let best=null,ba=.42;for(const a of this.world.addresses){const o=this.off(a);if(o<ba){ba=o;best=a}}return best}
 act(what,value){
   if(this.done||this.ride||this.busy)return
   if(what==='choose')return this.choose(value)
   if(what==='cart')return this.cart.held?this.park(true):this.grab()
   if(what!=='use')return
   if(this.choice){this.say(this.choice.hint||'Choose one first','warn');return}
   const g=this.guide(),me=this.me
   if(g.act&&near(me,g.at.l,g.at.stand,HAND)){g.act();this.g=null;this.think();return}
   if(g.link&&near(me,me.l,g.link.stops[me.l],HAND)&&!(this.cart.held&&g.link.kind==='stair'))return this.board(g.link,g.link.out)
   // Off the line: ride any lift, or pick up a cart you walked away from.
   const p=!me.ramp&&this.world.links.find(p=>p.stops[me.l]&&near(me,me.l,p.stops[me.l],HAND)&&!(this.cart.held&&p.kind==='stair'))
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
   if(res&&!reserve)opts.push({id:'reserve',label:`Get it from reserve ${this.by.get(line.key).lane.label}`})
   if(this.offer(line))opts.push({id:'swap',label:`Offer ${this.by.get(this.offer(line)).name}`})
   opts.push({id:'drop',label:'Refund it'})
   this.say(reserve?'Reserve is empty too':'The shelf is empty','warn')
   this.choice={title:`No ${this.by.get(line.key).name} ${reserve?'in reserve':'on the shelf'}`,at:s,options:opts,right:opts[0].id,on:id=>{
     this.choice=null
     if(id==='reserve'){line.from='reserve';this.line=p}
     else if(id==='drop')this.drop(line)
     else{
       const sub=this.offer(line)
       if(this.rng.next()<.8){L.release(line.key,line.qty-line.got);L.commit(sub,line.qty-line.got);line.key=sub;line.from=this.options.pickFrom;line.swapped=true;this.say(`${order.guest} says yes to ${this.by.get(sub).name}`,'good')}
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
 shelve(o){
   const total=o.lines.filter(l=>l.got).length
   this.cart.totes[o.tote]=null;o.tote=-1
   if(!total){o.state='missed';this.stats.missed++;this.say(`Nothing left to hand over. ${o.guest} was refunded`,'warn')}
   else{o.state='staged';this.say(`${o.guest} is ready in ${CLASS[o.temp]}`,'good')}
   if(!this.trip.length)this.packing=false
 }
 code(o){
   const wrong=o.tried?false:this.rng.next()<.18,shown=wrong?this.rng.pick(this.orders.filter(q=>q!==o).map(q=>q.code).concat('KVT')):o.code
   this.choice={title:`${o.guest} shows ${shown}. Your label says ${o.code}`,at:o.bay,right:wrong?'no':'yes',code:[shown,o.code],
     options:[{id:'yes',label:'They match. Hand it over'},{id:'no',label:'They do not match'}],on:id=>{
       this.choice=null
       if(id==='no'){o.tried=true;this.say(wrong?`Good catch. ${o.guest} opens the right order`:'Look again. The codes are the same',wrong?'good':'bad');if(!wrong)this.stats.slips++;return}
       if(wrong){for(const l of o.lines)l.slip=true;this.stats.slips++;this.say('Those codes were different','bad')}
       this.hand=null;o.state='done';o.handed=this.t;const c=o.car;c.state='out';c.left=this.t
       const ok=this.t-c.at<=this.options.late;this.stats[ok?'onTime':'late']++
       for(const l of o.lines)if(l.got)this.ledger.handOver(l.key,l.got)
       this.say(ok?`${o.guest} has the order, on time`:`${o.guest} has the order. A bit late`,ok?'good':'warn',{order:o});this.job=null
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
   const s=this.stats,due=this.orders.filter(o=>['done','missed'].includes(o.state)),pct=(a,b)=>b?Math.round(100*a/b):100
   const lines=due.flatMap(o=>o.lines),right=due.filter(o=>o.state==='done').flatMap(o=>o.lines).filter(l=>!l.slip&&l.got>=l.qty)
   const shelves=this.world.addresses,full=shelves.filter(a=>this.ledger.shelf(a.key)>0)
   const sources=this.bins.length+1
   const clean=Math.max(0,Math.round(100*(1-this.mess/(sources*Math.max(1,this.t))))),score=Math.round(.45*pct(s.onTime,due.length)+.25*pct(right.length,lines.length)+.15*clean+.15*Math.min(100,14*(s.refills+s.helped+s.cleaned+(s.chores||0)+(s.returns||0)+s.cartons/4)))
   return {score,orders:due.length,handed:s.onTime+s.late,onTime:pct(s.onTime,due.length),rightItems:pct(right.length,lines.length),
     shelvesFilled:pct(full.length,shelves.length),refills:s.refills,clean:Math.max(0,Math.round(100*(1-this.mess/(sources*Math.max(1,this.t))))),
     metres:Math.round(this.me.walked),helped:s.helped,cartons:s.cartons,chores:s.chores||0,returns:s.returns||0,slips:s.slips,missed:s.missed}
 }
}
export {turn}
