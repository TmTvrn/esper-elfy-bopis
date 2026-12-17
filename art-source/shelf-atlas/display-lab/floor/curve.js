// A straight, a tangent quarter-circle and the last few metres toward
// the lookout. All distances are plan distances on the centreline.
export const STEP=5.4, half=1.35, radius=3.4, sideX=9.05
const cx=5.65, cz=21.1
const straight=cz-6, bendEnd=straight+radius*Math.PI/2
export const run=bendEnd+cx-2
export const grade=STEP/run
// A constant rise along the centreline makes the shortest route on the
// inside of the bend much steeper. Measure rise along the inner edge.
export const maxGrade=STEP/(run-half*Math.PI/2)
function height(i,d){
  const theta=Math.max(0,Math.min(Math.PI/2,(d-straight)/radius))
  const rise=(d-half*theta)*maxGrade
  return i?2*STEP-rise:rise
}

// Travel uphill on both legs. Positive offset always faces away from
// the wheel, even on the return leg where the walking direction reverses.
export function rampPoint(i,s,offset=0){
  const d=i?run-s:s,side=i?-1:1, r=radius+offset
  const y=height(i,d)
  if(d<=straight)return {x:side*(sideX+offset),y,z:6+d}
  if(d>=bendEnd)return {x:side*(cx-(d-bendEnd)),y,z:cz+r}
  const a=(d-straight)/radius
  return {x:side*(cx+r*Math.cos(a)),y,z:cz+r*Math.sin(a)}
}

export function onCurve(p){
  const x=Math.abs(p.x), i=p.x<0?1:0
  if(x<2-1e-8||p.z<6-1e-8||p.z>cz+radius+half||x>sideX+half)return
  let d,offset
  if(p.z<=cz){
    d=p.z-6
    offset=x-sideX
  }else if(x<=cx){
    d=bendEnd+cx-x
    offset=p.z-cz-radius
  }else{
    d=straight+radius*Math.atan2(p.z-cz,x-cx)
    offset=Math.hypot(x-cx,p.z-cz)-radius
  }
  if(Math.abs(offset)>half+1e-8)return
  const s=Math.max(0,Math.min(run,i?run-d:d))
  const y=height(i,d)
  if(Math.abs(y-(p.y||0))>.6)return
  return {i,s,y,offset}
}

// Retain both tangencies when tessellating so the walk, map and deck
// meet on exactly the same endpoints, even at a low segment count.
export function stations(i,step=.33){
  const points=[0]
  for(const end of [straight,bendEnd,run]){
    const start=points.at(-1),n=Math.ceil((end-start)/step)
    for(let k=1;k<=n;k++)points.push(start+(end-start)*k/n)
  }
  return i?points.reverse().map(s=>run-s):points
}
