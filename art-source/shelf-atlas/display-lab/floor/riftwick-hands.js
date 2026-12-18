import {Vector3} from 'three'
import {at,Forge,prism,point as P,PI,TAU} from './riftwick-forge.js'

const copper=0xd46031,oxblood=0x632338,light=0xfaac64,amber=0xffba29
const brass=0xe98317,shadow=0x7f3014,lemon=0xffdd68
const metal={spec:0xffca91,shine:42}
const V=(x,y,z)=>new Vector3(x,y,z)
function turnSocket(f,x,y,z,r){
  for(const [size,v,h,tint] of [[1,-12,13,oxblood],[1,13,15,light],[.94,15,19,copper],[.63,19,21,oxblood],[.52,21,22,light]])
    f.rod(tint,V(x,y,z+v),V(x,y,z+h),r*size)
  f.pearl(copper,V(x,y,z+22),r*.417,r*.417,r*.243)
}

// Two curved castings meet at a rivet. Each one tapers to a narrow
// contact face that grips the prism or the round stem of the key.
function claw(left){
  const f=new Forge()
  for(const sign of [-1,1]){
    const rows=[
      [2,6,10,8],[9,20,13,12],[18,29,13,14],[30,35,13,15],
      [43,34,13,13],[55,30,10,12],[63,23,6,9],[68,16,3.4,4]
    ]
    let last
    for(const [h,c,r,d] of rows){
      const loop=Array.from({length:8},(_,i)=>{
        const a=TAU*(i+.5)/8
        return V(c*sign+r*Math.cos(a),h,-d*Math.sin(a))
      })
      if(last)f.join(loop,last,[copper,0xb44623,0x9c351c,0xb84a34,0xee8d4b,0xf5864d,0xe17542,0xd76538])
      else f.cap(V(c*sign,h,0),loop,oxblood,true)
      last=loop
    }
    f.cap(V(19*sign,69,0),last,light)
  }
  turnSocket(f,0,0,0,14)
  if(left)prism(f,V(0,9,0),V(-7,116,0),28)
  return f.cast(left?'Prism tongs':'Key tongs',metal)
}

function star(f){
  // Loft the inside and outside of a rounded four-point star. Its hole
  // passes through both bevels and stays open even in the small figure.
  const loop=(high,low,z)=>{
    const points=Array.from({length:8},(_,i)=>{
      const a=TAU*i/8,d=i%2?low:high
      return V(Math.cos(a)*d,161+Math.sin(a)*d,z)
    })
    return points.flatMap((p,i)=>{
      const u=p.clone().lerp(points[(i+7)%8],.164)
      const v=p.clone().lerp(points[(i+1)%8],.164)
      return [u,p.clone().lerp(u.clone().lerp(v,.5),.37),v]
    })
  }
  let last=loop(62,37,-11)
  for(const [r,d,z,c] of [
    [69,41,-6,0xb05212],[69,41,6,0xf0900d],[62,37,11,0xffc344],
    [46,23,11,0xffac22],[43,19,7,lemon],[43,19,-7,shadow],
    [46,23,-11,0xe87612],[62,37,-11,amber]
  ]){
    const next=loop(r,d,z)
    f.join(next,last,c)
    last=next
  }
}
function teeth(f){
  const border=[[4,9],[29,9],[29,-1],[47,-1],[47,23],[29,23],[29,37],[49,37],[49,57],[5,57]]
  const V2=(x,y,z)=>V(x,13+y,z)
  const rim=z=>border.map(v=>V2(...v,z))
  const face=[[-1,10],[30,10],[30,0],[46,0],[46,22],[28,22],[28,38],[48,38],[48,56],[0,56]]
  const top=z=>face.map(v=>V2(...v,z))
  f.join(top(8),rim(6),lemon)
  f.join(rim(6),rim(-6),0xd06f13)
  f.join(rim(-6),top(-8),amber)
  // The two separated barbs leave a real stepped notch between them.
  for(const z of [-8,8]){
    const plate=top(z)
    for(const [a,b,c,d] of [[2,3,4,5],[1,2,5,5],[6,7,8,9],[0,1,5,6],[0,6,9,9]]){
      const verts=[a,b,c,d].map(i=>plate[i])
      if(z<0)verts.reverse()
      f.quad(...verts,amber)
    }
  }
}
function key(){
  const f=new Forge()
  const stem=(a,b,r,tint)=>f.rod(tint,V(0,a,0),V(0,b,0),r)
  stem(-7,108,15,0xffa619)
  f.pearl(shadow,V(0,-5,0),15.2,6,15.2)
  stem(-6,0,16,0xe58317)
  stem(74,86,24,brass)
  stem(81,86,25,0xffcc3c)
  stem(86,92,20,shadow)
  stem(91,108,18,amber)
  star(f)
  teeth(f)
  const result=f.cast('Starstone • open bow and two offset teeth',metal)
  return result
}

export function arm(parent,left){
  const shoulder=P(left?315:374,left?438:410,0)
  const elbow=left?[[264,450,14],[227,482,26],[198,485,35]]:[[430,418,24],[469,416,41],[501,395,56]]
  const pin=left?P(174,460,48):P(522,364,69)
  const f=new Forge(),path=[shoulder,...elbow.map(a=>P(...a)),pin].map(v=>v.clone().sub(shoulder))
  f.tube(copper,path,12.8,25,12)
  for(const [i,t] of [[1,.38],[2,.45],[3,.22]]){
    const a=path[i],b=path[i+1],p=a.clone().lerp(b,t)
    const d=b.clone().sub(a).normalize()
    f.rod(0x93381b,p.clone().addScaledVector(d,-1.52),p.clone().addScaledVector(d,1.52),13.6)
    f.rod(light,p,p.clone().addScaledVector(d,1.55),13.7)
  }
  const shoulderJoint=at(parent,shoulder,left?'Left shoulder':'Right shoulder')
  shoulderJoint.add(f.cast('Flexible copper tube',metal))
  const wrist=at(shoulderJoint,path.at(-1),'Rivet')
  wrist.add(claw(left))
  let bow
  if(!left){
    bow=at(wrist,V(0,54,0),'Starstone spindle')
    bow.add(key())
    bow.rotation.order='ZYX'
    bow.rotation.z=.538
  }
  return ({turn,wind,time})=>{
    const wave=Math.sin(time*2.9)*.031
    shoulderJoint.position.y=shoulder.y-wind*(left?18:24)
    shoulderJoint.rotation.z=left?-wave+turn*.095:wave+turn*.088
    wrist.rotation.z=left?.283+wave-.13*turn:-.94-turn*.109
    if(bow)bow.rotation.y=turn*PI
  }
}
