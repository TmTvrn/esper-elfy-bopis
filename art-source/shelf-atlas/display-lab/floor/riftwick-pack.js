// One die and one fixed pose, shared by the four sale copies. Distances
// here are workbench millimetres, including the untransformed shop bank.
import {
  BoxGeometry,BufferGeometry,Color,ExtrudeGeometry,Float32BufferAttribute,
  InstancedMesh,Matrix4,MeshBasicMaterial,Path,Quaternion,Shape,ShapeGeometry,
  ImageLoader,SRGBColorSpace,Texture,Vector2,Vector3
} from 'three'
import {Forge,PI,TAU} from './riftwick-forge.js'
import {makeRiftwick} from './riftwick.js'
import {tools} from './riftwick-lock.js'

const V=(...xyz)=>new Vector3(...xyz)
const alongZ=a=>new Quaternion().setFromAxisAngle(V(0,0,1),a)
const plain=new BoxGeometry()
const ink=0x14182d,night=0x29193e
const brass=0xd78a30,bronze=0x854021,gold=0xffc556,foil=0xffeba7
const pine=0x064952,lagoon=0x069593,ice=0x57efd5
const block=(f,c,x,y,z,w,h,d)=>f.geom(plain,c,V(x,y,z),V(w,h,d))

function points(a){return a.map(([x,y])=>new Vector2(x,y))}
function panel(w,b,t,r){
  return [[r-w,b],[w-r,b],[w,b+r],[w,t-r],[w-r,t],[r-w,t],[-w,t-r],[-w,b+r]]
}
// The angled corners leave room for the upturned slate brow, the
// extended key and the copper tangs. Wider rings are cut to the same die.
function windowCut(d=0){
  return [[-105,-130-d],[105,-130-d],[130+d,-105],[130+d,115],
    [111+d,142+d],[73,153+d],[-73,153+d],[-111-d,142+d],[-130-d,115],[-130-d,-105]]
}
const loop=(xy,z)=>xy.map(([x,y])=>V(x,y,z))
function surround(f,outside,inside,z,c){
  const shape=new Shape(points(outside))
  if(inside)shape.holes.push(new Path(points(inside)))
  f.geom(new ShapeGeometry(shape),c,V(0,0,z))
}
function spark(f,x,y,z,r){
  const border=Array.from({length:8},(_,i)=>{
    const a=i*PI/4,s=i%2 ? .394 : 1
    return V(x+Math.cos(a)*s*r,y+Math.sin(a)*s*r,z)
  })
  f.cap(V(x,y,z+2),border,[brass,foil,gold,foil,brass,bronze,brass,gold])
}

function carton(f){
  const outer=panel(147.4,-205,204.5,11),front=panel(143,-201,200,10)
  const back=panel(144,-201,201,11)
  f.join(loop(outer,104),loop(outer,-110),[ink,bronze,pine,brass,night,brass,pine,bronze])
  f.join(loop(outer,-110),loop(back,-114),brass)
  f.cap(V(0,0,-114),loop(back,-114),night,true)
  f.join(loop(front,108),loop(outer,104),[bronze,brass,gold,foil,gold,brass,gold,brass])
  surround(f,front,windowCut(7),108,night)
  // Three brass bevels and the visible turquoise return of the cut.
  f.join(loop(windowCut(5),111),loop(windowCut(7),108),brass)
  surround(f,windowCut(5),windowCut(2),111,gold)
  f.join(loop(windowCut(0),108),loop(windowCut(2),111),foil)
  f.join(loop(windowCut(0),94),loop(windowCut(0),108),lagoon)
  f.join(loop(panel(142,-135,183,17),83),loop(windowCut(),94),pine)
  for(const s of [-1,1]){
    for(const z of [-103,98])block(f,gold,s*147.65,0,z,.7,387,2)
    for(const y of [-178,176]){
      block(f,brass,s*147.65,y,-3,.7,5,201)
      block(f,lagoon,s*147.65,y*.927,-3,.7,8,201)
    }
    for(const x of [62,92,122])spark(f,x*s,178,108,x===92?9:4)
    for(const y of [-74,-19,36,91])spark(f,s*140,y,108,3)
    block(f,brass,0,204.75,s*73,254,.5,3)
    block(f,gold,0,142*s,-114.5,244,2,1)
    block(f,brass,s*134,60,-114.5,2,136,1)
    block(f,brass,0,60+67*s,-114.5,267,2,1)
  }
  surround(f,panel(46,161,199,12),panel(43,163,197,11),108.6,brass)
  surround(f,panel(43,163,197,11),null,108.5,pine)
  // A folded lip below the title and a little split jewel at the fold.
  for(const s of [-1,1])block(f,gold,s*67,-193,108.6,112,1.7,2)
  spark(f,0,-193,108,6.3)
}

