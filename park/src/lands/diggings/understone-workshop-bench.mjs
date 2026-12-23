// The workshop wall inside the tunnel: ceiling junction box, amber tool wall, work bench with its repair, label plates and the
// counter props on the SD/E end.
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {HOT,AMB,EMB} from './understone-kit.mjs'
import {createShardlings} from './understone-shardlings.mjs'

const PI=Math.PI

export function buildWorkshopBench(cave){
 const {put,groups}=ctx
 const {B,tri,quad,shadowDisc,glowDisc,cycle,join,fan,gold,fire,candy,iron,plane,west,ring,bezel,coupler}=cave
 const {eyes,crawler}=createShardlings(cave)
 // Hexagonal ceiling crystal junction box with dual magenta-and-gold crystal star & corner bolts
 const junction=(u,v,d)=>[-5.32-d,2.687+.246*v-d*.175,57.62-u]
 bezel(junction,.272,.215,.052,.052,gold,6,.085)
 fan(junction(0,0,.027),ring(junction,.23,.178,.023,6),iron,'#5a1d68')
 fan(junction(0,0,.054),cycle(12,(a,i)=>junction((i%2?.088:.185)*cos(a+PI/12),(i%2?.088:.185)*sin(a+PI/12),.036)),candy,'#ff8fff')
 fan(junction(0,0,.072),cycle(12,(a,i)=>junction((i%2?.062:.148)*cos(a),(i%2?.062:.148)*sin(a),.045)),fire,'#fffce0')
 for(let i=0;i<6;i++){
   const a=i*PI/3,ju=.242*cos(a),jv=.19*sin(a)
   fan(junction(ju,jv,.064),ring((u,v,d)=>junction(ju+u,jv+v,d),.022,.018,.052,6),gold,'#fff2a8')
 }
 glowDisc(junction,.36,.30,.075,'#ffba44',.26,'#d83cff',.10,14)
 crawler(west(-5.493,2.556,60.107),.19,-.197)
 eyes(west(-5.252,2.424,61.191),.52,false)
 // Brass-slotted amber tool wall with a fork wrench, jointed pliers, pin hammer,
 // a jeweller's ring gauge and a clamp. Inset shadows sit just behind each tool.
 B(-2.8,1.72,57.02,2.3,1.2,.06,'#211526')
 B(-2.8,1.72,57.061,2.208,1.121,.04,'#d47833',0,0,0,true)
 quad([-3.887,1.182,57.083],[-1.71,1.182,57.083],[-1.71,2.257,57.083],[-3.887,2.257,57.083],'#ab4931','#ffc35d')
 for(let i=0;i<19;i++)for(let j=0;j<9;j++){
   const p=plane(-3.791+i*.11,1.233+j*.119,57.085)
   tri(p(-.009,.008),p(.009,.008),p(0,-.01),'#71352a')
 }
 const tool=(x,y,w,h,c,rz=0)=>{
   B(x-.01,y-.021,57.09,w+.012,h+.01,.009,'#733027',0,0,rz,true)
   B(x,y,57.132,w,h,.062,c,0,0,rz)
 }
 const steel='#a99bb3'
 tool(-2.036,1.681,.068,.632,steel)
 for(const s of [-1,1]){
   tool(-2.036+s*.053,1.948,.1,.093,steel,-s*.71)
   tool(-2.036+s*.096,2.027,.062,.163,steel)
   tool(-2.49+s*.072,1.574,.056,.437,'#df3520',s*.22)
   tool(-2.49+s*.044,1.943,.047,.262,'#5c5067',-s*.23)
   tool(-3.474+s*.079,1.827,.063,.316,'#20162f',s*.184)
   tool(-3.474+s*.117,1.587,.074,.193,'#ffb322',-s*.29)
 }
 tool(-2.49,1.811,.113,.116,steel,.77)
 tool(-2.964,1.714,.058,.636,'#3d2032',.104)
 tool(-2.999,2.036,.308,.096,steel,.104)
 tool(-3.474,1.516,.056,.203,'#fe8423')
 bezel(plane(-3.475,2.109,57.175),.11,.11,.033,0,iron)
 // The old working surface, now fitted out on both long edges.
 B(-2.55,.84,57.4,2.0,.08,.62,'#eba660')
 B(-2.55,.879,57.405,1.924,.008,.548,'#613950')
 for(const x of [-3.45,-1.65])for(const z of [57.18,57.62]){
   B(x,.446,z,.082,.731,.082,'#30213c')
   B(x,.114,z,.132,.064,.124,'#171229')
   B(x,.721,z,.108,.074,.105,'#c16b2d')
 }
 for(let r=0;r<2;r++){
   const y=.26+r*.258
   B(-2.55,y,57.4,1.89,.059,.56,'#402947')
   B(-2.55,y+.119,57.412,1.7,.18,.24,'#18102a')
   for(let j=0;j<7;j++){
     const x=-3.236+j*.229
     B(x,y+.114,57.587,.178,.167,.183,(r?['#bc4ed7','#5ccdcc','#e5a937']:['#f86a22','#b72d35'])[j%(r?3:2)])
     B(x,y+.131,57.687,.092,.055,.019,'#291b36')
   }
 }
 // Alloy anvil and a hot blank under the punch.
 B(-2.102,.962,57.421,.376,.153,.269,'#3c3453')
 B(-2.102,1.064,57.421,.205,.102,.211,steel)
 B(-2.102,1.134,57.421,.413,.071,.224,'#34263e')
 put('stone',-2.102,1.185,57.421,.117,.047,.078,EMB,.04,.2,.11,true)
 // An articulated porcelain service hand under repair in a cobalt vise.
 B(-3.217,.928,57.47,.393,.089,.324,'#242056')
 B(-3.217,1.048,57.47,.247,.184,.215,'#554387')
 for(const z of [57.364,57.57])B(-3.217,1.143,z,.281,.119,.056,steel)
 B(-3.008,1.175,57.474,.403,.122,.161,'#773b27',0,0,.251)
 B(-2.772,1.245,57.476,.205,.176,.241,'#f04925',0,0,.358)
 for(let j=0;j<4;j++){
   const z=57.387+.061*j,h=.032*Math.sin(j)
   B(-2.641,1.307+h,z,.128,.055,.053,'#fff2c0',0,0,.69)
   B(-2.587,1.358+h,z,.043,.044,.052,'#df832a')
   B(-2.539,1.406+h,z,.109,.048,.047,'#fff1dd',0,0,.85)
   B(-2.496,1.452+h,z,.041,.049,.044,'#7fffd6',0,0,.849,true)
 }
 B(-2.711,1.353,57.612,.066,.153,.071,'#f8dba2',0,0,-.34)
 B(-2.855,1.23,57.571,.103,.108,.028,'#ffb617',0,0,.234)
 for(let i=0;i<8;i++)put('stone',-2.096+.286*(randomAt(i)-.5),1.24+.354*randomAt(i+2),57.492+sin(i)*.078,.016,.024,.012,i%3?AMB:HOT,i,.23,.32,true)

 // SD/E keeps its geode stock, bin footprint, and native four-pebble mark.
 // Clip the new drawer bank to the skin, and use the free end for the demo.
 const bronze='#df8431'
 B(-5.209,.554,60.25,.023,.938,1.996,'#241830')
 B(-4.905,.551,59.246,.599,.934,.017,'#382450')
 B(-5.222,1.018,60.25,.052,.079,2.01,'#ffe5ae')
 B(-4.901,1.02,59.242,.608,.078,.023,'#fbd995')
 B(-4.901,1.081,60.799,.565,.024,.895,'#57815b')
 for(let j=0;j<4;j++){
   const z=59.542+j*.472
   for(const y of [.321,.703]){
     B(-5.228,y,z,.021,.345,.438,'#874021')
     B(-5.242,y+.017,z,.021,.297,.42,j%2?'#f59825':'#feaf37')
     B(-5.256,y+.093,z,.015,.078,.225,'#52243a')
     B(-5.272,y+.108,z,.039,.033,.224,'#ffce65',0,0,0,true)
   }
   B(-5.235,.921,z,.042,.019,.328,'#87516b')
 }
 for(const z of [59.298,61.202]){
   B(-5.231,.528,z,.039,.896,.088,'#493466')
   B(-5.231,1.019,z,.074,.11,.096,bronze)
   B(-5.228,.151,z,.089,.131,.126,'#211628')
   for(const y of [.21,.828,1.027])fan([-5.296,y,z],ring(west(-5.278,y,z),.026,.026,0,6),gold,'#fad664')
 }
 for(const y of [.29,.846])B(-4.905,y,59.212,.442,.049,.048,bronze)
 // Thin, shared label atlas for the enamel plate and the two kit headers.
 const labels=document.createElement('canvas');labels.width=512;labels.height=192
 const pen=labels.getContext('2d')
 pen.textAlign='center';pen.textBaseline='middle'
 function letters(t,x,y,size,max,c){
   pen.save();pen.translate(x,y);pen.transform(1,0,-.198,1,0,0)
   pen.font='900 '+size+'px sans-serif'
   pen.lineWidth=8;pen.strokeStyle='#270f29';pen.strokeText(t,0,3,max)
   pen.fillStyle=c;pen.fillText(t,0,0,max);pen.restore()
 }
 letters('UNDERSTONE',256,54,88,475,'#fff0bf')
 letters('BOLT',105,142,80,187,'#ffd336')
 letters('CREW',345,142,80,266,'#ffefaf')
 const texture=new T.CanvasTexture(labels);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 const type=new T.MeshBasicMaterial({map:texture,alphaTest:.32})
 function label(x,y,z,w,h,first){
   const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv
   for(let i=0;i<4;i++)uv.setY(i,(first?.45:0)+uv.getY(i)*(first?.55:.45))
   const decal=new T.Mesh(geo,type)
   decal.position.copy(V(x,y,z));decal.rotation.y=-PI/2;groups.cave0.add(decal)
 }
 // Maker's medallion stays visible over the chamfered plaque.
 const med=west(-4.936,1.99,60.25)
 bezel(med,.286,.286,.026,.014,gold,12,.048)
 B(-4.964,1.737,60.25,.163,.097,.116,'#643342')
 const maker=west(-5.122,1.739,60.25)
 const cut=(w,h,d)=>[[w,h-.071],[w-.089,h],[-w+.089,h],[-w,h-.071],[-w,-h+.071],[-w+.089,-h],[w-.089,-h],[w,-h+.071]].map(([u,v])=>maker(u,v,d))
 const edgePlate=cut(.693,.103,.013),centerPlate=cut(.665,.089,.016)
 join(cut(.693,.103,-.119),edgePlate,iron,gold)
 join(edgePlate,centerPlate,gold,fire)
 fan(maker(0,0,.018),centerPlate,['#47122d','#95293d'],'#611825')
 label(-5.148,1.737,60.25,1.184,.177,true)
 for(const side of [-1,1])fan(maker(.619*side,0,.044),ring(west(-5.147,1.739,60.25-.619*side),.022,.022,0,6),gold,'#ffe69a')
 // Twin Claws. The open knuckles and hex centre read through from the aisle.
 const clawZ=60.598
 for(const s of [-1,1]){
   const z=clawZ+s*.173
   B(-5.022,1.123,z,.215,.061,.118,'#151628')
   B(-5.022,1.184,z,.137,.094,.092,'#3749ab')
   B(-5.028,1.291,z+s*.011,.071,.212,.066,'#ffc122',s*.263,0,0,true)
   B(-5.039,1.448,z-s*.021,.067,.214,.063,'#ffbc1f',-s*.671,0,0,true)
   B(-5.12,1.449,z-s*.071,.112,.168,.036,'#302034',s*.184)
   for(const [h,d] of [[1.199,.154],[1.384,.208],[1.515,.083]]){
     const j=west(-5.084,h,clawZ+s*d)
     bezel(j,.041,.041,.018,.03,iron,6)
     fan(j(0,0,.036),ring(j,.022,.022,.028,6),gold,HOT)
   }
 }
 coupler(west(-5.189,1.351,clawZ),.098)
 // Sulkstone, compactly posed with lichen, a leather tool belt with tucked wrench, and a winding key.
 const rockZ=61.064
 for(const s of [-1,1]){
   put('stone',-5.038,1.154,rockZ+s*.078,.108,.093,.072,'#58445a',.1,.2,.04)
   put('stone',-5.057,1.279,rockZ+s*.138,.079,.097,.051,'#735969',.3,.21,.2)
 }
 put('stone',-4.981,1.359,rockZ,.174,.205,.173,'#86757b',.18,.213,.1)
 put('stone',-5.117,1.318,rockZ,.082,.074,.141,'#735762',.21,-.151,.2)
 for(const side of [-1,1]){
   B(-5.141,1.41,rockZ+side*.058,.024,.039,.092,'#200d23',side*.28)
   B(-5.157,1.409,rockZ+side*.058,.016,.022,.056,'#ffd966',side*.28,0,0,true)
   B(-5.168,1.409,rockZ+side*.043,.011,.02,.012,'#18152a')
 }
 for(let i=0;i<10;i++)put('stone',-5.08+randomAt(i)*.095,1.50+.036*randomAt(i+1),rockZ+.052*(randomAt(i+8)*2-1),.034,.024,.038,i%3?'#97b32a':'#d9c43a',0,i,.32)
 B(-5.113,1.234,rockZ,.082,.061,.274,'#af291a')
 B(-5.162,1.234,rockZ,.033,.049,.07,bronze)
 // Mini silver wrench tucked into Sulkstone's belt pouch
 B(-5.166,1.258,rockZ+.072,.016,.092,.024,'#cfd4e3',.18,0,0)
 B(-5.168,1.305,rockZ+.080,.016,.026,.042,'#eef2ff',.18,0,0)
 B(-5.173,1.21,60.88,.036,.238,.033,bronze)
 bezel(west(-5.192,1.34,60.88),.068,.068,.026,0,gold,8,.038)
 // Cutting-mat grid lines, purple & orange parts sprue trays, brass tool cup (strictly z >= 60.35 on SD/E counter)
 for(let i=0;i<=6;i++){
   const gx=-5.16+i*.085
   quad([gx,1.095,60.37],[gx+.004,1.095,60.37],[gx+.004,1.095,61.22],[gx,1.095,61.22],'#87b58a')
 }
 for(let j=0;j<=8;j++){
   const gz=60.38+j*.102
   quad([-5.16,1.095,gz],[-4.65,1.095,gz],[-4.65,1.095,gz+.004],[-5.16,1.095,gz+.004],'#87b58a')
 }
 // Purple & orange sprue trays + brass screwdriver cup on the cutting mat
 for(const [tx,tz,tc,nc] of [[-5.10,60.75,'#a634de','#e28aff'],[-5.06,60.45,'#ea5c1a','#ffba4a']]){
   B(tx,1.101,tz,.14,.014,.16,tc)
   B(tx,1.109,tz,.118,.006,.138,'#261835')
   for(let i=0;i<2;i++)for(let j=0;j<3;j++)B(tx-.028+i*.056,1.113,tz-.042+j*.042,.034,.012,.026,nc,0,0,0,true)
 }
 const cup=(u,v,d)=>[-5.11+u,1.096+d,60.60+v]
 join(ring(cup,.034,.034,0,8),ring(cup,.040,.040,.076,8),gold,fire)
 fan(cup(0,0,.074),ring(cup,.036,.036,.074,8),iron,'#190f24')
 B(-5.105,1.182,60.594,.010,.085,.010,'#d4d9e8',.22,0,-.18)
 B(-5.118,1.186,60.612,.010,.092,.010,'#e8edf7',-.16,0,.22)
 B(-5.120,1.218,60.616,.016,.028,.016,'#ff6e20',-.16,0,.22)
 // Tabletop contact shadows grounding UNDERSTONE counter props & east workshop tools
 shadowDisc(-5.02,1.096,rockZ,.22,.22,.48)
 shadowDisc(-5.17,1.096,60.88,.08,.08,.40)
 shadowDisc(-5.03,1.096,60.42,.15,.10,.45)
 shadowDisc(-5.03,1.096,60.77,.15,.10,.45)
 shadowDisc(-5.11,1.096,60.60,.06,.06,.42)
 shadowDisc(-2.10,.885,57.42,.26,.19,.50)
 shadowDisc(-3.22,.885,57.47,.26,.22,.50)
 // Small sorted parts on the end ledge.
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)B(-4.749+i*.041,1.105,60.632+j*.049,.032,.021,.037,j?bronze:'#ae4edd')
}
