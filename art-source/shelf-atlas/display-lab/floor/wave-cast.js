// Drainspout, Gallery 16. Water makes the whole figure. A breaking curl
// feeds a hollow grin, the fingers end in droplets and each foot spreads
// across the lit coffer. Paint the refractions into the opaque shelf cast.
import {sculpt,ring,v,front,up,right} from './cast-loft.js'

const {sin,cos,abs,PI}=Math
const trench=0x112654,abyss=0x12426e,deep=0x085397,blue=0x057ec8,cyan=0x1abceb
const pool=0x28d6ef,glaze=0x82ebff,spray=0xb5f4ff,foam=0xecfaff,white=0xffffff

export function waveCast(){
  const {sweep,vertex,loft,finish}=sculpt()
  // Preserve a dark refracted band within the head and thin highlights
  // around each silhouette. The large planes carry their own caustics.
  function glint(p,N,c,i,j){
    const sun=Math.max(0,N.x*-.56+N.y*.64+N.z*.52)**13
    const rim=Math.max(0,1-abs(N.z))**6
    const stripe=sin(PI*i*.66+2.13*j+.021*p.x)
    const streak=Math.max(0,cos(.72*j+.012*p.y-.006*p.x))**22
    const gain=.74+.24*N.y+.39*stripe+.31*rim
    return vertex(p,c,gain,.56*sun+.26*rim*(.62+.38*stripe)+.165*streak)
  }
  function jet(path,n=9,axis=front){
    sweep(path.map(([x,y,z,r,c,w])=>[v(x,y,z),r,c,w]),n,axis,glint)
  }
  function pearl(x,y,z,r,bright=false,n=6){
    const [a,b,c]=bright?[spray,foam,white]:[spray,cyan,deep]
    if(r<12){
      jet([[x,y-r,z,0,a],[x,y-r*.44,z,.91*r,a],
        [x,y+r*.5,z,.86*r,c],[x,y+r,z,0,white]],5)
      return
    }
    jet([[x,y-r,z,0,a],[x,y-r*.47,z,.86*r,a],[x,y+r*.22,z,.98*r,b],
      [x,y+r*.76,z,.6*r,c],[x,y+r,z,0,white]],n)
  }

  // The asymmetrical mouth has a real concave throat with a rolling
  // lower lip, a foamy chin, and two corners swept up toward the eyes.
  const face=[[-169,0,495,0,0,deep],[-145,-4,504,92,123,blue],[-49,0,521,140,183,deep],
    [42,8,509,174,203,blue],[106,14,481,172,151,cyan],[151,18,450,144,99,pool],
    [169,20,446,134,88,glaze],[174,20,446,124,80,foam],[163,20,445,117,74,blue],
    [124,17,447,111,66,abyss],[67,15,453,84,53,trench],[54,11,458,0,0,trench]]
  function smile(a,row){
    const [z,x,y,w,h]=face[row]
    const bend=Math.min(1,Math.max(0,(row-2)/3),(11-row)/3)
    const edge=1+.047*sin(5*a+row*.56)
    return v(x+w*cos(a)*edge*(1+.24*bend*sin(a)),
      y+h*sin(a)*edge+bend*(22*cos(2*a)-6*cos(4*a)),z+8*bend*sin(3*a))
  }
  loft(face.map((row,i)=>!row[3]?[vertex(smile(0,i),row[5])]:ring(26,a=>{
    const p=smile(a,i)
    const t=sin(7.43*a+i*4.1)
    return vertex(p,row[5],.94+.22*sin(a)+.25*t,.16*Math.max(0,t)**4*(i<9?1:.09))
  })))
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const a=s>0?j*.135-.079:PI-j*.135+.079
      const p=smile(a,7)
      pearl(p.x,p.y,p.z,6+5*abs(sin(j*2.31)),true)
    }
  }
  for(let i=-4;i<=4;i++){
    const p=smile(-PI/2+i*.127,7)
    pearl(p.x,p.y,p.z,10+6*cos(i*3.1),true)
  }
  jet([[-59,359,132,0,blue],[-35,369,128,23,cyan],[1,367,125,28,blue],
    [28,368,119,23,cyan],[53,358,125,0,deep]],10)

  // Glassy bubble eyes. The deep top and light bottom work like tiny
  // lenses, catching a bright reflection of the store canopy.
  for(const s of [-1,1]){
    const x=20+s*68,y=s===1?566:557,z=119,r=s===1?53:58
    const profile=[[-1,0,foam],[-.85,.52,glaze],[-.57,.84,pool],[-.21,.98,blue],
      [.29,.96,deep],[.63,.78,abyss],[.91,.42,blue],[1,0,foam]]
    loft(profile.map(([h,w,c])=>!w?[vertex(v(x,y+h*r,z),c)]:ring(16,a=>{
      const bright=Math.max(0,1-abs(cos(a)))**4
      const p=v(x+w*r*sin(a),y+r*h,z+w*r*cos(a))
      return vertex(p,c,.8+.45*bright,.45*bright)
    })))
    pearl(x-16,y+22,z+r*.89,11,true,8)
    pearl(x+9,y+33,z+r*.76,5,true)
    for(const i of [-1,0,1])pearl(x+i*16,y-25+cos(i*3)*5,z+r*.86,4+i,true,5)
  }

  // A broad, curling wave breaks to the left. A shorter countercurl
  // splashes forward above the raised bubble at the opposite temple.
  jet([[122,539,-70,0,deep],[124,601,-63,89,blue,99],[95,674,-58,132,blue,119],
    [37,711,-62,149,cyan,104],[-38,713,-73,146,blue,89],[-131,705,-76,119,deep,68],
    [-201,689,-50,91,cyan,53],[-257,645,-16,62,glaze,37],[-262,589,19,41,blue,29],
    [-246,554,39,27,glaze,19],[-209,553,52,0,white]],20,front)
  jet([[-66,617,-49,0,deep],[0,685,-44,96,cyan,73],[86,693,-27,114,deep,94],
    [164,667,4,95,blue,70],[202,628,47,63,cyan,41],[210,597,68,35,glaze,26],
    [203,585,80,0,spray]],15,front)
  jet([[-200,601,1,0,deep],[-190,659,22,42,deep,29],[-135,680,48,52,blue,46],
    [-69,680,54,66,cyan,54],[-12,672,51,61,blue,54],[51,673,41,38,deep,42],
    [117,638,34,0,cyan]],15,front)
  const tops=[]
  function breaker(path,r){
    jet(path.map(([x,y,z],i)=>[x,y,z,i&&i<path.length-1?r*(.78+.29*cos(i*3.4)):0,i%3?glaze:cyan]),8,front)
    for(let i=1;i<path.length-1;i++){
      const [x,y,z]=path[i]
      const d=r*(.62+.38*sin(i*1.81))
      pearl(x,y+d*.37,z+d*.53,d,true)
      if(i%3===0)tops.push([x,y,z])
    }
  }
  breaker([[-217,554,42],[-247,560,53],[-274,592,53],[-268,656,25],[-215,714,24],
    [-165,716,36],[-107,751,55],[-39,757,78],[7,736,88],[38,711,89],[63,675,84],[57,649,71]],21)
  breaker([[91,678,35],[132,704,46],[169,695,49],[189,676,64],[213,641,83],
    [221,612,90],[214,589,91],[199,577,80]],16)
  breaker([[-179,633,-81],[-228,642,-99],[-285,650,-108],[-307,596,-104],
    [-305,559,-93],[-284,531,-78]],16)
  jet([[47,686,-125,0,blue],[49,754,-109,86,cyan,55],[30,801,-94,54,blue,42],
    [-3,829,-68,33,glaze],[-46,837,-56,19,spray],[-85,815,-61,0,foam]],12,front)
  for(const [x,y,z] of tops)pearl(x-11,y+17,z-4,9,true)
  // A streaming current travels across the back, preserving
  // the arc of the wave when the visitor turns the figure around.
  jet([[-161,670,-100,0,blue],[-127,716,-148,12,blue],[-62,749,-194,19,cyan],
    [1,739,-206,22,glaze],[72,713,-188,18,cyan],[112,649,-158,13,deep],
    [138,602,-105,0,blue]],10)
  jet([[121,453,-77,0,blue],[94,449,-132,42,deep],[65,485,-169,39,cyan],
    [56,532,-172,25,deep],[23,576,-170,24,blue],[-42,608,-142,20,pool],
    [-98,604,-124,18,cyan],[-113,587,-94,0,blue]],10)
  for(const [x,y,z] of [[91,444,-166],[57,487,-193],[45,516,-191],[36,559,-184],[2,580,-180]]){
    pearl(x,y,z,10)
  }
  for(const [x,y,z,r] of [[-37,881,-56,15],[24,856,-51,8],[-97,814,-61,17],[-179,780,-26,9],
    [-305,638,-70,11],[-318,577,-40,17],[206,717,54,14],[166,769,-1,7],[2,837,-78,14]]){
    pearl(x,y,z,r)
  }

  // Rivulets tighten against the crest, then burst into a spray.
  const streams=[
    [[-239,572,26],[-252,608,38],[-229,653,36],[-197,672,44],[-161,681,38],[-129,680,26],[-116,647,19]],
    [[-175,707,2],[-113,743,54],[-68,727,83],[-37,694,82],[-20,659,61]],
    [[17,733,54],[52,718,75],[87,694,76],[113,665,69],[133,629,55]],
    [[160,672,22],[183,708,26],[163,748,46],[141,774,54],[146,801,57]],
    [[-88,746,-18],[-121,780,-1],[-151,797,2],[-201,792,-5],[-225,766,-10]],
    [[-113,748,-58],[-174,781,-99],[-225,787,-132],[-244,807,-143],[-260,838,-154]],
    [[14,782,-83],[78,807,-73],[111,803,-67],[125,785,-59]]
  ]
  for(const [j,trail] of streams.entries()){
    jet(trail.map(([x,y,z],i)=>[x,y,z,!i||i===trail.length-1?0:i===1?14:8,i%2?glaze:foam]),7)
    if(j>2){
      pearl(...trail.at(-1),12)
      pearl(...trail.at(-2),6,true)
    }
  }
  for(let j=0;j<14;j++){
    const x=-174+j*26
    const y=773-65*(x/174)**2+8*cos(3*j)
    pearl(x,y,28+cos(.38*j)*14,6+5*abs(cos(j)),true)
  }

  // The eddies under the wave develop a broken edge of white foam.
  for(let i=0;i<=15;i++){
    const x=-208+14*i,y=686+36*sin(i*.185)-.14*i*i
    pearl(x,y,52+39*sin(i*.155),11+6*sin(i*3.77),true,5)
    if(i%3===1)pearl(x-8,y+19,69+24*sin(i*.155),8,true,5)
  }
  for(let j=0;j<=10;j++){
    const p=smile(.74+j*.166,7)
    if(j<3||j>7)pearl(p.x,p.y,p.z,5+4*cos(j*3.77),true,5)
  }

  // The body is one rising, twisting jet. The foot on the far side
  // trails behind while its twin is sliding out over the chest lid.
  jet([[-210,26,166,0,blue],[-208,52,173,77,cyan,86],[-196,109,130,56,blue,63],
    [-204,151,69,62,deep,71],[-186,212,21,81,cyan,76],[-145,260,-17,94,blue,91],
    [-77,302,-58,115,deep,112],[4,345,-74,133,cyan,112],[59,394,-61,133,blue,94],
    [79,464,-51,121,deep,92],[54,546,-79,88,blue,80],[18,582,-81,0,deep]],18,right)
  jet([[178,32,145,0,cyan],[187,68,146,72,blue],[190,107,88,48,cyan],
    [163,149,24,55,blue],[93,189,-38,62,deep],[11,199,-87,56,blue],
    [-66,219,-97,64,cyan],[-122,256,-76,51,blue],[-137,311,-26,0,abyss]],13,right)

  for(const s of [-1,1]){
    // Undersides curl up towards the centre of the domed light. Each
    // pool has a broad bright rim and a thin dark waterline underneath.
    const x=208*s,z=161
    loft([[vertex(v(x,19,z),deep)],...[[.64,0,blue],[.95,0,cyan],[1,22,spray],
      [.93,31,glaze],[.78,33,blue],[.54,47,cyan],[.31,59,spray]].map(([r,h,c],j)=>
      ring(20,(a,i)=>{
        const u=x+142*r*sin(a),w=z+103*r*cos(a)
        const edge=Math.hypot(u/490,(w+5)/342)
        const y=j<2?Math.max(0,44.3-edge*64):h+3*sin(i*2.3+j)
        return vertex(v(u,y,w),c,.85+.35*sin(i*3.01+j*2.5))
      })),[vertex(v(x,69,z),blue)]])
    for(let j=0;j<7;j++){
      const a=j*.79-2.27,d=64+j*3,height=73+cos(4.12*j+s)*31
      const at=(r,h,w,c)=>[x+sin(a)*r,h,z+cos(a)*r*.7,w,c]
      jet([at(d*.47,28,0,blue),at(d*.83,48,26,cyan),at(d*1.05,66,16,glaze),
        at(d*1.35,height,6,cyan),at(d*1.54,height+7,0,spray)],7)
      pearl(...at(d*1.52,height+8,8+3*sin(j),true))
      if(j%2)pearl(...at(d*1.6,height+34,5,false))
    }

    // Three droplet fingers and a raised thumb split out of each palm.
    // The arms have different reaches and elbow angles.
    const h=s===-1?420:344
    const arm=s===-1?
      [[-33,369,-49,0],[-105,372,-43,61],[-157,408,-73,43],[-208,431,-59,36],
        [-258,436,-24,36],[-302,421,23,46],[-325,401,72,51],[-352,379,110,0]]:
      [[48,363,-34,0],[124,361,-26,47],[171,338,-10,40],[207,327,9,31],
        [256,337,38,31],[298,346,67,41],[327,341,99,51],[360,326,124,0]]
    jet(arm.map(([x,y,z,r],i)=>[x,y,z,r,[blue,deep,cyan,blue][i%4]]),12,front)
    const base=s===-1?56:85
    for(const j of [-1,0,1]){
      const goal=436+45*cos(.7+2.1*j),z=base+102+j*57
      const y=h-89-19*sin(j*2.36)
      jet([[s*298,h-19,base+j*2,0,deep],[s*322,h-13,base+j*24,32,blue],
        [s*364,h-7,base+25+j*49,24,cyan],[s*(goal-24),h-28,z-36,18,blue],
        [s*goal,y+16,z-13,14,cyan],[s*goal,y,z,23,blue],[s*(goal-3),y-14,z+6,17,pool],
        [s*(goal-6),y-21,z+9,0,spray]],9,up)
      pearl(s*goal-7,y+3,z+19,7,true)
      if(s===1&&j===1)pearl(s*goal,y-53,z+6,11)
    }
    jet([[s*284,h-18,base,0,blue],[s*301,h+12,base+4,22,cyan],[s*326,h+47,base+7,12,blue],
      [s*377,h+64,base+26,7,pool],[s*395,h+62,base+31,17,blue],[s*412,h+57,base+35,0,foam]],8)
    for(let j=0;j<6;j++){
      const a=j*.9
      pearl(s*(302+34*sin(a)),h+8+16*cos(a),base+38+16*sin(a),8+4*sin(j),j%3===1)
    }
    pearl(s*439,h+76,base+43,8)
    for(let j=0;j<4;j++)pearl(s*(306+j*19),h+14-j*5,base+31+j*4,6+j,!!(j%2))
  }
  return finish(1,.896,.693)
}
