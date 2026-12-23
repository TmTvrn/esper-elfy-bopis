// Pantry Row's Chromabyte platform display (product sheet #7) and the snack and jam gondola.
import {sin,cos} from '../../core/scene-context.mjs'
import {packPrint,canvasMat,enamelShop,PI,ICE,BRASS,COPPER,INK,TEAL,frame,W,IVORY} from '../../merchandise/pack-printing.mjs'
import chromaPrint from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/retail__chromabyte-kiosk/face-512.webp?inline'
import * as T from 'three'
import {pastry,gondolaCarton} from './pantry-sweets.mjs'
import {coldCase,BC,blueberry} from './pantry-coolers.mjs'
import quantumCarton from '../../../assets/logos/quantum-carton.png?inline'
import {tau} from '../../core/math.mjs'
import {colorTexture} from '../../core/textures.mjs'

// ---- Chromabyte platform display (Products #7) --------------------------------------------------------------------
// One small print sheet for the gussets, the fascia and both jam bands. The chips
// on the foil follow the same three cut surfaces as the counter samples.
function preserveInk(a,w,h,map){
 const gold='#ffca18',milk='#fff5c6'
 function poly(c,...pts){
  a.fillStyle=c;a.beginPath()
  for(const [x,y] of pts)a.lineTo(x,y)
  a.closePath();a.fill()
 }
 function oval(x,y,w,h,c,t=0){
  a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,t,0,tau);a.fill()
 }
 function word(s,x,y,w,h,c,face='sans-serif'){
  a.font='900 '+h+'px '+face;a.fillStyle=c;a.textAlign='center';a.textBaseline='middle';a.fillText(s,x,y,w)
 }
 const foil=a.createLinearGradient(0,0,384,0)
 for(const [p,c] of [[0,'#f556b9'],[.06,'#60134f'],[.18,'#481346'],[.58,'#260b30'],[.92,'#5c155e'],[1,'#bc6ece']])foil.addColorStop(p,c)
 a.fillStyle=foil;a.fillRect(0,0,384,512)
 for(let i=0;i<9;i++){
  a.fillStyle=i%2?'#771773':'#340d39';a.fillRect(0,i*3,384,3)
 }
 for(let i=1;i<384;i+=4){a.fillStyle='#f8a4ef44';a.fillRect(i,0,1,25)}
 for(const x of [0,384]){
  const k=x?-1:1
  for(const [y,d] of [[31,23],[182,-36],[270,45],[489,-52]]){
   poly('#ad367966',[x,y-18],[x+17*k,y],[x+70*k,y+d])
   poly('#220627',[x,y+14],[x+17*k,y],[x+70*k,y+d])
  }
 }
 // The pouch has a longer vertical UV span than the print. Leave the crimp and foot exposed.
 packPrint(a,map,chromaPrint,2,56,380,345)
 a.fillStyle='#f3efff';a.fillRect(384,0,128,98)
 for(let i=0;i<6;i++){
  const t=i*tau/6
  oval(448+11*sin(t),25+11*cos(t),7,11,i%2?'#2740c4':'#091875',-t)
  oval(448+17*sin(t+.34),25+17*cos(t+.34),2,2,gold)
 }
 oval(448,25,4,4,gold);word('BLUEBELLION',448,63,119,31,'#101258');a.fillStyle='#203682';a.fillRect(412,82,72,2)
 a.fillStyle=milk;a.fillRect(384,99,128,98);a.fillStyle='#ff8865';a.fillRect(384,148,128,49)
 oval(448,136,30,30,'#008f91');oval(448,136,22,22,'#ec6905')
 a.strokeStyle=gold;a.lineWidth=6;a.beginPath();a.moveTo(442,116);a.bezierCurveTo(485,132,411,132,443,155);a.stroke()
 word('Citralore',448,181,113,27,'#4d142c','serif')
 a.fillStyle=milk;a.fillRect(384,200,128,209)
 poly('#ffbb00',[439,214],[484,214],[449,288],[479,288],[415,394],[437,311],[412,311])
 a.fillStyle='#241127';a.fillRect(384,414,128,98)
 word('Embercup',448,465,119,39,gold,'serif')
}
// Print bending at the foil creases and around jar shoulders.
function preservePrint(F,B){
 const pos=[],uv=[],idx=[]
 function face(p,q,r,s,x,y,w,h){
  const n=pos.length/3
  for(const [u,v,d] of [p,q,r,s])pos.push(-d,v,u)
  for(const [a,b] of [[x,y+h],[x+w,y+h],[x+w,y],[x,y]])uv.push(a/512,1-b/512)
  idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 function finish(name){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
  const m=canvasMat('preserve-print',512,512,preserveInk);m.side=T.DoubleSide
  const o=new T.Mesh(geo,m);o.name=name;F.mesh(o,0,B,0)
 }
 return {face,finish}
}
export function chromabyte(F,B){
 const [x,z]=F.P(0,0),S=enamelShop(x,B,z,PI),P=pastry(F,B),print=preservePrint(F,B)
 const {tri,bar,plate,quad,relief}=P,{gem,hose,lathe,star}=S
 const juice=['#fc1357','#b5f21b','#ff9e03'],shade=['#820029','#3d6807','#ce2d04'],flesh=['#ff8484','#eaff5b','#ffe247']
 const pearl='#fff6cb',gold='#ffcd28',indigo='#240e43',foil='#521249',violet='#8644dc'
 bar(0,.003,0,1.5,.006,1.06,'#241638')
 bar(0,.04,0,1.34,.08,.9,indigo)
 for(const s of [-1,1]){
  bar(s*.65,.39,0,.05,.74,.9,'#f1e6cf')
  plate(s*.65,.393,.451,.05,.73,'#845888','#fff2d3')
 }
 bar(0,.39,-.42,1.3,.74,.05,indigo)
 for(const y of [.08,.4,.79]){
  bar(0,y-.015,0,1.28,.03,.91,'#f7d9ce')
  plate(0,y-.018,.457,1.28,.035,'#bd7af7',pearl)
  bar(0,y-.036,.388,1.24,.011,.085,'#edb9ff',true)
 }
 // Cut-corner cast slab and a strip of trapped light below its top surface.
 const rim=[[-.7,-.44],[-.64,-.5],[.64,-.5],[.7,-.44],[.7,.432],[.626,.5],[-.626,.5],[-.7,.432]]
 for(let i=0;i<8;i++){
  const p=(n,y,k=1)=>[rim[n%8][0]*k,y,rim[n%8][1]*k]
  for(const [a,b,c,h,k,l] of [[.74,.752,indigo,'#ffd1ff',.98,1],[.752,.799,violet,'#c48fff',1,1],[.799,.817,'#7135ba','#ffefff',1,1],[.817,.83,'#ffdcff','#ad89ff',1,.984]])
   quad(p(i,a,k),p(i+1,a,k),p(i+1,b,l),p(i,b,l),c,h)
  tri(p(i,.83,.984),p(i+1,.83,.984),[0,.83,0],'#bf9aff','#6436b4')
 }
 for(let i=0;i<13;i++)star(.105*i-.6,.776,.502,.006+.006*(i%3),'#ffdfff',4)
 function pouch(u,y,d,w,h,t,hero=false){
  const pt=(a,b,c)=>[u+w*(a*cos(t)-c*sin(t)),y+h*b,d+w*(a*sin(t)+c*cos(t))]
  const rows=hero?[[0,.414,.133],[.055,.462,.161],[.32,.457,.179],[.77,.488,.151],[.901,.5,.062],[.937,.487,.038],[.946,.5,.029],[1,.5,.025]]:
   [[0,.44,.13],[.75,.48,.145],[1,.5,.02]]
  for(let i=1;i<rows.length;i++){
   const [v,r,a]=rows[i-1],[b,l,c]=rows[i]
   print.face(pt(-r,v,a),pt(r,v,a),pt(l,b,c),pt(-l,b,c),1,1+510*(1-b),382,510*(b-v))
   quad(pt(-r,v,-a),pt(r,v,-a),pt(l,b,-c),pt(-l,b,-c),indigo,foil)
   for(const s of [-1,1]){
    const p=pt(s*r,v,a),q=pt(s*l,b,c),m=pt(s*(l-.038),b,0)
    quad(p,q,m,pt(s*(r-.038),v,0),i%2?'#bc3f93':foil,i%2?foil:'#fd58ac')
    quad(pt(s*r,v,-a),pt(s*l,b,-c),m,pt(s*(r-.038),v,0),indigo,'#6a1d6a')
   }
  }
  quad(pt(-.5,1,-.025),pt(.5,1,-.025),pt(.5,1,.025),pt(-.5,1,.025),'#ff97e1',foil)
  if(hero){
   lathe(u,y+.001,d,[[0,.316,'#7752b2'],[.002,.188,'#321455'],[.003,0,indigo]],10,.55)
   for(let i=-8;i<=8;i++){
    const j=i*.056
    quad(pt(j,.947,.03),pt(j+.014,.947,.03),pt(j+.014,.995,.026),pt(j,.995,.026),foil,'#de7abf')
   }
  }
 }
 for(const y of [.081,.402])for(let i=0;i<6;i++)pouch(-.5+i*.2,y,.322-.033*(i%2),.181,.272,.28)
 pouch(.347,.831,-.118,.575,.845,.55,true)
 // The cut is one continuous trefoil. Alternating points inset the next ring
 // of rind to leave a field of triangular, magenta-edged scales on the reverse.
 const u=-.288,y=1.412,d=.075,n=42
 lathe(u,.831,-.016,[[0,.326,indigo],[.019,.333,violet],[.024,.333,ICE],[.038,.316,'#8874cf'],[.041,0,indigo]],16,.56)
 // Hover projector with concentric light wells and a soft oval directly beneath the root.
 lathe(u,.873,-.016,[[0,.308,'#8143c6'],[.009,.306,'#77ffff'],[.016,.267,'#463282'],
  [.017,.212,'#261649'],[.018,.135,'#180f36'],[.019,0,'#130929']],24,.56)
 for(const [height,radius,c] of [[.922,.205,'#a681ff'],[.973,.153,'#91fff4']]){
  lathe(u,height,-.016,[[0,radius-.009,indigo],[.003,radius,c],[.011,radius,ICE],
   [.01,radius-.009,c],[0,radius-.009,indigo]],20,.62)
 }
 const at=(x,v,h=0)=>[u+x*.976-h*.218,y+v,d+x*.218+h*.976]
 const cut=(i,k=1,h=0)=>{
  const a=i*tau/n,r=k*(.312+.067*cos(3*a)+.01*cos(6*a))
  return at(r*sin(a),r*cos(a),h)
 }
 for(let i=0;i<n;i++){
  const k=Math.floor((i+7)/14)%3
  tri(cut(i,.52),cut(i+1,.52),at(0,0),juice[k],flesh[k])
  quad(cut(i,.52),cut(i+1,.52),cut(i+1),cut(i),juice[k],shade[k])
  quad(cut(i),cut(i+1),cut(i+1,1.023,-.006),cut(i,1.023,-.006),flesh[k],'#a7124d')
  for(let j=0;j<5;j++){
   const ring=(a,b)=>cut(a+b*.5,[1.023,1.108,1.066,.92,.59,0][b],[.006,.071,.17,.255,.325,.365][b]*-1)
   const a=ring(i,j),b=ring(i+1,j),c=ring(i,j+1),e=ring(i+1,j+1)
   tri(a,b,c,['#e04d85','#fb93be','#a52377'][(i+j)%3],indigo)
   if(j<4)tri(b,c,e,'#591256',i%3?'#881352':'#d85482')
  }
  if(i%2===0){
   const a=cut(i+.8,.28,.004),b=cut(i-.5,.62,.004)
   tri(at(0,0,.005),cut(i+.45,.28,.004),cut(i+1.25,.28,.004),pearl,gold)
   tri(a,cut(i-.88,.62,.004),b,gold,flesh[k])
   for(const s of [-1,1])tri(b,cut(i-.2,.62,.004),cut(i+s,1,.003),pearl,flesh[k])
  }
 }
 for(let j=0;j<3;j++){
  const a=j*tau/3
  for(let i=0;i<3;i++){
   const t=i*tau/3+a,[x,v,h]=at(.21*sin(a)+.052*sin(t),.21*cos(a)+.052*cos(t),.006)
   relief(x,v,h,.036,.04,.006,shade[j],flesh[j],8)
   relief(x-.001,v,h+.007,.028,.032,.004,'#5d0919',shade[j],7)
   star(x,v-.006,h+.014,.023,gold,8,.2);star(x,v-.006,h+.016,.013,pearl,4)
  }
  for(let i=0;i<35;i++){
   const t=i*2.4+a,r=.013+.257*((i*17)%37)/37
   if(r<.302+.059*cos(t*3))star(...at(r*sin(t),r*cos(t),.005),.002+i%3*.001,flesh[j],4)
  }
 }
 star(u,y,d+.01,.064,pearl,6,.17)
 for(const [x,v,h,s] of [[-.42,1.39,-.07,-1],[-.329,1.45,-.1,1],[-.139,1.296,-.023,1],[-.5,1.24,-.056,-1]]){
  const stem=Array.from({length:15},(_,i)=>{
   const a=i*.412,b=.094-.0041*i
   return [x+s*(.07-b*cos(a)),v+(y-1.147)+.088+b*sin(a)-.088*cos(a*.47),h+.017*sin(a),.012-i*.0005,i%2?'#ffbf22':'#e42882']
  })
  hose(stem,foil,5)
  const [a,b,c]=stem[14]
  gem(a,b,c,.029,.037,.023,'#faff5d','#ff9319',5);star(a-.009,b+.011,c+.022,.013,pearl,4)
 }
 // Plate of saddle-shaped curls. Their underside runs back into shadow.
 lathe(-.289,.831,.335,[[0,.165,indigo],[.014,.197,'#7664d3'],[.053,.226,'#e2caff'],[.06,.221,ICE],[.035,.166,'#a5cfff'],[.034,0,'#7465c7']],16,.684)
 for(let i=0;i<3;i++){
  const pt=(j,s)=>[-.295+(i-1)*.092+j*.016+s*.029,.868+.003*j*j+.008*sin(j+i)+.007*s,.345+s*.033-j*.011+(i===1?-.054:0)]
  for(let j=-3;j<3;j++){
   quad(pt(j,-1),pt(j+1,-1),pt(j+1,1),pt(j,1),shade[i],flesh[i])
   tri(pt(j,0),pt(j,.13),pt(j+1,1),gold,pearl)
   star(...pt(j,.95),.005,flesh[i],4)
  }
 }
 // Icefruit and three picks, one held in the attendant's copper tongs.
 const mint='#9fffea',sea='#2f8991'
 lathe(.074,.831,.356,[[0,.097,'#301981'],[.05,.129,'#306ecc'],[.085,.11,ICE],[.09,0,'#ffdaff']],12,.85)
 for(let i=0;i<12;i++){
  const tip=j=>[.074+sin(j*PI/6)*(j%2?.043:.108),.926,.356+cos(j*PI/6)*(j%2?.04:.09)]
  tri(tip(i),tip(i+1),[.074,.935,.356],i%2?'#fe2296':'#b01279','#ffe4fe')
 }
 for(const s of [-1,1]){
  tri([.075,.865,.457],[.075+s*.112,.865,.415],[.075+s*.099,.993,.383],indigo,violet)
  const x=.074+s*.045
  gem(x,.956,.371,.032,.036,.024,'#ff77be','#ee007d',4)
  hose([[x,.935,.371,.004],[x+s*.024,1.042,.37,.003]],gold,5)
  gem(x+s*.024,1.042,.37,.01,.011,.008,pearl,gold,5)
 }
 for(const s of [-1,1]){
  const x=.382+s*.047
  lathe(x,.83,.342,[[0,.038,indigo],[.013,.034,mint],[.057,.016,sea,-s*.012]],5)
 }
 for(let i=0;i<10;i++){
  const p=j=>[.381+sin(j*tau/10)*.107,.874+(j%2)*.021,.333+cos(j*tau/10)*.071]
  tri(p(i),p(i+1),[.382,1.03,.334],i%2?sea:mint,ICE)
 }
 const crown=[[.218,1.053],[.27,1.112],[.325,1.14],[.384,1.165],[.464,1.123],[.535,1.047],[.415,1.013],[.34,1.009]]
 for(let i=0;i<crown.length;i++){
  const p=j=>[...crown[j%8],.344]
  tri(p(i),p(i+1),[.374,1.073,.418],i%2?mint:sea,ICE)
  tri(p(i),p(i+1),[.37,1.075,.271],mint,sea)
 }
 for(const x of [.289,.445]){
  gem(x,1.079,.389,.014,.023,.009,'#130e29',indigo,7)
  star(x-.004,1.086,.399,.006,ICE,4)
 }
 tri([.375,1.134,.42],[.32,1.044,.42],[.421,1.045,.42],pearl,gold)
 hose([[.333,.96,.36,.024],[.29,.933,.402,.014],[.264,.974,.411,.017]],mint,6)
 for(const s of [-1,1])hose([[.266,.966,.408,.007],[.227,.998+s*.011,.419,.006],[.202,1.017,.42,.004]],BRASS,4)
 hose([[.227,.993,.42,.003],[.158,1.096,.416,.004]],gold,4)
 gem(.156,1.09,.416,.047,.039,.028,'#ff91cb','#f50e83',4)
 gem(.265,.976,.424,.016,.016,.009,pearl,COPPER,6)
 gem(.258,.846,.45,.013,.009,.017,'#e9256d',indigo,5)
 // Single fascia, original height and three lamp chambers.
 for(const s of [-1,1])bar(.75*s,1.31,-.46,.055,2.62,.065,INK)
 bar(0,2.4,-.46,1.5,.44,.072,indigo)
 // Crop the approved pack masthead including the flavor line, keeping the artwork at native aspect.
 print.face([-.743,2.237,-.418],[.743,2.237,-.418],[.743,2.563,-.418],[-.743,2.563,-.418],3,56,378,75)
 for(const h of [2.2,2.602,2.66])plate(0,h,-.411,1.56,.036,COPPER,gold)
 bar(0,2.765,-.46,.064,.225,.063,COPPER)
 for(const [x,v,k] of [[-.14,2.93,1],[.14,2.93,2],[0,3.17,0]]){
  gem(x,v,-.44,.154,.151,.129,juice[k],shade[k],9)
  star(x,v,-.306,.11,flesh[k],6,.2)
 }
 S.finish('Chromabyte · cut root and sampler')
 P.finish('Chromabyte · scaled rind, glass and plum foil')
 print.finish('Chromabyte · tricolor chips')
}
// ---- Snack and jam gondola ---------------------------------------------------------------------------------------
export function gondola(F,B){
 const [x,z]=F.P(0,0),S=enamelShop(x,B,z,PI),P=pastry(F,B),G=pastry(F,B),print=preservePrint(F,B),clips=coldCase(F,B)
 const {gem,lathe,hose,star}=S,{quad,tri,bar,plate,relief}=P
 const dark='#201329',wine='#611833',ivory='#fff2b9',aqua='#44fce2',copper='#c65428',gold='#ffbf27'
 const base=.465,mid=.865,high=1.215,top=1.445
 bar(0,.003,0,2.16,.006,.76,'#241638')
 bar(0,.226,0,2,.45,.6,'#461932')
 bar(0,.7,-.27,2,1.4,.06,dark)
 for(let i=-1;i<=1;i++){
  plate(i*.633,.218,.302,.613,.32,'#381537','#9e3753')
  bar(i*.633,.26,.312,.164,.031,.025,COPPER)
  plate(i*.633,.26,.326,.154,.024,copper,ivory)
 }
 for(const s of [-1,1]){
  bar(.975*s,.704,-.219,.05,1.4,.161,'#682442')
  bar(.975*s,.71,.285,.039,1.42,.033,wine)
  G.quad([.975*s,.45,.29],[.975*s,.45,-.165],[.975*s,1.416,-.165],[.975*s,1.416,.29],wine,'#b77989')
  plate(.975*s,.72,.304,.044,1.38,'#471738','#cb6355')
  for(const y of [.045,.85,1.416])bar(.975*s,y,.282,.064,.06,.075,BRASS)
 }
 for(const y of [base,mid,high,top]){
  const r=y===top?1.03:.952,f=y===top?.33:.296
  bar(0,y-.016,0,r*2,.032,2*f,y===top?TEAL:'#ffdd99')
  quad([-r,y+.001,f],[r,y+.001,f],[r,y+.001,-f],[-r,y+.001,-f],y===top?aqua:ivory,y===top?'#16666e':'#844053')
  plate(0,y-.025,f+.001,r*2,.053,y===top?'#0b576d':copper,y===top?aqua:'#ffc755')
  plate(0,y-.006,f+.002,r*2,.011,y===top?ICE:'#fffcd9')
  plate(0,y-.046,f+.002,r*2,.006,y===top?gold:'#68f5df')
  if(y!==top)plate(0,y+.102,-.238,1.9,.204,'#bf4832',dark)
 }
 // Small contact pools, plated ticket holders, and clear fences between vendors.
 function shade(u,y,d,r){
  quad([u-r,y+.002,d+r],[u+r,y+.002,d+r],[u+r,y+.002,d-r],[u-r,y+.002,d-r],'#c37751','#51213c')
 }
 function divider(u,y){
  G.quad([u,y,.27],[u,y,-.146],[u,y+.131,-.146],[u,y+.087,.27],aqua,ICE)
  plate(u,y+.044,.271,.006,.09,aqua,ICE)
 }
 function ticket(u,y,id){
  plate(u,y-.023,.313,.142,.071,copper,gold)
  plate(u,y-.022,.315,.132,.061,ICE,ICE,id)
 }
 for(const [u,id] of [[-.42,24],[.49,28]]){
  clips.decal(id,u,high-.014,.318,.446,.09)
  for(const s of [-1,1])bar(u+s*.21,high-.02,.305,.021,.048,.019,BRASS)
 }
 // Repeated front pairs and small gifts. The turned labels are bent around
 // the glass and the white lightning seals reach over the black screw tops.
 function jar(u,d,r,blue,t,back=false){
  const h=r*(blue?1.75:1.64),y=high+.002
  const c=blue?'#261069':'#fb660b',a=blue?'#4832bf':'#ffbe1f',b=blue?'#130d33':'#b3430a'
  if(back){
   lathe(u,y,d,[[0,r,b],[h*.71,r,a],[h*.81,.76*r,b],[h,.78*r,blue?INK:ivory],[h,0,b]],6)
   return
  }
  shade(u,high,d,r*.88)
  const rings=[[0,.8,b],[.06,.95,blue?'#9973fc':'#ffe588'],[.13,1,c],[.69,1,a],[.76,.96,c],[.815,.77,b],
   [.831,.81,ICE],[.85,.81,blue?dark:'#ff6e44'],[.882,.84,blue?dark:'#fa6647'],[.9,.894,blue?'#040418':ICE],
   [.974,.894,blue?'#1d1733':'#db81a9'],[1,.788,blue?'#45415d':ICE],[1,0,blue?INK:'#ffcf80']]
  lathe(u,y,d,rings.map(([v,w,c])=>[h*v,r*w,c]),10,1,.095)
  const p=(j,v,k=1.033)=>[u+r*k*sin(j-t),y+h*v,d+r*k*cos(j-t)]
  for(let j=-6;j<6;j++){
   const m=j*PI/6,n=m+PI/6
   quad(p(m,.22,1.012),p(n,.22,1.012),p(n,.645,1.012),p(m,.645,1.012),blue?'#e5dafa':'#ff8465',ivory)
  }
  for(let i=-2;i<2;i++){
   const m=i*.5236,n=m+.5236
   print.face(p(m,.22),p(n,.22),p(n,.645),p(m,.645),385+(i+2)*31.5,blue?1:100,31.5,96)
   if(!blue){
    const v=.123+(i+2)*.017
    quad(p(m,v),p(n,v+.017),p(n,v+.056),p(m,v+.039),'#ff8e00','#fff148')
   }else star(...p(m,.105+(i%2)*.019),.008,ivory,4)
  }
  if(blue)print.face(p(-.193,.68),p(.193,.68),p(.193,1.008,.916),p(-.193,1.008,.916),385,201,126,207)
  else{
   hose([p(-.47,.908,.91),p(-.48,.799,1.08),p(.063,.799,1.08),p(.062,.897,.93)].map(q=>[...q,.005]),ICE,4)
   hose([p(-.19,.806,1.06),p(-.15,.691,1.077),p(.1,.662,1.07)].map(q=>[...q,.005]),'#c9ebfc',4)
  }
  tri(p(-1.33,.25,1.052),p(-1.26,.25,1.052),p(-1.19,.704,1.052),ICE,'#e0d5ff')
 }
 for(const [u,r] of [[-.83,.098],[-.609,.102],[-.382,.102],[-.189,.072],[-.037,.068],[.17,.108],[.409,.108],[.631,.087],[.837,.085]]){
  jar(u,-.112,r,u<0,0,true)
  jar(u,.156,r,u<0,u===-.382?.12:.81)
 }
 divider(.042,high)
 // Cartons carry the original C2 foil print and real coils in each window.
 const cartonInk=new T.MeshBasicMaterial({map:colorTexture(quantumCarton),side:T.DoubleSide,alphaTest:.38})
 for(const u of [-.788,-.485]){
  shade(u,mid,.154,.122)
  gondolaCarton(F,P,cartonInk,u,mid,.198,.285,.419)
 }
 ticket(-.562,mid,0);divider(-.347,mid)
 function glass(u,y,d,r,h){
  const point=(i,v,k=1)=>[u+r*k*sin(i*PI/5),y+v,d+r*k*cos(i*PI/5)]
  for(let i=0;i<10;i++){
   G.quad(point(i,0),point(i+1,0),point(i+1,h),point(i,h),i%2?'#bc78e6':'#99c4fc',ICE)
   if(i===9||i===2||i===7)tri(point(i,.015),point(i+.12,.021),point(i,h-.008),ICE,'#9e67f8')
  }
 }
 // Licoria coils inside clear, rolled silver tubes.
 for(let i=0;i<3;i++){
  const u=-.259+.136*i,d=.18
  for(const y of [mid,mid+.247])lathe(u,y,d,[[0,.062,'#4a364a'],[.009,.064,ICE],[.024,.064,'#9991a7'],[.03,0,ICE]],7)
  glass(u,mid+.02,d,.062,.24)
  hose(Array.from({length:28},(_,j)=>[u+.036*cos(j*.98),mid+.036+j*.00746,d+.036*sin(j*.98),.016,j%3?'#fa173a':'#a30935']),'#f00931',4)
  plate(u,mid+.1,.244,.123,.058,ICE,ICE,10,.24)
  lathe(u,mid,-.047,[[0,.062,wine],[.24,.062,'#ca0942'],[.275,.062,ICE],[.275,0,'#9b8992']],6)
 }
 ticket(-.14,mid,1);divider(.088,mid)
 // Current's four pouches sit on their own riser, with Tangy and the
 // original easel on the deck above, behind the little twist-wrap tray.
 bar(.535,.49,.071,.816,.05,.367,BC.deep)
 plate(.535,.498,.258,.81,.022,BC.teal,aqua)
 const current=frame(x+.91,z-.066,PI/2)
 // Keep the original mascot and pouch layout. A six-sided relief suffices
 // for the gel dots and eye highlights at this scale.
 blueberry({...current,put(kind,x,y,z,w,h,l,c,...rest){
  if(kind==='seed')gem(.91-z,y-B,.066-x,l,h,w,c,c,6)
  else current.put(kind,x,y,z,w,h,l,c,...rest)
 }},B-.35)
 for(let i=0;i<3;i++){
  const u=.188+i*.179,c=['#f6542f','#db3bae','#6eaf0b'][i]
  bar(u,mid+.051,.216,.103,.096,.066,c)
  plate(u,mid+.051,.25,.092,.092,c,['#ff9613','#ff7ec9','#b8fc36'][i])
  hose([[4,4],[-4,4],[-4,-4],[4,-4],[4,2],[-2,2],[-2,-2],[2,-2],[2,0],[0,0]].map(([x,y])=>[u+x*.009,mid+.051+y*.009,.253,.004]),ivory,4)
  for(const s of [-1,1])tri([u+s*.05,mid+.051,.221],[u+s*.08,mid+.087,.246],[u+s*.08,mid+.024,.248],'#d8a5ed',ICE)
 }
 G.plate(.37,mid+.043,.269,.558,.083,aqua,ICE)
 // Black cocoa tins, ribbon seals, two botanical sachets and fluted gift packs.
 for(const u of [-.82,-.606,-.392]){
  shade(u,base,.129,.101)
  for(const d of [-.099,.138]){
   lathe(u,base,d,[[0,.081,dark],[.019,.102,'#68213c'],[.065,.102,dark],[.068,.106,'#c41233'],[.103,.106,'#ff4924'],[.106,.103,dark],[.187,.103,'#472545'],[.194,.102,gold],[.219,.096,INK],[.22,0,dark]],8,1,.035)
  }
  plate(u,base+.112,.243,.041,.206,'#ad0936','#ff4d19')
  print.face([u-.081,base+.013,.246],[u+.081,base+.013,.246],[u+.081,base+.058,.246],[u-.081,base+.058,.246],385,415,126,96)
  relief(u-.033,base+.121,.246,.054,.054,.01,'#b60a24',gold,9)
  tri([u-.05,base+.092,.258],[u-.015,base+.092,.258],[u-.037,base+.151,.258],gold,ivory)
  relief(u-.036,base+.138,.26,.029,.016,.006,gold,ivory,6)
  for(const x of [-.013,0,.013])star(u-.036+x,base+.141,.268,.004,wine,4)
 }
 for(const [u,c] of [[-.167,'#0ccabc'],[.007,'#445be9']]){
  for(const d of [.147,-.02]){
   lathe(u,base,d,[[0,.067,INK],[.118,.083,c],[.125,.084,gold],[.14,.082,c],[.194,.031,'#62f9ee'],[.201,.026,'#6738bb'],[.211,0,gold]],8,1,.17)
   for(let j=0;j<8;j++){
    const p=(k,v,r)=>[u+r*sin(k*PI/4),base+v,d+r*cos(k*PI/4)]
    tri(p(j,.12,.084),p(j+1,.12,.084),p(j,.015,.078),j%2?c:'#097694',dark)
   }
   hose([[u,base+.204,d,.006],[u-.027,base+.249,d,.006],[u+.027,base+.249,d,.006],[u,base+.204,d,.006]],gold,4)
  }
  plate(u,base+.118,.236,.148,.061,ICE,ICE,7,.4)
 }
 ticket(-.071,base,1);divider(.103,base)
 for(const [u,c] of [[-.762,'#ee1d64'],[-.445,'#349fac']]){
  bar(u,base+.157,-.213,.155,.305,.048,c)
  plate(u,base+.307,-.185,.156,.025,gold,ivory)
  clips.decal(55,u,.692,-.181,.123,.125)
 }
 // PRESERVE LINE. Pivoted kettles lean out over a common slatted drain.
 bar(0,1.69,-.245,1.94,.483,.031,dark)
 plate(0,1.694,-.228,1.927,.459,'#59243b','#1c1129')
 for(let i=-5;i<=5;i++)plate(i*.17,1.696,-.222,.018,.459,wine,dark)
 bar(-.121,top+.014,.113,1.09,.024,.353,'#402239')
 for(let j=0;j<24;j++)bar(-.634+j*.044,top+.031,.113,.014,.012,.344,'#b68b88')
 const low=top+.038
 function eye(u,y,d,r,dir){
  gem(u,y,d,r,r*1.087,r*.66,ivory,'#56223d',9)
  gem(u+dir*r*.19,y-r*.18,d+r*.573,r*.475,r*.615,r*.26,'#1b1025',dark,8)
  star(u+(dir*.19-.12)*r,y+r*.059,d+r*.85,r*.18,ICE,4)
 }
 function kettle(cool){
  const u=cool?.136:-.581,d=cool?.097:.047,j=u+.196,jd=d+.087
  lathe(j,top+.036,jd,[[0,.125,cool?aqua:'#ff882f'],[.002,0,dark]],10,.92)
  const body=cool?'#433bb4':'#ff8712',edge=cool?'#a785ff':'#ffe764',shadow=cool?'#20124f':'#9c2631'
  const liquid=cool?['#ff53ea','#8f19ff','#37f8ff','#007dbc','#a384ff']:['#ff1852','#ec060c','#ffce13','#ae082c','#ff8121']
  // Bent piston legs, pivots and the brass carrying handle.
  for(const s of [-1,1]){
   const leg=u+s*.079-.033
   if(leg<-.66)lathe(leg,top,d,[[0,.051,dark],[.028,.048,copper],[.033,0,gold]],6)
   const points=[[leg,top+.041,d,.016],[leg+s*.018,top+.133,d,.012],[u+s*.069-.027,top+.197,d,.015],[u,top+.236,d,.024]]
   hose(points,cool?'#b895cc':gold,5)
   for(const [x,y] of points.slice(1,3))gem(x,y,d+.008,.023,.023,.017,gold,copper,6)
   gem(leg,top+.044,d,.04,.016,.042,gold,copper,6)
   if(cool)for(let i=0;i<4;i++)lathe(leg+s*i*.004,top+.064+i*.015,d,[[0,.022,INK],[.006,.022,edge]],6)
  }
  hose([[u-.103,top+.24,d,.013],[u-.202,top+.253,d,.013],[u-.224,top+.354,d,.012],[u-.179,top+.392,d,.012],[u-.091,top+.364,d,.014]],gold,5)
  lathe(u,top,d,cool?
   [[.174,.042,edge,-.027],[.21,.063,shadow,-.021],[.27,.153,body],[.327,.126,edge,.003],[.372,.078,body,-.015],[.383,0,edge]]:
   [[.169,.043,copper,-.021],[.203,.074,shadow,-.04],[.239,.164,body,-.017],[.32,.122,body],[.374,.077,edge,-.034],[.383,0,gold]],8,.81,.046)
  hose([[u+.05,top+.277,d+.013,.057,body],[u+.137,top+.329,d+.058,.032,body],[j-.048,top+.305,jd,.047,edge]],body,8)
  if(cool){
   for(let i=-2;i<=2;i++){
    const x=u+i*.058,y=top+.457-Math.abs(i)*.014
    hose([[u+i*.029,top+.343,d,.007],[x,y,d,.005]],gold,4)
    gem(x,y,d,.019,.026,.009,'#efbb83',copper,7)
   }
   for(let i=-1;i<=1;i++)eye(u+.053*i-.031,top+.305-.012*i,d+.104,.034,1)
  }else{
   lathe(u-.05,top,d,[[.346,.126,copper],[.359,.127,'#f24228'],[.412,.061,'#ffb753'],[.429,.014,gold],[.456,0,ivory]],9,.8)
   for(let i=0;i<9;i++){
    const a=i*tau/9,b=(i+1)*tau/9
    tri([u-.05+.133*cos(a),top+.342,d+.109*sin(a)],[u-.05+.134*cos(b),top+.349,d+.109*sin(b)],[u-.046,top+.423,d],'#da2136','#ffba49')
   }
   gem(u-.046,top+.303,d+.084,.076,.078,.039,ivory,copper,11)
   eye(u-.046,top+.303,d+.12,.058,1)
  }
  // Open glass with a separate mouth, thick foot and a visible level inside.
  glass(j,low,jd,.107,.139)
  lathe(j,low,jd,[[0,.088,shadow],[.006,.107,edge],[.016,.106,ICE],[.019,.097,liquid[3]],[.041,.098,liquid[1]],[.057,.099,liquid[2]],[.064,.098,liquid[3]],[cool?.079:.1,.099,liquid[0]],[cool?.081:.102,0,liquid[2]]],10)
  lathe(j,low,jd,[[.132,.109,edge],[.138,.109,ICE],[.152,.088,edge],[.166,.089,ICE],[.169,.079,ivory],[.151,.078,edge]],10)
  // Twist the bands through the spout and fold the last turn onto the pool.
  const row=(i,k)=>{
   const t=i/13,a=k*PI/4+t*6.1,r=.031+.01*cos(t*7)
   return [j-.048*(1-t)+.036*sin(t*6.1)+r*sin(a),top+.307-.198*t+.023*sin(t*6),jd+r*cos(a)]
  }
  for(let i=0;i<13;i++)for(let k=0;k<8;k++)
   quad(row(i,k),row(i,k+1),row(i+1,k+1),row(i+1,k),liquid[k%4],k%4===1?ivory:liquid[(k+1)%4])
  for(let i=0;i<8;i++)star(j+.077*sin(i*7),low+.031+i*.007,jd+.105,.005+i%3*.003,ivory,4)
  gem(j+.065,low+.199,jd,.012,.02,.012,liquid[2],liquid[1],6)
  star(j-.066,low+.189,jd+.025,.018,ivory,4)
 }
 kettle(false);kettle(true)
 // Stack of copper seals, fill/stop lamps and the sprout holding a raised lid.
 for(let i=0;i<4;i++)lathe(-.87,top+.002+i*.029,.138,[[0,.092,copper],[.019,.099,gold],[.025,.099,ivory],[.029,0,copper]],9)
 for(const u of [-.865,.867]){
  bar(u,top+.175,-.045,.025,.35,.025,gold)
  bar(u,top+.277,-.047,.105,.233,.086,INK)
  for(let i=0;i<3;i++)gem(u,top+.35-i*.073,.003,.032,.033,.017,[u<0?'#70143c':'#ff3434','#ffc31c',u<0?aqua:'#005656'][i],copper,7)
 }
 const v=.635
 for(const s of [-1,1]){
  gem(v+s*.038,top+.024,.148,.036,.024,.037,'#ba8dff','#65248d',6)
  hose([[v,top+.138,.142,.017],[v+s*.082,top+.105,.18,.016],[v+s*.112,top+.196,.15,.013]],'#bc68ff',5)
  hose([[v,top+.218,.112,.008],[v+s*.05,top+.288,.118,.028],[v+s*.119,top+.326,.122,0]],s<0?aqua:'#a4e529',5)
 }
 lathe(v,top+.015,.138,[[0,.046,INK],[.10,.066,'#a45cee'],[.126,.039,'#ffc0ff']],6)
 gem(v,top+.177,.14,.087,.088,.079,'#db86ff','#6b27b8',7)
 for(const s of [-1,1])eye(v-.017+s*.024,top+.182,.209,.022,-1)
 gem(v-.007,top+.141,.215,.014,.017,.005,INK,INK,6)
 hose([[.42,low+.119,.19,.009],[.455,low+.149,.185,.008],[.514,low+.178,.169,.009]],gold,4)
 gem(.479,low+.224,.162,.078,.098,.016,ivory,copper,11)
 gem(.479,low+.224,.179,.066,.086,.009,'#e0c4f9',gold,11)
 // Framed header and brass pivots retained at their original heights.
 bar(0,2.12,-.1,2,.36,.05,'#3a1934')
 for(const y of [2.31,1.93])bar(0,y,-.084,2.06,.029,.067,BRASS)
 F.sign('Snacks and jams',0,B+2.12,-.08,1.66,.28,'#3a1934',W,IVORY)
 clips.decal(62,-.9,2.14,.055,.22,.26)
 for(const s of [-1,1]){
  bar(s*.97,1.78,-.1,.055,.711,.055,dark)
  gem(s*.981,2.12,-.046,.029,.031,.018,ivory,copper,6)
 }
 clips.finish('Preserves · tickets and seals')
 S.finish('Preserves · dual fill and clamp')
 P.finish('Preserves · kettles and stock')
 G.finish('Preserves · hand blown glass',true)
 print.finish('Preserves · paper bands')
}
