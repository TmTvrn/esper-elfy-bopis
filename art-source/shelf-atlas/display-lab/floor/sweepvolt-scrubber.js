import {
  CatmullRomCurve3,Group,Mesh,MeshBasicMaterial,PlaneGeometry,Shape,SRGBColorSpace,
  TextureLoader,TubeGeometry,Vector3
} from 'three'
import {part} from './wonder.js'
import {
  amber,box,casting,chrome,cream,disc,graphite,gun,ochre,panel,
  post,rounded,seal,slate,soot,steel,wire,yellow
} from './sweepvolt-parts.js'

const {PI,sin,cos}=Math
function badge(root,key,w,h,x,y,z){
  const plate=key==='plate',geometry=new PlaneGeometry(w,h)
  if(plate){
    // Keep the four rivets. The game face includes extension strips above
    // and below the physical dark plate.
    const t=geometry.attributes.uv
    for(let i=0;i<t.count;i++)t.setY(i,(58+141*t.getY(i))/256)
  }
  const mat=new MeshBasicMaterial({alphaTest:.49})
  mat.visible=false
  if(typeof document!=='undefined'){
    const folder='studies__gritvow-'+(plate?'plate/face':'sweepvolt/mark')
    const url=new URL('../studies/claude/vendor-production/derivatives/game/faces/'+folder+'-512.webp',import.meta.url)
    new TextureLoader().load(url.href,t=>{
      t.colorSpace=SRGBColorSpace
      t.anisotropy=4
      mat.map=t
      mat.visible=mat.needsUpdate=true
    })
  }
  const mesh=new Mesh(geometry,mat)
  mesh.name='SweepVolt • '+key
  mesh.position.set(x,y,z)
  root.add(mesh)
  return mesh
}
function hose(g){
  // The recovery hose is one ribbed surface, including the inside bend.
  const points=[[-379,935,186],[-534,736,190],[-562,457,207],[-446,352,217],
    [-367,371,264],[-348,652,281],[-373,851,266]]
  const path=new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
  const tube=new TubeGeometry(path,112,36,9,false)
  const {position:p,normal:n}=tube.attributes
  for(let j=0;j<p.count;j++){
    const delta=Math.floor(j/10)%2?5:-3
    p.setXYZ(j,p.getX(j)+delta*n.getX(j),p.getY(j)+delta*n.getY(j),p.getZ(j)+delta*n.getZ(j))
  }
  part(g,tube,soot,0,0,0)
  post(g,gun,-346,541,276,44,39)
  box(g,graphite,-339,541,313,47,47,19)
  disc(g,steel,-339,541,326,10,7)
  wire(g,seal,13,[[-407,473,130],[-436,671,147],[-402,833,182],[-380,927,206]])
}
function tank(g){
  const body=new Shape()
  body.moveTo(-283,733)
  body.lineTo(-266,316)
  body.quadraticCurveTo(-179,311,-136,228)
  body.lineTo(-78,228)
  body.quadraticCurveTo(5,337,97,327)
  body.lineTo(406,381)
  body.quadraticCurveTo(483,405,452,551)
  body.lineTo(408,754)
  body.quadraticCurveTo(358,931,213,954)
  body.lineTo(-63,1007)
  body.quadraticCurveTo(-280,1036,-283,733)
  panel(g,graphite,body,0,545,33)
  wire(g,soot,13,[[-278,779,265],[-124,791,268],[73,802,269],[296,802,269],[410,791,247]])
  wire(g,slate,16,[[-196,972,212],[-59,1001,198],[108,977,203],[294,918,183],[394,825,159]])
  rounded(g,soot,-113,995,-35,277,56,276,19).rotation.z=-.079
  rounded(g,gun,-101,1021,-33,244,26,252,12).rotation.z=-.079
  // The long leg of the yellow V continues around the nose of the tank.
  wire(g,yellow,14,[[159,756,280],[195,785,280],[296,787,279],[398,778,256],[438,766,182],[437,767,-148]],14)
  wire(g,yellow,11,[[-267,746,274],[-265,533,276],[-221,418,276],[-114,391,276],[162,378,270]],12)
  panel(g,ochre,[[122,369],[260,368],[151,384]],268,12)
  for(let j=0;j<13;j++){
    const x=267+sin(j*1.93)*111,y=441+cos(j*2.41)*74
    box(g,j%3?slate:gun,x,y,274,9+18*(j%2),4,4).rotation.z=.149
  }
  rounded(g,soot,-72,883,273,346,104,18,9).rotation.z=-.036
  for(const x of [-225,79])for(const s of [-1,1])disc(g,steel,x,883+34*s,284,9,6)
  hose(g)
}
function handle(g){
  // Three independent grips across the jointed yoke.
  for(const z of [-196,0,196]){
    const curve=[[-84,0,z],[-109,85,z],[-205,148,z],[-296,139,z],[-310,96,z],[-209,97,z],[-112,39,z]]
    wire(g,soot,33,curve,17)
    wire(g,yellow,13,[[-110,77,z+29],[-201,136,z+29],[-281,128,z+29]])
    rounded(g,graphite,-81,36,z,162,67,55,13).rotation.z=-.61
  }
  post(g,graphite,-65,31,0,49,483).rotation.x=PI/2
  disc(g,steel,-66,31,248,27,12)
  disc(g,soot,-66,31,259,14,10)
}
function wheel(g){
  disc(g,soot,0,0,0,145,108)
  for(let i=0;i<19;i++){
    const a=2*PI*i/19
    box(g,seal,144*sin(a),144*cos(a),0,36,18,109).rotation.z=-a
  }
  for(const [r,c,z] of [[115,gun,51],[105,graphite,58],[78,soot,65],[39,steel,69],[23,slate,78]]){
    disc(g,c,0,0,z,r,12)
  }
  for(let i=0;i<6;i++)disc(g,chrome,58*cos(i*PI/3),58*sin(i*PI/3),75,8,8)
}
function brush(g){
  post(g,ochre,0,56,0,301,91)
  for(let j=0;j<49;j++){
    const a=2*PI*j/49
    const tuft=box(g,[yellow,amber,0xfad348][j%3],312*sin(a),57,312*cos(a),39,99,43)
    tuft.rotation.order='YXZ'
    tuft.rotation.set(-.284,a,.052)
  }
}
function chassis(g){
  rounded(g,soot,0,247,0,684,112,417,26)
  rounded(g,graphite,-476,124,0,418,66,191,14)
  for(const s of [-1,1]){
    wire(g,graphite,34,[[-636,124,0],[-659,121,s*167],[-724,114,s*291]])
    wire(g,0xb82e19,23,[[-648,46,0],[-667,44,s*154],[-724,44,s*288]])
    post(g,slate,-732,71,291*s,47,112)
    post(g,steel,-729,137,291*s,29,24)
  }
  for(const [y,r,h,c] of [[134,337,54,soot],[169,331,21,gun],[209,316,68,graphite],[245,304,12,slate]]){
    post(g,c,256,y,0,r,h)
  }
  for(let j=0;j<7;j++){
    const a=j*.454
    post(g,steel,256+272*cos(a),261,272*sin(a),13,21)
  }
  for(const s of [-1,1]){
    rounded(g,soot,426,384,191*s,83,66,88,13)
    rounded(g,ochre,455,383,213*s,46,49,67,8)
  }
}

