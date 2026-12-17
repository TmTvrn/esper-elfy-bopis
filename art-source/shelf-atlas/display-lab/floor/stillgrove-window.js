import {Group} from 'three'
import {bead,merge,step} from './gearbench-parts.js'
import {amber,jade,lime,pale,ribbon,spring,wire} from './sproutlab-parts.js'
import {chime,planter,platter} from './gardenbench-parts.js'

export function arch(g,r,y,z,c,thickness){
  const curve=[[-r,66,z],[-r,y,z]]
  for(let j=1;j<=12;j++){
    const a=Math.PI*j/12
    curve.push([-r*Math.cos(a),y+r*Math.sin(a),z])
  }
  curve.push([r,66,z])
  wire(g,c,thickness,curve,34)
}
export function windowSprout(){
  const root=new Group(),g=new Group()
  platter(g,486,372,71)
  arch(g,213,425,-51,0x683630,18)
  arch(g,210,425,-30,amber,6)
  planter(g,0,70,12,103)
  const blades=[[.687,128,211],[-.554,142,284],[.114,168,404]].map(([a,w,h],i)=>{
    const body=new Group()
    ribbon(body,[jade,lime,jade][i],spring,0,0,0,w,h,0)
    for(let j=0;j<3;j++){
      const x=[.14,.23,.19][j]*w
      const y=h*(.28+.173*j)
      bead(body,amber,x,y,13,11,9,12)
      bead(body,pale,x-3,y+2,23,4)
    }
    const blade=merge('Specimen • ribbon '+(i+1),body)
    blade.position.set((i===1?1:-1)*12,151,19-i*17)
    blade.rotation.z=a
    return blade
  })
  const liquid=new Group()
  bead(liquid,amber,0,0,0,15,21,13)
  bead(liquid,pale,-4,4,13,7)
  const drop=merge('Specimen • dew bead',liquid)
  root.add(merge('Specimen • clay arch',g),...blades,drop)
  function pose(stage,t){
    for(const [i,blade] of blades.entries()){
      const f=stage?step(i*.191,.754+i*.191,t):1-step(0,.539,t)
      blade.scale.set(.704+.296*f,.51+.49*f,1)
      blade.rotation.z=[.193,-.183,.031][i]+[.497,-.386,.143][i]*f
      blade.rotation.y=(1-f)*.728
    }
    const fall=stage?step(1.01,1.453,t):1-step(0,.39,t)
    drop.position.set(36+63*fall,257+185*(stage?step(.2,1.01,t):1-step(0,.39,t))-146*fall,42)
  }
  return {root,pose,preview:[1,1.22,0],duration:stage=>stage?1.48:.55,
    notes:stage=>chime(stage?[6,10,14,18,22,28]:[18,15,12,9],.211,2300)}
}
