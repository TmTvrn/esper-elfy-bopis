import {BoxGeometry,BufferAttribute,BufferGeometry,Color,Euler,OctahedronGeometry,Vector3} from 'three'

// The original Vessa Quell carries the floating dark bead. Its red frame used
// to be drawn separately by Puzzle Palace and stayed behind on pickup.
// Keep the added geometry in the same quantized, vertex-painted draw.
export function packedCube(source){
  const {position,color}=source.attributes
  // attic.glb aligns each XYZ triple to 8 bytes. Copy just the three
  // components, using the actual offset and stride to skip the padding.
  function packed(attribute){
    if(!attribute.isInterleavedBufferAttribute)return Array.from(attribute.array)
    const {array,offset,count,data,itemSize}=attribute,values=[]
    for(let i=0;i<count;i++){
      const base=offset+i*data.stride
      for(let j=0;j<itemSize;j++)values.push(array[base+j])
    }
    return values
  }
  const positions=packed(position),colors=packed(color),indices=packed(source.index)
  const center=new Vector3(-.11255,.94398,.05817),tilt=new Euler(-.055,.052,-.058)
  const span=.084,half=span/2,wire=.008
  const box=new BoxGeometry(),joint=new OctahedronGeometry(.0065)
  const point=new Vector3(),tint=new Color(),light=new Vector3(-.35,.8,.48).normalize()
  function append(shape,origin,scale,paint){
    const offset=positions.length/3,{position,normal}=shape.attributes
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i).multiply(scale).add(origin).applyEuler(tilt).add(center)
      for(const n of point.toArray())positions.push(Math.round(32767*n))
      const gain=.6+.4*Math.max(0,point.fromBufferAttribute(normal,i).applyEuler(tilt).dot(light))
      tint.set(paint).multiplyScalar(gain)
      colors.push(Math.round(255*tint.r),Math.round(255*tint.g),Math.round(255*tint.b),255)
    }
    for(let i=0;i<(shape.index?.count??position.count);i++)indices.push(offset+(shape.index?.getX(i)??i))
  }
  for(const a of [-half,half])for(const b of [-half,half]){
    append(box,new Vector3(0,a,b),new Vector3(span,wire,wire),0xf02843)
    append(box,new Vector3(a,0,b),new Vector3(wire,span,wire),0xf02843)
    append(box,new Vector3(a,b,0),new Vector3(wire,wire,span),0xf02843)
    for(const c of [-half,half])append(joint,new Vector3(a,b,c),new Vector3(1,1,1),0xffc54a)
  }
  box.dispose()
  joint.dispose()
  const geometry=new BufferGeometry().setIndex(indices)
  geometry.setAttribute('position',new BufferAttribute(new Int16Array(positions),3,true))
  geometry.setAttribute('color',new BufferAttribute(new Uint8Array(colors),4,true))
  return geometry
}
