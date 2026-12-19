import {T} from '../facets.mjs'

// Pack all active triangles of each material into one draw. Only the index
// order changes when an empty lane or a sample disappears. Ray hits read
// the same slices, so removing a pack cannot transfer its ID to another.
export function batch(name,pieces,material){
  const positions=[],colors=[],uv=[],faces=[]
  const entries=pieces.map(({item,geo})=>{
    const start=positions.length/3
    for(const x of geo.attributes.position.array)positions.push(x)
    for(const x of geo.attributes.color.array)colors.push(x)
    for(const x of geo.attributes.uv.array)uv.push(x)
    const index=Array.from(geo.index.array,n=>n+start)
    return {item,index}
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(entries.flatMap(e=>e.index))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,material)
  mesh.name=name
  mesh.userData.face=k=>faces[k]
  mesh.userData.refresh=visible=>{
    faces.length=0
    let cursor=0
    for(const {item,index} of entries)if(visible(item)){
      g.index.array.set(index,cursor)
      for(let n=0;n<index.length;n+=3)faces.push(item)
      cursor+=index.length
    }
    g.setDrawRange(0,cursor)
    g.index.needsUpdate=true
  }
  mesh.userData.refresh(()=>true)
  return mesh
}

function ticketGeometry(item,i){
  const {w,height,h,front}=item.ticket
  const t=new T.PlaneGeometry(w,height)
  t.translate(item.u,h,front)
  const uv=t.attributes.uv
  // Two columns of 512 by 80 cells. Sample the centre of the padded cell.
  const u=i%2,v=Math.floor(i/2)
  for(let k=0;k<uv.count;k++){
    uv.setXY(k,(512*u+8+496*uv.getX(k))/1024,1-(80*v+74-68*uv.getY(k))/1024)
  }
  t.setAttribute('color',new T.Float32BufferAttribute(Array(12).fill(1),3))
  return t
}
export function shelves(data,materials){
  const goods=['post','treats','sample'].map(family=>
    batch(family,data.filter(d=>d.family===family).map(item=>({item,geo:item.geo})),materials[family]))
  const tickets=batch('Tickets',data.map((item,i)=>({item,geo:ticketGeometry(item,i)})),materials.tickets)
  function refresh(samples){
    for(const group of goods)group.userData.refresh(item=>item.sample?samples:item.remaining>0)
    tickets.userData.refresh(item=>!item.sample||samples)
  }
  return {goods,tickets,refresh}
}
