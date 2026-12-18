// The portrait is drawn on a 710-unit square. Work in right-handed space
// with Y up and the nose of the toy toward +Z, keeping the tracing visible.
import {
  BufferGeometry,CatmullRomCurve3,Color,CylinderGeometry,Float32BufferAttribute,
  Group,Matrix4,Mesh,MeshPhongMaterial,Quaternion,SphereGeometry,TubeGeometry,Vector3
} from 'three'
export const PI=Math.PI,TAU=PI*2
export const point=(x,y,z=0)=>new Vector3(x-355,666-y,z)
export const axis=new Vector3(0,1,0)
export function at(parent,pos,name){
  const g=new Group()
  g.position.copy(pos)
  g.name=name
  parent.add(g)
  return g
}

// Each contiguous set of rigid parts is one mesh with vertex colours.
// Preserve curved normals on the spring, the lenses and the copper tube.
const unit=new SphereGeometry(1,12,8)
const pin=new CylinderGeometry(1,1,1,12)
export class Forge{
  positions=[]
  colors=[]
  normals=[]
  indices=[]
  vertex(v,c,n){
    this.positions.push(v.x,v.y,v.z)
    this.colors.push(c.r,c.g,c.b)
    this.normals.push(n.x,n.y,n.z)
  }
  triangle(a,b,c,tint){
    const n=new Vector3().subVectors(b,a).cross(new Vector3().subVectors(c,a))
    if(n.lengthSq()<1e-8)return
    n.normalize()
    const i=this.positions.length/3
    const colors=Array.isArray(tint)?tint:[tint,tint,tint]
    for(const [j,v] of [a,b,c].entries())this.vertex(v,new Color(colors[j]),n)
    this.indices.push(i,i+1,i+2)
  }
  quad(a,b,c,d,tint){
    this.triangle(a,b,c,tint)
    this.triangle(a,c,d,tint)
  }
  join(front,back,color){
    // Contours run counterclockwise as seen from their front side.
    for(let j=0;j<front.length;j++){
      const k=(j+1)%front.length
      this.quad(front[j],back[j],back[k],front[k],Array.isArray(color)?color[j%color.length]:color)
    }
  }
  cap(mid,loop,color,invert=false){
    for(let j=0;j<loop.length;j++){
      const k=(j+1)%loop.length
      this.triangle(mid,loop[invert?k:j],loop[invert?j:k],Array.isArray(color)?color[j%color.length]:color)
    }
  }
  geom(shape,tint,position=new Vector3(),scale=new Vector3(1,1,1),q=new Quaternion()){
    const n=new Vector3(),p=new Vector3(),rgb=new Color(tint)
    const transform=new Matrix4().compose(position,q,scale)
    const offset=this.positions.length/3
    const {normal,position:xyz}=shape.attributes
    for(let i=0;i<xyz.count;i++){
      p.fromBufferAttribute(xyz,i).applyMatrix4(transform)
      n.fromBufferAttribute(normal,i).divide(scale).normalize().applyQuaternion(q)
      this.vertex(p,typeof tint==='function'?tint(p,n,i):rgb,n)
    }
    if(shape.index)for(const i of shape.index.array)this.indices.push(i+offset)
    else for(let i=0;i<xyz.count;i++)this.indices.push(i+offset)
  }
  pearl(c,center,w,h=w,d=w,q){this.geom(unit,c,center,new Vector3(w,h,d),q)}
  rod(c,a,b,r){
    const to=b.clone().sub(a)
    this.geom(pin,c,a.clone().lerp(b,.5),new Vector3(r,to.length(),r),
      new Quaternion().setFromUnitVectors(axis,to.normalize()))
  }
  tube(c,path,r,steps=20,sides=8){
    const curve=new CatmullRomCurve3(path)
    this.geom(new TubeGeometry(curve,steps,r,sides,false),c)
  }
  cast(name,{shine=46,spec=0x59505f,emissive=0x000000}={}){
    const geo=new BufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute(this.positions,3))
    geo.setAttribute('normal',new Float32BufferAttribute(this.normals,3))
    geo.setAttribute('color',new Float32BufferAttribute(this.colors,3))
    geo.setIndex(this.indices)
    const surface=new MeshPhongMaterial({vertexColors:true,specular:spec,shininess:shine,emissive})
    const mesh=new Mesh(geo,surface)
    mesh.name=name
    mesh.castShadow=true
    mesh.receiveShadow=true
    return mesh
  }
}

// A double point with narrow, uneven bands of violet quartz.
export function prism(forge,base,tip,r,n=6){
  const to=tip.clone().sub(base),turn=new Quaternion().setFromUnitVectors(axis,to.clone().normalize())
  const ring=(t,s,offset)=>Array.from({length:n},(_,i)=>{
    const a=TAU*i/n+offset
    return new Vector3(Math.cos(a)*r*s,0,Math.sin(a)*r*s).applyQuaternion(turn).addScaledVector(to,t).add(base)
  })
  const lo=ring(.23,.87,.04),hi=ring(.71,1,.29)
  forge.cap(base,lo,[0x7b23bf,0x941dda,0x400c75,0x6522c4,0xe07bfa,0x480e8f])
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    forge.triangle(lo[i],hi[i],hi[j],[0xe4aaff,0x8625ce,0xd140f1,0x7b13d3,0x9e36ef,0xba3aff][i%6])
    forge.triangle(lo[i],hi[j],lo[j],[0x950fc3,0xee66ff,0xbc4af4,0xd489ff,0x6516a6,0x9c069c][i%6])
  }
  forge.cap(tip,hi,[0xd593ff,0xffc4ff,0x9c4ce9,0xf079ff,0x910ee1,0x450f83],true)
}
