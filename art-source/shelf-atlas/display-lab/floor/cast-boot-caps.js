// Buzzglow and Contessa Ballast have inward sole and upper caps. On
// Zippermaw the same defect appears on two feet and both zipper parts,
// with the opposite faces interleaved. Check every independent normal
// before reversing the caps. The side walls and profile are untouched.
export function bootCaps({index,attributes:{normal}},vertices,faces,starts,{alternate=false}={}){
  if(normal.count!==vertices||index.count!==faces*3)throw Error('Unexpected footwear mesh')
  const caps=new Set()
  for(const start of starts)for(let j=0;j<16;j++){
    const low=alternate?j%2===0:j<8
    for(let k=0;k<3;k++){
      const i=index.getX(3*(start+j)+k)
      if(!(normal.getY(i)*(low?-1:1)>.95))throw Error('Unexpected footwear cap')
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
