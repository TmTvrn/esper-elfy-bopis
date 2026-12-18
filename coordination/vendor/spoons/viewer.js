import * as T from 'three'
import {sipfruit} from 'floor/sipfruit.js'
import {createScanAudio} from 'audio'
import {menu,sizes,recipe,round} from './flavors.mjs'

const $=id=>document.getElementById(id)
const canvas=$('toy'),art=document.querySelector('.art'),choices=document.querySelector('.choices')
const audio=createScanAudio(),modal=document.querySelector('dialog')
let sound=false,still=matchMedia('(prefers-reduced-motion: reduce)').matches
let phase='sample',game,order,level=0,beat=0,wait=0,chosen=-1,age=2,clock=1.86
let yaw=0,tilt=.102,targetYaw=yaw,targetTilt=tilt,grab,dirty=true
const buttons=menu.map(([name,brand,,tone],i)=>{
  const b=document.createElement('button')
  b.className='pick'
  b.style.setProperty('--flavor',tone)
  b.innerHTML='<span class="number">'+(i+1)+'</span><span><b>'+name+'</b><span class="brand">'+brand+'</span></span>'
  b.onclick=()=>taste(i)
  choices.append(b)
  return b
})

function play(notes){if(sound){audio.unlock();audio.play(notes)}}
function options(){
  $('audio').textContent=sound?'Sound on':'Sound off'
  $('audio').setAttribute('aria-pressed',String(sound))
  $('still').textContent=still?'Motion off':'Motion on'
  $('still').setAttribute('aria-pressed',String(!still))
}
$('audio').onclick=()=>{
  audio.setMuted(sound)
  sound=!sound
  options()
  if(phase!=='show')play([[0,0,.3,.49,3300],[7,.095,.38,.47,3300]])
}
$('still').onclick=()=>{still=!still;dirty=true;options()}
$('badge').onclick=()=>{modal.showModal()}
$('close').onclick=()=>modal.close()
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
options()

