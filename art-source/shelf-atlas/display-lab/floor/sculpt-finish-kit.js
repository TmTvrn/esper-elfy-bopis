import {Float32BufferAttribute,Matrix4} from 'three'
import {drops} from './cast-drops.js'

// Shared scaffold for vendor-sculpt batches 14 to 21. Each batch keeps its
// poses, tag table and GLSL branches; the kit adds the vertex colour, the
// finish attribute and the shader hook. The cache key must stay per batch:
// every batch shares this hook's source text, so three would otherwise
// reuse the first compiled program for all of them.
export const x=a=>new Matrix4().makeRotationX(a)
export const y=a=>new Matrix4().makeRotationY(a)
export const z=a=>new Matrix4().makeRotationZ(a)
export const scale=(u,v,w)=>new Matrix4().makeScale(u,v,w)
export const drop=(u,v,w,r,s=r,t=r*.82,a=0)=>z(a).multiply(scale(r,s,t)).setPosition(u,v,w)
export const beadsOn=(g,atlas)=>(vertices,faces,matrices)=>drops(g,matrices,{vertices,faces,level:0,atlas})

export function sole(g,level){
  const p=g.attributes.position
  for(let i=0;i<p.count;i++)if(p.getY(i)<level)p.setY(i,0)
  p.needsUpdate=true
}

export const tagRanges=tag=>(t,...pairs)=>{
  for(let i=0;i<pairs.length;i+=2)tag.fill(t,pairs[i],pairs[i+1])
}

export function finishBatch(id,g,m,{key,dress,tags,glsl,shade:[base,gain,sx,sz]=[.72,.64,.47,.31]}){
  dress(id,g)
  const {position:p,normal:n}=g.attributes
  const tag=new Float32Array(p.count)
  const [red,green,blue]=tags(id,tag)
  const color=new Float32BufferAttribute(new Float32Array(p.count*3),3)
  for(let i=0;i<p.count;i++){
    const k=base+gain*Math.max(0,n.getY(i)-sx*n.getX(i)+sz*n.getZ(i))
    color.setXYZ(i,red*k,green*k,blue*k)
  }
  g.setAttribute('color',color)
  g.setAttribute('finish',new Float32BufferAttribute(tag,1))
  m.vertexColors=true
  m.customProgramCacheKey=()=>key
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float finish; varying float shine;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      shine=finish;
    `)
    shader.fragmentShader='varying float shine;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',glsl)
  }
}
