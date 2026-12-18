// The milk and cup stay in the counter's frame. Only the start of the
// stream is in the pitcher's frame. The cup cannot tilt with the spout.
import {
  CylinderGeometry,Group,Mesh,MeshPhongMaterial,PlaneGeometry,
  SphereGeometry,TorusGeometry,Vector3
} from 'three'
import {bake,part} from './wonder.js'
import {dipper,crescent,star} from './dipper.js'
import {bean,group,line,rod,turn,wrap,finish,PI,sin,cos} from './treats-parts.js'

const cream=0xfff0da,peach=0xffa79a,coral=0xd64b5a,navy=0x191440
const yellow=0xffcf78,shell=0xffebbd,berry=0x922743
const cX=-311
const porcelain=new MeshPhongMaterial({vertexColors:true,specular:0xc3ad98,shininess:62})
const paper=new MeshPhongMaterial({vertexColors:true,shininess:10})
const milk=new MeshPhongMaterial({color:0xfff1d6,emissive:0x3c210f,shininess:34})
const cap=new SphereGeometry(1,10,6)
const Y=new Vector3(0,1,0),cross=new Vector3()
export function ease(n){
  const t=Math.max(0,Math.min(n,1))
  return t*t*(3-2*t)
}
export function roseCup(g){
  turn(g,coral,[[0,0],[74,0],[76,8],[80,11],[126,288],[125,299],[0,299]],24)
  turn(g,peach,[[77,4],[79,4],[79,14],[77,16]],24)
  turn(g,shell,[[124,279],[131,282],[131,291],[119,293],[116,284]],28)
  turn(g,cream,[[123,290],[128,292],[129,298],[125,303],[116,303],[116,297]],28)
  turn(g,navy,[[86,50],[93,53],[109,164],[104,166],[91,67]],24)
  turn(g,yellow,[[91,59],[96,59],[96,64],[91,64]],24)
  turn(g,shell,[[105,158],[110,158],[110,163],[105,163]],24)
  const stamp=group(g,0,220,118)
  stamp.rotation.x=.154
  crescent(stamp,cream,0,0,0,41,-.5)
  for(const k of [-1,1])star(stamp,shell,k*49,13*k,-11,k===1?13:8)
  for(const k of [-1,1]){
    const a=group(g,85*k,102,50)
    a.rotation.y=k*1.03
    star(a,yellow,0,0,4,23)
  }
}

// The outer leaves carry one continuous print. Each hinge folds with
// a short delay so the little chart opens the way a paper fan would.
export function starChart(parent,press,index){
  const w=123,h=91
  const center=group(parent,0,108,108)
  center.rotation.x=.144
  function cover(k){
    const plane=new PlaneGeometry(w,h)
    const uv=plane.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+1+k)/3)
    const card=group()
    const page=part(card,plane,0xffffff,0,0,1)
    page.panel=index
    const back=part(card,plane.clone().rotateY(PI),0xffffff,0,0,-1)
    back.panel=press.reverse??index
    if(press.reverse!=null){
      // The opposite side is read right-to-left across the three hinges.
      const uv=back.geometry.attributes.uv
      for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)-2*k/3)
    }
    for(const u of [-1,1])rod(card,yellow,u*(w/2-1),0,0,1,h)
    return finish(press,card,'Pocket sky • '+['western fold','middle fold','eastern fold'][k+1])
  }
  center.add(cover(0))
  const leaves=[-1,1].map(k=>{
    const hinge=group(center,k*w/2,0,0)
    const leaf=cover(k)
    leaf.position.x=k*w/2
    hinge.add(leaf)
    return hinge
  })
  return t=>{
    center.position.z=108+21*ease(t)
    for(const [i,leaf] of leaves.entries())
      leaf.rotation.y=(i?1:-1)*(1.237-1.205*ease((t-i*.146)/.85))
  }
}

function pedestal(root,press,index){
  const g=group()
  turn(g,navy,[[0,0],[182,0],[182,14],[161,23],[143,31],[0,31]],28)
  turn(g,yellow,[[180,4],[185,5],[184,13],[179,16]],28)
  for(const k of [-1,1])for(const i of [0,1,2]){
    const a=k*(.3+i*.281)
    bean(g,cream,164*sin(a),19,164*cos(a),3.8)
  }
  const cup=group(g,0,31,0)
  roseCup(cup)
  const turntable=group(root,cX,0,0)
  const shell=bake(g,paper)
  shell.name='Moonmilk • tasting cup'
  turntable.add(shell)
  const hinge=group(turntable,0,31,0)
  const unfold=starChart(hinge,press,index)
  const liquid=group()
  rod(liquid,cream,0,-10,0,115,18)
  bean(liquid,cream,0,-1,0,114,7,114)
  const surface=bake(liquid,porcelain)
  surface.name='Moonmilk • level'
  turntable.add(surface)
  return {unfold,surface}
}

