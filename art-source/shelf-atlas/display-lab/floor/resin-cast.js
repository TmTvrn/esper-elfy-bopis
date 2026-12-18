// Resin, Gallery 735. A lump of warm amber in a bark mantle. Five
// winged seeds and an old feather show through the front of the stone.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs,PI}=Math
const sap=0xb13c0c,red=0x961e04,amber=0xed6601,flame=0xff9a08,
  core=0x761b08,gold=0xffc124,edge=0xfeea85,glint=0xfff8e5,
  pitch=0x441612,coal=0x27100c,tooth=0xffd58a,bronze=0xc16914,
  bark=0x63341e,heart=0x8b4a28,cedar=0xa45b2c,cork=0xbc7844,
  rope=0x9d6339,root=0x4d281f,shadow=0x2e1717,bone=0xf4c891

export function resinCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,624-y,z).applyAxisAngle(up,-.28)
  function paint(p,n,c,i,j){
    const shine=max(0,.57*n.y-.53*n.x+.63*n.z)**13
    const gain=.72+.18*n.z-.14*n.x+.24*n.y+.21*sin(i*2.36+j*4.01)
    const wet=c===sap||c===amber||c===flame||c===red||c===core
    const hue=wet&&abs(n.z)<.45?(c===core?sap:c===red?amber:c===sap?flame:gold):c
    const fleck=sin(i*2.6+p.x*.03+j*3.91)*cos(p.y*.031+i*.86)
    const warm=wet&&fleck>.72
    return vertex(p,warm?fleck>.94?flame:c===core?sap:amber:hue,gain+(wet?.22*fleck:0),(wet?.32:.06)*shine)
  }
  const line=(rows,n=6,brush=paint)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,brush)
  function lathe(rows,n){
    loft(rows.map(([x,y,z,w,d,c,k=0,t=0],i)=>w?ring(n,(a,j)=>
      paint(q(x+w*sin(a),y+k*sin(a),z+d*cos(a)),v(sin(a),t,cos(a)).normalize(),c,i,j)):
      [vertex(q(x,y,z),c)]))
  }

  // Three stumpy feet in jagged cylinders of bark. The runnels of
  // bright sap turn to clear gold at the top of each cuff.
  for(const [i,[x,z,u,y]] of [[151,-52,235,463],[271,111,329,466],[453,-72,432,456]].entries()){
    const leg=[[vertex(q(x,624,z),root)]]
    for(const [j,[h,w,c]] of [[624,40,root],[620,47,bark],[593,49,heart],
      [587,44,shadow],[580,41,gold],[555,42,amber],[515,53,sap],[y,63,sap]].entries()){
      leg.push(ring(9,(a,k)=>{
        const u1=sin(a),f=cos(a),fold=k%2?4:-2,t=max(0,(587-h)/120)
        const r=w+(j<4?fold:1.8*sin(3*a+i))
        const p=q(x+(u-x)*t+r*u1,h+(j===2||j===3?fold:0),z*(1-.39*t)+r*f)
        return paint(p,v(u1,.12,f),j<4&&k%2?j===2?cork:root:c,j,k)
      }))
    }
    leg.push([vertex(q(u,y-55,z*.45),core)])
    loft(leg)
  }
  lathe([[329,522,0,0,0,red],[330,503,0,105,92,amber,-7,-.63],
    [329,478,0,152,112,sap,-13,-.36],[332,434,0,181,125,red,-16],
    [337,387,0,189,128,core,-18],[340,329,0,186,125,red,-22],
    [342,272,0,179,122,sap,-22],[342,220,0,183,118,sap,-19],
    [344,173,-1,174,108,amber,-18,.58],[342,129,-6,138,97,sap,-13,.73],
    [343,94,-7,97,73,amber,-8,.94],[345,70,-10,0,0,red]],17)

  // A shoulder on each side of the mantle, one hand swinging low.
  for(const s of [-1,1]){
    const left=s<0,x=left?63:587,y=left?322:249,z=left?53:1
    const u=left?135:529
    line([[337+68*s,154,-4,0,red],[334+119*s,193,-4,64,sap],
      [334+165*s,209,-4,73,red],[u,y-69,-2,66,sap],[x-s*19,y-38,z*.52,55,amber],
      [x,y,z,41,sap],[x+s*11,y+27,z+24,0,core]],10)
    // Bark bracers and two turns of vine around the wrist.
    const band=(h,r,c)=>[x+s*.28*h,y+h,z+.68*h,r,c]
    line([band(-44,0,bark),band(-30,57,root),band(-22,53,heart),
      band(19,52,bark),band(26,55,heart),band(37,0,root)],10)
    for(const h of [-13,9]){
      line([band(h-10,0,shadow),band(h-5,59,root),band(h,63,cork),
        band(h+5,58,heart),band(h+10,0,shadow)],9)
    }
    line([band(14,0,pitch),band(26,39,core),band(46,37,red),band(60,0,amber)],8)
    for(let j=0;j<3;j++){
      const X=x+s*(27-25*j),h=y+37+(j===1?5:0),d=z+23+j*7
      line([[X-5*s,h-23,d-9,0,core],[X,h,d,17,red],
        [X-2*s,h+24,d+12,17,sap],[X-14*s,h+37,d+20,16,amber],
        [X-28*s,h+38,d+22,11,flame],[X-34*s,h+31,d+25,0,gold]],6)
    }
    line([[x-17*s,y+9,z+23,0,sap],[x-34*s,y+28,z+45,16,sap],
      [x-47*s,y+43,z+52,15,amber],[x-43*s,y+58,z+54,11,gold],
      [x-34*s,y+59,z+49,0,flame]],6)
  }

  // The overlapping bark shingles start at a ridge on the back.
  // Irregular edges and a centre rib break up the strips as they turn.
  function shingle(a,b,w){
    const A=q(...a),B=q(...b),D=B.clone().sub(A).normalize()
    const U=D.clone().cross(up).normalize(),V=D.clone().cross(U)
    const frontEdge=b[2]>0
    const row=(t,h)=>ring(frontEdge?5:4,(r,j)=>{
      const t1=t+.041*sin(j*2.82+t+w)
      const p=A.clone().lerp(B,t1)
        .addScaledVector(up,sin(t1*PI)*(frontEdge?31:23))
        .addScaledVector(front,sin(t1*PI)*(frontEdge?max(21,b[2]*.45):-47))
        .addScaledVector(U,h*cos(r)).addScaledVector(V,13*sin(r))
      return vertex(p,j===4?t<.6?heart:cedar:j===3?cork:j<2?root:bark,
        .71+.25*cos(r)+.29*sin(8*t+w+j*2.37))
    })
    loft([[vertex(A,bark)],row(.37,w),row(.84,w*.89),[vertex(B,root)]])
  }
  for(const [a,b,w] of [
    [[303,94,7],[169,227,117],47],[[297,116,32],[220,267,124],41],
    [[251,143,13],[160,259,101],42],[[214,145,15],[101,214,72],42],
    [[292,99,-41],[64,208,36],41],[[287,93,-31],[35,258,16],34],
    [[331,85,23],[197,199,103],52],[[284,114,2],[141,193,64],49],
    [[331,81,3],[271,223,117],39],[[356,63,-21],[202,159,51],33],
    [[405,98,7],[501,232,99],42],[[456,130,7],[551,214,82],47],
    [[448,108,-16],[577,204,47],44],[[362,95,0],[517,175,71],45],
    [[483,126,-11],[589,201,19],33],[[424,106,-13],[536,165,42],31],
    [[419,119,8],[535,224,89],28],[[332,67,4],[240,150,81],41],
    [[354,69,-26],[171,145,14],35],[[342,67,-31],[436,110,64],48]
  ])shingle(a,b,w)
  for(let i=-3;i<=3;i++){
    shingle([334+19*i,70+4*i*i,-23],[334+68*i,221+17*(i%2)-6*i,-133+7*i*i],47)
  }

  line([[166,160,15,0,root],[206,129,68,6,rope],[251,97,77,7,cork],
    [306,60,42,7,rope],[367,58,27,7,bark],[416,77,36,7,cork],
    [483,124,67,6,root],[530,169,61,0,bark]],5)
  // An amber hood, two inset eyes looking out under a scowling brow,
  // and a drop of clear resin hanging above the split lip.
  lathe([[400,294,76,0,0,red],[404,279,87,65,62,sap,-8,-.72],
    [405,252,97,89,74,red,-10,-.42],[403,214,93,100,86,sap,-8],
    [400,177,84,105,88,amber,-8],[394,142,72,99,82,sap,-7,.35],
    [385,112,62,82,69,amber,-6,.81],[378,93,54,56,47,sap,-6,.94],
    [371,83,49,0,0,amber]],13)
  for(const [x,y,z,w,b] of [[377,181,169,25,.23],[461,174,151,20,-.8]]){
    const at=(u,h,d)=>q(x+u,y-h,z+d+b*u)
    const eye=[[vertex(at(0,0,-33),pitch)]]
    for(const [r,d,c] of [[1.14,-1,sap],[1,6,pitch],[.89,10,tooth],
      [.55,14,bone],[.37,16,coal]]){
      eye.push(ring(9,a=>vertex(at(r*w*cos(a)+d*.23,r*24*sin(a),d),c,
        .72+.28*sin(a)-.17*cos(a))))
    }
    eye.push([vertex(at(4,0,17),shadow)])
    loft(eye)
    sweep([[at(-8,6,6),0,bronze],[at(-4,8,17),4.5,glint],[at(0,10,13),0,edge]],5)
  }
  line([[315,174,95,0,pitch],[343,138,132,25,sap],[377,140,153,26,amber],
    [407,151,171,25,sap],[423,161,172,19,amber],[438,175,178,12,flame],
    [444,189,179,0,gold]],8)
  line([[432,181,147,0,sap],[446,156,161,21,amber],[466,133,141,19,sap],
    [482,131,111,0,red]],7)
  line([[424,182,164,0,red],[426,193,180,3,flame],
    [427,203,184,6,gold],[427,211,185,0,edge]],6)
  line([[353,266,126,0,sap],[363,249,169,6,amber],
    [382,236,175,12,pitch],[411,234,179,13,pitch],
    [435,230,176,11,pitch],[459,226,165,13,pitch],[471,237,147,0,amber]],8)
  line([[355,249,144,0,amber],[368,235,168,5,flame],[392,221,180,5,sap],
    [424,221,182,4,amber],[455,215,165,5,flame],[471,225,140,0,sap]],5)
  line([[365,259,136,0,red],[375,252,164,5,amber],[403,246,177,4,flame],
    [429,245,175,5,amber],[453,242,164,4,flame],[470,239,133,0,sap]],5)
  for(const [x,y,z] of [[382,222,174],[450,217,170]]){
    line([[x,y-7,z-14,0,sap],[x,y,z,5,amber],[x+2,y+12,z+8,0,tooth]],5)
  }
  const cord=[[323,67,-83],[279,92,10],[252,135,83],[259,178,112],
    [287,222,134],[343,266,144],[393,288,147],[443,284,138],
    [478,257,117],[501,219,90],[499,168,60],[450,116,39],[395,96,-13]]
  line(cord.map((p,i)=>[...p,i===0||i===12?0:7,i%2?rope:bark]),5)
  for(const [x,y,z] of [[389,286,147],[447,281,135]]){
    line([[x-11,y-1,z,0,bark],[x-8,y,z,14,rope],[x+5,y,z,15,bone],
      [x+10,y,z,13,tooth],[x+12,y,z,0,bark]],7)
  }

  // Diagonal rope belt and the bark satchel at the hip.
  for(const s of [-1,1]){
    loft(ring(21,(a,i)=>ring(3,b=>{
      const r=7*cos(b)+6*s*cos(7*a)
      return vertex(q(331+(194+r)*sin(a),404+52*cos(a)-15*sin(a)+
        7*sin(b)+7*s*sin(7*a),(136+r)*cos(a)),i%2?cork:root,.81+.25*cos(b))
    })),true)
  }
  lathe([[473,489,104,0,0,shadow],[474,479,104,36,24,bark,-8],
    [481,465,105,48,29,cedar,-14],[487,426,106,50,31,heart,-17],
    [487,415,106,48,30,shadow,-17],[485,395,104,0,0,bark]],9)
  line([[435,422,99,0,bark],[446,418,118,15,heart,24],[479,407,128,18,cork,26],
    [514,392,110,16,bark,24],[534,389,81,0,shadow]],7)
  for(let i=0;i<3;i++){
    const x=454+i*27,y=430-i*9,z=i===1?136:127
    line([[x,y-12,z-16,0,heart],[x,y,z,6,cork],[x-4,y+21,z+1,6,bark],
      [x-5,y+38,z,6,cedar],[x-6,y+44,z-14,0,shadow]],5)
  }

  // Each wing is one amber sliver with a darker seed and a gold vein.
  for(const [x,y,z,a] of [[273,293,116,-.48],[332,333,130,-.36],
    [264,381,121,.56],[427,358,115,.36],[488,324,74,-.23]]){
    for(const s of [-1,1]){
      const u=x+22*s,h=y+22*s*a-4
      line([[x+s,y,z-13,0,cedar],[x+s*6,y+s*4*a,z,5,amber],
        [u,h,z,6,bronze,10],[u+s*18,h+16*s*a,z-7,0,gold]],5)
    }
    line([[x,y-6,z-9,0,shadow],[x,y,z+1,5,bronze],
      [x-a*9,y+13,z+3,6,pitch],[x-a*15,y+21,z,0,sap]],5)
  }
  line([[297,439,113,0,coal],[330,426,129,5,pitch,10],[366,405,129,8,coal,15],
    [406,379,116,0,root]],7)

  line([[331,425,119,0,root],[353,411,137,3,pitch],[374,394,132,3,root],
    [407,379,123,0,coal]],5)
  for(const [x,y,z] of [[345,420,132],[359,411,133],[371,405,133]]){
    line([[x,y,z-14,0,pitch],[x+6,y-5,z+4,3,bark],[x+16,y-18,z,0,pitch]],4)
  }
  // Six floating amber shards balance around the shoulders.
  for(const [i,[x,y,u,h]] of [[24,58,117,161],[79,9,151,134],[169,11,196,113],
    [509,6,477,117],[578,34,512,132],[615,74,545,151]].entries()){
    const z=i<3?26:-11
    const A=i<3?[233-i*6,166+i,26]:[437+i,165+i,-11]
    const m=.55*x+.45*u,n=.55*y+.45*h
    line([[...A,0,sap],[u,h,z,.8,gold],[m,n,z,22,flame],
      [x*.74+u*.26,y*.74+h*.26,z-1,15,amber],[x,y,z,0,edge]],6,
    (p,N,c,j,k)=>vertex(p,j===2&&k%2?bronze:j===3&&k%2?gold:c,.87+.26*N.z-.24*N.x,.14*(k===1)))
    line([[m,n,z+3,0,amber],[m,n,z+18,7,bronze],
      [m-2,n-1,z+22,5,gold],[m-4,n-4,z+23,0,edge]],5)
  }
  // Amber bubbles and reflected slivers along the high shoulder.
  for(const [x,y,z] of [[89,282,83],[98,273,80],[110,261,77],[123,251,72],
    [133,246,59],[526,211,66],[542,213,63],[286,521,143],[300,504,135]]){
    line([[x,y,z-28,0,bronze],[x,y,z,5,flame],[x+2,y-2,z+4,0,edge]],5)
  }
  return finish(.961882,1,.581927)
}
