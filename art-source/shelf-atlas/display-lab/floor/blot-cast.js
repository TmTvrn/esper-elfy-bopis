// Blot, Gallery 732. Creased parchment, ink-soaked fingertips
// and three brushes tied across the back with red cord.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos}=Math
const ink=0x0f0b14,smoke=0x35303b,slate=0x685961,wash=0x806970,
  jet=0x08070c,light=0xe9f8ff,grey=0xa99b91,paper=0xffe5bf,
  glint=0xfff3da,cream=0xffdaa1,buff=0xdba77b,ochre=0xbf8450,
  sand=0xd2c0a6,linen=0xae9883,ash=0x806b58,umber=0x674935,
  bark=0x4e3429,cord=0xb1261c,red=0x84160f,wine=0x581416

export function blotCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,633+.115*z-y,z).applyAxisAngle(up,-.205)
  const shade=(p,n,c,i,j)=>vertex(p,c,.82+.24*n.z+.25*n.y-.21*n.x+.47*cos(i*3.07+j*4.91))
  const line=(rows,n=6,u=front)=>sweep(rows.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,u,shade)
  const tie=(rows,r=4,n=4)=>line(rows.map(([x,y,z],j)=>[x,y,z,j&&j<rows.length-1?r:0,j%2?cord:wine]),n)

  // Four corners curl away from the centre of the diamond.
  const head=[[vertex(q(345,175,-32),ash)]]
  for(const [j,[s,z]] of [[.61,-11],[1,37],[.93,57],[.64,91]].entries()){
    head.push([[372,76],[306,129],[225,164],[284,228],[323,285],[385,244],
      [450,216],[407,151]].map(([x,y],i)=>{
      const d=i%2?14:0
      return vertex(q(338+s*(x-338),178+s*(y-178),z+d+(y-170)*.21),
        j===0?linen:j===1?buff:j===2?i%2?sand:glint:i%2?paper:cream,
        .95+.19*cos(i*4+j))
    }))
  }
  head.push([vertex(q(337,188,122),glint)])
  loft(head)
  for(const path of [
    [[367,112,44],[369,80,28],[369,43,15],[377,21,5],[398,9,3],[424,18,-7]],
    [[354,101,39],[376,72,43],[408,42,57],[438,32,72],[466,20,82]],
    [[361,98,22],[376,72,14],[412,61,-11],[437,69,-35],[454,87,-51],[460,125,-62]]
  ]){
    line(path.map(([x,y,z],j)=>[x,y,z,j&&j<path.length-1?5:0,
      [buff,paper,cream,wash,ink,jet][j],j%2?10:7]),4)
  }
  function blot(x,y,z,r,n){
    const rows=[[vertex(q(x,y,z-31),smoke)]]
    for(const [j,[w,d,c]] of [[1.33,-1,sand],[.86,4,smoke],[.54,6,ink]].entries()){
      rows.push(ring(n,(a,i)=>{
        const k=r*w*(1+(j<2?.14*sin(i*4):0)+(i%2?-.13:.17))
        const u=k*cos(a),h=k*sin(a)
        const slope=y>280?0:x<340?.43:-.21
        const depth=z+d-.12*h+slope*u-k*k*(y>280?.009:x<340?.007:.014)
        return vertex(q(x+u,y-h,depth),i%3===1&&j===0?wash:c)
      }))
    }
    rows.push([vertex(q(x,y,z+11),jet)])
    loft(rows)
  }
  blot(305,191,114,31,26)
  blot(389,207,111,15,14)
  line([[352,191,96,0,slate],[357,184,117,3,ink],[360,166,116,4,smoke],
    [366,146,91,0,ink]],4)
  line([[318,242,96,0,ink],[336,246,118,1.9,ink],[361,243,114,2,ink],
    [374,238,108,2,jet],[380,232,101,0,jet]],4)

  function pleat(start,end,n,radius){
    const d=end.clone().sub(start).normalize(),b=d.clone().cross(front).normalize(),a=b.clone().cross(d)
    const rows=[[vertex(start.clone().addScaledVector(d,-38),bark)]]
    for(const [j,[h,r,c]] of [[0,50,ash],[.44,58,linen],[1,80,sand],[.88,49,umber]].entries()){
      rows.push(ring(n,(t,i)=>{
        const f=cos(t),u=sin(t),l=r*radius/80*(i%2?.81:1)
        const p=start.clone().lerp(end,h+(j>1?.08*cos(i*2.4):0))
          .addScaledVector(a,l*f).addScaledVector(b,l*u)
        return vertex(p,i%2?ash:c,.62+.23*f-.21*u+.19*sin(i*1.9-j))
      }))
    }
    rows.push([vertex(start.clone().lerp(end,.28),bark)])
    loft(rows)
  }

  // Interlocking paper pleats and two folded shoes. One corner
  // flattens to form a tiny square sole.
  for(const s of [-1,1]){
    const left=s<0,x=left?143:418,y=left?556:550,z=left?-15:-44
    const X=left?171:454,Y=left?447:510,Z=left?43:-28
    const dx=left?-56:71
    const shoe=[[vertex(q(x,y-9,z),buff)]]
    shoe.push(ring(4,(a,i)=>vertex(q(x-13*sin(a),y+9,z+10*cos(a)),[cream,sand,buff,glint][i])))
    shoe.push([[0,32,16],[-24,35,1],[-7,34,-12],[22,34,1]].map(([a,b,c],i)=>
      vertex(q(x+a+(left?0:11),y+b-(left?0:i===3?17:5),z+c),[paper,buff,cream,sand][i])))
    if(left){
      shoe.push([[0,5],[-5,0],[0,-5],[5,0]].map(([u,w])=>
        vertex(q(x+dx+u,633+.115*(z+w),z+w),paper)))
      shoe.push([vertex(q(x+dx,633+.115*z,z),cream)])
    }else shoe.push([vertex(q(x+dx,y+37,z+7),glint)])
    loft(shoe)
    line([[x,y+24,z,0,buff],[x,y,z,14,paper],[x+s*11,y-15,z+4,14,cream],
      [X-6*s,Y-12,Z,23,glint],[X-37*s,Y-33,Z-11,19,buff],[294+20*s,421,-18,0,ochre]],6)
    line([[x-s*7,y+12,z,0,wine],[x-s*3,y+3,z,17,red],
      [x,y-4,z,16,cord],[x+s*4,y-13,z+2,0,wine]],7)
    pleat(q(284,394,8),q(left?174:397,left?457:499,left?31:-22),14,80)
  }

  // Cutaway jacket, ink splash at the throat and overlapping lapels.
  line([[302,427,0,0,bark],[299,397,12,54,ash,66],[300,368,21,45,ochre,49],
    [308,323,21,61,cream,65],[321,283,18,57,glint,68],[331,253,16,43,buff,46],
    [339,216,12,0,paper]],9)
  blot(307,324,81,26,12)
  pleat(q(286,305,22),q(210,242,49),8,68)
  pleat(q(318,291,-16),q(405,325,14),8,62)
  const coat=[[vertex(q(301,413,1),ash)]]
  for(const [j,[x,y,z,r,d]] of [[306,455,-8,88,72],[307,447,-9,117,95],
    [309,391,0,81,70],[313,362,3,50,55],[322,311,-7,61,66],[332,268,-12,69,57]].entries()){
    coat.push(ring(14,(a,i)=>{
      const u=sin(a),f=cos(a),open=i<3||i>11
      const w=i%2?.83:1.12,k=open&&j>2?.5:1
      return vertex(q(x+w*r*u,y+(j<2?24*cos(i*3)+16*u:12*u),z+w*d*f*k),
        j===0?umber:i%3?ash:linen,.67+.21*f-.23*u+.21*sin(j*3+i))
    }))
  }
  coat.push([vertex(q(326,245,-12),ash)])
  loft(coat)
  line([[359,255,-26,0,umber],[381,295,24,17,ash,28],[347,324,65,16,linen,25],
    [308,354,82,13,ash,19],[274,369,54,10,linen,15],[244,392,0,0,bark]],6)
  for(const j of [0,1]){
    loft(ring(13,a=>ring(4,b=>{
      const u=sin(a),f=cos(a),r=65+6*cos(b)+4*j
      return vertex(q(311+r*u,370+10*j+6*u+6*sin(b),4+1.46*r*f),
        j?red:cord,.64+.29*f-.23*u-.39*sin(b)+.26*cos(a*12))
    })),true)
  }
  tie([[296,365,41],[333,378,78],[351,369,69],[362,376,56],[368,382,40]],7,5)
  for(const s of [-1,1])tie([[346+s*4,367,42],[353+s*3,375,71],
    [353+s*9,401,84],[356+s*17,433,88],[357+s*21,445,85]],5)

  // The three brush tips use alternating light and dark bristles.
  for(const j of [-1,0,1]){
    const x=469+j*15,y=210+j*21,z=-61+j*9
    line([[311+j*8,422,-64+j*4,0,umber],[338+j*14,397,-77+j*9,13,ochre],
      [x-29,y+54,z-11,12,umber],[x-25,y+48,z-9,12,linen],
      [x-4,y+8,z-2,6,umber],[x,y,z,7,ink],
      [x+4,y-7,z+2,10,glint],[x+11,y-24,z+5,7,wash],[x+22,y-48,z+8,0,jet]],4)
  }
  tie([[279,325,-42],[326,350,-95],[369,331,-108],[397,311,-104],
    [409,284,-15],[389,321,62],[347,376,80]],6,5)
  tie([[384,254,-65],[399,260,-98],[438,270,-92],
    [459,280,-64],[454,287,-45],[413,277,-42]],5)

  tie([[390,267,-81],[385,265,-56],[408,270,-51],[439,277,-39],[456,278,-66]],5)

  // Three fingers trail seven dark drops.
  line([[292,315,20,0,buff],[242,276,33,29,ochre],[212,247,54,25,paper],
    [179,216,75,28,cream],[177,168,86,26,buff],[153,120,95,24,cream],
    [126,92,106,20,slate],[103,97,116,16,cream,41],[76,110,124,14,paper,30],
    [55,119,128,0,sand]],6)
  for(const [x,y,z,u,w,h,X,Y,Z] of [
    [104,97,112,24,149,122,24,222,124],[108,87,124,69,174,144,68,249,151],
    [127,88,97,115,173,103,114,237,109]
  ]){
    line([[x,y,z,0,sand],[x-6,y+17,z,16,paper],[u,w,h,14,cream],
      [X,Y-30,Z,7,slate],[X,Y,Z,3,jet],[X,Y+12,Z+1,0,ink]],5)
  }
  for(const [x,y,z,path] of [
    [24,214,125,[[22,268,129,7],[35,324,128,9],[43,389,127,11]]],
    [68,241,151,[[68,335,151,11],[71,449,149,16]]],
    [114,229,109,[[116,296,111,8],[96,383,120,10]]]
  ]){
    for(const [u,w,h,r] of path){
      line([[x,y+r*.31,z,0,smoke],[x+(u-x)*.29,y+19,z,.95,jet],
        [u,w-r*2,h,1,ink],[u,w-r*.69,h,r*.65,ink],[u,w,h,r,jet],
        [u,w+r*.7,h,r*.75,ink],[u,w+r,h,0,jet]],5)
      line([[u-2,w,h-2,0,ink],[u-r*.31,w-r*.28,h+r*.86,r*.2,light],
        [u-r*.31,w-r,h+r,0,light]],3)
    }
  }
  line([[341,313,1,0,ochre],[401,349,-5,24,buff],[441,384,-16,23,cream],
    [484,415,-23,20,paper],[510,440,-25,20,slate],[529,444,-18,13,buff,22],
    [543,446,-16,0,cream]],6)
  for(const [j,[x,y,z,u,w,h]] of [[570,410,-42,618,405,-64],[579,428,-16,631,435,-25],
    [565,454,4,621,482,23],[534,478,16,552,507,52]].entries()){
    line([[500+j*4,438,-25,0,ink],[524+j*2,431+j*8,-23+6*j,8,buff],
      [x,y,z,9,paper],[x*.4+u*.6,y*.4+w*.6,z*.4+h*.6,6,wash],[u,w,h,0,jet]],4)
  }

  return finish(.996918,1,.450453)
}
