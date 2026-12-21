// Seed Court, Station. Fit around the two original reader-oriented guide maps,
// direction arrows and service fixtures. Distances in plan metres.
import * as T from 'three'
import {ctx,cos,sin,tau} from './model.mjs'

export function seedCourt(){
 const sides=[-1,1], gold='#ffa63d', sun='#fff3a4', bronze='#ad5030', ink='#211632', plum='#56265c',
       violet='#b479e4', mint='#6affd8', jade='#108b83', rose='#f3356b', wine='#9c244c', sea='#124265'
 // A small set of folded and turned profiles. Bake highlights and shadow directly
 // into the facets, including the undersides seen on the return trip.
 const pts=[], colors=[], cache=new Map()
 function finish(group,name){
   if(!pts.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
   mesh.name=name;ctx.group(group).add(mesh)
   pts.length=colors.length=0
 }
 const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t)
 const tint=(c,k=1)=>{
   if(typeof c==='string'){
     if(!cache.has(c))cache.set(c,new T.Color(c).toArray())
     c=cache.get(c)
   }
   return k===1?c:c.map(v=>v*k)
 }
 let X,Z,C,S
 // u goes right as read, v projects away from the face. Zero angle faces north.
 function face(x,z,a=0){X=x;Z=z;C=cos(a);S=sin(a)}
 function vertex([u,y,v],c){
   pts.push(X-C*u+S*v,y,-Z-S*u-C*v);colors.push(...tint(c))
 }
 function tri(a,b,c,A,B=A,D=A){vertex(a,A);vertex(b,B);vertex(c,D)}
 function quad(a,b,c,d,A,B=A,D=A,E=A){tri(a,b,c,A,B,D);tri(c,d,a,D,E,A)}
 function fan(loop,o,c,k=1){
   loop.forEach((a,i)=>tri(a,loop[(i+1)%loop.length],o,tint(c,k),tint(c,k),c))
 }
 function join(r,s,c){
   r.forEach((p,i)=>{
     const j=(i+1)%r.length,f=tint(c,.76+.23*cos(i*1.87))
     quad(p,r[j],s[j],s[i],tint(f,.62),f,tint(c,1.18),f)
   })
 }
 function oval(x,y,v,w,h,n=10,vertical=false){
   return Array.from({length:n},(_,i)=>{
     const a=i*tau/n
     return vertical?[x+w*cos(a),y+h*sin(a),v]:[x+w*cos(a),y,v+h*sin(a)]
   })
 }
 function disc(x,y,v,w,h,c,n=12,vertical=false,k=.55){
   fan(oval(x,y,v,w,h,n,vertical),[x,y,v],c,k)
 }
 function lathe(x,v,profile,n=10){
   let prev
   for(const [y,w,d,c,u=0,z=0] of profile){
     const r=oval(x+u,y,v+z,w,d,n)
     if(prev)join(prev,r,c)
     else fan(r,[x+u,y,v+z],c)
     prev=r
   }
   const [y,,,c,u=0,z=0]=profile.at(-1)
   fan(prev,[x+u,y,v+z],c)
 }
 function gem(x,y,v,w,h,d,c,n=7){
   const r=oval(x,y-h*.14,v,w,d,n),q=oval(x,y+h*.45,v,w*.78,d*.78,n)
   fan(r,[x,y-h,v],tint(c,.5),1.45);join(r,q,c);fan(q,[x,y+h,v],tint(c,1.57),.65)
 }
 // Chamfered enamel and solid edging, with deep side facets.
 function plate(x,y,v,w,h,d,c,r=.03,rim=c){
   const p=(s,z)=>{
     const a=w/2-s,b=h/2-s,k=Math.min(r,a*.8,b*.8)
     return [[-a,b-k],[-a+k,b],[a-k,b],[a,b-k],[a,-b+k],[a-k,-b],[-a+k,-b],[-a,-b+k]].map(([u,t])=>[x+u,y+t,z])
   }
   const a=p(0,v-d),b=p(0,v-Math.min(d*.5,r*.5)),e=p(Math.min(r*.52,h*.2,w*.2),v)
   fan(a,[x,y,v-d],tint(c,.47));join(a,b,tint(rim,.62));join(b,e,rim);fan(e,[x,y,v],c,.8)
 }
 // Four-sided rails and tapered stalks, with a continuous glint along one fold.
 function line(p,r,c,end=r){
   let ring
   p.forEach((a,i)=>{
     const d=new T.Vector3(...p[Math.min(p.length-1,i+1)]).sub(new T.Vector3(...p[Math.max(i-1,0)])).normalize()
     const n=new T.Vector3(0,0,1)
     if(Math.abs(d.z)>.9)n.set(1,0,0)
     const u=d.clone().cross(n).normalize(),w=u.clone().cross(d)
     const loop=[u,w,u.clone().negate(),w.clone().negate()].map(t=>t.multiplyScalar(r+(end-r)*i/(p.length-1)).add(new T.Vector3(...a)).toArray())
     if(ring)join(ring,loop,c)
     ring=loop
   })
 }
 // Folded leaves with an off-centre keel and a polished selvage.
 function leaf(a,b,w,c,hi=gold,bend=0){
   const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
   const at=(t,u,v)=>{const [x,y,z]=mix(a,b,t);return [x-u*dy/l,y+u*dx/l,z+v]}
   const e=at(.36,w+bend,0),f=at(.72,w*.7+bend,0),g=at(.59,-w+bend,0),h=at(.25,-w*.73+bend,0)
   const k=at(.48,bend*.96,w*.65),r=at(.5,bend,-w*.45)
   tri(a,e,k,tint(c,.27),c,hi);tri(e,f,k,c,tint(c,1.4),tint(c,.73));tri(f,b,k,c,hi,tint(c,1.4))
   tri(a,k,h,tint(c,.2),c,tint(c,.48));tri(h,k,g,tint(c,.37),tint(c,1.18),c);tri(g,k,b,tint(c,.55),c,hi)
   fan([a,e,f,b,g,h],r,tint(c,.65),.86)
   line([a,k,b],w*.067,hi,.002)
 }
 function star(x,y,v,r,c=sun){
   for(const s of sides){
     tri([x-r*.65,y,v],[x,y+r*s,v],[x,y,v+.012],gold,c,c)
     tri([x+r*.65,y,v],[x,y+r*s,v],[x,y,v+.012],c,gold,c)
   }
 }
 function skiff(x,y,v,k){
   leaf([x-k*.95,y+.12*k,v],[x+k,y+.45*k,v],k*.36,rose,'#ffcf9a',-.25*k)
   gem(x+.08*k,y+.33*k,v+.05*k,.41*k,.23*k,.2*k,sea,6)
   line([[x-.6*k,y-.18*k,v],[x+.43*k,y-.12*k,v]],.055*k,mint)
 }
 face(4.2,46.2)
 lathe(0,0,[[.02,.55,.46,ink],[.07,.56,.45,plum],[.27,.47,.39,'#743462'],[.3,.45,.37,gold],[.34,.41,.35,ink],[.375,.41,.35,mint],[.46,.36,.26,jade],[.75,.57,.12,'#205068']],14)
 for(const s of sides){
   for(let i=0;i<3;i++)leaf([s*.055,3.62,0],[s*(.39+i*.23),4.35-.09*i,0],.159,['#087472','#20c9a5',jade][i],mint)
 }
 gem(0,4.19,0,.15,.255,.15,gold)
 for(const side of sides){
   face(4.2,46.2,side===1?0:Math.PI)
   star(0,4.19,.147,.105)
   // The original type and sixteen-way pointer geometry sit 90 mm off centre.
   // Keep both reader faces untouched inside these fine brass reveals.
   for(let i=-1;i<5;i++){
     const top=i===-1,y=top?3.42:2.97-i*.3,w=top?2.42:2.075,h=top?.578:.298
     plate(0,y,.083,w,h,.083,gold,.045,bronze)
     if(!top){
       plate(-.583,y,.101,.018,.224,.016,gold,.003)
       plate(-.661,y,.085,.625,.273,.008,ink,.018)
     }
   }
   for(const s of sides){
     const P=(u,y,v)=>[s*u,y,v]
     const rail=[P(.43,1.23,.02),P(1.18,1.62,.025),P(1.29,2.15,.045),P(1.4,2.69,.032),P(1.31,3.12,.02),P(1.11,3.59,.01)]
     line(rail,.126,wine,.073)
     line(rail.map(([x,y,z])=>[x,y,z+.117]),.032,gold,.014)
     for(let j=1;j<5;j++){
       const a=rail[j-1],b=rail[j]
       leaf(a,[b[0]+s*(j===4?-.105:.17),b[1]+.25,.019],.15,j%2?rose:'#d6284b','#ff9871',-s*.075)
     }
     line([P(.58,1.37,.109),P(1.14,1.566,.123),P(1.19,2.03,.159),P(1.28,2.12,.164),P(1.37,2.06,.164)],.063,jade,.02)
     for(const [x,y] of [[1.35,2.02],[1.24,1.82]]){
       gem(s*x,y,.177,.105,.117,.099,'#d14ff6')
       star(s*x-.03,y+.018,.273,.04,'#fff4fe')
     }
     // Side islands leave the real oriented plan and locator fully visible.
     line([P(.16,.51,.027),P(.56,.655,.046),P(.83,1.02,.038),P(.73,1.39,.042),P(.45,1.6,.04),P(0,1.65,.038)],.093,plum,.051)
     line([P(.16,.51,.125),P(.56,.655,.125),P(.83,1.02,.119),P(.73,1.39,.116),P(.45,1.6,.107),P(0,1.606,.095)],.027,gold,.014)
     plate(s*.55,1.111,.077,.448,.673,.075,sea,.16)
     const fossil=side*s>0 // Plan west is to the right on the north approach.
     const c=fossil?'#ff8541':'#e989ff'
     line([P(.32,.57,.132),P(.34,.665,.142),P(.59,.86,.143),P(.59,1,.145)],.017,c)
     gem(s*.565,1.086,.143,.177,.085,.115,fossil?'#c44b2e':jade)
     if(fossil){
       const p=Array.from({length:18},(_,i)=>[s*.565+.007*i*cos(i*.63),1.23+.007*i*sin(i*.63),.184])
       line(p,.014,sun,.025)
     }else skiff(s*.567,1.207,.163,.15)
   }
   plate(0,.567,.188,1.13,.224,.165,plum,.086,gold)
   for(const s of [-1,0,1]){
     const c=!s?mint:side*s>0?gold:rose
     disc(s*.344,.567,.2,.141,.094,c,6,true)
     disc(s*.344,.567,.205,.108,.073,!s?'#018bb0':ink,6,true)
     if(s)star(s*.344,.567,.213,.057,c)
   }
   // Little Tidekeeper pushbutton, smile and treetop crown.
   gem(0,.57,.221,.092,.065,.039,'#257ded')
   for(const s of sides){
     gem(.049*s,.58,.251,.019,.022,.009,sun,5)
     leaf([s*.072,.565,.232],[s*.17,.608,.213],.025,jade,mint)
     gem(.022*s,.636,.218,.031,.028,.022,jade,5)
   }
   line([[-.019,.553,.262],[0,.54,.262],[.02,.554,.262]],.006,sun)
 }
 finish('signs0','Seed Court • twin enamel husks and relief map')

 // Rest recess on the north face of the six-metre ridge screen.
 const surface=(w,y0,y1,v,palette,n=8,m=5)=>{
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
     const p=(u,t)=>[(u/n-.5)*w,y0+(y1-y0)*t/m,v]
     const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1),e=p(i+.5+.25*cos(j+i*9),j+.5+.2*sin(j*5+i))
     const k=(i*7+j*11)%palette.length
     const t=palette[k],u=palette[(k+1)%palette.length]
     tri(a,b,e,t,t,u);tri(b,c,e,u,tint(u,.69),t)
     tri(c,d,e,tint(t,.83),u,u);tri(d,a,e,tint(u,.62),t,t)
   }
 }
 face(9,45.55)
 surface(5.99,.01,4.29,.004,['#583059','#703669','#8a4b7d','#714374','#533358'],11,7)
 for(const [y,h,c] of [[.18,.158,plum],[1.42,.057,'#dc8768'],[3.34,.093,gold],[4.236,.115,bronze]]){
   plate(0,y,.044,5.985,h,.043,c,.017,sun)
 }
 face(7.67,45.55)
 plate(0,.86,.041,3.25,1.09,.025,'#472149',.08,plum)
 // Embossed sprout frieze, picked out in copper and peacock enamel.
 for(const s of sides){
   for(let j=0;j<3;j++){
     const root=[-.42+s*.03,1.457,.084],k=1.75+j*.49
     const trace=[root,[-.42+s*.22,k-.23,.081],[-.42+s*(.63+j*.086),k,.075],[-.42+s*1.29,k+.04,.075],[-.42+s*1.96,k-.32,.069]]
     line(trace,.041,'#ff8853',.012)
     leaf(trace[2],[-.42+s*(1.49+.08*j),k+.46,.072],.18,j===1?'#304c95':'#a956bc','#e6bbff',-.069*s)
     gem(-.42+1.5*s,k+.23,.113,.055,.105,.05,gold)
   }
 }
 leaf([-.42,1.466,.116],[.68,3.163,.118],.461,'#d45d3c',sun,-.035)
 leaf([-.384,1.518,.186],[.494,2.976,.208],.35,'#ff9639',sun,.04)
 leaf([-.44,1.46,.101],[-.96,3.282,.079],.31,'#713986','#ffd899')
 for(const [x,y] of [[-.17,2.3],[.109,2.66],[-1.13,2.14],[1.18,2.56]])star(x,y,.465,.107)
 // A crescent of padded slats steps back against the wall.
 for(let i=0;i<12;i++){
   const x=-1.37+i*.247,d=.68-.079*x*x
   plate(x,.236,d-.049,.253,.395,d-.053,'#622452',.021,bronze)
   plate(x,.088,d-.018,.252,.055,.061,gold,.012)
   plate(x,.453,d,.249,.128,d-.01,i%3===1?'#a94873':'#963469',.038,'#e58483')
   plate(x,.672,.196,.249,.341,.19,i%3===2?'#702556':'#832a58',.036,'#ad5774')
   plate(x,.915,.126,.249,.212,.123,'#612551',.025,'#b34e68')
 }
 for(const s of sides)plate(1.49*s,.375,.564,.154,.73,.55,plum,.068,gold)
 for(const [u,c,h] of [[-1.1,'#b4d949',.45],[-.85,'#ff5073',.37],[-.56,'#ecdb48',.228]]){
   leaf([u+.075,.482,.46],[u-.144,.561+h,.216],.168,c,'#ffd490')
 }
 function guide(u,y,z,w){
   for(const s of sides){
     const p=[u,y,z+w*.16],q=[u+s*w*.5,y+w*.08,z]
     quad(p,q,[q[0],q[1]+1.12*w,z],[u,y+w*1.14,p[2]],'#fed18f','#fff3c3','#fffdda','#ffe19e')
     leaf([u,y+.47*w,z+w*.18],[u+s*.394*w,y+w*.926,z+.022],w*.115,jade,'#75ed99')
     line([[u+s*.07*w,y+.296*w,z+w*.18],[u+s*.34*w,y+.333*w,z+.047]],.008,bronze)
   }
 }
 plate(1.032,1.202,.132,.425,.332,.124,bronze,.054,gold)
 guide(1.046,1.24,.142,.371)
 plate(1.032,1.164,.214,.439,.196,.132,gold,.061,sun)
 gem(.453,1.327,.142,.059,.074,.128,gold)
 line([[.309,1.068,.2],[.455,1.315,.206],[.558,1.065,.199]],.016,gold)
 plate(.421,1.021,.22,.308,.243,.138,wine,.052,'#e68158')
 star(.423,1.025,.225,.079)
 // Seed Sage. The kernel cluster shows through the two folded husk halves.
 face(8.478,45.963,.32)
 lathe(0,0,[[.49,.339,.24,ink],[.555,.32,.227,gold],[.964,.29,.21,plum],[1.012,.35,.23,gold]],9)
 for(const s of sides){
   line([[.154*s,1.16,-.016],[s*.187,1.095,.074],[-.108*s,1.056,.17+s*.03]],.07,'#bc803e',.047)
   for(let i=0;i<3;i++)leaf([0,1.206,.011],[s*(.17+i*.113),1.15+.045*i,.245-i*.114],.096,'#aa552c','#ffc961')
 }
 gem(0,1.483,0,.306,.361,.262,'#471452',9)
 for(let i=0;i<5;i++)for(let j=-1;j<=1;j++){
   const x=j*.079+.024*(i%2)
   gem(x,1.28+i*.111,.245-.026*(i-2)**2-.015*j*j,.067,.077,.065,i%2?'#7937a2':'#672998',6)
 }
 for(const s of sides){
   const shell=[[.133,1.191,.17],[.077,1.291,.196],[.019,1.567,.313],[.09,1.736,.212],[.028,1.871,.053],[.236,1.709,.06],[.32,1.534,.06],[.282,1.343,.105]]
   const p=shell.map(([x,y,z])=>[x*s,y,z])
   const k=[s*.203,1.562,.258]
   p.forEach((a,i)=>tri(a,p[(i+1)%p.length],k,['#b67339','#ca7530','#ffbe39','#f19638','#ffc64b','#cb8133','#d88333','#aa5733'][i],gold,'#e99842'))
   fan(p,[0,1.49,-.203],bronze)
   tri([s*.054,1.637,.315],[s*.207,1.674,.25],[s*.139,1.604,.299],ink)
   line([[s*.227,1.453,.128],[s*.222,1.396,.295],[s*.151,1.38,.331],[-s*.12,1.466,.336+.028*s]],.068,'#d3893d',.044)
 }
 tri([-.068,1.58,.33],[.07,1.58,.33],[0,1.56,.334],ink)

 // East face of PL-N1. Preserve the existing service signs on their
 // original planes. Keep both handles, aperture types and fire station free.
 face(3.4,50.3,Math.PI/2)
 surface(3.394,.002,5.488,.002,['#074354','#106376','#076477','#207d86','#0d4e64'],6,9)
 for(const y of [.343,1.716,3.083,4.441])plate(0,y,.061,3.396,.117,.061,gold,.018,'#fffab8')
 for(const [u,y,w] of [[-.65,1.28,1.047],[.15,1.5,.851]]){
   plate(u,y,.008,w,.277,.004,bronze,.032,gold)
   for(const s of sides)plate(u+s*(w/2+.008),y,.048,.058,.243,.047,gold,.019)
 }
 for(const i of [0,1]){
   const u=-.9+.5*i,c=i?'#199d6d':'#593077',hood=i?'#b4ed55':'#ff981d'
   plate(u,.433,.466,.485,.851,.012,c,.025)
   plate(u,.304,.48,.444,.488,.014,c,.021,ink)
   plate(u,.936,.493,.493,.112,.123,hood,.028,sun)
   plate(u,.991,.433,.461,.049,.343,hood,.018)
   if(i){
     disc(u,.7,.475,.145,.145,hood,4,true)
     disc(u,.7,.561,.118,.118,ink,4,true)
   }else{
     plate(u,.7,.49,.386,.138,.02,hood,.015)
     plate(u,.7,.495,.36,.112,.013,'#170c26',.018)
   }
   const cup=[[-.063,.433],[.063,.433],[.042,.281],[-.042,.281],[-.063,.433],[-.057,.405],[.058,.405]]
   const bottle=[[-.027,.459],[.027,.459],[.027,.408],[.058,.376],[.058,.273],[-.058,.273],[-.058,.376],[-.027,.408],[-.027,.458]]
   line((i?bottle:cup).map(([x,y])=>[x+u,y,.485]),.009,sun)
   plate(u,.105,.526,.176,.068,.056,gold,.017,sun)
   gem(u+.176*(i?-1:1),.512,.484,.024,.024,.012,gold)
 }
 for(const s of sides)plate(.15+s*.216,.688,.164,.046,1.36,.157,'#9ed2f9',.022,'#e2ecff')
 plate(.15,.591,.106,.423,1.157,.023,sea,.042,'#689aea')
 plate(.15,1.271,.169,.447,.168,.132,'#427bd3',.032,'#e3edff')
 leaf([.15,1.213,.178],[.15,1.35,.18],.048,'#11e8ff','#c2ffff')
 for(let i=0;i<8;i++)plate(-.02+.049*i,.856,.353,.018,.006,.168,'#354967',.002)
 plate(.15,.808,.373,.484,.075,.038,'#c7e6ff',.017)
 plate(.15,1.061,.151,.245,.023,.031,'#80f6ff',.005)
 // Trailing bell flowers, along the upper rail and away from the lift controls.
 lathe(-.44,.151,[[2.43,.178,.134,ink],[2.668,.286,.188,'#703b67'],[2.713,.29,.196,gold],[2.737,.285,.185,'#432749']])
 for(let i=0;i<5;i++){
   const u=-1.257+i*.399,y=2.487+.39*sin(i*1.47)
   line([[-.41,2.694,.197],[(u-.44)*.5,3.146,.23],[u,3.093,.229],[u-.093,y,.293]],.036,'#a8c635',.019)
   for(const s of sides){
     leaf([u,3.087,.241],[u+s*(.235+.07*cos(i)),3.36+.331*sin(1.75*i+s),.319],.136,s===1?rose:'#d9dc26','#ffe785',.076*s)
     leaf([u-.06,y+.166,.282],[u+.152*s,y-.135,.41],.107,s===1?'#b9df2f':'#ed2457','#ffb193',-.059*s)
   }
   gem(u-.088,y-.04,.302,.064,.113,.079,'#eaff4a')
 }

 // Structural portal. Scalloped inlays below the existing slab and lintel,
 // with pendant clusters straddling a clear sightline to the green crest.
 face(0,44)
 surface(5.994,3.154,5.494,1.407,['#42214e','#522047','#793754','#401941','#762955'],9,3)
 plate(0,3.211,1.446,6,.1,.045,bronze,.013,gold)
 for(let i=-3;i<=3;i++){
   const u=.85*i
   for(const s of sides){
     line([[u,3.21,1.443],[u+s*.076,3.67,1.442],[u+s*.284,4.09,1.45],[u+s*.416,4.323,1.425]],.067,'#dc6955',.019)
     leaf([u,3.491,1.463],[u+.31*s,3.978,1.453],.098,i%2?'#156575':'#9b4386',gold)
   }
   gem(u,3.379,1.478,.071,.128,.051,gold)
 }
 face(0,0)
 for(let i=0;i<8;i++){
   const x=-8.98+i*1.5
   for(let j=0;j<4;j++){
     const z=45.42+j*1.82
     const c=['#682850','#4f1d42','#421b4d','#802f52','#401b40'][(i+j*2)%5]
     const p=[x,5.572,z],q=[x+1.5,5.572,z],r=[x+1.5,5.572,z+1.82],t=[x,5.572,z+1.82]
     fan([p,q,r,t],[x+.75,5.298,z+.91],c,.623)
     for(const s of sides){
       const a=[x+.75,5.093,z+.91],b=[x+.75+s*.75,5.599,z]
       const k=[x+.75+s*.33,5.132,z+.53]
       tri(a,k,b,bronze,'#f58d6a',plum)
       tri(a,b,[x+.75+s*.1,5.38,z+.51],gold,plum,wine)
       if((i+j)%3===0)leaf(a,[x+.75+s*.71,5.439,z+1.76],.213,j===1?'#c9d536':'#048b9a',mint)
     }
   }
 }
 for(const [x,z,y,r] of [[5.81,45.711,4.218,.303],[5.357,45.912,4.698,.283],[6.174,45.99,4.43,.191],[3.23,46.809,4.431,.375],[2.69,46.734,4.012,.257]]){
   face(x,z,.65)
   line([[0,5.6,0],[0,y,0]],.019,gold)
   gem(0,y+.087,0,r*.325,r*.392,r*.325,gold)
   gem(0,y-r*.46,0,r*.373,r*.652,r*.373,'#ffb80c')
   star(0,y-r*.466,r*.368,r*.373)
   for(const s of sides)for(const j of sides)leaf([0,y,0],[r*s,y-r*.478,j*r*.356],r*.211,j===1?'#f289fc':'#9f42b7',sun,.088*s)
 }
 finish('details0','Seed Court • vault, rest bay and fountain')

 // Warm paving under the vaulted section. The old gold route and the ring
 // around the atrium remain above the paving. All inlaid marks are flush.
 face(0,0)
 const fields=['#915073','#ae636e','#c7766d','#ca8283','#a4576e','#995271','#9b617e','#784967']
 for(let i=0;i<20;i++)for(let j=0;j<13;j++){
   const u=-11+i*.86,v=42.34+j*.884
   const p=[u,.008,v],q=[u+.86,.008,v],r=[u+.86,.008,v+.884],s=[u,.008,v+.884]
   const c=fields[(i*7+j*5+i*j)%8]
   const k=.72+.46*cos(i*.72+j*.89)
   tri(p,q,r,tint(c,.76),tint(c,k),c)
   tri(p,r,s,c,tint(c,.71+k*.56),tint(c,.64))
   if((i+2*j)%5===1){
     const a=[u+.086,.009,v+.155],b=[u+.775,.009,v+.671]
     tri(a,[u+.305,.009,v+.247],b,c,'#ffc16c','#ec9277')
     tri(a,b,[u+.498,.009,v+.596],c,'#ffdc81','#f5a472')
   }
 }
 for(let i=0;i<7;i++){
   const t=i/6,u=-7.56+3.049*t+.082*(-1)**i,v=50.937-4.064*t+.108*(-1)**i
   const c=i<5?'#ffc065':mint
   disc(u,.012,v,.072,.067,c,7)
   for(let j=-1;j<=1;j++)disc(u+.087*cos(j*.797-.866),.013,v+.087*sin(j*.797-.866),.029,.039,c,6)
 }
 for(let j=0;j<8;j++){
   const u=-4.088+.362*j,v=46.789-.022*j*j
   tri([u,.014,v-.104],[u+.127,.014,v-.035],[u,.014,v+.077],gold,sun,bronze)
 }
 for(const [x,v,r,d] of [[4.21,46.2,.678,.515],[7.624,45.932,1.712,.458],[3.635,49.647,.336,.588]]){
   disc(-x,.016,v,r,d,ink,14,false,2.74)
   disc(-x,.017,v,r*.804,d*.769,'#160f26')
 }
 // Little sprouting finials on the existing helix facing the Seed Court.
 let prev
 for(const [s,x,y,z] of ctx.helix||[]){
   if(z<35||y>3.65){prev=null;continue}
   const a=Math.atan2(z-28,x),u=-13.85*cos(a),v=28+13.85*sin(a)
   const p=[u,y+1.094,v]
   if(prev)line([prev,p],.02,gold)
   prev=p
   if(Math.floor(s*2)%4===0){
     for(const k of sides)leaf([u,y+.938,v],[u+.156*k,y+1.227,v+.035],.049,jade,sun)
     gem(u,y+1.186,v,.04,.081,.046,sun,5)
   }
 }
 finish('details0','Seed Court • path to the spring')

 // The three travellers have separate coats, crowns, footwear and poses.
 // Group all the portable things with the people so Hide guests clears them.
 function boots(x,y,v,k,c,seat=false){
   for(const s of sides){
     const a=x+s*.11*k,b=v+s*.082*k
     line([[a,y+.091*k,b],[a,y+.329*k,b],[a-s*.045*k,y+.506*k,b-(seat?.18:0)]],.062*k,c,.084*k)
     gem(a+.034*k,y+.081*k,b+.036*k,.125*k,.087*k,.111*k,c)
     disc(a+.036*k,y+.022*k,b+.039*k,.131*k,.105*k,ink)
     gem(a+.104*k,y+.094*k,b+.084*k,.056*k,.032*k,.039*k,gold)
   }
 }
 function eyes(x,y,z,w,c){
   for(const s of sides){
     const u=x+s*.416*w
     gem(u,y,z,.227*w,.346*w,.104*w,ink,8)
     gem(u+.056*w,y+.035*w,z+.088*w,.118*w,.201*w,.049*w,c)
     gem(u+.109*w,y+.149*w,z+.126*w,.057*w,.073*w,.035*w,'#fffbe5',5)
   }
   tri([x-.089*w,y-.279*w,z],[x+.177*w,y-.222*w,z],[x+.081*w,y-.42*w,z+.007],ink,ink,rose)
 }
 function hand(x,y,z,c,k=1){
   gem(x,y,z,.075*k,.062*k,.071*k,c)
   gem(x+.021*k,y+.042*k,z+.036*k,.033*k,.048*k,.029*k,c,5)
 }
 face(6.311,46.43,-.324)
 disc(0,.014,0,.354,.234,ink,10,false,3.13)
 boots(0,.006,0,1.15,plum)
 lathe(0,0,[[.176,.355,.28,plum],[.22,.367,.268,gold],[.285,.34,.248,'#c371ac'],[.779,.199,.185,'#583eaf',.069],[1.137,.255,.184,'#6440bc',.103],[1.226,.113,.103,plum,.129]])
 for(let j=0;j<5;j++){
   const x=(j-2)*.131
   leaf([.046+x*.546,1.038,.135],[x,.253+.086*cos(j*3),.183+.056*cos(j-2)],.09,'#7d53ac','#ffae4d')
 }
 leaf([.165,1.156,0],[-.375,.75,-.035],.106,gold,sun)
 gem(.186,1.178,.014,.282,.16,.236,'#ffbc2d')
 gem(.239,1.433,.031,.303,.283,.235,'#c592ff',10)
 for(let j=0;j<4;j++)leaf([.321,1.568,.098],[-.416-j*.039,1.262+j*.158,-.068],.119,['#6848af','#9060cb','#b68bf7','#e4adfd'][j],'#ffe0ec',-.116)
 eyes(.319,1.416,.236,.235,sun)
 for(const s of sides){
   line([[.115+s*.177,1.062,.029],[.11+s*.255,.801,.157],[.326+s*.105,.913,.273]],.104,'#8145ad',.073)
   hand(.33+s*.106,.932,.279, violet)
 }
 guide(.368,.854,.316,.302)
 lathe(-.173,.284,[[.359,.141,.092,bronze],[.58,.189,.127,'#f27a26'],[.613,.2,.132,gold],[.632,.191,.124,bronze]],8)
 line([[-.32,.602,.279],[-.28,.844,.262],[-.156,.881,.229],[-.026,.777,.27],[0,.593,.278]],.022,gold)
 for(let j=0;j<3;j++)gem(-.254+j*.075,.64,.282,.059,.089,.048,[mint,rose,sun][j])
 star(-.171,.484,.419,.079)

 face(5.366,46.64,-.18)
 disc(0,.015,0,.28,.189,ink,9,false,3.1)
 boots(0,.004,0,.79,plum)
 lathe(0,0,[[.182,.264,.207,bronze,-.061],[.22,.27,.21,sun,-.058],[.574,.151,.112,'#ff7139',.072],[.643,.133,.119,'#ffc649',.08]],8)
 leaf([.145,.64,.055],[-.342,.276,.116],.127,'#ff9351',sun)
 gem(.102,.794,0,.239,.213,.194,'#8ec9fa',9)
 for(const j of [0,1]){
   leaf([.126,.841,.034],[-.349+j*.157,.908+.209*j,-.04],.097,j?jade:'#358ad0',mint,-.086)
   leaf([.058,.697,.012],[-.212+j*.045,.548+j*.15,.021],.056,'#3687ad',mint)
 }
 eyes(.199,.817,.147,.169,sun)
 line([[.018,.568,.089],[.213,.562,.156],[.397,.635,.096]],.064,'#ffc36d',.039)
 hand(.421,.65,.092,'#abbbfe',.851)
 line([[.427,.66,.086],[.558,.657,.034]],.027,'#cccbff',.017)

 face(7.035,46.188,-.25)
 boots(0,.207,.096,.734,'#5a2e63',true)
 lathe(0,-.156,[[.518,.224,.158,gold],[.567,.218,.173,'#165d69'],[.821,.129,.109,'#219c94'],[.851,.135,.112,gold]],8)
 gem(0,1.017,-.138,.214,.224,.191,'#452251',9)
 gem(.046,1.01,-.025,.172,.163,.113,'#150d29',9)
 for(const s of sides){
   gem(.048+s*.064,1.036,.087,.024,.049,.015,sun)
   line([[s*.148,.801,-.112],[s*.186,.676,.018],[s*.162,.661,.121]],.059,jade,.04)
   hand(s*.154,.644,.125,violet,.75)
 }
 lathe(0,-.128,[[1.087,.266,.204,gold],[1.134,.257,.19,'#ff8536'],[1.291,.102,.114,'#ee4949',-.068],[1.378,.021,.021,gold,-.119]],8)
 gem(-.12,1.393,-.126,.041,.059,.044,gold)
 plate(0,.617,.188,.303,.055,.169,wine,.024,gold)
 line([[-.146,.642,.166],[-.146,.812,.166],[.146,.812,.166],[.146,.642,.166]],.008,mint)
 skiff(0,.712,.131,.112)
 finish('people0','Seed Court • choosing the next stop')
}
