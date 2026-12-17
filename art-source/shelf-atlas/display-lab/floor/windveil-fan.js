import {
  BufferGeometry,Color,Float32BufferAttribute,InstancedMesh,Mesh,MeshPhongMaterial,Object3D
} from 'three'
import {part} from './wonder.js'
import {box,disc,post,rounded} from './gearbench-parts.js'
import {sin,cos,group,label,finish} from './treats-parts.js'
import {aqua,beech,chalk,gold,ink,jade,night,ochre} from './windveil-art.js'

const x=-490,y=1161,z=351,count=32,open=2.948/count
const {acos,asin,sqrt,tan}=Math
// Each facet has the same two radial cuts at every opening. Moving
// adjacent ridges in opposite depth directions takes up the slack.
const slope=theta=>acos(cos(.0564)/cos(theta/2))
function silk(){
  const geometry=new BufferGeometry(),points=[],paint=[],index=[]
  const rows=[207,216,225,544,552,568,575]
  for(let i=0;i<count;i++){
    const colors=[ink,i%2?0x37909a:jade,i%2?0x172037:0x36344a,ink,i%2?0x142f44:0x315065,ochre]
    for(let j=0;j<colors.length;j++){
      const tint=new Color(colors[j]),v=points.length
      points.push([i,rows[j]],[i+1,rows[j]],[i+1,rows[j+1]],[i,rows[j+1]])
      for(let k=0;k<4;k++)paint.push(tint.r,tint.g,tint.b)
      index.push(v,v+1,v+2,v,v+2,v+3)
    }
  }
  const position=new Float32BufferAttribute(new Float32Array(3*points.length),3)
  geometry.setAttribute('position',position)
  geometry.setAttribute('color',new Float32BufferAttribute(paint,3))
  geometry.setIndex(index)
  const fan=new Mesh(geometry,new MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x23394a}))
  fan.frustumCulled=false
  fan.name='Pleated silk'
  fan.position.set(x,y,z)
  function fold(theta,beta){
    for(const [i,[k,r]] of points.entries()){
      const a=(k-count/2)*theta
      position.setXYZ(i,r*sin(a)*cos(beta),r*cos(a)*cos(beta),r*sin(beta)*(k%2?1:-1))
    }
    position.needsUpdate=true
    geometry.computeVertexNormals()
  }
  return {fan,fold}
}

// Clip the circular motif against the open fan's radial pleats. Each
// column is the chord at one bearing. Its depth follows the two ridges.
function vortex(press){
  const geometry=new BufferGeometry(),position=[],uv=[],index=[]
  const center=385,radius=157,edge=asin(radius/center),offset=tan(slope(open))
  const slices=Math.ceil(edge/open*6)
  for(let j=-slices;j<=slices;j++){
    const a=Math.max(-edge,Math.min(edge,j*open/6))
    const k=Math.floor(a/open),side=k%2?1:-1
    const half=sqrt(Math.max(0,radius**2-(center*sin(a))**2))
    const first=position.length/3
    for(const r of [center*cos(a)-half,center*cos(a)+half]){
      const px=r*sin(a),py=r*cos(a)
      const left=r*sin((k+1)*open-a)/sin(open),right=r*sin(a-k*open)/sin(open)
      position.push(px,py,side*(left-right)*offset+2)
      uv.push(.5+px/(2*radius),.5+(py-center)/(2*radius))
    }
    if(first)index.push(first-2,first,first+1,first-2,first+1,first-1)
  }
  geometry.setAttribute('position',new Float32BufferAttribute(position,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  const g=group()
  part(g,geometry,0xffffff,0,0,0).panel=2
  const motif=finish(press,g,'Turquoise spiral')
  motif.position.set(x,y,z)
  return motif
}

function grip(g){
  const base=group(g,x,812,z)
  rounded(base,ink,0,39,0,596,78,316,24)
  rounded(base,ochre,0,80,0,446,9,204,4)
  rounded(base,night,0,139,-71,147,138,48,21)
  disc(base,ochre,0,216,-37,45,85)
  rounded(base,beech,0,218,0,83,294,66,29)
  for(let j=0;j<13;j++)
    post(base,j%3?ochre:chalk,0,144+10*j,0,49,11).rotation.z=.125
  disc(base,beech,0,349,0,61,96)
  disc(base,gold,0,349,53,43,21)
  disc(base,ink,0,349,65,29,8)
  disc(base,aqua,0,349,70,16,7)
  label(base,1,0,40,161,207,72)
}

export function fan(root,press,g){
  grip(g)
  const {fan,fold}=silk(),motif=vortex(press),reed=group()
  rounded(reed,beech,0,134,0,12,239,10,4)
  box(reed,chalk,0,138,5,4,219,3)
  box(reed,ink,0,393,0,6,349,6)
  for(let i=0;i<6;i++)box(reed,i%2?ochre:aqua,0,174+i*11,8,13,4,3)
  for(let i=0;i<9;i++)box(reed,i%2?ochre:chalk,0,259+i*34,5,5,11,3)
  const ribs=new InstancedMesh(press.mold(reed),press.surface,count/2+1)
  ribs.name='Pale fan ribs'
  ribs.frustumCulled=false
  root.add(fan,ribs,motif)
  const pivot=new Object3D()
  pivot.position.set(x,y,z)
  return t=>{
    const theta=.0055+t*(open-.0055),beta=slope(theta)
    fold(theta,beta)
    motif.visible=t===1
    for(let i=0;i<=count;i+=2){
      pivot.rotation.set(-beta,0,(count/2-i)*theta,'ZYX')
      pivot.scale.x=i===0||i===count?2.41:1
      pivot.updateMatrix()
      ribs.setMatrixAt(i/2,pivot.matrix)
    }
    ribs.instanceMatrix.needsUpdate=true
  }
}
