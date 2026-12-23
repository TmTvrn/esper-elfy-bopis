// The north-facing drinks bay: Sunpogo cans (#70-72) and Sporesip vials (#67).
import {COPPER,BRASS,enamelShop,IVORY,ICE,TEAL,INK,PI,ORANGE,PLUM,bubble} from '../../merchandise/pack-printing.mjs'
import {sin,cos,ctx} from '../../core/scene-context.mjs'
import {valveMist} from './pantry-coolers.mjs'
import {tau} from '../../core/math.mjs'

// ---- Drinks bay: Sunpogo cans (Products #70-72) and Sporesip vials (#67), faces the through lane ---------------------------
// Slim shelf unit 3.6 m long and 0.6 m deep, level with the cookie bay, so it keeps the 2.4 m lane clear. West half is
// a lit cooler section for Sunpogo, east half a vial rack for Sporesip. lz -1.8..0 Sunpogo, lz 0.05..1.8 Sporesip.
const SUN3=[ // [top colour, base colour, mid band]
 ['#6b2fb0','#2f1170','#4a1f8e'],['#37c97d','#0f6b45','#1f9a60'],['#ff7a2b','#a8340f','#e0561d'],
 ['#ff3fa0','#8a1458','#d02580'],['#22c8f0','#0e5f86','#1a9ac4'],['#ffd21f','#a86a08','#e0a812']]
