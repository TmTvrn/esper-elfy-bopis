// Static geometry is culled conservatively. Test the projection of an
// entire box through a floor slab, never just its center. The atrium, both
// ramps, front windows and the doors into the crew wing remain sightlines.
import { STEP } from './levels.js'

const inside=(x,z)=>x>=-30 && x<=30 && z>=0 && z<=46
function misses(eye,start,end,near,far,low,high){
  // Both fractions are within (0,1). At a given depth the endpoints
  // bracket the projection of every point in the box.
  return (eye+(start-eye)*near>high && eye+(start-eye)*far>high) ||
         (eye+(end-eye)*near<low && eye+(end-eye)*far<low)
}

export function hiddenByBuilding(p,{min:a,max:b}){
  if(inside(p.x,p.z) && inside(a.x,a.z) && inside(b.x,b.z)){
    for(let i=1;i<=2;i++){
      const plane=i*STEP-.22
      if(!((p.y<plane && a.y>plane)||(p.y>plane && b.y<plane))) continue
      const r=(plane-p.y)/(a.y-p.y), s=(plane-p.y)/(b.y-p.y)
      if(misses(p.x,a.x,b.x,r,s,-10.88,10.88) || misses(p.z,a.z,b.z,r,s,5.92,26.08)) return true
    }
  }
  if(p.z<.01 || p.z>45.99 || a.z<0 || b.z>46) return false
  if(!((p.x<-30 && a.x>-30)||(p.x>-30 && b.x< -30))) return false
  if(Math.max(p.y,b.y)>16.1) return false
  const r=(-30-p.x)/(a.x-p.x), s=(-30-p.x)/(b.x-p.x)
  return misses(p.y,a.y,b.y,r,s,-.1,4.95) ||
    (misses(p.z,a.z,b.z,r,s,2.94,6.46)&&misses(p.z,a.z,b.z,r,s,38.94,42.46))
}