function insert(f){
  const wall=panel(142,-135,183,17)
  f.join(loop(wall,-70),loop(wall,83),[ink,lagoon,pine,lagoon,pine,lagoon,pine,lagoon])
  // Printed halo and an index of hour marks behind the spring.
  const mid=V(0,30,-70),edge=loop(wall,-70)
  for(let i=0;i<edge.length;i++)f.triangle(mid,edge[i],edge[(i+1)%edge.length],[ice,pine,lagoon])
  const ring=(r,z)=>Array.from({length:40},(_,i)=>V(Math.cos(i*TAU/40)*r,22+Math.sin(i*TAU/40)*r,z))
  for(const r of [117,122])f.join(ring(r-1.2,-69),ring(r,-69),ice)
  for(let i=0;i<32;i++){
    const a=i*TAU/32
    if(i%4===0)spark(f,108*Math.cos(a),22+108*Math.sin(a),-68,7)
    else f.geom(plain,ice,V(110*Math.cos(a),22+110*Math.sin(a),-68),V(6,2,.6),alongZ(a))
  }
  block(f,ink,0,-124,10,276,24,155)
  block(f,lagoon,0,-112,10,269,4,157)
  block(f,gold,0,-118,88,258,2,2)
  // A two-tone contact patch, under the feet only.
  for(const j of [0,1]){
    const patch=Array.from({length:20},(_,i)=>V((76-j*12)*Math.cos(i*TAU/20),-109.86+.13*j,
      20-(64-j*10)*Math.sin(i*TAU/20)))
    f.cap(V(0,patch[0].y,20),patch,j?ink:pine)
  }
}

// Cast the four amber lenses, tiny moving pupils and open coil exactly as
// they appear in the workshop toy. No per-frame rigs in the retail row.
function miniature(f){
  const {root,pose}=makeRiftwick()
  pose({time:.38,wind:.087,turn:.025,look:.72,aim:.23})
  root.scale.setScalar(248)
  root.position.set(3,-110,18)
  root.updateMatrixWorld(true)
  function copy(mesh,p,q,s){
    const {geometry,material}=mesh
    const tint=new Color(),shine=material.emissive.clone().multiplyScalar(.8)
    f.geom(geometry,(_,__,i)=>tint.fromBufferAttribute(geometry.attributes.color,i).add(shine),p,s,q)
  }
  root.traverse(o=>{
    if(!o.isMesh)return
    const p=V(),q=new Quaternion(),s=V()
    o.matrixWorld.decompose(p,q,s)
    copy(o,p,q,s)
  })
  // Repeat the real open bow in miniature on the forehead of the carton.
  const key=root.getObjectByName('Starstone • open bow and two offset teeth')
  copy(key,V(-23,180,109.5),alongZ(-PI/2),V(.217,.217,.217))
}

// A cut-metal name on the lower rail. The same asymmetric chisel cuts
// appear in the leg of the R, the two forks of the K and the open C.
const lettering={
  R:[28,[[0,0],[0,36],[21,36],[27,30],[27,19],[20,13],[28,0],[19,0],[12,12],[8,12],[8,0]],
    [[8,19],[16,19],[19,22],[19,27],[17,29],[8,29]]],
  I:[13,[[0,0],[0,5],[3,7],[3,29],[0,31],[0,36],[13,36],[13,31],[10,29],[10,7],[13,5],[13,0]]],
  F:[24,[[0,0],[0,36],[25,36],[22,29],[8,29],[8,21],[21,21],[18,14],[8,14],[8,3],[5,0]]],
  T:[26,[[0,36],[26,36],[26,28],[17,29],[17,0],[9,0],[9,29],[0,28]]],
  W:[39,[[0,36],[8,36],[12,13],[17,31],[22,31],[27,13],[31,36],[39,36],[32,0],[24,0],[19.5,15],[15,0],[7,0]]],
  C:[27,[[7,0],[0,7],[0,29],[7,36],[23,36],[27,32],[22,26],[19,29],[10,29],[8,27],[8,9],[10,7],[19,7],[24,12],[27,5],[22,0]]],
  K:[28,[[0,0],[0,36],[8,36],[8,22],[19,36],[28,36],[15,19],[28,0],[19,0],[10,13],[8,10],[8,0]]]
}
export function nameplate(f,frontOnly=false){
  const letters=Array.from('RIFTWICK',c=>lettering[c]),gap=6
  const reverse=new Quaternion().setFromAxisAngle(V(0,1,0),PI)
  let x=-(letters.reduce((sum,[w])=>sum+w,0)+gap*(letters.length-1))/2
  for(const [w,outer,hole] of letters){
    const shape=new Shape(points(outer))
    if(hole)shape.holes.push(new Path(points(hole)))
    const g=new ExtrudeGeometry(shape,{depth:3.5,bevelThickness:1,bevelSize:.72,bevelSegments:1})
    const mid=x+w/2
    const cut=(p,n)=>new Color(n.z<.91?(n.y>0?foil:bronze):(p.y>-160?foil:gold))
    f.geom(g,cut,
      V(x,-179-.00033*mid*mid,108.9),V(1,1,1),alongZ(-.00066*mid))
    if(!frontOnly)f.geom(new ShapeGeometry(shape),foil,V(-x*.84,153,-114.8),V(.84,.84,1),reverse)
    x+=w+gap
  }
}

