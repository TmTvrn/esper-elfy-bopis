// Foxfire, Gallery 750. Rings of bracket fungus rise through the
// moss. Three fine filaments carry blue spores past the open hand.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs}=Math
const ash=0x978f89,clay=0xb7a597,cream=0xdec7ac,pale=0xe9d7bf,
  bone=0xffefcd,coal=0x231e20,night=0x121517,silt=0x524744,
  bark=0x64432d,wood=0x785e4a,root=0x402b23,lobe=0x896851,husk=0x342820,
  rope=0xa07b54,cord=0xc39e6b,lichen=0x717126,leaf=0x97903c,
  peat=0x343a15,moss=0x505a20,deep=0x1c4646,teal=0x497678,
  skin=0x98b7b1,blue=0x749799,mint=0x67f1d8,sea=0x47b8b1,
  glow=0x36fff6,sky=0xadfffb,frost=0xc5dfd7,iris=0x005c64,ink=0x041720

export function foxfireCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,611-y+.105*z,z).applyAxisAngle(up,.317)
  function shade(p,n,c,i,j){
    return vertex(p,c,.74+.22*n.z+.18*n.y-.17*n.x+.19*cos(i*3.43+j*2.46))
  }
  const line=(rows,n=7)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,shade)
  function string(path,r,c,d=c,n=5){
    line(path.map(([x,y,z],i)=>[x,y,z,i&&i<path.length-1?r:0,i%2?c:d]),n)
  }
  function disc(x,y,z,r,c,d){
    line([[x-5,y,z-15,0,husk],[x,y,z-r*.33,r,c],[x,y,z,r*.9,d],
      [x+1,y-1,z+3,0,c]],7)
  }

  // Two bent knees. Strips of bark run round each calf; the far sandal
  // has just lifted, leaving the near sole flat on its stand.
  for(const [x,y,z,h] of [[103,564,105,0],[253,526,-83,-33]]){
    const X=x+51,Y=y-162,hip=h?108:0,step=h?h-9:9
    line([[X-26,Y-68,z-34+hip*.39,0,husk],[X-20,Y-39,z-25+hip*.73,51,peat],
      [X-9,Y-5,z-9+hip,57,moss],[X,Y+17,z+hip,48,lichen],
      [X,Y+34,z+7+hip,28,peat],[X-7,Y+41,z+hip,0,moss]],11,(p,n,c,i,j)=>
      shade(p,n,j%4===0&&i%2?leaf:j%2===0?peat:c,i,j))
    line([[X,Y+8,z-4+hip,0,teal],[X,Y+28,z+8+hip,21,skin],[X-13,Y+51,z+10+hip*.8,19,blue],
      [X-28,Y+66,z+6+hip*.49,17,skin],[X-31,Y+87,z+hip*.30,0,blue]],8)
    const wraps=[[vertex(q(x,y+14,z),root)]]
    for(let j=0;j<10;j++){
      const r=j%2===0?18:23
      wraps.push(ring(7,(a,i)=>{
        const k=j*9.5
        return vertex(q(x+.39*k+r*sin(a),y-k+7*sin(a),
          z+.93*r*cos(a)+hip*j*.047),j%2?i%2?wood:rope:silt,.7+.24*cos(a)-.17*sin(a))
      }))
    }
    wraps.push([vertex(q(X-3,Y+43,z-3+hip*.51),root)])
    loft(wraps)
    const sole=[[vertex(q(x+6,611+h+.105*(z+29),z+29),husk)]]
    for(const [l,r,d,c] of [[0,45,49,husk],[8,49,60,rope],[16,49,59,bark]]){
      sole.push(ring(12,(a,j)=>{
        const f=cos(a),u=sin(a),Z=z+29+d*f
        return vertex(q(x+8+r*u+f*24,611+h+.105*Z-l,Z),
          j%3?c:wood,.84+.19*f-.15*u)
      }))
    }
    sole.push([vertex(q(x+8,585+h,z+26),root)])
    loft(sole)
    line([[x-6,y-24,z-10,0,root],[x,y,z,22,teal],[x+5,y+18,z+21,25,blue],
      [x+16,590+step,z+51,15,skin,26],[x+17,596+step,z+63,0,skin]],9)
    for(const t of [-1,0,1]){
      const X=x+25+20*t
      line([[X-17,577+step,z+27,0,blue],[X-9,589+step,z+41,13,blue],
        [X+1,595+step,z+63,11,skin],[X+11,600+step,z+76,8,frost],
        [X+17,603+step,z+82,0,skin]],6)
    }
    string([[x-28,601+step,z+41],[x-18,591+step,z+49],[x-4,578+step,z+53],
      [x+23,575+step,z+50],[x+45,584+step,z+44],[x+54,605+step,z+33]],6,bark,rope,6)
    string([[x-11,600+step,z+57],[x-1,590+step,z+61],[x+21,580+step,z+62],
      [x+44,587+step,z+58],[x+54,601+step,z+54]],5,rope,cord)
    string([[x-15,y+16,z-4],[x-24,y-8,z+6],[x-13,y-18,z+20],[x+7,y-17,z+22],
      [x+26,y-8,z+8],[x+15,y+14,z-8]],5,cream,cord)
    disc(x+2,y-14,z+22,11,cream,bone)
    for(const t of [-1,1])disc(x+2+4*t,y-15,z+25,3,root,night)
    for(let j=0;j<3;j++){
      string([[x-7+j,y-7,z-4],[x-23,y+4+j*3,z-j*6],[x-44,y+16+j*7,z-15],
        [x-61,y+19+j*9,z-22],[x-78+j*5,y+36+j*9,z-25]],1.6,skin,frost,4)
    }
  }

  // Shingles of bark. The lower edge is a staggered skirt of long
  // slivers over the mossy trousers, with a smaller overlapping capelet.
  function cape(x,y,z,w,h,d){
    const rows=[[vertex(q(x,y+h*.69,z),husk)]]
    for(const [i,[l,k,c]] of [[.91,.84,husk],[1,1,bark],[.84,.95,wood],
      [.56,.81,bark],[.3,.71,lobe],[.15,.64,husk],[0,.47,root]].entries()){
      rows.push(ring(24,(a,j)=>{
        const u=sin(a),f=cos(a),rib=sin(a*9+i*.18),r=k+.056*rib
        const drop=i<3?l*(24*sin(5*a)+(j%2?28:-21)+11*u):0
        const color=j%7===1?moss:j%5===0?root:(j+i)%5===3?silt:c
        return vertex(q(x+w*r*u+i*2,y+h*l+drop-28*f,z+d*r*f),
          color,.73+.2*f+.24*rib-.13*u+.15*sin(j*2.2+i*3.45))
      }))
    }
    rows.push([vertex(q(x+16,y+12,z),husk)])
    loft(rows)
  }
  cape(192,167,-3,154,190,109)
  cape(179,158,-8,158,149,116)
  for(const [i,[x,y,z]] of [[128,193,79],[112,220,88],[102,257,95],
    [86,287,99],[55,324,83],[38,355,55],[192,241,120],[272,299,84],
    [300,336,-9],[252,336,-96],[91,293,-108],[180,286,-111]].entries()){
    line([[x+23,y-60,z*.64,0,root],[x+8,y-26,.9*z,12,i%3?wood:peat,25],
      [x,y,z,12,i%2?wood:bark,22],[x-9,y+28,z+4,9,i%3?root:moss,15],
      [x-23,y+62,z-2,0,i%3?husk:lichen]],6)
  }

  for(const [x,y,z] of [[65,240,91],[156,293,101],[222,290,119],[299,302,65]]){
    string([[x+19,y-38,z-17],[x+11,y-18,z-2],[x-3,y+5,z+5],
      [x-8,y+37,z+3],[x-14,y+53,z-21]],3,peat,lichen,4)
  }

  // Buttoned placket, olive cross laces and the little acorn purse.
  for(const [i,[x,y,z]] of [[158,190,85],[141,222,94],[131,254,103],[120,285,109]].entries()){
    disc(x,y,z,14,rope,cream)
    disc(x+2,y,z+3,4,husk,coal)
    string([[x-6,y+4,z-12],[x+3,y,z+7],[x+10,y+12,z+9],
      [x+26,y+26,z+7],[x+41,y+21,z-23]],3,moss,i%2?leaf:lichen)
  }
  string([[178,169,29],[174,190,76],[183,232,107],[201,288,127],
    [213,340,139],[243,294,123],[274,234,79],[286,183,22],[265,139,-16]],4,rope,lichen,6)
  line([[214,321,128,0,root],[212,344,136,19,wood],[209,350,142,23,cream],
    [206,356,144,21,rope],[202,361,144,19,pale],[199,379,145,17,clay],
    [198,391,147,12,cream],[195,402,145,0,bark]],10)

  // One hand dangles almost at the ankle. The other is held palm up.
  line([[137,248,23,0,teal],[118,283,65,23,blue],[96,336,89,20,skin],
    [83,378,91,13,blue],[67,421,90,12,skin],[58,444,89,18,blue,24],
    [53,460,90,11,skin,24],[47,473,90,0,teal]],9)
  for(const [x,y,z] of [[27,495,89],[46,513,101],[71,490,96]]){
    line([[52,431,74+x*.036,0,blue],[x+9,455,82,10,skin],[x+1,y-23,z-5,8,blue],
      [x-1,y-8,z,6,sea],[x,y,z+6,0,mint]],6)
  }
  line([[250,222,-20,0,deep],[284,238,-7,18,blue],[304,267,8,17,skin],
    [325,292,17,17,skin],[345,266,27,13,blue],[363,240,37,13,skin],
    [383,234,45,19,sea],[407,242,56,14,mint],[420,246,59,0,sea]],8)
  for(const [x,y,z] of [[444,218,47],[464,238,60],[444,254,81]]){
    line([[379,232,41+y*.031,0,blue],[398,242,52,11,skin],
      [416,y+12,z-3,10,sea],[x-13,y+7,z,9,mint],[x,y,z+2,0,glow]],7)
  }

  // A folded cowl rises into the narrow stalk below the glowing gills.
  line([[221,245,5,0,root],[225,213,5,41,blue],[231,171,0,45,teal],
    [239,145,-3,50,mint],[252,122,-9,69,sea],[273,85,-12,0,teal]],10)
  for(const y of [188,208]){
    loft(ring(13,(a,j)=>ring(6,b=>{
      const u=sin(a),f=cos(a),r=66+14*cos(b)
      return vertex(q(224+u*r,y+18*f+13*sin(b),r*f+5),j%4===0?peat:bark,
        .85+.22*sin(b)-.17*u+.22*cos(a*7))
    })),true)
  }
  const cap=[[vertex(q(245,130,0),teal)]]
  for(const [i,[x,y,w,d,c]] of [[243,151,45,51,deep],[246,149,63,73,mint],
    [263,137,111,119,teal],[280,114,173,165,mint],[289,101,203,178,sea],
    [291,95,209,183,skin],[290,89,208,184,clay],[289,83,201,180,ash],
    [286,76,194,171,silt],[283,68,184,159,ash],[280,61,165,140,silt],
    [274,51,144,121,ash],[268,43,123,104,silt],[260,34,105,85,ash],
    [253,28,81,64,silt],[250,19,51,42,bark]].entries()){
    cap.push(ring(38,(a,j)=>{
      const u=sin(a),f=cos(a),k=5*sin(7*a)+3*sin(11*a+i*.26)
      const gill=i<5?(j%2?5:-3):0
      const p=q(x+(w+k)*u,y+.212*w*u+.235*d*f+k+gill,(d+k)*f)
      const color=i<4?j%2?glow:teal:i>8&&j%13===3?moss:c
      return vertex(p,color,.82-.15*u+.12*f+.16*sin(4.8*j+2.1*i))
    }))
  }
  cap.push([vertex(q(246,17,-2),husk)])
  loft(cap)
  for(const [i,[x,y,z]] of [[172,40,62],[221,22,12],[269,27,33],[339,49,-11],
    [408,64,-42],[140,52,39],[307,47,75],[172,6,-42],[250,22,-75]].entries()){
    line([[x-32,y+13,z-12,0,peat],[x-16,y+1,z-4,9,i%3?moss:bark],
      [x,y,z,13,i%2?lichen:peat],[x+19,y+3,z+3,8,i%2?moss:wood],
      [x+46,y+18,z+15,0,leaf]],6)
  }
  for(let j=0;j<10;j++){
    const a=-1.62+.13*j,u=sin(a),f=cos(a)
    const x=289+190*u,y=103+40*u+38*f,z=168*f
    string([[x+3,y-18,z-9],[x,y,z],[x-3,y+19,z+2],[x-9,y+37+3*j,z+4],
      [x-18+5*sin(j),y+97+22*cos(j),z-8]],1.2,teal,skin,3)
  }

  // A shy smile peers out of the rim.
  line([[299,137,108,0,teal],[320,142,135,28,blue],[349,151,141,29,skin],
    [373,153,137,26,skin],[393,141,117,23,teal],[426,126,73,0,sea]],8)
  for(const [x,y,z] of [[314,125,179],[401,141,158]]){
    line([[x,y,z-31,0,teal],[x,y,z-7,11,silt],[x,y,z,10,deep],
      [x,y,z+4,8,night],[x,y,z+6,4,iris],[x,y-1,z+8,0,glow]],9)
  }
  for(const [x,y,z] of [[353,125,163],[366,127,160],[379,131,158]])disc(x,y,z,3,deep,ink)
  line([[329,144,146,0,teal],[343,151,165,3,deep],
    [356,157,172,5,night],[366,160,170,5,iris],
    [381,156,157,3,deep],[394,148,136,0,teal]],6)

  // Each black centre sits in a pale halo. The three threads fan out
  // into different depths, leaving space between the streams.
  for(const [j,path] of [
    [[385,191,171,2],[408,201,181,2],[431,202,191,2],
      [460,207,198,3],[488,211,204,3],[521,221,208,4],[545,225,215,5]],
    [[376,188,163,2],[393,200,184,2],[420,212,195,2],
      [473,225,213,4],[493,230,226,3],[517,236,241,5],
      [571,247,260,6],[612,274,276,8]],
    [[366,173,158,2],[378,196,178,2],[405,208,194,2],[441,219,217,3],
      [485,253,253,6],[511,288,270,9],[560,309,287,10],[607,330,307,12]]
  ].entries()){
    string([[352+j*5,148,142],...path,
      [path.at(-1)[0]+3,path.at(-1)[1]+2,path.at(-1)[2]+3]],.86,teal,blue,4)
    for(const [x,y,z,r] of path){
      line([[x,y,z-r,0,iris],[x,y,z,r*1.16,sky],
        [x,y,z+.37*r,r*.82,glow],[x,y,z+.47*r,r*.59,ink],
        [x+.1,y,z+r*.49,0,night]],6)
    }
  }
  return finish(1,.913236,.796106)
}
