import {
  BoxGeometry,CircleGeometry,CylinderGeometry,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,
  MeshPhongMaterial,Path,PlaneGeometry,Shape,ShapeGeometry,SRGBColorSpace,TextureLoader
} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {part} from './wonder.js'
import {beam,box,disc,merge,panel,rounded,steel,ink} from './gearbench-parts.js'
import {deck,kits} from './traildeck-feature.js'
import {faces,windowRect,slotRect,stamps} from './traildeck-prints.js'
import {racer} from './traildeck-racer.js'
import {cycle} from './traildeck-loopwood.js'

const {PI}=Math
function inkLayer(){
  const paint=new MeshBasicMaterial({alphaTest:.37})
  if(typeof document!=='undefined'){
    paint.visible=false
    new TextureLoader().load(new URL('../prints/vendors/traildeck.webp',import.meta.url).href,t=>{
      t.colorSpace=SRGBColorSpace
      t.anisotropy=8
      paint.map=t
      paint.visible=paint.needsUpdate=true
    })
  }
  return paint
}
function uv(rect,u,v){
  const [x,y,w,h]=rect
  return [(x+u*w)/2048,1-(y+(1-v)*h)/1024]
}
function print(i,k,u,v){
  const [x,y,w,h]=faces[i][k]
  return uv([1024*i+x/2,y/2,w/2,h/2],u,v)
}
function carton(){
  const {w,h,d}=kits[0],g=new BoxGeometry(w,h,d).translate(0,h/2,0)
  const t=g.attributes.uv
  for(let j=0;j<t.count;j++)t.setXY(j,...print(0,Math.floor(j/4),t.getX(j),t.getY(j)))
  return g
}
// The Hauler study supplies a side emblem only. Keep the fitted badge
// at the top of the carton and add a raised wrap below it showing the
// actual load, ramp and two decks instead of a second enlarged crop.
function haulWrap(){
  const g=new Group(),blue=0x2777d8,sun=0xffc02a,dark=0x14234c,bright=0xf4ecd1
  const wheel=new CircleGeometry(1,14)
  function tyre(x,y,r){
    for(const [k,c,z] of [[1,ink,123.8],[.65,steel,124.2],[.32,ink,124.6]])
      part(g,wheel,c,x,y,z,r*k)
  }
  box(g,sun,0,123,120.6,460,232,1)
  box(g,dark,0,122,121.2,450,219,.6)
  for(let j=0;j<11;j++)box(g,bright,j*38-190,24,121.7,23,4,.3)
  box(g,blue,18,76,122,226,29,1)
  box(g,steel,18,151,122,224,12,1)
  for(const k of [-1,1])box(g,steel,18+105*k,110,122,11,87,1)
  panel(g,sun,[[135,64],[208,64],[208,112],[175,156],[135,156]],122,1,0)
  panel(g,ink,[[145,111],[191,111],[168,143],[145,143]],123,1,0)
  box(g,bright,199,95,123,18,9,1)
  for(const x of [-49,16,82,168])tyre(x,60,25)
  panel(g,sun,[[-60,172],[-51,191],[-26,196],[-8,219],[35,219],[43,196],[94,196],[94,172]],122,1,0)
  panel(g,dark,[[-15,195],[31,195],[25,212],[-3,212]],123,1,0)
  for(const x of [-30,61])tyre(x,174,15)
  beam(g,steel,-212,34,-92,86,122,11,1)
  box(g,sun,-13,96,123,88,8,1)
  box(g,bright,-13,122,123,65,43,1)
  box(g,0x9455ed,11,134,124,18,20,1)
  panel(g,0xf94027,[[-189,136],[-178,181],[-162,196],[-122,196],[-122,178],
    [-157,178],[-172,136],[-154,136],[-185,108],[-207,136]],122,1,0)
  return merge('Load diagram',g)
}
function die(shape,[x,y,w,h],r){
  const l=x-150,b=280-y-h,t=b+h,a=l+w
  shape.moveTo(l+r,b)
  shape.lineTo(a-r,b);shape.absarc(a-r,b+r,r,-PI/2,0)
  shape.lineTo(a,t-r);shape.absarc(a-r,t-r,r,0,PI/2)
  shape.lineTo(l+r,t);shape.absarc(l+r,t-r,r,PI/2,PI)
  shape.lineTo(l,b+r);shape.absarc(l+r,b+r,r,PI,PI*1.5)
  shape.closePath()
  return shape
}
// Physical slot on both sides of the card. The front also opens onto
// a moulded number 14 under a clear cover. Nominal depth is 30 mm.
function card(){
  const {w,h,d}=kits[1]
  return mergeGeometries([4,5].map(k=>{
    const s=die(new Shape(),[0,0,w,h],3)
    s.holes.push(die(new Path(),slotRect,5))
    if(k===4)s.holes.push(die(new Path(),windowRect,7))
    const g=new ShapeGeometry(s,3),p=g.attributes.position,t=g.attributes.uv
    for(let j=0;j<t.count;j++)t.setXY(j,...print(1,k,.5+p.getX(j)/w,p.getY(j)/h))
    g.translate(0,0,d/2)
    if(k===5)g.rotateY(PI)
    return g
  }))
}
function windowFilm(){
  const g=new ShapeGeometry(die(new Shape(),windowRect,7),3).translate(0,0,14.95)
  return new Mesh(g,new MeshPhongMaterial({color:0xc4f1ff,transparent:true,
    shininess:94,specular:0xdefcff,opacity:.072,depthWrite:false}))
}
function toy(name,root,x,y,z,w,h,d){
  const g=new Group()
  root.traverse(o=>{if(o.isMesh)o.tint=null})
  root.position.set(x,y,z)
  root.scale.set(w,h,d)
  g.add(root)
  if(name==='Racer in tray'){
    // Terraced rock insert and a raised cradle behind the rear tyre.
    box(g,0x672334,0,127,-13.5,297,183,2)
    disc(g,0xf78265,62,167,-11.9,28,1)
    for(let j=0;j<3;j++){
      const u=197-33*j
      panel(g,[0xad5452,0x8d392a,0x512231][j],[
        [-142,36],[-142,u],[-96,u-14],[-78,u-28],[-14,u-37],
        [54,u-28],[114,u-3],[142,u],[142,36]],-11+j,1,0)
    }
    panel(g,0xcf7140,[[-139,51],[-137,80],[-116,90],[-91,65],[15,56],[119,65],[141,48]],0,18)
    for(const k of [-1,1]){
      box(g,0x542130,k*148,140,0,3,272,29)
      box(g,0x712b3c,0,140+k*138,0,294,3,29)
    }
    box(g,0x53202c,0,249,0,294,12,29)
  }else{
    box(g,0x244835,0,5,0,445,10,146)
    for(const k of [-1,1])box(g,0xb98e4b,185*k,13,0,6,8,134)
    rounded(g,0xefe1ae,0,13,64,58,11,7)
  }
  return merge(name,g)
}
export function stock(group){
  const paint=inkLayer(),update=new Map()
  function badge(id,w,h){
    const g=new PlaneGeometry(w,h),t=g.attributes.uv
    for(let i=0;i<t.count;i++)t.setXY(i,...uv(stamps[id],t.getX(i),t.getY(i)))
    const photo=new Mesh(g,paint)
    photo.name=id+' print'
    return photo
  }
  function display(id,w,x,y,z){
    const plate=badge(id,w,w*stamps[id][3]/stamps[id][2])
    plate.position.set(x,y,z)
    group.add(plate)
  }
  display('sign',.372,kits[2].u,.65,1.351)
  display('angel',.329,kits[1].u,.711,1.412)
  display('crest',.111,1.509,.699,1.099)
  const pin=new Group()
  box(pin,0x5c253d,kits[1].u,.711,1.403,.342,.077,.016)
  box(pin,0x5c253d,kits[1].u,.716,1.076,.062,.04,.65)
  box(pin,0x173f28,1.509,.699,1.092,.125,.147,.013)
  box(pin,0x173f28,1.509,.693,.888,.06,.06,.40)
  disc(pin,0xa44214,1.857,.49,.896,.13,.015)
  disc(pin,0xd56320,1.857,.49,.905,.116,.009)
  box(pin,0x86300d,1.857,.49,.797,.062,.084,.194)
  disc(pin,steel,kits[1].u,.61235,1.111,.0048,.781)
  group.add(merge('Peg and signs',pin))
  const dot=new CylinderGeometry(.009,.009,.004,9).rotateX(PI/2)
  for(const [i,{capacity,name,id,front,d,gap,u,color}] of kits.entries()){
    const meshes=[]
    function layer(source,tag){
      const mesh=new InstancedMesh(source.geometry,source.material,capacity)
      mesh.name=tag
      group.add(mesh)
      meshes.push(mesh)
      return mesh
    }
    if(!i){
      layer(new Mesh(carton(),paint),'Loop Hauler pack')
      layer(haulWrap(),'Load diagram')
    }
    if(i===1){
      layer(new Mesh(card(),paint),'Dirt Angel card')
      layer(toy('Racer in tray',racer(true).root,-52,97,0,.475,.405,.047),'Racer in tray')
      layer(windowFilm(),'Racer cover')
    }
    if(i===2)layer(toy('Cycle stand',cycle(true).root,0,10,0,.553,.553,.553),'Cycle stand')
    const pose=new Matrix4().makeScale(.001,.001,.001)
    for(const mesh of meshes)for(let j=0;j<capacity;j++){
      const z=front-((capacity-1-j)*(d+gap)+.5*d)*.001
      mesh.setMatrixAt(j,pose.setPosition(u,i===1?.345:deck,z))
    }
    const dots=layer(new Mesh(dot,new MeshBasicMaterial({color})),name+' count')
    for(let j=0;j<capacity;j++)
      dots.setMatrixAt(j,pose.makeTranslation(u+(j-(capacity-1)/2)*.031,.229,1.513))
    update.set(id,n=>{for(const mesh of meshes)mesh.count=n})
  }
  return {badge,show:(id,n)=>update.get(id)(n)}
}
