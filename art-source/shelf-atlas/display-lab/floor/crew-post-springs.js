import {Group,LatheGeometry,MeshPhongMaterial,SphereGeometry,Vector2} from 'three'
import {part,strut} from './wonder.js'
import {ball,box,cyl,group,mold,pip,pipe,relief,rounded} from './toy-workshop.js'

const {sin,cos,PI}=Math
const ink=0x241e48,teal=0x075568,jade=0x27c3a6,pearl=0xffeed5
const gold=0xffbf54,bronze=0xbb7038,pink=0xf63e85,blush=0xffa9ad

// Pleat a single closed paper shade before hanging it by its cap.
// The narrow ends take up less paper than the full belly of the fold.
function shade(){
  const profile=[[0,-100],[43,-96],[71,-66],[82,-20],[77,42],[51,88],[33,100],[0,100]]
  const cloth=new LatheGeometry(profile.map(([x,y])=>new Vector2(x,y)),24)
  const p=cloth.attributes.position
  for(let i=0;i<p.count;i++)if((i/profile.length|0)%2){
    p.setXYZ(i,.784*p.getX(i),p.getY(i),.784*p.getZ(i))
  }
  cloth.computeVertexNormals()
  const g=new Group()
  part(g,cloth,blush,0,-188,0)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    const points=profile.slice(1,-1).map(([x,y])=>[sin(a)*x,y-188,cos(a)*x])
    part(g,pipe(points,3,6),pink,0,0,0)
  }
  // Curve each outer petal from the lower collar up to its own point
  // and let the lit inner pleats show in the gaps between them.
  const petal=new SphereGeometry(1,7,6),q=petal.attributes.position
  for(let i=0;i<q.count;i++){
    const t=.5*(q.getY(i)+1)
    q.setXYZ(i,46*q.getX(i)*(1.23-.92*t),162*t,39+56*t+11*sin(t*PI)+8*q.getZ(i))
  }
  petal.computeVertexNormals()
  for(let i=0;i<8;i++){
    const unit=group(g,0,-277,0)
    unit.rotation.y=PI*i/4
    part(unit,petal,i%2?0xff7f95:pink,0,0,0)
    part(unit,pipe([[0,1,46],[0,58,77],[0,111,93],[0,160,98]],2.5,5),0xffc19e,0,0,0)
  }
  strut(g,[0,0,0],[0,-114,0],5,gold)
  for(const y of [-88,-286]){
    part(g,cyl,bronze,0,y,0,41,22,41)
    part(g,cyl,gold,0,y,0,44,11,44)
  }
  part(g,cyl,pearl,0,-318,0,24,50,24)
  for(const s of [-1,1])strut(g,[s*36,-286,0],[s*24,-341,0],4,bronze)
  part(g,cyl,gold,0,-342,0,28,18,28)
  part(g,ball,blush,0,-372,0,14,24,14)
  return g
}

export function springs(root,parts,face){
  // The two legs land on the roof behind the three steam chimes.
  // The speedway's moving cars pass on both sides of the arch.
  const angle=.375,frame=group(parts)
  frame.rotation.x=face.rotation.x=angle
  root.add(face)
  part(frame,relief(rounded(0,0,1574,842,48),49,6),teal,0,0,-35)
  for(const s of [-1,1]){
    part(frame,box,gold,0,s*373,1,1476,12,13)
    part(frame,box,jade,0,s*396,-1,1476,13,15)
    part(frame,box,gold,s*738,0,1,12,741,13)
    for(const k of [-1,1]){
      part(frame,ball,gold,s*747,k*384,0,27)
      part(frame,ball,pearl,s*747,k*384,17,16)
    }
    part(parts,box,ink,s*619,-646,-165,88,574,94)
    part(parts,box,jade,s*619,-646,-116,45,574,8)
    part(parts,box,teal,s*619,-912,-165,185,62,196)
    part(parts,box,gold,s*619,-871,-165,132,20,136)
  }

  // The chain hangs from the eaves and the crest. Its two scallops
  // share a pair of smaller pearl strands around the arch.
  const curve=Array.from({length:21},(_,i)=>{
    const t=(i-10)/10
    return [873*t,320+271*(1-t*t),8]
  })
  part(frame,pipe(curve,36,26),teal,0,0,0)
  part(frame,pipe(curve,10,26),gold,0,0,31)
  part(frame,pipe(curve,7,26),jade,0,24,25)
  for(const s of [-1,1]){
    const points=[]
    for(let i=0;i<=11;i++){
      const t=i===0?.055:i/11
      const x=s*t*638,y=567-113*t-66*sin(PI*t)
      points.push([x,y,21])
      if(i>0&&i<11)part(frame,ball,pearl,x,y,21,10+9*sin(PI*t))
    }
    part(frame,pipe(points,4,13),gold,0,0,0)
  }
  part(frame,ball,gold,0,554,48,60,57,21)
  part(frame,ball,jade,0,554,59,48,45,21)
  part(frame,ball,pearl,0,554,77,31)
  part(frame,pip,0xffffff,-11,565,101,11)
  const lamps=[]
  const rose=new MeshPhongMaterial({vertexColors:true,shininess:27,emissive:0x4c1026})
  for(const s of [-1,1]){
    const x=873*s,y=320*cos(angle)-8*sin(angle),z=320*sin(angle)+8*cos(angle)
    part(parts,ball,gold,x,y,z,28)
    const lamp=lamps.length?lamps[0].clone():mold(root,shade(),rose,'Pearl Pond • lantern')
    if(lamps.length)root.add(lamp)
    lamp.position.set(x,y,z)
    lamps.push(lamp)
  }
  return (time,near)=>{
    lamps.forEach((lamp,i)=>lamp.rotation.z=(.027+near*.072)*sin(time*1.37+i*1.59))
    rose.emissive.setRGB(.083+.107*near,.008+.048*near,.028+.048*near)
  }
}
