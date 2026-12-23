// The glazed showcase case on the jewelry counter, one vertex-painted mesh.
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {aroundCircle,eachPairAround} from '../../core/lists.mjs'

const PI=Math.PI
// One vertex-painted case, in the same (u,h,v) coordinates as the counter.
// The rear forms, diadem bands, sample wheels and lamps are in atelier-pin-spinner.mjs.
export function buildShowcase({f,FY,WALL,CZ,BAY,DECK}){
  const pos=[],rgb=[],colors=new Map(),tau=2*PI
  const white='#fffef4',ivory='#ffe4aa',gold='#ffbb51',wine='#410e34',ink='#160c25'
  const brass=['#79301c','#cb6022',gold,'#fff1aa'],ice=['#223873','#4975ee','#77edff','#fff9fe']
  const tide=['#053e67','#048db4','#2df3e3','#d8fffe'],dawn=['#aa241f','#ff5919','#ffbe37','#fff9c1']
  const dusk=['#44147e','#9a46ed','#ef97ff','#ffecff'],rose=['#8b1149','#f52664','#ff9193','#fff0cc']
  const silver=['#2a2347','#72517c','#d8cce9',white],pearl=['#592e72','#b28dd2','#ffd1ef','#cbffff']
  const opals=[rose,tide,dawn,dusk,ice],sides=[-1,1]
  
  
  const flat=(a,b,c=0)=>[a,b,c]
  let place=flat
  function vertex(p,c){
   if(!colors.has(c))colors.set(c,new T.Color(c))
   const tint=colors.get(c)
   pos.push(...place(...p));rgb.push(tint.r,tint.g,tint.b)
  }
  function tri(a,b,c,A,B=A,C=A){vertex(a,A);vertex(b,B);vertex(c,C)}
  function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(a,c,d,A,C,D)}
  function panel(x,y,z,w,h,a,b,c=a,d=b){
   quad([x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],a,b,c,d)
  }
  // A crease carries a narrow specular plane along both stiff wires and soft folds.
  function wire(path,r,p=brass,closed=false){
   const n=path.length
   const sections=path.map(([x,y,z],i)=>{
    const a=path[i-1]||(closed?path[n-1]:path[0]),b=path[i+1]||(closed?path[0]:path[n-1])
    const t=Math.atan2(b[1]-a[1],b[0]-a[0]),w=Array.isArray(r)?r[i]:r
    return [[x+w*sin(t),y-w*cos(t),z],[x,y,z+w*.8],[x-w*sin(t),y+w*cos(t),z]]
   })
   for(let i=closed?0:1;i<n;i++){
    const [a,b,c]=sections[(i+n-1)%n],[d,e,g]=sections[i]
    quad(a,b,e,d,p[0],p[2],p[3],p[1]);quad(b,c,g,e,p[3],p[2],p[1],p[3])
    if((Array.isArray(r)?r[i]:r)>.01)quad(a,d,g,c,p[0],p[1],p[0],p[1])
   }
  }
  function hoop(x,y,z,w,h,r,p=brass,n=10){
   wire(aroundCircle(n,t=>[x+w*cos(t),y+h*sin(t),z]),r,p,true)
  }
  // Shallow rose cuts with dark pavilion facets opposite the window highlights.
  function shard(x,y,z,w,h,p,tilt=0,d=w*.66){
   const P=(u,v,b)=>[x+u*cos(tilt)+v*sin(tilt),y+v*cos(tilt)-u*sin(tilt),z+b]
   const top=P(0,h,0),base=P(0,-h,0),waist=aroundCircle(5,t=>P(w*sin(t),h*.13,d*cos(t)))
   eachPairAround(waist,(a,b,i)=>{
    tri(a,b,top,p[i%2?0:2],p[i%3?2:3],p[3])
    tri(a,b,base,p[i%2?2:1],p[i%3?0:2],p[2])
   })
   tri(P(0,.13*h,d),P(.65*w,.49*h,.37*d),P(.12*w,.74*h,.33*d),white,p[3],p[2])
  }
  function flash(x,y,z,r){
   eachPairAround(aroundCircle(8,(a,i)=>[x+r*cos(a)*(i%2?.2:1),y+r*sin(a)*(i%2?.2:1),z]),(a,b)=>tri([x,y,z+.003],a,b,white,white,ivory))
  }
  function plinth(x,y,z,w,d,h,p,n=10,scallop=0){
   const rim=t=>aroundCircle(n,(a,i)=>[x+w*cos(a)*(i%2?1-scallop:1),y+t,z+d*sin(a)*(i%2?1-scallop:1)])
   const bottom=rim(0),top=rim(h)
   eachPairAround(top,(a,b,i)=>{
    quad(bottom[i],bottom[(i+1)%n],b,a,p[0],p[1],p[2],p[i%3?2:3])
    tri(a,b,[x,y+h,z],p[3],p[2],p[0])
   })
  }
  const slope=(x,y,z,t)=>(a,b,c)=>[x+a,y+b*cos(t)-c*sin(t),z+b*sin(t)+c*cos(t)]
  // Polished garnet glass with the caustics of the three displays baked into the inlay.
  const cuts=['#542041','#b26057','#ffcca7','#76476c','#482244','#bd568e','#733452','#ffd3a6']
  for(let i=0;i<24;i++){
   const x=-2.25+i*.1875,c=cuts[i%8],a=cuts[(i+1)%8]
   quad([x,.876,.915],[x+.1875,.876,.915],[x+.1875,.876,.09],[x,.876,.09],c,a,wine,ink)
   quad([x,.836,.921],[x+.1875,.836,.921],[x+.1875,.875,.921],[x,.875,.921],brass[0],brass[1],i%4?gold:white,i%4===1?ivory:gold)
  }
  for(const u of BAY){
   quad([u-.68,.877,.38],[u+.62,.877,.38],[u+.51,.877,.79],[u-.56,.877,.77],ink,ink,wine,'#57233c')
   for(const s of sides)wire([[u-.57,.5+s*.139,.916],[u+.57,.5+s*.139,.916]],.006)
  }
  // Glass Grove. Seven forked lamp buds arranged around a curved champagne stem.
  place=(x,y,z)=>[x-1.5,1.284+y,.46+z]
  plinth(0,0,0,.216,.18,.027,brass,14)
  plinth(0,.027,0,.146,.124,.022,brass,12)
  wire([[0,.045,0],[-.024,.135,0],[-.03,.32,0],[.008,.53,0],[.026,.697,0],[.007,.88,0]],[.105,.046,.033,.027,.019,.013])
  const branch=[
   [[-.025,.305,0],[-.135,.485,.012],[-.29,.56,.019],[-.48,.574,.02],-1.33,dawn],
   [[-.135,.485,.012],[-.193,.625,0],[-.26,.676,-.033],[-.356,.727,-.026],-.88,dusk],
   [[.008,.53,0],[-.072,.65,0],[-.118,.746,.023],[-.168,.825,.028],-.47,tide],
   [[.026,.697,0],[.015,.79,0],[.007,.88,0],[.003,.952,0],-.08,dusk],
   [[.008,.53,0],[.128,.659,.024],[.185,.766,.028],[.211,.846,.017],.44,dawn],
   [[-.027,.335,0],[.11,.521,0],[.273,.644,0],[.361,.724,0],.86,tide],
   [[.273,.644,0],[.35,.645,-.01],[.412,.624,-.034],[.488,.625,-.044],1.35,dusk]
  ]
  for(const [a,b,c,e,t,p] of branch){
   wire([a,b,c,e],[.021,.018,.014,.011])
   const P=(u,h,v=0)=>[e[0]+u*cos(t)+h*sin(t),e[1]+h*cos(t)-u*sin(t),e[2]+v]
   const body=e[1]>.94?1.19:e[0]>.47?.72:1
   const cup=aroundCircle(8,a=>P(.044*cos(a),.047,.044*sin(a)))
   eachPairAround(cup,(l,r,i)=>{
    const B=k=>P(.019*cos(k*PI/4),0,.019*sin(k*PI/4))
    quad(B(i),B(i+1),r,l,brass[0],gold,i%3?gold:white,brass[1])
   })
   for(const s of sides){
    const R=(u,y,v=0)=>P(u*s*body,.045+y*body,v*body)
    const A=R(.034,0),B=R(.092,.074),C=R(.066,.234),D=R(.024,.256),E=R(.016,.112),F=R(0,.082,.067)
    const G=R(.048,.105,.071),H=R(.036,.231,.041),I=R(0,0,.033)
    tri(A,B,G,p[3],p[0],p[2]);tri(A,G,I,p[2],white,p[3]);tri(I,F,G,ivory,white,p[2])
    quad(B,C,H,G,p[0],p[2],p[3],p[1]);tri(C,H,D,white,p[1],p[3])
    quad(D,E,G,H,p[2],p[0],p[2],white);tri(E,F,G,p[1],white,p[2])
    const back=R(.035,.109,-.058)
    for(const [a,b] of [[A,B],[B,C],[C,D],[D,E],[E,A]])tri(a,b,back,p[2],p[3],p[0])
    wire([B,C,D],.003,[p[1],p[2],p[3],white])
    wire([R(.014,.012,.055),R(.006,.075,.073),R(.014,.103,.056)],.004)
   }
  }
  for(const [x,y,h,p] of [[-.43,.576,.236,tide],[-.333,.587,.16,dusk],[.414,.628,.137,dawn]]){
   wire([[x,y,.032],[x,y-h+.068,.03]],.004)
   hoop(x,y-h+.055,.03,.017,.019,.004)
   shard(x,y-h,.032,.032,.057,p)
  }
  place=slope(-1.52,DECK+.155,.48,-1.08)
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   const x=-.268+i*.09,y=.091-j*.18
   panel(x,y,.029,.043,.086,ink,'#593150',wine,ink)
   shard(x,y,.049,.036,.076,opals[(i+j)%5],.18,.023)
  }
  for(const s of sides)wire([[.162,.046,.037],[.203+s*.012,.08,.04],[.281+s*.017,.168,.038]],.008)
  hoop(.193,-.084,.045,.047,.056,.012)
  for(let i=0;i<5;i++){
   const x=.132+i*.009
   quad([x,-.19,.032],[x+.009,-.19,.032],[x+.086,-.031,.032],[x+.077,-.031,.032],ink,ink,opals[i][2],opals[i][2])
  }
  shard(.281,-.101,.052,.031,.072,dusk,-.1)
  // Virelight. A ridged pin on a swivel, with an actual loose loop on the velvet.
  place=slope(0,DECK+.215,.49,-.94)
  panel(0,0,.034,.369,.269,'#08232f','#067573','#042229','#137272')
  eachPairAround(aroundCircle(24,t=>[.281*cos(t),.24*sin(t)-.021,.035]),(a,b,i)=>{
   tri(a,b,[0,0,.035],i>12?'#523622':'#063738','#061921','#030d13')
  })
  const chain=new T.CatmullRomCurve3([[.11,.159,.057],[.274,.163,.044],[.272,.028,.044],[.328,-.134,.044],[.285,-.198,.044],[.172,-.143,.044],[.11,-.085,.047]].map(p=>new T.Vector3(...p)))
  const links=chain.getSpacedPoints(29)
  links.forEach(({x,y,z},i)=>{
   const tangent=chain.getTangentAt(i/29),h=i%2?.004:.009
   const edge=t=>[x+.016*cos(t)*tangent.x-h*sin(t)*tangent.y,y+.016*cos(t)*tangent.y+h*sin(t)*tangent.x,z]
   wire(aroundCircle(6,edge),.0034,brass,true)
  })
  // Slight turn about the bearing reveals the fluted edge. The pad stays fixed.
  const mount=place
  place=(x,y,z)=>mount(x*.996+z*.085,y,z*.996-x*.085)
  const radial=(a,r,z)=>[r*cos(a),r*sin(a),z]
  for(let i=0;i<72;i++){
   const t=i*tau/72,b=(i+1)*tau/72,r=i%2?.244:.237
   const a0=radial(t,r,.051),b0=radial(b,i%2?.237:.244,.051)
   const a1=radial(t+.018,r,.1),b1=radial(b+.018,i%2?.237:.244,.1)
   quad(a0,b0,b1,a1,i%2?brass[0]:gold,brass[0],i%2?brass[1]:ivory,i%2?gold:white)
   const mid=radial(t+.018,.222,.106),midB=radial(b+.018,.222,.106)
   quad(a1,b1,midB,mid,brass[1],i%4?gold:ivory,gold,ivory)
   tri(mid,midB,[0,0,.106],'#0a1021','#100917','#004a51')
  }
  for(let j=0;j<24;j++){
   const t=j*PI/12,a=t+(j%2?-.042:.042)
   wire([radial(t,.104,.109),radial(t,.14,.109),radial(a,.156,.109),radial(a,.204,.109)],.0035)
   if(j%6!==4)shard(...radial(t,.105,.113),.009,.011,tide)
   shard(...radial(a,.204,.112),.008,.008,brass)
  }
  for(let j=0;j<14;j++){
   const t=j*tau/14,a=t+tau/14
   const A=radial(t,.066,.11),B=radial(a,.066,.11)
   quad(A,B,radial(a,.104,.108),radial(t,.104,.108),'#00fbd6','#148a8f','#05202b','#042027')
   const C=radial(a,.047,.145),D=radial(t,.047,.145)
   quad(A,B,C,D,'#16cbd2',j%3?'#005785':'#31ffe8',j%2?'#4dffea':'#047593','#00fadd')
   tri(C,D,[0,0,.159],j<7?'#006091':'#5dfefa','#02c6cc','#20ffe6')
  }
  flash(-.029,.029,.153,.019)
  tri([0,-.23,.115],[-.026,-.261,.11],[.026,-.261,.11],white,brass[1],gold)
  place=flat

  // Hinged Calyx lids. Each different enamel profile is cut into the lid itself.
  for(let i=0;i<3;i++){
   const x=1.04+i*.46,p=[dawn,tide,dusk][i],face=[['#c44344','#ffa17a','#fff8ba'],['#20245e','#3f74ca','#62fbfb'],['#77207b','#d98deb','#ffe7ff']][i]
   const mirror=i===0?1:-1
   const P=(u,v,d=0)=>[x+u*mirror,1.344+v,.682-v*.145+d]
   const paint=(a,b,c,r,s=r,t=r)=>tri(P(...a),P(...b),P(...c),r,s,t)
   const frame=s=>[P(-s,-.179),P(s,-.179),P(s,.146),P(-s,.146)]
   quad(...frame(.195),wine,p[0],ink,p[0])
   wire(frame(.193),.009,brass,true)
   // Neck, pointed jaw and brow. Deeply shaded back edges and a lit cheek.
   const cheek=[.009,.023,.007]
   const outline=[[-.078,.052,.002],[-.006,.098,.002],[.062,.071,.002],[.106,.017,.002],[.128,.001,.002],[.095,-.003,.002],[.083,-.038,.002],[-.001,-.029,.002],[-.057,-.014,.002]]
   eachPairAround(outline,(a,b,j)=>paint(a,b,cheek,face[j>5?0:1],face[j<5?2:1],face[2]))
   paint([-.039,.006,.001],[.046,-.129,.001],[-.105,-.128,.001],face[1],face[2],p[0])
   paint([-.158,-.128,.004],[.061,-.054,.004],[.113,-.128,.004],p[0],gold,ivory)
   paint([-.013,.034,.011],[.084,.026,.011],[.047,.008,.011],ink,ink,p[0])
   shard(...P(.052,.023,.012),.009,.009,brass)
   paint([.064,-.011,.01],[.095,-.009,.01],[.084,-.018,.01],ink,rose[0],rose[1])
   if(i===0){
    for(let k=0;k<5;k++)paint([-.01,.069,.011],[-.174,.124-k*.067,.011],[-.073,.02-k*.033,.011],ivory,rose[1],dawn[0])
    flash(...P(-.147,.099,.012),.029)
   }else if(i===1){
    wire([[.083,.064],[-.004,.11],[-.112,.066],[-.142,-.029],[-.102,-.077],[-.07,-.036],[-.092,-.012]].map(a=>P(...a,.014)),[.005,.022,.043,.03,.016,.01,.002],tide)
    hoop(...P(.147,.103,.01),.021,.016,.004)
   }else{
    for(const s of sides)wire([[s*.045,.059],[s*.09,.086],[s*.092,.119],[s*.064,.135]].map(a=>P(...a,.011)),[.022,.018,.01,.002],[ink,'#4c146b','#993cbd','#fff0ff'])
    wire([P(.138,.123,.01),P(.149,.091,.01),P(.169,.094,.01)],[.002,.009,.002])
   }
   for(const s of sides)wire([P(.17*s,.145),P(.176*s,.145,-.029),P(.176*s,-.18,-.029),P(.168*s,-.18)],.012)
   for(let j=0;j<2;j++)shard(...P(-.045+j*.043,.081,.022),.017,.027+j*.008,p,(j-.5)*.51)
   wire([P(-.18,-.167,.005),P(.18,-.167,.005)],.014)
   // Low-cut side settings follow the existing central Calyx peaks.
   for(const s of sides){
    shard(x+s*.103,1.157,.836,.043,[.077,.094,.082][i],p,s*[.76,.38,.2][i])
    shard(x+s*.148,1.123,.775,.022,.056,[rose,ice,dusk][i],s*.56)
    wire([[x+s*.184,.96,.796],[x+s*.184,.975,.834],[x+s*.184,.941,.853]],.009,p)
   }
  }
  // Six separate settings on the existing strings of pearls. Their lowest
  // drops sit above the city and between the towers, not on the glazing.
  for(let j=0;j<6;j++){
   const x=-1.87+j*.751,p=[rose,tide,dawn,rose,ice,dawn][j]
   const P=(u,y,d=0)=>[x+u,1.592+y,.513+d-.18*Math.abs(u)]
   for(const s of sides){
    wire([P(s*.172,.212,-.12),P(s*.114,.158,-.065),P(s*.073,.098,-.029),P(0,.049)],.005,j===3?silver:brass)
    for(let k=0;k<3;k++){
     const a=P(s*(.052+k*.036),.08+k*.036,-k*.029)
     hoop(...a,.022,.018,.004,j===3?silver:brass,6)
     if(j===1||j===5)shard(...a,.023,.032,p,s*.21)
    }
   }
   if(!j){
    for(let k=0;k<3;k++){
     const y=.095-k*.065
     wire([P(.084,y+.031,.009),P(.045,y-.027,.018),P(-.024,y-.054,.023),P(-.146+k*.044,y-.04,.005)],[.022,.03,.021,.002],rose)
    }
   }else if(j===2){
    for(let k=0;k<8;k++){
     const t=k*PI/4
     shard(...P(.066*sin(t),.045+.065*cos(t),.018),.023,.057,dawn,t)
    }
    wire([P(0,.045,.029),P(.02,-.133,.029)],.004)
    shard(...P(.021,-.134,.027),.018,.035,dawn)
   }else if(j===3){
    for(const s of sides)shard(...P(.046*s,.026*s,.028),.044,.108,s===1?rose:dusk,.23)
   }else if(j===4){
    const spiral=Array.from({length:23},(_,k)=>P((.11-.0045*k)*cos(k*.55),.011+(.107-.0045*k)*sin(k*.55),.029))
    wire(spiral,.019,tide)
    for(let k=0;k<6;k++)shard(...P(.134*cos(k*1.047),.014+.112*sin(k*1.047)),.021,.021,pearl)
   }else{
    shard(...P(0,-.019,.014),.062,.113,p)
    if(j===5)for(const s of sides)for(let k=0;k<3;k++)shard(...P(s*(.061+.043*k),.016+.035*k,.018),.022,.066,rose,s*(.18+k*.37))
   }
   if(j!==4)shard(...P(0,.063,.064),.027,.033,brass)
   // Gold pendant clips on the footplates.
   for(const s of sides){
    const u=x+s*.117
    wire([[u,1.393,.435],[u,1.47,.435],[u+s*.026,1.47,.455]],.003)
    shard(u+s*.026,1.437,.455,.013,.032,p)
   }
  }

  // The little city is set into the front 9 cm of the rear ledge. Narrow
  // towers rise through the gaps and the wheel sightlines stay open.
  function tower(x,z,h,r,p){
   const y=1.366,foot=aroundCircle(6,t=>[x+r*cos(t),y,z+r*sin(t)])
   const roof=foot.map(([a,b,c])=>[a,b+h*.68,c])
   eachPairAround(foot,(a,b,i)=>{
    const A=roof[i],B=roof[(i+1)%6]
    quad(a,b,B,A,p[0],p[2],p[i%2?1:2],p[3])
    tri(A,B,[x+.006,y+h,z],p[i%2?1:2],p[i%2?3:0],white)
   })
   plinth(x,y+h*.655,z,r*1.13,r*1.13,.008,brass,6)
   for(let k=0;k<(h>.186?3:2);k++)for(const s of sides){
    const a=x+s*r*.35,b=y+.013+k*h*.19
    const win=([u,v])=>[a+u,b+v,z+.888*r]
    const col=(s+k)%2?'#ff9b2d':'#ffed94'
    tri(win([-.006,0]),win([.006,0]),win([0,h*.177]),col,col,white)
   }
  }
  for(const [i,x] of [-2.105,-1.516,-.758,.012,.739,1.48].entries()){
   const z=.447
   plinth(x,1.339,z,.173,.077,.027,pearl,18,.18)
   const tall=[.224,.262,.316,.156,.258,.214][i]
   tower(x-.054,z,tall,.041,i%2?dusk:ice)
   tower(x-.118,z+.008,tall*.53,.027,pearl)
   tower(x+.038,z+.019,tall*.635,.033,ice)
   tower(x+.102,z+.01,tall*.43,.026,dusk)
   wire([[x-.052,1.378+tall*.41,z],[x+.006,1.373+tall*.32,z+.01],[x+.045,1.378+tall*.32,z+.02]],.005)
   // Pendant gardens in miniature beneath the skyline
   for(let k=0;k<3;k++){
    const u=x-.021+k*.029,h=1.414-(k%2)*.016
    wire([[u,1.361,.492],[u,h,.492]],.004)
    for(const s of sides)shard(u+s*.009,h,.492,.017,.013,rose,s*.6)
   }
  }
  // A bead tram travels the catenary to a crescent observatory.
  const track=Array.from({length:13},(_,i)=>[-.804+.067*i,1.495-.083*sin(PI*i/12),.53])
  wire(track,.004)
  wire([track[7],[-.335,1.383,.535]],.004)
  plinth(-.335,1.37,.536,.049,.024,.026,brass,8)
  panel(-.335,1.387,.56,.027,.008,ivory,'#ff7423')
  for(const s of sides)wire([[.16+s*.036,1.338,.47],[.16+s*.059,1.522,.47]],.005)
  plinth(.16,1.506,.47,.111,.055,.022,brass,12)
  wire([[.209,1.632,.47],[.161,1.643,.47],[.122,1.609,.47],[.13,1.564,.47],[.175,1.544,.47],[.218,1.568,.47]],[.002,.014,.021,.02,.014,.002])
  flash(.191,1.593,.483,.018)
  for(const x of [-.12,1.38]){
   for(let j=0;j<8;j++){
    const a=j*PI/4
    wire([[x,1.56,.398],[x+.076*cos(a),1.56+.114*sin(a),.397]],.0027)
   }
   hoop(x,1.56,.398,.087,.122,.006,brass,16)
  }
  wire([[-2.212,1.341,.538],[2.213,1.341,.538]],.005,tide)
  for(const x of [-2.16,-.749,.762,1.518]){
   tri([x,1.397,.539],[x+.137,1.869,.539],[x+.02,1.438,.539],'#79ece1','#fff5db','#b0a7da')
  }

  // The folded glass valance has a dark return to silhouette the gold header.
  const spectral=['#573074','#b84298','#ff8c86','#ffda96','#73ddff','#6369cc','#cf70f0']
  for(let k=0;k<4;k++){
   const x=-2.37+k*1.185
   const tip=[x+.48,2.603,.102],fold=[x+.53,2.886,.29]
   for(let j=0;j<9;j++){
    const edge=a=>[x+1.185*a/9,3.21+.092*cos(a),.28+.23*sin(a*PI/9)]
    const a=edge(j),b=edge(j+1),p=spectral[(j+k)%7],q=spectral[(j+k+1)%7]
    const mid=[(a[0]+fold[0])*.5,2.842+.058*sin(j),.226+.069*cos(j)]
    tri(a,b,mid,p,q,spectral[(j+3)%7])
    tri(tip,a,mid,wine,p,q);tri(tip,mid,b,brass[1],p,q)
    if(j%4===0)wire([tip,a],.009)
   }
   const a=[x,2.604,.105],b=[x+1.185,2.604,.105]
   tri(a,tip,[x,3.21,.277],wine,brass[1],spectral[k])
   tri(b,tip,[x+1.185,3.12,.279],wine,brass[1],spectral[k+1])
   wire([a,b],.012)
  }
  // Opaline looks back along the counter. Her fingers and the crest are
  // turned into the space above the end case, clear of the spinner.
  place=(x,y,z)=>[2.131+.655*x-.756*z,1.744+y-.11*x,.649+.756*x+.655*z]
  function opalBody(rows,n){
   let last
   for(const [x,y,z,w,d] of rows){
    const row=aroundCircle(n,t=>[x+w*cos(t),y,z+d*sin(t)])
    if(last)eachPairAround(row,(a,b,i)=>{
     const l=last[i],r=last[(i+1)%n]
     const lit=i<n/2
     quad(l,r,b,a,lit?pearl[1]:pearl[0],pearl[1],lit?pearl[2]:pearl[1],lit?pearl[3]:pearl[2])
    })
    last=row
   }
  }
  opalBody([[0,-.383,-.039,.116,.055],[0,-.292,-.03,.137,.087],[0,-.175,-.02,.161,.073],[0,-.11,-.015,.086,.056]],10)
  opalBody([[.316,-.231,-.081,.005,.007],[.245,-.125,-.09,.057,.067],[.194,.062,-.088,.122,.121],[.141,.19,-.09,.138,.112],[.124,.236,-.094,.074,.071],[.109,.247,-.09,.004,.004]],11)
  opalBody([[-.025,-.123,0,.085,.085],[0,-.097,0,.184,.123],[0,-.027,0,.244,.157],[.006,.042,0,.222,.157],[.015,.122,-.01,.156,.107],[.032,.154,-.02,.082,.058],[.04,.161,-.02,.009,.004]],14)
  for(const s of sides){
   const P=(x,y,z)=>[s*x,y,z]
   const a=P(.037,-.018,.16),b=P(.169,.039,.132),c=P(.108,.041,.152),d=P(.124,-.017,.145)
   quad(a,c,b,d,'#52102c','#b11d25','#531345','#631139')
   quad(P(.051,-.011,.162),P(.104,.029,.157),P(.158,.032,.139),P(.117,-.01,.15),'#ffb811','#ea2810','#ff6811','#ffb233')
   shard(...P(.098,.007,.161),.008,.016,dawn,s*.26)
   flash(...P(.111,.018,.166),.007)
   for(let i=0;i<3;i++)shard(...P(.134+.021*i,-.04+.012*i,.129-.011*i),.006,.008,brass)
  }
  tri([-.051,-.04,.157],[.041,-.041,.157],[-.007,-.078,.147],ink,ink,'#165747')
  tri([-.031,-.054,.16],[.021,-.057,.159],[-.006,-.071,.159],'#19e1b4','#6aff7c','#73ffbb')
  for(let j=0;j<3;j++)shard(-.005,.028+j*.034,.161-j*.011,.008,.009,pearl)
  wire([[-.143,-.299,.044],[-.041,-.253,.088],[.063,-.188,.071],[.133,-.163,.028]],[.031,.039,.036,.019],silver)
  wire([[-.137,-.329,.034],[.003,-.307,.072],[.123,-.191,.053]],[.023,.029,.022],silver)
  shard(.11,-.177,.089,.022,.023,brass)
  wire([[.115,-.177,-.011],[.194,-.231,.005],[.214,-.107,.058],[.186,.009,.104]],[.043,.036,.024,.029],pearl)
  for(let j=0;j<3;j++)wire([[.193,.013,.11],[.16,.047+j*.012,.13],[.105,.06+j*.016,.144]],[.012,.009,.004],pearl)
  wire([[-.117,-.176,0],[-.166,-.24,.037],[-.219,-.182,.12],[-.219,-.054,.16]],[.049,.039,.026,.017],pearl)
  for(let j=0;j<4;j++){
   const a=j*.416-.63,x=-.219+.041*sin(a*2),y=-.009+.009*cos(a)
   wire([[-.219,-.055,.16],[x,-.029,.17],[x,y,.18]],[.019,.012,.007],pearl)
   shard(x+.066*sin(a),y+.067*cos(a),.18,.022,.08,[rose,dawn,tide,ice][j],a)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.position.copy(V(WALL,FY,CZ));mesh.rotation.y=f.ry
  mesh.name='Glass Grove · night market in crystal, Virelight, Calyx and Opaline'
  ctx.groups.jewelry2.add(mesh)
}
