// Drifting Terrace: the looped plant in its alcove, the little creatures, pots, the trail map and the lanterns under the deck.
import {cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {PI,FY} from './terrace-palette.mjs'
import {tau} from '../../core/math.mjs'

export function buildTerraceCharacters({local,block,shade,loft,gold,green,tri,sun,gem,ink,quad,chip,sand,line,offset,curl,rod,glow,blade,facet,rose,jade,sign,pendant}){
 // Plant Room #129. A locking foot with brass clasp, painted mountain band on fired clay and glowing amber dew-loops.
 const pot=local([12.35,0,47.1],1.44)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)block(11.5+i*.6,.015,46.45+j*.6,.588,.03,.588,['#cb704d','#aa443a','#df8659'][(i+j)%3])
 shade(pot(0,.032),.74,.62,'#5e2630')
 loft([[.034,.38,'#873733'],[.054,.443,'#ca762c'],[.115,.443,gold],[.138,.416,green],[.28,.537,'#136963'],[.29,.541,'#af3540'],[.471,.517,'#e86240'],[.505,.536,'#ff9256'],[.551,.522,'#e65835'],[.56,.469,'#ff9661'],[.485,.452,'#712932'],[.505,0,'#522939']].map(([y,r,c])=>[pot(0,y),r,r,c]),20)
 // Sculpted triangular brass locking clasp on the camera-facing foot collar.
 {
  const c0=pot(0,.038,.455),cL=pot(-.105,.128,.455),cR=pot(.105,.128,.455),cM=pot(0,.095,.495)
  tri(c0,cL,cM,'#b56522',gold,sun);tri(c0,cM,cR,'#9c501c',sun,gold);tri(cL,cR,cM,gold,sun,'#fff6c8')
  gem(pot(0,.088,.502),.024,.024,.016,ink,5,gold)
 }
 for(let i=0;i<20;i++){
  const p=(j,e)=>pot(.545*cos(j*tau/20),.306+.07*(j%2)+e,.545*sin(j*tau/20))
  quad(p(i,0),p(i+1,0),p(i+1,.038),p(i,.038),'#ffb163','#fff3cd')
  const a=i*2.4,r=.12+.282*randomAt(i)
  chip(pot(cos(a)*r,.512,sin(a)*r),.073,.045,.068,sand[i%6],a)
 }
 for(const [u,h,d,phi,w,v,b,beads] of [[-.08,.974,.005,4.59,.5,.59,.168,true],[.033,1.41,-.052,1.34,.54,.765,.198,true],[.15,.89,.18,1.47,.492,.509,.16,true]]){
  const p=pot(u,h,d)
  line([pot(0,.495),pot(.014,.705),p],.043,'#c9822f',7)
  loft([-.05,.025].map(q=>[offset(p,0,q,0),.068,.068,q>0?sun:gold]),9)
  curl(p,phi,w,v,b,beads)
 }
 const drip=pot(.486,.862,.191)
 rod(pot(.486,.963,.191),drip,.009,gold,.004,3)
 gem(drip,.036,.064,.036,'#ff8511',7,sun)
 // Hoop follows the existing two anchor points. It stays behind the leaves from the east.
 const hoop=local([11.89,0,47.04],.885)
 const arc=Array.from({length:17},(_,i)=>hoop(.95*cos(i*PI/16),1.72+.98*sin(i*PI/16)))
 line([hoop(.95,.18),...arc,hoop(-.95,.18)],.032,'#ffbc40',7)
 const inner=Array.from({length:17},(_,i)=>hoop(.895*cos(i*PI/16),1.72+.913*sin(i*PI/16)))
 line([hoop(.895,.25),...inner,hoop(-.895,.25)],.012,'#d4863b',5)
 for(const i of [0,4,8,12,16])rod(inner[i],arc[i],.016,gold,.024,5)
 for(const i of [6,8,10]){
  const a=i*PI/16,x=.895*cos(a),y=1.72+.913*sin(a),l=i===8?.27:.13
  rod(inner[i],hoop(x,y-l),.006,gold,.004,4)
  gem(hoop(x,y-l),.035,.062,.035,'#ff952a',6,sun)
 }
 for(const i of [2,5,8,11,14])gem(arc[i],.06,.061,.056,'#df8233',6,sun)
 for(const s of [-1,1]){
  shade(hoop(.95*s,.031),.2,.17,'#552330')
  loft([[.03,.132,'#633233'],[.256,.086,'#a85328'],[.264,.099,gold],[.31,.099,sun],[.313,0,gold]].map(([h,r,c])=>[hoop(.95*s,h),r,r,c]),8)
 }
 glow(12.35,FY+.04,47.1,1.1)
 // The first seed. Heads and hands are tilted towards the petal trail.
 function eye(f,u,y,d,r,border='#fcfbd8',pupil=ink,du=0){
  gem(f(u,y,d),r,r*1.08,r*.78,border,8,'#ffffff')
  gem(f(u+du,y+.12*r,d+.54*r),r*.74,r*.9,r*.57,pupil,7,'#313568')
  chip(f(u+du-.21*r,y+.55*r,d+1.05*r),.22*r,.25*r,.21*r,'#fffbea',0,0,true)
 }
 function bean(p,a,r,ears){
  const f=local(p,a),at=(x,y,z=0)=>f(x*r,y*r,z*r)
  shade(at(0,.002),r*1.12,r*.77)
  gem(at(0,1.04),r,r*1.04,r*.91,'#ff9956',10,'#fff0a1')
  for(const s of [-1,1]){
   gem(at(.4*s,.19,.17),.213*r,.207*r,.29*r,'#9d442c',6,'#ed9443')
   eye(f,.375*s*r,1.43*r,.754*r,.246*r)
   line([at(s*.7,.8),at(s*1.14,1.03,.071),at(s*1.19,s>0?1.77:1.18,.182)],.094*r,'#ff9c59')
   gem(at(s*1.19,s>0?1.77:1.18,.182),r*.156,r*.186,r*.142,'#ffd482',5,sun)
   if(ears)blade(at(.18*s,1.87),a+(s===1?0:PI),r*.76,r*(.38+.16*s),r*.25,'#7fc82e','#fcff51',r*.27)
  }
  if(!ears)eye(f,0,1.5*r,.839*r,.217*r)
  gem(at(0,.941,.943),.163*r,.226*r,.074*r,ink,7,'#3b1122')
 }
 bean(pot(.363,.556,.283),1.25,.112,true)
 // Tally Bloom, the petal piper. Bell cape, brass monocles, notched pipe and a bandolier of reeds.
 {
  const f=local([10.45,1.50,50.33],1.72)
  shade(f(0,.004),.304,.156)
  const pear='#c4d753',cape='#832457'
  for(const [u,d] of [[-.143,.046],[.118,.094],[.009,-.12]]){
   rod(f(u,.026,d),f(u,.217,d),.018,pear,.058);gem(f(u,.031,d),.03,.034,.039,ink,5)
  }
  loft([[.099,.087,'#97752a'],[.177,.194,'#e1b649'],[.308,.218,pear],[.502,.118,pear],[.537,.033,sun]].map(([y,r,c])=>[f(0,y),r,r*.88,c]),10)
  rod(f(0,.453),f(-.043,.789),.053,pear,.034)
  for(let i=0;i<12;i++){
   const b=(j,k)=>f(cos(j*tau/12)*(k?.121:.277),k?.556:.347+sin(j*tau/12)*.072+.038*(j%2),k?.124*sin(j*tau/12):.24*sin(j*tau/12)-.091)
   quad(b(i,0),b(i+1,0),b(i+1,1),b(i,1),i%2?'#510f43':cape,'#dc5782')
  }
  loft([[f(0,.488),.092,.092,cape],[f(0,.617),.125,.117,'#da5687'],[f(0,.618),.061,.06,ink]],9)
  for(let j=0;j<12;j++){
   const p=(i,v)=>f(.226*cos(i*tau/12),.284+.099*cos(i*tau/12)+v,.201*sin(i*tau/12))
   quad(p(j,0),p(j+1,0),p(j+1,.075),p(j,.075),'#ffd7ab','#fff4de')
   if(j>0&&j<6)rod(p(j,-.018),p(j,.065),.012,'#ac4a2e',.015)
  }
  gem(f(.014,.503,.139),.042,.046,.052,gold,6,sun)
  const head=(u,h,d)=>f(u-.045,.8+h+.26*u+.21*d,d)
  loft([[f(-.046,.733),.046,.052,pear],[f(-.047,.795),.217,.153,'#d5df63'],[f(-.047,.822),.193,.148,sun],[f(-.047,.845),0,0,sun]],12)
  for(const s of [-1,1]){
   const r=s<0?.085:.048
   gem(head(.091*s,.067,.043),r*1.11,r*1.11,r*.98,'#ad5929',10,'#ffd87e')
   gem(head(.091*s,.075,.064),r,r*.97,r*.965,'#594674',9,'#fff1b7')
   gem(head(.09*s,.075+r*.42,.061+r*.84),.017,.019,.016,'#ffffff',5)
   const hand=s<0?f(.147,.705,.248):f(.374,.63,.059)
   line([f(s*.102,.428,.076),f(s*.227,.485,.164),hand],.033,pear,7)
   gem(hand,.047,.05,.043,'#e8e67c',7,sun)
  }
  gem(head(.028,-.031,.144),.041,.017,.011,ink)
  const pipe=t=>f(.145+t*.176,.7+.373*t,.25)
  rod(pipe(-.17),pipe(1),.013,gold,.01)
  for(let i=1;i<7;i++)gem(pipe(i/7),.014,.009,.014,'#71253c',4)
  for(const [u,h,d] of [[.368,.693,.07],[.478,.779,.077],[.504,.902,.076],[.451,1.017,.124],[.339,1.151,.052],[.128,1.236,.013],[-.036,1.262,.11]]){
   const p=f(u,h,d)
   facet(offset(p,-.068,-.036,0),offset(p,0,.024,-.022),offset(p,.057,.046,.018),offset(p,-.012,-.026,.027),rose,'#ffc7eb')
  }
 }
 // A resting traveller and the three-eyed seedling.
 {
  const f=local([12.34,1.501,50.665],.7),blue='#5472d8',vest='#ff9b15'
  shade(f(0,.006),.31,.213)
  gem(f(.156,.37,-.144),.213,.229,.151,'#814034',7,'#fe944d')
  for(const y of [.3,.487])rod(f(.099,y,-.126),f(.361,y,-.126),.071,'#dc7840',.071,8)
  gem(f(0,.251),.22,.237,.203,blue,9,'#a3b2fb')
  gem(f(0,.353),.209,.184,.198,vest,9,'#ffdd3f')
  gem(f(-.053,.577,.052),.198,.186,.183,blue,9,'#7bc8fb')
  for(const s of [-1,1]){
   eye(f,-.068+.077*s,.61,.202,.051,'#e7fcee',ink,-.011)
   blade(f(-.057,.724,.025),s>0?1.02:3.92,.124,.159,.035,'#12c9dc','#d4ffff',.045)
   const hand=f(s<0?-.356:.078,.212,.324)
   line([f(.165*s,.397,.071),f(.199*s,.285,.171),hand],.056,blue)
   gem(hand,.067,.05,.072,blue,6,'#8fbcff')
   rod(f(.091*s,.109),f(.154*s,.083,.262),.078,blue,.069)
   gem(f(.153*s,.079,.266),.074,.068,.091,'#23214b',6,'#404780')
  }
  gem(f(-.073,.523,.217),.047,.031,.025,ink)
  gem(f(-.082,.507,.231),.022,.012,.017,rose)
  bean([11.894,1.501,50.372],.86,.175,false)
 }
 // Folded ear sails and a little green-handled sample of the same hillside.
 {
  const f=local([10.42,1.003,49.151],1.65),lilac='#d98cde'
  shade(f(0,.003),.264,.109)
  gem(f(0,.146),.125,.171,.111,'#b15b85',7,'#ff918e')
  rod(f(0,.23),f(-.04,.533),.037,lilac,.027)
  gem(f(-.048,.588),.134,.104,.117,lilac,9,'#ffc3e9')
  for(const s of [-1,1]){
   eye(f,-.026+s*.06,.617,.094,.036,'#fff1cf','#1d2448',.007)
   for(let j=0;j<3;j++)facet(f(.05*s-.031,.63),f(.185*s-.05,.681-j*.045,.052),f((.33-.055*j)*s-.05,.63-j*.085,-.046),f(.133*s-.05,.523,.042),'#81398a',j%2?'#ff689f':'#ffbcdd')
   const foot=f(.395+.051*s,-.36,.24+s*.056)
   line([f(0,.067,.049*s),f(.262,.166,.085*s+.068),foot],.045,lilac,6)
   gem(foot,.094,.044,.054,'#652451',6,rose)
   line([f(.084*s,.237),f(.117*s,.134,.119),f(.283,.293,.11*s+.095)],.027,lilac)
  }
  gem(f(-.029,.552,.11),.042,.012,.012,ink)
  gem(f(.3,.324,.083),.122,.053,.095,green,7,gold)
  line([f(.191,.346,.084),f(.235,.478,.084),f(.358,.471,.084),f(.408,.365,.084)],.015,jade)
  gem(f(.318,.39,.129),.06,.041,.05,'#bdee34',5,sun)
 }
 // #141 remains a single study specimen. The open lip faces the guest at the end of the wall.
 {
  const f=local([13,1.469,51.05],.86)
  loft([[0,0,.138],[-.084,.358,.099],[.042,.873,.082],[.124,1.152,.075],[0,1.48,.082]].map(([u,y,r])=>[f(u,y),r,r,ink]),7,.24,['#64303a','#d57038','#ac453c'])
  gem(f(0,1.77),.397,.384,.397,'#ff6e16',12,'#ffb133')
  const lip=(a,r,t)=>f(r*cos(a),1.77+r*sin(a),t)
  for(let j=0;j<12;j++){
   const a=j*PI/6,b=a+PI/6
   tri(lip(a,.228,.388),lip(b,.228,.388),lip(a,0,.403),'#742524',ink,'#341020')
   quad(lip(a,.222,.389),lip(b,.222,.389),lip(b,.197,.46),lip(a,.197,.46),'#80202e','#d24b16')
   if(j%2===0){
    const pts=[lip(a-PI/6,.212,.445),lip(a,.409,.393),lip(b,.212,.445),lip(a,.245,.249)]
    pts.forEach((p,i)=>tri(p,pts[(i+1)%4],lip(a,.264,.528),i%2?'#ef3925':'#a5222b','#ff5a33','#ff9b3a'))
   }
  }
  rod(f(0,1.986,.458),f(0,1.755,.458),.009,gold)
  gem(f(0,1.718,.462),.065,.099,.064,'#ff9b11',8,sun)
  gem(f(0,1.708,.502),.037,.058,.037,sun,6,'#ffffff')
  blade(f(0,2.07),1.12,.396,.199,.118,green,'#aeda3c')
  const post=local([13.466,2.204,50.733],1.06)
  rod([13.466,1.457,50.733],post(0,0),.025,'#69343b')
  block(13.466,2.204,50.733,.961,.222,.063,gold,1.06)
  const [x,y,z]=post(0,0,.035)
  sign('ROOT TO CANOPY',x,FY+y,z,.917,.187,green,1.06,'#ffe1a2')
 }
 // Alternate pleated violet plants, sulphur cushions, blue moss, coral forks, citron domes, star blossoms and terracotta alcove pots.
 function tuft(x,y,z,r,k){
  const p=[x,y,z]
  shade(offset(p,0,.004,0),r*.93,r*.7,'#48263b')
  if(k===2){
   const f=local(p)
   rod(p,f(0,r*1.67),.021,'#ff3858',.034)
   for(const s of [-1,1]){
    line([f(0,r*.69),f(r*s*.456,r*.86),f(r*s*.456,r*1.44)],.028,'#ff4961')
    gem(f(r*s*.456,r*1.445),.034,.042,.034,'#ff8376',5,sun)
   }
  }else for(let i=0;i<(k===0?7:5);i++){
   const a=i*2.4+k,r1=r*(.62+.38*randomAt(i+37*x))
   if(k===0)blade(p,a,r1*.8,r1*(.68+.131*i),r*.243,i%2?'#85266e':'#b94398',i%2?'#ff7fca':'#f88a9b',r*.121)
   else chip(offset(p,r*.51*cos(a),r1*.38,r*.42*sin(a)),r1*.548,r1*.692,r1*.417,k===1?['#d8f136','#a5d615','#eeeb47'][i%3]:['#279dbc','#47dacc','#59c0e6'][i%3],a,.43)
  }
 }
 // Sculptural polygonal citron-lime botanical cushion (echoing the faceted green domes on the sunlit stone ledges).
 function cushion(x,y,z,r){
  const p=[x,y,z]
  shade([x,y+.004,z],r*1.12,r*.92,'#462236')
  loft([[0,r*.98,'#1c6b5a'],[r*.24,r*1.04,'#6eb52c'],[r*.52,r*.76,'#c5e83a'],[r*.68,r*.28,'#eefb68'],[r*.74,0,'#fff8a8']].map(([dy,rad,col])=>[[x,y+dy,z],rad,rad*.92,col]),8,.22,['#2d8a4e','#9fd936','#e2f754','#68b031'])
  for(let i=0;i<6;i++){
   const a=i*PI/3+.25
   blade([x+cos(a)*r*.75,y+.02,z+sin(a)*r*.75],a,r*.55,r*.28,r*.22,'#1e766b','#96e86b',r*.06)
  }
 }
 // Alien 5-petal ivory-gold star blossoms on slender jade stems.
 function starBloom(x,y,z,r){
  shade([x,y+.004,z],r*.85,r*.65,'#482337')
  for(let b=0;b<3;b++){
   const ang=b*2.15+x*3,dist=r*(.28+.24*(b%2)),h=r*(.75+.38*(b===1?1:0))
   const bx=x+cos(ang)*dist,bz=z+sin(ang)*dist
   rod([x,y,z],[bx,y+h,bz],.012,'#349b63',.008,4)
   blade([x,y+.02,z],ang+.5,r*.52,r*.35,r*.14,green,'#8be25d',r*.08)
   const top=[bx,y+h,bz]
   for(let j=0;j<5;j++){
    const a=j*tau/5+b,p1=offset(top,cos(a)*r*.28,r*.06,sin(a)*r*.28)
    const pL=offset(top,cos(a-.45)*r*.12,r*.02,sin(a-.45)*r*.12),pR=offset(top,cos(a+.45)*r*.12,r*.02,sin(a+.45)*r*.12)
    tri(top,pL,p1,'#ffe9a8','#fffdf2','#ffffff');tri(top,p1,pR,'#ffd97d','#ffffff','#fff7dc')
   }
   gem(offset(top,0,r*.05,0),r*.08,r*.08,r*.08,gold,5,sun)
  }
 }
 // Sculpted miniature terracotta nursery pot with cream slip chevron, painted contact shadow and vibrant alien flora.
 function terraPot(x,y,z,r=.10,variant=0){
  const p=[x,y,z]
  shade([x,y+.004,z],r*1.28,r*1.05,'#4c2235')
  loft([[0,r*.68,'#7a312c'],[r*.45,r*.82,green],[r*.55,r*.86,'#b33c38'],[r*1.18,r*1.04,'#e26c44'],[r*1.32,r*1.08,'#ff9a60'],[r*1.36,r*.92,'#5d272d'],[r*1.15,0,'#45212c']].map(([dy,rad,c])=>[[x,y+dy,z],rad,rad,c]),10)
  for(let i=0;i<10;i++){
   const a=i*tau/10,b=(i+1)*tau/10,ry=y+r*(.82+.12*(i%2)),ry2=y+r*(.82+.12*((i+1)%2))
   quad([x+cos(a)*r*.98,ry,z+sin(a)*r*.98],[x+cos(b)*r*.98,ry2,z+sin(b)*r*.98],[x+cos(b)*r*.99,ry2+r*.12,z+sin(b)*r*.99],[x+cos(a)*r*.99,ry+r*.12,z+sin(a)*r*.99],'#ffb66a','#fff3cc')
  }
  const top=[x,y+r*1.25,z]
  if(variant===0){
   rod(top,offset(top,0,r*.9,0),r*.12,jade,r*.08,4)
   blade(offset(top,0,r*.6,0),x*2,r*1.35,r*.95,r*.45,jade,'#d7fa5a',r*.35)
   blade(offset(top,0,r*.4,0),x*2+PI,r*1.15,r*.75,r*.38,'#158c7e','#8bf38d',r*.28)
   gem(offset(top,0,r*1.05,0),r*.22,r*.22,r*.22,'#ff9b24',6,sun)
  }else if(variant===1){
   for(let i=0;i<6;i++)blade(top,i*PI/3+z,r*1.25,r*(.95+.25*(i%2)),r*.42,i%2?'#892872':'#c44aa0',i%2?'#ff84cf':'#ffb3d9',r*.2)
   gem(offset(top,0,r*.3,0),r*.24,r*.3,r*.24,rose,6,sun)
  }else if(variant===2){
   line([top,offset(top,r*.2,r*.8,0),offset(top,-r*.1,r*1.45,0)],r*.09,'#b8682e',4)
   gem(offset(top,-r*.1,r*1.65,0),r*.34,r*.42,r*.34,'#ff8c1e',7,sun)
   chip(offset(top,-r*.1,r*1.72,0),r*.16,r*.2,r*.16,sun,0,0,true)
  }else{
   for(let i=0;i<5;i++){
    const a=i*tau/5
    chip(offset(top,cos(a)*r*.42,r*.35,sin(a)*r*.42),r*.42,r*.55,r*.38,i%2?'#29a9c4':'#57e5d2',a,.35)
   }
   gem(offset(top,0,r*.85,0),r*.24,r*.34,r*.24,'#ff5174',6,'#ffd59b')
  }
 }
 for(const [x,z,y,r,k] of [
  [13.445,48.632,.46,.203,0],[13.384,48.959,.46,.158,3],[13.214,49.102,.46,.167,2],
  [13.483,49.768,.96,.216,1],[13.441,50.109,.96,.174,0],[13.226,49.781,.96,.27,2],
  [12.983,50.598,1.46,.222,0],[13.463,50.99,1.46,.231,0],[13.325,51.473,1.46,.217,3],
  [12.628,51.417,1.46,.211,1],[11.491,51.649,1.46,.151,2],[10.16,50.886,1.46,.187,0],
  [9.951,50.416,1.46,.124,1],[8.303,50.49,1.46,.384,2],[8.14,50.996,1.46,.261,1],
  [7.86,49.963,.96,.225,0],[8.36,49.682,.96,.268,1],[9.766,49.659,.96,.133,3],
  [11.84,50.16,.96,.157,0],[10.64,50.15,.96,.14,3],[11.74,48.46,.46,.169,0],
  [10.193,48.513,.46,.168,3],[9.655,48.56,.46,.149,2],[9.944,49.136,.46,.136,1],
  [13.98,48.16,0,.22,0]
 ])tuft(x,y,z,r,k)
 // Sculptural citron dome cushions & alien white-gold star blossoms across the terraces and foreground plinth.
 for(const [x,y,z,r] of [[13.28,1.00,50.08,.25],[12.56,1.00,49.68,.21],[10.88,1.50,51.48,.22],[10.22,.50,48.72,.18]])cushion(x,y,z,r)
 for(const [x,y,z,r] of [[13.94,0,48.42,.24],[13.96,0,48.80,.18],[13.38,1.00,49.42,.16],[12.78,1.50,50.48,.16],[10.42,0,48.02,.17]])starBloom(x,y,z,r)
 // Terracotta nursery pots tucked into the terrace alcoves + a second curious Pod Guard seed sprite on Tier 0.
 for(const [x,y,z,r,v] of [
  [13.38,.50,48.52,.11,0],[13.18,.50,48.36,.09,2],[9.54,.50,48.38,.10,1],[9.78,.50,48.42,.085,3],
  [13.06,1.00,50.14,.105,1],[12.82,1.00,50.22,.09,0],[10.02,1.00,49.38,.10,2],[12.86,1.50,51.42,.11,3]
 ])terraPot(x,y,z,r,v)
 bean([13.06,.50,48.56],1.18,.095,true)
 // Trail map and backlit specimen window on the existing north face of the ridge screen.
 for(let i=0;i<9;i++){
  const x=6.84+i*.66,h=2.46+.56*sin(i*2.3)
  const p=(u,y,d=0)=>[x+u,y,45.56+d]
  for(const s of [-1,1]){
   const b=s<0?0:.65
   tri(p(.36,h,.15),p(b,0),p(.36,0,.077),'#973a60',ink,'#59204c')
   tri(p(.36,h,.15),p(b,0),p(b,4.14),'#813057','#3f1e44','#451934')
   tri(p(.36,h,.15),p(.36,4.14,.073),p(b,4.14),'#843667','#371b3c','#572049')
  }
  if(i%2===0)block(x+.328,.104,45.694,.495,.041,.058,'#5ffae8',0,true)
 }
 block(10.98,1.285,45.718,2.21,.776,.036,ink)
 quad([9.90,.92,45.742],[12.06,.92,45.742],[12.06,1.66,45.742],[9.90,1.66,45.742],'#6a293c','#ffba4a',.96)
 for(const y of [.9,1.68])block(10.98,y,45.807,2.235,.043,.21,gold)
 for(let i=0;i<5;i++){
  const p=[10.136+.419*i,.948,45.845]
  gem(p,.164,.071,.124,gold)
  rod(p,offset(p,0,.277,0),.013,jade)
  gem(offset(p,0,.31,0),.073,.135,.074,[rose,jade,gold,'#ad51da','#ff7547'][i],7,sun)
  chip(offset(p,0,.34,.06),.026,.038,.024,sun,0,0,true)
  for(const s of [-1,1])line([offset(p,s*.149,0,0),offset(p,s*.149,.39,0),offset(p,s*.089,.487,0),offset(p,0,.514,0)],.013,gold,4)
 }
 line([[11.97,2.09,45.75],[11.46,2.09,45.75],[10.594,2.416,45.75],[11.356,2.716,45.75],[10.681,3.086,45.75]],.018,gold)
 for(let i=0;i<6;i++){
  const x=10.681+.221*sin(i*PI/3)
  gem([x,3.195+.164*cos(i*PI/3),45.751],.051,.068,.041,sun,5)
 }
 // A receding rhythm of hanging lanterns, copper root ceiling inlay tendrils and hanging floral baskets under the deck.
 for(let i=0;i<5;i++){
  const x=11.62-i*1.41,z=46.818+i*.14
  const p=[x,4.703,z]
  rod([x,7.589,z],p,.021,'#bc652e')
  const lower=[x,4.392,z-.887]
  rod([x,7.589,z-.887],lower,.026,'#8e4e33')
  for(let j=0;j<8;j++){
   const v=q=>[x+.411*cos(q*PI/4),4.882,z-.887+.447*sin(q*PI/4)]
   tri(lower,v(j),v(j+1),sun,j%2?'#268979':'#99d498',jade)
  }
  pendant(p,.493+.162*(i%2),i%3===1?0:1)
  // Sweeping copper root tendrils weaving along the underside between adjacent ceiling brackets.
  if(i<4){
   const nx=x-1.41,nz=z+.14
   line([[x,4.89,z-.887],[(x+nx)/2,4.96,z-.42],[nx,4.89,nz-.887]],.024,'#c96c3a',5)
   line([[x,4.89,z-.887],[(x+nx)/2+.15,4.93,z+.05],[nx,4.89,nz]],.018,'#9d4b34',4)
  }
  // Hanging terracotta floral baskets alternating along the ceiling walkway rhythm.
  if(i<3){
   const bx=x-.68,bz=z-.22,by=4.18-.14*(i%2)
   rod([bx,4.95,bz],[bx,by+.22,bz],.014,gold,.012,4)
   loft([[0,.08,gold],[.12,.18,'#b54537'],[.18,.21,'#e67346'],[.20,.16,'#52222c']].map(([dy,rad,c])=>[[bx,by+dy,bz],rad,rad,c]),8)
   for(let k=0;k<5;k++){
    const a=k*tau/5+i
    blade([bx+cos(a)*.14,by+.18,bz+sin(a)*.14],a,.28,-.22,.09,k%2?jade:'#5cb543','#d4f966',.06)
    gem([bx+cos(a)*.13,by+.24,bz+sin(a)*.13],.045,.055,.045,k%2?rose:'#ffad39',5,sun)
   }
  }
 }
 return {eye,bean,tuft,cushion,starBloom,terraPot}
}
