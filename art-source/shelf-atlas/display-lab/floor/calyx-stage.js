import {PerspectiveCamera,Raycaster,Scene,Vector2,WebGLRenderer} from 'three'
import {PI,sin,cos} from './calyx-metal.js'
import {orbit} from './calyx-orbit.js'
import {families,matches,chime,move} from './calyx-score.js'

const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const ease=x=>(x=clamp(x),x*x*(3-2*x))
const offset=s=>s.offsets[s.edition]
export function stage(canvas,{start,change,reduced,sound}){
  let current=start,id=start.edition
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true})
  const scene=new Scene(),camera=new PerspectiveCamera(29,1,2,360)
  const toy=orbit(),ray=new Raycaster(),mouse=new Vector2()
  scene.add(toy.root)
  let frame=0,dead=false,last=0,now=0,drag
  let yaw=.098,pitch=.746
  let progress=1,from=offset(start),angle=from,fold=+start.ring
  let bloom=+(matches(start)===3),swap=1,secret=-10,hand=2.45
  let cue
  const beats=Array(6).fill(-5)
  function view(lift){
    const a=pitch-.404*lift
    const size=Math.max((74-24*lift)/camera.aspect,68-18*lift)
    const d=size/(2*Math.tan(camera.fov*PI/360))
    const y=-5.4+11.3*lift
    camera.position.set(sin(yaw)*d*cos(a),y+sin(a)*d,cos(yaw)*d*cos(a))
    camera.lookAt(0,y,0)
  }
  function request(){
    if(!dead&&!frame)frame=requestAnimationFrame(draw)
  }
  function resize(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight)
    renderer.setPixelRatio(Math.min(2,devicePixelRatio))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    request()
  }
  function draw(ms){
    frame=0
    const dt=reduced?8:last?clamp((ms-last)*.001,0,.1):.016
    now+=dt
    swap=clamp(swap+dt/.75)
    if(swap>=.5&&id!==current.edition){
      id=current.edition
      from=angle=offset(current)
      bloom=0
    }
    progress=clamp(progress+dt/.43)
    angle=from+(offset(current)-from)*ease(progress)
    const match=+(matches(current)===3&&progress>.8)
    bloom+=clamp(match-bloom,-dt*3.8,dt*2)
    fold=clamp(fold+(current.ring?1:-1)*dt/1.22)
    const lift=ease((fold-.26)/.74)
    const cup=ease(fold/.75)
    const wind=sin(PI*swap)
    if(cue){
      const t=clamp((now-cue.start)/cue.duration)
      hand=cue.origin+(cue.end-cue.origin)*(cue.run?t:ease(t))
      if(t===1)cue=null
    }
    const pulse=k=>{
      const d=now-beats[k]
      return d>=0&&d<.48?sin(PI*d/.48):0
    }
    toy.pose({id,rotation:angle,rise:lift,open:ease(bloom),pulse,hand,
      fold:cup+(1-cup)*wind*.83,shade:sin(PI*clamp((now-secret)/1.62))})
    view(lift)
    renderer.render(scene,camera)
    if(cue||progress<1||swap<1||bloom!==match||fold!==+current.ring||beats.some(t=>now<t+.48)||now<secret+1.62){
      last=ms
      request()
    }else last=0
  }
  function melody(song=matches(current)===3){
    const f=families[current.edition]
    for(let i=0;i<6;i++)if(song||f.tips.includes(i))beats[i]=now+.09+(current.edition===2?5-i:i)*f.beat
    const direction=current.edition===2?-1:1
    const origin=offset(current)+(direction<0?5:0)
    cue={origin,end:origin+direction*6,start:now+.09,duration:6*f.beat,run:true}
    secret=now
    sound(chime(current,song))
    request()
  }
  function play(action,n){
    if(action==='listen')return melody()
    if(action==='note'){
      beats[n]=now
      const end=n+offset(current)
      cue={origin:hand,end:end+6*Math.round((hand-end)/6),start:now,duration:.43}
      sound([[families[current.edition].notes[n],0,.94,.37,3100]])
      return request()
    }
    const next=move(current,action,n)
    if(next===current)return
    if(next.edition!==id||action==='reset')swap=0
    from=angle
    progress=action==='turn'?0:1
    if(current.ring!==next.ring||action==='reset'){
      yaw=.098
      pitch=.746
    }
    current=next
    if(action==='reset')hand=2.45
    cue=null
    change(current)
    beats.fill(-5)
    if(action==='wear')sound([[1,0,.22,.18,1480],[current.ring?13:8,.25,.42,.26,2230]])
    else if(matches(current)===3||action==='choose')melody()
    else sound([[-7,0,.17,.16,720],[4+matches(current)*5,.101,.28,.22,1750]])
    request()
  }
  function hit(e){
    const bounds=canvas.getBoundingClientRect()
    mouse.set(2*(e.clientX-bounds.left)/bounds.width-1,1-2*(e.clientY-bounds.top)/bounds.height)
    ray.setFromCamera(mouse,camera)
    const crown=toy.dress(id)
    const obj=ray.intersectObjects([toy.globe,crown.body])[0]?.object
    if(obj===toy.globe)return ['listen']
    for(let m=obj;m;m=m.parent)if(m.userData.note!=null)return ['note',m.userData.note]
    if(!current.ring&&ray.intersectObject(toy.box.root).length)return ['turn',1]
  }
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<5)return
    drag.moved=true
    yaw=drag.yaw-5*dx/canvas.clientWidth
    pitch=clamp(drag.pitch+2.3*dy/canvas.clientHeight,current.ring?.56:.29,1.48)
    request()
  }
  canvas.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(!drag.moved){
      const playAt=hit(e)
      if(playAt)play(...playAt)
    }
    drag=null
  }
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null}
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  return {play,dispose(){
    dead=true
    observer.disconnect()
    cancelAnimationFrame(frame)
    const materials=new Set(),geometry=new Set()
    scene.traverse(m=>{
      if(m.isMesh){materials.add(m.material);geometry.add(m.geometry)}
    })
    for(const g of geometry)g.dispose()
    for(const m of materials)m.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }}
}
