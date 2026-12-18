import {Shape,Vector3} from 'three'
import {
  amber,box,brass,casting,chrome,cream,disc,dot,enamel,graphite,gun,ochre,panel,post,
  rounded,seal,slate,soot,steel,teal,wire,yellow
} from './sweepvolt-parts.js'

const {PI,sin,cos}=Math
function arch(g,x){
  const leaf=new Shape()
  leaf.moveTo(-174,184)
  leaf.lineTo(-174,1761)
  leaf.bezierCurveTo(-174,2022,174,2022,174,1761)
  leaf.lineTo(174,184);leaf.closePath()
  panel(g,teal,leaf,111,27,12).position.x=x
  const edge=[[-168+x,229,129],[-168+x,1665,129],[-143+x,1844,129],[x,1933,129],
    [141+x,1844,129],[169+x,1664,129],[169+x,229,129]]
  wire(g,steel,11,edge,32)
  for(const y of [404,1637])post(g,gun,x-171,y,133,17,119)
  for(let j=0;j<4;j++)box(g,soot,x,287+j*38,131,169,11,8)
  for(let j=0;j<3;j++){
    const a=j*PI*2/3,u=x+67+24*sin(a),y=1026+24*cos(a)
    disc(g,chrome,u,y,141,31,21)
    disc(g,graphite,u,y,151,22,17)
  }
}
function serviceWall(g){
  arch(g,-1608)
  arch(g,-1183)
  rounded(g,teal,454,1102,112,2589,1859,29,14)
  rounded(g,enamel,454,1105,134,2548,1817,26,13)
  for(let i=0;i<6;i++)for(const y of [226,1983]){
    const x=-754+i*478
    disc(g,gun,x,y,152,12,7)
    disc(g,steel,x,y,158,6,6)
  }
  rounded(g,graphite,86,2193,146,1712,122,93,19)
  rounded(g,chrome,86,2193,194,1667,91,44,15)
  rounded(g,cream,86,2193,211,1584,64,48,17)
  wire(g,gun,21,[[-801,2193,154],[-875,2193,154],[-930,2134,151],[-930,1902,151],[-855,1863,154]])
  rounded(g,slate,-847,1856,174,125,126,54,11)
  for(const x of [-889,-804])for(const y of [1814,1897])disc(g,chrome,x,y,204,7,6)
}
function basin(g){
  for(const s of [-1,1]){
    post(g,gun,599+298*s,247,591,22,449)
    post(g,graphite,599+298*s,41,591,38,43)
    rounded(g,steel,599+s*331,576,411,28,298,507,12)
    rounded(g,chrome,599+s*331,714,411,39,25,518,11)
  }
  rounded(g,gun,599,432,411,677,36,511,13)
  rounded(g,steel,599,576,169,677,279,29,13)
  rounded(g,steel,599,573,645,681,291,36,16)
  rounded(g,chrome,599,713,645,702,31,43,14)
  rounded(g,slate,601,466,393,603,18,417,8)
  post(g,soot,586,477,391,62,9)
  wire(g,gun,26,[[599,431,367],[599,273,367],[599,213,352],[599,218,200],[599,337,172]])
  post(g,chrome,599,356,367,38,35)
  // Wall-fed tap and a separately clipped filling hose.
  disc(g,slate,573,1147,167,72,39)
  disc(g,chrome,573,1147,195,52,35)
  wire(g,steel,31,[[573,1147,197],[573,1147,342],[573,1116,391],[573,1044,391]])
  post(g,brass,573,1049,391,37,41)
  post(g,gun,573,1209,273,27,117)
  wire(g,gun,18,[[588,1133,194],[710,1133,194],[715,1269,194],[870,1278,194]])
  for(let i=0;i<3;i++){
    const loop=[]
    for(let j=0;j<=26;j++){
      const a=j*PI/13
      loop.push([1068+(164-13*i)*sin(a),1337+(226-25*i)*cos(a),201+33*i])
    }
    wire(g,i===1?graphite:soot,25,loop,30)
  }
  wire(g,graphite,19,[[1215,1398,257],[1264,1225,257],[1256,1012,266],[1193,931,297]])
  rounded(g,brass,1191,919,302,53,117,55,11).rotation.z=-.412
  rounded(g,gun,1068,1542,262,72,138,121,22)
  disc(g,chrome,1068,1577,327,13,7)
  rounded(g,slate,657,25,827,612,12,164,6)
  for(let i=0;i<19;i++)box(g,soot,386+i*30,33,827,13,7,127)
}
function bucket(g){
  const x=1203,z=509
  rounded(g,ochre,x,246,z,364,312,354,28)
  rounded(g,yellow,x,384,z,393,53,379,23)
  rounded(g,seal,x,412,z,339,19,322,8)
  rounded(g,teal,x,423,z,315,13,302,6)
  for(const s of [-1,1]){
    const u=x+s*138
    for(const a of [-1,1]){
      disc(g,soot,u,71,z+a*137,52,47)
      disc(g,steel,u,71,z+a*137+29,18,12)
    }
    box(g,amber,u,257,z+179,16,201,9)
    rounded(g,brass,u,483,z+6,23,196,221,11)
    disc(g,gun,u,523,z+127,22,15)
  }
  for(let i=0;i<6;i++)box(g,yellow,x,433+i*24,z+112,275,11,16)
}
function mopHandle(g){
  post(g,steel,0,-539,0,21,1235)
  post(g,ochre,0,41,0,26,233)
  for(const y of [-36,-483,-1088]){
    post(g,gun,0,y,0,29,66)
    disc(g,graphite,0,y,31,17,13)
    disc(g,chrome,0,y,41,9,6)
  }
  post(g,brass,0,-1141,0,52,51)
}
function strands(g){
  for(let j=0;j<11;j++){
    const a=PI*2*j/11,x=91*cos(a),z=89*sin(a)
    const path=[[x*.31,4,z*.31],[x*.69,-129,z*.74],[x,-261,z],[x*.66,-304,z*.73],
      [x*.55,-266,z*.63],[x*.26,-167,z*.17],[0,-17,0]]
    wire(g,j%2?cream:0xb8a88b,14,path,11)
  }
}
const axis=new Vector3(-.553,0,-.833).normalize()
export function wash(group){
  casting(group,'service wall',g=>{
    serviceWall(g)
    basin(g)
    bucket(g)
    for(const h of [977,1449]){
      rounded(g,graphite,1597,h,181,191,52,69,13)
      for(const s of [-1,1])disc(g,chrome,1597+s*76,h,219,11,9)
    }
  },12)
  const valve=casting(group,'tap handle',g=>{
    post(g,brass,0,0,0,17,53)
    rounded(g,chrome,0,18,0,181,25,29,11)
    for(const s of [-1,1])dot(g,brass,s*83,19,0,22)
  })
  const water=casting(group,'basin water',g=>{
    rounded(g,0x499b9e,588,0,401,602,12,411,6)
    for(let j=0;j<6;j++)box(g,0x9de5d5,472+j*44,9,452+49*sin(j),71,9,13).rotation.y=.38*j
  })
  const stream=casting(group,'running water',g=>{
    post(g,0x85ebea,0,-.5,0,18,1)
    post(g,cream,3,-.5,15,6,1)
  })
  const lever=casting(group,'wringer lever',g=>{
    wire(g,soot,17,[[-135,0],[-146,149],[-111,199],[106,199],[146,151],[135,0]],14)
    rounded(g,graphite,0,195,0,226,43,39,17)
  })
  const press=casting(group,'wringer jaws',g=>{
    post(g,brass,0,0,0,35,262).rotation.z=PI/2
    for(let i=0;i<6;i++)box(g,amber,-110+44*i,-46,0,12,83,35)
  })
  const mop=casting(group,'jointed mop',mopHandle)
  const cloth=casting(mop,'mop strings',strands,7)
  cloth.position.y=-1167
  const clips=[-1,1].map(s=>casting(group,'clip '+s,g=>{
    for(const h of [977,1449])rounded(g,slate,s*23,h,29,27,46,94,11)
  }))
  function pose(level,flow,squeeze,lift){
    valve.position.set(573,1283,273)
    valve.rotation.y=level*1.387
    water.visible=level>.016
    water.position.y=482+178*level
    stream.visible=flow>.025
    stream.position.set(573,1028,391)
    stream.scale.set(flow,1028-water.position.y,flow)
    lever.position.set(1203,523,636)
    lever.rotation.x=1.392*squeeze
    press.position.set(1203,541-29*squeeze,421+88*squeeze)
    mop.position.set(1597,1814,245)
    mop.quaternion.setFromAxisAngle(axis,Math.min(1,lift*1.14)*.365)
    cloth.quaternion.copy(mop.quaternion).invert()
    cloth.scale.set(1-.43*squeeze*lift,1-.23*squeeze*lift,1-.35*squeeze*lift)
    for(const [i,clip] of clips.entries()){
      const s=i?1:-1
      clip.position.set(1597+s*(22+57*Math.min(1,lift*5)),0,218)
      clip.rotation.y=s*.852*Math.min(1,lift*5)
    }
  }
  return pose
}
