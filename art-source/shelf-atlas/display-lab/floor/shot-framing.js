import {bayHalf} from './anchors.js'
import {EYE} from './envelope.js'

// Reserve a little sky above the closest edge of every front emblem, even
// at cart height. The three closest bays cannot fit the counter base and
// crest within the same vertical field at both heights. Adjust pitch only
// when the lower view would clip the sign.
export const cartEye=EYE.cart

// The Mineral Case sits higher than the neighboring rock bins. Raise the
// cart's aim by nine centimeters per meter to include the Deep Glow crest.
export function mineralShot(view){
  const [x,y,z]=view.to
  return {...view,to:[x,y+.09,z]}
}

export function bayShot(bay,eye,sign,verticalFov,atCart){
  const {x,y,z}=eye, distance=Math.hypot(x-bay.x,z-bay.z)
  const margin=(verticalFov/2-3.5)*Math.PI/180
  const top=Math.max(...sign.prims.filter(p=>p.z>0)
    .map(p=>Math.atan2(p.y+(p.h||0)-cartEye,distance-p.z-(p.d||0)/2)))
  const rise=atCart ? Math.max(.45,distance*Math.tan(top-margin)) : .45
  return {from:[x,y+EYE.bayShot,z],to:[bay.x,y+EYE.bayShot+rise,bay.z]}
}

// Window stops have their own distance and yaw. Measure depth along the
// authored sightline, including the small lateral offset at Prize Claw.
// play.js lowers both ends of the ray to cart height after this pass.
export function frontShot(bay,view,sign,verticalFov,atCart){
  if(!atCart || !view || !sign)return view
  return frameSign(bay,view,sign,verticalFov,false)
}

// The back of the rack has its own number and title. Preserve the view
// through the aisle, even on a diagonal approach to a short shelf.
export function rearShot(bay,view,sign,verticalFov,atCart){
  if(!atCart || !view || !sign)return view
  return frameSign(bay,view,sign,verticalFov,true)
}

// The short ends need both the low kits and the number above the logo.
// Move only the still camera, along its authored line of sight. Include
// the rolled peaks of the Attic signs and the nearer corner of the rack.
export function endShot({mount,side},view,sign,verticalFov,atCart){
  if(!view||!sign)return view
  const {from,to}=view,dx=to[0]-from[0],dz=to[2]-from[2]
  const run=Math.hypot(dx,dz)
  if(!run)return view
  const crest=sign.prims.filter(p=>side*p.x>bayHalf&&p.y>=2)
  if(!crest.length)return view
  const top=Math.max(...crest.map(({y,h,w,rz=0})=>
    y+h/2+(h*Math.abs(Math.cos(rz))+w*Math.abs(Math.sin(rz)))/2))
  const c=Math.cos(mount.ry),s=Math.sin(mount.ry)
  const u=(dx*c-dz*s)/run,v=(dx*s+dz*c)/run
  const distance=((mount.x-from[0])*dx+(mount.z-from[2])*dz)/run
  const near=distance-Math.abs(u)*mount.width/2-Math.abs(v)*.55
  const rad=Math.PI/180,half=verticalFov*rad/2,eye=atCart?cartEye:from[1]-sign.y
  // At the closest fit the angles to the floor and crest add up to the
  // available field, with 1.5 degrees below and 2.5 above the display.
  const term=top/(2*Math.tan((verticalFov-4)*rad))
  const fit=term+Math.sqrt(term*term+eye*(top-eye))
  const shift=Math.max(0,fit-near)
  const low=Math.atan2(top-eye,near+shift)-half+2.5*rad
  const high=half-Math.atan2(eye,near+shift)-1.5*rad
  const pitch=Math.atan2(to[1]-from[1],run)
  if(!shift&&pitch>=low&&pitch<=high)return view
  const x=from[0]-dx*shift/run,z=from[2]-dz*shift/run
  return {...view,from:[x,from[1],z],
    to:[x+dx,from[1]+run*Math.tan(Math.max(low,Math.min(high,pitch))),z+dz]}
}

function frameSign(bay,view,sign,verticalFov,rear,canMove=rear){
  const {from,to}=view,dx=to[0]-from[0],dz=to[2]-from[2]
  const run=Math.hypot(dx,dz)
  if(!run)return view
  const c=Math.cos(bay.ry),s=Math.sin(bay.ry)
  const u=(dx*c-dz*s)/run,v=(dx*s+dz*c)/run
  const distance=((bay.x-from[0])*dx+(bay.z-from[2])*dz)/run
  const rad=Math.PI/180, half=verticalFov*rad/2
  let top=0
  for(const p of sign.prims){
    if(p.y+p.h<=cartEye)continue
    // The back plate sits within the last 20 cm of the rack. Exclude
    // projecting side caps, which have independent inspection views.
    if(rear ? p.z+bay.back>.2 || Math.abs(p.x)>bayHalf : p.z<=0 || p.ry)continue
    // The front relief is rolled in the plane of the sign. Include its
    // projecting face and the high corners of the tilted enamel pieces.
    const cs=Math.cos(p.rz),sn=Math.sin(p.rz)
    const depth=distance+u*p.x+v*p.z-Math.abs(v)*(p.d||0)/2
    for(const x of [-p.w/2,p.w/2])for(const y of [-p.h/2,p.h/2]){
      const rise=p.y+p.h/2+x*sn+y*cs-cartEye
      top=Math.max(top,Math.atan2(rise,depth+u*(x*cs-y*sn)))
    }
  }
  // Preserve the floor under the closest low shelf. On a tight approach
  // use some of the sky margin before letting the base leave the frame.
  let near=rear ? distance-v*bay.back-Math.abs(u)*bayHalf : distance-.46
  if(!rear)for(const p of bay.prims){
    if(p.y>=cartEye || p.y+p.h<=.05 || !['box','card','pack'].includes(p.kind))continue
    const width=Math.abs(Math.cos(p.rz))*p.w+Math.abs(Math.sin(p.rz))*p.h
    const depth=Math.abs(Math.cos(p.rx))*(p.d||.004)+Math.abs(Math.sin(p.rx))*p.h
    const a=Math.cos(p.ry),b=Math.sin(p.ry)
    near=Math.min(near,distance+u*p.x+v*p.z-
      (Math.abs(u*a-v*b)*width+Math.abs(u*b+v*a)*depth)/2)
  }
  const limit=half-Math.atan2(cartEye,near)-.5*rad
  if(canMove && +bay.id===14 && top-half>limit){
    // Fold City's near corner spans 85 degrees from floor to number.
    // Only here, take half a step along the sightline to the corner of
    // the Orbit League table. That keeps its silhouette off the tram.
    const shift=([x,y,z])=>[x-.47,y,z+.282]
    const next={...view,from:shift(from),to:shift(to)}
    return frameSign(bay,next,sign,verticalFov,true,false)
  }
  const pitch=Math.min(top-half+3.5*rad,limit)
  if(pitch<=Math.atan2(to[1]-from[1],run))return view
  return {...view,to:[to[0],from[1]+run*Math.tan(pitch),to[2]]}
}
