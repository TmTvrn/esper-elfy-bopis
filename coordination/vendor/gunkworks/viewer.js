import * as T from 'three'
import {createScanAudio} from 'audio'
import {pumpDemo} from 'floor/gunkworks-live.js'
import {smooth,station,unboxed} from './package.js'

const $=s=>document.querySelector(s)
const canvas=$('canvas'),main=$('main'),stages=[...document.querySelectorAll('footer button')]
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const scene=new T.Scene(),camera=new T.OrthographicCamera(-300,300,300,-300,10,4200)
function light(color,intensity,x,y,z){
  const lamp=new T.DirectionalLight(color,intensity)
  lamp.position.set(x,y,z)
  scene.add(lamp)
}
scene.add(new T.HemisphereLight(0xfffaff,0xf8bee6,2.42))
light(0xfff1cc,1.61,-3,5,4)
light(0x9cfff6,1.29,5,2,-3)
light(0xfd77c8,1.12,-4,1,-2)
const sound=createScanAudio()
let muted=true,motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const bus={emit(type,notes){if(!muted&&type==='sound')sound.play(notes)}}
const toy=station(),work=pumpDemo({bus})
scene.add(toy.root,work.demo)
work.demo.position.set(-20.5,0,100)

const targets=[0,unboxed,1],headlines=['Make your own goo','Meet Bubblepox','Mix a batch']
const copy=[
  'Open the carton to meet Bubblepox, a squeeze pump with a mischievous grin.',
  'A clear hose curls between the pump and the lime cup. Pull them apart to start mixing.',
  'Squeeze Bubblepox to fill the cup. Turn the purple paddle to whip up a new color.'
]
const steps=[[-.276,.222],[-.463,.174],[-.146,.172]]
let angle=steps[0][0],pitch=steps[0][1],ratio=1,drag
let progress=0,choice=0,transition,queued=-1,stop=0,action=-1,offset=0
const now=()=>performance.now()*.001
const {PI,cos,sin,min,max}=Math

// Fit the physical envelope of each step, including the moving tongue.
// Leave room for the expelled foam and the front edge of the pressure dial.
function frame(){
  const t=progress,flaps=smooth(.173,.34,t),lift=smooth(.344,unboxed,t)
  const remove=smooth(unboxed,.82,t),release=smooth(.75,1,t)
  const low=-24-260*lift+285*remove-7*release
  const width=210+48*flaps-70*remove
  const high=320+245*smooth(.009,.167,t)-260*lift-56*remove-31*release
  const back=-100-120*smooth(.149,.231,t)+135*remove
  camera.position.set(1830*cos(pitch)*sin(angle),1830*sin(pitch),1830*cos(pitch)*cos(angle))
  camera.lookAt(0,0,0)
  camera.updateMatrixWorld()
  const b=new T.Box2(),v=new T.Vector3()
  function point(x,y,z){b.expandByPoint(v.set(x,y,z).applyMatrix4(camera.matrixWorldInverse))}
  for(const x of [-width,width])for(const y of [low+23,high])for(const z of [back,100])point(x,y,z)
  for(let i=0;i<48;i++){
    const a=i*PI/24
    const x=(247-22*remove)*sin(a),z=(247-38*remove)*cos(a)
    point(x,low,z);point(x,low+24,z)
  }
  const center=b.getCenter(new T.Vector2()),size=b.getSize(new T.Vector2())
  const h=max(size.x/ratio,size.y)*.53
  camera.top=center.y+h;camera.bottom=center.y-h
  camera.left=center.x-ratio*h;camera.right=center.x+ratio*h
  camera.updateProjectionMatrix()
}

