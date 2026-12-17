// Reserve a little sky above the closest edge of every front emblem, even
// at cart height. The three closest bays cannot fit the counter base and
// crest within the same vertical field at both heights. Adjust pitch only
// when the lower view would clip the sign.
export const cartEye=.95

export function bayShot(bay,eye,sign,verticalFov,atCart){
  const {x,y,z}=eye, distance=Math.hypot(x-bay.x,z-bay.z)
  const margin=(verticalFov/2-3.5)*Math.PI/180
  const top=Math.max(...sign.prims.filter(p=>p.z>0)
    .map(p=>Math.atan2(p.y+(p.h||0)-cartEye,distance-p.z-(p.d||0)/2)))
  const rise=atCart ? Math.max(.45,distance*Math.tan(top-margin)) : .45
  return {from:[x,y+1.53,z],to:[bay.x,y+1.53+rise,bay.z]}
}
