// A free taste leaves the wrapped stock untouched. Return pose functions
// respond to a time in seconds, so the film and shop can use the same toys.
import {Shape,ExtrudeGeometry} from 'three'
import {
  PI,cos,sin,brass,custard,ink,green,gold,mango,aqua,light,group,bean,block,rod,loop,
  label,line,finish
} from './treats-parts.js'
import {corn,dropBottle,jar,lid,seal,crisp,roll,twist} from './treats-molds.js'
const berry=0x8d1d68,cocoa=0x390f24,fudge=0x46190f,lemon=0xe4fc33,lime=0x96c608
const ease=(a,b,t)=>{
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return u*u*(3-2*u)
}
function pressDrop(base,add){
  // Nozzle under the flat cap of the golden bottle.
  const tub=group(base,0,0,16)
  tub.scale.setScalar(.61)
  corn(tub)
  block(base,ink,0,13,-113,159,26,124)
  for(const side of [-1,1]){
    rod(base,brass,75*side,147,-89,9,255)
    line(base,brass,8,[[side*75,265,-89],[side*73,276,-9],[side*35,273,14]],7)
  }
  const bottle=group()
  dropBottle(bottle)
  const drop=add(bottle,'Sunspill • squeeze',0,233,16)
  rod(base,light,0,228,16,19,18)
  rod(base,mango,0,218,16,9,9)
  const stream=group()
  line(stream,gold,5.5,[[0,0,0],[0,-28,0],[-7,-48,23],[0,-68,36]],14)
  const pour=add(stream,'Sunspill • ribbon',0,216,16)
  const syrup=group()
  line(syrup,mango,5.2,[[-40,137,29],[-31,147,48],[-10,155,32],[4,154,53],[28,148,26],[38,138,43]],16)
  for(const k of [-1,1])bean(syrup,light,k*30,142,43,6,7,6)
  const glaze=add(syrup,'Star Popcorn • glaze')
  return (age,on)=>{
    const rise=ease(0,.42,age),flow=ease(.29,.6,age)-ease(1.34,1.48,age)
    drop.scale.set(.53+.034*sin(PI*rise),.53-.07*sin(PI*rise),.53)
    pour.visible=age>.29&&age<1.48
    pour.scale.y=Math.max(.01,flow)
    glaze.visible=on&&age>.53
    glaze.scale.x=.02+.98*ease(.53,1.1,age)
  }
}
function openSeal(base,add){
  const pot=group(base)
  pot.scale.setScalar(.92)
  jar(pot)
  seal(group(pot,0,225),false)
  const cap=group()
  lid(cap)
  seal(cap,true)
  const top=add(cap,'Curlcrop • split seal',0,207)
  top.scale.setScalar(.92)
  const treat=group()
  crisp(treat,0,0,0)
  const chip=add(treat,'Curlcrop • first curl')
  return (age,on)=>{
    const f=on?ease(0,.69,age):1-ease(.33,1,age)
    const rise=on?ease(.3,1.14,age):1-ease(0,.54,age)
    top.rotation.y=f*1.08
    top.position.y=207+88*f
    chip.visible=rise>.02
    chip.position.y=196+55*rise
    chip.position.z=26+47*rise
    chip.rotation.z=rise*2*PI
  }
}

function limeMouth(base,add){
  block(base,0x521075,0,35,0,338,70,230)
  block(base,berry,0,68,0,344,11,240)
  label(base,4,0,35,116,329,65)
  // The spiral in the single eye becomes the pupil printed on the roll.
  bean(base,0x6e0b56,0,205,-79,164,136,67)
  bean(base,0x210d38,0,208,-42,151,126,39)
  const rim=[[-145,124,33],[-150,219,16],[-121,275,12],[-52,307,16],[45,318,19],
    [131,279,28],[149,203,38],[126,122,50],[60,88,57],[0,83,65],[-94,96,46]]
  line(base,lime,25,rim,60,true)
  line(base,lemon,19,rim.map(([x,y,z])=>[x,y+3,z+10]),62,true)
  for(const side of [-1,1]){
    for(const i of [0,1]){
      const tooth=group(base,side*(78+i*29),283-i*15,27)
      tooth.rotation.z=side*-.4
      bean(tooth,custard,0,-10,0,19,29-i*7,21)
    }
    bean(base,0x8b3bcd,122*side,89,88,42,44,36)
    for(let k=0;k<3;k++)bean(base,0xd48aff,side*(97+k*17),103-k*7,109,10,13,13)
    block(base,0xc765fc,148*side,75,1,35,19,222)
  }
  rod(base,custard,0,230,5,65,9).rotation.x=PI/2
  rod(base,ink,0,230,10,54,10).rotation.x=PI/2
  label(base,13,0,230,16,75,75)
  for(const side of [-1,1]){
    bean(base,0xfb4d9d,side*127,187,63,12,6,4)
    bean(base,custard,side*113,207,65,6)
    bean(base,custard,side*131,218,65,4)
  }
  const candy=group()
  roll(candy,true)
  const sweet=add(candy,'Zoomchews • pupil')
  sweet.scale.setScalar(.82)
  return (age,on)=>{
    const t=on?ease(.04,.84,age):1-ease(0,.62,age)
    sweet.position.set(0,230-98*t+13*sin(t*3*PI),64+31*t)
    sweet.rotation.z=t*2*PI
    sweet.scale.y=.82-.11*sin(t*PI)**8
  }
}

