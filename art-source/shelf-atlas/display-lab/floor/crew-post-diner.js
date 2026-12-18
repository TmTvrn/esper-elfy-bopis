import {Group,MeshPhongMaterial,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,group,mold,pin,pip,relief,rounded,star} from './toy-workshop.js'

const {PI,cos,sin}=Math
const ink=0x28172a,wine=0x73152a,red=0xdc2735,orange=0xff6944
const teal=0x0a6268,aqua=0x66ebdc,chrome=0xb4dae7,silk=0xffedca,gold=0xffb14d

function clock(frame){
  const dial=group(frame,0,632,3)
  for(const s of [-1,1]){
    // Ribbed shoulders on the crest. The rails turn into feet either
    // side of a working second hand, clear of the galley's wall clock.
    for(let i=0;i<3;i++){
      const w=392-68*i
      part(dial,relief(rounded(0,0,w,28,12),31,3),i===1?orange:chrome,
        (50+w/2)*s,16-i*37,-52)
    }
  }
  for(const [r,d,z,c] of [[178,68,-30,wine],[168,37,5,gold],[134,15,20,ink],[125,10,30,silk]]){
    part(dial,pin,c,0,0,z,r,r,d)
  }
  part(dial,new TorusGeometry(149,16,7,32),gold,0,0,23)
  for(let i=0;i<12;i++){
    const a=PI*i/6
    part(dial,box,i%3?ink:wine,102*sin(a),102*cos(a),37,12,i%3?19:28,8).rotation.z=-a
  }
  for(const [angle,r] of [[1.083,58],[-.837,84]]){
    part(dial,box,teal,-r*sin(angle)*.5,r*cos(angle)*.5,51,13,r,12).rotation.z=angle
  }
  part(dial,pin,gold,0,0,49,19,19,32)
}

export function diner(root,parts,face){
  // The machine's lid is 2.80 m above the shop floor. Two chrome feet
  // cant the face toward the seats, leaving the Fizz panel legible.
  for(const s of [-1,1]){
    part(parts,box,teal,s*546,-575,-117,98,238,77)
    part(parts,box,chrome,s*546,-575,-76,43,238,9)
    part(parts,box,ink,s*546,-687,-117,148,40,143)
  }
  const frame=group(parts),angle=.203
  frame.rotation.x=face.rotation.x=angle
  root.add(face)
  for(const [w,h,r,d,z,c] of [[1926,1046,91,78,-55,wine],[1894,1014,75,39,-30,red],
    [1840,960,48,11,-12,chrome],[1792,912,21,4,-6,ink]]){
    part(frame,relief(rounded(0,0,w,h,r),d,3),c,0,0,z)
  }
  for(const s of [-1,1]){
    part(frame,box,silk,0,s*492,-2,1698,8,9)
    part(frame,box,aqua,0,s*461,-3,1710,6,6)
    for(const k of [-1,1]){
      part(frame,ball,gold,903*s,k*464,-1,23)
      part(frame,pip,silk,903*s,k*464,14,13)
      part(frame,pin,gold,881*s,k*388,0,9,9,11)
    }
    part(frame,relief(rounded(0,0,139,551,66),64,4),teal,s*958,0,-53)
    for(let j=-1;j<=1;j++){
      part(frame,relief(rounded(0,0,j?150:190,29,13),32,4),chrome,s*(j?996:1016),j*57,-3)
    }
    for(const j of [-1,1]){
      part(frame,ball,ink,s*956,j*159,-6,39,39,24)
      part(frame,ball,silk,s*956,j*159,8,29)
      part(frame,pip,0xffffff,s*948,j*159+10,31,9)
    }
  }
  clock(frame)
  // A brass star counterbalances the red sweep hand.
  const sweep=new Group()
  part(sweep,box,red,0,29,0,7,149,6)
  part(sweep,relief(star(21),8),gold,0,-46,0)
  part(sweep,pin,wine,0,0,1,16,16,16)
  part(sweep,pin,gold,0,0,12,10,10,9)
  const mechanism=group(root)
  mechanism.rotation.x=angle
  const hand=mold(mechanism,sweep,new MeshPhongMaterial({vertexColors:true,shininess:38}),
    'Comet Café • second hand',0,632,72)
  return time=>{hand.rotation.z=-2.372-time*PI/30}
}
