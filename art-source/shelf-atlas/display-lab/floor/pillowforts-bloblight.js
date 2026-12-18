// Two hollow, irregular lamp bodies. The inner edge is a complete
// return around the aperture, lit separately from the outer shell.
import {
  BufferGeometry,Color,Float32BufferAttribute,Group,MeshBasicMaterial,
  MeshPhongMaterial
} from 'three'
import {part} from './wonder.js'
import {box,cyl,group,mold,put,tau} from './toy-workshop.js'
import {control,cream,navy,tile} from './firstcrack-parts.js'
import {kits} from './pillowforts-feature.js'
import {badge} from './pillowforts-art.js'
import {clearGlass,fillGlass,section} from './finish-lamp.js'

const walnut=0x653021,grain=0x904c2e,bronze=0x57302a
const {sin,cos}=Math

function glass(blue){
  const geo=new BufferGeometry(),pos=[],index=[],glow=[],shade=[],uv=[]
  const n=36,rings=16
  for(let j=0;j<n;j++){
    const a=tau*j/n,s=sin(a),place=section(blue,a)
    for(let k=0;k<rings;k++){
      const q=tau*k/rings,t=(1+cos(q))/2
      pos.push(...place(t,sin(q)))
      uv.push(t,j/n)
      glow.push((1-t)**3.9)
      shade.push(.31+.42*t+.28*sin(q)**2+.12*s)
      const start=j*rings,next=(j+1)%n*rings,m=(k+1)%rings
      index.push(start+k,next+k,start+m,next+k,next+m,start+m)
    }
  }
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  if(!blue){
    geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
    return clearGlass(geo)
  }
  const colors=new Float32BufferAttribute(new Float32Array(pos.length),3)
  geo.setAttribute('color',colors)
  const bright=new Color(0x38f5ff),body=new Color(0x0768ab)
  const core=new Color(0xbefff5),c=new Color()
  const paint=new MeshPhongMaterial({vertexColors:true,shininess:34,specular:0xcda280})
  return {geo,paint,light(level){
    for(let i=0;i<glow.length;i++){
      const t=glow[i]
      c.copy(body).multiplyScalar(shade[i]*(.55+.59*level))
      c.lerp(bright,t*(.36+.64*level)).lerp(core,t*t*level)
      c.multiplyScalar(1+level*(t*.57+.28))
      colors.setXYZ(i,c.r,c.g,c.b)
    }
    colors.needsUpdate=true
    paint.emissive.copy(body).multiplyScalar(level*.09)
  }}
}

function pool(root,blue,x,z){
  const g=new BufferGeometry(),pos=[],rgba=[],index=[]
  const color=new Color(blue?0x29caf1:0xffb133)
  function ellipse(y,w,d,offset=0){
    const start=pos.length/3,n=30
    for(const [j,[s,alpha]] of [[0,.92],[.57,.73],[1,0]].entries()){
      for(let i=0;i<n;i++){
        const a=tau*i/n,q=start+j*n+i,r=start+j*n+(i+1)%n
        pos.push(offset+w*s*cos(a),y,d*s*sin(a))
        rgba.push(color.r,color.g,color.b,alpha)
        if(j>0)index.push(q,r-n,r,q,q-n,r-n)
      }
    }
  }
  ellipse(94,blue?185:273,206)
  if(blue)ellipse(162,137,93)
  else{
    color.set(0x375cff)
    ellipse(95,56,74,145)
  }
  g.setAttribute('position',new Float32BufferAttribute(pos,3))
  g.setAttribute('color',new Float32BufferAttribute(rgba,4))
  g.setIndex(index)
  const paint=new MeshBasicMaterial({transparent:true,depthWrite:false,vertexColors:true})
  put(root,g,paint,blue?'BlobLight • blue pool':'BlobLight • amber pool',x,0,z)
  return paint
}

export function bloblight(ctx){
  const {mat,art}=ctx,root=group(ctx.root,kits[4].x)
  const g=new Group(),z=601
  for(const s of [-1,1]){
    part(g,box,walnut,s*377,37,z,67,74,319)
    part(g,box,bronze,s*377,17,z,69,12,324)
  }
  tile(g,walnut,0,68,z,964,462,48,58).rotation.x=-Math.PI/2
  for(const y of [59,78])part(g,box,grain,0,y,832,825,5,3)
  for(const [i,cover] of [navy,0x91503d].entries()){
    const y=109+i*34
    const book=group(g,244,y,z)
    book.rotation.y=i?.105:-.085
    part(book,box,cream,0,0,0,281,29,189)
    for(const s of [-1,1])part(book,box,cover,0,14*s,0,301,6,203)
    part(book,box,cover,-142,0,2,18,34,199)
  }
  for(const [x,y,r] of [[-214,109,104],[244,175,68]]){
    part(g,cyl,bronze,x,y,z,r,29,r)
    part(g,cyl,grain,x,y-10,z,r+1,3,r+1)
  }
  mold(root,g,mat,'BlobLight • walnut and books')
  put(root,badge(4,379),art,'BlobLight • insignia',1,611,244)
  return [false,true].map(blue=>{
    const x=blue?244:-214,lamp=glass(blue),halo=pool(root,blue,x,z)
    const shell=put(root,lamp.geo,lamp.paint,blue?'BlobLight • blue':'BlobLight • amber',x,blue?187:121,z)
    shell.rotation.y=blue?-.314:-.223
    if(!blue)fillGlass(shell,root,x,109,z)
    const labels=blue?['Light the blue lamp','Dim the blue lamp']:['Dim the amber lamp','Light the amber lamp']
    let last
    return control(ctx,labels,[[blue?19:12,0,.33,.12,blue?2040:1030]],.52,f=>{
      if(f===last)return
      last=f
      const level=blue?f:1-f
      lamp.light(level)
      halo.opacity=level
    },blue?1:0)
  })
}