// The east side is especially visible from the tower. Flutes and stitched teal edging continue
// along both gondolas, keeping the bottom shelf and its product labels accessible.
export function cabinet(F,B,canopy=false){
 const {box,put}=F
 // Painted floor contact shadow anchoring both the drinks and cookie/pantry gondolas
 box(-.02,B+.003,0,.74,.006,3.74,'#241638')
 for(const end of [-1,1]){
  const z=end*1.805
  box(0,B+1.03,z,.53,1.49,.015,'#843553')
  for(let i=-2;i<=2;i++){
   const x=i*.092
   box(x,B+1.03,z+end*.012,.054,1.41,.012,'#531b3d')
   box(x-.026,B+1.03,z+end*.02,.01,1.38,.009,'#c85c67')
  }
  for(const y of [.305,.85,1.42,1.78]){
   box(0,B+y,z,.635,.061,.059,y>.31?'#318d8f':COPPER)
   for(const k of [-1,1]){
    box(k*.266,B+y,z,.086,.086,.064,BRASS)
    put('stone',k*.266,B+y,z+end*.036,.018,.018,.01,'#ffef9a')
   }
  }
  for(const x of [-.281,.281])box(x,B+1.03,z,.018,1.44,.026,'#cc5265')
 }
 box(-.298,B+.155,0,.016,.216,3.5,'#6b2041')
 box(-.306,B+.257,0,.028,.027,3.53,'#c8485b')
 box(-.308,B+.027,0,.016,.052,3.56,'#411933')
 for(const z of [-.9,.9]){
  box(-.314,B+.161,z,.026,.11,.36,BRASS)
  box(-.331,B+.162,z,.012,.077,.319,'#502139')
  box(-.34,B+.182,z,.015,.018,.294,'#ffdb87',0,0,0,true)
 }
 for(const y of [.45,.85,1.2,1.42,1.792]){
  if(y>1.5&&!canopy)continue // open clearance for Quantum Cookies and Solarchew
  const lip=y===1.42?-.33:-.281
  if(y===1.792)box(-.02,B+y,0,.522,.032,3.493,'#74314b')
  box(lip,B+y,0,.024,.032,3.48,'#267885')
  box(lip-.014,B+y+.01,0,.007,.012,3.482,'#71e6c6')
  if(y<.8)continue
  box(-.127,B+y-.022,0,.22,.012,3.46,'#f99758')
  for(let i=0;i<8;i++){
   const z=-1.51+i*.43
   put('post',-.264,B+y-.026,z,.039,.009,.039,COPPER)
   put('post',-.264,B+y-.032,z,.032,.005,.032,'#ffe493',0,0,0,true)
   box(-.222,B+y-.034,z,.1,.013,.29,'#ffcd76',0,0,0,true)
  }
 }
}
// Gold compression joints, suspended sliced fruits, linked syrup spheres and pressure gauges.
// Everything is above the header on the stock side of the rail.
function sodaWorks(B){
 const S=enamelShop(-18,B,16.25),{lathe,hose,star,gem}=S
 const pink='#ff1389', pinkHi='#ffd4eb', orange='#ff9d09', orgHi='#ffefa6'
 function collar(u,y,d,r=.066){
  hose([[u-.061,y,d,r*.74,COPPER],[u-.047,y,d,r,BRASS],[u-.027,y,d,r,'#ffe484'],[u-.021,y,d,r*.93,COPPER],[u+.027,y,d,r*.93,BRASS],[u+.04,y,d,r,'#ffed93'],[u+.052,y,d,r,COPPER],[u+.06,y,d,r*.72]],BRASS,8)
 }
 function fruit(u,y,d,r,k){
  const c=[orange,pink,'#bade18','#eb4bcc'][k], rind=['#da5219','#aa104d','#386736','#691458'][k]
  gem(u,y,d,r,r,.125,c,rind,12)
  gem(u,y,d+.084,.88*r,.88*r,.049,c,IVORY,12)
  for(let i=0;i<8;i++){
   const a=i*tau/8,dx=sin(a)*r,dy=cos(a)*r
   hose([[u+dx*.2,y+dy*.2,d+.138,.009],[u+dx*.75,y+dy*.75,d+.117,.006]],k===2?rind:'#fff1aa',4)
   if(k)gem(u+dx*.53,y+dy*.53,d+.132,.012,.021,.01,rind,rind,5)
  }
  star(u,y,d+.143,r*.57,'#fff995',7)
  if(k===1||k===3)for(let i=-1;i<=1;i++)hose([[u,y+.74*r,d+.076,.009],[u+i*.079,y+r+.02,d+.088,.048],[u+i*.163,y+r+.084-.047*Math.abs(i),d+.086,0]],'#87cd18')
  ctx.beam([-18-u,B+y+r*.82,16.25+d],[-18-u,B+3,15.85],.012,BRASS)
 }
 // The candy-striped feed descends from the pennant rod, then loops up into the first flask.
 hose([[-.24,2.77,-.37,.035,pink],[-.24,2.45,-.37,.035,pinkHi],[-.2,2.334,-.34,.035,pink],[-.119,2.29,-.31,.035,pinkHi],[.064,2.29,-.26,.035,pink],[.126,2.351,-.235,.035,pinkHi],[.14,2.47,-.205,.035,pink],[.23,2.49,-.15,.035,pinkHi],[1.15,2.49,0,.035,pink]],pink)
 fruit(-.232,2.59,-.37,.166,0)
 fruit(.298,2.51,-.138,.193,1)
 for(const [u,y,d] of [[-.09,2.29,-.296],[.562,2.49,-.096],[.833,2.49,-.056]])collar(u,y,d)
 for(const [u,c,shadow,edge] of [[1.155,pink,'#911349','#ffaddd'],[2.63,orange,'#bd4820','#ffe15d']]){
  lathe(u,2.176,0,[[0,.21,'#512654'],[.036,.242,'#8b3d4b'],[.059,.245,BRASS],[.069,.234,'#ffeb82'],[.08,.18,'#3e273e'],[.102,.18,shadow],[.165,.25,c],[.296,.29,c],[.342,.29,edge],[.356,.29,'#fff7d1'],[.368,.29,'#865986'],[.487,.257,'#ba81bc'],[.574,.17,'#eebcf5'],[.594,.102,'#ffe0fe'],[.664,.106,'#9364c5'],[.665,.141,COPPER],[.728,.142,BRASS],[.751,.131,'#ffe370'],[.751,0,COPPER]],14,.92,.2)
  // Brass hanger rod tying each glowing syrup flask cleanly to the overhead header rail.
  ctx.beam([-18-u,B+2.91,16.25],[-18-u,B+3.0,15.85],.014,BRASS)
  for(let i=0;i<12;i++){
   const a=i*2.4,h=.161+(i%6)*.031,r=.011+(i%3)*.007
   gem(u+.205*sin(a),2.176+h,.265-.09*sin(a)**2,r,r,r,'#fffecb',edge,6)
  }
  for(const side of [-1,1]){
   hose([[u+side*.223,2.41,.123,0],[u+side*.217,2.57,.17,.013],[u+side*.168,2.68,.174,.009],[u+side*.084,2.733,.146,0]],ICE,5)
   for(let j=0;j<3;j++){
    const x=side*(.032+j*.045)
    gem(u+x,2.88,.134-2*x*x,.015,.015,.012,ICE,COPPER,6)
    gem(u+x*1.5,2.217,.221-1.3*x*x,.014,.014,.012,BRASS,'#703636',6)
   }
  }
  for(let j=0;j<5;j++){
   const x=u+.164+.059*sin(j*4),y=2.834+j*.089,r=.021+.01*(j%3)
   gem(x,y,.025,r,r,r,'#b574df','#94faef',8)
   gem(x-.009,y+.012,.025+r,.007,.009,.004,ICE,ICE,5)
  }
  // Gauge faces tilt towards the cream edge of the cabinet, with crisp radial dial tick marks.
  const g=u+.43
  hose([[g,2.173,0,.011],[g,2.67,0,.014]],TEAL)
  gem(g,2.65,.044,.129,.135,.064,BRASS,COPPER)
  gem(g,2.65,.097,.109,.114,.022,ICE,INK)
  for(let t=0;t<5;t++){
   const a=-PI*.7+t*PI*1.4/4
   gem(g+.084*sin(a),2.65+.086*cos(a),.119,.009,.009,.004,INK,INK,5)
  }
  hose([[g-.022,2.614,.121,.01],[g+.063,2.715,.121,.006]],'#ee283d',4)
  gem(g,2.65,.125,.019,.019,.01,INK,INK,6)
  for(const k of [-1,1])collar(u+k*.326,2.49,0,.087)
 }
 // Candy-striped arched siphon hoses linking the pink and amber syrup spheres.
 hose([[1.395,2.49,0,.044,pink],[1.846,2.49,0,.043,pinkHi],[1.95,2.56,0,.043,pink],[1.95,2.88,0,.043,pinkHi],[1.994,2.992,0,.043,pink],[2.13,3.081,0,.043,pinkHi],[2.32,3.09,0,.043,pink],[2.49,3.053,0,.043,pinkHi],[2.619,2.977,0,.043,pink],[2.63,2.88,0,.045,pinkHi]],pink)
 for(const [u,y] of [[1.77,2.49],[2.189,3.083],[2.388,3.082]])collar(u,y,0)
 hose([[2.859,2.49,0,.044,orange],[3.51,2.49,0,.044,orgHi],[3.646,2.56,0,.045,orange],[3.823,2.602,0,.043,orgHi],[4.16,2.602,0,.044,orange],[4.267,2.536,0,.046,orgHi],[4.54,2.5,0,.046,orange],[5.52,2.5,0,.045,orgHi],[5.716,2.586,0,.045,orange],[5.83,2.725,0,.045,orgHi],[5.83,3,0,.045,orange]],orange)
 fruit(3.525,2.49,0,.233,2)
 fruit(4.414,2.522,0,.201,3)
 for(const [u,y] of [[3.861,2.6],[4.782,2.5],[5.397,2.5]])collar(u,y,0,.082)
 // High siphon over the cookie bay, fixed to the header rail at both ends.
 hose([[1.155,2.9,0,.037,pink],[1.155,3.028,0,.036,pinkHi],[1.055,3.132,0,.036,pink],[.877,3.15,0,.036,pinkHi],[.715,3.081,-.04,.036,pink],[.694,3,-.39,.036,pinkHi]],pink)
 ctx.beam([-23.83,B+3,16.25],[-23.83,B+3,15.85],.047,BRASS)
 // Third syrup flask, a glowing mint-teal vessel, continues the orange siphon along the rail so the rig reads as a run of different brews.
 hose([[5.83,3,0,.045,orange],[6.02,3.07,0,.042,orgHi],[6.5,3.07,0,.042,orange],[6.75,3.02,0,.04,'#aaffee'],[6.75,2.94,0,.04,'#19d4c0']],orange)
 collar(6.1,3.07,0,.075)
 {const u=6.75
  lathe(u,2.176,0,[[0,.21,'#512654'],[.036,.242,'#8b3d4b'],[.059,.245,BRASS],[.069,.234,'#ffeb82'],[.08,.18,'#3e273e'],[.102,.18,'#0d7f78'],[.165,.25,'#19d4c0'],[.296,.29,'#19d4c0'],[.342,.29,'#aaffee'],[.356,.29,'#fff7d1'],[.368,.29,'#865986'],[.487,.257,'#ba81bc'],[.574,.17,'#eebcf5'],[.594,.102,'#ffe0fe'],[.664,.106,'#9364c5'],[.665,.141,COPPER],[.728,.142,BRASS],[.751,.131,'#ffe370'],[.751,0,COPPER]],14,.92,.2)
  ctx.beam([-18-u,B+2.91,16.25],[-18-u,B+3.0,15.85],.014,BRASS)
  for(let i=0;i<12;i++){const a=i*2.4,h=.161+(i%6)*.031,r=.011+(i%3)*.007;gem(u+.205*sin(a),2.176+h,.265-.09*sin(a)**2,r,r,r,'#fffecb','#aaffee',6)}
  fruit(u+.02,2.58,-.34,.15,2)}
 // Rising bubbles above every flask: tiny six-sided gems merged into the same mesh, so no extra draw call.
 for(const [u,c] of [[1.155,'#ffd4eb'],[2.63,'#ffefa6'],[6.75,'#aaffee'],[-.2,'#ffd4eb']])for(let i=0;i<7;i++){
  const a=i*2.1,r=.018+(i%3)*.011
  gem(u+.09*sin(a),3.12+i*.075,.05*cos(a)-(u<0?.3:0),r,r,r,'#f4fdff',c,6)
 }
 S.finish('Pantry Row • juice siphons')
}
// Small turned packs share the same coloured mesh. No high-resolution spheres on the labels.
function sunCan(S,u,y,d,k){
 const {lathe,hose,star}=S,[top,base,mid]=SUN3[k],r=.047
 lathe(u,y,d,[[0,r*.86,base],[.013,r,'#ffdbaa'],[.023,r,base],[.094,r,mid],[.168,r,top],[.177,r*.91,'#ffa6b8'],[.185,r*.92,ICE],[.185,0,'#81afc0']],8,1,.11)
 if(d<.1)return
 // Fruit mark, specular can gleam, and the gel-disc, spiral and flower emblems.
 hose([[u-.026,y+.028,d+.041,0],[u-.027,y+.095,d+.043,.004],[u-.026,y+.158,d+.041,0]],ICE,4)
 star(u-.013,y+.035,d+.048,.014,k===2?'#95ff48':ORANGE,6,.84)
 const f=d+.05
 if(k===0)for(let j=0;j<3;j++)star(u,y+.075+j*.019,f,.022,'#ff8bc8',4,.88,.36)
 if(k===1)hose(Array.from({length:5},(_,j)=>[u+(j%2?.019:-.019),y+.071+j*.014,f,.005]),'#fff423',4)
 if(k===2)star(u,y+.101,f,.027,'#73bfff',5,.55)
 hose([[u-.028,y+.147,f,.006],[u+.028,y+.147,f,.006]],IVORY,4)
}
function vial(S,u,y,d,k,s=1){
 const {lathe,hose,star}=S,c=['#c64cff','#ff3f8e','#ffd21f','#ff8a1f','#5df050','#33d6ff','#ff5a3c'][k%7],r=.039*s,h=.14*s
 lathe(u,y,d,[[0,r*.78,'#4d2044'],[h*.054,r,BRASS],[h*.16,r,c],[h*.21,r*1.03,'#a9deff'],[h*.26,r*1.03,'#5d287c'],[h*.57,r*1.03,'#b231c2'],[h*.63,r,'#d8faff'],[h*.73,r,c],[h*.815,r*.48,c],[h*.85,r*.48,ICE],[h*.86,r*.66,COPPER],[h*.98,r*.66,BRASS],[h,r*.51,'#ffefad'],[h,0,BRASS]],8,1,.1)
 if(d<.05)return
 const f=d+r*1.06
 hose([[u,y+h*.27,f,.003*s],[u,y+h*.46,f,.004*s]],ICE,4)
 for(const i of [-1,0,1])star(u+.011*s*i,y+h*(i?.457:.508),f,i?.009*s:.012*s,ICE,4,.84,.85)
 star(u,y+h*.271,f,.012*s,ICE,4,.76,.35)
}
export function drinks(F,B){
 cabinet(F,B,true)
 sodaWorks(B)
 const S=enamelShop(-19.8,B,16.25)
 const {box,put,sign,col,plate}=F
 const L=3.6, D=.6
 box(0,B+.15,0,D,.3,L,PLUM)
 box(D/2-.03,B+.9,0,.06,1.8,L,'#3a2230')
 for(const s of [-1,1])box(0,B+.9,s*(L/2-.025),D,1.8,.05,PLUM)
 for(const y of [.45,.85,1.2])box(-.02,B+y,0,D-.1,.03,L-.1,'#c3ccd6')
 box(0,B+1.42,0,D+.06,.05,L+.06,TEAL)
 box(.0,B+.9,0,.03,1.8,.03,'#3a2230')                                                // divider between the two halves
 // ---- Sunpogo cooler section, lit pale back and glowing shelf edges
 box(.235,B+.88,-.9,.01,.8,1.7,'#2fb3b6',0,0,0,true)      // coloured lit back, not a pale void
 for(const y of [.45,.85,1.2])box(-.27,B+y,-.9,.012,.012,1.7,'#46dff0',0,0,0,true)
 for(const y of [.85,1.2])for(let row=0;row<2;row++)for(let i=0;i<14;i++)sunCan(S,1.72-i*.12-row*.06,y+.016,.16-row*.1,(i+row*2+(y>1?1:0))%6)
 // Three colorful stacked Sunpogo drink carriers on the lower shelf with wrap labels, brass corner trims & peeking can tops
 for(let i=0;i<3;i++){
  const cz=-1.55+i*.57, [top,base,mid]=SUN3[i]
  box(-.03,B+.45+.09,cz,.3,.17,.5,base)
  box(-.03,B+.45+.185,cz,.312,.024,.512,mid)
  box(-.184,B+.45+.09,cz,.01,.075,.42,IVORY)
  box(-.188,B+.45+.09,cz,.008,.04,.22,top)
  for(const s of [-1,1])box(-.183,B+.45+.175,cz+s*.235,.018,.03,.035,BRASS)
  for(let c=0;c<4;c++)col(-.05,B+.45+.195,cz-.165+c*.11,.036,.032,c%2?top:ICE)
 }
 // ---- Sporesip vial rack: two stepped risers (shelf .85 and shelf .45), a giant hero vial on the top shelf
 for(const [y,steps] of [[.85,3],[.45,3]])for(let st=0;st<steps;st++){
  const sx=-.16+st*.11, hy=.045*(st+1)
  box(sx,B+y+.016+hy/2,.95,.1,hy,1.62,'#3a2230')
  for(let i=0;i<13;i++)vial(S,-.2-i*.12,y+.016+hy,-sx,i+st*2+(y===.85?0:1))
 }
 for(const [hz,k] of [[.45,0],[.95,2],[1.45,4]])vial(S,-hz,1.216,.125,k,1.24)                 // hero vials on the top shelf
 // ---- header: two logo plates
 box(.14,B+2.0,0,.04,.34,L,'#14101f')
 box(.119,B+2.0,.9,.054,.386,1.714,COPPER)
 box(.085,B+2.0,.9,.024,.354,1.675,BRASS)
 box(.137,B+2.0,-.9,.055,.388,1.74,'#177865')
 for(const z of [-1.735,-.065,.065,1.735])put('stone',.078,B+2.0,z,.025,.035,.035,BRASS)
 S.finish('Pantry Row • drinks')
 plate('sunpogo-logo',512,128,(a,w,h)=>{a.fillStyle='#14101f';a.fillRect(0,0,w,h);bubble(a,'Sunpogo',['#2a5cff','#ff7a4a','#ffd21f','#ff3fa0','#18c3c3','#ff8f1f','#1aa9a9'],w,h,22)},.105,B+2.0,-.9,1.6,.32)
 plate('sporesip-logo',512,128,(a,w,h)=>{
  a.fillStyle='#ffbb51';a.fillRect(0,0,w,h)
  a.strokeStyle='#ffe89c';a.lineWidth=8;a.strokeRect(4,4,w-8,h-8)
  a.fillStyle='#391036';a.font='900 86px "Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText('Sporesip',305,68,369)
  a.fillStyle='#ffe89c';a.beginPath();a.arc(62,64,55,0,tau);a.fill()
  a.fillStyle='#702188';a.beginPath();a.arc(62,64,50,0,tau);a.fill()
  a.fillStyle='#ffecff';a.fillRect(57,51,9,42)
  for(const [x,y,r] of [[62,42,16],[45,52,13],[79,52,13],[54,91,7],[65,91,8],[74,91,6]]){a.beginPath();a.arc(x,y,r,0,tau);a.fill()}
 },.071,B+2.0,.9,1.6,.32)
 for(const s of [-1,1])box(.14,B+1.7,s*(L/2-.03),.05,.6,.05,'#3a2230')
 box(.14,B+1.7,0,.05,.6,.04,'#3a2230')
 valveMist(F,B)
}
