import {T} from './facets.mjs'
import {chimes} from './chimes.mjs'
const id=k=>document.getElementById(k)
const canvas=id('scene')
function button(parent,text,fn){
  const b=document.createElement('button')
  b.textContent=text
  b.onclick=fn
  id(parent).append(b)
  return b
}
const active=(b,on)=>b.setAttribute('aria-pressed',String(on))
export function present({scenes,beats,home=1,still=65,far=100,stage,tourAt,tourStart=30,frameView,buttonAction}){
  if(!canvas.getContext('webgl2',{antialias:true,alpha:false})){
    id('fallback').hidden=false
    document.querySelectorAll('button,input').forEach(b=>b.disabled=true)
    return
  }
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'})
  renderer.setPixelRatio(Math.min(1.65,devicePixelRatio))
  const scene=new T.Scene()
  const animate=stage(scene)
  const camera=new T.PerspectiveCamera(56,1,.035,far)
  const score=buttonAction?buttonAction(id('sound'),()=>{dirty=true}):chimes(id('sound'))
  const clock=id('clock')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let running=!reduce.matches,time=reduce.matches?still:scenes[home][6],view=home,eye=1,gray=false,dirty=true
  let turn=0,tilt=0,grab=null,old=0,pastBeat=-1,scale=1,tour=false
  const poses=scenes.map(([label],i)=>button('poses',label,()=>change(i)))
  const marks=beats.map(([label,,t])=>button('beats',label,()=>{time=t;dirty=true}))
  function change(i,manual=true){
    if(manual)tour=false
    view=i
    const rec=scenes[i]
    poses.forEach((b,j)=>active(b,i===j))
    id('place').textContent=rec[1]; id('note').textContent=rec[2]
    if(manual)time=reduce.matches?(rec[7]??time):rec[6]
    recenter()
  }
  function recenter(){
    turn=tilt=0;scale=1;dirty=true
  }
  function pose(){
    const [,,,from,to,fov]=scenes[view]
    camera.position.set(...from)
    camera.position.y+=[.95,1.1,1.65][eye]
    camera.up.set(0,1,0)
    camera.lookAt(...to)
    frameView?.(camera,time,view)
    camera.rotation.reorder('YXZ')
    camera.rotation.y+=turn
    camera.rotation.x=T.MathUtils.clamp(camera.rotation.x+tilt,-1.4,1.4)
    camera.fov=Math.min(95,fov*scale+Math.max(0,1.45-camera.aspect)*28)
    camera.updateProjectionMatrix()
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    renderer.setSize(w,h,false); camera.aspect=w/h; dirty=true
  }
  function show(){
    if(tour){
      const stop=tourAt(time)
      if(stop!==view)change(stop,false)
    }
    active(id('tour'),tour)
    id('play').textContent=running?'Pause':'Play'
    id('height').textContent='Eye '+['0.95','1.10','1.65'][eye]+' m'
    clock.value=time
    id('time').textContent=String(Math.floor(time)).padStart(2,'0')+' / 90 s'
    const beat=beats.findLastIndex(x=>time>=x[1])
    if(beat!==pastBeat){marks.forEach((b,i)=>active(b,i===beat));pastBeat=beat}
    pose()
    animate(time)
    renderer.render(scene,camera)
    dirty=false
  }
  function frame(now){
    if(running&&!document.hidden&&old){
      time=(time+Math.min((now-old)*.001,.5))%90
      dirty=true
    }
    if(dirty)show()
    score(time,running)
    old=now
    requestAnimationFrame(frame)
  }
  function toggle(){running=!running;dirty=true}
  function steer(x,y){
    turn+=x
    tilt=T.MathUtils.clamp(tilt+y,-1.25,1.25)
    dirty=true
  }
  id('play').onclick=toggle
  id('tour').onclick=()=>{
    tour=!tour
    if(tour){recenter();time=tourStart;running=true}
    dirty=true
  }
  clock.oninput=()=>{running=false;time=+clock.value;dirty=true}
  id('height').onclick=()=>{eye=(eye+1)%3;dirty=true}
  id('reset').onclick=recenter
  id('gray').onclick=()=>{gray=canvas.classList.toggle('gray');active(id('gray'),gray)}
  active(id('gray'),false)
  id('full').hidden=!document.fullscreenEnabled
  id('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():id('frame').requestFullscreen()
  document.onfullscreenchange=()=>{id('full').textContent=document.fullscreenElement?'Exit':'Full screen'}
  document.onvisibilitychange=()=>{old=0;score(time,running)}
  reduce.addEventListener('change',()=>{if(reduce.matches){time=still;tour=false;running=false;dirty=true}})
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);grab=[e.clientX,e.clientY]}
  canvas.onlostpointercapture=()=>{grab=null}
  canvas.onpointermove=e=>{
    if(!grab)return
    steer((e.clientX-grab[0])*.004,(e.clientY-grab[1])*.004)
    grab=[e.clientX,e.clientY]
  }
  canvas.ondblclick=recenter
  canvas.onwheel=e=>{
    if(document.activeElement!==canvas||e.ctrlKey)return
    scale=T.MathUtils.clamp(scale+e.deltaY*.00065,.45,1.45)
    dirty=true;e.preventDefault()
  }
  const directions={ArrowUp:[0,.07],ArrowDown:[0,-.07],ArrowRight:[-.08,0],ArrowLeft:[.08,0]}
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return
    if(e.key===' '&&[canvas,document.body].includes(e.target)){e.preventDefault();toggle()}
    if(e.target===canvas&&directions[e.key]){e.preventDefault();steer(...directions[e.key])}
  })
  new ResizeObserver(resize).observe(canvas)
  change(view);resize();show()
  requestAnimationFrame(frame)
}
