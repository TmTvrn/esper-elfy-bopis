// Close-up stage for the browser and the standalone edition. Render on
// demand. After the lift settles, the cabinet costs no animation frames.
import {DirectionalLight,Group,HemisphereLight,PerspectiveCamera,
  PointLight,Scene,Vector3,WebGLRenderer} from 'three'
import {mechanism} from './reelroom-mechanism.js'
import {cards} from './reelroom-cards.js'
import {same} from './reelroom-state.js'
import {paper} from './reelroom-print.js'

const cameras=[
  // Centre, width, height and distance to the front of the object.
  [.495,.324,1.631,1.098,.229],
  [.265,.442,.648,.421,.089],
  [.675,.398,.957,.481,.04]
]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const radians=Math.PI/180
export function makeStage(canvas,{start,change,sound,reduced}){
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true})
  const scene=new Scene(),camera=new PerspectiveCamera(34,1,.023,24)
  const root=new Group()
  root.scale.setScalar(.001)
  const key=new DirectionalLight(0xffebe1,1.58)
  key.position.set(-2.6,4,4.2)
  const fill=new DirectionalLight(0x8ee9ff,.73)
  fill.position.set(3.5,1,2)
  const gleam=new PointLight(0xffe3be,.36,1.5,1.5)
  gleam.position.set(.18,.742,.924)
  scene.add(root,key,fill,gleam,new HemisphereLight(0xffefd7,0xcd8fae,1.67))
  let frame=0,dead=false,last=0,motion=0,index=0,drag,yaw=-.071,pitch=.089
  const focus=new Vector3(),target=new Vector3(),spot=new Vector3()
  const art=paper({
    windows:new URL('../prints/vendors/reelroom/windows.webp',import.meta.url).href,
    textiles:new URL('../prints/vendors/reelroom/textiles.webp',import.meta.url).href
  },request)
  function illuminate(s){
    gleam.color.setHex(same(s)?cards[s.window].light:0xffe5c8)
    gleam.intensity=same(s)?.45:.245
  }
  const toy=mechanism(root,art,{start,still:reduced,sound,change(s,earned){
    illuminate(s)
    if(earned&&!reduced)motion=3.2
    change(s,earned)
  }})
  illuminate(start)

  function request(){
    if(!dead&&!frame)frame=requestAnimationFrame(draw)
  }
  function view(){
    const [y,z,w,h,depth]=cameras[index]
    const len=depth+Math.max(h,w/camera.aspect)/(2*Math.tan(camera.fov*radians/2))
    const rise=index===1?.115:index===2?-.07:0
    const a=clamp(pitch+rise,-.17,.52)
    target.set(0,y,z)
    camera.position.set(len*Math.sin(yaw)*Math.cos(a),y+len*Math.sin(a),z+len*Math.cos(yaw)*Math.cos(a))
    camera.lookAt(target)
  }
  function resize(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight)
    renderer.setPixelRatio(Math.min(1.75,devicePixelRatio))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    request()
  }
  function draw(now){
    frame=0
    const dt=last?clamp((now-last)*.001,0,.1):.016
    last=now
    motion-=dt
    toy.tick(dt)
    view()
    renderer.render(scene,camera)
    if(toy.active()||motion>0)request()
    else last=0
  }
  function turn(i,d){
    if(toy.turn(i,d))request()
  }
  function detail(i){
    index=i
    yaw=i?0:-.071
    pitch=.089
    request()
  }
  function hit(e){
    if(index)return
    const r=canvas.getBoundingClientRect()
    for(const [i,dial] of toy.dials.entries()){
      dial.getWorldPosition(focus)
      spot.copy(focus)
      spot.x+=.145
      focus.project(camera)
      spot.project(camera)
      const x=r.left+(focus.x+1)*r.width*.5,y=r.top+(1-focus.y)*r.height*.5
      const radius=Math.max(21,Math.abs(spot.x-focus.x)*r.width*.5)
      if(Math.hypot(x-e.clientX,y-e.clientY)<=radius)return {i,x,y}
    }
  }
  const bearing=(e,{x,y})=>Math.atan2(e.clientY-y,e.clientX-x)
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0)return
    const dial=hit(e)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,dial,a:dial?bearing(e,dial):0,moved:false}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!drag){canvas.style.cursor=hit(e)?'pointer':'grab';return}
    if(drag.id!==e.pointerId)return
    if(drag.dial){
      const a=bearing(e,drag.dial)
      const diff=Math.atan2(Math.sin(a-drag.a),Math.cos(a-drag.a))
      if(Math.abs(diff)>.85){
        turn(drag.dial.i,Math.sign(diff))
        drag.a=a
        drag.moved=true
      }
    }else{
      yaw=clamp(yaw+(drag.x-e.clientX)*.0024,-.43,.43)
      pitch=clamp(pitch+(e.clientY-drag.y)*.002,-.08,.36)
      drag.x=e.clientX
      drag.y=e.clientY
      request()
    }
  }
  canvas.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(drag.dial&&!drag.moved)turn(drag.dial.i,1)
    drag=null
  }
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null}
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  return {turn,detail,dispose(){
    dead=true
    toy.finish()
    observer.disconnect()
    cancelAnimationFrame(frame)
    art.dispose()
    const materials=new Set()
    scene.traverse(obj=>{
      if(!obj.isMesh)return
      obj.geometry.dispose()
      obj.dispose?.()
      materials.add(obj.material)
    })
    for(const m of materials){m.map?.dispose();m.dispose()}
    renderer.dispose()
    renderer.forceContextLoss()
  }}
}
