// Sniffle, Gallery 697. Tears leave the hollow eyes and travel
// upwards in beads to the silver pool overhead.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs}=Math
const sole=0x423039,strap=0x54434b,felt=0x73656c,cloth=0x989091,wool=0xb6aba1,
  string=0x685c60,bone=0xeadabc,ivory=0xffedd6,cream=0xece0d6,smoke=0xcac2c1,
  skirt=0x815766,hem=0xad7d89,flounce=0xc3919e,fold=0x573749,
  jam=0x5b4c77,cheek=0x754eab,berry=0x9783c8,jelly=0x716b99,
  mist=0xa2a5c5,fog=0x777899,steel=0x4a526e,ink=0x171225,night=0x0c0912,
  slate=0x333249,pewter=0x515774,silver=0xaeb6ce,ice=0xe1e7fb,gleam=0xfaffff

export function sniffleCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,622+.114*z-y,z).applyAxisAngle(up,-.238)
  function dry(p,n,c,i,j){
    return vertex(p,c,.79+.2*n.z-.14*n.x+.17*n.y+.18*sin(i*4.6+2.3*j))
  }
  function liquid(p,n,c,i,j){
    const key=max(0,.81*n.z-.43*n.x+.39*n.y)**21
    const edge=max(0,.54*n.z+.76*n.x+.35*n.y)**25
    return vertex(p,c,.71+.19*n.z-.11*n.x+.16*n.y+.11*cos(i+j*2.7),
      .78*key+.62*edge+.2*max(0,1-abs(n.z))**7)
  }
  const line=(rows,n=7,paint=liquid)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  const cord=(path,r,c,d,n=5)=>line(path.map(([x,y,z],i)=>
    [x,y,z,i&&i!==path.length-1?r:0,i%2?c:d]),n,dry)

  // Round felt slippers. The far toe is just leaving the ground.
  for(const s of [-1,1]){
    const near=s<0,x=near?274:341,z=near?31:-45,h=near?0:-13
    const boot=[[vertex(q(x,622+.114*z+h,z),sole)]]
    for(const [i,[r,d,k,c]] of [[31,41,0,sole],[36,45,5,strap],[39,48,12,felt],
      [39,45,28,cloth],[34,36,41,felt],[35,30,46,strap],[38,32,54,cloth],
      [35,31,61,wool],[31,28,62,felt]].entries()){
      boot.push(ring(11,(a,j)=>{
        const u=sin(a),f=cos(a),Z=z+d*f+(i<4?22:0)
        return vertex(q(x+r*u+(i<4?25*f:5*f),622+h+.114*Z-k+(i>2?5*f:0),Z),
          c,.68+.23*f-.13*u+.41*sin(3.38*i+j*2.24))
      }))
    }
    boot.push([vertex(q(x,579+h,z),sole)])
    loft(boot)
    line([[x,596+h,z,0,steel],[x,554+h,z,32,jam],[x,535+h,z,34,fog],
      [x-6*s,480,z,39,jelly],[315+s*5,441,0,0,steel]],9)
    const X=x+30*s,Y=578+h
    cord([[x,Y,z+5],[x+s*9,Y+1,z+28],[X,Y+1,z+25],
      [X+s*8,Y,z+6],[X+2*s,Y,z-19],[x,Y-1,z-35],[x-21*s,Y,z-9]],4,strap,sole)
    line([[X-9*s,Y,z+6,0,sole],[X,Y,z+21,10,cloth],[X+s*4,Y,z+25,11,bone],
      [X+s*7,Y,z+28,6,cream],[X+s*8,Y,z+28,0,strap]],8,dry)
  }

  // Layered muslin. A zigzag shawl lies over two dusky rose skirts.
  function bell(y,d,s,shawl=false){
    const rows=[[vertex(q(316,y+23,0),shawl?felt:fold)]]
    for(const [j,[k,h]] of [[.86,1],[1,1.02],[.94,.8],[.77,.46],[.57,.09],[.4,0]].entries()){
      rows.push(ring(shawl?28:24,(a,i)=>{
        const t=a-.27*h,u=sin(t),f=cos(t)
        const wave=sin(a*6+1.27),flute=cos(i*3.16)
        const r=s*k*(1+.081*wave-.062*flute)
        const jagged=shawl&&j<2?flute*10:0
        const X=315+r*u-7*h
        const Y=y+d*h-19*u+9*f+jagged+h*(6*wave-(shawl?56:0)*max(0,cos(t-.72))**10)
        const c=shawl?j===1?cream:i%2?smoke:wool:j===1?hem:j<3?i%2?skirt:flounce:i%2?fold:skirt
        return vertex(q(X,Y,r*(s===94?.81:.88)*f),c,.71+.17*f-.1*u+.19*wave-.11*flute+.16*cos(j*3.8+i*5.3))
      }))
    }
    rows.push([vertex(q(322,y+12,-10),felt)])
    loft(rows)
  }
  bell(393,141,94)
  bell(376,134,106)
  bell(332,117,124,true)

  // The hood is folded back along the left temple. Jelly lobes
  // drip out behind it, swelling once more just before the tips.
  for(const [j,[x,y,z,r]] of [[133,295,-15,15],[162,379,-37,20],
    [205,399,-67,18],[251,377,-91,19],[275,363,-95,20]].entries()){
    const X=284+j*4
    line([[X,208,-35,0,fog],[X-36,238,-55,34,jelly],[x+38,y-67,z-17,r*1.55,steel],
      [x+16,y-37,z-7,r*1.18,fog],[x,y-5,z,r,mist],[x-4,y+10,z+3,r*.81,silver],
      [x-5,y+21,z+4,0,ice]],8)
    if(j<2)line([[x-2,y,z,0,steel],[x-5,y+17,z+3,3,pewter],[x-6,y+27,z+4,1.4,ice],
      [x-7,y+36,z+6,11,mist],[x-7,y+45,z+6,9,silver],[x-7,y+51,z+7,0,ice]],6)
  }
  const veil=[[vertex(q(307,273,-104),felt)]]
  for(const [i,[k,z,c]] of [[.56,-100,smoke],[.8,-76,wool],[.94,-43,cream],
    [1,0,smoke],[.96,18,ivory],[.87,11,cloth]].entries()){
    veil.push(ring(22,(a,j)=>{
      const u=cos(a),f=sin(a),r=k*(1+.04*sin(6*a+.73))
      return vertex(q(286+134*r*u-25*f,279-106*r*f-19*u,z-34*u-17*f),c,
        .76-.19*u+.18*f+.13*cos(6*a+.6*i))
    }))
  }
  veil.push([vertex(q(298,267,-49),wool)])
  loft(veil)
  line([[165,287,-24,0,smoke],[172,293,13,17,wool],[199,320,42,18,cream],
    [248,349,66,17,smoke],[299,352,70,14,wool],[347,362,69,12,cream],
    [370,378,67,0,cloth]],7,dry)
  cord([[424,260,-28],[422,302,15],[402,335,51],[384,347,72],
    [370,373,82],[359,394,43]],13,smoke,cream,7)

  line([[257,185,-23,0,felt],[217,207,-1,11,smoke,23],
    [189,244,11,18,wool,31],[175,282,17,16,ivory,30],
    [208,325,34,19,wool,28],[261,345,63,12,cream,17],[300,347,20,0,felt]],8,dry)

  // A bone clasp with two knotted cords and tassels.
  loft(ring(12,(a,i)=>ring(5,b=>{
    const k=13+4.5*cos(b)
    return vertex(q(371+k*cos(a),386-k*sin(a),102-4.5*sin(b)),i%3?bone:ivory,.82+.29*sin(a))
  })),true)
  for(const s of [-1,1]){
    const x=375+s*10,y=419-6*s
    cord([[368+s*6,366,56],[368+s*6,373,96],[373+s*3,378,104],
      [374+s*2,390,98],[374+s*4,405,111],[x,y+6,116]],4,string,cloth)
    line([[x-4*s,y-19,104,0,string],[x,y,116,6,cloth],[x,y+5,116,4,strap],
      [x+s*3,y+18,117,10,string],[x+s*4,y+22,118,0,strap]],7,dry)
  }

  // A single pointed peak above the temple. Purple pools of colour
  // spread beneath each eye and fade around the back of the head.
  const head=[[vertex(q(312,324,-12),jam)]]
  for(const [j,[x,y,z,w,d,c]] of [[318,336,25,64,56,steel],[321,329,25,94,71,fog],
    [320,314,20,110,83,jelly],[314,286,17,116,89,mist],
    [306,255,11,113,90,fog],[300,226,6,102,82,jelly],[293,201,1,81,73,fog],
    [286,184,-5,50,49,mist],[268,177,5,27,25,jelly],[257,166,10,11,11,silver]].entries()){
    head.push(ring(22,(a,i)=>{
      const u=sin(a),f=cos(a),t=j<6?-23*u:-14*u
      const patch=j>0&&j<4&&(i===0||i===3||i===4)
      return liquid(q(x+w*u,y+t,z+d*f),v(u,(j-3)*.24,f).normalize(),
        patch?j===2?cheek:berry:c,j,i)
    }))
  }
  head.push([vertex(q(253,146,9),ice)])
  loft(head)
  for(const [x,y,z,w,h,k] of [[304,274,105,31,30,-.03],[390,249,78,25,27,-.86]]){
    const eye=[[vertex(q(x-7,y,z-45),jam)]]
    for(const [i,[r,d,c]] of [[1.24,-3,fog],[1.07,4,pewter],[.96,7,slate],[.83,6,ink]].entries()){
      eye.push(ring(12,a=>{
        const u=cos(a),f=sin(a),X=w*u*r,Y=-h*r*(f>0?f:f*.76)
        return vertex(q(x+X,y+Y-.31*X,z+d+k*X),c,.77+.22*f+.18*cos(2*a+i))
      }))
    }
    eye.push([vertex(q(x,y,z+13),night)])
    loft(eye)
    line([[-31,29,-8,0,slate],[-17,25,5,4,slate],[-6,21,10,5,ice],
      [8,17,10,5,pewter],[18,12,8,5,ice],[25,8,-6,0,slate]].map(([u,v,d,r,c])=>
      [x+u*.035*w,y+v,z+d+u*k,r,c]),5)
  }
  line([[339,314,89,0,jam],[349,305,105,3,ink],[356,295,109,3,night],
    [365,298,107,3,ink],[372,289,103,3,night],[379,296,97,3,ink],
    [387,303,81,0,slate]],5,dry)
  line([[274,212,46,0,steel],[254,238,79,13,fog],[248,266,90,11,steel],
    [243,290,93,14,mist],[246,310,95,16,silver],[253,327,88,0,ice]],8)

  line([[270,191,18,0,fog],[248,208,48,6,ice],[229,239,63,5,silver],
    [224,261,60,3,mist],[219,274,28,0,jelly]],5)

  // Hands pressed to the cheeks, the fingers tucked under the eyes.
  for(const [x,y,z,s] of [[325,335,126,-1],[401,308,105,1]]){
    line([[x-9*s,y+42,z-82,0,steel],[x+21*s,y+53,z-57,26,fog],
      [x+19*s,y+57,z-24,27,jelly],[x+8*s,y+36,z-7,21,mist],
      [x,y+14,z,17,fog],[x,y,z,22,mist],[x-9*s,y-17,z+3,0,fog]],9)
    for(let i=0;i<4;i++){
      line([[x+6*s,y+15,z-2-i,0,steel],[x+8*s,y+4-7*i,z+8,7,jelly],
        [x-2*s,y+1-7*i,z+14,8.5,mist],[x-15*s,y-2-7*i,z+11,7,jelly],
        [x-23*s,y-1-7*i,z+3,0,mist]],5)
    }
  }

  // Tilt the reflected sky in the pool. Two dents gather the flows
  // from the eyes, then a third droplet pinches off at the centre.
  const cloud=[[vertex(q(353,158,20),ice)]]
  for(const [i,[x,y,w,d,c]] of [[353,144,18,18,slate],[351,131,38,35,ice],
    [341,127,76,58,steel],[336,121,102,76,silver],[333,105,116,91,pewter],
    [331,91,122,98,ice],[332,73,119,98,silver],[333,53,105,90,steel],
    [334,35,89,77,pewter],[334,20,66,60,slate],[335,10,39,36,silver]].entries()){
    cloud.push(ring(30,(a,j)=>{
      const u=sin(a),f=cos(a),wave=sin(a*3+1.6)+.56*cos(a*5+i*.22)
      const z=17+(d+4*wave)*f,X=x+(w+4*wave)*u
      const Y=y+wave*(i<6?9:5)+f*4
      const stripe=sin(i*1.14+wave*.93-j*.42)
      const sun=max(0,-.5*u+.87*f)**18*max(0,1-abs(7-i)*.44)
      const edge=max(0,.67*u+.74*f)**22*max(0,1-abs(6-i)*.37)
      const color=stripe>.79?ice:stripe<-.75?slate:c
      return vertex(q(X,Y,z),color,.71+.37*stripe-.17*u,.87*sun+.81*edge)
    }))
  }
  cloud.push([vertex(q(331,7,9),steel)])
  loft(cloud)
  for(const path of [
    [[287,297,95],[287,288,117],[285,260,121],[278,232,118],[275,202,103],
      [284,181,92],[306,151,65],[295,107,38]],
    [[391,270,54],[404,263,81],[404,229,85],[414,204,84],[412,183,73],
      [400,167,61],[395,145,47],[415,108,21]]
  ]){
    line(path.map(([x,y,z],i)=>[x,y,z,[0,2,3,1.6,5,1.6,3,0][i],
      [steel,silver,slate,ice,pewter,silver,pewter,fog][i]]),6)
  }
  line([[350,121,2,0,slate],[355,152,24,9,ice],[355,176,39,5,steel],
    [354,198,76,2,silver],[353,207,91,7,ice],[353,217,95,0,slate]],7)

  for(const [x,y,z,r] of [[285,257,121,6],[275,201,103,8],[413,185,76,8],
    [404,231,86,5],[353,207,94,7],[291,292,117,6],[394,267,92,6]]){
    line([[x,y-r*2,z-3,0,slate],[x,y-r*.64,z,r*.83,steel],[x,y,z+3,r,silver],
      [x,y+r*.71,z+2,r*.71,ice],[x,y+r,z,0,pewter]],7)
  }

  for(const [x,y,z,s] of [[325,335,126,-1],[401,308,105,1]]){
    line([[x,y+22,z-24,0,steel],[x-15*s,y+9,z-8,9,jelly],
      [x-18*s,y,z,9,mist],[x-11*s,y-5,z+1,0,fog]],6)
  }
  line([[291,83,59,0,slate],[315,93,108,5,silver],[341,101,117,6,ice],
    [357,111,103,4,silver],[372,123,67,0,slate]],6)

  return finish(.520157,1,.346629)
}
