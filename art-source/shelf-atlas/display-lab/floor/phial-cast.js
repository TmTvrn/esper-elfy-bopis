// Phial, Gallery 483. A cane of vermilion runs through the blue
// glass. It reappears in both heels and both bent arms.
import {v,up,ring,sculpt} from './cast-loft.js'

const {cos,sin,abs,max}=Math
const ice=0xbaffff,foam=0x7cdde6,teal=0x479597,water=0x477379,
  deep=0x19404c,sea=0x225c6a,pearl=0xf6ffff,spark=0xffaf96,
  flame=0xff5544,ember=0xb0574c,hot=0xff790a,orange=0xf93508,
  gold=0xffc51a,lemon=0xffee60,wine=0xd52408,soot=0x332834,
  coal=0x25212a,ash=0x777077,wool=0x655e68,cord=0x9d9194,
  leather=0x8b4c34,copper=0xc4723e,hide=0x623320,iron=0x413947,
  silver=0xd8ccd0,ink=0x1b1722

export function phialCast(){
  const {loft,vertex,stitch,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,603+.145*z-y,z).applyAxisAngle(up,-.355)
  const face=v(0,0,1).applyAxisAngle(up,-.355)
  const line=(path,n=7,paint)=>sweep(path.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,face,paint)
  function polish(p,n,c,i,j){
    return vertex(p,c,.64+.19*n.y-.2*n.x+.16*n.z+.22*cos(j*3.54),
      .47*max(0,.77*n.z+.48*n.y-.42*n.x)**10)
  }
  function glass(path,n){
    loft(path.map(([x,y,z,w,d,r=0,slant=0],i)=>{
      if(!w)return [vertex(q(x,y,z),i?ice:sea)]
      return ring(n,(a,j)=>{
        const b=a+r-.115*sin(2*a)
        const f=cos(b),u=sin(b)
        const edge=abs(f)<.28
        const glint=(j===n-2&&i%4===0)||(edge&&i%5===1)
        const ribbon=j===0||j===n/2
        const c=glint?pearl:ribbon?(i%3?flame:spark):
          j===1||j===n/2+1?i%3===1?ember:water:edge?ice:abs(f)<.61?sea:i%3?water:teal
        return vertex(q(x+w*u,y+slant*u,z+d*f),c,
          .9+.22*cos(j*3.3+i*2.5)-.07*u,edge?.096:ribbon?.048:0)
      })
    }))
  }
  glass([[228,148,-6],[215,144,-5,18,17,-.12,-6],
    [205,137,-4,42,35,.11,-16],[200,124,-2,61,52,.37,-23],
    [196,106,0,73,63,.44,-22],[195,83,0,79,67,.23,-25],
    [195,62,0,77,66,-.08,-24],[195,42,0,72,60,-.36,-23],
    [197,26,0,56,49,-.44,-16],[200,16,0,38,34,-.23,-10],
    [201,10,0,20,17,.18,-4],[203,7,0]],20)

  // Two sloped eyeglasses catch the reflection of the furnace.
  for(const s of [-1,1]){
    const left=s<0,x=left?174:245,y=left?99:61,z=left?65:50
    const point=(u,h,d)=>q(x+u,y-h+(left?.08:-.6)*u,
      z+d+(left?.28:-.66)*u+(left?.25:-.17)*h)
    const rows=[[vertex(point(0,0,-38),deep)]]
    for(const [i,[r,d,c]] of [[1,-9,deep],[.97,2,sea],[.91,6,ice],
      [.83,6,deep],[.61,7,sea]].entries()){
      rows.push(ring(14,(a,j)=>{
        const u=cos(a),h=sin(a)
        const tint=i===2?j===5||j===6?pearl:h>.17?deep:ice:
          i>=3?j===5?pearl:h<-.22?foam:ink:c
        return vertex(point((left?34:24)*r*u,24*r*h-6*max(0,h),d),tint)
      }))
    }
    rows.push([vertex(point(0,0,9),sea)])
    loft(rows)
  }
  glass([[242,424,1],[236,414,3,38,37,.42],[235,390,3,60,51,.77],
    [236,367,0,55,49,.45],[238,345,-5,43,40,-.26],[242,316,-4,29,30,-.4],
    [239,290,-1,33,34,.17],[235,268,0,50,45,.43],[235,244,0,65,51,-.1],
    [241,222,0,56,44,-.44],[242,205,0,27,23,.28],[238,183,-2,20,19,.49],
    [229,164,-2,18,17,-.17],[218,141,-2,22,20,-.14],[213,110,-2]],14)

  // Round soles, flat only where they touch the bench.
  for(const s of [-1,1]){
    const near=s<0,x=near?113:252,z=near?135:-123
    const shoe=[[vertex(q(x,603+.145*z,z),sea)]]
    for(const [i,[h,w,d,b]] of [[0,28,30,-.47],[6,40,41,-.14],
      [22,46,52,.27],[38,40,43,.49],[49,26,30,.36],[55,15,19,-.23]].entries()){
      shoe.push(ring(14,(a,j)=>{
        const t=a+b-.12*sin(2*a),u=sin(t),f=cos(t),zz=z+d*f
        const c=abs(f)<.2?ice:(i===3&&j===12||i===4&&j===1)?pearl:
          j%7===0?flame:j%7===1&&i===3?ember:i===1?foam:f>.63?teal:deep
        return vertex(q(x+w*u+s*13*f-s*h*.19,603+.145*zz-h,zz),
          c,.95-.24*u+.19*sin(i*2.7+j*5.7))
      }))
    }
    shoe.push([vertex(q(x-s*12,534+.145*z,z),foam)])
    loft(shoe)
    glass(near?[[123,612,133],[127,585,127,18,20,.25],
      [136,553,116,12,14,-.52],[152,516,99,14,15,-.21],
      [171,478,84,18,18,.57],[194,440,54,24,21,-.46],
      [219,407,21,32,26,-.29],[223,370,4]]:
      [[239,568,-123],[238,540,-120,19,18,-.33],
        [243,516,-110,13,12,.5],[250,488,-94,12,13,-.35],
        [255,459,-71,15,16,-.24],[261,429,-47,20,20,.64],
        [264,402,-23,25,23,.21],[262,372,2]],10)
  }
  function arm(path){
    line(path.map(([x,y,z,r])=>[x,y,z,r,teal]),10,(p,n,c,i,j)=>
      vertex(p,(j+(i%3))%5===1?spark:abs(n.dot(face))<.36?ice:
        j===2?deep:c,.86+.24*n.y+.18*cos(j*2.43+i),i%3===1&&j===9?.49:0))
  }
  arm([[214,237,6],[171,256,8,20],[138,269,13,15],[115,282,15,12],
    [106,298,18,12],[127,316,29,13],[153,341,49,12],[171,358,65]])
  arm([[262,224,0],[297,231,-2,17],[322,238,7,13],[336,239,13,13],
    [345,228,21,13],[364,187,40,12],[376,158,55]])

  // The cape is lined. The fold ridges on the outside follow the
  // inside seams to little scorched points at the hem.
  const cape=[]
  for(const [i,[t,d,w,y]] of [[1,135,173,429],[.91,125,165,385],
    [.59,120,147,325],[.33,84,119,248],[.12,52,77,206],[0,38,38,185]].entries()){
    const row=[]
    for(let j=0;j<42;j++){
      const outer=j>20,k=outer?41-j:j,a=k/20,u=a*2-1
      const fold=sin(4.17*k)*t
      const edge=k===0||k===20
      const x=237-25*t+(w+fold*7)*u
      const h=y-32*t*u+(i===0?14*sin(5.2*k)+(k%3?3:-10):0)+10*fold
      const z=-d+(d+22-64*t)*u*u+17*fold-(outer?10:0)
      row.push(vertex(q(x,h,z),!i?edge?coal:k%2?hide:copper:outer?wool:soot,
        .68+.28*fold+.18*cos(i+k*3.4)))
    }
    cape.push(row)
  }
  loft(cape)
  for(const row of [cape[0],cape.at(-1)]){
    const a=row.slice(0,21),b=row.slice(21).reverse()
    if(row===cape[0])stitch(b,a)
    else stitch(a,b)
  }
  // High rolled cowl, fastened diagonally with an iron pin.
  const cloak=[[vertex(q(229,258,1),soot)]]
  for(const [i,[x,y,w,d,tilt]] of [[213,247,111,57,-31],
    [219,231,102,66,-26],[235,211,67,63,-13],[233,198,51,58,-3],
    [233,185,53,54,-8],[233,178,44,46,-8],[233,184,32,30,-7]].entries()){
    cloak.push(ring(16,(a,j)=>{
      const u=sin(a),f=cos(a),b=cos(5*a+i*.42)
      return vertex(q(x+(w+5*b)*u,y+tilt*u+7*f+4*b,(d+5*b)*f),
        i===5?cord:i===6?soot:i%2?ash:wool,.64-.21*u+.28*b+.13*cos(j*3.26+i))
    }))
  }
  cloak.push([vertex(q(236,217,1),ink)])
  loft(cloak)
  line([[271,203,37,0,coal],[271,204,55,4,cord],[231,216,71,5,silver],
    [225,218,72,9,iron],[218,220,74,0,ash]],7,polish)

  // Three blown samples slide through the separate leather loops.
  line([[194,368,6,0,hide],[196,354,17,7,hide,15],
    [220,336,46,9,leather,17],[268,316,49,10,hide,21],
    [282,266,39,7,copper,13],[285,228,15,8,leather,14],[264,211,-5,0,hide]],8)
  for(const [i,c] of [0xe00010,0x0467ed,0xfcb200].entries()){
    const x=248+i*18,y=323+i*3,z=65-i*4
    const rod=[[vertex(q(x-13,y+54,z),c)]]
    for(const [h,r,m] of [[51,6,c],[48,7,c],[12,7,c],[10,10,hide],
      [-10,10,leather],[-12,7,c],[-47,7,c],[-50,6,c]]){
      rod.push(ring(7,(a,j)=>vertex(q(x-.27*h+r*sin(a),y+h,z+(m===c?r:13)*cos(a)),
        j===6&&m===c?i===0?spark:i===1?foam:lemon:m,.81-.44*sin(a)+.15*cos(a))))
    }
    rod.push([vertex(q(x+14,y-52,z),silver)])
    loft(rod)
  }

  // The mouth is flared to receive the blowpipe.
  line([[226,113,16,0,deep],[238,123,32,17,sea],
    [245,128,43,13,ice],[249,128,48,8,deep],[247,128,54,0,ink]],9)
  const pipe=[[vertex(q(240,129,49),ink)]]
  for(const [i,[x,y,z,r,c]] of [[246,128,50,5,iron],[407,104,88,7,iron],
    [496,90,113,8,iron],[513,88,118,9,ash],[526,86,121,14,wine],
    [543,82,125,22,orange],[565,78,130,34,hot],[585,74,135,39,hot],
    [606,71,140,34,orange],[621,68,144,20,wine]].entries()){
    pipe.push(ring(12,(a,j)=>{
      const f=cos(a),u=sin(a),fire=i>=4
      return vertex(q(x+.08*r*u,y+r*u,z+r*f),fire?
        (i===7||i===8)&&j===10?pearl:j===2||j===3?lemon:j===4||j===1?gold:j===0?hot:j===9?wine:j===11?orange:c:
        j===10?silver:j===11?ash:c,fire?1+.19*u-.24*f:.79+.3*f)
    }))
  }
  pipe.push([vertex(q(626,67,146),hot)])
  loft(pipe)
  for(const raised of [true,false]){
    const grip=raised?[[369,169,53,0,iron],[376,148,65,11,iron],
      [377,123,85,12,coal],[382,104,99,10,iron],[395,93,98,9,iron],
      [410,89,96,7,ash],[430,96,91,0,iron]]:
      [[142,343,56,0,iron],[162,354,67,13,iron],[174,357,75,11,coal],
        [190,359,76,10,iron],[201,370,76,8,iron],[210,397,79,0,iron]]
    const other=raised?[[374,151,65,0,iron],[382,133,75,12,iron],
      [401,124,76,10,iron],[417,111,81,8,iron],[422,92,79,0,iron]]:
      [[165,350,67,0,iron],[167,366,76,11,iron],[168,386,78,9,iron],
        [181,400,79,7,iron],[200,411,80,0,iron]]
    line(grip,7,polish)
    line(other,7,polish)
    line(raised?[[356,204,30,0,coal],[362,190,39,16,ash],[364,184,43,17,cord],
      [366,179,46,14,wool],[369,172,50,18,cord],[373,162,57,15,wool],
      [375,151,62,17,cord],[377,139,67,0,ash]]:
      [[122,308,26,0,coal],[134,329,35,18,ash],[139,333,40,19,cord],
        [145,338,48,15,wool],[151,344,53,18,cord],[158,350,61,16,ash],
        [165,354,67,18,cord],[180,360,72,0,wool]],8)
  }
  // Sharp highlights mark the curved surface over the ribbon.
  for(const [x,y,z,w,dx,dy,dz] of [
    [139,53,26,3.6,10,-12,4],[146,61,43,2.4,1,-3,0],
    [200,57,63,2,2,-2,0],[219,25,48,2.7,3,-2,-1],
    [154,91,68,4.6,9,-1,3],[187,111,73,3,7,-4,1],
    [241,52,58,3.2,8,-6,-6],[229,64,66,1.9,1,-2,-1],
    [128,78,27,2,0,-7,-3],[198,132,40,2.5,6,-1,1],
    [214,384,46,3.1,1,-4,0],[94,586,170,3.5,10,-5,2],
    [129,591,172,2.2,5,-3,-4],[228,547,-97,2.9,6,0,1],
    [583,48,159,3.5,12,3,6],[610,61,170,2.2,0,5,1],
    [609,83,171,1.8,2,-3,0],[111,293,27,2,0,5,0]
  ]){
    const d=Math.hypot(dx,dy)
    loft([[vertex(q(x,y,z-8),water)],ring(4,a=>
      vertex(q(x+dx*cos(a)+w*dy/d*sin(a),y+dy*cos(a)-w*dx/d*sin(a),
        z+dz*cos(a)+1),pearl)),[vertex(q(x,y,z+3),pearl)]])
  }
  return finish(.963713,1,.706687)
}
