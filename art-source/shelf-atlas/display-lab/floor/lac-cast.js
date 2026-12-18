// Lac, Gallery 767. Red lacquer gathers on every edge of the
// long tunic. Five threads run from the outstretched fingers.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,abs,max,PI}=Math
const red=0xb11115,lac=0x7c0609,vermilion=0xfa2718,flame=0xff7940,
  mahogany=0x4e080b,claret=0x380709,velvet=0x300d17,rose=0xffccbb,
  ink=0x190f19,shadow=0x100b0a,silk=0x311a1c,cord=0x55251d,
  ore=0xaf5d28,bronze=0xcc8340,gold=0xffcc63,straw=0xffeab3,
  cream=0xffedcd,white=0xfffaff,black=0x110707

export function lacCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,628-y,z).applyAxisAngle(up,-.093)
  function paint(p,n,c,i,j){
    const shine=max(0,.68*n.z+.61*n.y-.45*n.x)**52
    const gleam=max(0,.54*n.z+.24*n.y+.81*n.x)**54
    const hot=c===red||c===lac||c===mahogany
    const color=hot&&abs(n.z)<.27?red:c
    return vertex(p,color,.65+.24*n.z+.2*n.y-.19*n.x+.24*sin(4.1*i+j*3.64),
      (hot?.41:.1)*shine+.085*gleam)
  }
  const line=(rows,n=7)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  function drop(x,y,z,end,r,n=6){
    const rows=[[vertex(q(x,y-6,z),lac)]]
    for(const [i,[h,w,c]] of [[y,.38,red],[y+.28*(end-y),.14,lac],
      [end-2.43*r,.24,mahogany],[end-1.38*r,.82,lac],
      [end-.84*r,1,red],[end-.31*r,.71,vermilion]].entries()){
      rows.push(ring(n,(a,j)=>{
        const u=sin(a),f=cos(a)
        return vertex(q(x+r*w*u,h,z+r*w*f),j===1&&i===4?flame:c,
          .71+.24*f-.19*u,j===n-1&&i===4?.78:j===n-1&&i===1?.14:0)
      }))
    }
    rows.push([vertex(q(x,end,z),flame)])
    loft(rows.reverse())
  }

  // Platform sandals. The lacquer covers the soles and straps,
  // leaving only the tips of the toes ivory white.
  for(const s of [-1,1]){
    const near=s<0,x=near?264:331,z=near?21:-38
    const sandal=[[vertex(q(x+11,628,z+18),mahogany)]]
    for(const [i,[y,w,d,c]] of [[628,31,43,lac],[621,34,47,mahogany],
      [609,34,47,lac],[604,35,48,red],[600,34,46,claret],[596,26,41,mahogany]].entries()){
      sandal.push(ring(16,(a,j)=>{
        const u=sin(a),f=cos(a)
        return paint(q(x+11+w*u+f*15,y,z+17+d*f),v(u,(610-y)/25,f),c,i,j)
      }))
    }
    sandal.push([vertex(q(x+9,593,z+16),red)])
    loft(sandal)
    line([[x,439,z*.5,0,claret],[x,486,z*.72,19,red],[x-1,517,z*.84,13,lac],
      [x-2,535,z,12,mahogany],[x-1,547,z,15,red],[x,561,z+1,19,lac],
      [x+4,576,z+8,22,mahogany],[x+11,584,z+22,21,red],
      [x+14,593,z+29,0,lac]],10)
    for(let i=-2;i<=2;i++){
      const X=x+17+i*9,Z=z+49-3*i
      line([[x+5+i*7,581,z+13,0,mahogany],[X-8,584,Z-13,6,lac],
        [X,588,Z,6,red],[X+2,590,Z+7,5.5,cream],[X+4,593,Z+10,4,white],
        [X+5,596,Z+12,0,silk]],6)
    }
    for(const [u,h,t] of [[1,557,4],[10,579,25]]){
      line([[x+u-18,h+27,z+t-14,0,ink],[x+u-22,h+13,z+t+6,6,shadow],
        [x+u-15,h+2,z+t+14,6,silk],[x+u-2,h,z+t+18,6,ink],
        [x+u+13,h+1,z+t+16,6,shadow],[x+u+24,h+10,z+t+6,6,silk],
        [x+u+25,h+25,z+t-7,0,lac]],6)
    }
    // Barrel trousers gather just above the bare ankles.
    const leg=[[vertex(q(x,499,z*.76),claret)]]
    for(const [i,[y,w,c]] of [[493,31,red],[487,40,lac],[477,43,red],
      [465,42,mahogany],[433,38,silk],[394,37,ink],[359,36,shadow],
      [327,31,mahogany]].entries()){
      leg.push(ring(16,(a,j)=>{
        const f=cos(a),u=sin(a),k=4*sin(7*a+.17*i)
        return vertex(q(x+k+u*w-1.5*i*s,y+k+5*f,z*(.79-.075*i)+(w+k)*f),
          j%3===1&&i>2?claret:c,.86+.19*f-.09*u+.24*sin(i*4+j*.38),
          f>.5&&j%6===3?.019:0)
      }))
    }
    leg.push([vertex(q(x-14*s,302,0),velvet)])
    loft(leg)
    for(const [i,a] of [-1.45,-.81,-.25,.58,1.45,2.36,3.38,4.05].entries()){
      const h=[508,526,510,518,505,517,525,511][i]
      drop(x+33*sin(a),483,z*.76+33*cos(a),h,3.4)
    }
  }

  // A notched front and side flares frame the knotted closures.
  const tunic=[[vertex(q(308,365,-5),shadow)]],silhouette=[]
  for(const [i,[x,y,w,d,c]] of [[307,376,66,54,lac],[307,370,75,59,red],
    [308,358,72,58,lac],[309,343,63,54,mahogany],[312,310,49,42,silk],
    [312,283,39,37,ink],[310,260,38,35,velvet],[306,234,44,41,silk],
    [305,210,55,46,ink],[304,188,55,43,silk],[304,174,42,35,mahogany],
    [302,164,27,25,ink],[300,153,26,27,silk],[299,144,28,27,lac]].entries()){
    silhouette.push([])
    tunic.push(ring(22,(a,j)=>{
      const b=a+.53,u=sin(b),f=cos(b),k=4.6*sin(7*b+i*.23)
      const h=i<4?max(0,1-i*.23):0
      const yoke=j===0?-36*h:0
      const g=max(0,.68*f-.56*u)**12
      const p=q(x+(w+k*.64)*u,y+k*h+10*f*h+yoke,(d+k)*f)
      silhouette[i].push(p)
      return vertex(p,
        j===0||j===1&&i<3?red:c,
        .81+.17*f-.2*u+.19*sin(i*4.86+j*3.15),(.016+.061*h)*g)
    }))
  }
  tunic.push([vertex(q(300,142,-2),mahogany)])
  loft(tunic)
  // Pulled enamel forms thin drips along the low folds.
  for(const [i,a] of [-1.42,-1,-.61,-.28,.07,.28,.82,1.11,1.66,2.14,
    2.59,2.93,3.41,3.9,4.37].entries()){
    drop(307+71*sin(a),361+7*cos(a),56*cos(a),
      [399,409,414,407,424,400,411,397,397,408,414,401,404,412,408][i],
      i%2?2.9:4.3)
  }
  line([[312,141,3,0,ore],[314,147,22,3,bronze],[315,159,24,3,ore],
    [321,185,42,4,red],[330,223,44,3,red],[334,255,33,4,lac],
    [337,284,36,4,red],[345,317,38,3,red],[352,351,48,4,vermilion],
    [362,375,40,0,mahogany]],6)
  line([[322,144,5,0,ore],[311,147,27,2,gold],[288,142,25,2,bronze],
    [275,141,14,2,ore],[274,149,-2,0,ore]],5)
  for(const [i,[x,y,z]] of [[319,198,44],[328,232,39],
    [334,270,33],[340,309,39]].entries()){
    for(const s of [-1,1]){
      const u=x+17*s,w=z-s*9
      line([[u-7,y+2,w-22,0,lac],[u-2,y+1,w-4,7,ore],
        [u,y,w+1,6,bronze],[u,y-1,w+5,4,gold],[u-2,y-3,w+7,0,straw]],7)
      line([[u,y,w-8,0,mahogany],[u-7*s,y-2*s,w+2,4,red],
        [x,y-2*s,z+4,4,lac],[x+4*s,y+1,z,0,red]],5)
    }
    line([[x-7,y-8,z,0,mahogany],[x-4,y-3,z+5,4,red],
      [x+1,y+3,z+5,4,lac],[x+4,y+9,z,0,red]],6)
  }
  // The tiny gold flecks follow the actual pleats of the tunic.
  for(let i=0;i<48;i++){
    const j=16+i%4,k=1+i%10
    const a=silhouette[k][j],u=silhouette[k][j+1].clone().sub(a)
    const w=silhouette[k+1][j].clone().sub(a)
    const n=u.clone().cross(w).normalize()
    const p=a.clone().addScaledVector(u,.27+.16*sin(i*3.51)).addScaledVector(w,.29+.16*cos(i*5.13))
    const r=.89+.54*sin(i*6.723)
    u.normalize()
    w.normalize()
    loft([[vertex(p.clone().addScaledVector(n,-3),cord)],
      ring(4,b=>vertex(p.clone().addScaledVector(n,.63).addScaledVector(u,r*cos(b))
        .addScaledVector(w,r*sin(b)),i%2?ore:bronze)),
      [vertex(p.clone().addScaledVector(n,1.5),gold)]])
  }

  // One sleeve folds behind the hip. The other tapers forwards,
  // ending in a wrist bent above the line of the shoulder.
  line([[287,200,-5,0,ink],[261,209,-6,23,mahogany],
    [249,236,-12,19,lac],[236,259,-22,19,mahogany],[228,281,-26,20,red],
    [240,294,-33,22,lac],[255,301,-40,25,claret],[281,309,-54,21,lac],
    [298,304,-61,14,red],[317,291,-54,0,ink]],10)
  drop(228,287,-17,324,3.9)
  drop(246,305,-25,350,3.4)
  drop(261,246,-9,273,3.4)
  line([[326,208,-3,0,silk],[352,197,-2,24,mahogany],[368,194,7,21,lac],
    [390,185,17,23,claret],[404,168,23,22,red],[413,151,33,19,mahogany],
    [426,130,44,15,lac],[438,126,53,17,red],[454,131,58,17,lac],
    [470,135,63,14,red],[491,146,70,0,lac]],10)
  for(const [x,y,z,h,r] of [[368,205,14,238,3],[389,198,32,269,5.4],
    [409,183,31,231,4.3],[395,189,24,220,3]]){
    drop(x,y,z,h,r)
  }
  // Each fingertip ends in a different length of suspended lacquer.
  for(const [i,[x,y,z,h,r]] of [[434,182,98,246,5.6],[449,165,85,278,8.4],
    [468,184,107,326,10],[488,180,101,291,8.7],[504,171,90,259,7]].entries()){
    const X=427+i*9
    line([[X,127,50,0,mahogany],[X+3,128,64,9,red],[(X+x)/2+3,135,z-22,9,lac],
      [x-6,141,z-9,7,red],[x-1,y-21,z-2,6,mahogany],
      [x,y-14,z,5,cream],[x,y-5,z,4,white],[x,y+2,z+1,0,red]],8)
    drop(x,y-5,z+1,h,r,9)
  }
  // The last traces of the brush are visible in four folded,
  // swept-back locks and the thinner curl framing the brow.
  line([[318,56,-1,0,claret],[289,33,-15,28,lac],[254,23,-29,21,mahogany],
    [226,23,-37,13,red],[211,30,-33,7,red],[201,44,-29,0,vermilion]],10)
  line([[302,43,-15,0,claret],[260,40,-24,27,lac],[232,53,-29,19,red],
    [207,68,-26,13,mahogany],[183,74,-19,9,red],[172,85,-13,5,red],
    [170,93,-12,0,vermilion]],10)
  line([[294,70,-6,0,claret],[258,62,-5,27,mahogany],[238,75,4,19,red],
    [219,95,14,13,mahogany],[204,117,24,10,red],[200,134,26,5,lac],
    [198,148,26,0,vermilion]],10)
  line([[300,89,-16,0,lac],[270,91,-24,24,red],[250,93,-25,13,lac],
    [234,107,-21,6,red],[232,122,-14,0,red]],8)
  const head=[[vertex(q(321,145,5),lac)]]
  for(const [i,[x,y,w,d,c]] of [[318,137,27,31,red],[315,127,44,45,mahogany],
    [312,111,57,56,lac],[310,93,63,62,mahogany],[309,70,64,63,lac],
    [306,52,58,56,mahogany],[303,35,49,49,lac],
    [299,22,34,32,red],[291,15,18,17,lac]].entries()){
    head.push(ring(18,(a,j)=>{
      const f=cos(a),u=sin(a),k=2*sin(4.2*j+i*.46)
      const glare=i===6&&j===2||i===7&&j===15
      return paint(q(x+(w+k)*u,y+k-4*u,(d+k)*f+1),v(u,(85-y)/60,f).normalize(),
        glare?red:c,i,j)
    }))
  }
  head.push([vertex(q(288,11,-4),red)])
  loft(head)
  line([[225,88,-13,0,red],[239,66,12,9,lac],[259,45,24,14,mahogany],
    [278,28,29,16,red],[306,24,34,13,mahogany],[322,35,45,10,red],
    [336,64,54,7,lac],[344,89,54,4,red],[343,101,47,0,vermilion]],9)

  // Pointed eyes under heavy red lids, with round lacquer pupils.
  for(const [x,y,z,w,h,k] of [[306,94,61,31,10,.01],[360,82,42,14,10,-1.05]]){
    const lens=[[vertex(q(x,y,z-18),mahogany)]]
    for(const [r,d,c] of [[1.03,-1,mahogany],[1,2,lac],[.83,4,red],
      [.77,5,cream],[.48,6,white]]){
      lens.push(ring(12,a=>{
        const u=cos(a),f=sin(a)
        return vertex(q(x+w*r*u,y-r*(h*f*(1-.53*abs(u))+.11*w*u),
          z+d+w*r*u*k-6*u*u),c,.92+.08*f)
      }))
    }
    lens.push([vertex(q(x+1,y-1,z+7),white)])
    loft(lens)
    const u=x+w*.24
    line([[u,y,z-11,0,ink],[u,y,z+5,5,claret],[u,y,z+8,4,black],
      [u-1,y-2,z+10,0,black]],9)
  }
  line([[237,62,18,0,lac],[254,46,32,2,red],[271,36,42,2,rose],
    [292,35,45,2,red],[308,39,41,0,lac]],5)
  line([[309,118,39,0,lac],[318,120,52,2,cream],[332,119,51,2,white],
    [347,115,46,2,cream],[360,108,27,0,lac]],6)

  for(const [x,y,z,h,r] of [[172,84,-13,144,6],[199,66,-24,111,3],
    [200,130,26,215,8],[215,102,17,163,4],[235,104,-21,140,3],
    [270,113,14,139,2.7],[288,98,53,145,3],[302,96,61,128,3],
    [333,133,21,164,2.9],[355,105,29,164,4]]){
    drop(x,y,z,h,r)
  }
  // Broken white strokes catch the studio light on the enamel.
  for(const [x,y,z,w,h,k] of [[277,54,52,6,2,-.54],[288,49,54,3,2,-.47],
    [315,51,57,5,2,.38],[307,48,57,2,1,.37],[292,73,64,3,1,-.38],
    [220,87,24,2,4,.65],[278,28,46,6,1,-.19],[313,26,46,3,1,.41],
    [260,363,51,4,2,-.41],[273,369,57,5,2,.44],[305,372,60,5,2,.1],
    [231,270,-3,2,6,.51],[259,214,16,3,2,.21],[248,473,48,4,2,.09],
    [266,481,55,5,2,.2],[237,481,47,2,2,.41],
    [389,181,43,2,5,.37],[433,119,65,4,2,-.5],[464,131,79,4,1,.6]]){
    loft([[vertex(q(x,y,z-23),red)],
      ring(4,(a,j)=>vertex(q(x+w*cos(a),y-h*sin(a)+k*w*cos(a),z),j%2?white:rose)),
      [vertex(q(x,y,z+2),white)]])
  }
  for(const [x,y,z] of [[321,198,50],[328,232,45],[334,270,38],[340,309,45]]){
    line([[x-16,y-1,z-3,0,lac],[x-8,y-3,z+3,2,red],
      [x+2,y-1,z,2,vermilion],[x+9,y+3,z-1,2,red],
      [x+16,y+1,z-12,0,lac]],5)
  }
  return finish(.509781,1,.288949)
}
