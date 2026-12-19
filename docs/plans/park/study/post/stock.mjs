// The dry slice of checkout.tsv. Local x runs right looking at the display.
// With yaw +π/2 the nose is x −9.99, z 19.40 and local x runs toward −z.
import {T,V} from '../facets.mjs'
import {shelfGoods} from '../../../../../art-source/shelf-atlas/display-lab/floor/post-packs.js'
import {assortment} from '../../../../../art-source/shelf-atlas/display-lab/floor/post-stock.js'
import {takeHome} from '../../../../../art-source/shelf-atlas/display-lab/floor/treats-feature.js'
import {takeaway} from '../../../../../art-source/shelf-atlas/display-lab/floor/treats-molds.js'
import {pantryPrints} from '../../../../../art-source/shelf-atlas/display-lab/floor/pantry.js'
import {labels,drawTreat} from '../../../../../art-source/shelf-atlas/display-lab/floor/treats-art.js'
import {basket,shopTarget} from '../../../../../art-source/shelf-atlas/display-lab/floor/shop.js'
import {samples,makeSample} from './samples.mjs'

// Only allocate the active triangles of the foremost unit. The original
// sheet also retains the vertices of all the other products in the bank.
function isolate(sheet,id){
  sheet.show(id,1)
  const g=sheet.geometry,ix=g.index.array.slice(0,g.drawRange.count)
  sheet.show(id,0)
  const copy=new T.BufferGeometry()
  const remap=new Map()
  for(const i of ix)if(!remap.has(i))remap.set(i,remap.size)
  for(const key of ['position','color','uv']){
    const source=g.attributes[key],n=source.itemSize,a=[]
    for(const k of remap.keys())for(let j=0;j<n;j++)a.push(source.array[n*k+j])
    copy.setAttribute(key,new T.Float32BufferAttribute(a,n))
  }
  copy.setIndex(Array.from(ix,k=>remap.get(k)))
  return copy
}

export function makeStock(ledger){
  const press=pantryPrints(labels,drawTreat)
  const sheet=shelfGoods()
  const cart=basket(),data=[]
  for(const p of assortment)sheet.show(p.id,0)
  for(const row of ledger){
    if(!/^[AB] |^Void /.test(row.fixture))continue
    const {product_id:id,slot,fixture}=row
    const tray=fixture.startsWith('Void'),upper=fixture.endsWith('upper')
    const base=tray?.5:upper?1.2:.84,pitch=+row.pitch_mm/1000
    const bay=fixture.startsWith('B')?0:-1.2
    const u=bay+(+row.center_mm+(tray?52:0))/1000
    const product=[...assortment,...takeHome].find(p=>p.id===id)
    const sample=samples[slot]
    if(!(product||sample))throw Error('Missing product or sample in '+slot)
    const family=sample?'sample':product.key?'treats':'post'
    const geo=sample?makeSample(sample):product.key?
      press.mold(takeaway(product).body):isolate(sheet,id)
    geo.computeBoundingBox()
    const box=geo.boundingBox
    const size=box.getSize(V()),center=box.getCenter(V())
    geo.translate(u-center.x,base-box.min.y,-.03-box.max.z)
    const ticket={u,w:pitch-.022,height:.026,h:base-.015,front:0}
    const item={row,slot,id,sample,family,u,base,pitch,geo,ticket,
      name:product?.name??sample.name,price:product?.price,
      w:size.x,height:size.y,h:base+size.y/2,depth:size.z}
    if(product)cart.stock(id,product,n=>{item.remaining=n})
    data.push(item)
  }
  sheet.geometry.dispose()
  // The mesh vertices use Float32, the analytical bank uses doubles. Cover
  // round-off at a coplanar side or the exact ticket edge by 1 µm overall.
  const roundoff=.000001
  const bank={x:0,y:0,z:0,yaw:0,front:-.03,strict:true,reach:2.12,
    slots:data.filter(d=>d.id).map(({id,u,w,h,height,ticket})=>({
      id,u,w:w+roundoff,h,height:height+roundoff,
      ticket:{...ticket,w:ticket.w+roundoff,height:ticket.height+roundoff},
    })),
    rails:[[-.948,.4,.5],[0,2.4,.84],[0,2.4,1.20]].map(([u,w,h])=>({u,w,h:h-.015,height:.03,front:0}))}
  return {cart,data,pantry:press.surface,bank}
}

export function aim(bank,ray){
  const {origin:{x,y,z},direction:v}=ray
  const view={x,y:0,z,yaw:Math.atan2(-v.x,-v.z),pitch:Math.asin(v.y)}
  return shopTarget([bank],view,y)
}

// A missing pack never exposes its neighbour's larger pick box. Only the
// first visible triangle counts. A second check against the strict bank
// must agree before a real item can be added to the rehearsal basket.
export function pick(bank,raycaster,meshes){
  const hit=raycaster.intersectObjects(meshes,false)[0]
  if(!hit)return null
  const item=hit.object.userData.item??hit.object.userData.face?.(hit.faceIndex)
  if(!item)return null
  // A bag curves away from the common nose. At an angle the original plane
  // may be over a gap when the centre ray actually reaches a real pack.
  // Use its contact depth and retain the normal rail, pitch and reach rules.
  const intent=aim(hit.object.name==='Tickets'?bank:{...bank,front:hit.point.z},raycaster.ray)
  return {item,accepted:!!item.id&&intent?.id===item.id&&item.remaining>0,hit,intent}
}
