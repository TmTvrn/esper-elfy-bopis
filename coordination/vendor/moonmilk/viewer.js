import * as T from 'three'
import {createScanAudio} from 'audio'
import {nightShake,duration} from 'floor/dipper-wash.js'
import {pantryPrints} from 'floor/pantry.js'
import {nightPrint,nightInks,constellation} from 'floor/moonmilk-press.js'
import {trace,flights,song} from './sky.mjs'

const $=s=>document.getElementById(s)
const canvas=$('scene'),button=$('main'),body=document.body,stage=$('stage')
const press=pantryPrints(nightInks,nightPrint)
const audio=createScanAudio()
let sound=false,still=matchMedia('(prefers-reduced-motion: reduce)').matches
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,18)
const root=new T.Group(),rig=new T.Group()
root.add(rig)
scene.add(root)
root.position.set(.01,-.042,0)
rig.position.set(-.065,-.624,0)
rig.scale.setScalar(.001)
const pour=nightShake(rig,press)
function light(c,p,x,y,z){
  const l=new T.DirectionalLight(c,p)
  l.position.set(x,y,z)
  scene.add(l)
}
light(0xfff0de,1.84,-2.8,5,3)
light(0xbdbbff,1.75,3,3,-2)
light(0xfc7993,.63,3.5,-2,2)
scene.add(new T.HemisphereLight(0xfff2ff,0xffc5e0,1.365))
let renderer
try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:true})
  renderer.setClearColor(0,0)
}catch{
  $('fail').hidden=false
  $('fail').textContent='WebGL is unavailable. You can still play the star chart.'
}
let drawing=true,stillShot=1.56,round=0,chart=trace(),mode='ready'
let yaw=-.073,dest=yaw,tilt=.071,pitch=tilt,grab,age=0,last=0,clock=0,dirty=true
function size(){
  const w=stage.clientWidth,h=stage.clientHeight,aspect=w/h
  if(!renderer||!w||!h)return
  const r=.793*Math.max(1,1.025/aspect)
  camera.top=r;camera.bottom=-r;camera.left=-r*aspect;camera.right=r*aspect
  camera.position.z=4
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
  renderer.setSize(w,h,false)
  dirty=true
}
function render(){
  if(!renderer||!drawing)return
  root.rotation.set(tilt,yaw,0,'YXZ')
  const phase=mode==='ready'?stillShot:mode==='pouring'?age:duration
  pour(still?1.46:clock,phase)
  renderer.render(scene,camera)
  dirty=false
}
function art(on){
  if(!renderer)on=true
  drawing=!on
  $('poster').hidden=!on
  body.classList.toggle('printing',on)
  $('print').textContent=on?'See model':'See artwork'
  $('print').setAttribute('aria-pressed',String(on))
  $('home').hidden=on
  if(!on)size()
}
function sky(){
  let s=''
  for(let i=1;i<=78;i++){
    const x=i*353%649,y=(i*187+52)%618
    s+='<circle cx="'+x+'" cy="'+y+'" r="'+(.46+i%5*.36)+'" opacity="'+(.23+(i*193%53)/100)+'"/>'
  }
  for(const [x,y,r] of [[65,114,18],[532,419,15],[477,544,9],[37,373,6],[224,63,8],[591,246,8]]){
    s+='<path transform="translate('+x+' '+y+') scale('+r+')" d="M0 -1Q.08 -.08 .92 0Q.08 .08 0 1Q-.08 .08 -.92 0Q-.08 -.08 0 -1" fill="#ffd483"/>'
  }
  $('sky').innerHTML=s
}
function center(){dest=-.073;pitch=.071;dirty=true}
function play(notes){if(sound){audio.unlock();audio.play(notes)}}
function options(){
  $('audio').setAttribute('aria-pressed',String(sound))
  $('still').setAttribute('aria-pressed',String(still))
  if(still&&mode==='pouring')unfold()
  dirty=true
}
$('audio').onclick=()=>{sound=!sound;audio.setMuted(!sound);options();play(song([1,3],.12))}
$('still').onclick=()=>{still=!still;options()}
$('print').onclick=()=>art(drawing)
$('home').onclick=center

