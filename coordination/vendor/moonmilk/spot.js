import * as T from 'three'
import {nightShake} from 'floor/dipper-wash.js'
import {pantryPrints} from 'floor/pantry.js'
import {nightPrint,nightInks,constellation} from 'floor/moonmilk-press.js'
import {seconds,flight,leafAt,starTrip} from './flight.mjs'
import {sky,lettering,curtain,starMusic} from './spot-sky.js'

const canvas=document.getElementById('frame'),ctx=canvas.getContext('2d',{alpha:false})
const w=canvas.width,h=canvas.height
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setSize(w,h,false)
renderer.setClearColor(0,0)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,90)
const root=new T.Group(),rig=new T.Group()
root.add(rig)
rig.scale.setScalar(.001)
rig.position.set(-.05,-.645,0)
scene.add(root)
const pour=nightShake(rig,pantryPrints(nightInks,nightPrint))
function light(color,p,x,y,z){
  const key=new T.DirectionalLight(color,p)
  key.position.set(x,y,z)
  scene.add(key)
}
light(0xfff0de,1.84,-2.8,5,3)
light(0xbdbbff,1.75,3,3,-2)
light(0xfc7993,.63,3.5,-2,2)
scene.add(new T.HemisphereLight(0xfff2ff,0xffc5e0,1.365))
const jug=rig.getObjectByName('Little Dipper')
const paper=['western fold','middle fold','eastern fold'].map(name=>rig.getObjectByName('Pocket sky • '+name))
function position(s){
  const {size,x,y,focus,pitch,yaw,clock,age}=s
  pour(clock,age)
  root.rotation.set(pitch,yaw,0,'YXZ')
  const at=rig.localToWorld(new T.Vector3(...focus))
  const meter=1000*size
  camera.top=h*.5/meter
  camera.right=w*.5/meter
  camera.left=-camera.right
  camera.bottom=-camera.top
  camera.position.set(at.x+(w*.5-x)/meter,at.y+(y-h*.5)/meter,4)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  scene.updateMatrixWorld()
}
function screen(part,xyz){
  const p=new T.Vector3(...xyz).applyMatrix4(part.matrixWorld).project(camera)
  return [w*(p.x+1)/2,h*(1-p.y)/2]
}
// Take the launch points directly from each folding panel. Store them
// before craning up so the five stars need no frame-to-frame state.
position(flight(7/seconds))
const starts=constellation.map(point=>{
  const [i,...xyz]=leafAt(point)
  return screen(paper[i],xyz)
})
function draw(phase){
  const s=flight(phase)
  position(s)
  // The jug is already outside the close-up when it flies off.
  // Keep its ring above the camera as the stars lift out of the cup.
  jug.visible=s.t<6.55||s.t>11.54
  const points=constellation.map((uv,i)=>starTrip(s,i,uv,starts[i],screen(jug,[-291+i*146,12*(i-2),200])))
  sky(ctx,s)
  if(s.rise<1){
    renderer.render(scene,camera)
    ctx.drawImage(renderer.domElement,0,0)
  }
  lettering(ctx,s)
  curtain(ctx,s)
  starMusic(ctx,s,points)
}
function play(){
  draw(0)
  if(document.body.hasAttribute('data-movie')){
    window.studioFrame=draw
    window.seconds=seconds
    return
  }
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,id=0,clock=0,prev
  function animate(stamp){
    if(prev!==undefined)clock+=(stamp-prev)*.001
    prev=stamp
    draw(clock/seconds)
    if(!paused)id=requestAnimationFrame(animate)
  }
  function restart(){
    cancelAnimationFrame(id)
    prev=undefined
    canvas.setAttribute('aria-label',(paused?'Play':'Pause')+' Moonmilk')
    if(!paused&&!document.hidden)id=requestAnimationFrame(animate)
  }
  canvas.onclick=()=>{paused=!paused;restart()}
  canvas.onkeydown=e=>{
    if(e.key===' '||e.key==='Enter'){
      e.preventDefault()
      if(!e.repeat)canvas.click()
    }
  }
  document.addEventListener('visibilitychange',restart)
  restart()
}
play()