function mark(i){
  for(const [j,b] of buttons.entries())b.classList.toggle('lit',j===i)
}
function scoop(i){
  chosen=i;age=0;dirty=true
  mark(i)
  const tone=menu[i][4]
  play([[tone,0,.44,.81,3300],[tone+12,.04,.34,.29,4200]])
}
function announce(title,text){
  $('title').textContent=title
  $('msg').textContent=text
}
function switchTo(next){
  phase=next
  const locked=!['sample','guess'].includes(phase)
  for(const b of buttons)b.disabled=locked
  $('exit').hidden=next==='sample'
  $('primary').hidden=['guess','miss'].includes(phase)
  $('primary').disabled=phase==='show'
  $('primary').textContent=({sample:'Play a round',show:'Watch the spoons',win:'Play again',served:'Next round'})[phase]||''
  $('again').hidden=!['guess','miss'].includes(phase)
  $('again').textContent=phase==='miss'?'Try again':'Repeat order'
  $('ticket').textContent=next==='sample'?'The tasting room':'Order '+(level+1)+' of '+sizes.length
  document.body.dataset.phase=phase
}
function beads(){
  $('order').replaceChildren()
  if(phase==='sample')return
  for(const [n,key] of game.answer.entries()){
    const bead=document.createElement('span')
    const done=phase==='show'?n===beat-1:n<game.at
    bead.className='bead'+(done?' lit':'')
    bead.style.setProperty('--flavor',menu[key][3])
    bead.textContent=done?String(key+1):''
    $('order').append(bead)
  }
}
function taste(i){
  if(phase!=='sample'&&phase!=='guess')return
  scoop(i)
  const [name,,note]=menu[i]
  if(phase==='sample'){announce(name,note);return}
  const at=game.at,result=game.attempt(i)
  if(result==='miss'){
    switchTo('miss')
    announce('One spoon off','Spoon '+(at+1)+' was '+menu[game.answer[at]][0]+'. Try the same recipe again.')
  }else if(result==='served'){
    if(level===sizes.length-1){
      switchTo('win')
      announce('All six served!','The tasting room is yours. Mix a new order or play your own tune.')
      play([[5,.17,.4,.65,3900],[10,.31,.5,.61,3900],[12,.48,.75,.58,3900]])
    }else{
      switchTo('served')
      announce('Order served!','Next time, Sipfruit adds one more spoon.')
    }
  }else $('msg').textContent=name+'  ·  '+game.at+' of '+game.answer.length+' served. Which comes next?'
  beads()
}
function show(){
  beat=0;wait=.42;chosen=-1;age=2;dirty=true;mark(-1)
  targetTilt=.102;targetYaw=Math.round(yaw/(2*Math.PI))*2*Math.PI
  game=round(order,level)
  switchTo('show')
  announce('Watch Sipfruit','Remember the '+game.answer.length+' spoons in order.')
  beads()
}
function step(dt){
  if(phase!=='show')return
  wait-=dt
  if(wait>0)return
  if(beat<game.answer.length){
    const i=game.answer[beat++]
    scoop(i)
    $('msg').textContent=String(i+1)+'  ·  '+menu[i][0]
    beads()
    wait=.96
  }else{
    mark(-1)
    switchTo('guess')
    announce('Your turn','Tap the '+game.answer.length+' spoons in the same order.')
    beads()
  }
}
$('primary').onclick=()=>{
  if(phase==='served')level++
  else{order=recipe();level=0}
  show()
}
$('again').onclick=show
function reset(){
  switchTo('sample')
  $('title').innerHTML='A bite of <i>starlight</i>'
  $('msg').textContent='Try a spoon, or see if you can remember Sipfruit’s order.'
  mark(-1);beads();age=2;chosen=-1;dirty=true
}
$('exit').onclick=reset
window.addEventListener('keydown',e=>{
  if(modal.open||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
  if(/^[1-6]$/.test(e.key))taste(+e.key-1)
  if(e.key==='Escape'&&phase!=='sample')reset()
  if(document.activeElement!==canvas)return
  if(e.key==='ArrowLeft')targetYaw-=.25
  else if(e.key==='ArrowRight')targetYaw+=.25
  else if(e.key==='Home'){targetYaw=0;targetTilt=.102}
  else return
  e.preventDefault();dirty=true
})
reset()

function build(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  const scene=new T.Scene(),root=new T.Group()
  scene.add(root)
  const camera=new T.OrthographicCamera(-632,632,605,-599,1,6400)
  camera.position.z=3600
  const {pose,spoons}=sipfruit(root)
  const light=(col,p,x,y,z)=>{
    const l=new T.DirectionalLight(col,p)
    l.position.set(x,y,z);scene.add(l)
  }
  light(0xfff1d8,2.03,-3.5,5.1,3.4)
  light(0xffbaa1,1.63,3.8,2.1,-2)
  light(0x75ffef,.67,-3,-3,-2)
  scene.add(new T.HemisphereLight(0xffefd6,0xffc5ca,1.211))
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2))
    renderer.setSize(Math.max(art.clientWidth,1),Math.max(art.clientHeight,1),false)
    dirty=true
  }
  new ResizeObserver(resize).observe(art)
  resize()
  const heads=spoons.map(({pivot})=>pivot.children[0])
  const ray=new T.Raycaster()
  function pick(x,y){
    const r=canvas.getBoundingClientRect()
    ray.setFromCamera({x:2*(x-r.left)/r.width-1,y:1-2*(y-r.top)/r.height},camera)
    const hit=ray.intersectObject(root,true)[0]
    if(hit){
      if(heads.includes(hit.object))taste(heads.indexOf(hit.object))
      return
    }
    // A narrow rim between two berries should be as easy to hit with
    // a finger as the biggest berry. Never reach through the body.
    let best=-1,distance=Math.max(22,.079*r.width)
    for(const [i,{tip,pivot}] of spoons.entries()){
      const v=new T.Vector3(...tip)
      v.y+=27
      pivot.localToWorld(v).project(camera)
      const d=Math.hypot((1+v.x)*r.width/2+r.left-x,(1-v.y)*r.height/2+r.top-y)
      if(d<distance){best=i;distance=d}
    }
    if(best>=0)taste(best)
  }
  canvas.onpointerdown=e=>{
    if(e.button||grab)return
    canvas.setPointerCapture(e.pointerId)
    grab={x:e.clientX,y:e.clientY,a:targetYaw,b:targetTilt,id:e.pointerId,drag:false}
  }
  canvas.onpointermove=e=>{
    if(!grab||grab.id!==e.pointerId)return
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y
    if(!grab.drag&&Math.hypot(dx,dy)<5)return
    grab.drag=true
    targetYaw=grab.a+dx*5/canvas.clientWidth
    targetTilt=T.MathUtils.clamp(grab.b+dy*2/canvas.clientHeight,-.63,.78)
    dirty=true
  }
  canvas.onpointerup=e=>{
    if(!grab||grab.id!==e.pointerId)return
    if(!grab.drag)pick(e.clientX,e.clientY)
    grab=null
  }
  canvas.onlostpointercapture=()=>{grab=null}
  return dt=>{
    if(still&&!dirty)return
    const f=still?1:1-Math.exp(-16*dt)
    yaw+=(targetYaw-yaw)*f;tilt+=(targetTilt-tilt)*f
    root.rotation.set(tilt,yaw,0,'YXZ')
    if(!still)clock+=dt
    const lift=age>=.72?0:still?1:Math.sin(Math.PI*Math.pow(age/.72,.71))
    pose(clock,chosen,lift)
    renderer.render(scene,camera)
    dirty=false
  }
}

let draw
try{
  draw=build()
}catch{
  // The complete memory game is also playable on a device without 3D.
  art.hidden=true
  $('flat').src=document.querySelector('dialog img').src
  $('flat').hidden=false
  $('still').hidden=true
  $('hint').textContent='Choose a flavor below or use keys 1–6'
}
let last=performance.now()
function animate(time){
  const dt=Math.min(.2,(time-last)/1000)
  last=time
  if(!document.hidden&&!modal.open){
    const earlier=age
    age+=dt
    if(age>=.72&&earlier<.72){dirty=true;mark(-1)}
    step(dt)
    draw?.(dt)
  }
  requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
