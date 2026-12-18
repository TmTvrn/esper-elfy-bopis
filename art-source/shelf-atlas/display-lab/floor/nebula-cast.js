// Nebula, Gallery 779. A pair of stars for eyes, a spiral galaxy at
// the heart, and a chain of warm lights circling the extended wrist.
import {v,up,front,right,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs,PI}=Math
const deep=0x0b0920,ink=0x12112b,navy=0x171839,velvet=0x181334,
  indigo=0x2d3063,blue=0x365fa0,teal=0x35879e,sea=0x63cfda,
  violet=0x664484,grape=0x4e285f,orchid=0xb6448a,rose=0xf073a4,
  pink=0xff91c0,lilac=0xb18ccd,ice=0xc2dfff,white=0xfffcee,
  sun=0xffe598,gold=0xffb75f,glow=0xfff6c8,amber=0xdb7246,
  stone=0x55576e,steel=0x9295b0,silver=0xe2d9dc,charcoal=0x232136,
  silk=0x38354e,coal=0x171322,plum=0x6f295f

export function nebulaCast(){
  const {vertex,sweep,stitch,loft,finish}=sculpt()
  const q=(x,y,z)=>v(x,632+.077*z-y,z).applyAxisAngle(up,.017)
  const line=(rows,n=8,coat)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,coat)
  function flare(p,n,r,c=ice,star=false){
    const u=abs(n.y)>.93?right.clone():v(n.z,0,-n.x).normalize()
    const t=n.clone().cross(u).normalize()
    loft([[vertex(p.clone().addScaledVector(n,-r*.9),violet)],
      ring(star?8:3,(a,j)=>{
        if(star)a+=.28
        const l=r*(star&&j%2?.17:1)
        return vertex(p.clone().addScaledVector(u,l*cos(a))
          .addScaledVector(t,l*sin(a)).addScaledVector(n,.37),c)
      }),[vertex(p.clone().addScaledVector(n,.6*r),white)]])
  }
  function night(p,n,c,i,j){
    const k=sin(j*3.61+i*2.58),h=sin(j*1.72-i*1.27)
    const dust=k>.64
    const edge=abs(n.z)<.29
    const hue=edge?(dust?lilac:violet):h>.89?teal:h<-.71?plum:c
    if(k>.65)flare(p,n,1.7+.82*h,h<0?pink:ice)
    return vertex(p,hue,.67+.25*n.z+.16*n.y-.13*n.x+.36*k,dust?.018:0)
  }

  // A wave runs out from each shoulder. The two sides of the cloak
  // are stitched together all the way round the undulating hem.
  const outer=[],lining=[]
  for(const [i,[x,y,z,w,d,h]] of [[326,110,4,47,46,13],[336,138,7,70,58,8],
    [338,197,2,67,75,8],[327,243,0,64,96,23],[302,288,1,99,121,27],
    [309,334,-6,160,133,26],[310,361,-9,184,129,28],
    [310,385,-6,194,123,31],[314,409,-3,196,117,44],
    [309,431,-4,182,117,57],[302,452,-9,167,113,66],
    [294,474,-7,148,113,72]].entries()){
    const a=[],b=[]
    for(let j=0;j<=20;j++){
      const t=j===0?0:j===20?1:.012+(j-1)*.0542
      const angle=-.57+(PI+1.14)*t,u=-cos(angle),f=-sin(angle)
      const fold=(8+i*.33)*sin(angle*7-.45*i)
      const l=(1+f)*.59
      const y0=y+h*(l-.68*u)+.42*fold
      const p=r=>q(x+(w+fold+r)*u,y0,z+(d+fold+r)*f)
      const rim=j===0||j===20
      const k=sin(j*3.84+i*2.49),hue=cos(i*.9-j*1.13)
      const n=v(u,0,f).normalize()
      const tint=hue>.93?indigo:k>.77?navy:ink
      const tint2=k>.74&&hue<-.4?grape:k<-.93&&hue<-.8?teal:hue>.82?indigo:velvet
      const P=p(0),Q=p(-6)
      if(!rim&&k<-.34)flare(P,n,1.38+.72*hue,j%3?ice:lilac)
      if(!rim&&hue<-.36)flare(Q,n.clone().negate(),1.74+.85*k,i%3?ice:pink,k>.89)
      a.push(vertex(P,rim?steel:tint,.96+.36*k-.21*u+.21*cos(j*3.13)))
      b.push(vertex(Q,rim?silver:tint2,.75-.27*f+.22*k))
    }
    if(i){
      stitch(outer[i-1],a)
      // Match the diagonal on both sides of the thin velvet.
      const old=lining[i-1]
      for(let j=0;j<old.length-1;j++){
        stitch([old[j],b[j]],[old[j+1]])
        stitch([old[j+1],b[j]],[b[j+1]])
      }
    }
    outer.push(a)
    lining.push(b)
  }
  stitch(lining[0],outer[0])
  stitch(outer.at(-1),lining.at(-1))
  stitch(outer.map(r=>r[0]),lining.map(r=>r[0]))
  stitch(lining.map(r=>r.at(-1)),outer.map(r=>r.at(-1)))

  // The second fold falls behind the ankles. The figure lands on
  // the point of the further shoe, just as in the little print.
  line([[306,305,-66,0,navy],[344,350,-63,22,indigo,47],
    [343,415,-69,23,velvet,36],[320,472,-76,21,ink,48],
    [316,520,-75,15,navy,31],[345,553,-70,0,indigo]],9,night)
  line([[318,266,-21,0,navy],[346,299,-14,31,silk],[355,331,-21,32,charcoal],
    [357,377,-37,27,stone],[334,427,-52,28,charcoal],[313,473,-64,23,silk],
    [293,521,-71,17,navy],[276,553,-73,14,velvet],[264,580,-73,13,grape],
    [260,602,-73,0,coal]],9)
  const shoe=[[vertex(q(258,632-.077*75,-75),coal)]]
  for(const [i,[x,y,w,d,c]] of [[258,632,5,6,steel],[258,619,9,13,charcoal],
    [258,599,12,17,silk],[259,578,14,18,coal],[262,563,12,16,charcoal],
    [261,553,8,12,silk]].entries()){
    shoe.push(ring(8,(a,j)=>{
      const Z=-75+d*cos(a)
      return vertex(q(x+w*sin(a),y+Z*.077,Z),c,.82+.23*cos(a)-.14*sin(a)+.31*sin(i*5+j*2.7))
    }))
  }
  shoe.push([vertex(q(262,543,-75),coal)])
  loft(shoe)
  line([[302,249,24,0,ink],[317,282,34,33,charcoal],[331,318,43,29,silk],
    [348,350,53,25,charcoal],[360,373,68,28,silk],[359,388,79,22,charcoal],
    [334,406,89,21,grape],[309,424,91,26,violet],[288,453,97,19,indigo],
    [269,480,98,13,navy],[252,503,94,14,plum],[243,518,88,0,indigo]],10,
    (p,n,c,i,j)=>i>5?night(p,n,c,i,j):vertex(p,c,.9+.21*n.z-.22*n.x+.26*sin(i*4+j*2.9)))
  line([[262,475,91,0,coal],[251,486,92,11,stone],[242,505,89,14,charcoal],
    [235,526,83,11,coal],[234,549,78,8,silk],[239,562,73,0,coal]],8)
  for(const [x,y,z] of [[249,477,95],[257,547,-72]]){
    line([[x,y+17,z,0,ink],[x,y+5,z,7,steel],[x,y,z,7,silver],
      [x,y-6,z,4,stone],[x,y-8,z,0,white]],7)
  }
  // Two asymmetric panels flare away from the belt.
  line([[330,278,-20,0,coal],[348,292,-11,21,charcoal,35],
    [365,317,-4,18,silk,26],[388,338,3,0,coal]],7)
  line([[331,271,21,0,coal],[316,292,37,20,silk,25],[316,328,54,15,charcoal,23],
    [312,353,58,11,silk,16],[301,375,67,0,coal]],8)

  // The chain drops from the far hip to the lower edge of the sash.
  for(const [i,[x,y,z]] of [[302,312,58],[316,309,68],[331,302,71],
    [346,295,71],[359,286,70],[369,276,64],[377,263,57],[380,250,46]].entries()){
    loft(ring(9,a=>ring(4,(b,j)=>{
      const r=8.5+2*cos(b)
      return vertex(q(x+r*cos(a),y-r*sin(a),z-2*sin(b)+r*sin(a)*(i%2?.46:-.39)),
        j%2===0?silver:steel,.81+.21*sin(a)-.17*cos(a)+.25*cos(b))
    })),true)
  }

  line([[291,305,36,0,coal],[302,312,61,1.4,steel],[326,306,71,1.4,stone],
    [348,293,72,1.4,steel],[369,275,64,1.4,silver],[378,262,55,1.4,stone],
    [380,250,47,1.4,steel],[376,230,27,0,ink]],4)
  line([[331,327,18,0,deep],[334,297,14,45,navy],[337,259,16,45,ink],
    [342,224,19,36,velvet],[351,192,21,41,grape],[345,158,17,42,ink],
    [332,133,13,38,indigo],[328,119,11,31,deep],[325,101,6,0,velvet]],13,night)
  line([[339,153,18,0,ink],[331,131,18,16,indigo],[324,110,19,15,grape],
    [314,89,22,15,navy],[301,76,22,17,velvet],[297,59,21,0,navy]],9,night)
  // A spiral with a white-hot core crosses the chest diagonally.
  const heart=(t,w,h,z)=>{
    const u=w*cos(t),k=h*sin(t)
    return q(354+.8*u-.6*k,198-.6*u-.8*k,z-.27*u)
  }
  const disk=[[vertex(q(350,194,39),grape)]]
  for(const [i,[w,h,z,c]] of [[47,28,50,grape],[43,25,59,violet],
    [35,21,63,orchid],[28,16,66,plum],[22,12,68,amber],
    [16,10,70,rose],[12,7,71,sun],[8,5,73,glow]].entries()){
    disk.push(ring(18,(a,j)=>{
      const k=sin(2*a-i*1.6)
      return vertex(heart(a,w+k,h+.4*k,z),k>.52&&i<5?pink:c,
        .78+.28*k+.23*cos(j*3.28+i*5.6))
    }))
  }
  disk.push([vertex(q(354,198,75),white)])
  loft(disk)
  for(const s of [0,PI]){
    const path=[]
    for(let j=0;j<=18;j++){
      path.push([heart(s+j*.38,42-j*1.95,22-j*.98,58+j*.9),
        j&&j<18?1.6:0,j<7?rose:j<13?amber:glow])
    }
    sweep(path,4,front)
  }

  // Long bare arms. One hand brushes her collarbone and the fingers of
  // the other extend through the halo on her wrist.
  line([[315,145,18,0,coal],[292,150,26,20,plum],[268,177,35,16,navy],
    [241,203,47,11,violet],[220,221,56,15,indigo],[186,238,66,11,grape],
    [152,260,79,8,blue],[137,278,87,12,indigo],[121,291,90,9,violet],
    [108,303,92,0,grape]],9,night)
  for(const [x,y,z,a,b,u,h] of [[71,314,84,104,292,22,15],[87,351,93,106,303,13,31],
    [107,347,99,117,303,13,31],[130,328,109,132,293,5,22]]){
    line([[128+(x-100)*.18,281,84+.05*z,0,ink],
      [119+(x-100)*.40,289,85+.09*z,5,grape],
      [a,b,z-1,4.6,violet],
      [x+u,y-h,z,4.1,lilac],
      [x+u*.33,y-12,z+3,3,violet],[x,y,z+7,0,pink]],5)
  }
  line([[350,121,-4,0,ink],[372,145,9,16,navy],[392,172,19,13,plum],
    [405,200,34,15,indigo],[422,209,41,12,violet],[423,184,49,14,grape],
    [418,155,54,9,blue],[416,123,57,7,indigo],[402,115,60,7,violet],
    [380,108,55,0,grape]],8,night)
  for(const [x,y,z] of [[338,111,41],[343,118,47],[357,119,57]]){
    line([[410,119,z-1,0,blue],[393,111,z,5,indigo],[375,99+y*.06,z+3,4,violet],
      [x+11,y-4,z,3,lilac],[x,y,z+1,0,grape]],5)
  }

  for(const [x,y,z] of [[291,146,18],[373,136,7]]){
    line([[x-23,y+23,z+2,0,ink],[x-24,y+4,z+7,7,indigo],[x-18,y-15,z+21,8,steel],
      [x+1,y-22,z+30,8,ink],[x+20,y-17,z+33,8,indigo],[x+29,y+3,z+32,0,steel]],6)
  }
  line([[306,124,14,0,steel],[321,133,46,2,silver],[353,141,61,3,steel],
    [367,133,53,2,silver],[375,121,27,0,indigo]],5)
  line([[349,141,52,0,navy],[351,141,57,10,stone],[352,141,64,9,silver],
    [352,141,69,5,ice],[350,139,71,0,white]],8)

  // A single sweep from the trailing curl to the face.
  line([[186,201,-55,0,lilac],[193,192,-54,4,lilac],[188,184,-53,7,violet],[176,179,-50,10,grape],
    [160,169,-49,18,indigo],[155,150,-48,25,plum],[170,131,-42,32,violet],
    [199,122,-37,30,navy],[225,113,-23,36,teal],[239,97,-14,35,grape],
    [248,77,-8,33,indigo],[258,60,-3,39,indigo],[277,49,5,44,navy],
    [300,43,8,43,grape],[319,42,11,38,indigo],[334,43,10,30,navy],
    [342,45,10,21,indigo],[346,48,10,0,velvet]],15,night)
  for(const [x,y,z,r] of [[287,41,49,12],[331,32,43,9]]){
    line([[x,y,z-21,0,grape],[x,y,z-6,r*1.2,plum],[x,y,z,r*.58,rose],
      [x,y,z+2,0,sun]],8)
    flare(q(x,y,z+1),front,r*1.28,glow,true)
  }
  line([[302,62,31,0,navy],[312,59,45,3,grape],[324,56,45,4,orchid],
    [331,55,41,3,violet],[335,56,24,0,plum]],5)
  line([[302,60,29,0,navy],[313,58,45,1.5,plum],[325,57,47,1.6,ink],[337,56,29,0,navy]],5)

  // The tilted ellipse passes round the wrist in depth.
  loft(ring(30,(a,i)=>ring(5,b=>{
    const u=cos(a),f=sin(a)
    const x=46+1.35*cos(b),y=17+1.35*cos(b)
    return vertex(q(166+.9*x*u-.44*y*f,248+.44*x*u+.9*y*f,77+39*f+1.6*sin(b)),
      i%3?gold:glow,.94+.16*cos(b))
  })),true)
  line([[185,239,70,0,navy],[185,239,59,1.3,amber],
    [186,240,41,1.2,gold],[186,239,36,0,white]],4)
  for(let j=0;j<10;j++){
    const a=j*.2*PI,u=cos(a),f=sin(a)
    flare(q(166+.9*46*u-.44*17*f,248+.44*46*u+.9*17*f,77+39*f),
      front,j%3===0?10:8,gold,true)
  }
  return finish(.59096,1,.390271)
}
