// Geyser, Gallery 775. Scalloped limestone shelves hold three little
// hot springs. Water leaps out of the top bowl and spills over the smile.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max}=Math
const chalk=0xf5d8bb,ivory=0xfff5e7,salt=0xd7b297,clay=0xbe8353,
  rust=0xe87425,ochre=0xfba635,iron=0x9f471e,orange=0xff9320,
  pool=0x1598b1,deep=0x17617e,foam=0x93e8f2,mist=0x54c6d8,
  water=0x49b3cd,ice=0xcef4ff,light=0xffffff,
  reed=0xcb8029,thatch=0xf5b549,husk=0xfde1a0,straw=0xb65f1a,
  twine=0x783914,knot=0x4f251b,hide=0x944422,brass=0xe4a044,
  ash=0xb09782,stone=0x74616a,slate=0x453e50,coal=0x1d1421

export function geyserCast(){
  const {vertex,loft,stitch,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,629-y,z).applyAxisAngle(up,.09)
  const glint=n=>max(0,-.47*n.x+.62*n.y+.63*n.z)**10
  const wet=(p,n,c,i,j)=>vertex(p,c,.73+.21*n.z-.17*n.x+.22*n.y+
    .17*sin(i*4.2+j*2.6),.6*glint(n))
  const dry=(p,n,c,i,j)=>vertex(p,c,.8+.23*n.z-.21*n.x+.28*n.y+.17*sin(i*2.7+j*3.64))
  const line=(rows,n=7,paint=wet)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)

  // Hot water leaves rust-red streaks in the fluted stone. Alternate
  // wider and narrower lobes to break up each continuous lip.
  function basin(rows,n,lobes,phase){
    loft(rows.map(([x,y,z,w,d,c,h=0,k=1],i)=>{
      if(!w)return [vertex(q(x,y,z),c)]
      return ring(n,(a,j)=>{
        const t=sin(a),f=cos(a),lobe=cos(lobes*a+phase)
        const r=k*(12*lobe+4*sin(3*a+.53*i)+4*(j%2?1:-1))
        const u=sin(j*5.781+phase)*cos(j*.346+phase)
        const hot=c===chalk||c===salt||c===clay
        const tint=hot?(u>.65?rust:u>.5?ochre:u<-.78?iron:c):c
        const H=y+h*t+k*(4*sin(3*a)+4*lobe+2*cos(i*3.74+j))
        const p=q(x+(w+r)*t,H,z+(d+r)*f)
        const N=v(t,c===pool||c===mist?.92:.38,f).normalize()
        return (hot?dry:wet)(p,N,tint,i,j)
      })
    }))
  }

  for(const s of [-1,1]){
    const x=s<0?151:410,z=s<0?30:-30
    basin([[x,629,z,0,0,ash],[x,629,z,61,53,clay,0,0],
      [x,620,z,83,73,salt,0,.71],[x,599,z,87,79,chalk,3,.89],
      [x,586,z,73,68,clay,4,.71],[x,563,z,74,66,salt,4,.55],
      [x,553,z,81,71,chalk,6,.83],[x,543,z,70,63,ivory,7,.69],
      [x,540,z,59,52,pool,6,.32],[x,536,z,0,0,deep]],21,7,s*.8)
  }
  // Water collects in the lower ledges before streaming off the sides.
  basin([[286,583,0,0,0,clay],[287,549,1,171,144,clay,-11,.8],
    [287,537,1,195,162,salt,-12,1],[287,522,1,203,168,chalk,-9,1],
    [287,486,1,207,173,salt,-11,1],[287,466,1,206,172,ivory,-13,1],
    [287,458,1,199,165,chalk,-11,1],[287,455,1,195,163,foam,-11,.75],
    [287,452,1,187,155,pool,-9,.62],[283,449,0,159,128,mist,-6,.36],
    [282,471,1,0,0,deep]],36,12,.23)
  basin([[280,512,-4,0,0,ash],[280,475,-3,147,128,clay,-9,.4],
    [279,447,-2,172,145,salt,-14,.64],[278,432,-1,188,157,chalk,-12,.95],
    [279,399,0,191,162,salt,-14,1],[280,386,1,192,163,chalk,-16,1],
    [280,379,1,182,156,ivory,-16,.89],[280,378,0,178,151,foam,-15,.75],
    [281,377,0,160,137,pool,-14,.61],[280,374,0,123,106,mist,-12,.51],
    [279,388,-1,0,0,deep]],36,12,1.68)
  basin([[279,416,1,0,0,ash],[277,394,1,115,104,salt,-16,.48],
    [276,371,1,136,116,clay,-12,.55],[277,346,1,130,112,chalk,-14,.6],
    [277,314,0,112,96,salt,-10,.43],[278,277,0,95,81,ivory,-9,.23],
    [278,260,0,0,0,ash]],18,6,.48)

  // A twist of dark cord carries the polished river stones.
  for(const s of [-1,1]){
    loft(ring(30,(a,i)=>ring(4,b=>{
      const r=5.5*cos(b)+3.8*s*cos(10*a)
      return vertex(q(284+(186+r)*sin(a),443-18*sin(a)+9*cos(a)+
        5.5*sin(b)+4*s*sin(10*a),(159+r)*cos(a)),i%2?hide:twine,
        .8+.26*cos(b)+.17*sin(i*2.87))
    })),true)
  }
  for(let i=0;i<11;i++){
    const a=i*PI*2/11+.11,t=sin(a),f=cos(a)
    const x=284+190*t,y=443-18*t+9*f,z=161*f
    const X=x+20*t,Z=z+25*f
    line([[x-12*t,y-6,z-9*f,0,knot],[x,y-2,z,4,brass],
      [X,y+6,Z,4,twine],[X,y+19,Z,4,hide],[X,y+26,Z,0,knot]],5,dry)
    line([[X,y+10,Z,0,slate],[X,y+19,Z,10,ash],
      [X,y+31,Z,15,stone,16],[X,y+43,Z,13,slate,14],
      [X,y+49,Z,0,stone]],6,dry)
  }

  // Two shorter stacks turn up into arms beneath the straw. Brass
  // rings close the little straw cuffs before the curled fingers.
  for(const s of [-1,1]){
    const left=s<0,x=left?107:474,y=left?366:291,z=left?84:54
    const elbow=left?88:452
    line([[272+s*54,307,1,0,clay],[270+s*105,312,-5,47,salt],
      [270+s*143,y-27,4,44,chalk],[elbow,y-13,12,40,salt],
      [elbow+16*s,y+9,24,0,salt]],9,dry)
    line([[elbow,y-3,4,0,salt],[elbow,y,21,39,chalk],
      [x-8*s,y,58,38,chalk],[x,y,z,30,clay],[x,y,z+33,0,salt]],9,dry)
    basin([[elbow,y+46,9,0,0,salt],[elbow,y+30,9,54,52,clay,-5,.44],
      [elbow,y+2,9,62,62,salt,-4,.72],[elbow,y-14,9,65,61,chalk,-4,.81],
      [elbow,y-17,9,58,54,foam,-4,.79],[elbow,y-16,9,47,47,pool,-5,.63],
      [elbow,y-14,9,0,0,deep]],14,5,1.36)
    const cuff=[[vertex(q(x,y,z-48),twine)]]
    for(const [i,[b,r,c]] of [[-30,42,reed],[-22,47,thatch],[-17,48,twine],
      [-12,46,husk],[8,47,reed],[13,48,husk],[16,46,twine],[22,45,thatch]].entries()){
      cuff.push(ring(12,(a,j)=>vertex(q(x+r*cos(a)+s*.36*b,y-r*sin(a),z+b),
        i===4&&j%2?straw:c,.79+.32*sin(a)+.14*(j%2?1:-1))))
    }
    cuff.push([vertex(q(x+15*s,y,z+35),knot)])
    loft(cuff)
    const X=x+(left?23:49),b=z+47
    line([[x,y,z,0,salt],[x+11,y,z+21,32,chalk],
      [X,y,b-5,37,salt],[X+13,y-3,b+9,34,chalk],[X+24,y-4,b+20,0,salt]],9)
    for(let j=0;j<3;j++){
      const u=X+7*j,h=y-28+j*18
      line([[u-28,h,b-15,0,clay],[u-19,h,b+7,16,salt],
        [u-8,h-8,b+21,15,chalk],[u+10,h-13,b+24,15,ivory],
        [u+21,h-8,b+17,14,salt],[u+23,h,b+6,12,ochre],
        [u+18,h+9,b-3,0,clay]],7)
    }
    line([[X-25,y+16,b-13,0,clay],[X-20,y+16,b+16,15,ochre],
      [X-16,y+6,b+27,16,salt],[X-11,y-8,b+33,14,chalk],
      [X+2,y-12,b+34,10,ivory],[X+14,y-10,b+25,0,salt]],8)
  }

  // A conical poncho woven from two colours of straw. Turn each
  // edge back under the rim and draw the front together with laces.
  const poncho=[]
  for(const [i,[w,d,y,a,c]] of [[179,149,354,.079,reed],[176,146,346,.07,thatch],
    [149,128,319,.108,straw],
    [134,120,267,.19,straw],
    [131,118,256,.18,thatch],[119,106,249,.18,husk]].entries()){
    const row=[]
    for(let j=0;j<74;j++){
      const inner=j>36,t=(inner?73-j:j)/36,b=.45+a+t*(PI-a)*2
      const u=sin(b),f=cos(b),rib=j%2?2:-2
      const r=rib-(inner?9:0)
      const h=y-14*u+14*f+(i<2?6*cos(9*b)+rib:2*sin(7*b))
      row.push(vertex(q(277+(w+r)*u,h,(d+r)*f),
        inner?straw:j%2?i===2?husk:c:i===3||i===2?reed:thatch,
        (inner?.43:.81)+.17*f-.13*u+.12*cos(j*2.83)))
    }
    poncho.push(row)
  }
  loft(poncho)
  for(const edge of [poncho[0],poncho.at(-1)]){
    const outer=edge.slice(0,37),inner=edge.slice(37).reverse()
    if(edge===poncho[0])stitch(inner,outer)
    else stitch(outer,inner)
  }
  // Narrow strands cast a small shadow where they turn down
  // from the ring of water at the shoulder.
  for(let j=0;j<15;j++){
    const a=.72+j*.381,t=sin(a),f=cos(a)
    const P=(w,d,y,r,c)=>[277+w*t,y-14*t+14*f,d*f,r,c]
    line([P(119,107,255,0,straw),P(136,123,270,2.3,husk),
      P(152,132,317,2.7,j%2?reed:husk),P(178,147,346,2.2,reed),
      P(174,144,355,0,straw)],4,dry)
  }
  for(let i=0;i<3;i++){
    const x=336+5*i,y=276+22*i,z=109+11*i
    for(const s of [-1,1]){
      line([[x+s*17,y,z-s*8-14,0,knot],[x+s*17,y,z-s*8,6,straw],
        [x+s*17,y,z-s*8+5,5,knot],[x+s*17,y,z-s*8+6,0,coal]],6,dry)
    }
    line([[x-19,y,z,0,knot],[x-17,y,z+14,3.7,hide],
      [x,y+2,z+11,4,twine],[x+17,y-1,z-2,3.7,hide],[x+18,y,z-14,0,knot]],5,dry)
    if(i<2)line([[x+13,y,z-11,0,knot],[x+17,y,z-1,3,hide],
      [x+2,y+12,z+10,3.4,twine],[x-11,y+22,z+24,3,hide],[x-12,y+23,z+11,0,knot]],5,dry)
  }
  // Pool on the shoulder and a wide, shallow bowl for the head.
  basin([[277,283,1,0,0,clay],[277,261,1,123,116,chalk,-9,.36],
    [277,250,1,133,124,ivory,-9,.31],[277,247,1,129,120,foam,-9,.28],
    [277,241,1,111,106,pool,-9,.24],[277,241,1,0,0,deep]],22,7,.32)
  basin([[273,267,0,0,0,clay],[273,249,0,85,82,salt,-7,.26],
    [273,233,0,104,98,chalk,-8,.46],[274,206,0,115,109,salt,-7,.41],
    [275,165,0,121,114,chalk,-4,.43],[275,141,0,125,117,salt,-3,.6],
    [275,132,1,120,112,ivory,-3,.4],[275,128,1,109,101,chalk,-3,.4],
    [275,135,1,102,96,clay,-3,.49],[275,143,1,99,94,foam,-4,.37],
    [275,139,1,85,80,pool,-3,.44],[276,135,0,67,61,mist,-3,.55],
    [277,129,0,45,43,pool,-3,.41],[277,131,0,24,21,deep,-3,.2],
    [277,139,0,0,0,coal]],27,9,1.2)

  // Slanted brows sit over the blue eyes. Iron stains under the eyes
  // continue down to the spillway cut into the grin.
  for(const s of [-1,1]){
    const x=s<0?272:372,y=s<0?181:162,z=s<0?111:69
    const eye=(u,h,d)=>q(x+u,y-h-.17*u,z+d-(s<0?.02:1.13)*u)
    const lens=[[vertex(eye(0,0,-36),clay)]]
    for(const [w,h,d,c] of [[37,25,-8,rust],[33,19,6,orange],[28,14,11,iron],
      [21,11,13,water],[12,10,14,deep],[7,7,15,coal]]){
      lens.push(ring(10,a=>vertex(eye(w*cos(a),h*sin(a),d),c,.72+.34*sin(a))))
    }
    lens.push([vertex(eye(0,-1,16),coal)])
    loft(lens)
    sweep([[eye(-35,4,-13),0,salt],[eye(-27,12,3),9,clay],
      [eye(-9,21,11),10,ivory],[eye(12,18,12),10,chalk],
      [eye(28,9,3),9,salt],[eye(32,2,-14),0,chalk]],6,front,wet)
    sweep([[eye(-5,2,9),0,deep],[eye(-3,3,16),3,light],[eye(0,5,12),0,mist]],5)
  }
  line([[286,190,86,0,iron],[299,196,100,15,chalk],[326,186,103,17,ivory],
    [347,184,91,16,salt],[362,181,62,0,clay]],7)
  for(const [x,z] of [[324,118],[340,111]]){
    line([[x,185,z-20,0,clay],[x,185,z-1,6,water],
      [x,185,z+1,4.8,deep],[x,185,z+3,0,coal]],6)
  }
  line([[285,191,88,0,clay],[298,204,111,5,deep],[320,210,112,9,coal],
    [341,208,104,11,deep],[359,200,86,8,coal],[373,190,69,4,deep],
    [376,178,39,0,clay]],7)
  for(let i=0;i<4;i++){
    const x=312+10*i,z=109-5*i
    line([[x,208,z-15,0,deep],[x+3,208,z,6,pool],[x+9,214,z+13,6,water],
      [x+15,231,z+22,6,i%2?foam:mist],[x+16,247,z+24,6,ice],
      [x+17,253,z+24,0,pool]],6)
  }

  // Runnels from the upper pool catch in three of the grooves.
  for(const [x,y,z,d] of [[182,386,141,19],[262,389,159,9],[404,367,113,15]]){
    line([[x,y+9,z-25,0,pool],[x,y-3,z,5,mist],[x,y+7,z+d,4,ice],
      [x+2,y+26,z+d,3,water],[x+1,y+50,z+d,2.6,foam],[x,y+61,z+d,0,water]],5)
  }

  // The main jet rises through a bubble of spray in the middle of the
  // top bowl. The far end breaks into hanging drops on thin threads.
  line([[277,175,5,0,deep],[278,140,6,24,deep],[285,114,8,20,water],
    [308,78,10,18,mist],[338,52,15,20,ice],[375,34,21,17,pool],
    [416,26,28,16,foam],[452,27,31,21,water],[485,39,34,19,mist],
    [511,61,36,15,ice],[522,86,38,0,foam]],10)
  for(const [x,y,z,r] of [[280,129,14,20],[303,81,27,10],[330,49,19,13],
    [359,38,29,11],[381,27,18,15],[401,32,31,13],[428,23,23,13],
    [455,33,41,16],[487,41,39,13],[507,64,43,12]]){
    basin([[x,y+r,z,0,0,pool],[x,y+4,z,r,r,mist,0,0],
      [x,y-r*.61,z,r*.81,r*.81,ice,0,0],[x,y-r,z,0,0,light]],7,3,0)
  }
  for(const [i,[x,y,z,r]] of [[531,124,38,16],[547,83,36,10],[571,111,34,11],
    [596,146,35,10],[574,189,43,19]].entries()){
    const A=i>2?[560,104,35]:[501,61,34]
    line([[A[0]+i,A[1]+i,A[2],0,pool],[x-6,y-2.2*r,z,1.4,mist],
      [x-3,y-1.5*r,z,3,ice],[x,y-.36*r,z,r*.81,water],
      [x,y+r*.24,z,r,pool],[x,y+.73*r,z,r*.76,foam],[x,y+r,z,0,light]],7)
  }
  return finish(.887906,1,.783837)
}
