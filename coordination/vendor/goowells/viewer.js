import * as T from 'three'
import {createScanAudio} from 'audio'
import show from 'floor/goowells-live.js'
import {gooSteps,wet,dry,wellZ,counter} from 'floor/goowells-feature.js'

const $=s=>document.querySelector(s),canvas=$('#toy')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.002,16)
const key=new T.DirectionalLight(0xfffaee,1.65),rim=new T.DirectionalLight(0xff7ff5,.78)
key.position.set(-2,5,4);rim.position.set(4,1,-3)
scene.add(key,rim,new T.HemisphereLight(0xfffffb,0xe5a9ec,2.8))
const audio=createScanAudio(),page=$('main')
let muted=true,motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,playing=false
const bus={emit(type,notes){if(!muted)audio.play(notes)}}
function assemble(reduced){
  const stage=new T.Group()
  scene.add(stage)
  let slots
  const draw=show({scene:stage,track(){},shop:{register(bank){slots=bank.slots}},reduced,bus})
  const content=stage.children[0]
  content.rotation.y=0
  content.position.set(-(wet+dry)/2,-counter,-wellZ)
  const mesh=n=>content.getObjectByName(n)
  const body=mesh('Twin wells'),art=mesh('Wink seals')
  content.remove(body,art,mesh('Sludge Wink'))
  return {stage,content,body,art,draw,slots,targets:[mesh('Wet ooze'),mesh('Wink plush'),mesh('Dry beads')]}
}
const live=assemble(false),still=assemble(true)
let app=motion?live:still
const model=new T.Group()
for(const piece of [live.body,live.art])model.add(new T.Mesh(piece.geometry,piece.material))
model.scale.setScalar(.001)
scene.add(model)
function studioBase(){
  const shape=new T.Group()
  const stock={box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,32)}
  function put(kind,u,h,v,w,H,d,color,rx=0,ry=0,rz=0){
    if(u>5.21)return
    const m=new T.Mesh(stock[kind],new T.MeshPhongMaterial({color,shininess:49}))
    m.position.set(u,h,v);m.scale.set(w,H,d);m.rotation.set(rx,ry,rz,'YXZ')
    shape.add(m)
  }
  function tag(text,u,h,v,a,w,H,bg,fg){
    if(u>5.21)return
    const p=document.createElement('canvas')
    p.width=704;p.height=112
    const ctx=p.getContext('2d')
    ctx.fillStyle=bg;ctx.fillRect(0,0,p.width,p.height)
    ctx.fillStyle=fg;ctx.font='900 68px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(text,p.width/2,57,624)
    const tex=new T.CanvasTexture(p)
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const m=new T.Mesh(new T.PlaneGeometry(w,H),new T.MeshBasicMaterial({map:tex}))
    m.position.set(u,h,v)
    shape.add(m)
  }
  gooSteps({put,box:(...p)=>put('box',...p),label:tag})
  shape.position.copy(live.content.position)
  return shape
}
const base=studioBase()
scene.add(base)
function turntable(){
  const table=new T.Group()
  const metal=new T.CylinderGeometry(.097,.099,.007,52)
  const cap=new T.Mesh(metal,new T.MeshPhongMaterial({color:0x47125d,shininess:76}))
  cap.position.y=-.0037
  table.add(cap)
  for(const [h,r,c] of [[-.0014,.098,0xff70bd],[-.005,.099,0xd5ff18]]){
    const band=new T.Mesh(new T.TorusGeometry(r,.00063,8,64),new T.MeshBasicMaterial({color:c}))
    band.position.y=h;band.rotation.x=Math.PI/2
    table.add(band)
  }
  const contact=new T.Mesh(new T.BoxGeometry(.145,.0001,.083),new T.MeshBasicMaterial({color:0x230c29}))
  contact.position.y=-.00006;table.add(contact)
  return table
}
const stand=turntable()
scene.add(stand)

