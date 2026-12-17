import {Color,InstancedMesh,LatheGeometry,MeshPhongMaterial,Object3D,Vector2} from 'three'
import {bead,box,post,rounded,step} from './gearbench-parts.js'
import {PI,cos,sin,group,label,line,turn} from './treats-parts.js'
import {gold,brass,night,sky} from './lampstudio-art.js'

function square(g){
  for(const s of [-1,1]){
    box(g,brass,149*s,2582,147,15,327,15)
    box(g,brass,149*s,2689,96,15,15,116)
  }
  rounded(g,gold,0,2197,156,414,471,22,10)
  label(g,2,0,2197,169,394,454)
  box(g,sky,0,1899,143,409,79,61)
  label(g,14,0,1899,175,386,67)
  // A second flat side view projects over the return to the armchair.
  const sign=group(g,-654,2154,411)
  sign.rotation.y=-PI/2
  rounded(sign,gold,0,0,0,476,539,29,13)
  for(const s of [-1,1]){
    label(sign,2,0,0,17*s,450,519).rotation.y=s<0?PI:0
    box(sign,brass,-297,177*s,0,153,24,23)
  }
}

export function tree(root,g){
  square(g)
  const body=group(g,0,836,361)
  turn(body,night,[[155,0],[155,27],[137,43],[0,43]])
  turn(body,gold,[[137,43],[137,62],[89,72],[41,85],[26,134],[0,134]])
  const tips=[]
  // Each branch ends in a ferrule with a keyed stem. Arrange the
  // folded leaves in two shallow combs across the front of the base.
  function socket(x,y,z,a){
    const joint=group(body,x,y,z)
    joint.rotation.z=-a
    post(joint,brass,0,0,0,15,24)
    post(joint,gold,0,14,0,9,21)
    tips.push([x+11*sin(a),836+y+11*cos(a),361+z,a])
  }
  line(body,gold,15,[[0,77,0],[0,189,0],[-32,358,0],[-9,495,0],[17,666,0],[0,767,0]],24)
  socket(0,767,0,0)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const h=196+i*169+(s<0?42:0),x=[-7,-29,-2][i]
      const z=33*(i-1),rise=i===2?97:73
      const reach=129-i*12
      line(body,gold,9,[[x,h,0],[x+s*55,h+69,z*.57],[reach*s,h+rise+19,z]],9)
      socket(reach*s,h+rise+19,z,s*1.117)
      const u=x+s*55
      line(body,gold,7,[[u,h+69,z*.57],[u+s*7,h+116,z*.57+21],[u+s*13,h+152,z*.57+39]],7)
      socket(u+s*13,h+152,z*.57+39,s*.339)
      if(!i){
        line(body,gold,7,[[u,h+69,z*.57],[u+s*43,h+104,-65],[u+s*72,h+145,-91]],7)
        socket(u+s*72,h+145,-91,s*.51)
      }
    }
    rounded(body,brass,0,34,213+s*48,396,63,81,18)
    rounded(body,night,0,67,213+s*48,392,21,77,9)
  }
  const profile=[[0,0],[16,8],[23,27],[22,59],[0,91]].map(([x,y])=>new Vector2(x,y))
  const material=new MeshPhongMaterial({transparent:true,opacity:.79,shininess:74,
    flatShading:true,depthWrite:false,specular:0xc6eafb})
  const jewels=new InstancedMesh(new LatheGeometry(profile,6),material,tips.length)
  jewels.name='Snap leaves'
  jewels.frustumCulled=false
  const pivot=new Object3D()
  for(let i=0;i<tips.length;i++){
    const x=(i%8-3.5)*47,z=574+(i>7?-48:48)
    jewels.setColorAt(i,new Color([0x7edeee,0xdaedf7,0xb2edf9][i%3]))
    bead(g,gold,x,912,z,12,7,12)
  }
  root.add(jewels)
  return value=>{
    for(const [i,[x,y,z,a]] of tips.entries()){
      const tray=(i%8-3.5)*47,depth=574+(i>7?-48:48)
      const t=step(0,.674,value-.019*(tips.length-1-i))
      pivot.position.set(tray+(x-tray)*t,913+(y-913)*t+118*sin(t*PI),depth+(z-depth)*t)
      pivot.rotation.set(0,i*1.62+t*.938,-a*t,'ZYX')
      pivot.scale.setScalar(.61+.39*t+.092*sin(PI*t))
      pivot.updateMatrix()
      jewels.setMatrixAt(i,pivot.matrix)
    }
    jewels.instanceMatrix.needsUpdate=true
  }
}
