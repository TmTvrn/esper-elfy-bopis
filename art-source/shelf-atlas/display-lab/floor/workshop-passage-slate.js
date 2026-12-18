// Local millimetres. Flat facets let the two copper lamps pick out the
// chipped edges without adding a light to every other aisle in the store.
import {BufferGeometry,Color,CylinderGeometry,Float32BufferAttribute,Group} from 'three'
import {part} from './wonder.js'
import {box,beam,panel} from './gearbench-parts.js'

export const ink=0x16132c,lead=0x272543,copper=0xb9633e,bronze=0x803d36,gilt=0xf6ae65
export const lilac=0xcdb6ff,purple=0x6437ae,quartz=0x9344fa,opal=0x65ffe9
export const ice=0xb5fff4,cream=0xfff1bb,honey=0xffaf20
export const rock=[0x2a2c50,0x363758,0x343956,0x43385a,0x393962,0x474460,0x282444]
export function group(root,x=0,y=0,z=0,yaw=0){
  const g=new Group()
  g.position.set(x,y,z)
  g.rotation.y=yaw
  root.add(g)
  return g
}

export function slab(g,verts,z,d,paint,lamp=false){
  const n=verts.length
  // Face the stone out of the wall, for both hands of the arch.
  const area=verts.reduce((v,[x,y],i)=>v+x*verts[(i+1)%n][1]-y*verts[(i+1)%n][0],0)
  if(area<0)verts=verts.slice().reverse()
  const X=verts.reduce((s,p)=>s+p[0]/n,0),Y=verts.reduce((s,p)=>s+p[1]/n,0)
  const v=[],c=[],tone=new Color(paint)
  const back=verts.map(([x,y])=>[x,y,z-d])
  const front=verts.map(([x,y],i)=>[.923*x+.077*X,.923*y+.077*Y,z-d*(.12+.03*(i%3))])
  function triangle(a,b,f,bias){
    for(const [x,y,t] of [a,b,f]){
      v.push(x,y,t)
      const light=lamp?Math.max(0,1-Math.hypot(Math.abs(x)-862,y-3475)/737)**2:0
      c.push(tone.r*bias+.64*light,tone.g*bias+.21*light,tone.b*bias+.034*light)
    }
  }
  for(const [i,a] of front.entries()){
    const j=(i+1)%n,b=front[j],p=back[i],q=back[j]
    triangle(a,b,[X,Y,z],.82+((i+3)*7%5)*.11)
    triangle(p,q,b,.62)
    triangle(p,b,a,.76)
    triangle(q,p,[X,Y,z-d],.51)
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(v,3))
  geo.setAttribute('color',new Float32BufferAttribute(c,3))
  geo.computeVertexNormals()
  part(g,geo,null,0,0,0)
}

const nut=new CylinderGeometry(1,1,1,8).rotateX(Math.PI/2)
export function stud(g,x,y,z,r=14){
  part(g,nut,ink,x,y,z,r+4,r+4,6)
  part(g,nut,copper,x,y,z+4,r,r,8)
  part(g,nut,gilt,x,y,z+8,r*.69,r*.69,3)
  box(g,bronze,x,y,z+10,r*.88,r*.22,2).rotation.z=-.785
}

// The enamel diamonds repeat on the two shoulders and in the little
// chamber. Each sits in a recessed metal bezel with a pale upper facet.
export function stone(g,x,y,z,r,color=quartz){
  const points=w=>[[x-r*w,y],[x,y+r*w],[x+r*w,y],[x,y-r*w]]
  panel(g,bronze,points(1),z,12,0)
  panel(g,gilt,points(.9),z+7,4,0)
  panel(g,ink,points(.79),z+10,4,0)
  slab(g,points(.694),z+32,21,color)
  beam(g,ice,x-.54*r,y,x,y+.54*r,z+23,4,14)
}