const stars=constellation.map(([x,y],k)=>{
  const star=document.createElement('button')
  star.style.left=x*100+'%'
  star.style.top=y*100+'%'
  star.innerHTML='✦<span>'+(k+1)+'</span>'
  star.setAttribute('aria-label','Star '+(k+1))
  star.onclick=()=>tap(k)
  $('chart').append(star)
  return star
})
function mark(){
  $('score').textContent=chart.count+' / 5'
  for(const [k,s] of stars.entries()){
    const next=k===chart.next,lit=chart.order.indexOf(k)<chart.count
    s.classList.toggle('lit',lit)
    s.classList.toggle('active',next)
    s.disabled=mode!=='tune'
    s.setAttribute('aria-current',String(next))
    s.setAttribute('aria-label','Star '+(k+1)+(next?', next':lit?', lit':''))
  }
  $('trail').setAttribute('points',chart.order.slice(0,chart.count).map(i=>constellation[i]).map(([x,y])=>[384*x,132*y]).join(' '))
}
function words(help,primary,lock=false){
  $('help').textContent=help
  button.textContent=primary
  button.disabled=lock
  const open=mode==='tune'||mode==='complete'
  $('panel').hidden=!open
  $('again').hidden=!open
  body.classList.toggle('open',open)
  dirty=true
}
function unfold(){
  mode='tune'
  chart=trace(round)
  $('kicker').textContent='Pocket sky   /   0'+(round+1)
  $('task').textContent=chart.name
  $('feedback').textContent='Begin with star '+(chart.next+1)+'.'
  words('Tap the golden star or press its number to trace a tune.','Hear the tune')
  mark()
  play(song(chart.order))
}
function tap(k){
  if(mode!=='tune')return
  if(!chart.tap(k)){
    $('feedback').textContent='Look for the gold star at '+(chart.next+1)+'.'
    play([[-5,0,.145,.2,970]])
    return
  }
  play(song([k]))
  if(chart.complete){
    mode='complete'
    const final=round===flights.length-1
    $('feedback').textContent=final?'The whole sky is singing.':'Five stars lit.'
    words(final?'Three constellations in your pocket. Take another trip through the night sky.':'The cup remembers the tune. Try another path through the same five stars.',final?'Pour another':'Next constellation')
    play(song(chart.order,.232))
    button.focus({preventScroll:true})
  }else $('feedback').textContent='Next, star '+(chart.next+1)+'.'
  mark()
}
function reset(){
  mode='ready';round=0;age=0
  $('kicker').textContent='Night shakes'
  words('Tip the pitcher. A pocket star chart opens on the cup when the shake is full.','Pour a shake')
  center();art(false)
}
function act(){
  if(mode==='ready'){
    mode='pouring';age=0;art(false);center()
    words('Follow the stream down to the cup. Watch for the wink.','Pouring…',true)
    play([[7,.07,.43,.27,1700],[4,.52,.38,.2,2700],[2,.827,.67,.36,1100],[9,1.28,.68,.28,1470],[12,2.04,.45,.27,2150],[16,2.73,.47,.24,2800]])
    if(still||!renderer)unfold()
  }else if(mode==='tune'){
    if(!sound){sound=true;audio.setMuted(false);options()}
    play(song(chart.order))
    $('feedback').textContent=chart.order.map(k=>k+1).join('  ·  ')
  }else if(mode==='complete'){
    if(round===flights.length-1){reset();act()}
    else{round++;unfold()}
  }
}
button.onclick=act
$('again').onclick=reset
canvas.onpointerdown=e=>{
  if(grab||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  grab={key:e.pointerId,x:e.clientX,y:e.clientY,a:dest,b:pitch}
}
canvas.onpointermove=e=>{
  if(!grab||e.pointerId!==grab.key)return
  dest=grab.a+(e.clientX-grab.x)*.013
  pitch=Math.max(-.6,Math.min(.64,grab.b+(e.clientY-grab.y)*.009))
  dirty=true
}
canvas.onlostpointercapture=()=>{grab=null}
canvas.onpointerup=e=>{
  if(!grab||e.pointerId!==grab.key)return
  if(Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<5&&mode==='ready')act()
  grab=null
}
document.onkeydown=e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return
  if(/^[1-5]$/.test(e.key)&&!e.repeat){tap(+e.key-1);return}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    dest+=e.key==='ArrowRight'?.28:-.28
    e.preventDefault();dirty=true
  }
  if(e.key==='Home')center()
  if(e.key==='Escape'&&!drawing)art(false)
  if((e.key===' '||e.key==='Enter')&&e.target.tagName!=='BUTTON'){
    e.preventDefault()
    if(!e.repeat)act()
  }
}
document.addEventListener('visibilitychange',()=>{last=0})
function frame(at){
  const dt=last?Math.min(.12,(at-last)*.001):0
  last=at
  if(!still)clock+=dt
  if(mode==='pouring'){
    age+=dt
    if(age>duration)unfold()
  }
  if(!still||dirty){
    const f=still||grab?1:1-Math.exp(-13*dt)
    yaw+=(dest-yaw)*f;tilt+=(pitch-tilt)*f
    render()
  }
  requestAnimationFrame(frame)
}
sky()
options()
art(!renderer)
if(!renderer)$('print').hidden=true
new ResizeObserver(size).observe(stage)
size()
render()
requestAnimationFrame(frame)
