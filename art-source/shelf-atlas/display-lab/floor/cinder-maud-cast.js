// Cinder Maud, Gallery 696. Basalt plates separate at the joints.
// The braid cools to coal as it passes through the bronze clasp.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos}=Math
const coal=0x19141a,stone=0x362c31,ash=0x564850,smoke=0x796961,
  hide=0x422d29,earth=0x5d4033,strap=0x86634e,rim=0xab7448,
  bronze=0x9f693a,copper=0xbd8044,gold=0xf7c578,linen=0xa58a73,
  canvas=0x776051,umber=0x5b473b,thread=0xd6854b,
  crust=0x761f16,red=0xc8200a,ruby=0xf43d0b,lava=0xff7c0c,
  amber=0xffae11,lemon=0xffdc28,blaze=0xfff59c,white=0xffffeb

export function cinderMaudCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,622+.115*z-y,z).applyAxisAngle(up,.148)
  function shade(p,n,c,i,j){
    return vertex(p,c,.79+.28*n.y+.24*n.z-.17*n.x+.41*cos(i*4.23+j*3.51))
  }
  function basalt(p,n,c,i,j){
    const k=sin(3.2*i+j*2.7)+cos(j*5.7-i*2.3)
    return shade(p,n,k>1.87?lava:k>1.53?ruby:k>1.21?crust:k<-.96?coal:c,i,j)
  }
  const line=(path,n=7,paint=shade)=>sweep(path.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  function strapLine(path,r,c,d,n=5){
    line(path.map(([x,y,z],j)=>[x,y,z,j&&j<path.length-1?r:0,j%2?c:d]),n)
  }

  // Bronze toe caps, leather soles and rolled boot tops.
  for(const s of [-1,1]){
    const left=s<0,x=left?190:380,z=left?38:-75,h=left?0:-25
    const boot=[[vertex(q(x,622+.115*z+h,z),hide)]]
    for(const [j,[l,w,d,k,c]] of [[0,39,63,17,earth],[15,42,65,18,rim],
      [18,41,66,19,hide],[38,41,65,18,strap],[48,39,52,9,hide],
      [66,33,42,0,earth],[83,40,40,-5,hide],[111,38,43,-9,earth],
      [130,46,49,-13,strap],[137,47,49,-14,hide]].entries()){
      boot.push(ring(10,(a,i)=>{
        const f=cos(a),u=sin(a),flap=j>4?3*sin(j*3.5+a*2.6):0
        const Z=z+k+f*d,X=x+u*w+f*(left?14:27)-s*l*.085
        const p=q(X,622+.115*Z+h-l+flap,Z)
        const color=j>=2&&j<=4&&f>.57?j===2?bronze:j===3?copper:j===4&&i===0?gold:smoke:c
        return vertex(p,color,.78+.24*f-.13*u+.23*cos(i*2.76+j*3))
      }))
    }
    boot.push([vertex(q(x-11*s,477+h,z-14),coal)])
    loft(boot)
    line([[x,546+h,z,0,hide],[x-8*s,490+h,z,34,stone],[x-14*s,455+h,z+5,45,ash],
      [x-26*s,395+h,z+6,59,stone],[287+14*s,328,-23,0,coal]],9,basalt)
  }

  // Staggered rows of scale mail under the split apron.
  for(const [j,[x,y,z,r]] of [[170,451,73,12],[191,440,86,15],[220,447,91,16],
    [249,453,95,17],[282,459,99,18],[191,410,88,17],[221,418,100,18],
    [252,423,110,18],[283,431,114,19],[210,384,94,18],[239,389,105,19],
    [272,398,116,18],[297,380,121,17],[260,365,103,19],[289,351,108,17],
    [355,448,14,18],[384,444,10,17],[405,421,3,14]].entries()){
    line([[x-2,y-60,z-72,0,hide],[x,y-27,z-3,9,j%3?earth:strap,r],
      [x,y-13,z+3,7,j%2?bronze:rim,r*.9],[x,y+3,z,0,gold]],4)
  }
  const skirt=[[vertex(q(306,359,-9),umber)]]
  for(const [j,[y,w,d,c]] of [[403,108,83,hide],[424,142,110,earth],
    [321,106,82,canvas],[275,81,69,umber]].entries()){
    skirt.push(ring(18,(a,i)=>{
      const f=cos(a),u=sin(a),split=i>13&&j<2
      const drop=split?-22-69*(u+1):j<2?26*sin(3*a+1)+(i%2?9:-14):0
      return vertex(q(301+w*u,y+drop,-12+(split?.89:1)*d*f),
        i%3===0?earth:c,.78+.21*f-.11*u+.31*sin(i*4.33+j*2.3))
    }))
  }
  skirt.push([vertex(q(308,297,-5),earth)])
  loft(skirt)
  strapLine([[228,274,-18],[258,323,69],[299,344,95],[312,402,102],
    [314,446,92],[306,468,80]],4,thread,bronze,4)

  line([[171,406,37,0,thread],[207,370,62,10,bronze,17],
    [247,346,89,11,canvas,21],[286,319,108,10,umber,21],
    [337,293,78,8,canvas,21],[360,281,23,0,earth]],6)

  // A crisscross tunic and brass buckle with three hooked flames.
  line([[311,336,-5,0,coal],[312,289,-15,77,stone,83],
    [308,220,-17,92,stone,104],[302,159,-21,97,ash,115],
    [300,126,-8,57,stone,73],[298,81,-4,53,coal],[297,58,6,0,coal]],11,basalt)
  line([[225,140,-49,0,umber],[241,132,11,22,canvas,27],
    [269,145,64,21,linen,32],[305,184,92,20,umber,43],
    [354,206,71,22,canvas,37],[394,220,1,0,earth]],7)
  line([[370,121,-51,0,earth],[382,128,13,19,linen,27],[385,169,77,20,canvas,33],
    [349,212,104,21,umber,36],[302,232,95,22,canvas,31],[255,241,51,21,earth,24],
    [207,220,-7,0,hide]],7)
  const belt=[[vertex(q(307,276,-7),hide)]]
  for(const [y,d,c] of [[285,83,bronze],[277,87,earth],[254,83,bronze]]){
    belt.push(ring(18,(a,i)=>{
      const f=cos(a)
      return vertex(q(314+(d+12)*sin(a),y+13*f,d*f),i%2?c:strap,.72+.28*f+.24*sin(i*4))
    }))
  }
  belt.push([vertex(q(312,251,-5),bronze)])
  loft(belt)
  for(const i of [-1,0,1]){
    line([[355+i*4,283,47,0,hide],[354+i*14,288,87,9,bronze],
      [359+i*20,278,100,7,copper],[364+i*17,257+10*i*i,102,5,gold],
      [369+i*22,235+13*i*i,97,0,gold]],5)
  }

  for(const [x,y,z] of [[282,269,78],[315,279,89],[392,272,60],[404,262,31]]){
    strapLine([[x-10,y-10,z-20],[x-11,y-12,z],[x-10,y+11,z+1],[x+11,y+12,z+1],
      [x+11,y-10,z],[x+2,y-11,z-1],[x-3,y-13,z-15]],3,gold,bronze,4)
  }
  strapLine([[231,113,-21],[262,136,-97],[303,184,-121],[342,215,-100],
    [378,246,-53],[393,277,-14]],18,umber,canvas,6)
  strapLine([[381,132,-19],[345,147,-105],[304,189,-107],[263,224,-100],
    [232,244,-46],[251,277,-1]],17,earth,canvas,6)

  // Flexed arms and stacks of frayed hand wraps.
  line([[276,154,-5,0,coal],[208,167,-2,49,ash],[165,184,1,39,stone],
    [133,215,10,36,stone],[149,243,40,34,ash],[191,289,67,0,coal]],10,basalt)
  line([[344,149,-26,0,coal],[401,159,-34,48,stone],[444,177,-31,43,ash],
    [476,182,-3,36,stone],[502,155,26,35,ash],[501,112,38,0,stone]],9,basalt)
  for(const path of [
    [[123,213,14],[137,228,21],[144,238,35],[152,243,43],[162,258,52],
      [169,265,60],[181,272,66],[191,279,69],[204,286,72]],
    [[486,189,12],[492,168,23],[493,158,30],[500,146,34],[502,136,43],
      [502,120,49],[499,108,52],[497,98,55],[494,80,58]]
  ])line(path.map(([x,y,z],i)=>[x,y,z,[0,43,38,40,35,38,33,36,0][i],i%2?canvas:umber]),8)
  for(const [j,[x,y,z]] of [[251,317,104],[270,299,111],[267,277,109],[252,262,95]].entries()){
    line([[181,280,68+j*4,0,coal],[207,287-j*4,82,19,stone],
      [227,289-j*8,104,14,ash],[x-6,y-8,z,10,lava],[x,y,z,0,lemon]],6)
  }
  line([[500,118,41,0,coal],[501,91,59,31,ruby],[491,66,67,38,amber],
    [483,41,69,27,lemon],[479,24,67,0,blaze]],9)
  for(let j=0;j<4;j++){
    const y=42+13*j
    line([[495,y+9,61,0,ruby],[493,y-3,85,14,lava],[466,y+4,99,11,blaze],
      [458,y+11,83,0,white]],5)
  }
  line([[482,88,66,0,lava],[464,78,85,16,lemon],[451,60,83,12,blaze],[454,46,77,0,white]],6)
  for(let j=0;j<6;j++){
    const y=116+j*38,z=99+j*4,c=[blaze,lemon,amber,lava,red,crust][j]
    line([[477,y-45,z-6,0,red],[478,y-27,z-2,1,c],[477,y-3,z,6,c],
      [478,y+3,z,5,c],[478,y+7,z,0,crust]],5)
  }

  // The fractures run over the rock shoulders and beneath the mail.
  for(const path of [
    [[234,124,-8],[220,138,33],[209,162,54],[185,174,52],[166,162,9]],
    [[188,169,8],[177,193,45],[162,210,43],[148,216,52],[133,251,25]],
    [[317,119,19],[310,136,81],[334,152,90],[348,169,77],[353,191,51]],
    [[390,133,-26],[400,153,24],[427,163,21],[435,184,20],[426,218,0]],
    [[507,165,24],[485,185,53],[480,203,43],[458,205,23],[436,188,-25]],
    [[192,411,34],[194,442,91],[221,460,96],[239,466,73],[240,489,38]],
    [[371,402,-69],[365,437,-8],[387,450,-12],[400,466,-15],[419,459,-64]],
    [[286,143,-77],[308,150,-115],[319,131,-95],[331,112,-56]],
    [[112,247,-82],[93,222,-64],[107,175,-80],[127,130,-74],[156,96,-69],
      [182,70,-59],[235,30,-44],[283,19,-22]]
  ])strapLine(path,3.8,ruby,lava,4)

  // Ridged basalt helm and two wedge-shaped slits of white heat.
  const head=[[vertex(q(309,96,2),coal)]]
  for(const [j,[x,y,w,d,c]] of [[312,107,65,54,stone],[311,93,75,59,ash],
    [304,69,70,59,stone],[297,45,67,65,coal],[289,25,74,62,stone],
    [287,11,61,51,ash]].entries()){
    head.push(ring(10,(a,i)=>{
      const f=cos(a),u=sin(a),k=i%2?.92:1.06
      return vertex(q(x+w*u*k,y-12*u+5*cos(a*3+j*.38),d*f*k),i===6?coal:i===2&&j===0?crust:c,
        .67+.23*f-.12*u+.36*sin(i*3.1+j*5.12))
    }))
  }
  head.push([vertex(q(287,10,1),coal)])
  loft(head)
  for(const [x,y,z,s] of [[270,64,56,-1],[340,51,56,1]]){
    line([[x-33*s,y-2,z-15,0,red],[x-9*s,y,z+7,7,ruby,9],
      [x+8*s,y-5,z+6,9,lemon,7],[x+25*s,y-16,z-8,0,red]],6,
    (p,n,c,i,j)=>vertex(p,j===0?white:c))
    line([[309+s*3,61,72,0,coal],[308+17*s,37,62,15,stone,21],
      [299+52*s,28,29,36,ash,21],[286+81*s,35+13*(s<0),-21,0,coal]],7)
  }
  line([[303,20,4,0,red],[307,33,59,5,lava],[313,58,73,5,lemon],
    [318,76,67,0,lava]],5)
  line([[251,66,16,0,ruby],[261,84,48,7,lava,7],[294,89,61,9,blaze,8],
    [328,81,58,8,lemon,9],[351,69,45,6,lava],[360,51,22,0,ruby]],6,
  (p,n,c)=>vertex(p,c))
  for(const [x,y,z] of [[302,82,70],[327,77,69],[344,70,56]]){
    line([[x-7,y-14,z-12,0,stone],[x-3,y-7,z,8,ash],
      [x+1,y+8,z+2,7,stone],[x+4,y+11,z-12,0,coal]],4)
  }

  // A rope of molten hair falls behind the elbow. Alternate the
  // bright seams as the two dark strands twist around the core.
  const plait=[[272,20,-28],[216,32,-66],[183,49,-89],[163,79,-97],
    [134,106,-102],[114,143,-103],[101,173,-101],[94,205,-91],
    [93,241,-83],[97,273,-73],[102,319,-67],[103,358,-60],[105,393,-51],[109,438,-41]]
  for(const s of [-1,1]){
    line(plait.map(([x,y,z],i)=>{
      const radius=!i||i===13?0:[24,24,26,21,20,17,17,17,15,13,12,11,12][i]
      const c=i<4?lava:i<7?red:i<9?crust:stone
      return [x+s*11*cos(i*2.46),y+s*8*sin(i*2.46),z+s*12*sin(i*2.46),radius,c]
    }),7,(p,n,c,i,j)=>shade(p,n,j%3===2?i<7?lemon:i<10?ruby:coal:j===3?i<6?amber:stone:c,i,j))
  }
  line([[104,321,-71,0,hide],[105,346,-66,26,bronze],[106,351,-64,26,gold],
    [106,359,-62,26,earth],[109,371,-57,0,coal]],8)

  return finish(.777245,1,.454482)
}
