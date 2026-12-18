import {BufferGeometry,Float32BufferAttribute} from 'three'
import {PI,sin,cos,group,make,wire,hub,bead,gather} from './calyx-metal.js'

export const axle=8.3
// Coordinates in mm from the centre of each hinge. A continuous
// cross-section curls over both long edges before it returns beneath.
export function surface(id,t,u,depth=.38){
  const s=sin(PI*t),flare=Math.sin(t*PI*.73)
  const width=[
    1.72*(1-t)+4.96*Math.pow(s,.82)+1.27*flare*s,
    1.72*(1-t)+5.03*Math.pow(s,1.32)+1.85*t*s,
    1.72*(1-t)+5.7*Math.pow(s,.88)+1.1*Math.sin(4*PI*t)*s
  ][id]
  const drift=[-.45*s,1.22*sin(t*PI*1.6),-.75*s][id]
  const z=17.4*t
  // Taper the waist against the two adjacent petals at the 46° stop.
  // An eased minimum keeps the shoulders continuous at the widest cut.
  const half=(axle+.69*z-.73*(.6*sin(2.7*PI*t)+t*t*1.83+1.3*s+.43))*.577-.31
  const limit=side=>{
    const raw=width+.21+drift*side
    const cap=half-.4*side*[0,flare,sin(2*PI*t)][id]
    return (raw+cap-Math.hypot(raw-cap,.95))*.5
  }
  const x=drift*(1-Math.abs(u))+u*limit(Math.sign(u))
  const y=.6*sin(2.7*PI*t)+t*t*1.83+1.08*u*u*s+.18*cos(PI*3*u)*s
    +[.38*sin(2*PI*t),.95*u*flare,.8*sin(2*PI*t)*u][id]+depth
  return [x,y,z]
}
function leaf(id){
  const pos=[],uv=[],index=[],cross=[]
  const n=32,b=18
  for(let i=0;i<=b;i++)cross.push([-1+2*i/b,.38])
  for(let i=1;i<=6;i++)cross.push([1+.052*sin(i*PI/6),.38*cos(i*PI/6)])
  for(let i=1;i<=b;i++)cross.push([1-2*i/b,-.38])
  for(let i=1;i<=5;i++)cross.push([-1-.052*sin(i*PI/6),-.38*cos(i*PI/6)])
  const w=cross.length
  for(let k=0;k<=n;k++){
    const t=k/n
    for(let i=0;i<w;i++){
      const [u,y]=cross[i]
      pos.push(...surface(id,t,u,y))
      uv.push(u*.5+.5,t)
      if(k===n)continue
      const a=k*w+i,c=k*w+(i+1)%w
      index.push(a,a+w,c,c,a+w,c+w)
    }
  }
  for(const k of [0,n]){
    const center=pos.length/3
    pos.push(...surface(id,k/n,0,0))
    uv.push(.5,k/n)
    for(let i=0;i<w;i++){
      const a=k*w+i,c=k*w+(i+1)%w
      if(k===0)index.push(center,a,c)
      else index.push(center,c,a)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}
export function enamel(id,m){
  const g=group(null,'Ivory leaf')
  make(g,m.ivory,leaf(id))
  hub(g,m.copper,0,0,0,.86,3.6,'x')
  // Each perimeter wire is carried by the rolled edge of the leaf.
  const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
  for(const side of [-1,1]){
    wire(g,m.copper,points(22,t=>surface(id,t,1.04*side,-.08)),.175,38)
    const rib=t=>surface(id,.044+.789*t,side*.415*sin(t*PI),-.409)
    wire(g,m.rose,points(20,rib),.09,34)
    hub(g,m.gold,side*1.66,0,0,.92,.32,'x')
    for(let j=0;j<2;j++){
      const end=j?.72:.51
      const vein=t=>surface(id,.055+t*end,side*((j?.17:.145)+(.32+.26*j)*(1-cos(t*1.76))),.401)
      wire(g,m.rose,points(14,vein),j?.052:.062,28)
      bead(g,m.gold,...vein(1),.141)
    }
  }
  wire(g,m.rose,points(28,t=>surface(id,t*.853,0,.397)),.071,38)
  wire(g,m.copper,points(20,t=>surface(id,.06+.88*t,0,-.404)),.063,32)
  for(const t of [.24,.42,.59])bead(g,m.gold,...surface(id,t,0,.42),.118)
  return gather(g)
}
