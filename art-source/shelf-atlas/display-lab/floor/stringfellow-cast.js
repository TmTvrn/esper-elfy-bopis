// Stringfellow, Gallery 460. A carved marionette pulling its own
// coattails. Six of the fingertips double as knots for the larger stage.
import {v,ring,sculpt,front,up} from './cast-loft.js'

const {cos,sin,max}=Math
const walnut=0x55251b,wood=0x834329,oak=0xbd7448,root=0x391521
const silk=0xae1552,wine=0x630a36,berry=0x831345,rose=0xe23970
const brass=0xcd8750,gilt=0xffc271,bone=0xefd0a5,pearl=0xffebc3
const dark=0x281020,ruby=0xaf1040,thread=0xd92067,glow=0xffcadc

export function stringfellowCast(){
  const {vertex,loft,sweep,prism,finish}=sculpt()
  const light=n=>.78-.24*n.x+.33*n.y+.17*n.z
  const gloss=n=>max(0,-.45*n.x+.59*n.y+.67*n.z)**22
  const lacquer=(p,n,c,i,j)=>vertex(p,c,light(n)+.084*sin(2*j+i),.3*gloss(n))

  // Gilt edging follows both sides of each curved blade. The steeper
  // faces keep the red silk and the ivory inlay in separate bands.
  function blade(path,fill=silk,axis=front){
    const side=axis.clone()
    loft(path.map(([x,y,z,w,d],i)=>{
      const p=v(x,y,z)
      if(!w)return [vertex(p,gilt)]
      const next=v(...path[i+1]),prev=v(...path[i-1]),dir=next.sub(prev).normalize()
      side.addScaledVector(dir,-dir.dot(side)).normalize()
      const out=dir.clone().cross(side)
      const reverse=fill===silk||fill===wine||fill===berry?berry:wood
      const stripe=fill===bone||fill===oak?wood:fill
      return [[0,1,fill],[.63,.53,stripe],[.89,.38,gilt],[1,.02,brass],
        [.78,-.64,walnut],[0,-1,reverse],[-.78,-.64,walnut],[-1,.02,brass],
        [-.89,.38,gilt],[-.63,.53,stripe]].map(([a,b,c])=>
        vertex(p.clone().addScaledVector(out,a*w).addScaledVector(side,b*d),c,
          .91+.2*b-.13*a+.12*cos(i*2)))
    }))
  }
  function bolt(p,r,c=bone){
    loft([[vertex(v(p.x,p.y-r,p.z),brass)],...[-.74,0,.74].map(k=>
      ring(7,(t,j)=>{
        const n=v(sin(t),k,cos(t)).normalize()
        const w=r*(k?.69:1)
        return lacquer(v(p.x+w*sin(t),p.y+k*r,p.z+w*cos(t)),n,c,0,j)
      })),[vertex(v(p.x,p.y+r,p.z),pearl)]])
  }
  function spindle(a,b,profile,n=7){
    sweep([[a.clone().lerp(b,.016),0,root],...profile.map(([t,r,c])=>[a.clone().lerp(b,t),r,c]),
      [b.clone().lerp(a,.014),0,root]],n,front,lacquer)
  }

  // The face and the pointed crown share a lean. The open lower jaw
  // hangs on two pins, with a deep strip of shadow behind the teeth.
  const head=(x,y,z)=>v(x,y,z).applyAxisAngle(up,.36).applyAxisAngle(front,.212).add(v(-14,718,-4))
  const crest=(path,c)=>blade(path.map(([x,y,z,w,d])=>[...head(x,y,z).toArray(),w,d]),c)
  function block(at,w,h,d,a,b){
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
    prism(...[-1,1].map(k=>corners.map(([x,y])=>vertex(at(w*x,h*y,d*k),
      k>0?b:a,.89+.24*y-.13*x))))
  }
  loft([[vertex(head(0,-45,-6),root)],...[
    [-36,52,47,walnut],[-31,53,50,wood],[28,66,56,wood],
    [58,60,44,walnut],[94,49,31,oak],[121,31,21,wood]
  ].map(([h,w,d,c],i)=>ring(10,(t,j)=>vertex(head(w*sin(t),h,d*cos(t)),c,
    .88-.24*sin(t)+.12*cos(t)+.14*cos(4*j+.6*i)))),[vertex(head(-12,139,-8),oak)]])
  crest([[-5,34,9,0],[-8,64,21,35,21],[-15,116,11,41,23],
    [-32,165,-7,28,13],[-58,210.34,-23,0]],silk)
  crest([[0,18,36,0],[-5,53,47,13,11],[-14,91,37,13,7],[-35,150,21,0]],bone)
  for(const s of [-1,1]){
    crest([[32*s,-24,2,0],[51*s,28,3,19,22],[80*s,65,-8,25,13],[97*s,111,-24,0]],wine)
    crest([[29*s,-13,14,0],[56*s,21,18,14,14],[86*s,44,1,13,11],[109*s,74,-9,0]],silk)
    const lens=(x,y,d)=>head(30*s+x,5+y,56+d-.26*x*s)
    loft([[vertex(lens(0,0,-32),root)],...[
      [29,-7,brass],[29,0,gilt],[27,3,oak],[24,3,dark],
      [23,8,wine],[18,14,ruby],[10,18,wine]
    ].map(([r,z,c])=>ring(10,(a,j)=>{
      const y=sin(a)
      return vertex(lens(r*cos(a),r*y,z),s===1&&r<24&&j%2===1?0xd27866:c,
        .91-.21*y-.24*cos(a),r===18&&j===4?.42:0)
    })),[vertex(lens(0,0,20),dark)]])
    loft([[vertex(lens(-7,6,12),wine)],
      ring(6,a=>vertex(lens(-7+4*cos(a),6+4*sin(a),20),glow)),
      [vertex(lens(-7,6,22),pearl)]])
    block((x,y,z)=>head(s*42+x,y-60-.71*z,z-1),9,18,18,walnut,wood)
    bolt(head(s*50,-52,1),15,brass)
  }
  block((x,y,z)=>head(x,-54+y,z-18),43,30,18,walnut,dark)
  block((x,y,z)=>head(x,-79+y-.086*z,z+14),49,9,40,wood,walnut)
  for(let j=-3;j<=3;j++)for(const s of [-1,1]){
    const bridge=(x,y,z)=>{
      const a=14.5*j+x
      return head(a,-57+s*(19-.31*j*j)+y,49-.007*a*a+z)
    }
    block(bridge,6.1,8,14,walnut,bone)
  }
  bolt(v(-30,618,-26),25)
  spindle(v(-35,581,-27),v(-28,666,-26),[[.1,18,wood],[.85,19,walnut]])

  // Articulated breastplate and a pair of high pointed lapels.
  loft([[vertex(v(-48,407,-31),root)],...[
    [434,22,23,wood],[486,36,42,oak],[540,78,56,wood],
    [571,88,62,walnut],[592,66,49,wood],[608,36,32,oak]
  ].map(([h,w,d,c])=>ring(12,t=>vertex(v(-40+w*sin(t),h-8*sin(t),-26+d*cos(t)-.32*w*sin(t)),
    c,.86-.22*sin(t)+.12*cos(t)))),[vertex(v(-36,618,-23),walnut)]])
  for(const [y,w,z,c] of [[489,49,21,oak],[516,66,29,wood],[549,82,38,bone]]){
    loft([[vertex(v(-40,y-49,z-17),walnut)],...[
      [0,.88,root],[11,1,brass],[20,1,wood],[35,.74,c]
    ].map(([h,r,ink])=>ring(12,a=>{
      const x=w*r*sin(a),b=cos(a)
      return vertex(v(-40+x,y+h-.55*w*b,z-29-.3*x+33*b),ink,.83-.15*sin(a)+.21*b)
    })),[vertex(v(-37,y+36,z-24),walnut)]])
  }
  for(const s of [-1,1]){
    const lapel=(x,y,z)=>[-37+(x||2)*s,y,z-.33*x*s]
    blade([[...lapel(0,523,-4),0],[...lapel(41,571,8),19,16],
      [...lapel(80,610,-14),23,16],[...lapel(111,622,-23),19,13],
      [...lapel(143,618,-29),12,10],
      [...lapel(166,599,-34),0]],berry)
    blade([[...lapel(0,493,5),0],[...lapel(43,540,30),18,13],
      [...lapel(78,571,31),15,13],
      [...lapel(111,576,24),13,9],[...lapel(147,555,8),0]],silk)
    blade([[...lapel(0,489,18),0],[...lapel(17,518,43),15,8],
      [...lapel(34,534,48),10,7],[...lapel(56,545,41),0]],pearl)
  }

  // Five hooked digits on each palm. The last section of every finger
  // is wound with pink silk. A string descends to each coattail.
  const left=[
    [[-309,752,137],[-283,746,153],[-245,735,194],[-216,699,223]],
    [[-314,778,141],[-273,867,165],[-214,840,193],[-193,783,220]],
    [[-347,790,132],[-381,884,160],[-399,874,216],[-404.65,848.64,263.405]],
    [[-366,769,145],[-441,829,165],[-473,810,213],[-473.77,780.12,245.63]],
    [[-372,742,128],[-438,758,149],[-467,726,171],[-499.32,683.73,201.05]]
  ]
  const rightHand=[
    [[315,627,-102],[281,651,-77],[245,643,-62],[207,605,-35]],
    [[327,652,-119],[299,743,-107],[264,713,-66],[247,645,-7]],
    [[353,645,-122],[410,714,-117],[481,681,-87],[493.22,601.65,-48.9]],
    [[371,618,-108],[441,612,-94],[479,559,-95],[496.03,506.78,-83.77]],
    [[370,591,-112],[403,551,-111],[431,504,-115],[438.13,432.98,-96.3]]
  ]
  for(const s of [-1,1]){
    const l=s<0,shoulder=l?v(-131,571,16):v(52,554,-65)
    const elbow=l?v(-246,580,65):v(182,517,-104)
    const wrist=l?v(-323,704,95):v(301,564,-128)
    const palm=l?v(-340,759,134):v(347,621,-114)
    spindle(v(-40,560,-25),shoulder,[[.12,31,walnut],[.64,39,wood],[.82,30,root]],9)
    bolt(shoulder,28)
    spindle(shoulder,elbow,[[.09,12,brass],[.2,16,wood],[.35,11,oak],
      [.73,10,wood],[.91,15,walnut]])
    bolt(elbow,28)
    spindle(elbow,wrist,[[.08,20,walnut],[.17,36,oak],[.27,34,wood],
      [.58,20,walnut],[.83,16,wood],[.89,23,brass]],9)
    const fin=(u,h,z)=>elbow.clone().lerp(wrist,u).add(v(s*h,-h,z)).toArray()
    blade([[...fin(.79,0,0),0],[...fin(.43,9,5),13,14],
      [...fin(.21,21,2),17,14],[...fin(.05,51,0),0]],wood)
    blade([[...fin(.9,0,0),0],[...fin(.58,-8,13),9,7],
      [...fin(.38,-13,18),12,9],[...fin(.21,1,25),0]],berry)
    bolt(wrist,25)
    spindle(wrist,palm,[[.16,18,walnut],[.56,24,wood],[.92,29,wood]])
    loft([[vertex(palm.clone().add(v(0,0,-28)),walnut)],
      ...[[-14,37,wood],[4,45,oak],[17,34,wood]].map(([d,r,c])=>ring(9,a=>
        vertex(palm.clone().add(v(r*cos(a),r*sin(a),d)),c,light(v(cos(a),sin(a),0))))),
      [vertex(palm.clone().add(v(0,0,23)),walnut)]])
    for(const [i,digit] of (l?left:rightHand).entries()){
      const [a,b,c,e]=digit.map(p=>v(...p))
      const mix=(a,b,t)=>a.clone().lerp(b,t)
      sweep([[palm.clone().lerp(a,.16),0,wood],[a,13,bone],
        [mix(a,b,.23),10,walnut],[mix(a,b,.69),11,oak],[b,12,wood],
        [mix(b,c,.26),10,walnut],[mix(b,c,.66),9,wood],[c,10,oak],
        [mix(c,e,.39),8,walnut],[mix(c,e,.68),9,thread],
        [mix(c,e,.85),7,wine],[e,0,brass]],5,front,lacquer)
      for(const p of [a,b,c]){
        const r=p===a?15:p===b?15:13
        loft([[vertex(v(p.x,p.y-r,p.z),brass)],...[-.49,.49].map(h=>ring(5,t=>vertex(
          v(p.x+r*sin(t),p.y+h*r,p.z+r*cos(t)),bone,.79+.5*h-.24*sin(t)+.22*cos(t)))),
          [vertex(v(p.x,p.y+r,p.z),pearl)]])
      }

      const tie=v(-43+s*(21+i*9),379-6*i,6-i*12)
      const control=v(.71*e.x,301-66*i,e.z-69)
      const curve=t=>mix(mix(e,control,t),mix(control,tie,t),t)
      sweep([[mix(c,e,.69),0,root],...Array.from({length:10},(_,j)=>
        [curve(.016+.958*j/9),2.31,j%2?thread:berry]),[tie,0,wine]],4)
    }
  }

  // Ivory waist, layered swallowtails and two bent, pointed legs.
  bolt(v(-46,419,-30),32)
  loft([[vertex(v(-55,321,-34),walnut)],...[
    [348,63,47,oak],[372,75,55,wood],[408,39,38,walnut]
  ].map(([h,w,d,c])=>ring(10,a=>vertex(v(-47+w*sin(a),h,-27+d*cos(a)),c,.94+.17*cos(a)))),
  [vertex(v(-43,422,-36),root)]])
  for(const s of [-1,1]){
    const l=s<0,hip=l?v(-87,352,-3):v(-9,351,-65)
    const knee=l?v(-101,251,13):v(19,268,-57)
    const ankle=l?v(-147,133,23):v(-35,187,-112)
    const shoe=l?v(-162,1,8):v(-76,87,-85)
    bolt(hip,28)
    spindle(hip,knee,[[.05,16,walnut],[.25,27,wood],[.71,13,oak],[.85,14,walnut]])
    bolt(knee,22)
    spindle(knee,ankle,[[.1,16,wood],[.24,19,oak],[.47,11,walnut],[.84,13,wood]])
    bolt(ankle,19)
    spindle(ankle,shoe,[[.1,18,wood],[.26,25,oak],[.36,19,walnut],[.69,13,wood],[.87,8,walnut]])
    if(l){
      loft([[vertex(v(-162,0,8),walnut)],ring(6,a=>
        vertex(v(-162+4*sin(a),0,8+4*cos(a)),brass)),[vertex(v(-162,15,8),wood)]])
    }
    const boot=(t,x,y,z)=>ankle.clone().lerp(shoe,t).add(v(x,y,z)).toArray()
    blade([[...boot(-.31,-19,0,0),0],[...boot(-.07,-23,0,7),14,17],
      [...boot(.1,-8,0,16),22,11],[...boot(.33,4,0,13),0]],wine)
    blade([[...boot(-.15,28,0,0),0],[...boot(.07,21,0,7),11,12],
      [...boot(.42,10,0,0),0]],berry)

    const skirt=(x,y,z)=>[-45+s*x,y,z-33*s]
    blade([[...skirt(4,396,-24),0],[...skirt(52,381,-5),23,16],
      [...skirt(113,345,11),38,14],[...skirt(181,332,21),26,11],
      [...skirt(210,301,11),0]],wood)
    blade([[...skirt(3,419,-13),0],[...skirt(37,384,9),13,14],
      [...skirt(86,334,38),24,16],[...skirt(131,278,49),31,12],
      [...skirt(156,202,12),0]],bone)
    blade([[...skirt(27,405,-19),0],[...skirt(81,361,-8),31,17],
      [...skirt(162,331,10),30,12],[...skirt(211,312,9),22,10],
      [...skirt(223,270,3),0]],berry)
    const flare=l?[[-103,358,0,0],[-164,306,16,40,16],[-232,279,22,43,17],
      [-285,265,28,42,19],[-338,239,46,38,14],[-353,192,68,26,12],[-326,144,77,17,9],
        [-294,118,82,9,7],[-250,87,91,0]]:
      [[-5,381,-65,0],[64,309,-83,44,17],[129,254,-123,50,18],
        [198,206,-163,48,16],[241,171,-190,39,19],[263,122,-223,26,14],
        [257,93,-247,14,8],[235,65,-263.405,0]]
    blade(flare,wine)
    const tail=l?[[-89,365,-10,0],[-151,303,3,33,18],[-210,260,16,31,15],
      [-264,206,46,30,13],[-275,164,58,17,10],[-269,135,72,0]]:
      [[-6,372,-62,0],[33,324,-87,33,13],[85,235,-119,33,13],
        [115,166,-159,27,16],[115,111,-169,22,14],[65,45,-155,0]]
    blade(tail,silk)
  }
  for(const s of [-1,1]){
    blade([[-43+s,381,11,0],[-46+s*19,403,4,13,9],
      [-44+s*26,423,-13,12,11],[-43+s*39,439,-31,0]],bone)
  }
  blade([[-39,414,2,0],[-50,377,31,22,19],[-59,335,49,26,14],[-74,294,45,0]],oak)
  return finish(1,.91076,.52681)
}
