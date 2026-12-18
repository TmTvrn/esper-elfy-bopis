import {Group} from 'three'
import {bead,merge,post,rounded,step} from './gearbench-parts.js'
import {amber,pale,pine,wire} from './sproutlab-parts.js'

export function lanternTerrace(bowl){
  const root=new Group(),g=new Group(),lamps=[]
  // One closed, unbranched root loops over the same three-band plant
  // that grows in the tabletop specimens across the aisle.
  const curve=[[992,1054,884],[919,1369,881],[948,1943,798],[1141,2236,772],
    [1586,2341,763],[1728,2225,747],[1512,2110,743],[1103,2043,746],[962,1846,778],[963,1267,795],[1057,1052,826]]
  wire(g,0x914320,51,curve,30)
  for(const s of [-1,1])wire(g,s<0?0xeb9c4a:0xb4662a,9,curve.map(([x,y,z])=>[x+13*s,y+16*s,z+49]),30)
  post(g,pine,1286,1027,865,321,39).scale.z=206
  post(g,amber,1286,1042,865,337,14).scale.z=217
  rounded(g,0xc5441f,1286,1105,1135,74,64,126,11).rotation.y=.508
  for(let j=0;j<4;j++){
    const light=new Group()
    const x=1286+129*(j-1.5),z=1223-22*Math.abs(j-1.5)
    bead(g,0x562840,x,1129,z-4,34,24,15)
    bead(light,amber,0,0,0,41,28,18)
    bead(light,pale,0,0,11,29,21,13)
    const lamp=merge('Lantern Terrace • lamp '+(j+1),light)
    lamp.position.set(x,1129,z+6)
    lamps.push(lamp)
    root.add(lamp)
  }
  root.add(merge('Lantern Terrace • single root',g))
  root.scale.setScalar(.001)
  function pose(stage,t){
    const seated=stage===1?step(0,.723,t):stage===2?1:1-step(.23,.818,t)
    bowl.position.set(.056*(1-seated),.099*(1-seated),0)
    for(const [i,light] of lamps.entries()){
      const f=stage===2?step(i*.171,i*.171+.196,t):stage===1?0:1-step(0,.22,t)
      light.visible=f>0
      light.scale.setScalar(.03+.97*f)
    }
  }
  return {root,pose}
}
