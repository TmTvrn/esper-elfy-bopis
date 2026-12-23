import * as T from 'three'
import {createScanAudio} from '../../../archive/gray-store/src/ui/scan-audio.js'
import {lagoon} from './lagoon.js'
import {openCarton} from './product.js'
import {pressure,judge,gates,journey} from './current.mjs'
const $=id=>document.getElementById(id)
const canvas=$('scene'),body=document.body,action=$('pump')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,12)
const daylight=new T.DirectionalLight(0xfff9ed,1.73)
daylight.position.set(-2.4,4,3)
const glow=new T.DirectionalLight(0xd7efff,1.2)
glow.position.set(1.2,1.4,-3)
scene.add(daylight,glow,new T.HemisphereLight(0xf8fcff,0xc2d8fa,1.64))
const {pool,pose}=lagoon()
const prints=JSON.parse($('art').textContent)
const texture=new T.TextureLoader().load(prints.map,()=>draw(),undefined,()=>fail('Carton print unavailable.'))
texture.colorSpace=T.SRGBColorSpace
texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8)
const pack=openCarton(texture,prints.uv)
scene.add(pool,pack.root)
const audio=createScanAudio()
const now=()=>performance.now()/1000
let sound=false,still=matchMedia('(prefers-reduced-motion: reduce)').matches
let box=false,unfold=0,opening=false,yaw=-.385,turn=-.385,tilt=0,drag=null
let points=[],round=0,state='ready',stamp=0,power=0,pointer,keyboard=false,sea=0,tick=now(),dirty=true
let stashedBest=0
try{stashedBest=Number(localStorage.getItem('blueberry.best'))||0}catch{}
function fail(reason){
  $('fail').hidden=false
  $('fail').textContent=reason
}
function play(notes){if(sound)audio.play(notes)}
function unlock(){if(sound)audio.unlock()}
const pressed=(id,value)=>$(id).setAttribute('aria-pressed',String(value))
function updateOptions(){
  pressed('sound',sound)
  pressed('still',still)
  dirty=true
}
$('sound').onclick=()=>{
  sound=!sound
  unlock()
  audio.setMuted(!sound)
  play([[5,0,.18,.44,1400],[12,.1,.4,.49,2400]])
  updateOptions()
}
$('still').onclick=()=>{still=!still;updateOptions()}
const set=(id,text)=>$(id).textContent=text
const dots=[...document.querySelectorAll('li')]
function showWords(title,caption,button){
  set('status',title)
  set('help',caption)
  set('pump',button)
  action.disabled=state==='sailing'
  action.classList.toggle('held',state==='charging')
  dirty=true
}
function markRound(){
  set('round',state==='over'?'All five sails':'Sail '+(round+1)+' of 5')
  set('score',points.reduce((sum,n)=>sum+n,0))
  dots.forEach((el,i)=>{
    el.dataset.state=i<points.length?(points[i]===100?'perfect':points[i]?'hit':'miss'):i===round?'next':''
    el.setAttribute('aria-label','Sail '+(i+1)+(i<points.length?', '+points[i]+' points':i===round?', next':''))
  })
}
function meter(p){
  power=p
  const n=(p*100).toFixed(2)+'%'
  $('fill').style.width=n
  $('pin').style.left=n
  set('value',Math.round(p*100)+'%')
}
function aim(){
  state='ready'
  const {center,band}=gates[round]
  for(const [id,width] of [['target',band],['sweet',band*.33]]){
    $(id).style.left=100*(center-width)+'%'
    $(id).style.width=200*width+'%'
  }
  meter(0)
  markRound()
  set('condition','Wind power')
  showWords(round?gates[round].name:'Land in the ring.',
    round?'Release on orange for 100 points. Yellow still scores.':'Hold to build a breeze. Release in the yellow zone to sail.','Hold to squeeze')
}
function begin(){
  unlock()
  if(box||state==='sailing')return false
  if(state==='over'){
    points=[]
    round=0
    aim()
    return false
  }
  if(state==='scored'){
    round++
    aim()
    return false
  }
  if(state!=='ready')return false
  state='charging'
  stamp=now()
  showWords('Watch the wind.','Release on orange for a bullseye. Keep holding to try the next pass.','Release to sail')
  play([[-5,0,.16,.33,1100]])
  return true
}
function release(){
  if(state!=='charging')return
  state='sailing'
  // Sample at release, independent of frame rate or tab load.
  meter(pressure(now()-stamp,gates[round]))
  stamp=now()
  showWords('Under sail…','Watch where the mast stops.','Sailing…')
  play([[2,0,.22,.45,1250],[6,.14,.27,.32,1560],[11,.31,.32,.24,1930]])
}
function finish(){
  if(state!=='sailing')return
  const {points:n,label,offset}=judge(gates[round],power)
  points.push(n)
  state=points.length===gates.length?'over':'scored'
  const total=points.reduce((a,b)=>a+b,0)
  const tip=n===100?'Right on target.':n?'Inside the yellow ring.':offset<0?'Give the next squeeze more time.':'Release a little earlier next time.'
  if(state==='over'){
    stashedBest=Math.max(total,stashedBest)
    try{localStorage.setItem('blueberry.best',String(stashedBest))}catch{}
    showWords(total+' out of 500',label+'  +'+n+' on the last sail. Best score '+stashedBest+'.','Play again')
  }else showWords(label,tip+'  +'+n+' points.','Next sail')
  play(n===100?'complete':n?'correct':'empty')
  markRound()
}
function cancel(){
  if(state==='charging')aim()
  pointer=undefined
  keyboard=false
}
action.addEventListener('pointerdown',e=>{
  if(pointer!==undefined||keyboard||e.button!==0)return
  e.preventDefault()
  if(begin()){
    pointer=e.pointerId
    action.setPointerCapture(e.pointerId)
  }
})
action.addEventListener('pointerup',e=>{
  if(pointer!==e.pointerId)return
  pointer=undefined
  release()
})
for(const type of ['pointercancel','lostpointercapture'])action.addEventListener(type,e=>{
  if(pointer===e.pointerId)cancel()
})
action.addEventListener('contextmenu',e=>e.preventDefault())
// Support assistive technology clicks as a pair of taps.
action.addEventListener('click',e=>{
  if(e.detail===0&&!keyboard&&pointer===undefined){
    if(state==='charging')release()
    else begin()
  }
})
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&box){toggleMode();return}
  if(box&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault()
    if(e.code==='ArrowDown'||e.code==='ArrowUp')
      tilt=T.MathUtils.clamp(tilt+(e.code==='ArrowDown'?.24:-.24),-1.75,1.34)
    else turn+=e.code==='ArrowLeft'?Math.PI/4:-Math.PI/4
    dirty=true
    return
  }
  if(box||e.altKey||e.ctrlKey||e.metaKey||pointer!==undefined)return
  if(e.code!=='Space'&&!(e.code==='Enter'&&e.target===action))return
  if(e.target instanceof HTMLButtonElement&&e.target!==action)return
  e.preventDefault()
  if(!e.repeat&&!keyboard)keyboard=begin()
})
addEventListener('keyup',e=>{
  if(keyboard&&['Space','Enter'].includes(e.code)){
    e.preventDefault()
    keyboard=false
    release()
  }
})
addEventListener('blur',cancel)
document.addEventListener('visibilitychange',()=>{cancel();dirty=true})
function refreshPack(){
  set('boxToggle',opening?'Close the box':'Open the box')
  set('name',opening?'Ready to launch.':'Turn the box.')
  set('instructions',opening?'One split hull, a coral air bulb and two floating flags.':'Drag to see the six printed panels, or slide out the tray.')
}
function toggleMode(){
  cancel()
  box=!box
  body.dataset.mode=box?'box':'play'
  $('mode').querySelector('span').textContent=box?'Play':'Box view'
  $('stats').hidden=$('playPanel').hidden=box
  $('size').hidden=$('boxPanel').hidden=!box
  canvas.setAttribute('aria-label',box?'Blueberry Current. Drag the package to rotate.':'A sailboat, coral squeeze bulb and yellow target in a turquoise pool.')
  if(!box)action.focus({preventScroll:true})
  refreshPack()
  dirty=true
}
$('mode').onclick=toggleMode
$('boxToggle').onclick=()=>{
  unlock()
  opening=!opening
  tilt=0
  turn=opening?-.151:-.385
  refreshPack()
  play(opening?'arrival':'empty')
  dirty=true
}
$('spin').onclick=()=>{turn-=Math.PI/2;dirty=true}
canvas.onpointerdown=e=>{
  if(!box||drag||e.button!==0)return
  drag={x:e.clientX,y:e.clientY,yaw,tilt,id:e.pointerId}
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  yaw=turn=drag.yaw+(e.clientX-drag.x)*5/canvas.clientWidth
  tilt=T.MathUtils.clamp(drag.tilt+(e.clientY-drag.y)*4/canvas.clientHeight,-1.75,1.34)
  dirty=true
}
canvas.onlostpointercapture=()=>{drag=null}
function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,2048/Math.max(w,h)))
  renderer.setSize(w,h,false)
  dirty=true
}
new ResizeObserver(resize).observe(canvas)
function compose(){
  const ratio=canvas.clientWidth/canvas.clientHeight
  if(!ratio)return
  const compact=innerHeight<=560&&innerWidth>innerHeight
  const upright=innerWidth<681&&innerHeight>innerWidth
  const pitch=box?.202:compact?.45:upright?.775:.551
  pool.rotation.y=compact?0:upright?.487:.083
  const width=box?.677+.457*unfold:upright?2.31:2.27
  // Tip the carton to read the bottom. When side-on with the tray
  // extended, allow for the long axis crossing the vertical frame.
  const vertical=Math.abs(Math.sin(tilt+.202)*Math.sin(yaw))
  const height=box?(compact?.549:.62)+(.13+.46*unfold)*vertical:compact?.888:upright?1.62:1.05
  const h=Math.max(width/ratio,height),w=h*ratio
  camera.left=-w/2
  camera.right=w/2
  camera.top=h/2
  camera.bottom=-h/2
  const middle=box?.012:compact?.086:.018
  camera.position.set(0,middle+3*Math.sin(pitch),3*Math.cos(pitch))
  camera.lookAt(0,middle,0)
  camera.updateProjectionMatrix()
}
function draw(){
  compose()
  pack.root.visible=box
  pool.visible=!box
  pack.open(unfold)
  pack.root.rotation.set(tilt,yaw,0)
  const route=journey(power,state==='sailing'?(still?4:now()-stamp):0)
  if(state==='sailing'&&route.done)finish()
  const scored=state==='scored'||state==='over'
  const x=scored?journey(power,4).x:route.x
  pose({time:sea,x,v:route.v,p:state==='charging'?power:0,target:gates[round],still,hit:scored&&points.at(-1)>0})
  renderer.render(scene,camera)
}
function frame(){
  const t=now(),dt=Math.min(.065,t-tick)
  tick=t
  const target=opening?1:0
  const turning=box&&(Math.abs(yaw-turn)>.0003||unfold!==target)
  if(turning){
    yaw=still?turn:T.MathUtils.damp(yaw,turn,12,dt)
    unfold=T.MathUtils.clamp(unfold+Math.sign(target-unfold)*(still?1:dt*1.05),0,1)
  }
  if(state==='charging')meter(pressure(t-stamp,gates[round]))
  if(!still)sea+=dt
  if(dirty||turning||(!box&&!still)||state==='charging'||state==='sailing')draw()
  dirty=false
  requestAnimationFrame(frame)
}
canvas.addEventListener('webglcontextlost',()=>fail('The graphics context was lost. Reload to restart.'))
resize()
aim()
updateOptions()
frame()
