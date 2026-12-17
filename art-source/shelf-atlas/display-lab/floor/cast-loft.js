// Small closed lofts for the painted vinyl casts. Rings wind in the
// direction of travel. A pole has one vertex shared by the whole ring.
import {BufferGeometry,Color,Float32BufferAttribute,Vector3} from 'three'

export const v=(...xyz)=>new Vector3(...xyz)
export const up=v(0,1,0),front=v(0,0,1),right=v(1,0,0)
export const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(Math.PI*2*i/n,i))

export function sculpt(){
  const points=[],colors=[],faces=[],ink=new Color()
  function vertex(p,c,gain=1,spark=0){
    points.push(p)
    ink.set(c).multiplyScalar(gain)
    for(const k of ink.toArray())colors.push(Math.max(0,Math.min(1,k+spark)))
    return points.length-1
  }
  function join(a,b,open=false){
    const n=Math.max(a.length,b.length)
    for(let i=0;i<n-(open?1:0);i++){
      const j=(i+1)%n
      if(a.length>1)faces.push(a[i],a[j],b[i%b.length])
      if(b.length>1)faces.push(a[j%a.length],b[j],b[i])
    }
  }
  // Stitch the two open curves of a folded hem, leaving its ends
  // to the surrounding loft instead of wrapping a face across them.
  function stitch(a,b){join(a,b,true)}
  function prism(a,b){
    join(a,b)
    for(let i=1;i<a.length-1;i++)faces.push(a[0],a[i+1],a[i],b[0],b[i],b[i+1])
  }
  function loft(rows,closed=false){
    for(let i=1;i<rows.length;i++)join(rows[i-1],rows[i])
    if(closed)join(rows.at(-1),rows[0])
  }
  // Parallel transport the short axis around each bend. Endpoints
  // with zero radius become poles. A custom painter can shape each rib.
  function sweep(path,n=8,u=front,paint){
    const normal=u.clone()
    loft(path.map(([p,r,c,w=r],i)=>{
      if(!r)return [vertex(p,c)]
      const a=path[Math.max(0,i-1)][0],b=path[Math.min(path.length-1,i+1)][0]
      const d=b.clone().sub(a).normalize()
      if(Math.abs(normal.dot(d))>.99)normal.copy(Math.abs(d.x)>.8?front:right)
      normal.addScaledVector(d,-normal.dot(d)).normalize()
      const tangent=d.clone().cross(normal)
      return ring(n,(angle,j)=>{
        const x=Math.cos(angle),y=Math.sin(angle)
        const q=p.clone().addScaledVector(normal,x*r).addScaledVector(tangent,y*w)
        const N=normal.clone().multiplyScalar(x).addScaledVector(tangent,y)
        if(paint)return paint(q,N,c,i,j)
        return vertex(q,c,.74+.31*N.y-.23*N.x+.24*N.z)
      })
    }))
  }
  function finish(x=1,y=1,z=1){
    const g=new BufferGeometry()
    g.setIndex(faces)
    g.setAttribute('position',new Float32BufferAttribute(points.flatMap(p=>p.toArray()),3))
    g.setAttribute('color',new Float32BufferAttribute(colors,3))
    g.computeBoundingBox()
    const center=g.boundingBox.getCenter(v()),span=g.boundingBox.getSize(v())
    g.translate(-center.x,-g.boundingBox.min.y,-center.z)
    g.scale(x/span.x,y/span.y,z/span.z)
    return g
  }
  return {loft,vertex,sweep,stitch,prism,finish}
}
