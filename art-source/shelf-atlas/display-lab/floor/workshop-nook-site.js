import {recesses} from './workshop-passage-site.js'

// The virtual facings cant toward the mouth of the passage. Both work
// from the tour stop and directly in front of the toys, on foot or by cart.
function target({x,z,side},inset,shift,h,w,height,reach){
  return {x:x+side*inset,y:0,z:z+shift,yaw:side*1.1,front:0,reach,
    slot:{u:0,h,w,height}}
}
// Inset to the actual casing and offset toward the near end of the
// rails. Aiming at the midpoint of an empty recess instead would send
// the sightline past the cart into the opposite jamb.
export const nookTargets={
  peek:target(recesses.peek,.111,.211,.988,.96,.66,3.54),
  latch:target(recesses.latch,.11,.04,1.126,1.1,.8,4.99)
}
