import {Float32BufferAttribute,IcosahedronGeometry} from 'three'

// Trim an obsolete effect if present, then append disjoint triangles in the
// same texture atlas. Each caller reserves its own island or empty gutter.
export function drops(geometry,matrices,{vertices,faces,level,atlas,seed=new IcosahedronGeometry(1,level)}){
  if(seed.index)throw Error('Expected non-indexed effect geometry')
  const {position,normal,uv}=geometry.attributes
  const p=Array.from(position.array.slice(0,vertices*3)),n=Array.from(normal.array.slice(0,vertices*3))
  const tex=Array.from(uv.array.slice(0,vertices*2)),indices=Array.from(geometry.index.array.slice(0,faces*3))
  const [u,v,cols,width,height]=atlas
  for(const matrix of matrices){
    const drop=seed.clone().applyMatrix4(matrix)
    const attrs=drop.attributes
    for(let i=0;i<attrs.position.count;i++){
      const j=p.length/3-vertices,k=Math.floor(j/3)
      indices.push(p.length/3)
      tex.push(u+width*(k%cols+(j%3===1 ? .81 : 0)),v+height*(Math.floor(k/cols)+(j%3===2 ? .82 : 0)))
      p.push(...attrs.position.array.subarray(i*3,i*3+3))
      n.push(...attrs.normal.array.subarray(i*3,i*3+3))
    }
    drop.dispose()
  }
  seed.dispose()
  geometry.setAttribute('position',new Float32BufferAttribute(p,3))
  geometry.setAttribute('normal',new Float32BufferAttribute(n,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(tex,2))
  geometry.setIndex(indices)
}
