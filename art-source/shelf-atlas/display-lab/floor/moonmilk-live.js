// A rose planetarium anchors the dining balcony. The hanging painting can
// be seen from either end of the queue. Menus share a single draw.
import {Group,Mesh,MeshBasicMaterial,MeshPhongMaterial,PlaneGeometry,Shape,ExtrudeGeometry,
  SRGBColorSpace,TextureLoader,TorusGeometry} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {bake,part} from './wonder.js'
import {stockPantry} from './pantry.js'
import {bean,block,group,line,rod,scale,PI,cos,sin} from './treats-parts.js'
import {star,crescent} from './dipper.js'
import {order,cream,pearl,brass,gold,rose,ink,plum} from './moonmilk-tins.js'
import {samplesAt} from './moonmilk-samples.js'
import feature,{stand,bank,tiles,till,sku} from './moonmilk-feature.js'
import {nightMarket,nightRail} from './night-market.js'

function print(){
  const sheet=new MeshBasicMaterial({alphaTest:.365,visible:false})
  if(typeof document!=='undefined')new TextureLoader().load(
    new URL('../prints/vendors/moonmilk.webp',import.meta.url).href,t=>{
      sheet.map=t
      t.colorSpace=SRGBColorSpace
      t.anisotropy=8
      sheet.visible=true
      sheet.needsUpdate=true
    },undefined,()=>{})
  return sheet
}
function salon(root,sheet){
  const g=group(),signs=[]
  function tile(key,x,y,z,w,angle=0){
    const [,,u,v,W,H]=tiles[key]
    const plane=new PlaneGeometry(w,w*H/W)
    const uv=plane.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,
      (u+1+uv.getX(i)*(W-2))/2048,1-(v+H-1-uv.getY(i)*(H-2))/1024)
    signs.push(plane.rotateY(angle).translate(x,y,z))
  }
  function disc(c,x,y,z,r,h){
    rod(g,c,x,y,z,r,h).rotation.x=PI/2
  }
  function arc(x,y,z,r,t,c){
    part(g,new TorusGeometry(r,t,7,48),c,x,y,z)
  }
  // The gold arc marks the edge of a small night sky. A second ring
  // follows the same tilt as the orbit around the living pitcher.
  disc(rose,0,2064,210,1060,139)
  disc(ink,0,2064,290,1028,36)
  arc(0,2064,277,1036,26,gold)
  arc(0,2064,309,971,6,brass)
  const orbit=group(g,0,1977,308)
  orbit.rotation.z=.389
  for(const k of [-1,1]){
    const path=Array.from({length:25},(_,i)=>{
      const a=PI*(i/24-.5)
      return [949*k*cos(a),542*sin(a),20+k*4]
    })
    line(orbit,0xf39160,6,path,32)
    bean(orbit,pearl,k*940,k*149,22,33)
  }
  for(let j=0;j<37;j++){
    const a=(.248+j*.75488)*PI,r=689+j*173%248
    const x=r*cos(a),y=r*sin(a)
    if(y< -780||Math.abs(x)>866&&y<430)continue
    if(j%3)bean(g,j%2?gold:pearl,x,y+2064,322,8+j%7)
    else star(g,j%2?gold:cream,x,y+2064,324,38+j%13*2,j*.138)
  }
  // The kitchen badge appears on both little hanging clocks. The
  // original poster is printed on the two faces of the end pennant.
  for(const k of [-1,1]){
    const edge=group(g,k*2618,0,0)
    block(edge,plum,0,1771,856,37,1552,41)
    block(edge,brass,0,1768,876,16,1566,16)
    block(edge,brass,0,2563,815,83,38,1068)
    for(const i of [-1,1])rod(edge,gold,0,2441,910+i*368,13,291)
    block(edge,rose,0,1984,910,68,844,844)
    block(edge,cream,0,1984,910,76,806,806)
    for(const i of [-1,1])tile('art',k*2618+i*40,1984,910,771,i*PI/2)
    bean(edge,gold,0,2564,1357,43)
    const h=2685,u=k*1643
    disc(rose,u,h,389,246,64)
    arc(u,h,420,239,12,gold)
    tile('jug',u,h,425,436)
    line(g,brass,22,[[k*1267,2881,365],[k*1480,2943,365],[k*1643,2937,365],[u,h,365]])
    star(g,cream,u+k*365,h,358,67)
    crescent(g,pearl,u+k*559,h+97,358,99,-.62)
  }
  // A slim gold frame follows the rise of the original Moonmilk sign.
  block(g,plum,0,2866,344,2692,79,168)
  block(g,gold,0,2913,348,2695,28,182)
  const cornice=group(g,0,2920,340)
  const profile=Array.from({length:33},(_,i)=>{
    const x=i/16-1
    return [1311*x,416+245*(1-x*x),0]
  })
  const arch=new Shape()
  arch.moveTo(-1311,0)
  for(const [x,h] of profile)arch.lineTo(x,h)
  arch.lineTo(1311,0)
  arch.closePath()
  part(cornice,new ExtrudeGeometry(arch,{depth:120,bevelSize:5,bevelThickness:5,bevelSegments:1}),
    rose,0,0,-60)
  line(cornice,gold,29,profile.map(([x,h])=>[x,h+2,63]),56)
  tile('arch',0,3244,425,2515)
  for(const k of [-1,1]){
    rod(g,cream,k*1270,3122,421,34,404)
    bean(g,gold,k*1270,3358,421,57)
  }
  for(let i=-8;i<=8;i++)bean(g,cream,148*i,2876,439,20)
  tile('cocoa',-2228,2234,350,626)
  tile('seed',-1332,2248,350,525)
  tile('ice',1332,2248,350,642)
  tile('whip',2220,2248,350,721)
  const metal=new MeshPhongMaterial({vertexColors:true,shininess:43,specular:0x68443b})
  const room=bake(scale(g),metal)
  room.name='Moonmilk • orrery and rose awning'
  const decor=new Mesh(mergeGeometries(signs).scale(.001,.001,.001),sheet)
  decor.name='Moonmilk • handbills, badges and menus'
  root.add(room,decor)
}
export default function nightCounter({scene,shop,track,bus,cameras,reduced,art=print()}){
  const counter=new Group(),root=group(counter)
  root.name=feature.stop.name
  counter.position.set(stand.x,stand.y,0)
  salon(root,art)
  const labels=nightMarket()
  counter.add(nightRail(labels))
  const {actions,tick}=samplesAt(root,labels,bus,cameras,reduced)
  stockPantry(root,shop,{...bank,slots:[till,...bank.slots,...actions]},sku,labels,order,feature.stop)
  scene.add(counter)
  track(counter,19,.113)
  return tick
}
