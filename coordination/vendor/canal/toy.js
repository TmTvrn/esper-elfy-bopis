import * as T from 'three'
import {canal} from '../../../art-source/shelf-atlas/display-lab/floor/play-tables.js'
import {dewdropMinnowCast} from '../../../art-source/shelf-atlas/display-lab/floor/dewdrop-minnow-cast.js'
import {canalSite} from '../../../art-source/shelf-atlas/display-lab/floor/canal-feature.js'
import showcase from '../../../art-source/shelf-atlas/display-lab/floor/canal-live.js'
import {createScanAudio} from '../../../archive/gray-store/src/ui/scan-audio.js'

const $=selector=>document.querySelector(selector)
const canvas=$('#scene'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.045,16)
const {x,z,yaw}=canalSite
const light=new T.DirectionalLight(0xfff6df,1.7)
light.position.set(x+2,5,z+3)
light.target.position.set(x,1,z)
scene.add(light,light.target,new T.HemisphereLight(0xeafbff,0xe5c6ee,1.8))
const table=new T.Group()
table.position.set(x,0,z)
table.rotation.y=yaw
scene.add(table)
const stock={box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,20),bead:new T.SphereGeometry(.5,14,8)}
function put(kind,u,h,w,s,t,d,tint,rx=0,ry=0,rz=0){
  const p=new T.Mesh(stock[kind],new T.MeshPhongMaterial({color:tint,shininess:40}))
  p.position.set(u,h,w)
  p.rotation.set(rx,ry,rz,'YXZ')
  p.scale.set(s,t,d)
  table.add(p)
}
const box=(...p)=>put('box',...p)
function label(text,u,h,w,ry,width,height,bg,fg){
  const art=document.createElement('canvas')
  art.width=Math.ceil(120*width/height);art.height=120
  const g=art.getContext('2d')
  g.fillStyle=bg;g.fillRect(0,0,art.width,120)
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle'
  g.font='800 80px sans-serif';g.fillText(text,art.width/2,64,art.width*.9)
  const texture=new T.CanvasTexture(art)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  const p=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture}))
  p.position.set(u,h,w);p.rotation.y=ry
  table.add(p)
}
function figure(id,u,h,w,size,angle){
  const p=new T.Mesh(dewdropMinnowCast(),new T.MeshBasicMaterial({vertexColors:true}))
  p.position.set(u,h,w)
  p.rotation.y=angle;p.scale.setScalar(size)
  table.add(p)
}
box(0,.703,0,3.32,.153,1.32,0x092b5a)
box(0,.771,0,3.328,.026,1.328,0xff762b)
box(0,.63,0,3.21,.026,1.301,0x2ae6dc)
for(const u of [-1.336,1.334])for(const w of [-.51,.51])
  put('rod',u,.606,w,.216,.05,.216,0x041435)