// Use the unused bottom quarter of a square sheet for the captions.
function labels(image){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=1024
  const ctx=sheet.getContext('2d')
  ctx.fillStyle='#211331'
  ctx.fillRect(0,0,1024,1024)
  ctx.drawImage(image,0,0)
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#ffebb2'
  ctx.font='italic bold 64px Georgia,serif'
  ctx.fillText('Keeper of the four panes',512,815)
  ctx.font='bold 36px sans-serif'
  for(const {name,i} of tools)ctx.fillText(name.toUpperCase(),128+256*i,905)
  ctx.font='bold 39px Georgia,serif'
  ctx.fillStyle='#74ecdd'
  ctx.fillText('✦    S T A R S T O N E    ✦',512,981)
  return sheet
}

// Keep the original 2:1 illustration intact on the lid and back. Side
// panels use the portrait half above the four tools in the same print.
function lithography(){
  const xyz=[],uv=[],indices=[]
  function card(p,u,v,[x,y,w,h]){
    const j=xyz.length/3
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      xyz.push(...p.clone().addScaledVector(u,a-.5).addScaledVector(v,b-.5).toArray())
      uv.push((x+1+a*(w-2))/1024,1-(y+1+(1-b)*(h-2))/1024)
    }
    indices.push(j,j+1,j+2,j,j+2,j+3)
  }
  const scene=[0,0,1024,512]
  card(V(0,204.85,0),V(264,0,0),V(0,0,-132),scene)
  card(V(0,60,-114.8),V(-264,0,0),V(0,132,0),scene)
  card(V(0,-28,-114.8),V(-259,0,0),V(0,24,0),[0,768,1024,94])
  card(V(0,-124,-114.8),V(-260,0,0),V(0,18,0),[0,869,1024,66])
  card(V(0,-168,-114.8),V(-244,0,0),V(0,18,0),[0,944,1024,76])
  for(const s of [-1,1]){
    const u=V(0,0,-184*s)
    card(V(147.9*s,53,-3),u,V(0,184,0),[512,0,512,512])
    for(let i=0;i<2;i++){
      const j=i+(s>0?2:0),tool=[j*256,512,256,256]
      card(V(147.9*s,-98,-3-s*(i-.5)*95),V(0,0,-s*89),V(0,89,0),tool)
      card(V((1.5-j)*65,-81,-114.8),V(-60,0,0),V(0,60,0),tool)
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(xyz,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  // A shared 1024-square map. The workbench can take its top 768 px
  // immediately, while the original illustration loads just once.
  const map=new Texture()
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  const material=new MeshBasicMaterial({map,visible:false})
  if(typeof document!=='undefined'){
    const url=new URL('../prints/vendors/riftwick/bench.webp',import.meta.url)
    new ImageLoader().load(url.href,image=>{
      map.image=labels(image)
      map.needsUpdate=true
      material.visible=true
    })
  }
  return {material,geometry}
}

// The clear sheet tucks into the cut. Its weak glints follow the two
// opposite corners, leaving the lenses and fault line unobstructed.
function acetate(){
  const xyz=[],colors=[],indices=[]
  function patch(contour,a){
    const j=xyz.length/3
    for(const [x,y] of contour){
      xyz.push(x,y,101)
      colors.push(.67,.921,1,a)
    }
    for(let i=2;i<contour.length;i++)indices.push(j,j+i-1,j+i)
  }
  patch(windowCut(),.025)
  patch([[-130,56],[-75,152],[-91,147],[-130,85]],.086)
  patch([[-130,38],[-64,153],[-69,153],[-130,47]],.135)
  patch([[70,-130],[87,-130],[130,-51],[130,-23]],.064)
  patch([[58,-130],[62,-130],[130,-17],[130,-10]],.11)
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,4))
  geometry.setIndex(indices)
  return {geometry,material:new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})}
}

export function riftwickStock(parent){
  const product={id:'riftwick-box',name:'Riftwick',price:32,capacity:4,
    keywords:'Starstone workshop four amber eyes spring prism brass key locksmith'}
  const slots=[-495,-165,165,495].map(u=>({id:product.id,u,h:510,w:296,height:410}))
  const bank={x:0,y:0,z:0,yaw:0,front:1135,reach:2350,slots}
  const f=new Forge()
  carton(f)
  insert(f)
  miniature(f)
  nameplate(f)
  const stock=[]
  function copies({geometry,material},name){
    const m=new InstancedMesh(geometry,material,slots.length)
    m.name='Riftwick • '+name
    for(const [i,{u,h}] of slots.entries())m.setMatrixAt(i,new Matrix4().makeTranslation(u,h,1020))
    stock.push(m)
    parent.add(m)
  }
  copies(f.cast('Locksmith carton',{shine:54,spec:0x554141}),'Window carton')
  const print=lithography()
  copies(print,'Workbench prints')
  copies(acetate(),'Clear sheet')
  function show(id,count){
    if(id!==product.id)return
    for(const m of stock)m.count=count
  }
  return {bank,product,show,map:print.material.map}
}
