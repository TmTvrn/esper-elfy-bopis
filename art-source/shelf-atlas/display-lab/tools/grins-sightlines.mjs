// Project the installed PET onto its printed board. The opening in the
// card is bounded by the silhouette and the heat seal, not a rectangle.
import {profile} from '../floor/grins-fit.js'
const {min,max,hypot}=Math
function distance(point,a,b){
  const [u,v]=point,[x,y]=a,w=b[0]-x,h=b[1]-y
  const t=max(0,min(1,((u-x)*w+(v-y)*h)/(w*w+h*h)))
  return hypot(u-x-t*w,v-y-t*h)
}

function separated(a,b){
  return a.some(([x,y],j)=>{
    const [u,v]=a[(j+1)%a.length]
    return b.every(([X,Y])=>(u-x)*(Y-y)-(v-y)*(X-x)<0)
  })
}

function clearance(a,b){
  if(!separated(a,b)&&!separated(b,a))return 0
  let gap=Infinity
  for(const [i,p] of a.entries())for(const [j,q] of b.entries())
    gap=min(gap,distance(p,q,b[(j+1)%b.length]),distance(q,p,a[(i+1)%a.length]))
  return gap
}

export function sightlines(frame,pet,eye,fromCard=false){
  const {W,H,depth,mark:[x,y,w,h],plan,label}=frame
  const distance=1400-(fromCard&&plan?depth:0)
  const front=plan?-depth:0,relative=eye-(plan?959:179)
  const board=(X,Y,Z)=>{
    const k=(distance-front)/(distance-Z)
    return [X*k,relative+(Y-relative)*k]
  }
  const logo=profile([[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([u,v])=>[u-W/2,H-v]))
  const {position}=pet.geometry.attributes
  const points=[]
  let high=-Infinity
  for(let j=0;j<position.count;j++){
    const z=position.getZ(j)
    points.push(board(position.getX(j),position.getY(j),z))
    high=max(high,z)
  }
  // The name is on a raised fascia in front of every vertex of the
  // glazing, including the outer rolled corners.
  const markGap=clearance(logo,profile(points)),nameLead=label[2]-high
  return {eye,distance,markGap,nameLead}
}
