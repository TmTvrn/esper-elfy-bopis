// The feet and the ring are stationary. Only the pitch of the coil
// changes when the brass lever winds the toy down.
import {Vector3,TubeGeometry,Curve} from 'three'
import {Forge,TAU,PI} from './riftwick-forge.js'
const dx=-14
const charcoal=0x160f24,quartz=0x392655,blue=0x334472,indigo=0x4b3071
const violet=0x7745a2,teal=0x13d1c0
const rock=[0x392550,indigo,0x312e4d,quartz,0x663886,0x2b334e,blue,0x301945]
const rim=[0x0eaaba,teal,0x20ebce,0x05b5be,0x77fbef,0x17b9ae,0x54d8d2]
function radial(r,a,y,x=0){
  return new Vector3(dx+r*Math.sin(a)+x*Math.cos(a),y,r*Math.cos(a)-x*Math.sin(a))
}
function boot(f,a){
  // A flat eight-sided sole bends twice above the turquoise toecap.
  const angle=(s,t)=>radial(s,a,t)
  let last
  for(const [h,r,w,d,tone] of [
    [0,143,33,32,charcoal],[4,143,36,32,0x00616a],
    [28,138,32,35,rim],[33,135,32,33,0x0e878c],[55,123,31,31,rock],
    [80,97,30,33,rock],[94,78,36,32,indigo]
  ]){
    const ring=[[.68,1],[1,.59],[1,-.65],[.68,-1],[-.68,-1],[-1,-.6],[-1,.6],[-.68,1]]
      .map(([x,z])=>radial(r+z*d,a,h,x*w))
    // Spiral from the +z corner toward +x. From above it runs CCW.
    if(last)f.join(ring,last,tone)
    else f.cap(angle(r,h),ring,charcoal,true)
    last=ring
  }
  f.cap(angle(79,94),last,indigo)
}
function crown(f){
  const loop=(y,r,cut)=>Array.from({length:24},(_,j)=>{
    const a=TAU*(j-.5)/24
    return radial(r-(j%4<2?cut:0),a,y)
  })
  let last=loop(69,87,10)
  f.cap(radial(0,0,69),last,charcoal,true)
  for(const [h,s,d,tint] of [
    [76,103,13,0x432964],[104,118,18,rock],[125,122,19,rock],
    [144,106,18,[violet,0x594978,0x613777,0x53509a]],
    [144,86,0,blue],[138,82,0,0x251333],[138,51,0,0x811318]
  ]){
    const next=loop(h,s,d)
    f.join(next,last,tint)
    last=next
  }
  f.cap(radial(0,0,131),last,0x620f13)
  // The spindle can be seen through the coil when the key is out.
  f.rod(0x591424,radial(0,0,138),radial(0,0,234),23)
  f.rod(0xe45822,radial(0,0,198),radial(0,0,213),27)
}
export function stand(){
  const f=new Forge()
  crown(f)
  for(let j=0;j<3;j++)boot(f,j*TAU/3)
  return f.cast('Tripod • three aquamarine toes',{spec:0x705789,shine:29})
}

class Winder extends Curve{
  getPoint(t,target=new Vector3()){
    const a=t*3.08*TAU-.56*PI
    const r=57+4.5*Math.sin(PI*t)
    target.set(dx+Math.sin(a)*r,178*t,Math.cos(a)*r)
    return target
  }
}
export function spiral(){
  const f=new Forge(),wire=new Winder()
  // 50 mm between turns at full compression, 43 mm diameter.
  f.geom(new TubeGeometry(wire,112,21.5,12,false),0xf92b10)
  for(const t of [0,1])f.pearl(0xd6180a,wire.getPoint(t),21.6)
  const spring=f.cast('Wind the vermilion spring',{shine:43,spec:0xffb89d})
  spring.position.y=132
  return spring
}
