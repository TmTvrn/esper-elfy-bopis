// Lantern sedges grow above the stream bank, outside the forecourt and the
// 18 m planting exclusion. A fold of the leaf cradles a single warm seed.
import {Facets,V,mix,random,PI,sin,cos,tau,gold,cream} from './facets.mjs'

const patches=[
  [8.8,-52.8,3.9], [12.9,-56,2.1], [13.8,-69.2,1.85],
  [15.2,-77.4,2.5], [22,-86,3.4], [47.1,-84,3.9],
  [54,-76.2,1.97], [54,-69.2,2.24], [45,-51.55,3.8]
]
export function createBank(heightAt){
  const f=new Facets(),rand=random(493)
  const violet=['#432858','#ac3982','#ffa88d'],jade=['#142853','#126174','#4ce9d7']
  const wash=(tints,t)=>mix(mix(tints[0],tints[1],t*1.65),tints[2],t*t*t)
  function sprout(p,a,reach,h,palette,seed){
    const up=V(0,1,0),axis=V(sin(a),0,cos(a)),side=V(cos(a),0,-sin(a))
    const mid=t=>p.clone().addScaledVector(axis,reach*t*t).addScaledVector(up,h*(t+.204*sin(PI*t)))
    const surface=(t,u)=>{
      const spread=sin(PI*t*t)**.78
      return mid(t).addScaledVector(side,.139*h*spread*u)
        .addScaledVector(up,.078*h*spread*u*u)
    }
    f.skin(8,4,(t,v)=>surface(t,2*v-1),(t,v)=>wash(palette,t*(.94+.12*v)))
    f.line(t=>mid(.994*t),t=>h*.008*(1.11-.8*t),palette[2],8,4)
    if(!seed)return
    const n=mid(1)
    const r=h*.048
    f.line([n,n.clone().add(V(0,-r*1.25,0))],.018,gold,1,4)
    f.ball(n.x,n.y-2.08*r,n.z,r,1.42*r,r,'#ff9052',8,5)
    f.ball(n.x,n.y-2.81*r,n.z,r*.82,.72*r,r*.82,cream,7,4)
  }
  for(const [x,z,h] of patches){
    for(let k=0;k<4;k++){
      const X=x+(k?(rand()-.5)*3.4:0),Z=z+(k?(rand()-.5)*1.3:0)
      const p=V(X,heightAt(X,Z)-.14,Z)
      const y=h*(k?.25+.37*rand():1)
      for(let j=0;j<7;j++)
        sprout(p,j*tau/7+k*5,(.14+.36*rand())*y,(.42+.57*rand())*y,
          (j+2*k)%3?jade:violet,j%3===0)
    }
  }
  return f.mesh('Lantern sedges')
}
