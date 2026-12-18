// All package drawings use millimetres, origin at the lower centre of each
// package. The window carton uses the front plane as Z=0. The other two
// packages use the central axis so the tub can actually stack.
import {
  BoxGeometry,BufferGeometry,CylinderGeometry,ExtrudeGeometry,Float32BufferAttribute,Group,InstancedMesh,
  Matrix4,Mesh,MeshBasicMaterial,MeshPhongMaterial,Path,PlaneGeometry,Shape,ShapeGeometry,
  SRGBColorSpace,TextureLoader
} from 'three'
import {bake,part} from './wonder.js'
import {letters,dough,pouches,tiles,cartonTiles} from './monster-feature.js'
import {letterToy,crest,connector} from './monster-letters.js'
import {cartonSeams} from './monster-enamel.js'
import {doughTub} from './monster-mold.js'

const {PI,sin,cos}=Math
const resin=()=>new MeshPhongMaterial({vertexColors:true,specular:0x453549,shininess:46})
const cube=new BoxGeometry()
const box=(g,c,...p)=>part(g,cube,c,...p)
const lower=24.5,upper=304.3
function slot(p,l,b,r,t,d){
  p.moveTo(l+d,b);p.lineTo(r-d,b)
  p.absarc(r-d,b+d,d,-PI/2,0)
  p.lineTo(r,t-d);p.absarc(r-d,t-d,d,0,PI/2)
  p.lineTo(l+d,t);p.absarc(l+d,t-d,d,PI/2,PI)
  p.lineTo(l,b+d);p.absarc(l+d,b+d,d,PI,PI*1.5)
  p.closePath()
  return p
}
const cut=p=>slot(p,-192.4,lower,195,upper,30)
const face=new Shape()
face.moveTo(-208.5,0);face.lineTo(208.5,0);face.lineTo(208.5,538);face.lineTo(-208.5,538)
face.closePath()
face.holes.push(cut(new Path()))
function relief(p,d){
  return new ExtrudeGeometry(p,{depth:d,bevelEnabled:false,curveSegments:4})
}
function mutation(){
  const g=new Group(),dark=0x161020,black=0x0d0e1a
  part(g,relief(face,1.4),dark,0,0,-1.73)
  cartonSeams(g)
  for(const s of [-1,1])box(g,dark,s*207.45,269,-113.5,1.4,537.4,223.5)
  for(const y of [1,537])box(g,dark,0,y,-113.5,413.9,1.4,223.5)
  box(g,dark,0,269,-225.95,416.4,537.4,1.4)
  // The three PET pockets keep the spare crest upside down next to its
  // corresponding peg. Leave at least a finger-width around the letter.
  const tray=slot(new Shape(),-201,13,201,317,32)
  for(const well of [[-179,35,61,296,24],[63,175,182,292,30],[72,40,171,163,24]])
    tray.holes.push(slot(new Path(),...well))
  part(g,relief(tray,76),black,0,0,-137)
  box(g,0x080713,0,165,-140,400,302,6)
  const {root}=letterToy(),spare=crest(),stem=connector()
  root.remove(root.getObjectByName('Keyed bellows'))
  root.position.set(-58,44,-85)
  spare.rotation.x=-.965
  spare.position.set(119,205,-65)
  stem.position.set(119,51,-77)
  g.add(root,spare,stem)
  g.traverse(p=>{if(p.isMesh)p.tint=null})
  return bake(g,resin())
}
function film(){
  const g=new Group()
  part(g,new ShapeGeometry(cut(new Shape()),4),0x91a4ca,0,0,-1.84)
  for(const [x,y,w,h] of [[-165,244,5,49],[-158,255,1.78,33],[167,91,3.3,58],[161,91,1.61,35]])
    box(g,0xf5ffff,x,y,-1.747,w,h,.094).rotation.z=-.38
  return bake(g,new MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.087,
    specular:0xa1c7ff,depthWrite:false,shininess:96}))
}

function ink(){
  const m=new MeshBasicMaterial({alphaTest:.38})
  if(typeof document!=='undefined'){
    const url=new URL('../prints/vendors/monster-maker.webp',import.meta.url)
    m.visible=false
    new TextureLoader().load(url.href,t=>{
      t.colorSpace=SRGBColorSpace
      t.anisotropy=8
      m.map=t
      m.visible=m.needsUpdate=true
    })
  }
  return m
}
function coord(rect,u,v){
  const [x,y,w,h]=rect
  return [(x+w*u)/2048,1-(y+h*(1-v))/2048]
}

