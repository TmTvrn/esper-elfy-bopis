// Work a shift in the park. viewer.mjs calls workShift(view) once and knows nothing else about the game.
// view: {canvas,renderer,world,cam,ctx,draw,back}. Nothing here runs or is built until someone presses the button.
import * as parkSound from '../sound/index.mjs'
import * as parkMotion from '../people/walking-crowds.mjs'
import layout from '../../data/layout.json'
import stock from '../../data/stock.json'
import products from '../../data/shift-products.json'
import spots from '../../data/fallback-job-spots.json'
import {buildWorld,shelfWork,shelfPlaces,audit} from './sim/work-floor.mjs'
import {Shift,ARM} from './sim/shift.mjs'
import {Race} from './sim/flashfold-race.mjs'
import {Bot} from './sim/bot.mjs'
import {burnScene} from './scene-solids.mjs'
import {Stage} from './stage.mjs'
import {Goods} from './order-packs.mjs'
import {fleet} from './guest-cars.mjs'
import {Feel} from './work-sounds.mjs'
import {Stroll,grounds} from './sim/stroll.mjs'
import {showway} from './show-the-way.mjs'
import {LEVELS as FLOORS} from '../style/signage.mjs'
import {lawn,WALK,LAKE} from '../outdoors/shore.mjs'
import {PIER,LOOKOUT} from '../outdoors/lake.mjs'
import {Vector3} from 'three'
import {Hud} from './hud.mjs'
import {FixedLoop} from '../../../game/src/core/loop.js'
import {EventBus} from '../../../game/src/core/events.js'
import {Keyboard} from '../../../game/src/input/keyboard.js'
import {Controls} from '../../../game/src/input/controls.js'
import {PointerLook} from '../../../game/src/input/pointer-look.js'
import {BINDINGS} from '../../../game/src/input/bindings.js'
import {PLAYER} from '../../../game/src/game/player-state.js'
import {createScanAudio} from '../../../game/src/ui/scan-audio.js'
// Written by other seats; the shift runs without them.
const park=[parkSound,parkMotion],share=k=>park.find(m=>m[k])?.[k]
const KEYS={hold:BINDINGS.hold,press:{scan:['KeyE','Space'],level:['KeyR'],captureMouse:['KeyP'],slowerLook:['Minus'],fasterLook:['Equal'],mute:['KeyM'],toggleView:['Tab'],releaseMouse:['Escape'],cart:['KeyC'],next:['KeyQ'],
 ...Object.fromEntries([1,2,3,4,5,6].map(n=>['n'+n,['Digit'+n,'Numpad'+n]]))}}
