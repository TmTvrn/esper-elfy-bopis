// A single articulated model sits on the work light. Moving the camera
// instead of the model keeps the highlights tied to the stone and brass.
import {
  CylinderGeometry,DirectionalLight,Group,HemisphereLight,Mesh,
  MeshPhongMaterial,OrthographicCamera,Scene,TorusGeometry,Vector3,WebGLRenderer
} from 'three'
import {makeRiftwick} from './riftwick.js'

const {PI,sin,cos,max,min}=Math
function stage(under){
  const base=new Group()
  under.add(base)
  const fit=(g,c,y,glow=0)=>{
    const m=new Mesh(g,new MeshPhongMaterial({color:c,specular:0x9d6762,shininess:62,emissive:glow}))
    m.position.y=y
    base.add(m)
    return m
  }
  const band=(a,b,h,c,y)=>fit(new CylinderGeometry(a,b,h,40),c,y)
  band(.416,.384,.047,0x1e1835,-.087)
  band(.406,.42,.025,0x974733,-.051)
  band(.399,.407,.028,0x17293b,-.024)
  band(.387,.397,.012,0x225560,-.006)
  for(const [r,y,c] of [[.415,-.069,0xef9641],[.405,-.035,0xffb65c],[.388,0,0xd18643],[.285,.001,0xb28952]]){
    const rim=fit(new TorusGeometry(r,.005,5,64),c,y)
    rim.rotation.x=-PI/2
  }
  const signal=fit(new TorusGeometry(.361,.004,5,64),0x207574,.001,0x208785)
  signal.rotation.x=-PI/2
  return signal.material
}

export function mountStage(canvas,{reduced,lights,index}){
  const gl=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
  const scene=new Scene(),camera=new OrthographicCamera(-1,1,1,-1,.1,20)
  const toy=makeRiftwick(),signal=stage(scene)
  const focus=new Vector3(0,.43,0)
  scene.add(toy.root,new HemisphereLight(0xfff7fd,0xe8acd9,1.86))
  const key=(x,y,z,c,v)=>{
    const lamp=new DirectionalLight(c,v)
    lamp.position.set(x,y,z)
    scene.add(lamp)
  }
  key(4,6,7,0xfff5d9,2.01)
  key(-3,3,-2,0x98eaff,3.52)
  key(6,2,-5,0xe2aaff,3.2)
  key(-4,.25,.8,0xadaaef,.57)
  const home=-.21
  let yaw=home,tilt=.14,grab,frame=0,press=-10,last=0,dead=false
  const draw=(ms=performance.now())=>{
    if(dead)return
    const time=reduced?0:ms/1000
    const age=reduced?10:time-press
    const open=lights.every(Boolean)
    const pop=age<.76?sin(age/.76*PI)**2:0
    const blink=age<.35?sin(age/.35*PI)**4:.95*max(0,cos((time-2.4)*1.69))**210
    const wind=age<.56?sin(age/.56*PI)**2:0
    const wave=reduced?0:.024*sin(time*1.26)
    toy.pose({time,blink,wind,turn:open ? .84+.16*pop : pop,panes:lights,
      shake:age<.87?sin(age*24)*Math.exp(-2*age):0,
      look:open ? .87 : (index-1.5)*.5+wave*6,aim:open ? .31 : wave*4-pop*.73})
    signal.emissive.set(open?0x44ffca:0x10897d)
    const a=yaw+(grab?0:wave)
    camera.position.set(sin(a)*cos(tilt)*5,sin(tilt)*5,cos(a)*cos(tilt)*5).add(focus)
    camera.lookAt(focus)
    gl.render(scene,camera)
  }
  function loop(ms){
    if(dead)return
    if(!document.hidden&&ms-last>=1000/36){draw(ms);last=ms}
    frame=requestAnimationFrame(loop)
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas
    if(!w||!h)return
    gl.setPixelRatio(min(devicePixelRatio||1,1.75))
    gl.setSize(w,h,false)
    const r=w/h,half=.596*max(1,1/r)
    camera.top=half;camera.bottom=-half
    camera.right=half*r;camera.left=-camera.right
    camera.updateProjectionMatrix()
    draw()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  if(!reduced)frame=requestAnimationFrame(loop)
  canvas.onpointerdown=e=>{
    if(e.button!==0||grab)return
    canvas.setPointerCapture(e.pointerId)
    grab={x:e.clientX,y:e.clientY,yaw,tilt,id:e.pointerId}
  }
  canvas.onpointermove=e=>{
    if(grab?.id!==e.pointerId)return
    yaw=grab.yaw-(e.clientX-grab.x)*5.6/canvas.clientWidth
    tilt=max(-.26,min(.59,grab.tilt+(e.clientY-grab.y)*2/canvas.clientHeight))
    draw()
  }
  canvas.onlostpointercapture=()=>{grab=null}
  return {
    update(next,i,strike){
      lights=next
      index=i
      if(strike)press=performance.now()/1000
      draw()
    },
    orbit(direction){
      yaw=direction?yaw+direction*PI/5:home
      if(!direction)tilt=.14
      draw()
    },
    dispose(){
      dead=true
      observer.disconnect()
      cancelAnimationFrame(frame)
      canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=null
      scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
      gl.dispose()
      gl.forceContextLoss()
    }
  }
}
