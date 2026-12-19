// Static geometry is culled conservatively. Test the projection of an
// entire box through a floor slab, never just its center. The atrium, both
// ramps, front windows and the doors into the crew wing remain sightlines.
import { STEP } from './levels.js'
import { FLOOR_HALF_X, FLOOR_DEPTH_Z, STAFF_WALL_X, ATRIUM_CLEAR, STAFF_OPENINGS } from './envelope.js'

const inside=(x,z)=>x>=-FLOOR_HALF_X && x<=FLOOR_HALF_X && z>=0 && z<=FLOOR_DEPTH_Z
const [[staffFrontLo,staffFrontHi],[staffRearLo,staffRearHi]]=STAFF_OPENINGS
function misses(eye,start,end,near,far,low,high){
  // Both fractions are within (0,1). At a given depth the endpoints
  // bracket the projection of every point in the box.
  return (eye+(start-eye)*near>high && eye+(start-eye)*far>high) ||
         (eye+(end-eye)*near<low && eye+(end-eye)*far<low)
}

// Main storefront in windows.js at z=-.24. Pad each opening by six
// centimetres and allow the entire ground sill for the central doors.
// Keep the spandrels solid, but never count a mullion as an occluder.
const openings=[
  [-15.46,6.66,0,4.46],
  [-15.46,2.26,STEP+.7,STEP+4.46],
  [-19.86,19.86,2*STEP+.7,2*STEP+4.46]
]
function behindFront(p,a,b){
  if(p.z>-.6 || p.y<0 || a.y<0 || p.y>16.14 || b.y>16.14)return false
  const r=(-.24-p.z)/(a.z-p.z),s=(-.24-p.z)/(b.z-p.z)
  for(const [left,right,bottom,top] of openings){
    if(!misses(p.y,a.y,b.y,r,s,bottom,top) && !misses(p.x,a.x,b.x,r,s,left,right))return false
  }
  return true
}

export function hiddenByBuilding(p,{min:a,max:b}){
  const outside=p.z<0 && p.x>=-(FLOOR_HALF_X-.06) && p.x<=FLOOR_HALF_X-.06
  if((inside(p.x,p.z)||outside) && inside(a.x,a.z) && inside(b.x,b.z)){
    if(outside&&behindFront(p,a,b))return true
    // The balcony occupies 0.0025 to 0.4775 m below each floor.
    // Either inside face can hide a whole box near the atrium rim.
    for(let i=1;i<=2;i++)for(let j=0;j<2;j++){
      const plane=i*STEP-(j?.45:.03)
      if(Math.abs(p.y-plane)<.32)continue
      if(!((p.y<plane && a.y>plane)||(p.y>plane && b.y<plane))) continue
      const r=(plane-p.y)/(a.y-p.y), s=(plane-p.y)/(b.y-p.y)
      // An outside eye may cross this height before reaching the
      // building. Require every projected corner to be over the slab.
      if(outside && p.z+(a.z-p.z)*Math.min(r,s)<.06)continue
      if(misses(p.x,a.x,b.x,r,s,ATRIUM_CLEAR.minX,ATRIUM_CLEAR.maxX) || misses(p.z,a.z,b.z,r,s,ATRIUM_CLEAR.minZ,ATRIUM_CLEAR.maxZ)) return true
    }
  }
  if(p.z<.01 || p.z>FLOOR_DEPTH_Z-.01 || a.z<0 || b.z>FLOOR_DEPTH_Z) return false
  if(!((p.x<STAFF_WALL_X && a.x>STAFF_WALL_X)||(p.x>STAFF_WALL_X && b.x<STAFF_WALL_X))) return false
  if(Math.max(p.y,b.y)>16.1) return false
  const r=(STAFF_WALL_X-p.x)/(a.x-p.x), s=(STAFF_WALL_X-p.x)/(b.x-p.x)
  // The shipping portal repeats upstairs for the two galleries.
  // Keep ground-only crew batches culled from the upper floors.
  if((p.x<STAFF_WALL_X?p.y:b.y)>=STEP-.1 && !misses(p.z,a.z,b.z,r,s,staffRearLo-.06,staffRearHi+.06)){
    for(const floor of [STEP,2*STEP]){
      if(!misses(p.y,a.y,b.y,r,s,floor-.1,floor+3.25))return false
    }
  }
  return misses(p.y,a.y,b.y,r,s,-.1,4.95) ||
    (misses(p.z,a.z,b.z,r,s,staffFrontLo-.06,staffFrontHi+.06)&&misses(p.z,a.z,b.z,r,s,staffRearLo-.06,staffRearHi+.06))
}

// The full-width spine between two rows of toys is always solid. Take its
// dimensions straight from the stock primitives. Other pieces (including
// the directory at the top and the cutout end signs) never mask a batch.
export function shelfScreens(extras,opaqueBacks=[]){
  // For a thick kiosk, choose a plane just inside the face nearest the
  // viewer. Inset all four edges too. No side or end trim contributes.
  const boards=opaqueBacks.map(({x,y,z,w,h,d})=>{
    const across=d>w
    return {
      across,plane:across?x:z,center:across?z:x,
      half:(across?d:w)*.5-.04,bottom:y-h*.5+.04,
      top:y+h*.5-.04,depth:Math.max(0,(across?w:d)*.5-.04)
    }
  })
  for(const {x,y,z,ry,prims} of extras){
    const panel=prims.find(p=>p.kind==='box' && p.w>6 && p.h>2 && p.d<.1 &&
      !p.ry && !p.rx && !p.rz && p.x===0)
    if(!panel||Math.abs(Math.sin(2*ry))>1e-6)continue
    const c=Math.round(Math.cos(ry)),s=Math.round(Math.sin(ry))
    boards.push({across:!!s,plane:s?x+s*panel.z:z+c*panel.z,center:s?z:x,
      depth:0,half:panel.w*.5-.04, bottom:y+panel.y+.04,top:y+panel.y+panel.h-.04})
  }
  const active=[]
  function prepare(eye){
    active.length=0
    for(const b of boards){
      const d=b.plane-(b.across?eye.x:eye.z)
      const lateral=b.center-(b.across?eye.z:eye.x)
      if(Math.abs(d)<.32+b.depth)continue
      b.d=d-Math.sign(d)*b.depth
      b.left=lateral-b.half
      b.right=lateral+b.half
      active.push(b)
    }
  }
  function hides(eye,{min,max}){
    for(const b of active){
      // Project both the near and far faces onto the board. Since a
      // board is convex, containing all eight corners covers every ray.
      // The board can be on a different level across the atrium. If
      // either end of a ray misses its height on the same side, skip it.
      if((eye.y<=b.bottom&&min.y<=b.bottom)||(eye.y>=b.top&&max.y>=b.top))continue
      const along=b.across?eye.x:eye.z
      const a=(b.across?min.x:min.z)-along,e=(b.across?max.x:max.z)-along
      if(b.d>0 ? a<=b.d : e>=b.d)continue
      const near=b.d/a,far=b.d/e
      const l=b.across?min.z-eye.z:min.x-eye.x
      const r=b.across?max.z-eye.z:max.x-eye.x
      if(l*near<=b.left||l*far<=b.left||r*near>=b.right||r*far>=b.right)continue
      const lo=min.y-eye.y,hi=max.y-eye.y
      if(eye.y+lo*near>b.bottom && eye.y+lo*far>b.bottom &&
         eye.y+hi*near<b.top && eye.y+hi*far<b.top)return true
    }
    return false
  }
  return {prepare,hides}
}