function paper(){
  const xyz=[],uv=[],index=[]
  function point(rect,x,y,z,u,v){
    xyz.push(x,y,z)
    uv.push(...coord(rect,u,v))
  }
  function surface(rect,n,m,sample){
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      const u=j/n,v=i/m
      point(rect,...sample(u,v,j,i))
      if(!i||!j)continue
      const k=xyz.length/3-1,p=k-n-1
      index.push(p-1,p,k,k,k-1,p-1)
    }
  }
  function finish(){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new Float32BufferAttribute(uv,2))
    g.setIndex(index)
    return g
  }
  return {point,surface,finish,index}
}

function carton(){
  const {point,surface,finish,index}=paper()
  const rect=k=>cartonTiles[k].map(x=>x*.75)
  const g=new ShapeGeometry(face,4),p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)
    point(rect('front'),x,y,0,.5+x/417,y/538)
  }
  index.push(...g.index.array)
  const panel=(k,fn)=>surface(rect(k),1,1,(u,v)=>[...fn(u,v),u,v])
  panel('left',(u,v)=>[-208.5,v*538,(u-1)*227])
  panel('right',(u,v)=>[208.5,v*538,-u*227])
  panel('top',(u,v)=>[(u-.5)*417,538,-227*v])
  panel('bottom',(u,v)=>[(u-.5)*417,0,(v-1)*227])
  panel('back',(u,v)=>[(.5-u)*417,538*v,-227])
  return finish()
}
function tub(){
  const {point,index,surface,finish}=paper()
  point(tiles.top,0,200,0,.5,.5)
  for(let i=0;i<36;i++){
    const a=PI*2*i/36,x=sin(a),z=cos(a)
    point(tiles.top,142*x,200,142*z,.5+.5*x,.5-.5*z)
    index.push(0,i+1,1+(i+1)%36)
  }
  surface(tiles.back,16,1,(u,v)=>{
    const a=PI+(u-.5)*PI/2
    return [139.7*sin(a),10+140*v,139.7*cos(a),u,v]
  })
  return finish()
}
function bag(){
  const {surface,finish}=paper()
  const rows=[[0,14],[9,17],[37,20],[91,19],[119,14],[141,1.5],[149,1.1],[160,.4]]
  for(const side of [1,-1]){
    surface(side>0?tiles.bag:tiles.reverse,12,rows.length-1,(u,_,j,i)=>{
      const [h,w]=rows[i]
      const z=w*(1-(2*u-1)**6)
      return [side*120*(u-.5),h,side*z,u,h/160]
    })
  }
  surface(tiles.gusset,12,1,(u,v)=>[(u-.5)*120,0,28*(v-.5)*(1-(2*u-1)**6),u,v])
  surface(tiles.gusset,12,1,(u,v)=>[(u-.5)*120,160,.8*(.5-v)*(1-(2*u-1)**6),u,v])
  return finish()
}
function trim(){
  const g=new Group()
  for(const h of [144,147,150,153,156,159])box(g,h===144?0xa6f645:0x504921,0,h,1.41,119,1.29,.3)
  box(g,0xb89845,0,3,15.42,91,1.45,1)
  return bake(g,resin())
}

export function makerStock(group){
  const paint=ink(),update=new Map()
  function sign(k,x,y,z,w){
    const rect=tiles[k],geom=new PlaneGeometry(w,w*rect[3]/rect[2])
    const uv=geom.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,...coord(rect,uv.getX(i),uv.getY(i)))
    const m=new Mesh(geom,paint)
    m.position.set(x,y,z)
    group.add(m)
  }
  sign('mark',pouches.u,.601,1.221,.397)
  sign('title',letters.u,.47,.691,.414)
  const pin=new CylinderGeometry(.009,.009,.006,9).rotateX(PI/2)
  const lit=new MeshBasicMaterial({color:0xeaff7c})
  function row(product,layers){
    const {name,capacity,copies,u}=product
    const meshes=[]
    const pose=new Matrix4().makeScale(.001,.001,.001)
    for(const [label,layer] of layers){
      const mesh=new InstancedMesh(layer.geometry,layer.material,capacity)
      mesh.name=name+' '+label
      for(const [i,[dx,y,z]] of copies.entries())mesh.setMatrixAt(i,pose.setPosition(u+dx,y,z))
      group.add(mesh)
      meshes.push(mesh)
    }
    const dots=new InstancedMesh(pin,lit,capacity)
    dots.name=name+' stock'
    for(let i=0;i<capacity;i++)dots.setMatrixAt(i,pose.makeTranslation(u+(i-(capacity-1)/2)*.027,.191,1.385))
    group.add(dots)
    update.set(product.id,n=>{
      dots.count=n
      for(const layer of meshes)layer.count=n
    })
  }
  row(letters,[['parts',mutation()],['print',new Mesh(carton(),paint)],['film',film()]])
  row(dough,[['tub',doughTub()],['print',new Mesh(tub(),paint)]])
  row(pouches,[['seals',trim()],['print',new Mesh(bag(),paint)]])
  return (id,n)=>update.get(id)(n)
}
