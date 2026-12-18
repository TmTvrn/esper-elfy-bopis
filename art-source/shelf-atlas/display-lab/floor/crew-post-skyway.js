import {Group,MeshPhongMaterial,TorusGeometry} from 'three'
import {part,strut} from './wonder.js'
import {ball,box,group,mold,pin,pip,relief,rounded} from './toy-workshop.js'

const {atan,cos,sin}=Math
const ink=0x16182e,blue=0x17425d,teal=0x137e7c,mint=0x83ffdf
const brass=0xbe7030,gold=0xffba4c,silk=0xfff0bb,red=0xd72828,wine=0x761827

const height=x=>1068-.089*x
const cable=x=>[x,height(x),49]

// Build from the hanging joint down. The golden parcel travels on
// the roof rack above the carriage's little wraparound windshield.
function cabin(g){
  part(g,box,brass,0,-74,0,119,111,110)
  part(g,box,gold,0,-74,12,115,110,112)
  part(g,box,brass,-8,-74,13,11,113,112)
  part(g,box,silk,1,-74,13,7,113,113)
  for(const s of [-1,1]){
    strut(g,[s*6,-7,0],[s*88,-128,0],4,ink)
    part(g,pin,gold,s*81,-126,0,12,12,31)
  }
  for(const [w,h,r,y,z,d,c] of [[225,135,35,-194,0,100,wine],
    [217,128,33,-191,17,106,red],[221,12,5,-145,20,109,gold],
    [211,53,10,-177,26,106,blue],[213,9,4,-207,26,112,gold]]){
    part(g,relief(rounded(0,0,w,h,r),d,3),c,0,y,z)
  }
  for(const k of [-1,0,1]){
    part(g,box,brass,k*47,-177,82,6,60,8)
    part(g,box,gold,k*47,-177,88,3,60,6)
  }
  part(g,box,wine,45,-193,88,64,99,8)
  part(g,box,red,45,-194,94,56,92,8)
  part(g,pin,gold,65,-196,102,5,5,12)
  part(g,pin,brass,-77,-224,79,18,18,19)
  part(g,ball,silk,-77,-224,88,13)
}

function trolley(root){
  const body=new Group()
  const head=group(body,0,0,0)
  head.rotation.z=-atan(.089)
  part(head,box,brass,0,0,0,194,19,27)
  const rim=new TorusGeometry(29,5,6,19)
  for(const k of [-1,0,1]){
    const x=k*78
    for(const s of [-1,1])part(head,box,gold,x,24,s*16,14,54,15)
    part(head,pin,ink,x,52,0,29,29,21)
    part(head,rim,gold,x,52,13)
    part(head,pin,brass,x,52,22,15,15,9)
    part(head,pip,silk,x,52,29,7)
  }
  part(body,ball,gold,0,0,0,17)
  cabin(body)
  return mold(root,body,new MeshPhongMaterial({vertexColors:true,shininess:53}),
    'Receiving • parcel gondola')
}

// Resolve each arm in the sign's tilted coordinate system. The four
// anchors lie flush with the wall, clear of the adjacent packing gate.
function brackets(root,g,pitch){
  const yaw=root.rotation.y
  for(const s of [-1,1]){
    const x=958*s
    const wall=((-30.15-root.position.x)*1000-x*cos(yaw))/sin(yaw)
    const attach=k=>[x,k*355*cos(pitch)+58*sin(pitch),k*355*sin(pitch)-58*cos(pitch)]
    part(g,box,ink,x,0,wall-18/sin(yaw),92,809,36).rotation.y=-Math.PI/2-yaw
    for(const k of [-1,1]){
      strut(g,attach(k),[x,k*356,wall+18],22,brass)
      const [,y,z]=attach(k)
      strut(g,[x,y-k*21,z],[x,k*51,wall+18],14,blue)
    }
  }
}

export function skyway(root,parts,face){
  const pitch=.16
  const frame=group(parts)
  frame.rotation.x=face.rotation.x=pitch
  root.add(face)
  brackets(root,parts,pitch)
  part(frame,box,ink,0,0,-39,2254,1184,68)
  for(const s of [-1,1]){
    part(frame,box,blue,0,s*563,-7,2272,54,62)
    part(frame,box,gold,0,s*549,24,2227,10,13)
    part(frame,box,brass,s*1100,0,6,56,1110,34)
    part(frame,box,teal,s*1100,0,21,28,1080,14)
    for(const k of [-1,1]){
      part(frame,box,blue,s*1104,k*560,16,85,83,41)
      part(frame,pin,gold,s*1104,k*560,48,28,28,35)
      part(frame,pip,mint,s*1104,k*560,58,16)
    }
    const p=cable(s*1025),[,y]=p
    for(const d of [-1,1]){
      const foot=[s*1025+d*79,573,55]
      strut(parts,foot,[p[0]+d*9,p[1]-12,p[2]],24,blue)
      strut(parts,[s*1025+d*48,y-200,66],[s*1025-d*38,y-134,66],7,brass)
    }
    part(parts,pin,ink,...p,57,57,80)
    part(parts,pin,gold,s*1025,y,91,46,46,17)
    part(parts,ball,red,s*1025,y,109,29)
    part(parts,pip,silk,s*1025-8,y+7,133,9)
  }
  strut(parts,cable(-1025),cable(1025),7,brass)
  const car=trolley(root)
  // Three sheaves ride just above the cable. The load stays plumb
  // as the carriage descends, slows, and climbs back up the line.
  return (time,near)=>{
    const x=806*sin(.452*time-.51)
    car.position.set(x,height(x)-39,49)
    car.material.emissive.setRGB(.045*near,.019*near,.002)
  }
}