let angle=-.33,pitch=.334,drag
function fit(){
  const r=playing?2.15:.326,target=playing?.419:.049
  camera.position.set(r*Math.sin(angle)*Math.cos(pitch),target+r*Math.sin(pitch),r*Math.cos(angle)*Math.cos(pitch))
  camera.lookAt(0,target,0)
  camera.zoom=1;camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
  const box=new T.Box2()
  const point=(x,y,z)=>box.expandByPoint(new T.Vector3(x,y,z).project(camera))
  function extent(left,right,bottom,top,back,front){
    for(const x of [left,right])for(const y of [bottom,top])for(const z of [back,front])point(x,y,z)
  }
  if(playing){
    // Reserve space for the actual sweep of Wink, the spout and the stand.
    extent(-.515,.515,0,.12,-.56,.29)
    extent(-.48,.468,.083,.829,-.228,.233)
    extent(-.52,-.051,.487,.809,-.115,.123)
  }else{
    extent(-.072,.072,0,.055,-.041,.041)
    extent(-.072,.072,.054,.104,-.041,-.038)
    for(let i=0;i<48;i++){
      const a=Math.PI*i/24
      point(.101*Math.cos(a),-.01,.101*Math.sin(a))
      point(.101*Math.cos(a),0,.101*Math.sin(a))
    }
  }
  const center=box.getCenter(new T.Vector2()),d=box.getSize(new T.Vector2())
  camera.zoom=1.89/Math.max(d.x,d.y)
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[8]+=camera.zoom*center.x
  camera.projectionMatrix.elements[9]+=camera.zoom*center.y
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}
let until=0,choice=-1
function render(t=performance.now()*.001){
  if(playing){
    app.draw(t)
    const disabled=motion&&t<until
    for(const b of [$('#pop'),$('#pour')])if(b.disabled!==disabled)b.disabled=disabled
    const text=disabled?(choice?'The spout folds back, then the beads tumble into the ooze.':'Up goes Wink on a spring of ooze!'):
      choice===1?'Now pop Wink up and watch the beads fly.':
      choice===0?'Wink is ready for another sprinkle of beads.':
      'Pour the beads into the wet well, then pop Wink out of the ooze.'
    if($('p').textContent!==text)$('p').textContent=text
  }
  renderer.render(scene,camera)
}
function move(a,p){
  angle=a
  pitch=Math.max(.027,Math.min(1.512,p))
  fit()
  render()
}
function resize(){
  const {width,height}=canvas.getBoundingClientRect()
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(width,height,false)
  camera.aspect=width/height
  fit();render()
}
function swap(demo){
  playing=demo
  choice=-1
  until=0
  page.classList.toggle('play',playing)
  app=motion?live:still
  live.stage.visible=playing&&motion
  still.stage.visible=playing&&!motion
  model.visible=stand.visible=!playing
  base.visible=playing
  $('h1').textContent=playing?'Mix your own':'Twin-Well Goo Kit'
  $('p').textContent='Turn the kit to see the two windows and follow each tear strip over the lid.'
  $('#swap').lastChild.textContent=playing?'See the kit':' Try the wells'
  $('#motion').textContent=motion?'Motion on':'Motion off'
  $('#motion').setAttribute('aria-pressed',String(motion))
  move(playing?-.208:-.33,playing?.206:.334)
}
function touch(i){
  const t=performance.now()*.001
  if(!playing)swap(true)
  if(motion&&t<until)return
  choice=i
  if(!muted)audio.unlock()
  app.draw(t);app.slots[i].demo()
  until=t+(i?2.38:1.27)
  render(t)
}
$('#swap').onclick=()=>swap(!playing)
$('#motion').onclick=()=>{
  const a=angle,p=pitch
  motion=!motion
  swap(playing)
  move(a,p)
}
$('#sound').onclick=()=>{
  muted=!muted
  audio.setMuted(muted)
  if(!muted){audio.unlock();audio.play([[13,0,.21,.22,2100]])}
  $('#sound').textContent=muted?'Sound off':'Sound on'
  $('#sound').setAttribute('aria-pressed',String(!muted))
}
$('#front').onclick=()=>move(0,playing?.093:.162)
$('#top').onclick=()=>move(0,1.315)
$('#prev').onclick=()=>move(angle-.491,pitch)
$('#next').onclick=()=>move(angle+.491,pitch)
$('#pop').onclick=()=>touch(0)
$('#pour').onclick=()=>touch(1)
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
  if(['1','2'].includes(e.key))touch(Number(e.key)-1)
})
canvas.onkeydown=e=>{
  if(e.key==='Home'){e.preventDefault();swap(playing)}
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  move(angle+(e.key==='ArrowLeft'?-.16:e.key==='ArrowRight'?.16:0),pitch+(e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0))
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,angle,pitch}
}
canvas.onpointermove=e=>{
  if(drag)move(drag.angle+(drag.x-e.clientX)*4/canvas.clientWidth,drag.pitch+(e.clientY-drag.y)*2.2/canvas.clientHeight)
}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointerup=e=>{
  if(!playing||!drag||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)return
  const b=canvas.getBoundingClientRect(),pointer={x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height}
  const ray=new T.Raycaster()
  ray.setFromCamera(pointer,camera)
  const hit=ray.intersectObjects(app.targets,true)[0]
  if(hit)touch(hit.object===app.targets[2]?1:0)
}
function tick(t){
  if(playing&&motion&&!document.hidden)render(t*.001)
  requestAnimationFrame(tick)
}
window.onresize=resize
T.DefaultLoadingManager.onLoad=()=>{render();page.dataset.ready='yes'}
resize();swap(false);requestAnimationFrame(tick)
