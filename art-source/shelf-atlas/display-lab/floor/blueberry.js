// Blueberry Current • a small split-hull desk toy. The mast stands on
// two saddles outside a real opening, with a cambered spinnaker between.
import {
  BoxGeometry,BufferGeometry,CatmullRomCurve3,CylinderGeometry,DoubleSide,ExtrudeGeometry,
  Float32BufferAttribute,Group,Mesh,MeshPhongMaterial,Path,Shape,SphereGeometry,
  TubeGeometry,Vector3
} from 'three'
import {bake,part,strut} from './wonder.js'

const {cos,sin,PI}=Math
const navy=0x0b2259,berry=0x2350de,cornflower=0x3186ff,cyan=0x52edff
const golden=0xffbd33,pearl=0xfff3cc,indigo=0x421074,grape=0x9057ea,rose=0xff599e
const ball=new SphereGeometry(1,14,8),rod=new CylinderGeometry(1,1,1,16)
const box=new BoxGeometry()
const coat=()=>new MeshPhongMaterial({vertexColors:true,shininess:52,specular:0x767189})
function hull(){
  const curve=new Shape()
  curve.moveTo(-.128,.078)
  curve.bezierCurveTo(-.169,.062,-.164,-.066,-.124,-.078)
  curve.bezierCurveTo(-.072,-.092,.133,-.086,.155,-.056)
  curve.bezierCurveTo(.174,-.026,.1,-.033,.036,-.03)
  curve.lineTo(.036,.03)
  curve.bezierCurveTo(.1,.033,.174,.026,.155,.056)
  curve.bezierCurveTo(.133,.086,-.072,.092,-.128,.078)
  const well=new Path()
  well.moveTo(-.087,-.014)
  well.quadraticCurveTo(-.087,-.03,-.072,-.03)
  well.lineTo(-.006,-.03)
  well.quadraticCurveTo(.008,-.03,.008,-.016)
  well.lineTo(.008,.016)
  well.quadraticCurveTo(.008,.03,-.005,.03)
  well.lineTo(-.072,.03)
  well.quadraticCurveTo(-.087,.03,-.087,.014)
  well.closePath()
  curve.holes.push(well)
  return new ExtrudeGeometry(curve,{depth:.019,curveSegments:10,bevelSize:.004,bevelThickness:.004,
    bevelSegments:3}).rotateX(-PI/2)
}

function point(a,b){
  // The foot and leech taper into the brass eye at the head.
  const foot=.063+.237*b
  const chord=.161*(1-b**1.65)+.049*sin(PI*b)
  return new Vector3(-.063+a*chord+.012*sin(PI*b),foot+.01*(1-b)*sin(PI*a),
    .008+.047*sin(PI*a)*(.4+.6*sin(PI*b))*(1-b**4)-.029*a*(1-b))
}
function sail(){
  const cols=18,rows=16,xyz=[],uv=[],index=[],light=[]
  // One pole at the top prevents a strip of zero-area triangles.
  for(let j=0;j<=rows;j++)for(let i=0;i<=(j===rows?0:cols);i++){
    const a=i/cols,b=j/rows,n=j*(cols+1)+i
    const p=point(a,b)
    xyz.push(...p.toArray())
    uv.push(a,b)
    const sheen=.15+.61*Math.exp(-((a-.24-.26*b)**2)/.018)
    light.push(.19+.32*b+sheen*.47,.058+.146*b+sheen*.44,.66+.19*b+sheen*.29)
    if(i<cols&&j<rows){
      // The entire last row fans out from one shared vertex.
      index.push(n,n+1,j===rows-1?rows*(cols+1):n+cols+1)
      if(j<rows-1)index.push(n+1,n+cols+2,n+cols+1)
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new Float32BufferAttribute(light,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.computeVertexNormals()
  const mat=coat()
  mat.side=DoubleSide
  mat.transparent=true
  mat.opacity=.87
  mat.depthWrite=false
  return new Mesh(g,mat)
}

export function blueberryRacer(){
  const toy=new Group(),shell=new Group(),cloth=sail()
  const deck=hull()
  part(shell,deck,navy,0,-.016,0)
  part(shell,deck,berry,0,-.008,0,.999,.97,.993)
  part(shell,deck,cornflower,0,.008,0,.997,.44,.99)
  for(const s of [-1,1]){
    part(shell,box,golden,-.063,.023,.057*s,.062,.009,.011)
    part(shell,rod,pearl,-.062,.03,.057*s,.006,.011,.006)
    part(shell,ball,cyan,.091,.021,.057*s,.012,.003,.008)
    part(shell,ball,pearl,-.128,.021,.022*s,.006,.004,.006)
    strut(shell,[-.062,.03,.057*s],[-.063,.091,0],.0028,indigo)
  }
  part(shell,rod,golden,-.063,.17,0,.0045,.267,.0045)
  part(shell,ball,golden,-.063,.309,0,.009,.011,.009)
  strut(shell,[-.063,.06,.006],[.099,.06,-.022],.0037,golden)
  for(const [line,color,r] of [
    [t=>point(1,t),indigo,.0026],[t=>point(0,t),grape,.0025],
    [t=>point(t,0),indigo,.0027],[t=>point(.89,t),rose,.001],
    [t=>point(t,.128),0xc4aaff,.0011],[t=>point(.29,.15+.7*t),0xe1d1ff,.00082]
  ]){
    const path=new CatmullRomCurve3(Array.from({length:15},(_,i)=>line(i/14)))
    part(shell,new TubeGeometry(path,22,r,6),color,0,0,0)
  }
  for(const [a,b,r] of [[1,0,.005],[0,0,.005],[.445,.49,.009],[.518,.56,.0046],[.63,.616,.0024]]){
    const {x,y,z}=point(a,b)
    part(shell,ball,b?pearl:golden,x,y,z+.001,r,r,.0029)
  }
  // A transverse bar attaches the mast foot to both pontoons.
  part(shell,box,indigo,-.063,.036,0,.011,.008,.118)
  const frame=bake(shell,coat())
  frame.name='Twin hull and mast'
  cloth.name='Violet spinnaker'
  toy.add(frame,cloth)
  toy.name='Blueberry Current • Sail racer'
  return toy
}
