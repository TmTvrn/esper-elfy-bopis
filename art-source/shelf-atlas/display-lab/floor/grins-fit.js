// The shelf is registered to the front of the clear bubble. The package
// and figure share a local origin at its lower edge, in millimetres.
import {frames} from './grins-dies.js'

const {sin,cos,hypot,atan2,PI}=Math
const cross=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x)
const dist=([x,y],[u,v])=>hypot(x-u,y-v)
const normal=([x,y],[u,v])=>atan2(x-u,v-y)

// Counterclockwise hull in the same X/Y plane as the face of the card.
export function profile(points){
  const sorted=points.slice().sort(([x,y],[u,v])=>x-u||y-v)
  const chain=pts=>{
    const result=[]
    for(const p of pts){
      while(result.length>1&&cross(result.at(-2),result.at(-1),p)<=0)result.pop()
      result.push(p)
    }
    return result.slice(0,-1)
  }
  return chain(sorted).concat(chain(sorted.reverse()))
}

export function gap(plan,points){
  let clear=Infinity
  for(const [i,a] of plan.entries()){
    const b=plan[(i+1)%plan.length],d=dist(a,b)
    for(const v of points)clear=Math.min(clear,cross(a,b,v)/d)
  }
  return clear
}

// Leave 10 mm around the silhouette. A straight score 20 mm below
// the feet closes against the curved plinth beneath the clear cover.
function cavity(silhouette,base){
  const lo=silhouette[0][0]-2,hi=Math.max(...silhouette.map(p=>p[0]))+2
  const rim=profile([...silhouette,[lo,base-20],[hi,base-20]])
  const points=[]
  for(const [i,p] of rim.entries()){
    const start=normal(rim.at(i-1),p),end=normal(p,rim[(i+1)%rim.length])
    const span=(end-start+2*PI)%(2*PI),steps=Math.max(1,Math.ceil(span*36/PI))
    for(let j=0;j<=steps;j++){
      const a=start+span*j/steps
      points.push([p[0]+10*cos(a),Math.max(base-20,p[1]+10*sin(a))])
    }
  }
  return profile(points)
}

export function fit(key,geometry,size,yaw){
  const template=frames[key],{W,H,D,outline,base}=template
  const positions=geometry.attributes.position,c=cos(yaw),s=sin(yaw),points=[]
  let front=-Infinity,back=Infinity
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i)*size,z=positions.getZ(i)*size,d=c*z-s*x
    points.push([c*x+s*z,base+positions.getY(i)*size])
    front=Math.max(front,d)
    back=Math.min(back,d)
  }
  const silhouette=profile(points)
  const seated=depth=>-(depth+front+back)/2
  if(!outline)return {...template,depth:D,shift:seated(D),silhouette}

  const die=[]
  for(let i=0;i<outline.length;i+=2)die.push([outline[i]-W/2,H-outline[i+1]])
  const supplied=profile(die)
  // The original Loop molds fit the matched Mab editions. Hushlurk's
  // newer hood and Tallowgob's wider wave need their own formed profiles.
  const matched=front-back>D-12||gap(supplied,silhouette)<6
  const plan=matched?cavity(silhouette,base):supplied
  const depth=matched?front-back+20:D
  return {...template,plan,silhouette,depth,shift:seated(depth),matched}
}