export function scrubber(group){
  const root=new Group()
  root.name='SweepVolt • SV-42'
  group.add(root)
  casting(root,'graphite tank',tank,14)
  casting(root,'rear squeegee',chassis,27)
  const grip=casting(root,'three grips',handle)
  grip.position.set(-279,930,0)
  const lights=casting(root,'amber lamps',g=>{
    for(const s of [-1,1]){
      rounded(g,amber,465,385,219*s,39,41,64,9)
      rounded(g,cream,478,386,224*s,25,27,54,9)
    }
    rounded(g,amber,315,389,273,74,42,16,7)
    for(let j=-1;j<=1;j++)box(g,cream,315+19*j,389,282,13,29,8)
  })
  const tires=[-1,1].map(s=>{
    const tire=casting(root,s===1?'tread':'inner tread',wheel,13)
    tire.position.set(-296,154,s*239)
    return tire
  })
  const skirt=casting(root,'yellow brush skirt',brush,7)
  skirt.position.x=256
  badge(root,'mark',483,483,-43,633,283)
  badge(root,'plate',322,89,-72,883,289).rotation.z=-.036
  function pose(f,power){
    const travel=238*f,heading=.142+f*.143
    root.position.set(-708+travel,23,793+f*(35+17*f))
    root.rotation.y=-heading
    for(const wheel of tires)wheel.rotation.z=-travel/154
    skirt.rotation.y=7*PI*f
    grip.rotation.z=.103*power
    lights.visible=power>.002
    lights.material.emissive.setRGB(.489*power,.186*power,.02*power)
  }
  return {root,pose}
}
