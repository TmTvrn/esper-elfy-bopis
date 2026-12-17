// Mountain Pell, Gallery 470. One knee grounded, one arm outstretched.
// The small, worried face peers out from under sliding sandstone plates.
import {v,ring,front,up,sculpt} from './cast-loft.js'

const {sin,cos,PI,max,abs}=Math
const dune=0xbd815b,stone=0x965645,blush=0xe69775,oat=0xdeb28e,clay=0x85462f
const stratum=0xb9754b,umber=0x683b2f,shadow=0x55302a,quartz=0xf6cfa2
const ink=0x271720,navy=0x122438,teal=0x156080,blue=0x1f9dc7,sky=0xa3f3ff
const belt=0x673831,leather=0x975b3f,cord=0xb88153,brass=0xd39c62,bronze=0x845236
const red=0x9b3234,wine=0x65212f,twill=0xcda06d,wheat=0xfad79b
const moss=0x7f8135,fern=0xc1b849,lilac=0xcf87fb,violet=0x733992,cream=0xffebcd,honey=0xe1981b

export function mountainPellCast(){
  const {loft,vertex,sweep,prism,finish}=sculpt()
  const q=(x,y,z)=>v(x,590-y,z)
  const shade=(x,y,z,i,j)=>.7-.26*x+.38*y+.17*z+.214*sin(i*17+j*4.53)
  const rock=(p,n,c,i,j)=>vertex(p,c,shade(n.x,n.y,n.z,i,j))
  function block(rows,n=10){
    const tip=([x,y,z,c])=>[vertex(q(x,y,z),c)]
    loft([tip(rows[0]),...rows.slice(1,-1).map(([x,y,z,w,d,c,k=0,b=0],i)=>
      ring(n,(a,j)=>vertex(q(x+w*sin(a),y+k*sin(a)+b*cos(a),z+d*cos(a)),c,
        shade(sin(a),i/rows.length-.54,cos(a),i,j)))),tip(rows.at(-1))])
  }

  // A low, triangular torso. The folds at the waist meet the belt
  // at an angle, following the weight of the raised knee.
  block([[253,429,-72,shadow],[247,409,-70,101,84,clay],[252,349,-68,137,104,stone,-19],
    [265,309,-60,143,101,clay,-13],[268,284,-57,146,114,stone,-17],
    [274,247,-50,157,117,clay,-23],[280,217,-47,181,129,dune,-26],
    [281,152,-47,209,149,dune,-25],[280,107,-52,208,146,stone,-24],
    [279,68,-61,171,129,dune,-10],[273,41,-67,119,96,oat],
    [244,26,-86,56,57,dune],[246,24,-86,stone]],14)
  for(const s of [-1,1]){
    const x=s<0?241:359
    block([[x,269-12*s,-3,clay],[x,245-12*s,37,37,36,clay,-7],[x-4*s,228-12*s,61,59,48,dune,-15],
      [x+4*s,203-9*s,57,74,60,blush,-16],[x+14*s,158-8*s,33,93,63,dune,-19],
      [x+21*s,117,17,68,60,stone],[x+20*s,103,-9,stone]],10)
  }

  // The nearer leg folds under the hip. The heel lifts behind it.
  block([[170,590,-63,shadow],[170,590,-63,48,45,clay],[165,566,-58,76,66,stone,2],
    [169,519,-62,92,83,dune,-9],[172,460,-70,82,89,stone,-9],
    [183,411,-72,88,92,clay,-17],[209,376,-71,83,95,dune,-17],
    [231,349,-68,70,79,clay,-7],[247,327,-77,clay]],10)
  sweep([[q(132,526,-74),0,clay],[q(191,506,-101),58,stone],
    [q(249,501,-146),51,dune],[q(310,485,-173),41,clay],
    [q(339,461,-191),39,dune],[q(352,434,-196),39,stone],[q(357,392,-183),0,clay]],8,up,rock)
  for(let i=-1;i<=1;i++){
    const x=346+26*i
    sweep([[q(x,479,-201),0,clay],[q(x,458,-218),16,stone],[q(x,432,-216),17,dune],
      [q(x,416+5*i,-202),13,oat],[q(x,411+5*i,-193),0,clay]],6,front,rock)
  }

  // A planted foot with a separate flat on each of its three toes.
  block([[462,590,26,clay],[462,590,26,73,79,clay],[462,567,26,84,88,stone,1],
    [457,539,20,79,79,dune,1],[450,516,11,58,65,stone,-11],[449,507,8,66,68,dune,-16],
    [456,491,8,62,66,clay,-21],[466,456,15,66,72,stone,-19],
    [477,426,24,82,81,dune,-7],[486,383,29,80,88,clay],
    [485,351,32,83,86,dune],[474,306,41,66,76,stone],[461,283,45,clay]],11)
  for(let i=-1;i<=1;i++){
    const x=495+41*i,z=96-18*i,r=24-2*i
    block([[x,590,z,clay],[x,590,z,r,24,clay],[x,576,z,r+2,30,oat],
      [x-7,554,z-5,r,31,dune],[x-11,541,z-18,17,27,stone],[x-24,534,z-38,clay]],8)
    sweep([[q(x-10,587,z+17),0,clay],[q(x,578,z+22),9,dune,17],
      [q(x-1,566,z+23),10,oat,18],[q(x-4,561,z+18),8,oat,10],
      [q(x-9,552,z+12),0,stone]],6,front,rock)
  }
  sweep([[q(252,361,-90),0,clay],[q(299,364,-49),78,clay],
    [q(354,358,9),83,dune],[q(415,348,28),85,stone],[q(467,343,40),86,dune],
    [q(507,339,42),74,dune],[q(538,333,43),49,stone],[q(556,332,40),0,clay]],11,front,rock)

  // A bent elbow rests above the knee, with the knuckles wrapping
  // over its front edge. The forearms carry wide, pale seams of rock.
  sweep([[q(363,109,-50),0,stone],[q(409,119,-60),66,dune],
    [q(454,145,-72),75,stone],[q(476,179,-74),75,dune],
    [q(493,210,-64),55,clay],[q(511,231,-68),0,stone]],10,front,rock)
  block([[480,285,104,clay],[484,266,93,45,48,stone,-3,5],
    [493,236,52,57,54,dune,-9,9],[495,224,43,54,58,stone,-10,8],
    [499,217,36,67,62,dune,-12,9],[502,208,21,65,62,oat,-12,11],
    [506,185,4,67,68,dune,-8,12],[509,178,1,67,66,quartz,-8,12],
    [510,171,-9,69,61,dune,-8,11],[507,145,-21,62,60,clay,-9,9],
    [494,124,-38,43,42,dune,-8,6],[482,105,-41,stone]],10)
  block([[480,310,113,clay],[486,291,127,45,28,stone,-7],
    [491,267,132,65,36,blush,-3],[492,241,114,59,40,dune,4],
    [494,231,92,41,35,stone],[493,225,68,stone]],10)
  for(let i=0;i<4;i++){
    const x=443+i*32,k=abs(1.55-i),y=323-k*5
    block([[x-9,y+8,149-8*k,clay],[x-7,y,155-8*k,14,15,stone,-1],
      [x-5,293,164-7*k,18,19,stone],[x-3,284,164-6*k,17,18,clay],
      [x-1,272,161-5*k,19,18,dune],[x+4,253,153-5*k,18,21,blush],
      [x+12,238,138,14,19,dune],[x+16,230,111,clay]],8)
    sweep([[q(x-7,y+2,162-7*k),0,clay],[q(x-7,y-4,169-7*k),6,stone,11],
      [q(x-6,y-15,177-7*k),6,oat,12],[q(x-5,y-22,171-7*k),0,dune]],6,front,rock)
  }
  sweep([[q(493,262,98),0,clay],[q(534,253,100),22,stone],
    [q(550,267,90),17,dune],[q(555,292,86),15,clay],[q(554,307,83),0,stone]],7,front,rock)

  // The open hand reaches toward the visitor. Each finger follows a
  // different arc across the palm, turning the nail back toward the sky.
  block([[107,331,-12,clay],[102,303,-7,54,53,clay,2],[108,274,-22,70,73,stone,8],
    [121,221,-40,79,81,dune,13],[135,171,-44,84,87,blush,18],
    [154,128,-38,85,80,stone,13],[178,86,-52,68,65,dune],[186,59,-52,clay]],11)
  block([[109,443,129,clay],[104,405,107,56,57,dune,4,-1],
    [103,383,94,66,60,stone,12,-2],[101,378,91,68,59,quartz,11,-4],
    [99,367,85,68,60,dune,9,-4],[101,347,76,72,63,stone,7,-8],
    [98,319,50,76,72,dune,-2,-7],[93,289,31,73,66,clay,-11,-5],
    [95,270,21,72,63,dune,-11,-6],[96,261,16,67,65,quartz,-11,-6],
    [95,255,12,63,59,stone,-14,-6],[90,237,0,48,48,dune,-11],
    [91,224,-3,stone]],11)
  sweep([[q(105,363,62),0,clay],[q(111,395,106),52,stone,61],
    [q(124,421,138),53,dune,76],[q(139,449,161),48,blush,87],
    [q(161,467,182),39,dune,91],[q(169,486,194),25,stone,76],
    [q(166,519,210),0,clay]],12,v(0,-1,.87),rock)
  for(let i=0;i<4;i++){
    const x=95+41*i,y=503-3*i*i,r=27-2*i,z=219-4*i
    loft([[vertex(q(x-10,442,140),clay)],...[
      [-3,-33,-50,1,stone],[4,-7,-24,1.09,dune],[11,7,-6,.92,stone],
      [20,12,6,1,blush],[30,10,20,1,dune],[38,4,31,.86,stone],[44,-1,40,.73,blush]
    ].map(([u,t,d,k,c],row)=>ring(8,a=>vertex(
      q(x+u+r*k*cos(a),y+t-r*k*sin(a),z+d),c,shade(cos(a),sin(a),.28,row,i)))),
      [vertex(q(x+46,y-7,z+47),dune)]])
    sweep([[q(x+18,y+16,z+22),0,clay],[q(x+32,y+13,z+39),9,stone,r*.64],
      [q(x+43,y+3,z+45),8,oat,r*.66],[q(x+47,y-7,z+33),0,dune]],6,front,rock)
  }
  sweep([[q(137,426,117),0,clay],[q(111,409,149),38,stone],
    [q(81,398,169),34,blush],[q(62,402,192),30,dune],
    [q(57,408,209),28,stone],[q(61,419,224),23,dune],
    [q(65,423,239),0,blush]],9,front,rock)
  sweep([[q(54,434,222),0,clay],[q(55,424,230),10,dune,16],
    [q(57,405,233),10,oat,16],[q(62,396,219),0,stone]],7,front,rock)

  // A tiny muzzle, tilted down toward the empty hand. The inner
  // corners of the two eyes are higher than their outside corners.
  const face=(x,y,z)=>q(324+x+.19*y,139+y-.19*x,116+z)
  loft([[vertex(face(0,1,-87),clay)],...[
    [70,68,-44,stone],[59,59,-14,clay],[52,49,15,dune],[43,37,35,blush],[25,22,43,oat]
  ].map(([w,h,d,c],i)=>ring(12,(a,j)=>vertex(
    face(w*cos(a),-h*sin(a),d),c,.85+.24*sin(a)-.14*cos(a)+.062*sin(7*i+3*j)))),
    [vertex(face(0,0,46),blush)]])
  for(const s of [-1,1]){
    const eye=(x,y,d)=>face(s*26+.9*x,7+.93*y+.17*x*s,43+d-.31*x*s-.005*y*y)
    loft([[vertex(eye(0,0,-18),clay)],...[
      [19,16,-4,stone],[16,14,1,shadow],[13,12,4,teal],[10,11,6,blue],
      [8,9,8,navy],[5,6,9,ink]
    ].map(([w,h,d,c],i)=>ring(10,a=>{
      const x=cos(a),y=-sin(a)
      return vertex(eye(w*x,h*y*(y<0?.64:1.18),d),
        i===3&&y>.15?sky:i===4&&y>.55?blue:c,.88-.25*y)
    })),[vertex(eye(-1,0,10),ink)]])
    loft([[vertex(eye(-4,-3,4),teal)],ring(6,a=>
      vertex(eye(-4+3*cos(a),-3-3*sin(a),10),0xffffff)),[vertex(eye(-4,-3,11),sky)]])
    sweep([[eye(-20*s,-5,-12),0,stone],[eye(-11*s,-11,0),4,dune],
      [eye(3*s,-9,5),5,oat],[eye(18*s,-5,0),4,stone],
      [eye(25*s,0,-15),0,clay]],6,front,rock)
  }
  sweep([[face(-20,26,35),0,clay],[face(-12,25,41),2,shadow],
    [face(0,25,43),2.6,ink],[face(12,26,41),2,shadow],[face(18,28,34),0,clay]],5)

  // Sandstone slabs are sharply pitched over the brow and shoulder.
  // Pale bands follow the facets all the way around the broken edges.
  function plate(rows){
    const tip=([x,y,z])=>[vertex(q(x,y,z),stone)]
    const ridge=[[1,0],[.67,-.69],[.08,-1],[-.74,-.58],[-1,.16],[-.37,.81],[.43,.71]]
    loft([tip(rows[0]),...rows.slice(1,-1).map(([x,y,z,w,h,c,k=0],i)=>
      ridge.map(([u,t],j)=>vertex(q(x+w*u,y+h*t+k*u,z),c,
        .67-.12*u-.34*t+.17*sin(j*3.83+i*9.51)))),tip(rows.at(-1))])
  }
  plate([[170,29,-144],[198,45,-108,44,21,clay],[227,70,-62,68,33,stone],
    [241,64,1,72,32,dune],[254,61,54,67,35,stone],[266,82,101,43,24,dune,14],[274,104,125]])
  plate([[277,15,-126],[307,31,-96,35,22,dune,12],[321,57,-38,54,30,stone],
    [349,78,14,52,30,dune],[352,76,91,39,21,stone],[362,103,127]])
  plate([[198,7,-83],[236,26,-52,39,22,dune,-3],[263,42,-22,48,22,stone,5],
    [282,53,48,68,37,dune],[297,71,105,62,36,stone,9],
    [310,83,126,50,31,dune,10],[313,86,133,48,32,quartz,10],
    [316,91,139,46,33,quartz,11],[318,93,146,44,33,dune,12],
    [322,99,158,38,26,stone,7],[321,110,167]])
  for(const s of [-1,1]){
    plate([[310+38*s,57,69],[313+43*s,81,86,31,22,stone,9*s],
      [318+45*s,98,118,29,26,dune,10*s],[320+45*s,110,131,32,19,quartz,13*s],
      [322+43*s,113,138,33,18,dune,12*s],[325+42*s,123,144,26,12,stone,9*s],
      [321+35*s,128,149]])
  }
  plate([[57,131,-169],[91,119,-124,43,23,stone],
    [154,113,-56,70,41,dune],[153,149,4,83,41,stone,-29],[112,175,52]])
  plate([[75,77,-121],[113,85,-88,55,29,dune,-8],[148,94,-41,74,37,clay,-13],
    [159,111,16,81,39,dune,-17],[118,147,53]])
  plate([[122,24,-91],[156,49,-41,60,26,stone,11],[168,69,1,76,37,dune,-14],
    [170,80,25,78,42,oat,-14],[165,82,32,78,41,quartz,-14],[163,85,37,77,40,dune,-17],
    [151,106,58,77,37,stone,-26],[128,118,71,69,37,quartz,-32],
    [121,121,75,68,37,quartz,-32],[114,126,82,62,33,stone,-32],
    [110,139,92,54,27,stratum,-29],[120,152,106]])
  plate([[357,11,-110],[384,45,-56,28,23,dune,21],[415,59,-26,56,29,stone,20],
    [424,72,15,59,33,dune,18],[432,82,38,58,30,quartz,16],
    [435,89,45,58,30,quartz,18],[438,92,51,53,28,stone,19],
    [440,116,65,42,25,dune,17],[417,137,69]])

  // A short fan of layered stone protects the raised shin.
  plate([[529,353,43],[508,378,68,54,47,stone,-28],[511,391,81,57,52,dune,-32],
    [517,399,91,56,52,quartz,-37],[518,407,97,55,52,quartz,-37],
    [524,414,107,51,48,stratum,-38],[524,435,113,35,39,stone,-34],[539,463,122]])

  // The belt dips at the centre. A buckled shoulder strap runs between
  // the face and the right shoulder and continues down to the rear hem.
  function waist(a,r,t){
    return q(261+(151+r)*sin(a),312-24*sin(a)+11*cos(a)+t,-51+(128+r)*cos(a))
  }
  loft([[1,21,shadow],[11,22,leather],[15,17,brass],[15,12,belt],[16,-11,belt],
    [14,-14,wine],[14,-19,cord],[10,-22,leather],[0,-22,shadow],[0,18,shadow]]
    .map(([r,t,c],i)=>ring(16,a=>vertex(waist(a,r,t),c,
      .87-.19*sin(a)+.13*cos(a)+.16*sin(4*a+i)))),true)
  for(const a of [-2.25,-1.41,-.41,.05,.84,1.23,2.06,2.73]){
    loft([[vertex(waist(a,11,27),bronze)],...[[24,18,bronze],[16,22,cord],[-17,22,leather],
      [-24,18,brass]].map(([h,r,c])=>[[-1,0],[-1,r],[1,r],[1,0]].map(([s,d])=>
        vertex(waist(a+.055*s,d,h),d===0?leather:c))),[vertex(waist(a,11,-26),bronze)]])
  }

  const sling=[
    [325,325,53],[352,287,107],[382,231,126],[400,171,112],
    [395,112,85],[379,62,33],[355,31,-22],[329,24,-83],
    [293,54,-162],[262,97,-209],[244,147,-208],[226,183,-198],
    [192,246,-171],[168,306,-161],[153,327,-128]
  ]
  sweep(sling.map(([x,y,z],i)=>[q(x,y,z),i===0||i===sling.length-1?0:11,belt,18]),
    8,front,(p,n,c,i,j)=>rock(p,n,j===2||j===6?cord:j===1||j===7?leather:c,i,j))
  function buckle(x,y,z,w,h){
    loft(ring(10,a=>ring(6,t=>{
      const k=6*cos(t)
      return vertex(q(x+(w+k)*cos(a),y+(h+k)*sin(a),z+7*sin(t)),
        t<PI?brass:bronze,.8+.24*cos(a)-.16*sin(a))
    })),true)
  }
  buckle(353,273,130,19,23)
  buckle(399,158,125,12,15)

  // The front panels have contrasting selvages. The triangular inlays
  // sit on the folds of the weave, keeping their points visible at scale.
  function panel(x,y,z,w,h,k){
    const at=(u,t,d)=>q(x+w*u+k*t,y+h*t-5*u,z+19*sin(2.66*t)+5*sin(PI*t)*cos(4*u+2*t)+d)
    const outline=[[-1,-8,leather],[1,-8,wine],[1,4,twill],[.84,4,twill],
      [.81,4,red],[.14,4,wine],[-.81,4,red],[-.84,4,twill],[-1,4,twill]]
    const rows=[0,.11,.33,.56,.71,.91,.94,.98,1]
    loft([[vertex(at(0,0,-1),shadow)],...rows.map((t,i)=>outline.map(([u,d,c],j)=>
      vertex(at(u,t,d),i===6?twill:c,.93+.18*sin(i*2+j)))),
      [vertex(at(0,1,-2),wine)]])
    function stitch(points,c){
      const [[x1,y1],[x2,y2],[x3,y3]]=points
      if((x2-x1)*(y3-y1)>(x3-x1)*(y2-y1))points.reverse()
      prism(...[-2,9].map(d=>points.map(([u,t])=>vertex(at(u,t,d),c))))
    }
    for(const s of [-1,1]){
      const a=(u,d)=>[u,.71+s*(d+.123*(u+.72))]
      stitch([a(-.78,-.017),a(.81,-.025),a(.81,.002)],wheat)
      for(let i=0;i<5;i++){
        const u=-.6+.272*i
        stitch([a(u,0),a(u+.29,0),a(u+.09,.055)],twill)
      }
    }
    for(let i=0;i<7;i++){
      const u=-.873+.29*i
      sweep([[at(u,.965,-1),0,red],[at(u,.994,-1),w*.115,cord],
        [at(u,1.037,-1),w*.103,twill],[at(u,1.055+.011*sin(i*4),0),0,cord]],4)
    }
  }
  panel(292,306,96,37,226,17)
  panel(352,278,121,17,154,9)

  // A small leather pouch hangs under the waist, with its own flap.
  block([[207,454,40,shadow],[205,439,58,20,12,leather],[206,413,62,35,23,clay],
    [212,365,63,35,24,belt,-8],[215,340,64,29,19,leather,-8],
    [216,315,60,28,20,belt,-6],[214,294,43,leather]],8)
  block([[210,388,81,shadow],[211,383,90,29,9,cord,-6],[212,378,88,34,13,bronze,-7],
    [213,355,85,32,16,leather,-8],[214,339,74,29,13,belt,-9],[221,330,55,belt]],8)
  sweep([[q(174,389,55),0,bronze],[q(180,403,79),6,cord],
    [q(204,414,89),5,leather],[q(231,405,79),6,cord],[q(239,385,61),0,bronze]],6)

  // Stone grain. White strata cross the knuckle of the raised knee
  // and the shoulder, with narrow, darker clefts on the chest.
  function seam(rows,c,r=3){
    sweep(rows.map(([x,y,z],i)=>[q(x,y,z),!i||i===rows.length-1?0:r,c]),5,front,rock)
  }
  seam([[481,374,63],[506,386,100],[516,397,112],[529,412,117],[543,431,107],[545,442,99]],quartz,5)
  seam([[461,400,72],[479,404,102],[499,414,113],[519,436,118],[532,454,108]],oat,4)
  seam([[61,154,25],[93,126,84],[129,101,78],[157,87,70],[192,87,63],[214,79,34]],quartz,5)
  seam([[97,154,44],[104,139,95],[129,124,92],[148,111,85],[166,115,65]],oat,5)
  seam([[168,134,48],[203,159,103],[233,189,119],[264,213,111],[283,228,90]],stone)
  seam([[199,185,92],[222,201,115],[238,214,110],[254,218,97]],umber,2)
  seam([[386,367,48],[407,342,114],[424,328,120],[433,304,115],[441,298,91]],clay)
  seam([[78,237,19],[95,214,38],[122,196,47],[148,181,32]],clay,2)
  seam([[84,334,119],[112,321,129],[133,304,109],[155,292,70]],clay,2)
  seam([[61,417,144],[94,420,190],[131,437,210],[173,438,210],[197,421,159]],stone,2)
  seam([[105,455,179],[128,451,229],[153,450,244],[180,458,235],[211,467,183]],clay,2)
  seam([[372,305,53],[377,318,104],[383,341,105],[380,382,102],[375,405,73]],cord,8)

  seam([[389,173,117],[396,164,132],[403,151,133],[411,138,118]],leather,3)
  seam([[327,283,116],[341,275,130],[351,272,132],[366,265,136],[377,251,111]],leather,5)
  seam([[393,148,-92],[425,147,-135],[437,152,-142],[446,169,-146],[456,189,-139]],oat,4)
  seam([[70,262,-35],[79,231,-106],[110,218,-122],[139,204,-131],[154,185,-113]],quartz,6)
  seam([[154,515,-98],[163,518,-144],[197,513,-159],[216,500,-154],[241,485,-129]],stone,4)
  seam([[171,107,-166],[207,128,-189],[251,153,-200],[302,180,-194],[355,199,-146]],stone,2)

  // Little pockets of growth in the cracks, with gold centres in
  // the open flowers. The two gardens lead the eye to opposite hands.
  function sprig(x,y,z,r,tilt){
    const local=(u,t,d)=>q(x+u,y+t+tilt*d,z+d-tilt*t)
    loft([[vertex(local(0,5,-26),umber)],...[
      [-17,1.1,stone],[0,1,moss],[6,.8,fern]
    ].map(([d,w,c],i)=>ring(8,(a,j)=>vertex(local(r*w*cos(a),-r*w*.84*sin(a),d),
      j%2&&i===2?moss:c,.89+.31*sin(a)))),[vertex(local(1,-4,9),moss)]])
    for(const [u,t,w,c] of [[-.68,.12,.46,lilac],[.09,-.38,.71,lilac],[.48,.43,.36,cream]]){
      const at=(a,h,d)=>local(r*(u+w*h*cos(a)),r*(t-w*h*sin(a)),d)
      loft([[vertex(at(0,0,-7),moss)],ring(12,(a,j)=>vertex(
        at(a,j%2?.62:1,11+3*cos(a*4)),j%2?(c===lilac?violet:cord):c)),
        ring(12,a=>vertex(at(a,.22,13),honey)),[vertex(at(0,0,16),wheat)]])
    }
  }
  sprig(60,221,11,24,-.2)
  sprig(39,271,49,26,-.15)
  sprig(49,312,86,28,-.24)
  sprig(74,346,123,22,-.23)
  sprig(473,87,-25,19,-.72)
  sprig(506,113,-17,24,-.77)
  sprig(538,137,-6,17,-.56)
  return finish(1,.91784,.80599)
}
