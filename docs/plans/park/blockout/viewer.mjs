import {T,V,scene,decks,ticks,videos,work,populate,displays,rows,assets,solids} from './kit.mjs'
import {assemble,atrium,exterior,train} from './world.mjs'
import {byID,rooms,levels,floors,platforms,service} from './plan.mjs'
import {canWalk,spot,near,nearest,svg} from './navigation.mjs'

const $=id=>document.getElementById(id),panel=$('panel'),body=$('contents')
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
const canvas=renderer.domElement
$('stage').append(canvas)
const camera=new T.PerspectiveCamera(64,1,.048,480)
function resize(){
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight
  camera.fov=innerWidth<690?82:64
  camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
assemble()
const pos={...spot(byID.S9)}
let current,cart=false,quiet=matchMedia('(prefers-reduced-motion: reduce)').matches,now=0,prev=0
let shuttle=null,lift=null,tour=0,action='',drag=null,lastTime=0,ready=false
const keys=new Set()
const bookmarks=rooms.map(r=>r.id)
function caption(r,extra){
  current=r
  $('meta').textContent=levels[r.level]+'   •   '+r.id+'   /   '+(cart?'CART  0.95 m':'WALK  1.65 m')
  $('title').textContent=r.name
  $('story').textContent=extra||r.story
}
function go(id,extra){
  const r=byID[id];panel.close();train.ride=false;lift=null;shuttle=null;keys.clear()
  Object.assign(pos,spot(r));caption(r,extra);tour=bookmarks.indexOf(id)
}
function inspect(row,note){
  go(row.id,note)
  if(!row.slot)return
  const room=byID[row.id],street=row.id==='S1'
  const items=rows.filter(r=>r.id===row.id&&r.slot)
  const i=items.indexOf(row),across=(i%12-5.5)*1.1
  const height=.64+.68*(Math.ceil(items.length/12)-1-Math.floor(i/12))
  for(const d of [2.2,2.8,3.6,4.5,5.5]){
    const x=room.x+(street?-across:7.47-d),z=room.z+(street?4.04-d:across)
    if(canWalk(pos.l,x,z,.56)){
      Object.assign(pos,{x,z,yaw:street?0:Math.PI/2,p:Math.atan2(height-(cart?.95:1.65),d)})
      return
    }
  }
}
function modal(markup){
  keys.clear();drag=null;body.innerHTML=markup
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
}
function map(l=pos.l){
  modal('<small>Review viewpoints   /   north ↑</small><h2>Wayfinding</h2><div class="row" id="decks"></div><p>Choose a landmark to inspect it. White marks your position. E marks a staff lift. For continuous travel, board a train or enter a lift in the world.</p>'+svg(l,pos)+'<div id="links"></div>')
  levels.forEach((n,i)=>{
    const b=document.createElement('button');b.textContent=n;b.classList.toggle('on',i===l);b.onclick=()=>map(i);$('decks').append(b)
  })
  document.querySelectorAll('[data-go]').forEach(el=>el.onclick=()=>go(el.dataset.go))
  for(const r of rooms.filter(r=>r.level===l)){
    const b=document.createElement('button');b.textContent=r.name;b.onclick=()=>go(r.id);$('links').append(b)
  }
}
function catalog(){
  modal('<small>Asset register   /   study 03</small><h2>Find a toy or set</h2><div class="row"><input id="filter" type="search" aria-label="Search catalog" placeholder="Try Milktooth, dragon, Jeep, Mego…"><select aria-label="Role" id="role"><option value="">All roles</option></select><select id="place" aria-label="Destination"><option value="">Every room</option></select></div><p id="total"></p><div id="results"></div><div class="row"><button id="before">Back</button><button id="after">More</button></div>')
  for(const k of [...new Set(rows.map(r=>r.role))].sort())$('role').add(new Option(k,k))
  for(const r of rooms)$('place').add(new Option(r.name,r.id))
  let index=0
  function refresh(delta=0){
    index=delta?Math.max(0,index+delta):0
    const query=$('filter').value.toLowerCase().trim().split(/\s+/)
    const list=rows.filter(r=>(!$('role').value||$('role').value===r.role)&&(!$('place').value||r.id===$('place').value)&&query.every(k=>[r.name,r.key,r.detail,r.kind,r.role].join(' ').toLowerCase().includes(k)))
    $('results').replaceChildren();$('results').scrollTop=0
    $('total').textContent=list.length+' source records  •  '+(list.length?index+1:0)+'–'+Math.min(index+50,list.length)+'   /   Choose a row to visit a rack or room.'
    for(const r of list.slice(index,index+50)){
      const b=document.createElement('button');b.disabled=!r.id
      const note=r.name+'   /   '+r.role+'   •   '+(r.slot?'Rack '+r.slot+'   /   ':'')+r.detail
      b.onclick=()=>inspect(r,note)
      for(const [label,value] of [[r.name,r.kind+' / '+r.key],[r.role,r.state],[byID[r.id]?.name||'No placement',r.slot?'Rack '+r.slot:r.id?'study only':'held']]){
        const s=document.createElement('span'),k=document.createElement('small')
        s.textContent=label;k.textContent=value;s.append(k);b.append(s)
      }
      $('results').append(b)
    }
    $('before').disabled=!index;$('after').disabled=index+50>=list.length
  }
  for(const k of ['filter','role','place'])$(k).oninput=()=>refresh()
  $('before').onclick=()=>refresh(-50);$('after').onclick=()=>refresh(50)
  refresh();$('filter').focus()
}
function guide(){
  modal('<small>Open study   /   private review</small><h2>Field trip 03</h2><p>Drag to look. Walk with WASD or the arrow pad. Shift speeds up. C switches eye height. M opens the floor map. The arrows on the caption jump between review cameras. Escape closes a panel.</p><p>At the two gold lift posts press E for another deck. The green discs are crew lifts. On Underway choose Shuttle to ride to a different lift. Use F to board at a station or choose Train for a test ride from this deck. E leaves the train at a stop. Ride time continues while ambient shows are paused.</p><p>In Game Night or Off the clock, press E to test the kiosk. Visit the midway to spot the performer with an escort. The locker room, free kitchen, DUG and dispatch are west of the store.</p><p>Rack numbers refer to the printed boards. The companion 3D figures appear as you approach. Real products are research only. The Hatchwood dragon is a stand-in. Placement and clearances are sketches. Review the four art targets below.</p><div class="row" id="refs"></div><img id="art" alt="Concept reference">')
  for(const [key,title] of Object.entries({grin:'Grin Theatre',sluice:'Goo Falls',hall:'Sky Hall',lagoon:'Lagoon'})){
    const b=document.createElement('button');b.textContent=title;b.onclick=()=>{$('art').src=assets[key]};$('refs').append(b)
  }
  $('art').src=assets.grin
}
function kiosk(){
  modal('<small>Game Night   /   kiosk test</small><h2>Echo Recall</h2><p id="cue">Watch the lights, then tap them in order.</p><div class="row" id="playkeys"></div><button id="start">Start round</button>')
  const sequence=[],pads=[]
  let input=0,active=false
  for(const [i,c] of ['#ffad48','#74f2db','#ff75ab','#9d9aff'].entries()){
    const b=document.createElement('button');pads.push(b);b.style.setProperty('--c',c);b.textContent=i+1;$('playkeys').append(b)
    b.onclick=()=>{
      if(!active)return
      if(i!==sequence[input++]){
        $('cue').textContent='Try again. You finished '+(sequence.length-1)+' patterns.';active=false;$('start').disabled=false;return
      }
      if(input===sequence.length){active=false;next()}
    }
  }
  async function next(){
    const cue=$('cue'),button=$('start')
    if(!cue)return
    if(sequence.length===5){cue.textContent='All five patterns complete!';button.disabled=false;return}
    sequence.push(Math.floor(Math.random()*4));input=0;button.disabled=true
    cue.textContent='Watch   /   '+sequence.length+' of 5'
    const sleep=n=>new Promise(resolve=>setTimeout(resolve,n))
    for(const i of sequence){
      await sleep(260);pads[i].classList.add('lit');cue.textContent='Watch   /   '+(i+1)
      await sleep(520);pads[i].classList.remove('lit');cue.textContent='Watch'
    }
    cue.textContent='Your turn';active=true
  }
  $('start').onclick=()=>{sequence.length=0;next()}
}
function elevator(freight){
  const options=freight?(pos.x<-48?[0,3]:[0,1,2,3]):[0,1,2]
  modal('<small>Choose a landing</small><h2>'+(freight?'Stock lift':'Lantern Lift')+'</h2><div class="row" id="liftButtons"></div>')
  for(const i of options.filter(i=>i!==pos.l)){
    const b=document.createElement('button');b.textContent=levels[i]
    b.onclick=()=>{panel.close();lift={from:pos.l,to:i,t:0};keys.clear()};$('liftButtons').append(b)
  }
}
function dispatch(){
  modal('<small>Underway   /   staff express</small><h2>Choose a stop</h2><div class="row" id="stops"></div>')
  for(const [i,[x,z]] of service.entries()){
    if(Math.hypot(pos.x-x,pos.z-z)<2)continue
    const b=document.createElement('button')
    b.textContent=['Stock control','Drive Up & Go','West stock lift','East stock lift'][i]
    b.onclick=()=>{
      panel.close()
      keys.clear()
      const points=[]
      if(pos.z<53)points.push([-71,57])
      else points.push([pos.x,57])
      if(z<53)points.push([-71,57])
      points.push([x,z])
      shuttle={points,label:b.textContent}
    }
    $('stops').append(b)
  }
}
function rideShuttle(dt){
  const [x,z]=shuttle.points[0],dx=x-pos.x,dz=z-pos.z
  const dist=Math.hypot(dx,dz)
  if(dist<=dt*12){
    Object.assign(pos,{x,z})
    shuttle.points.shift()
    if(!shuttle.points.length){
      const title=shuttle.label;shuttle=null
      caption(byID.TUBE,title+'   •   Press E to take the stock lift.')
    }
  }else{
    const turn=Math.atan2(dx,dz)-pos.yaw
    pos.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*6)
    pos.p*=1-dt*5
    pos.x+=dx/dist*dt*12;pos.z+=dz/dist*dt*12
    $('story').textContent='Staff express   /   '+shuttle.label
  }
}
function board(){
  if(lift||shuttle)return
  if(train.ride){
    if(train.wait>0)go(platforms[train.at])
    else $('story').textContent='Doors open at the next station. Wait for the stop to step out.'
    return
  }
  if(pos.l===3){dispatch();return}
  train.board(pos.l);keys.clear()
}
function use(){
  if(lift||shuttle)return
  if(action==='play')kiosk()
  if(action==='train')board()
  if(action==='lift'||action==='freight')elevator(action==='freight')
}
function pause(){
  $('quiet').textContent=quiet?'Resume':'Pause'
  if(quiet)for(const {v} of videos)v.pause()
}
$('mapbtn').onclick=()=>map();$('find').onclick=catalog;$('info').onclick=guide;$('ride').onclick=board
$('close').onclick=()=>panel.close()
$('action').onclick=use
$('height').onclick=()=>{cart=!cart;$('height').textContent=cart?'Walk':'Cart';caption(current)}
$('quiet').onclick=()=>{quiet=!quiet;pause()}
$('prev').onclick=()=>go(bookmarks[(tour+bookmarks.length-1)%bookmarks.length])
$('next').onclick=()=>go(bookmarks[(tour+1)%bookmarks.length])
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
  if(drag){
    pos.yaw-=(e.clientX-drag[0])*.004
    pos.p=T.MathUtils.clamp(pos.p-(e.clientY-drag[1])*.004,-1.3,1.4);drag=[e.clientX,e.clientY]
  }
}
canvas.onlostpointercapture=()=>drag=null
for(const b of document.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
addEventListener('blur',()=>keys.clear())
addEventListener('keydown',e=>{
  if(panel.open||e.metaKey||e.ctrlKey||e.altKey)return
  const k=e.key.toLowerCase()
  if(!e.repeat){
    const cmd={m:()=>map(),e:use,f:board,c:$('height').onclick,'/':catalog}[k]
    if(cmd){e.preventDefault();cmd();return}
  }
  keys.add(k)
})
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
const input=(k,alt)=>Number(keys.has(k)||keys.has(alt))
function walk(dt){
  if(lift||shuttle||train.ride||!keys.size)return
  const f=input('w','arrowup')-input('s','arrowdown'),s=input('a','arrowleft')-input('d','arrowright')
  const step=dt*(keys.has('shift')?7:3.7)/Math.max(1,Math.hypot(f,s))
  const dx=(Math.sin(pos.yaw)*f+Math.cos(pos.yaw)*s)*step
  const dz=(Math.cos(pos.yaw)*f-Math.sin(pos.yaw)*s)*step
  const r=cart?.56:.34
  if(canWalk(pos.l,pos.x+dx,pos.z,r))pos.x+=dx
  if(canWalk(pos.l,pos.x,pos.z+dz,r))pos.z+=dz
  const n=nearest(pos)
  if(n!==current&&Math.hypot(pos.x-n.x,pos.z-n.z)<10.2)caption(n)
}
function frame(time){
  const dt=Math.max(0,Math.min(.08,(time-prev)*.001));prev=time
  if(shuttle)rideShuttle(dt)
  else walk(dt)
  if(!quiet||train.ride)train.update(dt)
  if(!quiet||!lastTime){now+=dt;for(const fn of ticks)fn(now);lastTime=time}
  let y=floors[pos.l]
  if(lift){
    lift.t=Math.min(1,lift.t+dt*.44)
    y=T.MathUtils.lerp(y,floors[lift.to],lift.t**2*(3-2*lift.t))
    if(lift.t>=1){pos.l=lift.to;lift=null;caption(nearest(pos))}
  }
  const ride=train.ride
  if(ride){
    camera.position.copy(train.eye);camera.lookAt(train.aim)
    $('title').textContent='Night Circuit'
    $('meta').textContent='NEXT   /   '+byID[platforms[train.next]].name
    $('story').textContent=train.wait>0?'Doors open at '+levels[train.at]+'. Press E to step onto the platform.':'Through the park   •   '+train.meters+' m circuit'
  }else{
    camera.position.set(pos.x,y+(cart?.95:1.65),pos.z)
    camera.lookAt(pos.x+Math.sin(pos.yaw),camera.position.y+Math.tan(pos.p),pos.z+Math.cos(pos.yaw))
  }
  action=ride?(train.wait>0?'train':''):lift||shuttle?'':near(pos)
  $('action').hidden=!action
  $('action').textContent=ride?'Exit':({lift:'Lift',freight:'Lift',train:'Board',play:'Play'}[action]||'')
  $('ride').textContent=ride?'Exit at stop':pos.l===3?'Shuttle':'Train'
  const under=!ride&&y<-.25
  for(let i=0;i<4;i++)decks[i].visible=i===3?under:!under
  exterior.visible=atrium.visible=train.g.visible=!under
  for(const deck of decks){
    for(const g of deck.children)if(g.userData.room){
      const dy=camera.position.y-g.position.y
      g.visible=(ride||lift||dy>=0&&dy<8)&&camera.position.distanceToSquared(g.position)<72**2
    }
  }
  for(const d of displays){
    d.g.visible=camera.position.distanceTo(d.g.getWorldPosition(V()))<21
  }
  for(const {v,screen} of videos){
    const playing=!quiet&&!under&&camera.position.distanceTo(screen.getWorldPosition(V()))<16
    if(playing&&v.paused)v.play().catch(()=>{})
    else if(!playing&&!v.paused)v.pause()
  }
  renderer.render(scene,camera)
  requestAnimationFrame(frame)
}
go('S9');pause()
window.study={go,pos,spot,rooms,rows,solids,canWalk,train,displays,ready:()=>ready,stats:()=>renderer.info.render}
requestAnimationFrame(frame)
Promise.all([populate(),...work]).then(([count])=>{
  if(count!==423)throw Error('Cast count '+count)
  ready=true;$('load').hidden=true
}).catch(e=>{$('load').textContent='Asset problem · '+e.message;console.error(e)})
