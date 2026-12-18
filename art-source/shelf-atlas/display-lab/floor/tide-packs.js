// The six original carton nets are packed into a shared print sheet. One
// instanced draw per product lets the front copy disappear independently.
import {
  BoxGeometry,CylinderGeometry,ExtrudeGeometry,Float32BufferAttribute,Group,
  InstancedMesh,Matrix4,MeshBasicMaterial,MeshPhongMaterial,Path,Shape,
  SRGBColorSpace,TextureLoader
} from 'three'
import {part,bake} from './wonder.js'
import {tideUV} from './tide-uv.js'
import {tideFront,tideStock,tubFront} from './tide-feature.js'

const faces=['right','left','top','bottom','front','back']
function sheet(){
  const material=new MeshBasicMaterial({vertexColors:true})
  if(typeof document!=='undefined'){
    const url=new URL('../prints/vendors/tide-stock.webp',import.meta.url)
    const texture=new TextureLoader().load(url.href)
    texture.colorSpace=SRGBColorSpace
    texture.anisotropy=4
    material.map=texture
  }
  return material
}

export function carton({id,w,h,d}){
  const box=new BoxGeometry(w,h,d)
  const {uv}=box.attributes,shade=[]
  for(const {start,count,materialIndex:m} of box.groups){
    const side=faces[m],rect=tideUV[id][side]
    const [u,v,U,V]=rect
    const verts=new Set(box.index.array.slice(start,start+count))
    for(const i of verts){
      const a=uv.getX(i),b=uv.getY(i)
      uv.setXY(i,u+a*(U-u),v+b*(V-v))
      const value=[.74,.78,1,.54,.985,.67][m]*(.91+.09*b)
      shade[i*3]=value
      shade[i*3+1]=value
      shade[i*3+2]=value
    }
  }
  box.setAttribute('color',new Float32BufferAttribute(shade,3))
  box.clearGroups()
  return box
}

export function hanger({id,w,h}){
  // The paper above the ink carries a die-cut hole. The board rests
  // on the top of the peg, with the clear bubble below the wordmark.
  const a=w/2,b=h/2,shape=new Shape()
  shape.moveTo(-a,-b)
  shape.lineTo(a,-b)
  shape.lineTo(a,b-.006)
  shape.quadraticCurveTo(a,b+.004,a-.012,b+.004)
  shape.lineTo(.042,b+.004)
  shape.lineTo(.03,b+.041)
  shape.lineTo(-.03,b+.041)
  shape.lineTo(-.042,b+.004)
  shape.lineTo(-a+.012,b+.004)
  shape.quadraticCurveTo(-a,b+.004,-a,b-.006)
  shape.closePath()
  const hook=new Path()
  hook.absarc(0,.174,.009,0,Math.PI*2,false)
  shape.holes.push(hook)
  const paper=new ExtrudeGeometry(shape,{depth:.002,bevelEnabled:false,curveSegments:10})
  const {uv,position,normal}=paper.attributes,shades=[]
  for(let i=0;i<uv.count;i++){
    const isBack=normal.getZ(i)<0
    const [u,v,U,V]=tideUV[id][isBack?'back':'front']
    const sy=Math.max(0,Math.min(1,.5+position.getY(i)/h))
    const sx=.5+(isBack?-1:1)*position.getX(i)/w
    uv.setXY(i,u+sx*(U-u),v+sy*(V-v))
    const light=Math.abs(normal.getZ(i))>.9?1:.5
    shades.push(light,light*.99,light*.96)
  }
  paper.setAttribute('color',new Float32BufferAttribute(shades,3))
  paper.clearGroups()
  return paper
}

function stencilKit(){
  const kit=new Group(),post=new CylinderGeometry(1,1,1,14)
  const box=new BoxGeometry(),eye=new CylinderGeometry(1,1,1,7)
  const rod=(x,y,z,r,l,c)=>part(kit,post,c,x,y,z,r,l,r)
  // Two offset fan stencils and a contrasting six-pointed splash.
  for(const side of [-1,1]){
    const x=.026+side*.017,y=-.075+side*.017
    const page=part(kit,box,side>0?0xffb121:0x0787dc,x,y,.012+side*.004,.092,.071,.006)
    page.rotation.z=side*.18
  }
  for(let i=0;i<6;i++){
    const t=i*Math.PI/3
    const tip=part(kit,eye,i%2?0x860b70:0x041d69,.043+.018*Math.sin(t),-.058+.018*Math.cos(t),.0196,.004,.021,.001)
    tip.rotation.z=-t
  }
  const body=rod(-.056,-.084,.019,.016,.093,0x02c7ed)
  body.rotation.z=.19
  for(const [y,l,r,c] of [[-.03,.021,.016,0xed2954],[-.047,.007,.017,0xffd040],[-.122,.009,.016,0x0073c0]]){
    const cap=rod(-.056-(y+.084)*.19,y,.019,r,l,c)
    cap.rotation.z=.19
  }
  return bake(kit,new MeshPhongMaterial({vertexColors:true,shininess:36}))
}
function bubble(){
  const shape=new Shape()
  shape.moveTo(-.09,-.146)
  shape.lineTo(.09,-.146)
  shape.quadraticCurveTo(.099,-.146,.099,-.136)
  shape.lineTo(.099,-.013)
  shape.quadraticCurveTo(.099,-.004,.086,-.004)
  shape.lineTo(-.086,-.004)
  shape.quadraticCurveTo(-.099,-.004,-.099,-.016)
  shape.lineTo(-.099,-.136)
  shape.quadraticCurveTo(-.099,-.146,-.09,-.146)
  return new ExtrudeGeometry(shape,{depth:.025,bevelEnabled:true,
    bevelSize:.005,bevelThickness:.005,curveSegments:4,bevelSegments:3}).translate(0,0,.008)
}

// Stock is stored from rear to front. Shortening count exposes the next
// real package, and changing the count back is sufficient for a return.
export function stockWater(root,shop,bank){
  const printed=sheet(),inventory=new Map()
  for(const item of tideStock){
    const {id,name,base,u,h,d,capacity}=item
    const hanging=id==='tide-stencil',rings=id==='tide-rings'
    const stock=[]
    function copies(geometry,material,kind){
      const group=new InstancedMesh(geometry,material,capacity)
      group.name=name+' • '+kind
      for(let i=0;i<capacity;i++){
        const n=capacity-i-1
        // The three ring boxes make room for the wet tray in
        // front, with a clear band between each pair of carton faces.
        const z=(rings?tubFront:tideFront)-(hanging?d:d/2)-n*(d+(hanging?.016:rings?.006:.012))
        group.setMatrixAt(i,new Matrix4().makeTranslation(u,base+h/2,z))
      }
      group.computeBoundingBox()
      group.computeBoundingSphere()
      stock.push(group)
      root.add(group)
    }
    if(hanging){
      copies(hanger(item),printed,'Card')
      const kit=stencilKit()
      copies(kit.geometry,kit.material,'Stencils')
      copies(bubble(),new MeshPhongMaterial({
        color:0xcdfbff,specular:0xffffff,shininess:45,transparent:true,opacity:.17,depthWrite:false
      }),'Blister')
    }else copies(carton(item),printed,'Carton')
    inventory.set(id,stock)
  }
  shop?.register(bank,tideStock,(id,count)=>{
    for(const layer of inventory.get(id))layer.count=count
  })
  return inventory
}
