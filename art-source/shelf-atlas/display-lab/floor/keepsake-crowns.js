// A different silhouette around each die. The inner brass ring is common
// so every collector disc, even the two fabric patches, seats the same way.
import {CylinderGeometry,Shape,TorusGeometry} from 'three'
import {part,strut} from './wonder.js'
import {ball,box,group,pin,pip,pipe,relief} from './toy-workshop.js'

const gold=0xffb528,light=0xfff1a5,ink=0x140c2b
const band=new TorusGeometry(1,.064,5,28)
const tooth=new CylinderGeometry(3,9,17,5)

// Cabinet enamel, colored edge and contrasting lever grip
export const finishes=[
  [0x073f38,0x89ea50,0xff711b],[0x17365a,0x3ce7dd,0xff5935],
  [0x671138,0xff6a82,0xffd784],[0x402275,0xbbea32,0xff7c24],
  [0x401053,0xf194ea,0x47efed],[0x023e7e,0x31dae6,0xff467c],
  [0x192965,0x32afff,0xff4830],[0x4f2162,0x50d6ca,0xff7e67],
  [0x41213e,0xffad31,0x39d7b3]
]

function plate(g,points,c,z){
  const shape=new Shape()
  shape.moveTo(...points[0])
  for(const point of points.slice(1))shape.lineTo(...point)
  shape.closePath()
  part(g,relief(shape,7,2),c,0,0,z)
}

export function crown(parts,{lane}){
  const g=group(parts,-68,80,0)
  const [base,edge,grip]=finishes[lane-1]
  const stroke=(points,r,c,z=27)=>part(g,pipe(points.map(([x,y])=>[x,y,z]),r,12),c,0,0,0)
  const setting=(x,y,r,c)=>{
    part(g,pin,gold,x,y,27,r,r,8)
    part(g,pip,c,x,y,32,r*.76,r*.76,6)
  }
  // Hinged seed halves and the end of the coil.
  if(lane===1){
    for(const s of [-1,1]){
      const leaf=[[-2,-65],[36,-23],[0,75],[-26,-6]].map(([x,y])=>[s*(x+77),y+13])
      plate(g,leaf,gold,21)
      part(g,ball,edge,s*87,19,25,16,55,9).rotation.z=.12*s
      strut(g,[s*80,66,31],[s*93,-24,31],3,light)
    }
    stroke([[-17,72],[3,106],[28,103],[26,89],[13,88]],6,gold)
  }
  // Folded twin peaks and the upward-running stream.
  if(lane===2){
    plate(g,[[-115,-68],[-20,106],[19,76],[55,108],[117,-68]],light,21)
    plate(g,[[-104,-65],[-18,94],[21,61],[55,91],[108,-65]],grip,27)
    for(const k of [-1,0,1])stroke([[-100,-72+8*k],[-60,-79+8*k],[3,-80+8*k],[87,-59+8*k]],4,k?edge:light)
  }
  // Two articulated ivory jaws with one black pearl at their hinge.
  if(lane===3){
    for(const s of [-1,1]){
      stroke([[-97,0],[-71,s*66],[1,s*94],[74,s*65],[99,28*s]],12,0xffe3b9)
      // Leave the last lower tooth out for the sliding ram guide.
      for(let k=-2;k<=(s>0?2:1);k++){
        const a=k*.376,size=k%2 ? .82 : 1
        part(g,tooth,light,93*Math.sin(a),93*Math.cos(a)*s,38,size).rotation.z=s>0?Math.PI-a:a
      }
    }
    part(g,pin,gold,-94,0,33,19,19,13)
    part(g,ball,ink,-94,0,40,15,15,10)
    part(g,pip,light,-99,5,49,3)
  }
  // Three drilled paddle holes and an uneven edge of green slime.
  if(lane===4){
    plate(g,[[-105,-55],[83,108],[112,85],[-69,-87]],0xde7636,21)
    for(const [x,y] of [[-89,-58],[94,81],[75,97]])setting(x,y,11,ink)
    stroke([[-99,39],[-82,78],[-24,94],[29,83],[70,87]],11,edge)
    for(const [x,y,r] of [[-94,39,13],[-72,62,11],[56,71,9]])part(g,ball,edge,x,y,22,r,r*1.9,r)
  }
  if(lane===5){
    strut(g,[-102,-59,25],[95,83,25],10,0xcc7a45)
    for(const s of [-1,1]){
      setting(94*s,70*s+12,20,s<0?gold:grip)
      stroke([[-94,28*s],[0,94*s],[94,-24*s]],5,edge)
    }
  }
  if(lane===6){
    stroke([[92,-30],[62,-73],[-42,-76],[-96,7],[-33,76],[3,112],[32,83],[90,23]],11,edge)
    stroke([[-84,-54],[-60,-82],[22,-89],[75,-66],[102,-24]],6,grip,25)
    for(const [x,y] of [[-93,53],[-76,78],[97,3]])part(g,pip,light,x,y,24,8)
  }
  if(lane===7){
    for(const s of [-1,1])part(g,band,edge,0,3,26,117,51,60).rotation.z=.512*s
    plate(g,[[-75,68],[42,104],[109,89],[62,75],[97,54],[20,73]],grip,24)
    strut(g,[-72,67,30],[38,100,30],3,light)
  }
  if(lane===8){
    for(const r of [94,101]){
      const arc=new TorusGeometry(r,r===94?13:4,7,24,Math.PI)
      part(g,arc,r===94?edge:grip,0,0,r===94?15:26)
    }
    for(const s of [-1,1]){
      plate(g,[[56*s,-72],[95*s,-2],[114*s,-72]],edge,25)
      for(let j=0;j<4;j++)part(g,box,light,101*s,-18-14*j,31,4,7,3)
    }
  }
  if(lane===9){
    for(const s of [-1,1]){
      const wing=group(g,72*s,52,27)
      wing.rotation.z=.785*s
      part(wing,band,gold,0,0,0,28,56,40)
      part(wing,ball,grip,0,0,0,25,49,4)
    }
    for(const k of [-1,0,1])setting(k*41,-95+Math.abs(k)*15,12,edge)
  }
  part(g,pin,base,0,0,30,84,84,14)
  part(g,band,gold,0,0,38,78)
}
