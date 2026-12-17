import {
  BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Group,MeshBasicMaterial,
  MeshPhongMaterial,Shape,TorusGeometry
} from 'three'
import {part} from './wonder.js'
import {box,group,mold,pin,put,relief,tau} from './toy-workshop.js'
import {control,cream,foam,navy,sun} from './firstcrack-parts.js'
import {kits} from './pillowforts-feature.js'
import {badge} from './pillowforts-art.js'

const {cos,sin,PI}=Math
const brass=0xdf9837,bronze=0x7b4630,ivory=0xfff0be
function crescent(r){
  const s=new Shape()
  s.moveTo(.56*r,.82*r)
  s.bezierCurveTo(-.06*r,1.27*r,-1.06*r,.8*r,-1.06*r,0)
  s.bezierCurveTo(-1.06*r,-.82*r,-.03*r,-1.29*r,.57*r,-.81*r)
  s.bezierCurveTo(-.29*r,-.86*r,-.52*r,-.25*r,-.51*r,0)
  s.bezierCurveTo(-.49*r,.5*r,-.05*r,.84*r,.56*r,.82*r)
  return s
}

// Two half-shells gather at the side seams. Pulling the cord narrows
// every pleat and rolls its illuminated lip toward the back of the lamp.
function velvet(root){
  const geo=new BufferGeometry(),index=[],colors=[]
  const n=54,m=16
  const wine=new Color(0x630b3c),petal=new Color(0xcc285a),gold=new Color(0xff9366),c=new Color()
  for(let s=0;s<2;s++)for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const f=i/n,ridge=.5+.5*cos(9*tau*f)
    c.copy(wine).lerp(petal,ridge*.63).lerp(gold,i%6===0?.56:0)
    colors.push(c.r,c.g,c.b)
    const q=s*(m+1)*(n+1)+j*(n+1)+i
    if(i&&j){
      const tri=[q-n-2,q-n-1,q,q-n-2,q,q-1]
      index.push(...(s===0?tri.reverse():tri))
    }
  }
  const p=new Float32BufferAttribute(new Float32Array(colors.length),3)
  geo.setAttribute('position',p)
  geo.setAttribute('color',new Float32BufferAttribute(colors,3))
  geo.setIndex(index)
  const mat=new MeshPhongMaterial({side:DoubleSide,vertexColors:true,shininess:8,specular:0x5d3a34})
  const shade=put(root,geo,mat,'Peppermoon • pleats',0,351,545)
  return f=>{
    let k=0
    for(const side of [-1,1])for(let j=0;j<=m;j++){
      const v=PI*(j/m-.5)*.82
      for(let i=0;i<=n;i++){
        const t=i/n
        const angle=PI*t+(1-t)*(.09+1.117*f-side*.169*(1-f))
        const r=cos(v)*(191+12*cos(9*tau*t)+5*sin(2*v+4*t))
        p.setXYZ(k++,side*sin(angle)*r,181*sin(v),cos(angle)*r)
      }
    }
    p.needsUpdate=true
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    shade.userData.open=f
  }
}

function starburst(r){
  const s=new Shape()
  for(let j=0;j<16;j++){
    const a=j*tau/16,d=r*(j%2?.31:j%4?.73:1)
    if(j===0)s.moveTo(d,0)
    else s.lineTo(d*cos(a),d*sin(a))
  }
  s.closePath()
  return s
}

export function peppermoon(ctx){
  const {mat,art}=ctx,room=group(ctx.root,kits[3].x)
  const g=new Group()
  // Clip the stitched webbing over the front crossbar.
  part(g,box,navy,0,659,395,73,44,353)
  part(g,box,navy,0,599,545,66,141,47)
  for(const s of [-1,1])for(let j=0;j<5;j++)
    part(g,box,cream,26*s,563+j*19,569,5,10,4)
  part(g,new TorusGeometry(29,6,6,22),brass,0,542,548)
  part(g,box,brass,0,510,545,9,51,11)
  part(g,foam(crescent(157),37,7,15),ivory,18,352,546)
  part(g,box,brass,-5,352,546,129,4,5)
  for(const s of [-1,1])for(let j=0;j<4;j++)
    part(g,relief(starburst(j%2?23:12),4),j%2?sun:cream,s*(272+48*(j%2)),122+j*129,244)
  mold(room,g,mat,'Peppermoon • ivory crescent')
  const core=new MeshBasicMaterial()
  const small=put(room,foam(crescent(42),13,4,14),core,'Peppermoon • little moon',62,352,567)
  small.rotation.z=.32
  const reshape=velvet(room)
  const cord=group(room,0,195,564),drop=new Group()
  part(drop,pin,bronze,0,0,0,47,47,15)
  part(drop,new TorusGeometry(45,3,5,23),brass,0,0,8)
  part(drop,relief(starburst(39),5,1.5),sun,0,0,13)
  part(drop,new TorusGeometry(10,3,5,10),brass,0,50,3)
  const star=mold(cord,drop,mat,'Peppermoon • pull star')
  const thread=put(cord,box,new MeshBasicMaterial({color:brass}),'Peppermoon • cord')
  put(room,badge(3,312),art,'Peppermoon • wordmark',0,609,585)
  let last
  return [control(ctx,['Pull the star for a little moon','Gather the velvet shade'],
    [[15,0,.25,.18,1572],[22,.21,.2,.12,2210],[27,.43,.526,.11,3000]],.96,f=>{
      if(last===f)return
      last=f
      const d=72+46*f
      star.position.y=-d
      thread.scale.set(4,d-36,4)
      thread.position.y=-(d-60)/2
      core.color.setRGB(.8+.32*f,.34+.62*f,.11+.54*f)
      reshape(f)
    },1)]
}
