import {
  BufferGeometry,CatmullRomCurve3,CylinderGeometry,Float32BufferAttribute,Group,
  LatheGeometry,Mesh,SphereGeometry,TorusGeometry,TubeGeometry,Vector2,Vector3
} from 'three'
import {finish} from './calyx-studio.js'

export const {PI,sin,cos}=Math
export const full=PI*2,sixth=PI/3
export function group(parent,name,x=0,y=0,z=0){
  const g=new Group()
  g.name=name
  g.position.set(x,y,z)
  parent?.add(g)
  return g
}

export function palette(){
  return {
    copper:finish('metal',0xf78e54),rose:finish('metal',0xc85d43),
    gold:finish('metal',0xffc082),shadow:finish('metal',0x652331),
    pearl:finish('pearl',0xfff3de),ivory:finish('enamel',0xfff1ce),
    velvet:finish('suede',0x561b39),night:finish('suede',0x230f25),
    wine:finish('lacquer',0x5c081e)
  }
}

const ball=new SphereGeometry(1,20,14),pip=new SphereGeometry(1,10,7)
export function make(g,mat,geometry,x=0,y=0,z=0){
  const m=new Mesh(geometry,mat)
  m.position.set(x,y,z)
  g.add(m)
  return m
}
export function bead(g,mat,x,y,z,r,h=r,d=r){
  const b=make(g,mat,Math.max(r,h,d)<.88?pip:ball,x,y,z)
  b.scale.set(r,h,d)
  return b
}
export function hoop(g,mat,r,tube,y=0,x=0,z=0,arc=full){
  const m=make(g,mat,new TorusGeometry(r,tube,r<3?7:10,r>12?108:r<3?24:56,arc),x,y,z)
  m.rotation.x=-PI/2
  return m
}
export function hub(g,mat,x,y,z,r,h,axis='y'){
  const m=make(g,mat,new CylinderGeometry(r,r,h,r<.45?9:20),x,y,z)
  if(axis==='x')m.rotation.z=PI/2
  if(axis==='z')m.rotation.x=PI/2
  return m
}
export function turn(g,mat,points,segments=88){
  return make(g,mat,new LatheGeometry(points.map(v=>new Vector2(...v)),segments))
}
export function wire(g,mat,path,r,segments=16,closed=false){
  const curve=new CatmullRomCurve3(path.map(v=>new Vector3(...v)),closed)
  return make(g,mat,new TubeGeometry(curve,segments,r,6,closed))
}

// Batch the fixed work by finish. Move each hinge, moon and jewel head
// independently. UVs are needed to keep the grain on each enamel panel.
export function gather(g){
  const sets=new Map()
  g.updateMatrixWorld(true)
  const basis=g.matrixWorld.clone().invert()
  g.traverse(m=>{
    if(!m.isMesh)return
    let a=sets.get(m.material)
    if(!a)sets.set(m.material,a={position:[],normal:[],uv:[],index:[]})
    const offset=a.position.length/3
    const geometry=m.geometry.clone().applyMatrix4(basis.clone().multiply(m.matrixWorld))
    for(const name of ['position','normal','uv']){
      const attr=geometry.attributes[name]
      if(attr)for(const v of attr.array)a[name].push(v)
      else for(let i=0;i<geometry.attributes.position.count;i++)a[name].push(0,0)
    }
    if(geometry.index)for(const i of geometry.index.array)a.index.push(offset+i)
    else for(let i=0;i<geometry.attributes.position.count;i++)a.index.push(offset+i)
  })
  g.clear()
  for(const [mat,a] of sets){
    const geo=new BufferGeometry()
    for(const name of ['position','normal','uv'])geo.setAttribute(name,new Float32BufferAttribute(a[name],name==='uv'?2:3))
    geo.setIndex(a.index)
    make(g,mat,geo)
  }
  return g
}

// Crown and pavilion break in opposite directions, cut around a table.
export function brilliant(){
  const a=[],f=(...v)=>a.push(...v.flat())
  const ring=(r,y,d=0)=>Array.from({length:9},(_,i)=>[r*sin(i*PI/4+d),y,r*cos(i*PI/4+d)])
  const lo=ring(.65,-.48,PI/8),mid=ring(1,0),hi=ring(.64,.53,PI/8)
  for(let i=0;i<8;i++){
    const j=i+1
    f([0,-.94,0],lo[j],lo[i])
    f(lo[i],lo[j],mid[i])
    f(mid[i],lo[j],mid[j])
    f(mid[i],mid[j],hi[i])
    f(mid[j],hi[j],hi[i])
    f(hi[i],hi[j],[0,.68,0])
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(a,3))
  geometry.computeVertexNormals()
  return geometry
}
