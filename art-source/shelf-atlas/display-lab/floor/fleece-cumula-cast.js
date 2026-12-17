// Fleece Cumula, Gallery 552. A quilted shearer teases a strip of
// fleece out of a cloud. One strand joins the three falling curls.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max}=Math
const iron=0x666472,slate=0x41404f,chrome=0xb9bac8,silver=0xe0dfec,steel=0x93919f
const black=0x312935,light=0xfffbdf,ice=0xfffffc
const wool=0xe2ddec,cream=0xf9f5f0,snow=0xf3eef8,mist=0xc3bacc,shadow=0xa09aab
const oat=0xd5b796,linen=0xfce2bd,twill=0xd4ae83,flax=0xb98c67,thread=0x906545
const hide=0x72442e,leather=0x9b6241,grain=0xc48c5a,coffee=0x482721

export function fleeceCumulaCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,630-y,z).applyAxisAngle(up,-.238)
  const metal=(p,n,c)=>vertex(p,c,.76+.37*n.y-.23*n.x+.26*n.z,
    .32*max(0,-.5*n.x+.52*n.y+.69*n.z)**15)
  const fibre=(p,n,c,i,j)=>vertex(p,c,.86+.19*n.y-.12*n.x+.14*n.z+.09*sin(7.2*i+4.3*j))
  const line=(rows,n=7,normal=front,paint=metal)=>
    sweep(rows.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,normal,paint)

  // The two knees point in opposite directions. Wind a strip of
  // cloth from knee to ankle and flare the feet like small trumpets.
  for(const side of [-1,1]){
    const left=side<0
    const ankle=left?56:182,knee=left?73:164,x=left?118:182,z=left?-56:-42
    const at=t=>[knee+(ankle-knee)*t+(left?-4:2)*sin(PI*t),376+158*t,z-4*sin(PI*t)]
    line([[x+14,131,-53,0,iron],[x+8,180,z,15,iron],[x,222,z,11,chrome],
      [(x+knee)*.5,302,z-6,8,steel],[knee,365,z,10,chrome],[knee,379,z,8,iron],
      [...at(.52),5,steel],[ankle,525,z,6,iron],[ankle,543,z,9,chrome],
      [ankle+(left?0:14),599,z,8,steel],[ankle+(left?0:17),622,z+2,12,chrome],
      [ankle+(left?0:18),626,z+3,0,iron]])
    const foot=ankle+(left?-1:18)
    loft([[vertex(q(foot,630,z),slate)],...[
      [630,15,17,iron],[627,16,19,silver],[618,12,15,chrome],[589,8,9,steel]
    ].map(([y,w,d,c])=>ring(8,a=>vertex(q(foot+w*sin(a)+(left?0:.134*(y-626)),y,
      z+3+d*cos(a)),c,.82-.31*sin(a)+.25*cos(a)))),[vertex(q(foot,571,z),iron)]])
    const wrap=[[vertex(q(...at(1.05)),thread)]]
    for(let i=26;i>=0;i--){
      const t=i/26,[u,y,d]=at(t)
      wrap.push(ring(7,(a,j)=>{
        const r=(i%2?14.4:12.1)+.75*cos(2*i+3*j)
        return vertex(q(u+r*sin(a),y+4.6*sin(a+i*.76),d+r*cos(a)),i%2?linen:oat,
          .84+.18*cos(a)-.17*sin(a)+.11*sin(11*i+j))
      }))
    }
    wrap.push([vertex(q(...at(-.05)),thread)])
    loft(wrap)
    line([[x,154,z,0,iron],[x-4,183,z+6,15,slate],
      [x-1,203,z+6,13,iron],[x,218,z+7,0,steel]],6)
  }

  // The diamond seams run diagonally from pole to pole. Every other
  // vertex stands proud of the stitched edges, like a padded lozenge.
  const coat=(a,t,r)=>q(188+12*sin(t)+r*98*cos(t)*sin(a),
    111-r*(87*sin(t)+18*cos(t)*sin(a)),-49+85*r*cos(t)*cos(a))
  const cols=22,rows=15
  const jacket=[[vertex(coat(0,-PI/2,1),flax)]]
  for(let j=1;j<=rows;j++){
    const t=(j/16-.5)*PI
    jacket.push(ring(cols,(a,i)=>{
      const seam=(i+j)%2
      return vertex(coat(a,t,seam?.974:1.035),seam?oat:linen,
        .84+.24*sin(t)+.19*cos(a)-.12*sin(a)+.1*cos(j*7.4+i*5))
    }))
  }
  jacket.push([vertex(coat(0,PI/2,1),linen)])
  for(let j=1;j<=rows;j++){
    const row=jacket[j],north=jacket[j+1],south=jacket[j-1]
    for(let i=j%2;i<cols;i+=2){
      loft([[row[i]],[row[(i+1)%cols],south[i%south.length],row[(i+cols-1)%cols],north[i%north.length]]])
    }
  }
  // Straps carry a blanket roll. A tight spiral is visible from either
  // end, with the open part of each curl turning under the last layer.
  const roll=(u,h,d)=>q(124+.78*u+.34*h+.27*d,85-.24*u+h,-129-.66*u+d)
  loft([[vertex(roll(-105,0,0),thread)],...[
    [-99,44,flax],[-93,54,oat],[-83,56,twill],[-45,60,flax],
    [39,57,twill],[84,54,oat],[93,53,twill],[96,49,thread]
  ].map(([u,r,c])=>ring(11,a=>vertex(roll(u,-r*cos(a),r*sin(a)),c,.79+.29*cos(a)+.15*sin(a)))),
  [vertex(roll(98,0,0),hide)]])
  for(const s of [-1,1]){
    const end=(s<0?105:99)*s
    const curl=[[vertex(roll(end,-5,-4),thread)]]
    for(let i=0;i<22;i++){
      const a=.612*i,r=7+1.91*i
      curl.push(ring(6,t=>{
        const radius=r+(i<2?4.7:9)*sin(t)
        return vertex(roll(end+11*cos(t),-radius*cos(a),radius*sin(a)),
          cos(t)*s>0?twill:thread,.82+.22*cos(a)+.12*sin(t))
      }))
    }
    curl.push([vertex(roll(end,-43*cos(13.19),43*sin(13.19)),thread)])
    loft(curl)
    loft(ring(11,a=>ring(4,t=>{
      const r=60+5*cos(t)
      return vertex(roll(51*s-9*sin(t),-r*cos(a),r*sin(a)),cos(t)>.1?leather:hide,
        .83+.26*cos(a)+.15*sin(a))
    })),true)
  }
  line([[89,55,-109,0,coffee],[89,109,-80,12,hide,18],[106,145,-27,12,leather,15],
    [136,166,4,11,leather,16],[174,163,27,9,hide,14],[203,153,34,8,grain,13],
    [225,138,22,0,hide]],6)
  line([[185,46,-127,0,coffee],[225,38,-91,11,hide,12],[263,62,-71,10,leather,14],
    [277,112,-46,10,leather,12],[260,160,-25,9,hide,12],[222,185,-25,0,hide]],6)
  line([[219,179,-18,0,thread],[224,160,12,2.6,hide],[232,124,30,3,thread],
    [243,92,24,2.4,leather],[242,59,3,0,thread]],4)
  for(let i=0;i<3;i++){
    const y=98+i*32,x=244-i*8,z=37-i*i*5
    line([[x-26,y-1,z-20,0,coffee],[x-18,y-1,z,7,hide],
      [x-9,y,z+6,6,grain],[x+10,y+2,z-1,6,leather],[x+17,y+2,z-8,7,hide],
      [x+20,y+3,z-24,0,coffee]],6,up)
    line([[x-3,y-7,z-7,0,coffee],[x-1,y-8,z+7,3,thread],
      [x+1,y,z+11,4,twill],[x+1,y+7,z+8,3,leather],[x+4,y+10,z-10,0,coffee]],4)
  }

  // The porcelain face emerges from a rolled collar. A single bright
  // horizontal visor wraps around the polished, featureless mask.
  line([[225,108,-61,0,hide],[230,84,-43,45,thread],[235,73,-30,51,linen],
    [241,64,-20,48,oat],[245,58,-15,43,iron],[250,53,-9,0,slate]],11,up,fibre)
  const head=(a,y,r)=>q(250+r*sin(a),51+y+3*sin(a),2+r*cos(a))
  loft([[vertex(head(0,43,0),iron)],...[
    [38,19,steel],[29,32,iron],[15,42,steel],[0,45,chrome],
    [-17,42,steel],[-30,31,chrome],[-39,19,silver]
  ].map(([y,r,c])=>ring(13,a=>vertex(head(a,y,r),c,.87-.2*sin(a)+.12*cos(a)-.006*y))),
  [vertex(head(0,-43,0),silver)]])
  const visor=[[vertex(head(-.62,5,40),silver)]]
  for(let i=0;i<10;i++){
    const a=-.51+i*.218,h=6+3*cos(a-.38),w=i===0||i===9?3.7:6
    visor.push([[h-w,42],[h-w,47],[h+w,47],[h+w,40]].map(([y,r])=>
      vertex(head(a,y,r),r===47?ice:light)))
  }
  visor.push([vertex(head(1.59,7,42),chrome)])
  loft(visor)
  line([[258,75,34,0,slate],[261,74,41,1.4,black],
    [266,74,40,1.6,black],[269,75,34,0,iron]],4)

  // Bent pewter arms end in two open forceps. The near claw grips
  // the spring of the scissors, the other bunches up the cloud.
  loft([[-27,29,flax],[-11,35,oat],[3,33,linen],[11,29,cream],
    [12,23,linen],[8,19,thread],[-6,17,slate],[-28,16,black]].map(([u,r,c])=>
    ring(10,a=>vertex(q(137-.54*u+.84*r*cos(a),94-r*sin(a),17+.84*u+.54*r*cos(a)),
      c,.8+.29*sin(a)-.1*cos(a)))),true)
  line([[166,90,-26,0,iron],[136,96,19,16,slate],[97,115,55,11,chrome],
    [64,137,78,10,steel],[56,149,88,14,chrome],[68,165,96,13,steel],
    [112,209,122,8,chrome],[145,237,148,11,steel],[157,252,160,0,iron]],8)
  line([[241,105,-81,0,slate],[269,96,-88,15,iron],[324,74,-71,10,steel],
    [372,58,-66,13,chrome],[396,66,-57,12,iron],[422,77,-29,11,steel],[446,89,-12,10,chrome],
    [471,110,18,10,steel],[479,119,25,10,chrome],[486,132,33,0,iron]],8)
  for(const path of [
    [[140,230,140,0,iron],[151,242,165,10,chrome],[142,259,190,9,steel],
      [144,278,191,8,chrome],[153,289,176,8,steel],[166,290,155,7,iron],[173,278,148,0,slate]],
    [[142,231,144,0,iron],[158,239,158,10,chrome],[174,248,176,9,steel],
      [180,261,184,8,chrome],[177,274,187,6,steel],[167,279,174,0,iron]],
    [[470,111,21,0,iron],[481,123,43,10,chrome],[467,135,58,9,steel],[460,150,63,9,chrome],
      [460,164,64,8,steel],[468,176,61,8,iron],[486,192,54,0,slate]],
    [[461,107,18,0,slate],[481,120,42,10,chrome],[501,118,47,10,steel],[516,120,53,9,chrome],
      [529,130,58,8,steel],[535,145,64,8,chrome],[535,158,64,8,iron],[527,181,60,0,steel]]
  ])line(path,7)
  line([[269,269,162,0,slate],[251,261,161,7,iron],[232,245,161,6,steel],
    [195,235,161,6,iron],[174,240,161,7,slate],[160,250,161,6,steel],
    [160,269,161,7,iron],[181,285,161,6,chrome],[210,293,161,7,slate],
    [237,295,161,7,steel],[257,300,161,0,iron]],7)
  for(const side of [-1,1]){
    const blade=[[vertex(q(228,279+16*side,161),iron)]]
    for(const [x,y,w,z] of [[244,280,8,163],[265,284,16,170],[297,291,18,181],
      [346,307,13,201],[373,314,8,211]]){
      const cy=y+side*(w+6)
      blade.push([[-w,-3,iron],[0,-7,slate],[w,-4,steel],[w,1,silver],
        [w*.26,6,side===1?slate:iron],[-w,1,steel]].reverse().map(([h,d,c])=>vertex(q(x,cy+h,z+d),c)))
    }
    blade.push([vertex(q(399,320+side*7,218),silver)])
    loft(blade)
  }

  // The fleece is made up of irregular overlapping puffs. A spiral
  // runs along the near side to meet the cutting edge.
  function puff(x,y,z,w,h,d){
    loft([[vertex(q(x,y+h,z),mist)],...[-1.01,-.48,.06,.58,1.08].map((t,i)=>
      ring(8,(a,j)=>{
        const u=sin(a)*cos(t),n=sin(t),r=cos(a)*cos(t),k=1+.055*sin(i*13+j*3.57+x)
        return vertex(q(x+w*u*k,y-h*n*k,z+d*r*k),n>.44?cream:r>.31?snow:wool,
          .83+.14*n-.087*u+.1*r+.07*sin(i*7.3+j*4.7+x))
      })),[vertex(q(x,y-h,z),snow)]])
  }
  puff(432,282,60,141,111,127)
  for(const row of [
    [328,289,37,76,84,87],[304,315,75,56,59,67],[347,247,86,77,68,72],
    [391,222,41,75,60,74],[451,219,77,72,61,71],[526,222,61,72,62,78],
    [558,252,91,66,70,74],[559,312,56,64,65,66],[514,338,60,73,65,76],
    [432,346,49,75,57,79],[388,319,44,71,66,81],[378,294,119,74,71,70],
    [438,259,136,74,68,75],[509,261,144,68,62,70],[476,313,132,76,61,78],
    [367,283,-9,76,78,77],[442,250,-19,86,81,73],[530,271,-12,77,72,75],
    [478,309,1,66,66,74]
  ])puff(...row)
  line([[354,312,92,0,mist],[385,308,157,26,wool],[427,296,197,29,snow],
    [467,263,212,30,wool],[503,244,205,28,snow],[543,255,201,27,cream],
    [562,282,198,25,snow],[555,310,198,24,wool],[531,322,207,22,cream],
    [510,315,222,18,wool],[503,300,234,15,cream],[512,284,241,13,snow],
    [527,284,244,12,cream],[535,296,242,10,snow],[523,307,240,0,ice]],8,front,fibre)
  for(const s of [-1,1]){
    const p=(x,y,z,r,c)=>[s<0?x:886-x,y+(s<0?0:1),s<0?z:93-z,r,c]
    line([p(316,311,93,0,shadow),p(357,288,137,20,wool),p(408,264,163,23,snow),
      p(454,224,155,21,cream),p(488,203,146,21,wool),p(515,199,131,17,snow),
      p(550,213,89,0,cream)],7,front,fibre)
  }
  line([[307,299,178,0,cream],[339,297,194,14,wool],[380,305,211,18,snow],
    [396,316,219,18,cream],[407,334,223,19,snow],[409,352,225,20,cream],
    [400,367,226,20,wool],[381,381,230,19,cream],[361,386,233,18,wool],
    [345,384,236,16,snow],[331,373,237,14,wool],[330,360,238,11,cream],
    [339,350,238,11,ice],[351,353,237,9,snow],[354,367,235,0,cream]],8,front,fibre)
  for(const [s,x,y,z] of [[-1,300,431,207],[1,358,501,179]]){
    const path=[[13,-44,0,0,snow],[-4,-39,1,9,cream],[-17,-28,2,14,snow],
      [-25,-15,4,17,wool],[-25,3,6,19,snow],[-16,16,9,19,wool],[-2,22,12,19,cream],
      [15,21,17,17,cream],[28,11,19,14,wool],[30,-2,20,13,cream],
      [23,-12,22,10,snow],[12,-11,23,9,cream],[9,2,25,0,snow]]
    line(path.map(([u,h,d,r,c])=>[x-u*s,y+h,z+d,r,c]),8,front,fibre)
  }
  line([[350,375,232,0,wool],[333,384,232,2.5,cream],[311,393,218,3,snow],
    [285,413,210,0,cream]],4,front,fibre)
  line([[310,441,223,0,mist],[339,447,217,3,cream],[357,455,197,2.6,wool],
    [370,477,180,0,cream]],4,front,fibre)
  return finish(.91342,1,.72054)
}
