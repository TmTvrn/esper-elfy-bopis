import {CatmullRomCurve3,Group,Mesh,MeshPhongMaterial,TubeGeometry,Vector3} from 'three'
import {box,disc,merge,panel,rounded} from './gearbench-parts.js'
import {playSamples} from './fieldclub-stage.js'
import {benchY} from './coatroom-site.js'
import {artStock} from './coatroom-packs.js'

const ink=0x201934,brass=0xffb143,cream=0xffe6c2
// A painted line is laid down in indexed rings. Keep the cap and all
// brush fibres on the same curve, including its changing tangent.
export function stroke(root,name,color,r,points,n=44){
  const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
  const line=new TubeGeometry(curve,n,r,6,false)
  const mesh=new Mesh(line,new MeshPhongMaterial({color,shininess:18}))
  mesh.name=name
  root.add(mesh)
  return {curve,mesh,set(f){
    const rings=Math.round(n*f)
    line.setDrawRange(0,36*rings)
    mesh.visible=rings>0
  }}
}
function stand({width,name,tone},lining){
  const g=new Group(),r=width*500-49
  rounded(g,ink,0,41,0,r*2,82,523,22)
  rounded(g,tone,0,12,0,r*2+1,12,524,5)
  rounded(g,lining,0,79,0,r*2-15,14,513,6)
  rounded(g,ink,0,581,-254,r*2,1121,20,8)
  rounded(g,lining,0,602,-236,r*2-33,1032,16,7)
  // Torn paper tabs above the studio panels.
  for(const s of [-1,1]){
    panel(g,tone,[[s*(r-19),1103],[s*(r-131),1103],[s*(r-108),1079],
      [s*(r-116),1066],[s*(r-51),1017],[s*(r-18),973]],-208,9)
    for(const y of [322,588,852]){
      disc(g,brass,s*(r-38),y,-199,14,6)
      box(g,ink,s*(r-38),y,-194,14,4,6).rotation.z=.724
    }
    box(g,cream,s*(r-138),44,262,86,11,9)
  }
  return merge(name+' paper stand',g,13)
}
export function studio(feature,makers,{scene,track,bus,shop,reduced}){
  const {bank,kits,stop,lining}=feature,group=new Group()
  group.name=stop.name
  group.position.set(bank.x,bank.y,bank.z)
  scene.add(group)
  const {show,logo}=artStock(group,kits)
  const toys=kits.map((kit,i)=>{
    const sample=new Group(),toy=makers[i]()
    sample.name=kit.name+' sample'
    sample.position.set(kit.u,benchY,.34)
    sample.scale.setScalar(.001)
    const tall=kit.id==='kiln-and-line-light-tiles'
    const sign=logo(i,tall?156:602,tall?507:186)
    sign.position.set(tall?-324:0,tall?602:1016,tall?77:-43)
    toy.root.position.y=86
    sample.add(stand(kit,lining),sign,toy.root)
    group.add(sample)
    toy.stage=0
    toy.pose(shop?0:toy.preview,3)
    return toy
  })
  return playSamples({bank,kits,stop,group,toys,show,shop,reduced,track,bus})
}
