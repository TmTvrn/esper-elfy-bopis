import {CanvasTexture, CircleGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute,
  Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, SphereGeometry,
  SRGBColorSpace, TextureLoader, TorusGeometry} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {pollinator, vendors} from './vendor-counter.js'
import {nectarFan} from './nectar-fan.js'
import {skywell} from './skywell.js'
import {printIds, prints} from './vendor-prints.js'

// These are single-ink counter seals for a checkout missing a print.
// Keep even the smallest stock in the same family as its display card.
function seal(vendor){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  ctx.fillStyle={chromabyte:'#241337',thrum:'#fff2ce','quantum-cookies':'#59239b'}[vendor]
  ctx.fillRect(0,0,256,256)
  ctx.translate(128,128)
  function circle(x,y,r,color){
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.arc(x,y,r,0,Math.PI*2)
    ctx.fill()
  }
  if(vendor==='chromabyte'){
    circle(-32,20,60,'#ff3861')
    circle(32,20,60,'#9eda3e')
    circle(0,-32,60,'#ffb522')
  }else if(vendor==='thrum'){
    for(let j=0;j<3;j++){
      circle(0,-57,43,'#104044')
      circle(0,-57,33,'#fff2ce')
      ctx.rotate(2*Math.PI/3)
    }
    circle(0,0,32,'#ed831b')
  }else{
    circle(0,0,99,'#72ffe7')
    circle(0,0,79,'#f26938')
    circle(0,0,64,'#ffcc86')
    for(const x of [-31,31])circle(x,0,18,'#160c36')
  }
  return new CanvasTexture(canvas)
}

// Each loop fits into one of Stillgrove's three hollow blooms. The
// gimbal turns all three together while the amber reservoir stays level.
export function nectarOrgan(){
  const body=[],rims=[],silk=[]
  const ink=0x1f1331, gold=0xffbe48, cream=0xfff7bf
  const color=new Color()
  function part(batch,geo,tint){
    const colors=[]
    color.set(tint)
    for(let i=0;i<geo.attributes.position.count;i++){
      const light=.63+.37*(geo.attributes.normal.getY(i)+1)/2
      colors.push(color.r*light,color.g*light,color.b*light)
    }
    geo.setAttribute('color',new Float32BufferAttribute(colors,3))
    batch.push(geo)
  }
  function bead(x,y,z,w,h,d,c){
    part(body,new SphereGeometry(.5,12,8).scale(w,h,d).translate(x,y,z),c)
  }
  for(let j=0;j<3;j++){
    const angle=j*Math.PI*2/3
    const panel=g=>g.translate(0,.328,-.016).rotateZ(angle)
    part(rims,panel(new TorusGeometry(.18,.021,5,18).scale(.728,1.469,1)),gold)
    part(rims,panel(new TorusGeometry(.117,.012,4,18).scale(.728,1.469,1)),0x6affee)
    part(silk,panel(new CircleGeometry(.18,18).scale(.728,1.469,1)),0x8efbfd)
    for(const s of [-1,1])part(rims,new SphereGeometry(.025,7,4)
      .translate(s*.092,.524,-.016).rotateZ(angle),cream)
  }
  bead(0,-.108,.026,.346,.441,.25,0xeb641c)
  bead(0,-.122,.064,.273,.35,.23,0xffb028)
  bead(-.062,-.149,.166,.056,.139,.035,cream)
  bead(0,.057,.061,.423,.282,.27,gold)
  bead(0,.064,.134,.433,.184,.196,ink)
  for(const s of [-1,0,1])bead(.122*s,.073,.232-.034*Math.abs(s),.045,.057,.027,0xcaffee)
  part(body,new CylinderGeometry(.055,.023,.094,10).translate(0,-.335,.015),gold)
  part(body,new CylinderGeometry(.008,.014,.136,8).translate(0,-.42,.015),cream)

  const root=new Group(), rotor=new Group()
  root.name='Thrum • Nectar organ'
  root.position.set(pollinator.x,pollinator.y,pollinator.z)
  const enamel=new MeshBasicMaterial({vertexColors:true})
  const veil=new MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.38,depthWrite:false,side:DoubleSide})
  rotor.add(new Mesh(mergeGeometries(rims),enamel),new Mesh(mergeGeometries(silk),veil))
  root.add(new Mesh(mergeGeometries(body),enamel),rotor)
  const pose=time=>{
    rotor.rotation.z=.32*Math.sin(1.8*time)
    rotor.rotation.x=.129*Math.sin(5.4*time)
  }
  return {root,pose}
}

export async function addVendors(scene,track,moving,reduced){
  const {root,pose}=nectarOrgan()
  scene.add(root)
  track(root,30)
  nectarFan(scene,track)
  skywell(scene,track)
  if(!reduced)moving.push(pose)
  const installed=document.querySelector('meta[name="lab-vendors"]')?.content.split(',')??[]
  const plane=new PlaneGeometry(),stamp=new Object3D(),loader=new TextureLoader()
  await Promise.all(printIds.map(async vendor=>{
    const copies=prints.filter(print=>print.vendor===vendor)
    if(!copies.length)return
    let map
    if(installed.includes(vendor)){
      const url=new URL('../prints/vendors/'+vendor+'.webp',import.meta.url)
      try{map=await loader.loadAsync(url.href)}catch{ /* keep the embossed seal */ }
    }
    if(!map&&!vendors.includes(vendor))return
    map??=seal(vendor)
    map.colorSpace=SRGBColorSpace
    map.anisotropy=4
    // Cutout logos reveal the frame behind them without sorting the shelf as glass.
    const faces=new InstancedMesh(plane,new MeshBasicMaterial({map,alphaTest:.45}),copies.length)
    faces.name=vendor+' • signs and pack faces'
    copies.forEach(({x,y,z,size,w=size,h=size,yaw=0},i)=>{
      stamp.position.set(x,y,z)
      stamp.rotation.y=yaw
      stamp.scale.set(w,h,1)
      stamp.updateMatrix()
      faces.setMatrixAt(i,stamp.matrix)
    })
    scene.add(faces)
    track(faces,32)
  }))
}
