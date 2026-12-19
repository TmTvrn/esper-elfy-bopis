import {
  CanvasTexture,CatmullRomCurve3,CylinderGeometry,Group,Mesh,MeshBasicMaterial,
  MeshPhongMaterial,OctahedronGeometry,PlaneGeometry,SphereGeometry,SRGBColorSpace,
  TextureLoader,TorusGeometry,TubeGeometry,Vector3
} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {bake,part} from './wonder.js'
import {cooler} from './chill-feature.js'
import {assortment,starPost,ticket} from './post-stock.js'
import {shelfGoods} from './post-packs.js'

const {PI,sin,cos}=Math
const disk=new CylinderGeometry(1,1,1,20),bead=new SphereGeometry(1,10,6)

// Use the existing shelf edge as a common price strip. Each facing gets
// one label and one value in the same texture as the small category sign.
function tickets(){
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=1024
  const c=canvas.getContext('2d'),panels=[]
  const ink='#20133d',cream='#fff4ce',gold='#ffc451',mint='#6fffe9'
  function panel(x,y,z,w,h,s,t,W,H){
    const g=new PlaneGeometry(w,h)
    const a=g.attributes.uv
    for(let i=0;i<4;i++)a.setXY(i,(s+W*a.getX(i))/1024,1-(t+H*(1-a.getY(i)))/1024)
    panels.push(g.translate(x,y,z))
  }
  c.fillStyle=ink
  c.fillRect(0,0,1024,1024)
  c.textAlign='center'
  c.textBaseline='middle'
  // Three perforated ticket stripes and a winged envelope from the tills.
  for(const y of [46,464]){
    c.fillStyle=gold
    c.fillRect(22,y-5,980,10)
    c.fillStyle=ink
    for(let i=0;i<20;i++)c.fillRect(36+49*i,y-6,11,12)
  }
  for(const x of [106,918]){
    c.save()
    c.translate(x,250)
    c.rotate(PI/4)
    c.fillStyle='#ef578a'
    c.fillRect(-46,-46,92,92)
    c.fillStyle=gold
    c.fillRect(-29,-29,58,58)
    c.restore()
  }
  c.fillStyle=mint
  c.font='bold 52px DejaVu Sans, sans-serif'
  c.fillText('S T A R   P O S T',512,124)
  c.font='900 178px DejaVu Sans, sans-serif'
  c.fillStyle=cream
  c.fillText('Snacks',512,253,682)
  c.font='bold 55px DejaVu Sans, sans-serif'
  c.fillStyle=gold
  c.fillText('SWEET   +   SALTY',512,388)
  panel(.342,1.686,.190,.63,.315,2,2,1020,508)
  for(const {id,price,label,tile} of assortment){
    const x=tile%2*512,y=512+Math.floor(tile/2)*84
    c.fillStyle=cream
    c.fillRect(x+4,y+4,500,76)
    c.fillStyle=ink
    c.fillRect(x+362,y+6,140,72)
    c.font='bold 49px DejaVu Sans, sans-serif'
    c.fillText(label.toUpperCase(),x+183,y+45,326)
    c.fillStyle=cream
    c.font='bold 58px DejaVu Sans, sans-serif'
    c.fillText('$'+price,x+430,y+45)
    for(const s of starPost.slots.filter(s=>s.id===id))
      panel(s.u,s.base+ticket.offset,ticket.front,ticket.w,ticket.height,x+2,y+2,504,80)
  }
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  return new Mesh(mergeGeometries(panels),new MeshBasicMaterial({map}))
}

function charms(){
  const gems=new Group(),puff=0xffc55b
  for(let j=-1;j<=1;j++){
    part(gems,disk,0xff50af,-.55,j*.031,0,.042,.013,.043).rotation.z=j===0?-.36:.36
  }
  const helix=[]
  for(let i=0;i<=48;i++){
    const t=i/48,a=5*PI*t
    helix.push(new Vector3(.04*cos(a),.103*(t-.5),.036*sin(a)))
  }
  part(gems,new TubeGeometry(new CatmullRomCurve3(helix),44,.009,6),0xffbf17,-.342,0,0)
  const jewel=new OctahedronGeometry()
  for(const a of [0,PI/2,PI,3*PI/2]){
    const b=a+.42
    part(gems,jewel,0x4dbbff,-.134+.029*sin(b),.029*cos(b),0,.025,.036,.027).rotation.z=-b
  }
  part(gems,new TorusGeometry(.04,.014,7,24),puff,.134,0,0)
  part(gems,new CylinderGeometry(.064,.064,.032,3).rotateX(PI/2).rotateZ(PI),puff,.342,.012,0)
  part(gems,new TorusGeometry(.041,.015,8,18,PI*1.37),puff,.55,0,0).rotation.z=.91
  for(let i=0;i<6;i++)for(const s of [-1,1])
    part(gems,bead,s<0?0x85fff7:0xffb0f9,(i-2.5)*.208+(i<3?-.03:.03)+s*.068,s*.031,0,.005)
  return gems
}

export default function coldShelf({scene,track,reduced,shop}){
  const root=new Group()
  root.name='Star Post • Cold Snap'
  root.position.set(cooler.x,0,cooler.z)
  root.rotation.y=cooler.yaw
  const enamel=new MeshPhongMaterial({vertexColors:true,shininess:46})
  const installed=document.querySelector('meta[name="lab-vendors"]')?.content.split(',')??[]
  if(installed.includes('post-stock')){
    const map=new TextureLoader().load(new URL('../prints/vendors/post-stock.webp',import.meta.url).href)
    map.colorSpace=SRGBColorSpace
    map.anisotropy=4
    const {geometry,show}=shelfGoods()
    const products=new Mesh(geometry,new MeshBasicMaterial({vertexColors:true,map}))
    products.name='Star Post • Mixed shelf and cooler'
    root.add(products,tickets())
    shop?.register(starPost,assortment,show)
  }
  const samples=bake(charms(),enamel)
  samples.position.set(0,1.411,.203)
  root.add(samples)
  scene.add(root)
  track(root,16,.02)
  return time=>{
    if(reduced||!root.visible)return
    samples.position.y=1.411+.012*sin(time*2.56)
    samples.rotation.x=.27*sin(time*1.61)
  }
}
