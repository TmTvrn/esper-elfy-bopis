// Memory, after the park is built: pictures no sharper than they can ever be seen, sent to the graphics card at once and
// then dropped from the page; and vertex colours and normals in half the bytes. Works from the finished scene, no lists.
import * as T from 'three'

const SHARP=420          // texels per metre worth keeping: about what 1080p shows from two metres
const FLOOR=128          // never shrink a picture below this many texels on its long side

// How many metres one whole picture covers, for every texture on a mesh.
function spans(world){
 const out=new Map(),M=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector2(),v=new T.Vector2(),w=new T.Vector2()
 world.traverse(o=>{
   const g=o.geometry
   if(!o.isMesh||!g?.attributes.uv)return
   const maps=[o.material].flat().flatMap(m=>Object.values(m).filter(t=>t?.isTexture))
   if(!maps.length)return
   const p=g.attributes.position,uv=g.attributes.uv,ix=g.index,n=(ix?ix.count:p.count)/3,step=Math.max(1,n/300|0)
   let scale=o.matrixWorld.getMaxScaleOnAxis()
   if(o.isInstancedMesh){let s=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);s=Math.max(s,M.getMaxScaleOnAxis())}scale*=s}
   let area=0,cover=0
   for(let t=0;t<n;t+=step){
     const i=ix?ix.getX(3*t):3*t,j=ix?ix.getX(3*t+1):3*t+1,k=ix?ix.getX(3*t+2):3*t+2
     a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,j);c.fromBufferAttribute(p,k)
     u.fromBufferAttribute(uv,i);v.fromBufferAttribute(uv,j);w.fromBufferAttribute(uv,k)
     const t2=Math.abs((v.x-u.x)*(w.y-u.y)-(v.y-u.y)*(w.x-u.x))
     if(t2<1e-8)continue
     area+=b.sub(a).cross(c.sub(a)).length();cover+=t2
   }
   if(!cover)return
   const metres=Math.sqrt(area/cover)*scale
   for(const t of maps)out.set(t,Math.max(out.get(t)||0,metres/Math.sqrt(Math.abs(t.repeat.x*t.repeat.y)||1)))
 })
 return out
}

function pictures(renderer,world,stats){
 const by=new Map()      // one entry for each picture, with every texture that uses it
 for(const [t,metres] of spans(world)){
   const image=t.image
   if(t.isDataTexture||t.isCubeTexture||t.isVideoTexture||t.isRenderTargetTexture||t.isCompressedTexture||!image?.width||image.complete===false)continue
   if(!(image instanceof HTMLCanvasElement||image instanceof HTMLImageElement||image instanceof ImageBitmap))continue
   let e=by.get(t.source);if(!e)by.set(t.source,e={image,textures:[],metres:0})
   e.textures.push(t);e.metres=Math.max(e.metres,metres)
 }
 for(const [source,{image,textures,metres}] of by){
   const w=image.width,h=image.height,long=Math.max(w,h)
   let s=1
   while(long/metres*s>SHARP*1.3&&long*s>FLOOR*1.5)s/=2
   stats.before+=w*h*4
   let data=image
   if(s<1){
     data=document.createElement('canvas');data.width=Math.max(1,Math.round(w*s));data.height=Math.max(1,Math.round(h*s))
     const x=data.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(image,0,0,data.width,data.height)
     // a bitmap is uploaded as it stands; a canvas would be turned over
     if(image instanceof ImageBitmap)for(const t of textures)t.flipY=false
     stats.shrunk++
   }
   stats.after+=data.width*data.height*4
   source.data=data
   for(const t of textures){t.dispose();t.needsUpdate=true;renderer.initTexture(t)}
   // The card has it now. Keep only the size, so the page holds no second copy.
   source.data={width:data.width,height:data.height}
   for(const c of [image,data])if(c instanceof HTMLCanvasElement)c.width=c.height=1;else if(c instanceof ImageBitmap)c.close()
   stats.pictures++
 }
}

// Colours and normals need no more than sixteen bits. Readers go through getX and friends, which undo the packing.
function vertices(world,stats){
 const done=new Map()
 const pack=(a,Type,top,low)=>{
   if(done.has(a))return done.get(a)
   const x=a.array
   let out=null
   if(x instanceof Float32Array&&!a.isInterleavedBufferAttribute&&!a.isInstancedBufferAttribute&&a.usage===T.StaticDrawUsage){
     let fits=true;for(let i=0;i<x.length;i++)if(!(x[i]>=low&&x[i]<=1.0001)){fits=false;break}
     if(fits){const y=new Type(x.length);for(let i=0;i<x.length;i++)y[i]=Math.round(Math.min(1,x[i])*top);out=new T.BufferAttribute(y,a.itemSize,true);stats.packed+=x.byteLength-y.byteLength}
   }
   done.set(a,out);return out
 }
 const seen=new Set()
 world.traverse(o=>{
   const g=o.geometry
   if(!o.isMesh||!g||seen.has(g)||o.isSkinnedMesh)return
   seen.add(g)
   const color=g.attributes.color&&pack(g.attributes.color,Uint16Array,65535,0),normal=g.attributes.normal&&pack(g.attributes.normal,Int16Array,32767,-1.0001)
   if(!color&&!normal)return
   g.dispose()   // the old buffers leave the card; they are sent again when next drawn
   if(color)g.setAttribute('color',color)
   if(normal)g.setAttribute('normal',normal)
 })
}

export function lean(renderer,world){
 const stats={pictures:0,shrunk:0,before:0,after:0,packed:0},t=performance.now()
 world.updateMatrixWorld(true)
 vertices(world,stats)
 pictures(renderer,world,stats)
 stats.ms=performance.now()-t
 return stats
}
