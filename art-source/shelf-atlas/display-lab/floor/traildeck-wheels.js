import {CatmullRomCurve3,Group,RingGeometry,TorusGeometry,TubeGeometry,Vector3} from 'three'
import {part} from './wonder.js'
import {box,disc,merge,steel,ink,iron} from './gearbench-parts.js'

export function tube(g,c,p,r,n=12){
  const curve=new CatmullRomCurve3(p.map(q=>new Vector3(...q)))
  return part(g,new TubeGeometry(curve,n,r,6),c,0,0,0)
}

// Knurled tread, a narrow sidewall stripe and pairs of dished spokes
// tied to opposite flanges. Both bikes freewheel on the same axle.
const {PI,cos,sin}=Math
export function wheel(name,r,accent,hub,trail=false,packed=false){
  const g=new Group(),tyre=0x291f23,step=28,spokes=12
  if(packed){
    // A narrow stripe sits on the face of each small tyre. Keep the
    // opening real so the frame and warm insert show between spokes.
    part(g,new TorusGeometry(r*.822,r*.181,4,18),tyre,0,0,0)
    part(g,new RingGeometry(r*.65,r*(trail?.786:.718),18),accent,0,0,r*.183)
    for(let i=0;i<6;i++)box(g,steel,0,0,0,r*1.377,r*.03,r*.03).rotation.z=PI*i/6
    disc(g,hub,0,0,0,r*.162,r*.26)
    return merge(name,g)
  }
  const ring=(c,radius,t,z)=>part(g,new TorusGeometry(radius,t,6,step),c,0,0,z)
  const band=trail?.78:.68
  ring(tyre,r*.815,r*.15,0)
  ring(accent,r*band,r*(trail?.071:.036),r*.113)
  ring(trail?0x7e431d:steel,r*.638,r*.034,0)
  disc(g,ink,0,0,0,r*.221,r*.314)
  disc(g,hub,0,0,r*.134,r*(trail?.217:.178),r*.209)
  disc(g,steel,0,0,r*.24,r*.088,r*.061)
  for(let i=0;i<step;i++){
    const a=2*PI*i/step
    const tread=box(g,i%3?0x191922:0x383334,r*.956*cos(a),r*.956*sin(a),0,r*.088,r*.156,r*.275)
    tread.rotation.set(0,0,a)
  }
  for(let i=0;i<spokes;i++){
    for(const s of [-1,1]){
      const a=i*2*PI/spokes,b=a+s*.413
      const x=r*.649*cos(a),y=r*.649*sin(a),u=r*.119*cos(b),v=r*.119*sin(b)
      const h=r*.111*s
      const spoke=box(g,s>0?steel:iron,(x+u)/2,(y+v)/2,h/2,Math.hypot(x-u,y-v,h),r*.021,r*.021)
      spoke.rotation.set(0,Math.atan2(h,Math.hypot(x-u,y-v)),Math.atan2(y-v,x-u),'ZYX')
    }
    if(i%3===0){
      const a=i*2*PI/spokes
      box(g,hub,r*.535*cos(a),r*.535*sin(a),r*.025,r*.147,r*.056,r*.062).rotation.z=a
    }
  }
  return merge(name,g)
}
