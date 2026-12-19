import {Group,InstancedMesh,Matrix4,MeshBasicMaterial,PlaneGeometry,Shape,ShapeGeometry,SRGBColorSpace,TextureLoader} from 'three'
import {pondTrays,pondEditions,pondBank} from './pondpals-feature.js'

// Count full lanes of matching enamel lights. Every price strip for the
// same toy draws from one physical pool at Star Post.
export function foamLights(){
  const wave=new Shape()
  wave.moveTo(0,.02)
  wave.bezierCurveTo(.003,.009,.014,0,.013,-.006)
  wave.bezierCurveTo(.011,-.023,-.011,-.023,-.013,-.006)
  wave.bezierCurveTo(-.013,.002,-.003,.009,0,.02)
  return new ShapeGeometry(wave,5)
}

export default function pondPals({scene,track,shop}){
  const root=new Group(),light=foamLights(),paper=new PlaneGeometry(.108,.108)
  root.name='Splashworks • Pond Pals'
  root.position.set(pondBank.x,0,pondBank.z)
  root.rotation.y=pondBank.yaw
  const tell=new Map()
  for(const p of pondEditions){
    const fixtures=pondTrays.filter(slot=>slot.id===p.id)
    if(p.portrait){
      const mat=new MeshBasicMaterial()
      const texture=typeof document==='undefined'?null:new TextureLoader().load(
        new URL('../casting/refs/'+p.model+'.jpg',import.meta.url).href,
        undefined,
        undefined,
        ()=>{mat.map=null;mat.color.set(p.foil);mat.needsUpdate=true})
      if(texture){
        texture.colorSpace=SRGBColorSpace
        texture.anisotropy=4
        mat.map=texture
      }else mat.color.set(p.foil)
      const portraits=new InstancedMesh(paper,mat,fixtures.length)
      portraits.name=p.name+' • Gallery card'
      fixtures.forEach(({u,hand},i)=>portraits.setMatrixAt(i,new Matrix4().makeTranslation(u+hand*.21,1.183,1.47)))
      root.add(portraits)
    }
    const lanes=fixtures.length
    const stock=new InstancedMesh(light,new MeshBasicMaterial({color:p.foil}),lanes*p.capacity)
    stock.name=p.name+' • Drops'
    for(let j=0;j<p.capacity;j++)fixtures.forEach(({u},i)=>{
      const x=u+.213+.033*(j-(p.capacity-1)/2)
      stock.setMatrixAt(j*lanes+i,new Matrix4().makeTranslation(x,1.064,1.519))
    })
    stock.computeBoundingBox()
    stock.computeBoundingSphere()
    root.add(stock)
    tell.set(p.id,count=>stock.count=count*lanes)
  }
  scene.add(root)
  track(root,10,.06)
  shop?.register(pondBank,pondEditions,(id,count)=>tell.get(id)(count))
}