canal({box,put,label,figure})
const audio=createScanAudio()
let muted=true
const bus={emit:(key,notes)=>{if(!muted)audio.play(notes)}}
const controls=[...$('#actions').children],message=$('p')
let angle=.438,pitch=.535,drag,top=false
const ray=new T.Raycaster(),corners=[]
for(const dx of [-.676,.676])for(const dy of [.56,1.56])for(const dz of [-1.66,1.66])corners.push(new T.Vector3(x+dx,dy,z+dz))
function frame(){
  const bounds=canvas.getBoundingClientRect()
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  renderer.setSize(bounds.width,bounds.height,false)
  camera.aspect=bounds.width/bounds.height
  aim()
}
function aim(){
  const r=5.25
  camera.position.set(x+r*Math.cos(angle)*Math.cos(pitch),1.04+r*Math.sin(pitch),z-r*Math.sin(angle)*Math.cos(pitch))
  camera.lookAt(x,1.04,z)
  camera.zoom=1
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
  let extent=0
  for(const p of corners){
    const q=p.clone().project(camera)
    extent=Math.max(extent,Math.abs(q.x),Math.abs(q.y))
  }
  camera.zoom=.97/extent
  camera.updateProjectionMatrix()
}
function install(reduced){
  const layer=new T.Group()
  scene.add(layer)
  let slots
  const draw=showcase({scene:layer,track(){},reduced,bus,shop:{register(bank){slots=bank.slots}}})
  const hit=['Start lever','Cherry boost','Gold boost','Tie button'].map(name=>layer.getObjectByName(name))
  return {reduced,layer,draw,slots,hit,start:-100,last:-100,hasPlayed:false}
}
const live=install(false),still=install(true)
let app=matchMedia('(prefers-reduced-motion: reduce)').matches?still:live
function select(next){
  app=next
  live.layer.visible=app===live
  still.layer.visible=app===still
  $('#motion').textContent=app.reduced?'Motion off':'Motion on'
  $('#motion').setAttribute('aria-pressed',String(!app.reduced))
  update(performance.now()*.001)
}
function push(i){
  const t=performance.now()*.001,age=t-app.start
  if((age>=3.49&&age<6)||t-app.last<.18)return
  if(!muted)audio.unlock()
  if(age>=6)app.start=app.reduced?t-6.1:t
  app.hasPlayed=true
  app.last=t
  app.draw(t)
  app.slots[i].demo()
  update(t)
}
function update(t){
  const age=t-app.start
  app.draw(t)
  const id=app.layer.getObjectByName('Winner').material.color.getHex()
  const winning=id===0xff2542?'Cherry':id===0xffc821?'Gold':'Tie'
  const note=age<.98?'The first gate is opening.':
    age<2.52?'Pick Cherry, Gold or a tie.':
    age<3.49?'Watch the water level change. Last chance to choose!':
    age<5.2?'The second gate is open. Here they come!':
    app.hasPlayed?(winning==='Tie'?'A perfect tie!':winning+' wins!')+' Race back through the lock.':
    app.reduced?'Choose a winner or tap Race to see the result.':
    'Pull the lever, then choose a boat before the second gate opens.'
  if(note!==message.textContent)message.textContent=note
  for(const [i,b] of controls.entries()){
    const selected=app.hasPlayed&&i===(['Cherry','Gold','Tie'].indexOf(winning)+1)
    if(b.getAttribute('aria-pressed')!==String(selected))b.setAttribute('aria-pressed',String(selected))
    const disabled=age>=3.49&&age<6
    if(b.disabled!==disabled)b.disabled=disabled
  }
  renderer.render(scene,camera)
}
for(const [i,b] of controls.entries())b.onclick=()=>push(i)
window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
  const i=['e','1','2','3'].indexOf(e.key.toLowerCase())
  if(i>=0){e.preventDefault();push(i)}
})
$('#motion').onclick=()=>select(app===live?still:live)
$('#sound').onclick=()=>{
  muted=!muted
  audio.setMuted(muted)
  if(!muted){audio.unlock();audio.play([[11,0,.225,.23,2300]])}
  $('#sound').setAttribute('aria-pressed',String(!muted))
  $('#sound').textContent=muted?'Sound off':'Sound on'
}
$('#top').onclick=()=>{
  top=!top
  angle=top?0:.438
  pitch=top?1.485:.535
  $('#top').textContent=top?'Front view':'Top view'
  $('#top').setAttribute('aria-pressed',String(top))
  aim();update(performance.now()*.001)
}
function move(a,p){
  angle=a
  pitch=Math.max(.02,Math.min(1.495,p))
  top=false
  $('#top').textContent='Top view'
  $('#top').setAttribute('aria-pressed','false')
  aim();update(performance.now()*.001)
}
canvas.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  move(angle+(e.key==='ArrowLeft'?.1:e.key==='ArrowRight'?-.1:0),pitch+(e.key==='ArrowUp'?.11:e.key==='ArrowDown'?-.11:0))
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,angle,pitch}
}
canvas.onpointermove=e=>{
  if(!drag)return
  move(drag.angle+(e.clientX-drag.x)*3.4/canvas.clientWidth,drag.pitch+(e.clientY-drag.y)*2/canvas.clientHeight)
}
canvas.onpointerup=e=>{
  if(!drag||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)return
  const b=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
  const hit=ray.intersectObjects(app.hit)[0]
  if(hit)push(app.hit.indexOf(hit.object))
}
canvas.onlostpointercapture=()=>drag=null
window.onresize=()=>{frame();update(performance.now()*.001)}
function tick(now){
  if(!app.reduced&&!document.hidden)update(now*.001)
  requestAnimationFrame(tick)
}
frame();select(app);requestAnimationFrame(tick)
