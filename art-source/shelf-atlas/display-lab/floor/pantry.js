// Small batches for the dining car. A printed panel and the molded body
// share a single material and a single draw call per stocked lane.
import {
  CanvasTexture,Float32BufferAttribute,InstancedMesh,Matrix4,
  MeshPhongMaterial,SRGBColorSpace
} from 'three'
import {bake} from './wonder.js'

export function pantryPrints(cells,paint){
  const size=1536
  // The lower right cell is plain white for everything without a label.
  const surface=new MeshPhongMaterial({vertexColors:true,shininess:48,specular:0x445065})
  if(typeof document!=='undefined'){
    const sheet=document.createElement('canvas')
    sheet.width=sheet.height=size
    const ctx=sheet.getContext('2d')
    ctx.fillStyle='white'
    ctx.fillRect(0,0,size,size)
    cells.forEach((product,i)=>{
      ctx.save()
      ctx.translate(384*(i%4),300*Math.floor(i/4))
      ctx.beginPath()
      ctx.rect(0,0,384,300)
      ctx.clip()
      paint(ctx,product,i)
      ctx.restore()
    })
    surface.map=new CanvasTexture(sheet)
    surface.map.colorSpace=SRGBColorSpace
    surface.map.anisotropy=4
  }
  function mold(root){
    const {geometry}=bake(root,surface)
    const coords=[]
    // bake() uses the scene's vertex order even for indexed pieces.
    root.traverse(({geometry:g,panel})=>{
      if(!g)return
      for(let j=0;j<g.attributes.position.count;j++){
        if(panel==null){coords.push(.94,.09);continue}
        const {uv}=g.attributes
        coords.push((panel%4*384+4+376*uv.getX(j))/size,
          1-(Math.floor(panel/4)*300+296-292*uv.getY(j))/size)
      }
    })
    geometry.setAttribute('uv',new Float32BufferAttribute(coords,2))
    return geometry
  }
  return {surface,mold}
}

export function stockPantry(root,shop,bank,items,press,shape,stop){
  const lanes=new Map()
  for(const [i,p] of items.entries()){
    const {body,positions}=shape(p,i)
    const lane=new InstancedMesh(press.mold(body),press.surface,p.capacity)
    lane.name=p.name
    for(const [j,[x,y,z]] of positions.entries())lane.setMatrixAt(j,new Matrix4().makeTranslation(x,y,z))
    root.add(lane)
    lanes.set(p.id,lane)
  }
  shop?.register(bank,items,(id,count)=>{lanes.get(id).count=count},stop)
  return lanes
}
