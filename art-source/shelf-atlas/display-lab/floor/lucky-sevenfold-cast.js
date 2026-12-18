// Lucky Sevenfold, Gallery 469. Seven diamonds peer over the grin.
// The card points, coat tails and even the shoes echo that cut.
import {v,ring,up,front,sculpt} from './cast-loft.js'

const {sin,cos,max,PI}=Math
const jade=0x104e38,pine=0x0b3025,leaf=0x227252,deep=0x09241f
const burgundy=0x4c122a,berry=0x721c37,ruby=0x912648,claret=0x351227
const waistcoat=0x482831,hide=0x5a3830,leather=0x2e1c25,ink=0x190d17
const brass=0xae6c29,bronze=0x673711,gold=0xf4b74d,gilt=0xffda79
const ivory=0xedd1af,pearl=0xfff0d7,bone=0xaa8062

export function luckySevenfoldCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const yaw=.406,q=(x,y,z)=>v(x,630-y,z).applyAxisAngle(up,yaw)
  const face=front.clone().applyAxisAngle(up,yaw)
  const gloss=(p,n,c)=>vertex(p,c,.78+.31*n.y-.24*n.x+.25*n.z,
    .23*max(0,n.y*.55+n.z*.65-n.x*.52)**12)
  const curve=(list,n=6,normal=face)=>sweep(list.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,normal,gloss)
  function lathe(rows,n=10){
    loft(rows.map(([x,y,z,w,d,c,h=0])=>w?ring(n,a=>
      vertex(q(x+w*sin(a),y+h*sin(a),z+d*cos(a)),c,.79+.29*cos(a)-.24*sin(a))):[vertex(q(x,y,z),c)]))
  }
  function gem(x,y,z,w,h,c,k=0,b=0,depth=9){
    const at=(u,t,d,col,gain=1)=>vertex(q(x+w*u,y-h*t+w*u*k,z+d+b*u*w),col,gain)
    loft([[at(0,0,-depth,c)],[at(1,0,0,c,.8),at(0,1,0,c,1.34),at(-1,0,0,c,1.13),
      at(0,-1,0,c,.49)],[at(0,0,depth,c,1.26)]])
  }

  // A low ridge runs horizontally across the bent fan of the head.
  // The broad flat facets give the smaller eyes their own planes.
  const fan=[[65,86,105,28],[108,69,119,47],[153,52,129,71],[189,41,144,87],
    [233,29,157,97],[274,24,164,105],[317,27,155,103],[355,23,138,96],
    [392,21,105,78],[425,24,70,56],[454,21,42,28]]
  const edge=[[0,0],[.07,.57],[.25,.94],[.49,1],[.75,.97],[.95,.78],
    [1,.33],[.96,-.27],[.7,-.75],[.39,-.82],[.14,-.63]]
  loft([[vertex(q(28,86,-17),deep)],...fan.map(([x,a,b,d],i)=>edge.map(([t,w],j)=>
    vertex(q(x,a+(b-a)*t,d*w-13),j===1?leaf:j===5||j===8?pine:j===10?leaf:jade,
      .81+.39*(.5-t)+.23*w+.16*sin(i*2+j*4.1)))),[vertex(q(478,12,-17),jade)]])
  for(const row of [
    [[130,93,25,0,pine],[77,94,21,9,bone,15],[44,95,3,10,ivory,14],[24,79,-8,0,pearl]],
    [[80,75,2,0,pine],[124,68,16,10,ivory,7],[169,76,55,0,pearl]],
    [[194,50,35,0,pine],[170,51,28,12,ivory,13],[140,38,2,0,pearl]],
    [[178,53,38,0,pine],[192,49,44,13,bone],[227,60,70,0,pearl]],
    [[235,42,26,0,pine],[254,23,42,19,ivory,15],[231,7,1,0,pearl]],
    [[272,25,3,0,ivory],[287,25,35,15,ivory,11],[298,43,83,0,pearl]],
    [[294,33,31,0,leaf],[305,24,30,12,ivory,10],[329,24,32,0,pearl]],
    [[355,35,28,0,pine],[385,27,33,11,ivory,15],[370,12,3,0,pearl]],
    [[405,45,31,0,pine],[439,31,21,10,ivory,12],[466,24,1,8,ivory,11],[480,9,-13,0,pearl]]
  ])curve(row,5)
  for(const [x,y,z,w,h,k,b] of [
    [198,75,80,28,11,.22,.25],[230,94,87,28,11,.28,.16],
    [277,65,95,45,22,-.02,.03],[327,89,92,24,10,-.31,-.12],
    [344,48,85,26,12,-.38,-.23],[374,73,76,16,8,-.53,-.39],
    [399,50,64,16,8,-.39,-.55]]){
    const eye=(u,t,d,c,g=1)=>vertex(q(x+u*w,y-t*h+u*w*k,z+d+b*w*u),c,g)
    loft([[eye(0,0,-21,deep)],...[[1,-2,bone],[.94,3,pearl],[.73,4,ivory],
      [.67,2,bronze],[.48,6,gold]].map(([r,d,c])=>[eye(r,0,d,c,.9),
        eye(0,r,d,c,1.28),eye(-r,0,d,c),eye(0,-r,d,c,.68)]),[eye(0,0,9,gilt)]])
    loft([[eye(0,0,1,bronze)],[eye(.12,0,10,ink),eye(-.082,.53,8,ink),
      eye(-.14,0,10,ink),eye(.058,-.53,8,ink)],[eye(0,0,11,ink)]])
  }

  // Two interleaved rows of gold teeth follow the same upward arc.
  const jaw=[[161,91,95,53],[180,95,114,65],[198,103,127,74],[217,108,138,80],
    [238,112,146,85],[260,115,151,88],[283,116,153,89],[307,114,151,88],
    [330,110,143,85],[351,103,130,78],[369,93,115,72],[387,81,96,63],[402,71,73,54]]
  loft([[vertex(q(153,88,46),deep)],...jaw.map(([x,t,b,z])=>[
    vertex(q(x,t-3,z-16),deep),vertex(q(x,t-2,z+3),jade),vertex(q(x,t+3,z+4),ink),
    vertex(q(x,b-3,z+3),ink),vertex(q(x,b,z+3),gold),vertex(q(x,b+4,z-7),jade),
    vertex(q(x,b-1,z-25),deep)]),[vertex(q(409,68,46),deep)]])
  for(let i=1;i<jaw.length-2;i++){
    const [x,t,b,z]=jaw[i],[X,T,B,Z]=jaw[i+1]
    const cx=(x+X)/2,cy=(t+T+b+B)*.25,cz=(z+Z)*.5
    const w=(X-x)*.55,h=(b+B-t-T)*.25-2
    for(const s of [-1,1]){
      const row=(a,k,c)=>ring(6,u=>vertex(q(cx+w*k*sin(u),cy+h*(s*.51+a)+.25*(T+B-t-b)*sin(u),
        cz+4+.5*(Z-z)*sin(u)+6*cos(u)),c,.8+.26*cos(u)-.24*sin(u),
      .28*max(0,.79*cos(u)-.61*sin(u))**9))
      loft([[vertex(q(cx,cy+h*(s*.51+.56),cz),bronze)],row(.39,.84,brass),row(0,1,gold),
        row(-.38,.88,gilt),[vertex(q(cx,cy+h*(s*.51-.54),cz+2),bronze)]])
    }
  }

  // A high collar lined in quilted red. Its upper lip is gold on
  // either side, then turns inward behind the head.
  lathe([[354,351,0,0,0,deep],[354,327,0,61,51,pine],[349,292,-1,55,47,jade],
    [322,256,-6,75,59,jade],[292,213,-6,97,68,pine],[291,192,-6,69,50,pine],
    [290,149,-7,35,35,deep],[287,100,-8,0,0,deep]])
  lathe([[355,348,34,0,0,ink],[359,316,42,42,19,leather,-7],
    [347,273,46,42,24,waistcoat,-8],[318,224,39,51,28,burgundy,1],
    [300,204,23,42,22,waistcoat],[296,186,6,0,0,leather]],8)
  const collar=[[vertex(q(345,213,73),deep)]]
  for(let i=0;i<=14;i++){
    const a=(.265+i*.105)*PI,r=Math.cos(a),u=sin(a)
    const pt=(w,d,y,c)=>vertex(q(288+w*u,y-11*u-9*r+16*r*r,d*r-19),c,.93+.26*sin(10*a)-.25*u)
    collar.push([pt(80,62,232,pine),pt(93,74,190,jade),pt(124,107,153,leaf),
      pt(155,131,132,gold),pt(150,124,128,ivory),pt(139,117,133,berry),
      pt(113,98,153,burgundy),pt(83,61,187,claret),pt(72,51,223,pine)])
  }
  collar.push([vertex(q(238,208,38),pine)])
  loft(collar.reverse())
  for(const s of [-1,1]){
    curve([[291+s*71,189,31,0,pine],[298+s*61,210,58,11,jade,16],
      [321+s*49,235,67,10,berry,21],[342+s*40,277,61,11,burgundy,17],
      [354+s*43,317,46,10,burgundy,12],[352+s*42,339,41,0,claret]],6)
    curve([[293+s*57,198,49,0,brass],[308+s*52,219,71,5,gilt],
      [330+s*44,247,76,4,gold],[348+s*34,282,72,4,brass],
      [357+s*32,322,52,0,gold]],4)
    for(const [x,y,z] of [[335,257,67],[351,284,67]])gem(x+17*s,y-6*s,z-3*s,7,9,gold,-.12,0,7)
  }
  curve([[155,154,39,0,ivory],[185,159,68,5,brass],[240,163,77,5,gold],
    [268,174,72,6,gilt],[281,206,66,4,brass],[298,225,49,0,ivory]],4)
  curve([[414,130,19,0,gold],[397,136,42,6,brass],[371,151,61,5,gold],
    [356,176,59,5,gilt],[357,208,47,0,brass]],4)
  curve([[251,215,52,0,gold],[277,234,78,12,pine,19],
    [291,256,75,7,leaf,11],[310,283,60,0,gilt]],6)
  curve([[284,237,64,0,ivory],[264,232,84,4,gilt],[278,219,88,4,gold],
    [291,245,87,4,brass],[302,272,67,0,brass]],4)
  gem(321,222,68,15,22,gilt,-.28,0,10)
  gem(321,222,77,8,13,ruby,-.28,0,8)

  // The tails flare out behind the hips. Two gold edges enclose each
  // wine-red lining. Thin diagonal ribs leave one broad green back.
  for(const s of [-1,1]){
    const rows=[[356+41*s,315,-19,29,27],[356+69*s,353,-34,41,37],
      [343+105*s,388,-64,46,40],[329+146*s,412,-92,41,42],
      [322+179*s,441,-111,30,39],[319+194*s,475,-118,18,36],
      [316+206*s,515,-114,2,22]]
    const panels=[[vertex(q(356+25*s,306,-8),pine)]]
    for(const [i,[x,y,z,u,h]] of rows.entries()){
      const col=(r,d,c,g=1)=>vertex(q(x-s*r*u,y+r*h-19*s,z+d),c,g)
      const m=i%2?.75:1
      const cross=[col(-1,0,brass),col(-.91,5,gilt),col(-.78,6,burgundy,m),
        col(0,9,berry,m),col(.83,5,claret,m),col(.96,4,gold),col(1,-2,brass),
        col(.87,-7,jade,m),col(0,-15,leaf,m),col(-.84,-6,jade,m)]
      panels.push(s<0?cross.reverse():cross)
    }
    panels.push([vertex(q(316+208*s,536-19*s,-109),gold)])
    loft(panels)
    for(const [i,[x,y,z,u,h]] of rows.entries()){
      if(!i||i===6)continue
      const d=y-19*s
      gem(x,d,z+9,4,4,brass,.2*s,0,4)
      for(const t of [-.61,.61]){
        gem(x-s*t*u,d+h*t,z+8,3,3,brass,.2*s,0,6)
      }
      if(i===3||i===4){
        gem(x,d,z-16,15,23,brass,.3*s,0,8)
        gem(x,d,z-20,7,15,jade,.3*s,0,8)
      }
    }
  }

  // Puffed breeches, pointed greaves and little white daggers of
  // shoes. Both heels plant below the long sweeping points.
  for(const s of [-1,1]){
    const x=s<0?253:380,z=s<0?48:-32
    lathe([[x,535-28*s,z,0,0,claret],[x,517-23*s,z,18,20,claret,9*s],
      [x+13,482-15*s,z,45,46,burgundy,18*s],
      [x+22,448-11*s,z,63,64,berry,12*s],[x+35,403-6*s,z-5,72,70,burgundy,10*s],
      [x+43-7*s,362,z-11,58,61,berry,-14],[354+42*s,327,z-12,42,48,claret,-9],
      [354+26*s,303,z-8,0,0,burgundy]],10)
    curve([[x+44,344,z+22,0,brass],[x+37,379,z+51,4,gold],
      [x+10,411,z+64,3,brass],[x-8,454-4*s,z+55,4,gold],
      [x-12,488-13*s,z+38,3,brass],[x-5,525-27*s,z,0,gold]],4)
    const u=x+25*s,h=553-3*s
    curve([[x+4,460-8*s,z,0,pine],[x,517-22*s,z,24,deep],
      [u,h+3,z+13,19,jade],[u+9*s,585,z+20,20,pine],[u+18*s,603,z+25,0,jade]])
    lathe([[x,537-19*s,z,0,0,deep],[x,529-18*s,z,21,22,bone,-9*s],
      [x,512-17*s,z,30,32,ivory,-2*s],[x,507-17*s,z,33,34,pearl,-2*s],
      [x,501-17*s,z,28,30,bone,-2*s],[x,492-17*s,z,0,0,deep]],8)
    gem(x,530-18*s,z+23,17,24,ivory,-.42*s,0,8)
    const b=u+8*s
    curve([[u,572,z+10,0,deep],[b-12*s,587,z+19,20,pine,21],
      [b+4*s,600,z+28,21,jade,19],[b+14*s,603,z+32,22,brass,20],
      [b+20*s,606,z+35,21,gilt,19],[b+26*s,609,z+38,19,pine,17],
      [b+38*s,612,z+42,19,bone,16],[b+46*s,616,z+44,15,ivory,13],
      [b+68*s,630,z+46,0,pearl]],6)
    lathe([[b,630,z+20,0,0,deep],[b,630,z+20,13,16,deep],
      [b,621,z+20,17,20,brass],[b,603,z+22,17,17,jade],[b,591,z+22,0,0,deep]],6)
    gem(x+12,443-12*s,z+64,28,53,ivory,-.45*s,0,11)
    curve([[x+24,382,z-18,0,brass],[x+35,401,z-74,4,brass],
      [x+29,447,z-64,3,gold],[x+17,488-14*s,z-45,3,brass],[x+2,506-18*s,z-7,0,gold]],4)
    curve([[x-2,518-16*s,z+14,0,brass],[x+13*s,549-3*s,z+29,5,gold],
      [u+10*s,565,z+33,5,brass],[u+21*s,571,z+16,0,gilt]],5)
    gem(x+12,443-12*s,z+72,21,41,burgundy,-.45*s,0,8)
  }

  // The diamond motif runs down the spine as well as the chest.
  for(const [x,y,z,w,h] of [[296,165,-130,27,26],[301,213,-85,17,16],
    [345,281,-58,13,13],[345,322,-75,11,11]]){
    gem(x,y,z,w,h,gold,-.22,0,17)
    gem(x,y,z-9,w*.59,h*.64,burgundy,-.22,0,12)
  }

  for(const s of [-1,1]){
    curve([[279+s,46,-45,0,pine],[270+41*s,54,-87,7,leaf,11],
      [268+89*s,61,-89,5,jade,8],[275+134*s,56+20*(1-s),-55,0,pine]],5)
    curve([[280+s,106,-54,0,pine],[272+43*s,94,-89,5,pine,7],
      [279+87*s,78,-82,5,leaf,6],[272+143*s,66+15*(1-s),-46,0,pine]],5)
  }
  gem(271,75,-100,25,21,leaf,-.16,0,14)
  gem(271,75,-110,18,13,pine,-.16,0,6)

  // Leather belt, hollow buckle, and a fan of diamond cards.
  lathe([[357,355,1,0,0,ink],[357,342,1,72,71,leather,-13],
    [354,338,1,75,74,hide,-13],[351,310,0,74,73,hide,-11],
    [347,306,0,71,69,bronze,-11],[347,287,0,0,0,ink]],12)
  loft([[26,0,bronze],[28,7,gold],[17,9,gilt],[14,0,brass]].map(([r,d,c])=>
    ring(4,a=>vertex(q(368+r*cos(a+.28),322-r*sin(a+.28),71+d),c))),true)
  for(const s of [-1,1]){
    gem(361+34*s,324-s*8,60-6*s,6,7,gold,0,-.28*s,12)
    for(let i=0;i<2;i++){
      const x=351+s*(27+i*21),y=367-11*i-s*5,z=88-12*i,a=s*(.24+.16*i)
      curve([[x,317,z-47,0,bronze],[x,y-30,z,6,brass,15],
        [x+a*19,y-23,z+6,4,ivory,16],[x+a*56,y+22,z+12,4,pearl,16],
        [x+a*66,y+27,z+12,4,gold,15],[x+a*69,y+29,z+10,0,brass]],4)
      gem(x+a*39,y,z+13,9,17,i?burgundy:gold,-a,0,6)
    }
  }

  // The left hand drapes over the belt, thumb at the back. The far
  // hand catches the coin on the very tip of an ivory nail.
  curve([[255,232,-12,0,pine],[218,229,-1,37,jade],[169,244,3,26,leaf],
    [104,280,10,20,jade],[74,300,15,21,jade],[69,322,26,20,pine],[87,338,36,19,jade],[119,341,47,30,leaf],
    [179,360,80,28,jade],[226,367,107,25,pine],[250,360,119,0,deep]],8)
  curve([[324,224,-14,0,pine],[367,230,-16,32,jade],[416,261,-1,22,pine],
    [450,300,6,20,jade],[475,307,17,17,deep],[490,276,49,28,leaf],
    [503,238,86,24,jade],[516,207,101,0,pine]],8)
  for(const row of [
    [[134,223,7,0,pearl],[156,216,9,15,ivory,8],[185,214,18,33,pearl,13],
      [222,225,23,40,ivory,12],[236,249,43,0,bone]],
    [[346,195,-21,0,bone],[369,202,-5,24,ivory,12],[388,218,8,17,pearl,11],[390,241,19,0,bone]],
    [[151,268,16,0,bone],[171,246,31,11,ivory,8],[190,237,38,8,pearl,7],[215,247,27,0,bone]],
    [[65,301,13,0,bone],[74,324,49,11,pearl,15],[105,337,68,10,ivory,10],
      [149,352,98,7,pearl,8],[201,372,114,0,bone]],
    [[84,337,42,0,ivory],[80,348,42,10,bone,7],[91,364,57,0,pearl]],
    [[466,322,24,0,bone],[472,305,48,11,ivory,16],[479,280,79,9,pearl,8],[495,242,104,0,ivory]],
    [[472,294,57,0,bone],[485,295,69,9,ivory,7],[509,273,83,0,pearl]]
  ])curve(row,6)
  lathe([[225,397,89,0,0,pine],[236,388,102,28,28,jade],
    [245,362,105,41,30,pine],[253,342,102,28,25,pine],[260,315,87,0,0,jade]],7)
  lathe([[507,254,65,0,0,deep],[508,224,91,21,23,pine],
    [518,193,101,35,26,pine],[523,165,105,33,25,leaf],[523,143,97,0,0,pine]],7)
  for(let i=-1;i<=1;i++){
    const x=267-11*i,y=359+30*i
    curve([[218,y+10,94,0,deep],[228,y+9,126,14,pine],[x-11,y,145,16,jade],
      [x+13,y-9,137,15,leaf],[x+26,y-9,111,0,deep]],6)
    gem(x+9,y-4,153,18,17,ivory,-.45,0,15)
    const a=480-6*i,b=179+27*i
    curve([[534,b-9,77,0,pine],[533,b+2,121,12,i%2?pine:leaf],[517,b+3,139,15,i%2?jade:leaf],
      [a+12,b-5,139,13,pine],[a-8,b-17,119,0,deep]],6)
    gem(a,b-7,145,17,17,ivory,.25,0,14)
    curve([[541-10*i,b-9,99,0,bone],[540-10*i,b-4,125,12,ivory],
      [532-10*i,b+5,143,9,bone],[532-10*i,b+27,148,0,pearl]],4)
  }
  curve([[213,367,80,0,pine],[231,341,87,13,jade],
    [249,320,83,14,ivory],[274,312,87,0,pearl]],6)
  curve([[541,181,100,0,pine],[537,152,103,19,jade],[523,134,94,15,leaf],
    [516,116,98,14,pine],[518,102,101,14,ivory],[534,84,111,10,pearl],
    [537,66,102,0,bone]],6)

  // An edge-on token. The notches continue around to its reverse.
  const chip=(a,r,d)=>q(530+r*cos(a)+r*sin(a)*.51,60-r*sin(a)*.69+.25*d,118+d+r*sin(a)*.65)
  loft([[vertex(chip(0,0,-9),brass)],...[[17,-8,gold],[26,-8,ivory],[27,5,ivory],
    [24,9,gold],[17,9,ivory],[14,7,brass]].map(([r,d,c],i)=>
    ring(12,(a,j)=>vertex(chip(a,r,d),j%2&&i>0&&i<4?bronze:c))),
  [vertex(chip(0,0,10),gilt)]])
  return finish(.78133,1,.57326)
}
