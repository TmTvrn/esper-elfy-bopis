// Buzzglow and Contessa Ballast have wedges with inward caps. Their flat
// normals are independent of the rims. Check both soles and uppers before
// reversing just those 32 faces, leaving the outer profile untouched.
export function bootCaps({index,attributes:{normal}},vertices,faces,starts){
  if(normal.count!==vertices||index.count!==faces*3)throw Error('Unexpected footwear mesh')
  const caps=new Set()
  for(const start of starts)for(let j=0;j<16;j++){
    for(let k=0;k<3;k++){
      const i=index.getX(3*(start+j)+k)
      if(!(normal.getY(i)*(j<8?-1:1)>.95))throw Error('Unexpected footwear cap')
      caps.add(i)
    }
  }
  for(const start of starts)for(let k=start*3;k<(start+16)*3;k+=3){
    const tmp=index.getX(k)
    index.setX(k,index.getX(k+1))
    index.setX(k+1,tmp)
  }
  for(const i of caps)normal.setXYZ(i,-normal.getX(i),-normal.getY(i),-normal.getZ(i))
  normal.needsUpdate=index.needsUpdate=true
}