function render(){
  frame()
  renderer.render(scene,camera)
}
function rotate(y,x){
  angle=y
  pitch=min(1.53,max(-.089,x))
  render()
}
function resize(){
  const {width,height}=canvas.getBoundingClientRect()
  ratio=width/height
  renderer.setPixelRatio(min(2,devicePixelRatio))
  renderer.setSize(width,height,false)
  render()
}
function announce(text){if($('p').textContent!==text)$('p').textContent=text}
function update(){
  main.id=choice===2?'mixing':'opening'
  $('h1').textContent=headlines[choice]
  announce(copy[choice])
  $('#next').firstChild.textContent=choice===0?'Open the kit ':'Try the mixer '
  $('#next span').textContent=choice===0?'↑':'→'
  for(const [i,btn] of stages.entries()){
    btn.classList.toggle('selected',i===choice)
    if(i===choice)btn.setAttribute('aria-current','step')
    else btn.removeAttribute('aria-current')
  }
  $('#motion').textContent=motion?'Motion on':'Motion off'
  $('#motion').setAttribute('aria-pressed',String(motion))
}
function pose(t){
  progress=t
  toy.pose(t)
  work.demo.visible=t===1
}
function completeAction(){
  if(action===-1)return
  work.draw(stop+offset)
  announce(action===0?'There it goes! Try the paddle, or pump again for the next color.':
    'Look at that foam! Squeeze Bubblepox again to add a different color.')
  action=-1
  $('#pump').disabled=$('#stir').disabled=false
}
function press(i){
  if(transition||choice!==2){
    queued=i
    if(choice!==2)go(2)
    return
  }
  if(action!==-1)return
  const clock=now()
  action=i
  work.draw(clock+offset)
  work.touch(i)
  stop=clock+1.58
  if(motion){
    announce(i===0?'Follow the stream of goo through the clear hose.':'The paddle spins and the foam pops over the rim!')
    $('#pump').disabled=$('#stir').disabled=true
    kick()
  }else{
    completeAction()
    offset+=1.58
    render()
  }
}
function arrive(){
  pose(targets[choice])
  transition=null
  rotate(...steps[choice])
  announce(copy[choice])
  if(queued!==-1&&choice===2){
    const i=queued
    queued=-1
    press(i)
  }
}
function go(i){
  if(action!==-1){completeAction();offset+=1.58}
  if(i!==2)queued=-1
  choice=i
  update()
  if(!motion||targets[i]===progress){arrive();return}
  const end=targets[i]
  transition={start:now(),duration:Math.abs(end-progress)*3.16,from:progress,end,angle,pitch}
  if(!muted)sound.play([[3,0,.15,.19,1760],[10,.091,.26,.15,2480]])
  kick()
}

let ticking=false
function play(){
  ticking=false
  const clock=now()
  if(transition){
    const e=transition,f=min(1,(clock-e.start)/e.duration)
    if(f>=1)arrive()
    else{
      pose(e.from+(e.end-e.from)*f)
      const ease=smooth(0,.87,f)
      angle=e.angle+Math.atan2(sin(steps[choice][0]-e.angle),cos(steps[choice][0]-e.angle))*ease
      pitch=e.pitch+(steps[choice][1]-e.pitch)*ease
      render()
    }
  }
  if(action!==-1){
    if(clock>=stop)completeAction()
    else work.draw(clock+offset)
    render()
  }
  if(transition||action!==-1)kick()
}
function kick(){
  if(!ticking){ticking=true;requestAnimationFrame(play)}
}

for(const [i,button] of stages.entries())button.onclick=()=>go(i)
$('#next').onclick=()=>go(Math.min(2,choice+1))
$('#pump').onclick=()=>press(0)
$('#stir').onclick=()=>press(1)
$('#sound').onclick=()=>{
  muted=!muted
  sound.setMuted(muted)
  if(!muted){sound.unlock();sound.play([[12,0,.29,.24,2100]])}
  $('#sound').setAttribute('aria-pressed',String(!muted))
  $('#sound').textContent=muted?'Sound off':'Sound on'
}
$('#motion').onclick=()=>{
  motion=!motion
  update()
  if(!motion){
    if(transition)arrive()
    if(action!==-1){completeAction();offset+=1.58;render()}
  }
}
$('#left').onclick=()=>rotate(angle-.491,pitch)
$('#right').onclick=()=>rotate(angle+.491,pitch)
$('#front').onclick=()=>rotate(0,.105)
$('#back').onclick=()=>rotate(PI,.137)
$('#above').onclick=()=>rotate(0,1.35)

canvas.onpointerdown=e=>{
  if(transition)return
  drag={x:e.clientX,y:e.clientY,angle,pitch}
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
  if(drag)rotate(drag.angle+4*(drag.x-e.clientX)/canvas.clientWidth,drag.pitch+2.5*(e.clientY-drag.y)/canvas.clientHeight)
}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointerup=e=>{
  if(!drag||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)return
  if(choice<2){go(choice+1);return}
  const b=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
  const hit=ray.intersectObjects(work.demo.children,true)[0]
  if(hit)press(hit.point.x<78?0:1)
}
canvas.onkeydown=e=>{
  if(e.key==='Home'){e.preventDefault();rotate(...steps[choice])}
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  rotate(angle+(e.key==='ArrowLeft'?-.153:e.key==='ArrowRight'?.153:0),pitch+(e.key==='ArrowUp'?.116:e.key==='ArrowDown'?-.116:0))
}
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
  if(['1','2'].includes(e.key))press(Number(e.key)-1)
})
window.addEventListener('resize',resize)
T.DefaultLoadingManager.onLoad=()=>{render();main.dataset.ready='yes'}
pose(0);update();resize()
