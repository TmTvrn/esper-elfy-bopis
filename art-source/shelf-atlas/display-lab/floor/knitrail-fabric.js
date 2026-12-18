import {
  BufferGeometry,Color,DataTexture,Float32BufferAttribute,LinearFilter,
  LinearMipmapLinearFilter,MeshPhongMaterial,RepeatWrapping,Shape
} from 'three'
import {part} from './wonder.js'
import {box,pipe,tau} from './toy-workshop.js'

export const plum=0x391433,night=0x22142c,coal=0x191427,brass=0xf7ac49
export const lead=0x443349,steel=0x8891ae,chrome=0xe6ebfe,ivory=0xffefce
export const cobalt=0x1348d8,indigo=0x111c77,orchid=0xec4890,sorbet=0xff9abf
export const lime=0xd4f337,cyan=0x20d5bb,teal=0x008689,orange=0xff7614
const {sin,cos,PI}=Math

// Four columns of paired, overlapping knit loops per tile. The dark
// trough is narrower than the lit yarn so distant cloth keeps its hue.
export function knit(){
  const n=64,data=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const across=(x%16)/8-1
    const row=PI*(y/8-.91*Math.abs(across))
    const loop=Math.sqrt(Math.abs(sin(PI*across)))
    const fuzz=sin(4*x-2*y)*5+sin(8*x+y)*6
    const p=155+loop*59+cos(row)*19+sin(row)*12+fuzz
    data.set([p,p,p,255],(x+y*n)*4)
  }
  const map=new DataTexture(data,n,n)
  map.wrapS=map.wrapT=RepeatWrapping
  map.magFilter=LinearFilter
  map.generateMipmaps=true
  map.minFilter=LinearMipmapLinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return new MeshPhongMaterial({map,vertexColors:true,shininess:7,specular:0x28191f})
}

// Cross sections run from hem toward neck. Each row gives height, half
// width, half depth, lateral offset, forward offset, gather and scallop.
// Rings on either side of a stripe share normals but keep separate yarn.
export function drape(parent,tint,rows,n=24){
  const p=[],colors=[],ix=[],normal=[],color=new Color()
  for(const [j,[y,w,d,x=0,z=0,gather=0,rise=0]] of rows.entries()){
    for(let i=0;i<n;i++){
      const a=tau*i/n,pleat=cos(6*a+.35)+.31*cos(3*a-.3)
      p.push(x+(w+gather*pleat*.36)*sin(a),y+rise*pleat,z+(d+gather*pleat)*cos(a))
      if(j){
        const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
        ix.push(u,v,v+n,u,v+n,u+n)
      }
    }
  }
  const base=new BufferGeometry()
  base.setAttribute('position',new Float32BufferAttribute(p,3))
  base.setIndex(ix)
  base.computeVertexNormals()
  if(!Array.isArray(tint))return part(parent,base,tint,0,0,0)
  const a=base.attributes.normal.array,position=[],triangles=[]
  // Give a stripe its own pair of rings. Sharing them across colours
  // would interpolate violet and lime into muddy blends at the seam.
  for(let j=0;j<rows.length-1;j++){
    color.set(tint[j])
    for(let i=0;i<2*n;i++){
      const u=3*(n*j+i)
      position.push(p[u],p[u+1],p[u+2])
      normal.push(a[u],a[u+1],a[u+2])
      colors.push(color.r,color.g,color.b)
      if(i>=n)continue
      const lo=j*2*n+i,hi=j*2*n+(i+1)%n
      triangles.push(lo,hi,hi+n,lo,hi+n,lo+n)
    }
  }
  base.setIndex(triangles)
  base.setAttribute('position',new Float32BufferAttribute(position,3))
  base.setAttribute('normal',new Float32BufferAttribute(normal,3))
  base.setAttribute('color',new Float32BufferAttribute(colors,3))
  return part(parent,base,null,0,0,0)
}

export function thread(g,c,points,r=4,n=16,closed=false){
  return part(g,pipe(points,r,n,closed),c,0,0,0)
}
export function tacks(g,c,x,y,z,steps,spacing=18){
  for(let i=0;i<steps;i++)part(g,box,c,x+spacing*i,y,z,spacing*.54,3,3)
}
export function heart(){
  const s=new Shape()
  s.moveTo(0,-91)
  s.bezierCurveTo(-24,-60,-105,-18,-105,38)
  s.bezierCurveTo(-105,86,-43,120,0,58)
  s.bezierCurveTo(43,120,105,86,105,38)
  s.bezierCurveTo(105,-18,24,-60,0,-91)
  return s
}
export function hook(g,y){
  const end=540
  thread(g,brass,[[0,y,-2],[0,end-67,-2],[0,end-35,-8],[0,end,-31],
    [0,end+23,-10],[0,end,23],[0,end-25,25]],8,24)
}