function unwrap(base,add){
  const tilt=.42,y=188,z=-145
  // A shallow wedge supports the back edge. The lid swings out through
  // the gap between the upper rail and the last row of truffles.
  for(const k of [-1,1]){
    block(base,brass,k*154,79,z,20,158,20)
    block(base,brass,k*154,29,99,20,58,20)
    block(base,cocoa,k*154,10,-33,37,20,285)
  }
  const tray=group(base,0,y,z)
  tray.rotation.x=tilt
  block(tray,cocoa,0,-23,154,391,28,308)
  block(tray,brass,0,-8,154,390,5,307)
  for(const u of [-191,191])block(tray,cocoa,u,9,154,12,52,308)
  for(const v of [4,304])block(tray,cocoa,0,9,v,384,54,11)
  for(const k of [-1,1])for(let i=0;i<2;i++){
    const u=k*91,v=82+143*i
    rod(tray,0x832d36,u,0,v,66,11)
    loop(tray,gold,u,6,v,64,2).rotation.x=PI/2
    bean(tray,i?0x63281c:fudge,u,8,v,58,32,57)
    const vein=[[0,0],[15,10],[8,27],[22,44]].map(([x,z])=>
      [u+x*k,42-.0065*(z*z+x*x),v-z])
    line(tray,light,2.8,vein,7)
    line(tray,gold,1.8,[vein[1],[u+26*k,35,v+11],[u+36*k,29,v+22]],4)
    bean(tray,custard,u,42,v,7,4,7)
    line(tray,0x953232,2.5,[[u*.38,0,0],[u*.66,0,26],[u,0,v-50]],6)
  }
  const flap=group()
  block(flap,cocoa,0,7,154,391,14,309)
  const back=label(flap,10,0,-.6,154,380,301)
  back.rotation.x=PI/2
  const outside=label(flap,6,0,14.6,154,380,301)
  outside.rotation.x=-PI/2
  for(const k of [-1,1])block(flap,gold,k*191,7,154,9,17,314)
  const door=add(flap,'Mycelia • book lid',0,y+45*cos(tilt),z+45*sin(tilt))
  return (age,on)=>{
    const f=on?ease(0,1.2,age):1-ease(0,.9,age)
    door.rotation.x=tilt-1.57*f
  }
}

function flare(base,add){
  // The two printed halves meeting at the seam form a flame. Open air
  // between the hoops keeps the three red candy centers visible.
  rod(base,berry,0,8,0,124,16)
  rod(base,brass,0,19,0,118,7)
  rod(base,0x8b350f,0,134,0,77,215)
  const ring=group()
  for(const y of [26,168,253])rod(ring,light,0,y,0,108,9)
  for(let i=-1;i<=1;i++){
    const a=i*1.24
    twist(base,93*sin(a),215,93*cos(a),.05,1.29).rotation.y=a
    twist(base,93*sin(a),117,93*cos(a),.36,1).rotation.y=a
    twist(base,93*sin(a),61,93*cos(a),-.3,.94).rotation.y=a
  }
  for(const k of [-1,1]){
    rod(ring,light,k*103,146,39,3,212)
    rod(base,brass,k*94,146,-37,6,215)
  }
  const path=new Shape()
  path.moveTo(0,0)
  path.bezierCurveTo(-66,11,-47,55,-33,71)
  path.bezierCurveTo(-38,32,-1,67,-8,91)
  path.bezierCurveTo(23,85,37,44,30,33)
  path.quadraticCurveTo(41,34,46,59)
  path.quadraticCurveTo(56,3,0,0)
  const flame=group(ring,0,166,121)
  flame.geometry=new ExtrudeGeometry(path,{depth:3,bevelEnabled:false,curveSegments:8})
  flame.tint=mango
  bean(flame,light,0,34,2,25,21,3)
  bean(flame,0xc60f22,0,35,5,14,16,3)
  lid(group(ring,0,255,0),mango)
  rod(ring,gold,0,297,0,43,18)
  const control=add(ring,'Sparktwist • collar')
  return (age,on)=>{
    control.rotation.y=on?-1.3+(2*PI+1.3)*ease(0,1.22,age):-1.3*ease(0,.72,age)
  }
}

export const makers={drizzle:pressDrop,crisp:openSeal,drop:limeMouth,cocoa:unwrap,fire:flare}
export function makeTaste(key,press){
  const base=group(),pivot=group()
  const pose=makers[key](base,(parts,name,x=0,y=0,z=0)=>{
    const object=finish(press,parts,name)
    pivot.add(object)
    object.position.set(x,y,z)
    return object
  })
  pivot.add(finish(press,base,'Sample • '+key))
  pivot.scale.setScalar(.001)
  return {pivot,pose}
}
