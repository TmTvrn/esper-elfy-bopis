// Sealed Jellykeep and Quiver Glop caps on the sideways sample.
// Local +Z points out of the matte lid.
import {
  CircleGeometry,ExtrudeGeometry,Float32BufferAttribute,Group,InstancedMesh,
  Matrix4,MeshPhongMaterial,Shape,TorusGeometry
} from 'three'
import {bake,part} from './wonder.js'
import {ball,box,group,mold,pipe,put,tau} from './toy-workshop.js'
import {ribbon} from './firstcrack-ribbon.js'
import {lidPair} from './goo-shelf.js'
import {coating} from './finish-gel.js'

const ivory=0xfff5c8,lime=0xbcf708
const curl=[[-25,28,6,3],[-30,33,7,16],[-12,55,8,19],[23,56,8,20],
  [48,38,8,20],[44,6,8,22],[11,-10,8,19],[-43,-14,7,18],
  [-68,-33,6,14],[-70,-57,5,8],[-57,-72,4,1]]

function violet(){
  // Run the bubble strip along the bend. Both halves of the meniscus
  // meet at the same texture coordinates on the underside.
  const n=43,k=12
  const g=ribbon(curl,0xffffff,'',n,k,.39)
  const uv=[]
  for(let j=0;j<=n;j++)for(let i=0;i<k;i++)uv.push(j/n,.5-.5*Math.cos(tau*i/k))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  return g
}

function overmold(g){
  // Sweep the three rounded fingers in one piece, with a soft bevel
  // and a raised meridian over the main bend of the violet core.
  const coat=new Shape()
  coat.moveTo(-44,36)
  coat.bezierCurveTo(-31,91,66,90,65,21)
  coat.bezierCurveTo(65,-5,50,-3,51,11)
  coat.bezierCurveTo(53,41,29,51,29,25)
  coat.bezierCurveTo(29,9,16,10,16,22)
  coat.bezierCurveTo(16,56,-16,56,-16,32)
  coat.bezierCurveTo(-16,16,-31,15,-31,29)
  coat.bezierCurveTo(-31,51,-48,16,-44,36)
  const skin=new ExtrudeGeometry(coat,{depth:3,bevelSize:2.5,bevelThickness:4,bevelSegments:2,curveSegments:6})
  const p=skin.attributes.position
  for(let i=0;i<p.count;i++){
    const d=Math.hypot(p.getX(i)-10,p.getY(i)-20)
    p.setZ(i,p.getZ(i)+2.3*Math.exp(-((d-42)**2)/121))
  }
  skin.computeVertexNormals()
  part(g,skin,lime,0,0,14)
  const sweep=(c,points)=>part(g,ribbon(points,c,'',10,6,.38),null,0,0,0)
  for(const [x,y] of [[-23,28],[22,20],[57,12]])part(g,ball,ivory,x-3,y+1,22,1.3,2.8,.8)
  sweep(ivory,[[-36,53,22,0],[-24,64,23,2],[-9,69,23,1],[-3,70,23,0]])
  sweep(0xffffb4,[[9,70,23,0],[29,67,23,2],[48,56,23,1],[56,46,23,0]])
  sweep(0xff67d6,[[43,-7,13,0],[18,-24,13,2],[-47,-29,12,1.4],[-74,-42,10,0]])
  sweep(0xffdfef,[[-79,-35,9,0],[-66,-20,12,2],[-49,-11,14,1.7],[-34,-8,15,0]])
  for(let i=0;i<8;i++){
    const x=-50+i*10,y=-14+4*Math.sin(i*3)
    part(g,ball,0xc03cf1,x,y,15,i%3?1.7:2.4)
    part(g,ball,0xffedea,x-.4,y+.7,16.8,.57)
  }
}

function jellykeep(g){
  const gold=0xf79721,brass=0x8e4316
  const key=group(g,-135,0,7)
  key.rotation.z=.78
  part(key,box,gold,-26,0,0,121,10,7)
  part(key,box,ivory,-27,2,4,107,2,2)
  for(const x of [-79,-65,-56])part(key,box,gold,x,-8,0,7,x===-79?22:17,7)
  for(const x of [11,19])part(key,box,brass,x,0,0,6,23,8)
  for(const [x,y] of [[38,19],[61,0],[38,-19]]){
    part(key,new TorusGeometry(19,5,6,18),gold,x,y,0)
    part(key,new TorusGeometry(20,1.5,5,9,1.48),ivory,x,y,4).rotation.z=1.3
  }
}

// Tiny silver manufacturer's stamp behind the front lip.
function stamp(g){
  for(const [j,line] of ['GOO','CREW'].entries()){
    for(const [i,ch] of Array.from(line).entries()){
      const x=(i-(line.length-1)/2)*14,y=-64-j*14
      function stroke(pts){
        part(g,pipe(pts.map(([u,v])=>[x+u,y+v,3]),1.64,7),0xffeee9,0,0,0)
      }
      if('GOC'.includes(ch)){
        const r=new TorusGeometry(5,1.64,5,12,ch==='O'?tau:tau-.92)
        part(g,r,0xffeee9,x,y,3).rotation.z=.5
        if(ch==='G')stroke([[0,0],[5,0],[4,-4]])
      }else if(ch==='W')stroke([[-6,5],[-3,-5],[0,2],[3,-5],[6,5]])
      else{
        stroke([[-4,-5],[-4,5]])
        if(ch==='R'){
          stroke([[-4,5],[4,3],[-3,0]])
          stroke([[0,0],[4,-5]])
        }else for(const h of [-5,0,5])stroke([[-4,h],[4,h]])
      }
    }
  }
}
export function sealedLids(root){
  const {x,y,z}=lidPair,samples=group(root,x,y,z)
  samples.scale.setScalar(.001)
  const caps=new Group(),glaze=new Group()
  part(caps,new CircleGeometry(132,48),0x171621,0,0,1)
  for(const r of [108,129])part(caps,new TorusGeometry(r,2,5,38),0x383340,0,0,1)
  for(let i=0;i<61;i++){
    const a=tau*i/61
    part(caps,box,0x302931,124*Math.cos(a),124*Math.sin(a),2,5,6,3).rotation.z=a
  }
  stamp(caps)
  overmold(group(glaze,135))
  jellykeep(glaze)
  const metal=new MeshPhongMaterial({vertexColors:true,shininess:8,specular:0x292139})
  const gel=new MeshPhongMaterial({vertexColors:true,shininess:74,specular:0xd7ff76})
  const jelly=new MeshPhongMaterial({map:coating('violet'),emissive:0x710381,specular:0xffa6ec,shininess:47})
  const pair=new InstancedMesh(bake(caps).geometry,metal,2)
  pair.name='Slime Division • closed caps'
  pair.setMatrixAt(0,new Matrix4().makeTranslation(-135,0,0))
  pair.setMatrixAt(1,new Matrix4().makeTranslation(135,0,0))
  samples.add(pair)
  put(samples,violet(),jelly,'Quiver Glop • violet core',135)
  mold(samples,glaze,gel,'Slime Division • lime coating and key')
  return samples
}
