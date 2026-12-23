// Riftwick rock and mineral pocket in Understone (level 0, x -1.6..2.0, z 57.6..58.8): Amber Forge bench, the Bench with
// its tools and Riftwick on a crystal plinth. Products 322, 337 and 339.
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {tau,PI} from '../../core/math.mjs'
import {thin} from '../../core/thin-mesh.mjs'
const L0=ctx.D.levels['0']+.08

// The shop is drawn in metres from its south wall. +u runs to the
// visitor's right, +d approaches the aisle. One two-sided vertex-colour
// batch for the cut rock, lacquer, tools and baked pools of reflected light.
export function buildRiftwickMineralStand(){
 const group=ctx.group('art30'), pos=[], rgb=[], inks=new Map()
 const plum=['#251339','#55316b','#8750a8','#472961','#2e1e4d','#634591']
 const slate=['#20213e','#484b72','#8399b7','#495071','#2b2945','#242039']
 const copper=['#692633','#af4528','#ff9952','#ffe28d','#ce613c','#84362b']
 const gold=['#8a391f','#e7902e','#fff7ae','#ffd352','#cf7022','#8f3b25']
 const red=['#770826','#ba081c','#ff2219','#ff8450','#f32013','#89041b']
 const aqua=['#175066','#1ab7b7','#96fff9','#45e5d6','#19718e','#104557']
 const amethyst=['#512285','#ab37da','#ffa4ff','#a16cff','#6e29b3','#481464']
 const cherry=['#660d43','#ff2168','#ffbdca','#ff7389','#b02a68','#951043']
 const rose=['#6e194c','#e84495','#ffd0eb','#ff7ec2','#ae2c72','#4b1035']
 const citrine=['#8c3d0c','#f49a16','#fff8a6','#ffd53d','#cc7012','#6a2a08']
 const emerald=['#0d5246','#17ab82','#a4ffe4','#3eeeb8','#127e64','#0a3c35']
 const fire=['#fa5a11','#ffa718','#fffac1','#ffed61','#ff9833','#dd4214']
 const oak=['#512131','#864023','#f9a151','#ca7035','#9a4b27','#673326']
 const ink='#18132c', mint='#9effef'
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,tau*i/n))
 const color=(c,i)=>Array.isArray(c)?c[(i+c.length)%c.length]:c
 function vertex(p,c){
  if(!inks.has(c))inks.set(c,new T.Color(c).toArray())
  pos.push(...p);rgb.push(...inks.get(c))
 }
 function tri(a,b,c,x,y=x,z=x){vertex(a,x);vertex(b,y);vertex(c,z)}
 function quad(a,b,c,d,x,y=x,z=x,w=z){tri(a,b,c,x,y,z);tri(c,d,a,z,w,x)}
 function join(a,b,p,q=p,closed=true){
  for(let i=0;i<a.length-(closed?0:1);i++){
   const j=(i+1)%a.length
   quad(a[i],a[j],b[j],b[i],color(p,i),color(p,i),color(q,i),color(q,i))
  }
 }
 function fan(a,b,p,q=color(p,0)){
  a.forEach((v,i)=>tri(v,a[(i+1)%a.length],b,color(p,i),color(p,i),q))
 }
 const rim=(u,v,d,w,h,n=8,r=0)=>seq(n,(i,a)=>[u+w*cos(a+r),v+h*sin(a+r),d])
 const base=(u,v,d,w,l,n=8,r=0)=>seq(n,(i,a)=>[u+w*cos(a+r),v,d+l*sin(a+r)])
 const bevel=(u,v,w,h,t)=>[[-w+t,-h],[w-t,-h],[w,-h+t],[w,h-t],[w-t,h],[-w+t,h],[-w,h-t],[-w,-h+t]].map(([x,y])=>[u+x,v+y])
 const profile=(points,d)=>points.map(([x,y])=>[x,y,d])
 const top=(points,y)=>points.map(([x,z])=>[x,y,z])
 function box(x,y,z,w,h,l,p,b=0){
  const rect=b?bevel(x,z,w/2,l/2,b):[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+w*i/2,z+l*j/2])
  const a=top(rect,y-h/2),c=top(rect,y+h/2)
  join(a,c,color(p,0),color(p,4))
  if(b){fan(c,[x,y+h/2,z],color(p,3),color(p,2));fan(a,[x,y-h/2,z],color(p,0))}
  else {quad(...c,color(p,4),color(p,4),color(p,2),color(p,3));quad(...a,color(p,0))}
 }
 function face(u,y,d,w,h,r,p,t=.025,n=8){
  const a=rim(u,y,d,w,h,n,r), b=rim(u,y,d-t,w*1.1,h*1.1,n,r)
  join(b,a,p);fan(a,[u,y,d+.003],color(p,3),color(p,2));fan(b,[u,y,d-t],color(p,0))
 }
 // Swept tubes share the same six painted facets, even on the helix.
 function line(points,r,p,n=6,ends=false){
  let prev, tangent
  for(let i=0;i<points.length;i++){
   const pt=new T.Vector3(...points[i])
   const axis=new T.Vector3(...points[Math.min(i+1,points.length-1)]).sub(new T.Vector3(...points[Math.max(0,i-1)])).normalize()
   tangent??=Math.abs(axis.z)>.94?new T.Vector3(0,1,0):new T.Vector3(0,0,1)
   const side=new T.Vector3().crossVectors(tangent,axis).normalize()
   tangent=new T.Vector3().crossVectors(axis,side)
   const row=seq(n,(j,a)=>pt.clone().addScaledVector(tangent,r*cos(a-PI*.8)).addScaledVector(side,r*sin(a-PI*.8)).toArray())
   if(prev)join(prev,row,p)
   if(ends&&(!i||i===points.length-1))fan(row,points[i],color(p,3))
   prev=row
  }
 }
 const rod=(a,b,r,p)=>line([a,b],r,p,6,true)
 function gem(u,v,d,h,r,p=amethyst,s=0,tip='#e8e7ff'){
  const lo=base(u,v,d,r*.62,r*.64,6,.35), hi=base(u+s*.67,v+h*.67,d,r,r*.86,6,.35)
  join(lo,hi,[p[0],p[4],p[5],p[0],p[1],p[5]],p)
  fan(hi,[u+s,v+h,d],p,tip)
  tri(hi[1],hi[0],[u+s*.27,v+h*.23,d+r*.79],p[2],p[1],p[4])
  tri(hi[1],[u+s,v+h,d],[u+s*.58-r*.23,v+h*.68,d+r],tip,tip,p[2])
  tri(hi[2],hi[1],[u+s,v+h,d],p[2],tip,'#ffffff')
 }
 function cluster(x,y,z,h,p,tilt=1,tip=mint){
  gem(x,y,z,h,h*.19,p,.1*h*tilt,tip)
  gem(x-.13*h,y,z+.085*h,h*.68,h*.17,p,-h*.23,tip)
  gem(x+.13*h,y,z+.115*h,h*.49,h*.14,p,h*.16,'#fff4ff')
  gem(x-.04*h,y,z+.135*h,h*.34,h*.11,p,-.06*h*tilt,tip)
 }
 function puck(x,y,z,r,h=.036){
  join(base(x,y,z,r,r,10),base(x,y+h,z,r*.92,r*.92,10),copper,gold)
  fan(base(x,y+h,z,r*.92,r*.92,10),[x,y+h+.003,z],gold,'#fff2a6')
  join(base(x,y+h*.72,z,r*1.04,r*1.04,10),base(x,y+h*.92,z,r*1.01,r*1.01,10),gold,'#fff5b2')
 }
 function label(str,x,y,z,w,h,bg='#291634',fg='#ffe6aa'){
  const rect=bevel(x,y,w/2,h/2,Math.min(.045,h*.18))
  join(profile(rect,z-.065),profile(rect,z),copper)
  const edge=profile(rect,z), inner=profile(bevel(x,y,w/2-.014,h/2-.014,.018),z+.009)
  join(edge,inner,['#713331','#a84c2a','#fa9a4a','#ffe19e','#ffbf6e','#ffcc89','#bc5e38','#702331'])
  fan(inner,[x,y,z+.009],bg)
  ctx.sign(str,1.35-x,L0+y,57.6+z+.011,w-.058,h-.03,bg,PI,fg)
 }

 // ---- Base shop slab, Deep Glow faceted purple-basalt step apron & continuous molten-amber guide strip ----
 box(1.15,.05,.6,3.6,.1,1.2,['#190f21','#493449','#644259','#39283b','#39213c'])
 // Extend the sculpted purple-basalt bevel front apron and continuous amber guide light cleanly under Deep Glow
 box(-2.02,.108,1.21,2.74,.216,.11,['#2b1644','#5a2c7c','#8c4ec4','#4a2468','#34194d'],.028)
 box(-2.02,.218,1.10,2.72,.024,.30,['#3f2062','#6c3696','#9b5cd6','#55297a','#371a52'],.022)
 // Continuous glowing orange-to-lemon floor-edge light strip spanning Deep Glow, Riftwick, Bench and Amber Forge
 box(-.20,.09,1.215,6.3,.034,.014,'#fb6120')
 box(-.20,.099,1.224,6.3,.014,.01,'#fff2a0')
 // Deep recessed painted floor-contact shadow hugging the entire shop toe-kick
 quad([-3.42,.006,1.22],[2.98,.006,1.22],[2.98,.006,1.38],[-3.42,.006,1.38],'#160b22','#160b22','#2c1b3b','#2c1b3b')

 // ---- Riftwick's glowing cyan-edged crystal plinth with scattered amethyst shards & contact shadows ----
 box(0,.18,.6,1.19,.16,1.09,slate,.06)
 box(0,.262,.6,1.208,.034,1.102,'#19d8de',.06)
 box(0,.264,.6,1.216,.014,1.11,'#c6ffff',.06)                                          // bright luminous white-cyan inner groove core
 box(0,.319,.6,1.22,.09,1.12,['#166276',ink,'#58c1be','#375e78','#353256'],.064)
 box(0,.365,1.135,1.08,.012,.024,'#78fff8')                                              // crisp front turquoise bevel catchlight
 box(0,.379,.645,.86,.03,.81,slate,.08)
 // Painted violet & cyan bounce pools + tight dark contact shadow beneath Riftwick's splayed feet
 for(const s of [-1,1]){
  fan(base(s*.48,.367,.94,.22,.18,8),[s*.48,.367,.94],['#243d59','#4b3678','#29697d'],'#a658e8')
  cluster(s*.493,.364,.965,s<0?.31:.26,amethyst,s,mint)
  gem(s*.56,.364,.841,.205,.036,aqua,-s*.022,'#d4ffff')
  gem(s*.39,.364,1.04,.11,.026,rose,s*.03,'#ffe4ff')                                     // extra tiny rose-amethyst foreground shard
  gem(s*.54,.364,.71,.125,.028,amethyst,-s*.02,'#e8e0ff')
 }
 // Scattered loose amethyst & turquoise micro-shards resting on the slate plinth deck
 for(const [sx,sz,sh,sp] of [[-.32,1.05,.065,amethyst],[.30,1.06,.058,aqua],[-.45,.66,.072,amethyst],[.44,.64,.068,rose]]){
  gem(sx,.366,sz,sh,sh*.36,sp,sx*.08,'#fff4ff')
 }
 fan(base(0,.395,.695,.42,.33,10),[0,.395,.695],['#233b50','#244a5c','#1e2c44'],ink)

 // ---- Hero RIFTWICK: splayed turquoise-toed feet, cut-stone cup, coiled crimson-brass spring, indigo hood & 4 honey visor eyes ----
 for(const a of [-1.23,0,1.23,PI]){
  const foot=(r,y,b)=>[r*sin(a)+b*cos(a),y,.65+r*cos(a)-b*sin(a)]
  const row=(r,y,w,l)=>[foot(r-l,y,-w),foot(r-l,y,w),foot(r+l,y,w),foot(r+l,y,-w)]
  const sole=row(.286,.396,.066,.07), toe=row(.271,.452,.054,.064), knee=row(.195,.536,.06,.046), mount=row(.143,.612,.05,.05)
  join(sole,toe,aqua);join(toe,knee,[ink,'#472771','#8258c4','#332053']);join(knee,mount,plum)
  tri(toe[2],toe[3],sole[2],'#d4fff6','#36ffe0','#00b4b6')
  tri(toe[3],sole[3],sole[2],'#52fff0','#0f8f96','#00c2c4')                               // crisp chisel-toe highlight facet
 }
 const cup=(y,r)=>base(0,y,.65,r,r,8,PI/8)
 join(cup(.528,.171),cup(.598,.232),plum)
 join(cup(.598,.232),cup(.682,.194),['#9b5ad6','#7442a6','#c488ff','#5c387a','#7d54bc'])
 join(cup(.682,.194),cup(.684,.144),'#cc88ff');fan(cup(.684,.144),[0,.684,.65],ink)
 // Gleaming copper-and-brass collar rings seating the crimson spring at bottom cup & under chin
 join(cup(.676,.196),cup(.702,.176),copper,gold)
 join(base(-.032,1.015,.65,.142,.132,8,PI/8),base(-.035,1.048,.65,.162,.148,8,PI/8),copper,gold)
 rod([0,.668,.65],[-.023,1.05,.65],.049,slate)
 rod([0,.665,.65],[-.01,.835,.65],.066,copper)
 // Visible copper arm-socket hubs with brass cap bolts on both sides of the spring core
 for(const [sx,sy,sz] of [[-.104,.881,.653],[.096,.901,.643]]){
  face(sx,sy,sz+.028,.044,.044,0,copper,.058,6)
  face(sx,sy,sz+.036,.022,.022,0,gold,.012,6)
 }
 // Continuous open 3.5-turn lacquer-crimson helical spring + hot scarlet/gold outer rim highlight
 const coil=seq(65,i=>{
  const t=i/64,a=t*PI*7-.7
  return [.126*sin(a)-.035*t,.692+.346*t-.008*sin(a),.65+.126*cos(a)]
 })
 line(coil,.04,['#6a031d','#d80c1d','#ff2516','#ff7744','#fff6bf','#ff2e1c','#bf0610','#5d0620'],8)
 // Subtle brass spring-clamp bands at first and final half-turn
 for(const idx of [4,60]){
  const p=coil[idx], q=coil[idx+1]
  rod(p,q,.046,gold)
 }
 // Chiselled indigo-slate face, deep violet-indigo swept wide-brimmed hood/quiff & 5-point amethyst crown tuft
 const contour=[[-.455,1.29],[-.342,1.392],[-.17,1.40],[.045,1.464],[.228,1.408],[.385,1.315],[.324,1.266],[.272,1.142],[.113,1.058],[.002,.988],[-.172,1.038],[-.324,1.11]]
 const cut=(scale,z)=>contour.map(([x,y],i)=>[x*scale,1.237+(y-1.237)*scale,z+.019*sin(i*3.4)])
 const back=cut(.82,.466), belt=cut(1.09,.625), front=cut(1,.774), inset=cut(.85,.806)
 join(back,belt,slate);fan(back,[-.03,1.26,.412],slate)
 join(belt,front,['#4892a8','#7d56b0','#495e92','#7ca2c8','#92b6ca','#1f1a3e','#1e546d','#ffa46a','#24546e','#563a82','#623c9c','#4a2678'])
 join(front,inset,['#374f68','#273a62','#4f648d','#5f82a8','#525b90','#212438','#166a88','#188c9e','#255274','#156478','#2a3c62','#314764'])
 fan(inset,[-.012,1.19,.822],['#1d274e','#252037','#181328','#171e31','#171a32','#1a3446','#24536e','#1e6272','#1e5262','#242d58','#252348','#1d324d'],'#1b2340')
 // Sweeping deep violet-indigo wide-brimmed crest/hood with vivid lavender & cyan rim catchlights
 const outer=[[-.406,1.174,.648],[-.514,1.318,.632],[-.442,1.494,.652],[-.35,1.566,.65],[-.232,1.628,.662]]
 const fold=[[-.402,1.238,.764],[-.438,1.394,.778],[-.348,1.49,.764],[-.288,1.534,.736],[-.232,1.628,.676]]
 const curl=[[-.334,1.274,.768],[-.294,1.364,.812],[-.148,1.375,.794],[-.272,1.49,.786],[-.226,1.622,.696]]
 join(outer,fold,['#1d3858','#2b7494','#448ca8','#9c86ec'],['#5c3aa8','#3f82a8','#925ee8','#f696ff'],false)
 join(fold,curl,['#2a1550','#4f2b8a','#a460ff','#c472ff'],['#522a82','#844ee0','#542e92','#ff9eff'],false)
 const aft=outer.map(([x,y,z])=>[x+.054,y-.042,z-.128])
 join(outer,aft,slate,plum,false)
 for(let i=0;i<4;i++)quad(curl[i],curl[i+1],aft[i+1],aft[i],plum[i],plum[i+1],slate[i])
 tri(curl[2],curl[3],[-.052,1.404,.648],'#a63cff','#8c3fc4','#4c3b84')
 // Crisp luminous violet-lavender crest highlight ridge & teal-mint chin bounce bevel
 line([outer[1],outer[2],outer[3],outer[4]],.011,['#7b58cc','#b67eff','#f0a4ff'],4)
 line([[-.28,1.08,.78],[-.13,1.032,.80],[.004,.994,.804],[.125,1.05,.795],[.23,1.12,.782]],.011,aqua,4)
 // Five-shard faceted amethyst-and-ice crown tuft inset on right brow (stays well clear below the sign rail)
 gem(.125,1.418,.666,.175,.056,amethyst,.029,'#ffffff')
 gem(.184,1.398,.682,.128,.042,amethyst,.062,'#fff2ff')
 gem(.096,1.416,.704,.106,.038,amethyst,-.046,mint)
 gem(.228,1.372,.696,.082,.028,rose,.052,'#ffe4ff')
 gem(.062,1.425,.692,.072,.025,aqua,-.032,'#e0ffff')
 // Sculpted copper visor brow with beveled golden rim & end bolts
 line([[-.332,1.302,.834],[-.164,1.368,.858],[.001,1.396,.864],[.124,1.394,.848],[.242,1.352,.834]],.021,copper,6,true)
 line([[-.322,1.314,.842],[-.162,1.379,.866],[.001,1.407,.872],[.122,1.404,.856],[.232,1.362,.842]],.008,gold,4)
 for(const [bx,by,bz] of [[-.328,1.302,.844],[.238,1.352,.844]])face(bx,by,bz,.022,.022,0,gold,.016,6)
 // Four luminous honey-amber visor eyes in one horizontal row (small-large-large-small) with molten-gold iris & crisp double catchlights
 for(const [x,w] of [[-.257,.117],[-.109,.166],[.073,.167],[.218,.117]]){
  const y=1.245+x*.112,z=.858-.055*Math.abs(x)
  const eye=(k,d)=>profile(bevel(x,y,w*k*.5,w*k*.464,w*k*.132),d)
  join(eye(1,.786),eye(1,z-.012),'#592022')
  join(eye(1,z-.012),eye(.884,z),['#ffa65e','#9e482e','#be5624','#ffecba','#ffa658','#ffe384','#b55231'])
  join(eye(.884,z),eye(.78,z+.003),'#862810')
  fan(eye(.78,z+.003),[x,y-.018,z+.012],['#fff994','#ffe138','#ffb50e','#f27e08','#ee7009','#ffa008','#ffd418','#ffef70'],'#fff854')
  const px=x+w*.165,py=y-.072*w
  face(px,py,z+.022,w*.154,w*.214,0,['#140620','#561233','#22112e','#2b0824'],.012)
  face(px+.054*w,py+w*.104,z+.027,w*.052,w*.052,0,'#ffffff',.005,5)
  face(px-.062*w,py-w*.078,z+.027,w*.024,w*.024,0,'#fff7b8',.004,4)
 }
 // Crisp delighted luminous mint zigzag smile
 const smile=[[-.188,1.126,.826],[-.147,1.108,.828],[-.126,1.119,.829],[-.072,1.087,.832],[-.037,1.101,.834],[.001,1.088,.832],[.102,1.132,.829],[.119,1.13,.827],[.166,1.159,.827]]
 line(smile,.012,'#14b5a6',4);line(smile.map(([x,y,z])=>[x,y,z+.007]),.008,'#dcffbe',4)
 // Articulated copper flex arms with brass knuckle collars, pinned crescent pincers & glowing amethyst crystal
 function arm(path,angle){
  line(path,.026,copper)
  for(let i=1;i<path.length-1;i++){
   const p=path[i], q=path[i+1].map((v,j)=>p[j]+.16*(v-p[j]))
   rod(p,q,.032,i%2?gold:'#8a392a')
  }
  const [x,y,z]=path.at(-1)
  const jaw=(u,v,d)=>[x+u*cos(angle)+v*sin(angle),y+v*cos(angle)-u*sin(angle),z+d]
  for(const s of [-1,1]){
   const a=[[0,.0],[.067,.009],[.099,.061],[.084,.128],[.046,.165]]
   const b=[[.0,.018],[.037,.043],[.059,.070],[.059,.115],[.041,.157]]
   const edge=(pts,d)=>pts.map(([u,v])=>jaw(u*s,v,d))
   join(edge(a,.025),edge(b,.028),copper,gold,false)
   join(edge(a,-.021),edge(b,-.021),copper,copper,false)
   for(const row of [a,b])join(edge(row,-.021),edge(row,.025),copper,gold,false)
  }
  face(x,y,z+.034,.041,.040,0,copper,.07)
  face(x,y,z+.043,.024,.024,0,gold,.01,6)
 }
 arm([[-.099,.881,.653],[-.183,.836,.69],[-.222,.781,.705],[-.29,.759,.733],[-.348,.789,.749],[-.379,.847,.76]],-.39)
 // Luminous multi-faceted amethyst hero crystal held in Riftwick's left claw
 gem(-.397,.892,.759,.205,.064,amethyst,-.082,'#ffffff')
 gem(-.428,.904,.774,.118,.034,rose,-.062,'#fff2ff')
 gem(-.366,.896,.772,.096,.028,aqua,-.028,'#e0ffff')
 arm([[.091,.901,.643],[.201,.882,.661],[.295,.902,.712],[.366,.963,.745],[.394,1.028,.766],[.436,1.072,.767]],.35)

 // ---- THE BENCH: Oak maker's trestle bench, brass mineral-working pegboard tools & illuminated benchtop props ----
 for(const x of [.796,1.698])for(const z of [.397,1.105]){
  box(x,.479,z,.105,.74,.119,oak,.011)
  for(const y of [.164,.843])box(x,y,z,.138,.123,.145,copper,.011)
  face(x,.843,z+.084,.024,.024,PI/4,gold,.021,4)
  face(x,.164,z+.082,.019,.019,PI/4,gold,.016,4)                                         // lower brass foot corner stud
 }
 // Recessed knee-space shadow & warm orange forge-bounce backing under the bench
 quad([.85,.105,.46],[1.65,.105,.46],[1.65,.72,.46],[.85,.72,.46],'#1b0e28','#4f2128','#3a1b34','#170c24')
 quad([.85,.104,.46],[1.65,.104,.46],[1.65,.104,1.08],[.85,.104,1.08],'#20112a','#5e2724','#753428','#1d102a')
 box(1.25,.783,.748,.885,.136,.632,oak)
 box(1.25,.781,1.077,.37,.088,.04,oak)
 line([[1.194,.783,1.096],[1.194,.763,1.124],[1.306,.763,1.124],[1.306,.783,1.096]],.014,gold)
 box(1.25,.908,.748,1.104,.102,.862,oak,.036)
 // Warm golden task-lamp pool painted subtly across the right half of the oak worktop
 quad([1.15,.962,.48],[1.76,.962,.48],[1.76,.962,1.05],[1.15,.962,1.05],'#b86a34','#ffbe5c','#e69244','#a0552c')
 for(let j=0;j<3;j++)box(1.25,.963,.441+.291*j,1.05,.005,.008,'#77362c')
 label('The Bench',1.25,.629,1.102,.711,.179)
 for(const x of [1,1.5])box(x,.698,1.075,.027,.117,.024,copper)
 // Chamfered dark malachite presentation trays with golden lip highlights
 const tray=(x,z,h=.0)=>[x,1.006+(.997-z)*.235+h,z]
 for(const x of [.914,1.245,1.576]){
  const edge=bevel(x,.774,.16,.365,.021)
  const plane=edge.map(([u,v])=>tray(u,v))
  join(top(edge,.962),plane,ink,'#148c94')
  fan(plane,tray(x,.774),['#1c7070','#1a8696','#184866','#218494'],'#163e5a')
  line([plane[1],plane[0]],.007,gold)
  line([plane[5],plane[4]],.005,copper)
 }
 // Double-ended slate hammer with glowing molten-amber strike faces & red spring collar
 const handle=(t,h=.048,dx=0)=>tray(.863+.147*t+dx,.693+.405*t-.082*dx,h)
 line([handle(0),handle(.55),handle(.78,.038),handle(1,.04)],.026,copper)
 rod(handle(.93,.036),handle(1.016,.036),.036,gold)
 for(let i=0;i<5;i++)rod(handle(.19+i*.072),handle(.232+i*.072),.037,i===0?gold:red)
 const hammer=(t)=>tray(.877+t,.69-.62*t,.085)
 rod(hammer(-.106),hammer(.106),.082,slate)
 for(const s of [-1,1]){
  rod(hammer(s*.088),hammer(s*.118),.074,gold)
  rod(hammer(s*.118),hammer(s*.132),.059,fire)
  rod(hammer(s*.131),hammer(s*.137),.036,'#fffcd2')                                      // bright incandescent strike-face core
 }
 face(.904,1.167,.772,.047,.043,PI/4,gold,.032,4)
 // Big gold hollow star-headed key with gleaming specular bevels
 const key=(a,b,h=.024)=>tray(1.539+.895*a+.447*b,.718-.447*a+.895*b,h)
 const star=(r,h)=>seq(8,(i,a)=>key(cos(a)*r*(i%2?1:.51),sin(a)*r*(i%2?1:.51),h))
 for(const r of [.16,.088])join(star(r,.006),star(r,.048),copper)
 join(star(.16,.049),star(.131,.052),gold);join(star(.131,.052),star(.088,.049),'#ffea70',gold)
 join(star(.16,.006),star(.088,.006),'#994122')
 rod(key(0,.073),key(0,.39),.026,gold)
 rod(key(0,.123),key(0,.165),.042,gold)
 for(const b of [.273,.352])rod(key(0,b),key(.086,b),.022,gold)
 line([key(0,.165,.052),key(0,.382,.052)],.008,'#fff8be',4)
 // Claw-set amethyst ring with bright magenta-white faceted crown glint
 box(1.214,1.013,1.032,.151,.031,.073,aqua)
 line(seq(13,i=>[1.214+.062*cos(i*tau/12),1.079+.061*sin(i*tau/12),1.034]),.014,aqua)
 for(const s of [-1,1]){
  line([[1.214+s*.044,1.115,1.039],[1.214+s*.076,1.162,1.039],[1.214+s*.06,1.19,1.039]],.012,copper)
  face(1.214+s*.063,1.15,1.057,.016,.015,0,gold,.029,6)
 }
 fan(rim(1.214,1.174,1.049,.064,.039,6),[1.214,1.174,1.088],amethyst,'#ffd6ff')
 tri([1.198,1.186,1.084],[1.224,1.196,1.086],[1.214,1.174,1.091],'#ffffff','#ffb8ff','#ffffff')
 // Compass pedestal, bowed red spring, brass winding loop, crystal clusters & glass-glinted cream dial
 box(1.249,1.149,.542,.267,.056,.122,slate,.022)
 for(const s of [-1,1]){
  cluster(1.249+s*.113,1.173,.531,.138,amethyst,s,mint)
  box(1.249+s*.072,1.129,.612,.051,.041,.083,aqua,.01)
 }
 line(seq(15,i=>[1.249+.127*cos(PI+i*PI/14),1.28+.093*sin(PI+i*PI/14),.599+.014*cos(i*PI)]),.022,red)
 line(seq(11,i=>[1.249+.032*cos(i*tau/10),1.433+.042*sin(i*tau/10),.574]),.012,gold)
 face(1.249,1.323,.617,.114,.114,0,copper,.112,14)
 face(1.249,1.323,.626,.091,.091,0,'#fff0c8',.013,14)
 for(let i=0;i<12;i++){
  const mark=r=>[1.249+cos(i*PI/6)*r,1.323+sin(i*PI/6)*r,.632]
  const [x,y,z]=mark(.083),dx=.005*sin(i*PI/6),dy=.005*cos(i*PI/6)
  tri(mark(.065),[x+dx,y-dy,z],[x-dx,y+dy,z],ink)
 }
 quad([1.198,1.269,.637],[1.23,1.341,.637],[1.3,1.388,.637],[1.264,1.309,.637],'#063e51','#26ffee','#06454b','#0ab5a2')
 // Crisp glass reflection glint across compass crystal face
 quad([1.196,1.356,.639],[1.232,1.386,.639],[1.244,1.376,.639],[1.206,1.346,.639],'#ffffff','#fff9d6','#e0ffff','#ffffff')
 face(1.249,1.323,.645,.017,.017,0,gold,.012)

 // ---- Warm lit timber-backed tool pegboard with hanging brass mineral-working tools (tongs, loupe, hammer, key, scribe) & blueprint cards ----
 box(1.264,1.283,.261,1.06,.77,.074,['#2a1524','#4a2428','#7b3d30','#5c2d2e','#381d2a'],.029)
 // Warm lit timber backing panel with baked amber task-lamp downlight gradient
 quad([.78,.94,.301],[1.75,.94,.301],[1.75,1.62,.301],[.78,1.62,.301],'#3c1e2a','#783b28','#e29648','#6a342a')
 for(let s=0;s<4;s++)box(1.264,1.04+s*.15,.302,.96,.007,.006,'#341824')                 // horizontal timber plank grooves
 box(1.264,1.638,.308,1.052,.046,.034,copper)
 box(1.264,1.662,.314,1.044,.012,.016,gold)                                              // gleaming brass top cornice edge
 // Five brass hooks holding distinct miniature brass mineral-working tools
 for(let i=0;i<5;i++){
  const x=.83+.134*i
  face(x,1.556,.333,.034,.034,0,gold,.043,6)
  line([[x,1.556,.324],[x,1.495,.332],[x,1.482,.354]],.011,gold)
  if(i===0){
   // Brass jeweller's tongs hanging from hook 0
   line([[x,1.485,.346],[x-.026,1.38,.348],[x-.018,1.28,.348]],.009,gold,5,true)
   line([[x,1.485,.346],[x+.026,1.38,.348],[x+.018,1.28,.348]],.009,copper,5,true)
   face(x,1.42,.354,.013,.013,0,gold,.012,6)
  }else if(i===1){
   // Brass magnifying loupe with luminous cyan-glass lens hanging from hook 1
   rod([x,1.485,.346],[x,1.395,.348],.010,copper)
   face(x,1.335,.352,.048,.048,0,gold,.022,12)
   face(x,1.335,.357,.035,.035,0,aqua,.008,10)
   quad([x-.018,1.348,.362],[x+.006,1.362,.362],[x+.014,1.352,.362],[x-.010,1.338,.362],'#ffffff','#d6ffff','#96fff9','#ffffff')
  }else if(i===2){
   // Small brass chasing hammer hanging from hook 2
   rod([x,1.485,.346],[x,1.305,.348],.010,oak)
   rod([x-.044,1.318,.348],[x+.044,1.318,.348],.020,gold)
   rod([x-.046,1.318,.348],[x-.053,1.318,.348],.016,fire)
  }else if(i===3){
   // Hanging brass workshop key on hook 3
   face(x,1.462,.350,.028,.028,PI/4,gold,.016,4)
   rod([x,1.438,.348],[x,1.315,.348],.009,gold)
   rod([x,1.342,.348],[x+.028,1.342,.348],.008,gold)
   rod([x,1.320,.348],[x+.022,1.320,.348],.008,gold)
  }else{
   // Brass crystal-scoring scribe/chisel hanging from hook 4
   rod([x,1.485,.346],[x,1.365,.348],.012,copper)
   rod([x,1.365,.348],[x,1.295,.348],.008,gold)
   gem(x,1.295,.348,-.036,.009,aqua,0,'#ffffff')
  }
 }
 // Jeweller's copper C-clamp (upper right of pegboard)
 line([[1.679,1.58,.343],[1.607,1.588,.343],[1.566,1.556,.343],[1.566,1.49,.343],[1.606,1.47,.343],[1.677,1.47,.343]],.018,copper)
 rod([1.66,1.436,.341],[1.66,1.534,.341],.011,gold)
 // Two pinned cream-paper workshop blueprint cards with brass clips (matching 05.png)
 for(const [idx,x] of [1.541,1.691].entries()){
  face(x,1.39,.322,.024,.024,0,gold,.026,6)
  box(x,1.348,.336,.028,.055,.024,copper)
  box(x,1.225,.332,.106,.195,.018,['#d8b482','#f4ddb2','#fff3d4','#e8c996','#c8a272'])
  // Crisp miniature crystal/key blueprint lines inked on each cream card
  for(let j=0;j<3;j++)quad([x-.036,1.168+j*.042,.343],[x+.036,1.168+j*.042,.343],[x+.036,1.176+j*.042,.343],[x-.036,1.176+j*.042,.343],idx?'#8e482b':'#5e3474')
 }
 // Articulated copper task lamp with spun copper shade, glowing bulb & amber rim
 const joints=[[1.756,1.312,.396],[1.963,1.61,.461],[1.637,1.86,.581],[1.571,1.718,.628]]
 line(joints,.025,copper)
 for(const [x,y,z] of joints.slice(0,3)){
  face(x,y,z+.042,.047,.047,0,gold,.077)
  face(x,y,z+.055,.023,.023,0,copper,.019)
 }
 join(base(1.572,1.749,.628,.056,.058),base(1.554,1.629,.645,.146,.144),copper,gold)
 join(base(1.554,1.629,.645,.148,.146),base(1.554,1.616,.645,.152,.15),gold,'#fff2a6')
 fan(base(1.554,1.629,.645,.142,.14),[1.554,1.578,.646],fire,'#fffee0')
 face(1.554,1.608,.658,.044,.044,0,'#fffce0',.024,8)

 // ---- AMBER FORGE: Squat basalt furnace, molten amber trickle, glowing slab, molten ore nuggets, brass tray/anvil & 3 honey panes ----
 box(2.399,.401,.642,.933,.573,.706,['#27152b',ink,'#8b5c6d','#7c4d6a','#4a344b'],.07)
 box(2.399,.641,.684,1.027,.123,.874,['#33172c',ink,'#ec9c68','#a45f5e','#785a72'],.057)
 for(const x of [2.026,2.785])box(x,.203,.688,.153,.201,.742,slate,.034)
 // Recessed fiery amber trickle channel with white-hot molten core & orange bounce onto forge base
 quad([2.06,.11,1.005],[2.72,.11,1.005],[2.72,.35,1.005],[2.06,.35,1.005],'#8c240c','#d84a12','#5c1816','#3a101a')
 for(const [d,r,c] of [[1.003,.068,'#36162e'],[1.014,.048,'#ff4c15'],[1.032,.024,'#ffec65'],[1.041,.011,'#fffef0']]){
  line([[2.116,.179,d],[2.54,.179,d],[2.627,.197,d],[2.627,.535,d]],r,c,5)
 }
 label('Amber Forge',2.385,.476,1.069,.876,.19)
 // Glowing molten-amber furnace slab with incandescent white-yellow crown
 const slab=(w,l,y)=>top(bevel(2.361,.798,w,l,.029),y)
 join(slab(.348,.238,.701),slab(.334,.225,.732),'#c6200c','#ffa41a')
 join(slab(.334,.225,.732),slab(.318,.212,.756),fire,'#fff88a')
 fan(slab(.318,.212,.756),[2.325,.824,.817],['#ffffb0','#ff8810','#ffe248','#ffeba8','#ff9b10'],'#fffef0')
 for(let i=0;i<3;i++)tri([2.255+i*.1,.78,.943],[2.263+i*.1,.781,.932],[2.31+i*.1,.78,.936],'#ffffff')
 // Compact brass forge cooling tray / miniature anvil & glowing molten-amber ore nuggets on the benchtop
 box(1.97,.718,.90,.165,.034,.18,copper,.014)
 box(1.97,.738,.90,.145,.012,.158,gold,.01)
 // Three sculpted glowing molten-amber ore nuggets resting in the brass tray & along the hot slab lip
 for(const [nx,ny,nz,nh,nr] of [[1.95,.742,.88,.062,.034],[2.01,.742,.93,.048,.028],[2.16,.756,.96,.052,.030],[2.52,.756,.95,.058,.032]]){
  gem(nx,ny,nz,nh,nr,fire,.018,'#fffee0')
  gem(nx+.018,ny,nz+.016,nh*.62,nr*.7,citrine,-.014,'#ffffb8')
 }
 // Copper tuning fork resting across the near corner of the hot slab
 rod([1.983,.758,.681],[2.164,.799,.865],.018,copper)
 for(const s of [-1,1])line([[2.164,.799,.865],[2.186+s*.041,.793,.89-s*.038],[2.322+s*.039,.782,1.024-s*.038]],.012,gold)
 box(2.38,.799,.379,.963,.19,.184,slate,.026)
 box(2.38,.902,.372,.989,.039,.217,copper,.03)
 // Three glowing honey-glass sample panes (arched, clipped-corner, octagonal) with translucent amber facets & warm flecks
 const samples=[
  [[-.117,-.159],[.117,-.159],[.117,.044],[.091,.127],[0,.202],[-.091,.127],[-.117,.044]],
  bevel(0,0,.119,.162,.046),bevel(0,0,.132,.132,.079)]
 samples.forEach((outline,i)=>{
  const u=2.055+.318*i, v=[1.085,1.087,1.057][i]
  const pane=(k,d)=>outline.map(([x,y])=>[u+x*k,v+y*k,d])
  join(pane(1,.301),pane(1,.402),'#64302f',copper)
  fan(pane(1,.301),[u,v,.298],copper)
  join(pane(1,.402),pane(.914,.422),gold)
  join(pane(.914,.422),pane(.79,.419),'#883a1e')
  join(pane(.79,.419),pane(.661,.441),fire,['#ffe230','#ffa010','#ffd044','#fffef0'])
  fan(pane(.661,.441),[u+.029,v+.025,.447],['#ffe42c','#ff8c24','#ffaa14','#ffd458','#ffe888','#f07012'],'#ff9604')
  quad([u-.065,v+.034,.449],[u+.029,v+.098,.449],[u+.051,v+.090,.449],[u-.069,v-.008,.449],'#fff082','#ffffd0','#ffda50','#ffc21c')
  for(let j=0;j<5;j++){
   const x=u+.048*sin(2.1*j+i),y=v-.064+.036*cos(j*3.88+i)
   tri([x-.01,y,.450],[x+.013,y+.004,.450],[x+.001,y+.023,.450],'#fffca8')
  }
 })
 // Sliding forge vise, two jaws, brass spindle & pivoted handle lever
 box(2.757,.743,.824,.217,.081,.226,slate,.023)
 for(const z of [.736,.897]){
  box(2.744,.836,z,.155,.117,.063,slate,.008)
  box(2.742,.894,z,.181,.033,.083,copper,.012)
 }
 rod([2.665,.8,.947],[2.885,.8,.947],.022,gold)
 rod([2.828,.799,.85],[2.893,1.118,.828],.019,copper)
 face(2.893,1.118,.87,.053,.053,0,gold,.08)

 // ---- Broken volcanic basalt wall, deeply backlit teal geode hollow behind Riftwick (far tool-wall sightline stays open!) ----
 box(1.15,1.2,-.06,3.6,2.2,.06,'#241531')
 const stone=['#2c1b48','#552861','#5d3775','#643766','#422146','#402852','#8d456d','#392246']
 const random=i=>{const r=sin(i*71.729)*3524.128;return r-Math.floor(r)}
 function crag(x,y,z,w,h,l,p=stone){
  const row=(d,k)=>seq(7,(i,a)=>[x+w*k*cos(a)*(1+random(i+x)*.14),y+h*k*sin(a)*(1+random(i+y)*.14),d+.06*l*sin(a*3)])
  const a=row(z-l,1),b=row(z,.8)
  join(a,b,p);fan(b,[x+w*.16,y+h*.16,z+l*.17],p,color(p,0))
  fan(a,[x,y,z-l],p)
 }
 for(let j=0;j<5;j++)for(let i=0;i<9;i++){
  const x=-2.903+.673*i+(j%2)*.144
  if(j<3&&Math.abs(x)<.615)continue
  const y=.494+j*.682
  crag(x,y,x<-.75?.053:.12,.512,.539,.145+(j>2?.125:0))
 }
 // Deep luminous teal-turquoise geode hollow framing Riftwick with crisp radial backlight
 const hollow=(k,d)=>seq(16,(i,a)=>[k*(.812+.044*sin(i*5))*cos(a),.999+k*.842*sin(a),d+.018*sin(i*7)])
 const tide=['#1d7682','#1c647a','#165070','#102e46','#11283c','#163144','#162d42','#1b5868','#187c8c','#1ca898','#38c6bd','#52ecd0','#7effdc','#34bebd','#22a8a4','#2c9ca8']
 fan(hollow(.79,.058),[.03,.92,.015],tide,'#166c7c')
 // Subtle inner cyan glow halo directly behind Riftwick's torso/head for silhouette separation
 fan(rim(0,1.02,.068,.56,.58,12),[0,1.02,.072],'#185a6c','#3ce4d8')
 join(hollow(.79,.058),hollow(.87,.164),tide,['#1d687e','#18586a','#1f7482','#184256'])
 join(hollow(.87,.164),hollow(1,.212),['#2a5e7a','#265474','#2b3e5a','#2f5c74','#289492'],stone)
 join(hollow(1,.212),hollow(1.09,.098),stone)
 // Tiny faceted teal crystal points recessed deep inside the upper arch rim (behind Riftwick, well below signs)
 for(const [gx,gy,gh,gt] of [[-.52,1.46,.14,.05],[.54,1.42,.13,-.05],[-.62,1.18,.12,.06],[.63,1.15,.12,-.06]]){
  gem(gx,gy,.15,gh,gh*.22,aqua,gt,mint)
 }

 // ---- Hero RIFTWICK wooden/faceted sign, scrolling copper spring caps, 5-blade amethyst crown & twin hanging lanterns ----
 label('Riftwick',0,2.041,.32,1.523,.36,'#371750','#ffdc63')
 label('Rocks • Crystals • Minerals',0,1.753,.318,1.563,.166,'#251831','#ffda86')
 for(const s of [-1,1]){
  face(s*.767,2.035,.359,.094,.094,0,copper,.151)
  face(s*.767,2.035,.366,.042,.042,0,gold,.014,6)
  line(seq(21,i=>[s*(.787-.117*i/20+.048*sin(i*.94)),2.098-.199*i/20+.035*sin(i*.94),.393+.047*cos(i*.94)]),.020,copper,5)
  face(s*.76,1.753,.332,.024,.024,PI/4,gold,.018,4)                                      // small gold lozenges flanking sub-rail
 }
 // Five-point jewel-cut amethyst crown ornament perched cleanly atop the RIFTWICK sign frame
 cluster(.013,2.20,.362,.215,amethyst,1,'#ffffff')
 gem(-.095,2.20,.356,.115,.034,rose,-.042,'#ffe4ff')
 gem(.118,2.20,.356,.105,.032,aqua,.040,'#e0ffff')
 function lamp(x,y,z){
  // Warm golden wall-glow aura painted on the rock right behind each forged lantern
  fan(rim(x,y+.02,z-.10,.24,.26,8),[x,y+.02,z-.095],'#421d38','#ff9b2e')
  box(x,y+.106,z-.128,.164,.258,.071,copper,.025)
  line([[x,y+.18,z-.126],[x,y+.22,z],[x,y+.139,z+.061]],.022,copper)
  line([[x,y+.04,z-.122],[x,y+.10,z-.04],[x,y+.16,z-.01]],.012,gold)                     // forged scroll brace
  const bell=(h,r)=>base(x,y+h,z+.061,r,r,6)
  join(bell(.155,.038),bell(.092,.114),copper,gold)
  join(bell(.092,.092),bell(-.048,.084),fire,'#fffec2')
  join(bell(-.048,.114),bell(-.094,.037),copper)
  for(let i=0;i<6;i++)rod(bell(.092,.092)[i],bell(-.048,.084)[i],.008,copper)
  gem(x,y-.085,z+.061,-.078,.033,fire,0,'#fff39a')
 }
 lamp(-.987,1.947,.299);lamp(.992,1.947,.321)

 // ---- Upper backlit turquoise cave cleft, overhanging molten-amber/magenta stalactite clusters, copper pipes & sorting trays ----
 // Luminous vertical cyan-teal cave cleft backdrop high above the signs (matching 05.png's bright cyan ceiling fissure)
 quad([-.72,2.28,.04],[.88,2.28,.04],[.98,3.62,.04],[-.82,3.62,.04],'#0d3b4c','#0f4a5c','#2af2e2','#167a8a')
 quad([-.24,2.30,.055],[.38,2.30,.055],[.44,3.62,.055],[-.28,3.62,.055],'#1bb8ba','#2ee8dc','#b8ffff','#4cf5e6')
 for(let i=0;i<11;i++){
  const u=-.548+.14*i
  gem(u,2.248,.18,.44+random(i)*.88,.172,aqua,.139*sin(i),mint)
 }
 for(let i=0;i<10;i++){
  const x=-3.19+.604*i
  crag(x,3.435,.446,.555,.663+.254*sin(i),.516)
  if(Math.abs(x)>.819)crag(x,2.78,.344,.524,.381,.393,plum)
 }
 // Dramatic overhanging amethyst-to-molten-amber glowing stalactite crystal clusters above the signs
 for(const [x,y,z,h] of [[-.942,3.12,.56,.68],[-.79,3.21,.46,.50],[-1.12,3.16,.52,.42],[1.448,3.09,.65,.48],[1.721,3.10,.47,.76],[1.24,3.18,.56,.36],[-2.681,2.99,.56,.44]]){
  gem(x,y,z,-h,h*.22,cherry,.035,'#ffeb70')
  gem(x+.024,y-h*.58,z+.032,-h*.42,h*.145,fire,0,'#fffce0')
  gem(x-.045,y-h*.12,z+.04,-h*.54,h*.115,amethyst,-.04,'#ffd6ff')
 }
 // Upper-left bolted copper conduit & glowing molten-coral ore fissure vein
 const conduit=[[-1.685,3.25,.441],[-1.617,2.599,.479],[-1.41,2.429,.45],[-1.144,2.469,.389],[-1.036,2.776,.391],[-.676,2.683,.423],[-.415,2.878,.406],[-.31,3.357,.347]]
 line(conduit,.045,copper)
 for(const [cx,cy,cz] of [conduit[1],conduit[2],conduit[4],conduit[6]])face(cx,cy,cz+.045,.058,.058,0,gold,.072,6)
 line([[-3.265,2.765,.459],[-2.879,2.626,.481],[-2.353,2.579,.443],[-2.25,2.441,.466],[-1.917,2.555,.47],[-1.693,2.6,.459]],.032,fire,4)
 line([[-3.24,2.768,.478],[-2.879,2.629,.498],[-2.353,2.582,.462],[-2.25,2.444,.484],[-1.917,2.558,.488],[-1.693,2.603,.478]],.013,'#fffbc4',4)
 // High lapidary sorting shelf with corbel brackets & gleaming amethyst/emerald/citrine crystal trays
 box(.812,2.433,.349,1.11,.126,.384,slate,.034)
 for(const bx of [.42,1.20])box(bx,2.31,.28,.12,.14,.22,plum,.02)
 for(let j=0;j<3;j++){
  const x=.446+.354*j
  box(x,2.515,.348,.346,.057,.282,copper,.014)
  for(let i=0;i<5;i++)cluster(x+.101*cos(i*2.4),2.532,.342+.092*sin(i*2.4),.092+.11*random(i+3*j),[amethyst,emerald,citrine][j],i%2?1:-1)
 }

 // ---- DEEP GLOW: Backlit purple crystal display alcoves, glowing geodes, Shardling cartons & cast framing ----
 // Deep backlit violet-magenta crystal alcoves behind both stepped specimen ledges + lower cast framing glow
 quad([-2.94,1.50,.11],[-.96,1.50,.11],[-.96,1.88,.11],[-2.94,1.88,.11],'#5d2498','#8f3ce0','#321254','#2a104a')
 quad([-2.94,1.05,.11],[-.96,1.05,.11],[-.96,1.44,.11],[-2.94,1.44,.11],'#481a7c','#7430bd','#240e42','#220d3c')
 quad([-2.96,.24,.13],[-1.02,.24,.13],[-1.02,.98,.13],[-2.96,.98,.13],'#3b1866','#582494','#1c0d36','#1d0d38')
 // Beveled stone alcove pilasters separating the specimen bays
 for(const px of [-2.94,-1.00])box(px,1.46,.21,.10,.92,.26,plum,.024)
 for(const y of [1.016,1.472]){
  box(-1.941,y,.206,1.96,.082,.325,plum,.044)
  box(-1.941,y+.042,.352,1.92,.012,.016,'#b975ff')                                      // crisp lavender shelf-lip highlight
  box(-1.941,y-.045,.29,1.88,.014,.022,'#e48eff')                                        // glowing violet under-shelf strip light
 }
 // Three plum Shardling collector cartons with gold filigree & glowing magenta top seals
 for(let i=0;i<3;i++){
  const x=-1.227-.349*i
  box(x,1.244,.221,.306,.375,.202,plum,.016)
  box(x,1.434,.221,.22,.012,.14,'#d648ff')                                               // glossy magenta box top-seal tab
  const window=rim(x,1.245,.326,.131,.153,4)
  join(window,rim(x,1.245,.334,.11,.129,4),gold)
  fan(rim(x,1.245,.334,.11,.129,4),[x,1.244,.339],ink)
  fan(rim(x,1.232,.344,.082,.056,8),[x,1.223,.350],plum)
  for(const s of [-1,1]){
   face(x+.034*s,1.232,.358,.013,.021,0,'#ffe86a',.016,4)
   tri([x+s*.066,1.277,.346],[x+s*.092,1.338,.346],[x,1.275,.346],'#fb82ff','#ffffff','#9a26ed')
   face(x+s*.115,1.392,.326,.014,.014,PI/4,gold,.01,4)                                   // tiny gold corner diamonds on carton
   face(x+s*.115,1.096,.326,.014,.014,PI/4,gold,.01,4)
  }
  tri([x-.024,1.280,.346],[x+.024,1.280,.346],[x,1.356,.346],'#d46cff','#ffffff','#a034f0')
 }
 // Upper backlit specimen ledge: brass display pucks + vibrant multi-faceted geodes (rose-quartz, emerald-celadon, citrine, striped agate)
 puck(-1.11,1.512,.235,.105,.030)
 cluster(-1.11,1.542,.235,.22,citrine,1,'#fffee0')                                       // glowing golden citrine geode cluster
 puck(-1.435,1.512,.235,.128,.034)
 cluster(-1.435,1.546,.235,.315,rose,-1,'#ffe8ff')                                       // radiant rose-quartz / cherry geode cluster
 gem(-1.375,1.546,.265,.19,.042,cherry,.065,'#fff2f8')
 puck(-1.913,1.512,.247,.142,.036)
 // Seven-blade frosty emerald-celadon crystal fan
 for(let b=-3;b<=3;b++){
  const bh=.365-Math.abs(b)*.048
  gem(-1.913+b*.042,1.548,.247+Math.abs(b)*.012,bh,.044-Math.abs(b)*.004,b%2?emerald:aqua,b*.055,'#e4ffff')
 }
 // Sliced striped agate geode mounted on a stepped circular brass pedestal & forked stand
 puck(-2.447,1.512,.265,.162,.038)
 for(const s of [-1,1])rod([-2.447,1.544,.265],[-2.447+s*.155,1.682,.282],.021,gold)
 const agate=(r,d)=>seq(15,(i,a)=>[-2.447+.294*r*cos(a)*(1+.093*sin(i*4)),1.716+.172*r*sin(a)*(1+.118*sin(i*3.43)),d])
 join(agate(1,.155),agate(1,.322),gold)
 const bands=['#5b2458','#ff889a','#ffe09e','#c83682','#ff94a8','#fff0aa']
 bands.forEach((c,i)=>join(agate(1-i*.14,.323),agate(.86-i*.14,.323),c))
 fan(agate(.16,.323),[-2.447,1.717,.339],rose,'#ffffc8')

 // ---- Deep Glow cradle deck enhancements: Shardling's golden-rippled blue magic pool, dark basalt boulder, Dame Clast glow & amethyst spire forest ----
 // Luminous deep-blue pool & concentric golden ripple rings flush on cradle deck beneath Shardling (u = -1.40, d = 0.64)
 fan(base(-1.40,.226,.64,.49,.42,14),[-1.40,.226,.64],['#142454','#1c3572','#15285a'],'#2b4c98')
 for(const [rr,th] of [[.31,.014],[.42,.011]]){
  join(base(-1.40,.230,.64,rr,rr*.84,16),base(-1.40,.230,.64,rr+th,(rr+th)*.84,16),gold,'#fff6a4')
 }
 // Sculpted angular dark-basalt boulder perched beside Shardling's front-right foot (matching 05.png)
 crag(-1.03,.32,.95,.18,.12,.16,['#261e34','#3c314e','#4a3e5e','#1e172a','#2d243c'])
 // Luminous rose-pink & violet crystal reflection disc beneath floating Dame Clast (u = -2.40, d = 0.60)
 fan(base(-2.40,.227,.60,.36,.32,12),[-2.40,.227,.60],['#4a1d66','#742c8c','#3b1654'],'#ff78c4')
 cluster(-2.90,.23,.52,.36,rose,-1,'#ffe8ff')
 // Dramatic glowing purple & cyan-tipped amethyst crystal spires flanking the gap between Shardling and Riftwick's plinth
 for(const [x,z,h] of [[-.93,.504,.84],[-.826,.769,.58],[-1.021,.657,.45]]){
  cluster(x,.233,z,h,amethyst,1,'#b8ffff')
  gem(x+.04,.233,z+.06,h*.52,h*.11,aqua,.04,'#e4ffff')
 }
 box(-2.39,2.061,.091,2.271,.425,.072,plum,.035)
 label('Deep Glow',-2.404,2.063,.208,1.891,.347,'#381955','#ffda63')

 // ---- Sculpted craggy purple-basalt foreground pillar with copper-and-gold rune bands, glowing emblem medallion & peeking hatchling ----
 const post=pos.length
 // Broad stepped faceted purple-basalt base plinth & craggy cleaved shaft
 crag(2.22,.22,2.93,.44,.28,.30,['#231434','#3d224c','#4b2a58','#1d112b','#301b40'])
 for(let i=0;i<5;i++){
  crag(2.21,.42+.62*i,2.932,.36,.39,.24,['#321f44','#4f2a54','#5e315c','#2c183e','#3a2148','#241836'])
  crag(2.433,.40+.61*i,2.91,.165,.38,.23,['#3c2248','#2a1638','#4a2652','#311f3c'])
 }
 // Wide wraparound plum collar band with inset burnished copper-and-gold zig-zag rune band & oversized hex pins
 box(2.224,.939,2.925,.76,.33,.34,plum,.048)
 box(2.269,.953,3.106,.54,.205,.024,copper)
 for(const y of [1.055,.852])box(2.269,y,3.116,.545,.022,.024,gold)                     // gleaming gold top & bottom rune-band rails
 // Warm glowing amber-gold rune recessed backing behind the pierced zig-zag cutouts
 quad([2.02,.875,3.114],[2.51,.875,3.114],[2.51,1.032,3.114],[2.02,1.032,3.114],'#78241c','#b63c1c','#d86424','#6c201a')
 const band=[[2.043,.879],[2.149,1.025],[2.27,.879],[2.371,1.025],[2.489,.879]]
 for(let i=0;i<3;i++)tri(...band.slice(i,i+3).map(([x,y])=>[x,y,3.120]),ink)
 // Glowing golden triangular rune pips nestled inside the pierced recesses
 for(const rx of [2.15,2.37])tri([rx-.022,.91,3.122],[rx+.022,.91,3.122],[rx,.952,3.122],'#ffd352','#ffd352','#fff8a6')
 for(const x of [2.04,2.475]){
  face(x,.951,3.158,.076,.075,0,copper,.058,6)
  face(x,.951,3.164,.052,.052,0,gold,.012,6)
 }
 // Second upper copper-and-gold rune trim band higher on the pillar shaft
 box(2.224,2.08,2.925,.70,.12,.30,plum,.038)
 box(2.269,2.08,3.095,.48,.065,.022,copper)
 for(const y of [2.114,2.046])box(2.269,y,3.104,.49,.014,.018,gold)
 for(const x of [2.08,2.27,2.46])face(x,2.08,3.116,.024,.024,PI/4,gold,.016,4)
 // Lower beveled octagonal brass emblem medallion / glowing grate hatch with 8 corner rivets
 face(2.081,.32,2.99,.152,.144,PI/8,copper,.152,8)
 face(2.081,.32,2.998,.134,.126,PI/8,gold,.016,8)
 face(2.081,.32,3.004,.098,.092,PI/8,['#8a2a10','#ff7a14','#ffe468','#d44812'],.012,8)  // warm glowing amber-gold backlit emblem interior
 for(const y of [.282,.32,.358])box(2.081,y,3.012,.175,.013,.014,gold)
 for(let r=0;r<8;r++){
  const a=r*PI/4+PI/8
  face(2.081+.124*cos(a),.32+.118*sin(a),3.008,.012,.012,0,'#fff5a6',.009,6)
 }
 // Jagged fissure crack lined with glowing cherry-crimson crystals & surprised two-eyed pebble hatchling
 const crack=[[2.024,1.251,2.987],[2.11,1.39,2.987],[2.167,1.424,2.987],[2.184,1.532,2.987],[2.32,1.572,2.987],[2.447,1.751,2.987]]
 line(crack,.052,ink,5)
 for(const i of [0,1,3,4,5]){
  const [x,y,z]=crack[i]
  gem(x-.01,y-.029,z+.036,.118,.030,cherry,.038,'#ffd0b8')
  if(i===1||i===4)gem(x+.028,y+.012,z+.032,.072,.020,rose,-.028,'#ffe8ff')
 }
 face(2.176,1.491,3.028,.086,.070,0,ink,.052)
 for(const s of [-1,1]){
  face(2.176+s*.03,1.493,3.038,.021,.026,0,'#fff070',.011)
  face(2.174+s*.03,1.491,3.044,.010,.013,0,ink,.006)
  face(2.178+s*.03+.004,1.500,3.046,.005,.005,0,'#ffffff',.003,4)
 }
 // Rotate the relief onto the exposed east side of the original pier.
 for(let j=post;j<pos.length;j+=3){
  const u=pos[j],d=pos[j+2]
  pos[j]=4.96-d
  pos[j+2]=2.901+(u-2.224)
 }

 // ---- Flush, staggered foreground stone walkway with richer baked teal/orange/violet mineral reflections & copper seam highlights ----
 const floorTone=(u,d,k)=>{
  const c=new T.Color(['#34263d','#483656','#3b314e','#4c3854'][k%4])
  for(const [x,z,glow,ax,az,str] of [
   [-.06,1.32,'#26a8b8',2.4,1.65,1.0],                                                   // vivid teal-cyan bounce pool in front of Riftwick
   [2.18,1.26,'#f07436',2.1,1.55,1.0],                                                   // warm molten forge amber-orange bounce pool
   [1.28,1.34,'#c96846',2.6,1.9,.65],                                                    // warm bench task-lamp floor spill
   [-1.92,1.28,'#9e4ec2',2.2,1.65,.95],                                                  // rich violet-magenta Deep Glow bounce pool
   [1.64,2.68,'#1b1228',1.9,1.4,.95]                                                     // stretched dark contact shadow from foreground pillar
  ]){
   c.lerp(new T.Color(glow),Math.min(1,str*Math.exp(-((x-u)**2*ax+(z-d)**2*az))))
  }
  return '#'+c.getHexString()
 }
 for(let i=0;i<9;i++)for(let j=0;j<4;j++){
  const u=-3.247+i*.75+.284*(j%2),d=1.579+j*.761
  const k=i*7+j*3, r=.034+.094*random(k)
  const row=top(bevel(u,d,.371,.376,r),.005)
  row.forEach((a,n)=>{
   const b=row[(n+1)%8]
   tri(a,b,[u,.005,d],floorTone(a[0],a[2],k),floorTone(b[0],b[2],k),floorTone(u,d,k+1))
  })
  // Restrained copper-gold inlaid tile seam bevel accents catching the warm forge & shop light
  if(k%3)quad(row[1],row[2],[u+.36,.005,d-.376+r],[u+.366-r,.005,d-.367],'#9c5d54','#7c495e')
  if((i+j)%2===0&&j<3)quad(row[5],row[6],[u-.364,.0055,d+.374-r],[u-.368+r,.0055,d+.365],'#6e4356','#a86952')
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const display=new T.Mesh(mesh,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 display.position.copy(V(1.35,L0,57.6));display.rotation.y=PI
 display.name='Understone • Riftwick and the Amber Forge';thin(display)
 group.add(display)
}