function flow(root){
  // A pitched chain of short tapered segments avoids allocating a new
  // TubeGeometry or dragging GPU buffers around as the pour changes.
  const line=new CylinderGeometry(.92,1,1,10),n=10
  const strip=new Group()
  strip.name='Moonmilk • stream'
  const pieces=Array.from({length:n},()=>{
    const o=new Mesh(line,milk)
    strip.add(o)
    return o
  })
  const start=new Mesh(cap,milk)
  strip.add(start)
  root.add(strip)
  const q=new Vector3(),p=new Vector3()
  return (tip,surface,head,tail,time)=>{
    strip.visible=head-tail>.0001
    if(!strip.visible)return
    const path=(v,t)=>{
      const s=t*(.63+.37*t)
      v.set(tip.x+(cX-tip.x)*t-21*sin(PI*t)+6*sin(PI*t*3-time*4)*sin(PI*t),
        tip.y+(surface-tip.y)*s,tip.z*(1-t)+10*sin(PI*t))
    }
    path(p,tail)
    for(let i=0;i<n;i++){
      const t=tail+(head-tail)*(i+1)/n
      path(q,t)
      const o=pieces[i]
      cross.subVectors(q,p)
      const r=16.5-6*t+1.1*sin(time*8-t*12)
      o.position.lerpVectors(p,q,.5)
      o.scale.set(r,cross.length()+2.9,r)
      o.quaternion.setFromUnitVectors(Y,cross.normalize())
      p.copy(q)
    }
    start.position.copy(q)
    start.scale.set(10,13,10)
  }
}

function splash(root){
  const g=group()
  for(let i=0;i<6;i++){
    const a=i*PI/3,n=39+9*sin(i*2)
    line(g,cream,7,[[0,0,0],[23*cos(a),8,23*sin(a)],[n*cos(a),n*.61,n*sin(a)]])
    bean(g,cream,n*cos(a),n*.61,n*sin(a),8,10,8)
  }
  const obj=bake(g,porcelain)
  obj.name='Moonmilk • splash crown'
  const rim=new Mesh(new TorusGeometry(1,.044,5,24),milk)
  rim.rotation.x=PI/2
  const drops=[1,2,3,4].map(i=>{
    const o=new Mesh(cap,milk)
    o.name='Moonmilk • drop '+i
    return o
  })
  const wave=group(root,cX,0,0)
  wave.add(obj,rim,...drops)
  return (time,level,f)=>{
    wave.visible=f>0
    if(!wave.visible)return
    wave.position.y=level+4
    obj.scale.set(1,f*(.94+.16*sin(time*16)),1)
    rim.scale.setScalar(72+21*sin(time*8))
    for(const [i,drop] of drops.entries()){
      const a=.57+i*1.57,t=(time*2.18+i*.25)%1,d=27+69*t
      drop.position.set(d*cos(a),f*352*t*(1-t),d*sin(a))
      drop.scale.setScalar((5+3*i%5)*f)
      drop.scale.y*=1.36
    }
  }
}

// Phase can be held by a still camera or an accessible interaction.
// Hold the unfolded sleeve at the end. Refill from a new cup on replay.
export const duration=3.48
export function nightShake(root,press,panel=5){
  const creature=dipper(root)
  const {unfold,surface}=pedestal(root,press,panel)
  const stream=flow(root),crown=splash(root)
  return (time,age)=>{
    const open=age>=0
    const tilt=open?ease(age/.72)*(1-ease((age-2.15)/.66)):0
    const blink=open?ease((age-2.664)/.112)*(1-ease((age-2.78)/.14)):0
    const tip=creature(time,tilt,blink)
    const level=314+18*ease((age-.97)/1.514)
    surface.position.y=level
    const head=ease((age-.678)/.339),tail=ease((age-2.105)/.356)
    stream(tip,level,head,tail,time)
    crown(time,level,ease((age-.974)/.15)*(1-ease((age-2.431)/.279)))
    unfold(ease((age-2.124)/1.25))
    return tip
  }
}
