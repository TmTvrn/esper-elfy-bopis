// Plasmo, Gallery 759. A branching slime mould. A corrugated fan
// holds the face, and the same gold veins run out to every fingertip.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,sqrt,max,abs,PI,hypot}=Math
const resin=0xcc941f,honey=0xf0ad17,amber=0xc17710,gold=0xffc51d,
  sun=0xffde39,lemon=0xfff386,white=0xfffff4,cream=0xffe4a9,
  glaze=0xe2bd68,ochre=0x96612a,glass=0xdcc597,water=0xcfc4ac,
  smoke=0x958a80,walnut=0x632f11,bark=0x371a10,black=0x24130c,
  moss=0x414737,leaf=0x626947,shadow=0x151e18,green=0x293629,
  linen=0xdec79e,silk=0xffe5bc,rope=0x98724a,wood=0x875839

export function plasmoCast(){
  const {vertex,loft,sweep,stitch,finish}=sculpt()
  const q=(x,y,z)=>v(x,630-y,z).applyAxisAngle(up,.112)
  function wet(p,n,c,i,j){
    const sheen=max(0,.7*n.z+.6*n.y-.42*n.x)**21
    const edge=abs(n.z)<.21
    return vertex(p,c,.53+.21*n.z-.17*n.x+.21*n.y+.37*cos(j*3.58+i*5.84),
      (edge?.27:.017)+.82*sheen)
  }
  function dry(p,n,c,i,j){
    return vertex(p,c,.75+.23*n.z-.16*n.x+.22*n.y+.18*sin(i*3.83+j*4.98))
  }
  const line=(rows,n=7,paint=wet)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  function cord(path,c,r=3,n=5){
    line(path.map(([x,y,z],i)=>[x,y,z,i&&i<path.length-1?r:0,c]),n,dry)
  }

  // The irregular rim is one continuous skin with a high point
  // above each eye. The back has its own scattering of gold veins.
  const skull=(x,y,z)=>q(414+.973*x+.23*y,119+.23*x-.973*y,z-5)
  const bulb=(x,y)=>sqrt(max(.015,1-(x/168)**2-(y/66)**2))
  const dome=[[vertex(skull(0,0,-34),resin)]]
  for(const [i,[r,d,c]] of [[.35,-32,glaze],[.67,-26,glass],
    [.86,-18,resin],[.97,-9,glass],[1,-1,lemon],[.995,5,cream],
    [.95,13,glaze],[.82,23,water],[.64,31,glass],
    [.43,37,glaze],[.22,40,resin]].entries()){
    dome.push(ring(60,(a,j)=>{
      const u=cos(a),f=sin(a)
      const lobe=5.7*sin(16*a+.31*d/8)+4.6*cos(9*a-.73)+4.3*sin(5*a)
      const h=lobe*r*r*r
      const ripple=4*sin(16*a+.3*d)*r
      const k=((i*11+j*3)%17===0||j%7===4)
      return vertex(skull((168*r+h)*u,(66*r+h)*f,d+ripple),k?i===4?white:cream:c,
        .55+.18*f-.12*u+.31*cos(i*5.44+j*7.23),k&&d>0?.21:0)
    }))
  }
  dome.push([vertex(skull(0,0,41),honey)])
  loft(dome)

  // A vein rises from the surface and tapers as it bifurcates.
  function vein(path,r=3,back=false){
    sweep(path.map(([x,y],i)=>{
      const t=i/(path.length-1),d=back?-33:42
      const end=!i||i===path.length-1
      return [skull(x,y,d*bulb(x,y)+(end?back?9:-10:back?-1.8:1.5)),
        end?0:r*(1.3-t),t<.36?resin:t<.7?gold:lemon]
    }),5,front,dry)
  }
  for(const s of [-1,1]){
    vein([[s,-4],[16*s,0],[41*s,4],[69*s,8],[92*s,18],[119*s,21],
      [138*s,23],[160*s,14]],5)
    vein([[19*s,-1],[27*s,4],[27*s,20],[18*s,38],[18*s,55],[28*s,64]])
    vein([[28*s,14],[30*s,28],[41*s,36],[47*s,51],[40*s,60]],2)
    vein([[18*s,37],[18*s,42],[10*s,51],[3*s,60]],1.8)
    vein([[55*s,3],[55*s,7],[58*s,24],[65*s,36],[89*s,55]],3.7)
    vein([[59*s,26],[61*s,36],[59*s,47],[51*s,57]],2)
    vein([[89*s,11],[92*s,18],[107*s,35],[127*s,42]],3)
    vein([[116*s,18],[122*s,21],[132*s,12],[160*s,4]],2.4)
    vein([[50*s,-5],[61*s,-10],[96*s,-8],[120*s,-13],[145*s,-20],[161*s,-26]],4)
    vein([[93*s,-8],[103*s,-9],[113*s,4],[134*s,5],[153*s,11]],2)
    vein([[117*s,-12],[125*s,-16],[124*s,-29],[128*s,-40]],2.5)
    vein([[43*s,-6],[54*s,-13],[70*s,-32],[90*s,-34],[105*s,-49]],3)
    vein([[69*s,-31],[73*s,-35],[73*s,-49],[63*s,-56]],2)
    for(let j=-2;j<3;j++){
      const a=j*.55,u=cos(a),f=sin(a)
      vein([[s*(1+j*.25),-10+j],[s*26*u,11*f-6],[s*66*u,26*f],[s*108*u,48*f],
        [s*138*u,54*f],[s*160*u,61*f]],3,true)
    }
  }
  vein([[2,-14],[4,-4],[3,12],[9,25],[2,43],[0,61]],3.6)

  // Chocolate-brown beads, on narrow stalks around the entire crest.
  for(let i=0;i<14;i++){
    const a=.13+i*.215,u=cos(a),f=sin(a),h=25+8*sin(i*1.8)
    const x=(168+h)*u,y=(66+h)*f,z=12*sin(4.5*i)
    const tip=skull(x,y,z)
    sweep([[skull(140*u,49*f,-1),0,resin],[skull(157*u,61*f,2),4,honey],
      [skull(169*u,67*f,z*.5),2.5,gold],[skull(x-7*u,y-7*f,z),1.6,cream],
      [tip,0,lemon]],5,front,dry)
    sweep([[tip.clone().add(v(0,-6,0)),0,black],
      [tip.clone().add(v(0,-3,0)),4.4,bark],[tip,5.2,walnut],
      [tip.clone().add(v(0,4,0)),3.8,wood],[tip.clone().add(v(0,6,0)),0,cream]],6,front,dry)
  }

  // Half-submerged amber eyes and a deep crescent smile.
  for(const x of [-39,39]){
    const rows=[[vertex(skull(x,0,17),amber)]]
    for(const [i,[r,z,c]] of [[26,35,resin],[24,44,honey],[23,52,cream],
      [21,56,amber],[18,61,gold],[12,65,resin],[9,66,bark],[6,69,black]].entries()){
      rows.push(ring(14,(a,j)=>{
        const f=sin(a)
        return vertex(skull(x+r*cos(a),r*f,z),i===6&&j===5?white:c,.82+.19*f-.09*cos(a))
      }))
    }
    rows.push([vertex(skull(x,0,71),black)])
    loft(rows)
    sweep([[skull(x-24,2,40),0,resin],[skull(x-18,6,59),4,honey],
      [skull(x+1,7,66),4,gold],[skull(x+18,5,58),4,amber],
      [skull(x+24,1,40),0,honey]],6,front,wet)
    sweep([[skull(x-8,10,52),0,gold],[skull(x-9,11,64),4,white],
      [skull(x-11,13,67),0,white]],7)
  }
  const smile=[[vertex(skull(0,-29,15),resin)]]
  for(const [w,h,d,c] of [[35,20,33,glaze],[34,19,38,gold],
    [30,16,43,cream],[27,14,46,amber],[24,11,45,walnut]]){
    smile.push(ring(16,a=>{
      const u=cos(a),f=sin(a)
      return vertex(skull(w*u,-32+h*f+6*u*u,d),c,.81-.17*f)
    }))
  }
  smile.push([vertex(skull(0,-35,44),ochre)])
  loft(smile)

  // A luminous body beneath an open green waistcoat.
  const belly=[[vertex(q(340,381,-11),amber)]]
  const shape=[[361,342,55,43],[332,351,59,48],[304,356,52,45],
    [272,358,43,35],[238,356,51,43],[211,354,57,45],
    [190,355,44,36],[175,363,23,25],[158,375,17,22],[138,386,18,19]]
  for(const [i,[y,x,w,d]] of shape.entries()){
    belly.push(ring(13,(a,j)=>wet(q(x+w*sin(a),y+9*sin(a),d*cos(a)),
      v(sin(a),.19,cos(a)),j%3?glaze:honey,i,j)))
  }
  belly.push([vertex(q(395,119,-2),amber)])
  loft(belly)
  const vest=[]
  for(const [i,[y,x,w,d]] of shape.slice(0,7).entries()){
    const row=[]
    for(let j=0;j<42;j++){
      const lining=j>20,k=lining?41-j:j
      const t=k/20,b=.34+.21*cos(i*1.02),a=.37+b+(PI-b)*2*t
      const u=sin(a),f=cos(a),r=12+3*sin(8*a+i*.4)-(lining?8:0)
      const h=i===0?11*cos(4*a)-7:i===6?-16+8*sin(4*a):4*sin(4*a)
      row.push(vertex(q(x+(w+r)*u,y+13*u+h,(d+r)*f),
        lining?shadow:j%3?green:moss,.74+.17*f-.1*u+.17*sin(j*3.72+i)))
    }
    vest.push(row)
  }
  loft(vest)
  for(const row of [vest[0],vest.at(-1)]){
    const outside=row.slice(0,21),lining=row.slice(21).reverse()
    if(row===vest[0])stitch(lining,outside)
    else stitch(outside,lining)
  }
  // A tipped clear collar, then four pairs of wooden toggles.
  loft(ring(22,(a,j)=>ring(6,(b,k)=>{
    const f=cos(a),u=sin(a),r=43+4*cos(b)
    return vertex(q(364+r*u,177+20*u+5*sin(b),r*f),
      j%4===1&&k===1?white:k%2?glass:smoke,.82+.15*f-.18*u)
  })),true)
  for(const [i,[y,x,w,d]] of [[232,375,18,46],[261,374,19,40],
    [290,372,24,43],[320,372,30,48]].entries()){
    for(const s of [-1,1]){
      const u=x+s*w,z=d-s*10
      line([[u-s*7,y,z-30,0,green],[u,y,z-5,8,wood],
        [u,y,z,7.6,rope],[u,y,z+3,5.4,wood],[u,y,z+5,0,ochre]],7,dry)
      if(!i)continue
      cord([[u,y,z-6],[u-3*s,y-2,z+3],[x,y-13,d+7+s],
        [375-s*(w-3),y-28,d+5+s*10],[375-s*(w-5),y-33,d-14]],linen,2.3)
    }
  }
  // Two branching legs spread into rootlike toes in clear sandals.
  for(const s of [-1,1]){
    const near=s<0,x=near?209:363,z=near?28:-79
    const stem=near?[[321,325,8,0,resin],[304,365,11,31,honey],
      [275,413,15,24,glaze],[259,451,17,18,glass],
      [237,487,17,19,resin],[226,522,21,14,glass],
      [210,556,25,12,glaze],[205,581,29,24,honey],[202,614,33,0,amber]]:
      [[371,309,-12,0,resin],[376,359,-21,23,glaze],[375,401,-34,17,honey],
        [365,450,-52,17,glass],[351,492,-59,19,glaze],
        [350,535,-69,13,glass],[354,558,-78,13,glaze],
        [360,585,-79,27,honey],[362,617,-78,0,amber]]
    line(stem,10)
    for(let j=-1;j<=1;j++){
      line(stem.map(([a,h,b,r],i)=>{
        const u=.9*j+.46*sin(i*2.73)
        return [a+r*sin(u),h+((i===0||i===8)?2*j+1:0),b+r*cos(u)+j*.78,
          i===0||i===8?0:3.7,i%2?gold:resin]
      }),5)
    }
    const trousers=near?
      [[318,343,14,0,shadow],[282,400,15,38,green],[276,405,17,44,moss],
        [268,421,17,36,leaf],[263,432,17,37,green],[260,444,17,28,shadow],
        [256,450,17,25,moss],[246,469,19,0,shadow]]:
      [[366,307,-4,0,green],[374,346,-17,36,moss],[375,370,-27,37,green],
        [376,392,-32,34,shadow],[374,405,-36,30,green],
        [372,414,-38,24,leaf],[367,432,-45,0,shadow]]
    line(trousers,10,dry)
    const X=near?260:374,Y=near?438:407,Z=near?17:-36
    loft(ring(17,(a,j)=>ring(5,(b,k)=>{
      const f=cos(a),u=sin(a),r=(near?34:29)+4*cos(b)
      return vertex(q(X+r*u,Y+(near?14:5)*u+4*sin(b),Z+r*f),
        j%2&&k===1?silk:k===3?rope:linen,.74+.2*f-.13*u)
    })),true)
    for(const k of [-1,1]){
      const U=X+(near?-6:23),V=Z+(near?35:23)
      cord([[U+4*k,Y-11,V-13],[U+k*14,Y-7,V],[U+k*19,Y-4,V+4],
        [U+k*10,Y-2,V+7],[U+k*2,Y,V+6],[U+k*9,Y+12,V+7],[U+k*11,Y+34,V+7]],silk,2.8)
    }
    const shoe=[[vertex(q(x,630,z+3),ochre)]]
    for(const [i,[y,w,d,c]] of [[630,48,39,glass],[624,56,45,resin],
      [617,61,47,smoke],[613,60,47,glass],[608,62,49,water],
      [604,53,42,glaze],[600,47,38,resin]].entries()){
      shoe.push(ring(16,(a,j)=>{
        const f=cos(a),u=sin(a)
        return vertex(q(x+w*u+s*11*f,y,z+3+d*f),i===4&&j%5===0?white:c,
          .8+.14*f-.14*u+.15*sin(j*4.14+i))
      }))
    }
    shoe.push([vertex(q(x,574,z),glaze)])
    loft(shoe)
    for(let i=-2;i<=2;i++){
      const a=i*.55
      const u=x+sin(a)*52+s*8,b=z+cos(a)*40
      line([[x+i,563,z+3,0,amber],[x+6*i,581,z+12,9,honey],
        [u-4*i,596,b-7,8,glass],[u,605,b,7,gold],[u+2,616,b,0,lemon]],6)
    }
    for(const k of [-1,1]){
      cord([[x+k*31,620,z+2],[x+k*52,613,z+19],[x+k*38,590,z+27],
        [x+k*14,575,z+25],[x-k*14,572,z+20],[x-k*40,589,z+15],
        [x-k*49,610,z+7],[x-k*33,622,z+3]],near?linen:rope,3.4)
    }
  }
  // More fine veinwork grows under the open laces.
  for(const path of [
    [[377,144,6],[371,163,23],[361,179,24],[364,210,43],[362,237,45],
      [369,263,36],[381,304,40],[368,349,52],[347,363,43],[336,372,7]],
    [[372,326,22],[374,320,48],[357,307,51],[345,288,35]],
    [[371,338,41],[369,342,47],[354,349,49],[346,360,46],[326,366,37]],
    [[379,297,15],[377,285,39],[384,267,32],[389,237,20]],
    [[368,229,37],[369,223,44],[380,209,40],[394,193,18]]
  ])cord(path,gold,3.1,5)

  // The thick woven edges of the armholes pull up at the shoulder.
  for(const s of [-1,1]){
    const x=354+48*s
    loft(ring(15,(a,i)=>ring(6,(b,j)=>{
      const f=cos(a),u=sin(a),r=(s<0?29:21)+6*cos(b)
      return vertex(q(x+8*sin(b)-7*u,212+16*s-r*u,8+r*f),
        j%2?moss:green,.67+.21*f+.15*u+.24*sin(3.61*i+j))
    })),true)
  }
  // The far hand trails five tapering threads.
  line([[384,219,0,0,honey],[399,231,-7,19,glaze],[424,270,-14,13,glass],
    [446,291,-18,19,resin],[465,318,-20,14,glass],[484,342,-17,9,glaze],
    [489,365,-11,12,honey],[493,388,-6,16,glaze],[494,406,-4,0,resin]],8)
  cord([[397,227,-12],[424,262,-1],[438,277,1],[442,301,-2],
    [479,332,-12],[484,346,0],[493,387,1],[492,393,-7]],gold,3,5)
  for(const [i,points] of [
    [[486,347],[474,365],[464,381],[458,405],[449,425]],
    [[480,360],[476,378],[487,401],[484,421],[469,438]],
    [[484,367],[496,390],[493,414],[482,436],[450,452]],
    [[494,377],[502,394],[503,420],[494,445],[459,466]],
    [[496,379],[508,402],[510,424],[500,450],[471,485]]
  ].entries()){
    line(points.map(([x,y],j)=>[x,y,-19+4*i+j*4,[0,6,5,4,0][j],j%2?glaze:gold]),6)
  }

  // The left arm reaches straight out. Its cords subdivide twice
  // before heavy globes of transparent amber pull down on their tips.
  line([[328,213,-5,0,resin],[309,204,12,25,honey],[282,213,31,16,glaze],
    [257,208,55,18,gold],[235,199,77,20,glass],[211,201,98,17,resin],
    [194,211,114,22,honey],[173,214,129,17,glaze],[148,215,139,0,gold]],10)
  for(const path of [
    [[316,194,4],[297,201,30],[262,211,66],[236,193,85],[209,201,114],[176,213,128]],
    [[321,202,6],[312,207,35],[285,221,45],[256,211,71],[233,208,92],[189,211,116]]
  ])cord(path,gold,3.5)
  function fruit(x,y,z,r,n=8){
    const rows=[[vertex(q(x,y+r,z),lemon)]]
    for(const [i,[t,w,c]] of [[.81,.61,sun],[.35,.95,gold],
      [-.19,1,resin],[-.68,.8,honey],[-.91,.48,glaze]].entries()){
      rows.push(ring(n,(a,j)=>{
        const u=sin(a),f=cos(a)
        const glint=(i===3&&j===n-1)||(i===2&&j===1&&r>15)
        return vertex(q(x+r*w*u-r*.095*t,y+r*1.09*t,z+r*w*f),glint?white:i===1?sun:i===2?gold:i===3?amber:c,
          .76+.14*f-.14*u+.23*cos(j*3.62+i),f<.31?.091:0)
      }))
    }
    rows.push([vertex(q(x,y-r*1.07,z),cream)])
    loft(rows)
  }
  function fork(points,x,y,z,r){
    const nodes=points.map(([u,h,d,w],i)=>[u,h,d,w,i%2?gold:glaze])
    line([...nodes,[x,y,z,0,resin]],6)
    fruit(x,y,z,r,r>20?12:8)
  }
  fork([[198,208,96,0],[164,207,134,12],[137,190,146,8],
    [123,172,154,9],[99,161,157,8],[75,170,164,12],[54,186,168,4]],28,203,172,8)
  fork([[187,205,106,0],[156,214,137,10],[129,215,144,8],
    [103,223,152,6],[71,235,153,5],[47,251,151,4]],43,261,154,12)
  fork([[76,232,152,0],[63,239,154,4],[39,247,159,4],[24,272,157,3]],18,288,155,8)
  fork([[181,204,112,0],[157,220,133,12],[128,225,143,7],
    [101,246,148,6],[84,251,152,7],[69,278,153,3]],62,294,156,11)
  fork([[204,205,97,0],[178,219,127,11],[161,237,136,8],
    [137,263,143,8],[129,287,151,5],[130,316,156,7],[120,344,164,6],
    [98,368,177,7],[83,403,185,6]],56,445,193,36)
  fork([[166,230,134,0],[151,245,140,6],[128,261,146,7],
    [110,271,149,5],[105,282,154,4]],96,294,157,10)
  fork([[135,286,146,0],[129,310,156,6],[100,322,161,6],[75,337,172,4]],54,360,179,18)
  fork([[131,312,156,0],[124,335,164,6],[143,354,169,4],[152,369,168,3]],161,386,167,14)
  fork([[116,344,163,0],[109,359,173,5],[116,385,177,4],[128,404,181,3]],137,420,183,16)
  fork([[208,198,99,0],[195,218,117,11],[190,248,124,7],
    [183,272,127,7],[180,308,129,5],[184,330,128,3]],185,343,132,13)
  fork([[185,267,126,0],[182,283,128,5],[198,300,136,4],[214,313,138,3]],221,320,139,10)
  fork([[143,260,139,0],[148,280,142,5],[164,302,143,4],
    [181,330,142,4],[205,356,146,3]],224,373,150,11)
  fork([[217,192,91,0],[218,207,98,12],[226,231,112,7],
    [230,245,116,6],[226,265,118,7],[237,289,117,4]],246,302,116,10)
  // A second level of filament catches light between the fingers.
  for(const strand of [
    [[158,205,124],[142,207,139],[105,213,153],[69,235,153]],
    [[187,207,116],[174,231,136],[135,270,147],[125,287,151]],
    [[148,257,140],[165,263,143],[188,284,137],[196,297,136]],
    [[128,321,158],[115,348,169],[106,366,172],[83,401,184]],
    [[123,334,161],[121,348,170],[125,378,181],[133,412,183]],
    [[162,211,131],[134,211,146],[91,224,155],[61,238,155]],
    [[184,218,123],[177,232,131],[177,282,136],[181,304,130]],
    [[197,202,96],[219,213,108],[222,240,120],[227,264,119]],
    [[144,258,142],[133,285,153],[155,303,153],[182,334,134]],
    [[468,366,-13],[475,390,2],[477,415,13],[482,430,8]],
    [[486,359,-5],[494,381,9],[514,417,14],[506,434,7]]
  ])cord(strand,lemon,1.85,4)
  for(const [i,[x,y,z]] of [[449,425,-3],[469,438,1],[450,452,5],
    [459,466,9],[471,485,13]].entries())fruit(x,y,z,4+i*.31,5)
  return finish(1,.892239,.364574)
}
