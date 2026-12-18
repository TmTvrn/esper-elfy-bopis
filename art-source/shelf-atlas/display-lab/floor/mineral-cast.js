// The four cut-stone minis share a chisel. Sizes in the shop are set by
// the individual casts, and all facets use the stock vertex-colour shader.
import {v,front,ring,sculpt} from './cast-loft.js'

const {sin,cos}=Math
const bevel=x=>Math.sign(x)*Math.abs(x)**.73

export function mineral(){
  const {loft,vertex,sweep,finish}=sculpt()
  // A horizontal course has a centre, two radii, its paint, an angle and
  // an optional slope. A single vertex closes each end of the stone.
  function stone(n,rows,paint,facets=false){
    loft(rows.map(([x,y,z,w,d,c,turn=0,slope=0],i)=>{
      if(!w)return [vertex(v(x,y,z),c)]
      const corners=ring(n,a=>v(bevel(sin(a+turn)),0,bevel(cos(a+turn))))
      const points=[]
      for(const [j,A] of corners.entries()){
        const B=corners[(j+1)%n]
        const shade=facets?1-.34*(A.x+B.x)/2+.18*(A.z+B.z)/2+.33*cos(j*4.08):0
        // The narrow chamfer between adjacent cuts lets neighbouring faces
        // catch different light while keeping a single closed manifold.
        for(const t of facets?[.026,.974]:[0]){
          const {x:u,z:r}=A.clone().lerp(B,t)
          const p=v(x+w*u,y+slope*u,z+d*r)
          const tint=paint?.(p,c,i,j)??c
          points.push(vertex(p,tint,facets?shade+.1*cos(i*3.9+j):
            .83-.29*u+.18*r+.14*cos(j*3.52+i*1.17)))
        }
      }
      return points
    }))
  }

  // Foliate and facial cuts are described in front elevation. Carry
  // each ring back into the stone so the inset has an actual rim and depth.
  function inset(path,rows,project){
    loft(rows.map(([x,y,z,w,h,c],j)=>{
      const point=([u,t],i)=>vertex(project(x+w*u,y+h*t,z),c,
        1+.11*t-.06*u+.06*cos(i*2.7+j))
      return w?path.map(point):[vertex(project(x,y,z),c)]
    }))
  }
  function trail(points,n=6,axis=front){
    sweep(points.map(([x,y,z,r,c,w])=>[v(x,y,z),r,c,w]),n,axis)
  }
  const facet=(n,rows,paint)=>stone(n,rows,paint,true)
  return {stone,facet,inset,trail,vertex,loft,finish}
}
