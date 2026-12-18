import {DataTexture,Float32BufferAttribute,LinearFilter,LinearMipmapLinearFilter,
  MeshPhongMaterial,RepeatWrapping} from 'three'
import {part} from './wonder.js'
import {mold,pipe} from './toy-workshop.js'

// A repeating loop of four ribs, with a broken thread running across
// the top. Keep it small enough to mip down to a flat tint in the aisle.
export function corduroy(){
  const n=64,data=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const ridge=1-Math.cos(Math.PI*x/8)
    const weave=Math.sin((x%16)*.7+Math.PI*y/3.2)
    const p=170+ridge**.41*56+weave*8
    data.set([p,p,p,255],(x+y*n)*4)
  }
  const map=new DataTexture(data,n,n)
  map.wrapS=map.wrapT=RepeatWrapping
  map.magFilter=LinearFilter
  map.generateMipmaps=true
  map.minFilter=LinearMipmapLinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return new MeshPhongMaterial({map,vertexColors:true,shininess:8,specular:0x25151d})
}

// Lay the same grain across all parts of a cushion in its own frame,
// including the piping. The ribs follow the piece when it turns.
export function stitch(parent,parts,cloth,name,pitch=11,across=false){
  const body=mold(parent,parts,cloth,name)
  const {geometry}=body,{position:p}=geometry.attributes
  const uv=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    uv.push((across?y+.45*z:x+.22*y+.13*z)/(pitch*4),(y+z-.13*x)/(pitch*4))
  }
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  return body
}

export function welt(g,c,points,r=3,segments=38,loop=false){
  part(g,pipe(points,r,segments,loop),c,0,0,0)
}