// ?eye=1.05 walks and works at the height of somebody in a wheelchair or a cart seat.
const EYE=Math.min(1.9,Math.max(.9,+new URLSearchParams(location.search).get('eye')||1.62)),FOV=68
const CUE={scan:'correct',good:'complete',bad:'wrong',warn:'empty',order:'arrival',car:'arrival'}
export function workShift(view){
 const {canvas,renderer,world:scene,cam,ctx}=view,query=new URLSearchParams(location.search)
 let world,shift,stage,hud,bus,look,controls,audio,loop,saved,raf=0,running=false,bot=null,goods=null,lot=null,mode='shift',feel=new Feel(),hourAt=0,torch=0,lamp=0,lampSet=-1,turnTo=null,roam=null,resting=false,out=null,cars=null,yaw=0,pitch=0,from=null,near=null,way=null,guide=null
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches
 const button=document.createElement('button');button.id='work-start';button.textContent='Work a shift';button.onclick=()=>open()
 document.querySelector('header>div').append(button)

 function setup(){ // once
   bus=new EventBus();look=new PointerLook(canvas,bus);look.preferTouch=touch;look.enabled=false
   controls=new Controls(new Keyboard(window,KEYS,bus),look);audio=createScanAudio()
   hud=new Hud({action,choose:i=>roam?roam.choose(i):shift?.act('choose',i),pin:id=>{if(!shift)return;shift.pin(id)},stick:(x,z)=>{controls.stick.x=x;controls.stick.z=z}},touch)
   bus.on('action',action)
   bus.on('look',({dx,dy})=>{yaw+=dx*PLAYER.lookSensitivity;pitch=Math.max(-1.35,Math.min(1.35,pitch-dy*PLAYER.lookSensitivity))})
   bus.on('control:active',on=>{if(!on&&running&&!bot&&!roam){running=false;hud.pause()}})
   loop=new FixedLoop().add({fixedUpdate,frame})
   // The mouse was let go: a click or a step takes it again. A second Esc ends the walk, unless the map had the first.
   const again=()=>{if(roam&&!touch&&!look.active){resting=false;look.capture()}}
   canvas.addEventListener('pointerdown',again)
   window.addEventListener('keydown',e=>{if(!roam||look.active||e.defaultPrevented)return;if(e.code==='Escape'){if(!(resting&&document.querySelector('dialog[open]')))stroll(false)}else if(/^(Key[WASDE]|Arrow)/.test(e.code)){again();if(e.code!=='KeyE')controls.keyboard.down.add(e.code)}})   // the key that wakes the walk is already held, so it must count
   if(touch){let id=null,x=0,y=0;canvas.addEventListener('pointerdown',e=>{if(saved&&running){id=e.pointerId;x=e.clientX;y=e.clientY}});canvas.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;bus.emit('look',{dx:(e.clientX-x)*2,dy:(e.clientY-y)*2});x=e.clientX;y=e.clientY});for(const n of ['pointerup','pointercancel'])canvas.addEventListener(n,()=>id=null)}
 }
 function enter(){ // take the camera and the keys from the viewer
   if(!hud)setup()
   view.whole?.()
   saved={fov:cam.fov,near:cam.near,far:cam.far,pos:cam.position.clone(),quat:cam.quaternion.clone(),vis:Object.entries(ctx.groups).map(([k,g])=>[g,g.visible]),ratio:renderer.getPixelRatio()}
   for(const k of ['onpointerdown','onpointermove','onwheel']){saved[k]=canvas[k];canvas[k]=null}
   for(const k of ['onkeydown','onkeyup','onhashchange']){saved['w'+k]=window[k];window[k]=null}
 }
 function open(){
   if(roam)stroll(false)
   if(saved)return
   enter();hud.show(true);hud.intro(!!world,best())
   setTimeout(()=>{if(!saved||shift)return;prepare();if(running)return;hud.intro(true,best())},world?0:60)
 }
 const plan=()=>{
   if(world)return world
   world=buildWorld({layout,stock,products,spots,burn:burnScene(scene,ctx,stage?[stage.root]:[])})
   // The shelves themselves say what needs filling or turning.
   // What no shelf holds cannot be ordered.
   if(ctx.stock?.where){world.astray=shelfPlaces(world,products,ctx.stock.where);world.addresses=world.addresses.filter(a=>a.packs?.length)}
   const S=ctx.stock,name=p=>world.addresses.find(a=>a.key==='stock/'+p)?.name,at=(q,word,note,open,fix)=>({l:String(q.level),x:q.x,y:q.y,z:q.z,ang:q.ang,word,note,open,fix})
   if(S)world.shelf=[S.gaps.length,S.untidy.length,shelfWork(world,[
     ...S.gaps.map(g=>at(g,'fill',`Fill the gap${name(g.product)?': '+name(g.product):' on the shelf'}`,()=>g.need>0,()=>S.restock(g))),
     ...S.untidy.map(q=>at(q,'face',`Straighten ${name(q.product)||'the shelf'}`,()=>S.untidy.includes(q),()=>S.faceUp(q)))])]
   return world
 }
 function lens(){cam.near=.06;cam.fov=innerWidth<innerHeight?82:FOV;cam.updateProjectionMatrix()}
 function prepare(options={}){
   plan()
   goods??=new Goods(scene,ctx,world);lot??=fleet(scene,layout)
   const o={seed:+query.get('seed')||1+Math.floor(Math.random()*9999),mode,...options};mode=o.mode
   stage?.dispose();shift=mode==='4471'?new Race(world,{...o,eye:EYE}):new Shift(world,{...o,eye:EYE})
   stage=new Stage(scene,cam,world,still,goods,lot);stage.machine((ctx.P?.props||[]).find(p=>p[0]==='timeclock'));lights(true);yaw=shift.me.yaw;pitch=0;from=null;way=null
   // Start facing the way the line goes.
   turnTo=null;const line=shift.clocked&&shift.guide()?.path,ahead=line&&line.find(p=>Math.hypot(p[0]-shift.me.x,p[1]-shift.me.z)>2.2);if(ahead)yaw=shift.me.yaw=Math.atan2(ahead[0]-shift.me.x,ahead[1]-shift.me.z)
   ctx.parked?.(false);shift.elsewhere=touching;lens();loop.reset();place(1);frame(1,0,performance.now())
 }
 function begin(){
   if(!shift)return;if(shift.done)prepare()
   look.enabled=true;feel.unlock();hud.screen('');running=true;audio.unlock();loop.reset();if(!bot)look.capture()
   if(!raf)raf=requestAnimationFrame(tick)
 }
 function close(){
   for(const l of '012BG')share('hold')?.(null,null,l)
   running=false;bot=null;look.enabled=false;look.release();cancelAnimationFrame(raf);raf=0;daylight()
   ctx.parked?.(true);stage?.dispose();stage=null;shift=null;hud.screen('');hud.show(false);release();view.back();button.focus()
 }
 function release(){
   for(const [g,v] of saved.vis)g.visible=v
   for(const k of ['onpointerdown','onpointermove','onwheel'])canvas[k]=saved[k]
   for(const k of ['onkeydown','onkeyup','onhashchange'])window[k]=saved['w'+k]
   cam.near=saved.near;cam.far=saved.far;cam.fov=saved.fov;cam.updateProjectionMatrix();renderer.setPixelRatio(saved.ratio);saved=null
   window.onresize?.()
 }
 // ---- the park's lights and its time of day follow the shift, and go back to the visitor's own when it is left
 const S=()=>window.study||{}
 function lights(first){
   const P=S().power;if(!P||!shift)return
   if(first){saved.hour??=S().hour?.();P.set('all',1,{now:true});S().hour?.(shift.hour);hourAt=performance.now()}
   let on=0;for(const e of shift.power.splice(0)){P.set(e.key,e.value,{now:e.now||still,...(e.from?{from:e.from,speed:16}:{})});if(!first&&!e.now)on=e.value===1?1:on||-1}
   if(on>0)feel.wake();else if(on<0)feel.down()
 }
 function daylight(){const P=S().power;P?.set('all',1,{now:true});P?.torch(torch=0);P?.work?.(0,0);lampSet=-1;if(saved?.hour!=null)S().hour?.(saved.hour)}
 function hours(now,dt){
   if(now-hourAt>1000&&shift.options.mode==='shift'){hourAt=now;S().hour?.(shift.hour)}
   const P=S().power;if(!P)return;const m=shift.me
   // The cart's lamp comes along with the cart; the scanner has its own small cone.
   const c=shift.cart,by=c.held||c.l===m.l&&Math.hypot(c.x-m.x,c.z-m.z)<3?.55:.3;lamp+=(by-lamp)*(still||!dt?1:Math.min(1,dt*3));if(Math.abs(lamp-lampSet)>.004)P.work?.(lampSet=lamp,.3)
   const want=P.at(m.l,m.x,m.z)<.5?1:0;if(Math.abs(want-torch)>.01)P.torch(torch=still?want:torch+(want-torch)*Math.min(1,dt*5));else if(torch!==want)P.torch(torch=want)
 }
 // Personal bests stay on this device.
 const best=()=>{try{return JSON.parse(localStorage.getItem('park.shift.best'))||{}}catch{return {}}}
 function keep(r){const b=best(),k=r.mode,v=k==='shift'?r.score:r.seconds,old=b[k],better=old==null||(k==='shift'?v>old:v<old);if(better&&(k!=='4471'||r.onTime)){b[k]=v;try{localStorage.setItem('park.shift.best',JSON.stringify(b))}catch{}}return {old,better}}
 // ---- walking without a shift
 const touching=()=>{const t=window.study?.touch;return typeof t?.act==='function'&&t.act()!==false}
 // M opens the map over the walk. Its own Esc closes it, and the walk goes on where it stood.
 function openMap(){
   resting=!!window.study?.map;if(!resting)return
   look.release();window.study.map()
   document.querySelector('dialog[open]')?.addEventListener('close',()=>setTimeout(()=>{if(!roam||document.querySelector('dialog[open]'))return;resting=false;if(!touch)look.capture()},0),{once:true})
 }
 function stroll(on=true){
   if(!on){
     if(!roam)return api
     guide?.clear()
     const m=roam.me,y=yaw,p=pitch,l=m.l;for(const d of '012BG')share('hold')?.(null,null,d)
     const at=cam.position.clone();roam=null;running=false;look.enabled=false;look.release();cancelAnimationFrame(raf);raf=0
     hud.stroll(false);hud.show(false);release();view.stay?.(l,at,y,p);return api
   }
   if(shift)close()
   if(roam)return api
   const c=cam.position.clone(),d=cam.getWorldDirection(new Vector3());enter();plan();out??=grounds(layout,world,burnScene(scene,ctx),{walk:WALK,lake:LAKE,beach:[48.8,-28.4,13,7],pier:PIER,lookout:LOOKOUT,height:lawn,way:[[37,-24.4],[40,-23.8],[44,-23.5],[48,-24.6],[51,-27.6],[53,-29.8],[54.6,-31.6]]})
   roam=new Stroll(world,out,layout)
   // Start where the camera is, if there is floor under it and room to stand.
   const l=Object.keys(world.levels).sort((a,b)=>Math.abs(c.y-EYE-world.levels[a])-Math.abs(c.y-EYE-world.levels[b])).find((l,i)=>i<2&&Math.abs(c.y-EYE-world.levels[l])<1.4&&roam.world.nav[l].stand(c.x,-c.z,.9))
   if(l!=null)roam.go(l,c.x,-c.z,Math.atan2(d.x,-d.z),.9)
   yaw=roam.me.yaw;pitch=0;from=null;lens();hud.show(true);hud.stroll(true);hud.screen('')
   look.enabled=true;running=true;audio.unlock();loop.reset();if(document.hasFocus()&&!touch)look.capture();if(!raf)raf=requestAnimationFrame(tick);return api
 }
 // The drawn coaches, if the trains are running. A coach counts as standing once it has not moved for a moment.
 function coach(){
   cars??=(l=>{scene.traverse(o=>{if(/^express \d+ car \d+$/.test(o.name))l.push({o,p:new Vector3(),was:new Vector3(1e6,0,0),still:0,ry:0})});return l})([])
   return cars
 }
 function trains(dt){
   for(const c of coach()){c.o.getWorldPosition(c.p);c.still=c.p.distanceTo(c.was)<.004?c.still+dt:0;c.was.copy(c.p)}
 }
 const ride=new Vector3()
 function carry(){ // sitting in a coach: go where it goes, and turn with it
   const a=roam.aboard,c=a.car,o=c.o,m=roam.me;o.updateWorldMatrix(true,false);ride.set(0,1.86,0).applyMatrix4(o.matrixWorld)
   const e=o.matrixWorld.elements,h=Math.atan2(e[0],-e[2]);if(a.h!=null)yaw+=Math.atan2(Math.sin(h-a.h),Math.cos(h-a.h));a.h=h
   Object.assign(m,{x:ride.x,z:-ride.z,y:ride.y-EYE,yaw});m.l=Object.keys(world.levels).filter(l=>'012'.includes(l)).sort((p,q)=>Math.abs(m.y-world.levels[p])-Math.abs(m.y-world.levels[q]))[0]
   a.at=c.still>.6?Object.keys(layout.stops).find(k=>Math.hypot(layout.stops[k][0]-m.x,layout.stops[k][1]-m.z)<14&&Math.abs(layout.stops[k][2]-m.y)<3)||null:null
 }
 function use(){ // E on a walk
   const k=roam.stop(),m=roam.me;let t=null
   if(k&&!roam.aboard&&!roam.link()&&coach().length){const c=coach().filter(c=>c.still>.6&&Math.abs(c.p.y-m.y)<3).map(c=>[Math.hypot(c.p.x-m.x,-c.p.z-m.z),c]).sort((a,b)=>a[0]-b[0])[0];t=c&&c[0]<7?c[1]:'wait'}
   if(t==='wait'&&!view.moving?.())t=null // the park is held still: ride in the blink of an eye
   if(!roam.use(t))touching()
 }
 function action(a){
   if(a==='begin')return begin()
   if(/^start:/.test(a)){mode=a.slice(6);prepare({mode});return begin()}
   if(a==='choose')return hud.intro(true,best())
   if(a==='leave')return close()
   if(a==='show'){const h=saved?.hour;close();S().choose?.('Ridge');S().hour?.('night');const m=document.querySelector('#motion'),off=m&&!m.classList.contains('active');if(off)m.click();S().finale?.()
     setTimeout(()=>{if(off&&m.classList.contains('active'))m.click();if(!shift&&!roam&&h!=null)S().hour?.(h)},off?80e3:47e3);return}
   if(a==='restart'){prepare({mode});return begin()}
   if(!running)return
   if(roam)return a==='passport'?window.study?.passport?.open():a==='scan'?use():a==='level'?void(pitch=0):a==='mute'?openMap():a==='releaseMouse'?stroll(false):/^n\d$/.test(a)?roam.choose(+a[1]-1):void 0
   if(a==='scan')shift.act('use')
   else if(a==='cart')shift.act('cart')
   else if(a==='level')pitch=0
   else if(a==='mute'){audio.muted=!audio.muted;audio.setMuted(audio.muted);feel.muted=audio.muted;hud.toast(audio.muted?'Sound off':'Sound on')}
   else if(a==='toggleView')chart()
   else if(a==='next'){const j=shift.jobs();if(j.length>1)shift.pin(j[(j.findIndex(q=>q.id===shift.job?.id)+1)%j.length].id)}
   else if(a==='releaseMouse'&&bot){running=false;hud.pause()}
   else if(/^n\d$/.test(a)){const i=+a[1]-1;shift.act('choose',i)}
 }
 // The park's own map, with the jobs and the cart on it. The clock waits while it is open.
 function chart(){
   if(!S().map||shift.ride)return
   running=false;look.release()
   const s=shift,spot=(p,o)=>({l:String(p.l),x:p.x,z:p.z,...o}),list=()=>s.jobs().slice(0,6)
   S().map({
     jobs:()=>list().map(j=>({id:j.id,title:j.title,now:j.id===s.job?.id})),
     way:()=>({l:String(s.me.l),path:s.guide().path||[]}),
     pins(){
       const out=[],g=s.guide()
       for(const o of s.orders)if(o.state==='carted'||o.state==='waiting')for(const l of o.lines)if(l.got<l.qty&&!l.dropped)out.push(spot(s.source(l),{kind:'shelf',label:`${s.by.get(l.key).name}, for ${o.guest}`}))
       if(!s.cart.held)out.push(spot(s.cart,{kind:'cart',label:'Your cart'}))
       list().forEach((j,i)=>{const now=j.id===s.job?.id,p=now&&g.at||(j.order?j.order.bay:j.task?s.placeOf(j.task):null);if(p)out.push(spot(p,{kind:'job',id:j.id,mark:i+1,label:j.title,now}))})
       return out
     },
     pick:id=>s.pin(id),
     closed(){if(shift!==s||s.done)return;running=true;loop.reset();if(!bot)look.capture()}
   })
 }
 const CUES={scan:'scan',good:'done',bad:'wrong',warn:'wrong',order:'order',car:'bell'}
 function sound(tone,text){if(audio.muted)return;const name=/^In tote/.test(text)?'tote':/late$/.test(text)?'late':CUES[tone];if(!share('cue')?.(name))audio.play(CUE[tone])}
 const WORKING={mop:'mop',wind:'wind',bin:'bin'};let doing=null
 function fixedUpdate(dt){
   if(!running)return
   if(roam){
     const m=roam.me,i=controls.intent();from={x:m.x,y:m.y,z:m.z,l:m.l};trains(dt)
     yaw-=i.turn*1.9*dt;pitch=Math.max(-1.35,Math.min(1.35,pitch+i.tilt*1.4*dt));const was=m.l
     roam.step(dt,{x:i.x,z:-i.z,run:i.run||Math.hypot(controls.stick.x,controls.stick.z)>.97,slow:i.precise,yaw,pitch})
     if(roam.aboard)from=null;else if(m.l!==was&&!m.ramp||Math.abs(m.yaw-yaw)>1e-6)yaw=m.yaw
     return
   }
   const m=shift.me;from={x:m.x,y:m.y,z:m.z,l:m.l}
   if(bot){const i=bot.input(dt);shift.step(dt,i);yaw=m.yaw;pitch=m.pitch}
   else{
     const i=controls.intent();yaw-=i.turn*1.9*dt;pitch=Math.max(-1.35,Math.min(1.35,pitch+i.tilt*1.4*dt));const was=m.l
     shift.step(dt,{x:i.x,z:-i.z,run:i.run||Math.hypot(controls.stick.x,controls.stick.z)>.97,slow:i.precise,yaw,pitch});if(m.l!==was&&!m.ramp)yaw=m.yaw
   }
   if(shift.busy!==doing){doing=shift.busy;const k=doing&&(/^Mop/.test(doing.label)?'mop':/bag|Compact/.test(doing.label)?'bin':WORKING[shift.job?.task?.site?.word]);if(k&&!audio.muted)share('cue')?.(k)}
   gentle(dt)
   for(const e of shift.events.splice(0)){
     if(e.tone==='morning'){turnTo={yaw};if(!audio.muted)share('cue')?.('bell')}
     if(e.tone!=='ride'&&e.tone!=='arrive'&&e.tone!=='end')e.tone==='beep'?sound('scan',''):e.tone==='tap'&&!e.text?feel.tap():e.tone==='task'||e.text==='Done'?0:hud.toast(e.text,e.tone);if(CUE[e.tone])sound(e.tone,e.text);if(e.tone==='scan')stage.scanned();if(e.tone==='ride')feel.lift(shift.ride?shift.ride.until-shift.t:2);if(e.tone==='arrive')feel.arrive();if(/^.+ has the order/.test(e.text)||/^Order 4471 is/.test(e.text)){hud.stamp(/late$/.test(e.text)?'Handed over':'Collected',still);feel.stamp();dispatchEvent(new CustomEvent('park:handed'))}}
   lights()
   const pk=stage.packAt;if(shift.toy?.kind==='pack'){if(pk>.58&&!stage.taped){stage.taped=1;feel.tape()}if(pk>.86&&stage.taped===1){stage.taped=2;feel.label()}}else{stage.taped=0;stage.packAt=0}
   if(shift.done){running=false;look.release();const r=shift.summary();hud.summary(r,keep(r))}
 }
 // After clocking in the view turns towards the line, unless the player is already looking around.
 // It also squares up to the bin or shelf when you stop there, once per item, and lets go as soon as you look yourself.
 let square=null
 function gentle(dt){
   if(!bot&&!still&&!turnTo){
     const g=shift.guide(),k=g.line&&g.at&&g.dist<1.3&&g.at.l===shift.me.l&&!shift.hand&&!shift.choice?g.line.line.key+g.at.l+g.at.label:null
     if(square?.k!==k)square=k?{k}:null
     if(square&&!square.off&&Math.hypot(shift.me.vx,shift.me.vz)<.2){
       if(square.yaw!=null&&Math.abs(yaw-square.yaw)+Math.abs(pitch-square.pitch)>.002)square.off=true
       else{const x=g.at.x-shift.me.x,z=g.at.z-shift.me.z,d=Math.atan2(x,z)-yaw,a=Math.atan2(Math.sin(d),Math.cos(d)),b=Math.max(-.9,Math.min(.9,Math.atan2(g.at.y-EYE,Math.hypot(x,z))))-pitch,f=1-Math.exp(-6*dt);yaw+=a*f;pitch+=b*f;square.yaw=yaw;square.pitch=pitch;if(Math.abs(a)+Math.abs(b)<.02)square.off=true}
     }else if(square)square.yaw=null
   }
   if(!turnTo||bot)return
   if(Math.abs(yaw-turnTo.yaw)>.002||still){turnTo=null;return}
   const p=shift.job&&shift.guide().path?.find(p=>Math.hypot(p[0]-shift.me.x,p[1]-shift.me.z)>2.5);if(!p)return
   const d=Math.atan2(p[0]-shift.me.x,p[1]-shift.me.z)-yaw,a=Math.atan2(Math.sin(d),Math.cos(d));turnTo.v=Math.min(1.5,(turnTo.v||0)+dt*2.5)
   if(Math.abs(a)<.03){turnTo=null;return}
   yaw+=Math.sign(a)*Math.min(Math.abs(a)*dt*4,turnTo.v*dt);turnTo.yaw=yaw
 }
 const eye={x:0,y:0,z:0,yaw:0}
 function place(a){
   const m=(shift||roam).me
   if(roam?.aboard){carry();eye.x=m.x;eye.y=m.y;eye.z=m.z;eye.yaw=yaw;cam.position.copy(ride);cam.rotation.set(pitch,-yaw,0,'YXZ');return}
   const f=from&&from.l===m.l&&Math.hypot(from.x-m.x,from.z-m.z)<1?from:m
   eye.x=f.x+(m.x-f.x)*a;eye.y=f.y+(m.y-f.y)*a;eye.z=f.z+(m.z-f.z)*a;eye.yaw=yaw
   // A guest who sits looks from the seat: scene metres, and the turn of the seat in radians.
   const seat=roam&&window.study?.touch?.seated
   if(seat){cam.position.set(seat.x,seat.y,seat.z);cam.rotation.set(pitch,-yaw+(seat.turn||0),0,'YXZ');return}
   cam.position.set(eye.x,eye.y+EYE,-eye.z);cam.rotation.set(pitch,-yaw,0,'YXZ')
 }
 /** Close enough to act: 'at' the job, or at the 'link' that leads there. */
 function reach(g){
   const m=shift.me;if(m.ramp||shift.ride||!g.at)return null
   const d=s=>Math.hypot(m.x-s[0],m.z-s[1]);if(g.at.l===m.l)return d(g.at.stand)<ARM(g,shift.cart.held)?'at':null
   return g.link?.stops[m.l]&&d(g.link.stops[m.l])<(shift.cart.held?2.1:1.35)?'link':null
 }
 // Draw only the decks that can be seen from here. The round court joins Station, Loop and Attic; the grin hall joins Station.
 const deck=k=>/[012BG]$/.test(k)&&k!=='spring'?k.at(-1):null
 function cull(){
   const m=(shift||roam).me,open=roam?.outside,e=world.eye,court=Math.hypot(m.x-e.x,m.z-e.z)<e.r+15,G=world.nav.G?.grid,hall=G&&m.x>G.x0-14&&m.x<G.x0+G.w*.125+14&&m.z>G.z0-14
   const R=(shift||roam).ride,up=R&&!R.train&&R.to||m.l
   for(const [g,v] of saved.vis){
     const k=g.name||'',l=g.deck??=deck(Object.keys(ctx.groups).find(n=>ctx.groups[n]===g)||k)||'-';let on=true
     if(l!=='-')on=open?l!=='B':l===m.l||l===up||(m.l==='B'||l==='B'?false:l==='G'||m.l==='G'?hall&&(l==='0'||l==='G')&&(m.l==='0'||m.l==='G'):court)
     g.visible=v&&on
   }
 }
 let cost=0,slow=0
 const spare=dt=>{if(running&&dt){slow+=((dt>.026?1:dt<.018?-.25:0)-slow)*.03;const r=renderer.getPixelRatio();if(slow>.5&&r>.7){renderer.setPixelRatio(Math.max(.7,r-.25));slow=0}}}
 function wander(alpha,dt){
   place(running?alpha:1);cull();view.deck?.(roam.me.l);share('hold')?.(roam.me.x,roam.me.z,roam.me.l);guide?.update(roam,performance.now())
   const p=roam.link(),k=roam.stop(),free=touch||look.active
   hud.wander(roam,{prompt:roam.aboard?(roam.aboard.at?'Get out':''):p?(p.kind==='lift'?'Lift':'Stairs'):k?'Board the train':'',map:!!window.study?.map,free})
   const t=performance.now();view.draw();cost=performance.now()-t;spare(dt)
 }
 function frame(alpha,dt,now){
   if(roam)return wander(alpha,dt)
   if(!shift)return
   place(running?alpha:1);cull();view.deck?.(shift.me.l);share('hold')?.(shift.me.x,shift.me.z,shift.me.l)
   const g=shift.guide();near=reach(g)
   if(g.path?.length>1){const w=stage.way&&stage.path===g.path?stage.way:g.path,p=w.find(p=>Math.hypot(p[0]-eye.x,p[1]-eye.z)>1.4)||w.at(-1),b=Math.atan2(p[0]-eye.x,p[1]-eye.z)-yaw;g.bearing=Math.atan2(Math.sin(b),Math.cos(b))}
   hud.frame(shift,g,near);stage.frame(shift,g,eye,now);hours(now,dt||0)
   const t=performance.now();view.draw();cost=performance.now()-t
   // Hold the frame rate by drawing fewer pixels when a machine falls behind.
   spare(dt)
 }
 function tick(now){raf=requestAnimationFrame(tick);if(running)loop.tick(now)}
 // For tests and the scripted run: play without drawing, then draw one frame.
 const api={get on(){return !!raf&&running},open,begin,close,audit:()=>audit(world),get shift(){return shift},get world(){return world},get cost(){return cost},get goods(){return goods},get stage(){return stage},
   stroll,get strolling(){return !!roam},get walker(){return roam},
   /** Lay the line on a walk to {l,x,z,name}, starting the walk if nobody is walking. False during a shift. */
   guide(goal){if(shift||saved&&!roam)return false;if(!goal){guide?.clear();return true}if(!roam)stroll(true);(guide??=showway({scene,levelName:FLOORS})).set(goal);return true},
   get guiding(){return guide?.goal||null},
   player(){const m=roam?.me||saved&&shift?.me;return m?{l:m.l,x:m.x,y:m.y,z:m.z,yaw}:null},
   /** Put the walker at a spot, or as near as there is room. Starts a walk if there is none. */
   go(l,x,z,y,p){if(shift)return false;if(!roam)stroll(true);const ok=roam.go(l,x,z,y??yaw,6);yaw=roam.me.yaw;pitch=p??pitch;from=null;return ok},
   auto(options){if(!saved)open();prepare(options);bot=new Bot(shift,{think:options?.think});hud.screen('');running=true;return api},
   /** Advance until test(shift) or for `limit` seconds; returns true if the test passed. */
   run(test,limit=900){for(let i=0;i<limit*60&&!shift.done;i++){fixedUpdate(1/60);if(test?.(shift))return true}return !test},
   look(y,p){shift.me.yaw=yaw=y;shift.me.pitch=pitch=p??pitch},
   draw(){from=null;hourAt=-1e6;if(shift){const w=S().power;for(let i=0;i<90&&w?.tick(.1);i++);torch=w&&w.at(shift.me.l,shift.me.x,shift.me.z)<.5?1:0;w?.torch(torch)}frame(1,0,performance.now());return {calls:renderer.info.render.calls,tris:renderer.info.render.triangles}},
   play(){loop.reset();if(!raf)raf=requestAnimationFrame(tick)}}
 if(query.get('shift')==='bot')setTimeout(()=>api.auto().play(),0);else if(query.has('shift'))setTimeout(open,0)
 return api
}
