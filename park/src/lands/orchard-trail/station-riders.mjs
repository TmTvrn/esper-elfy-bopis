// Orchard station: the commuters and station attendant on the platform.
import {addScaled} from '../../core/points.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function seatStationRiders({orb,gem,box,lamp,loft,hoop,tri,cream,line,yellow,rod,shade,ink,sub,gold,brass,teal,aqua,mul,leaf}){
 // ---- INDIVIDUALLY CRAFTED ALIEN COMMUTERS & STATION ATTENDANT ----
 function eye(x,y,z,r){
   orb(x,y,z,r,r*1.12,r*.87,'#fff3d7','#a85448','#ffffee',7)
   gem(x-r*.41,y+.004,z-r*.57,r*.79,r*.88,r*.66,'#20162c')
   gem(x-r*.8,y+r*.3,z-r*.96,r*.225,r*.235,r*.202,'#ffffee')
 }
 // 1. Yolk on the window ledge, waving cheerfully to Chrysalis from inside the central pier.
 {
   const x=-7.34,z=58.168
   box(x,13.255,z,.79,.105,.29,'#6c284f')
   lamp(x,13.21,z-.14,.79,.028,.025,'#ffbc3e')
   // Speckled cracked eggshell cup with jagged rim teeth.
   loft(x,z,[[13.31,.124,.104,'#b56442'],[13.397,.204,.148,'#fff0b4'],[13.531,.226,.158,'#fff6cb']],12)
   for(let i=0;i<5;i++)gem(x-.14+i*.07,13.41+.04*(i%2),z-.142,.024,.024,.018,'#c87246')
   const eggs=hoop(x,13.531,z,.226,.158,12)
   eggs.forEach((p,i)=>tri(p,eggs[(i+1)%12],addScaled(p,[0,.048+(i%2)*.044,0]),cream))
   orb(x,13.603,z,.194,.204,.145,'#fc8918','#9a3221','#fff564')
   orb(x-.036,13.806,z-.031,.248,.18,.176,'#fd9c20','#d4511a','#fff488')
   for(const s of [-1,1]){
     eye(x-.11+s*.105,13.844,z-.162+s*.041,.064)
     gem(x-.07+s*.11,13.362,z-.124,.078,.049,.084,'#ff9c17')
     const hand=[x+s*.298,13.728+.152*s,z-.098]
     line([[x+s*.128,13.584,z],[x+s*.238,13.634,z-.057],hand],[.069,.058,.042],yellow)
     gem(...hand,.066,.077,.064,'#ffb21a')
     for(let i=-1;i<=1;i++)rod(hand,addScaled(hand,[.062*i,.088-.021*i*i,-.036]),.018,'#ffc431',5)
   }
   gem(x-.114,13.743,z-.192,.106,.075,.04,'#711d2d')
   gem(x-.122,13.715,z-.216,.066,.029,.025,'#fa4c67')
   line([[x-.041,13.969,z],[x-.085,14.036,z-.032],[x-.192,14.058,z-.019]],[.036,.023,.004],yellow)
 }
 // 2. Chrysalis facing Yolk near doorway 1, in pale celadon seed-shell mantle with amber wing diamonds & laced boots.
 {
   const x=-7.645,z=56.966
   shade(x,12.04,z,.36,.27)
   for(const s of [-1,1]){
     const a=x+s*.083
     line([[a,12.103,z],[a,12.308,z],[a,12.817,z]],[.078,.049,.073],['#2a162c','#2c2130','#52404d','#231928'])
     orb(a,12.122,z+.05,.088,.089,.14,'#281932','#d86416','#46344a')
     // Bright tangerine boot sole accents matching 04.png.
     box(a,12.055,z+.05,.15,.03,.24,'#ff6d1c')
     for(let i=0;i<4;i++)for(const k of [-1,1])rod([a+.044*k,12.27+i*.122,z-.044],[a-.048*k,12.392+i*.122,z-.044],.006,cream,3)
   }
   loft(x,z,[[12.648,.108,.108,'#7f942f'],[12.951,.216,.202,'#b8ce55'],[13.29,.298,.27,['#c7f08c','#9eb960','#7dbb7a','#97c687','#b2d864','#689962','#6c9d5e','#a8be52','#7fbe74','#b3dd80','#d8f2b0','#daefa4']],[13.618,.212,.202,'#c2eeb0'],[13.694,.124,.138,'#5b945f']],12)
   // Luminous golden-amber wing-scale diamond pattern along Chrysalis's translucent celadon wrap.
   for(let r=0;r<4;r++)for(let c=-1;c<=1;c++){
     const ang=-2.55+c*.28+(r%2)*.12
     const py=13.44-r*.135,rad=.285-.028*Math.abs(r-1.5)
     gem(x+rad*cos(ang),py,z+rad*sin(ang),.032,.054,.026,r%2?'#ffad2e':'#f2d868')
   }
   // Beaded golden pip garland sweeping around the seed-shell cloak hem.
   for(let i=0;i<18;i++){
     const t=i*tau/18
     gem(x+.298*cos(t),13.198+.064*sin(t),z+.27*sin(t),.02,.022,.022,'#ffd23d')
   }
   for(let j=0;j<5;j++)gem(x-.282+.019*j,13.424-.101*j,z-.058-.041*j,.042,.063,.032,'#f2d876')
   // Dark charcoal hooded collar with bold tangerine inner lining.
   loft(x,z,[[13.526,.24,.244,'#ffb12b'],[13.557,.252,.252,'#291b32'],[13.74,.172,.202,'#1a1829'],[13.852,.236,.226,'#482938',0,-.079],[13.875,.232,.229,'#ff7c15',0,-.081],[13.904,.222,.212,'#ffbf32',0,-.082]],10)
   loft(x,z,[[13.73,.081,.098,'#517348',-.044,.13],[13.88,.163,.158,'#92be65',-.037,.107],[14.05,.166,.166,'#c4dc77',-.034,.082],[14.165,.069,.071,'#e5fcaf',-.029,.042]],10)
   for(const s of [-1,1]){
     const a=x+s*.128-.073
     orb(a,13.937,z+.158,.067,.092,.084,'#392c2c','#261a27','#775833')
     gem(a-.038,13.985,z+.125,.022,.015,.019,cream)
     line([[x+s*.055,14.111,z+.05],[x+s*.082,14.205,z-.087],[x+s*.135,14.22,z-.24],[x+s*.172,14.122,z-.355],[x+s*.195,13.978,z-.335]],[.023,.022,.018,.013,.005],['#e9ff8f','#c5da74','#719955','#ffffb0'])
   }
 }
 // 3. Indigo three-eyed station attendant in brass-piped plum uniform pointing along platform with green glass paddle.
 {
   const x=-6.505,z=56.387
   shade(x,12.042,z,.36,.24)
   for(const s of [-1,1]){
     const a=x+s*.124
     rod([a,12.108,z],[a,12.395,z],.073,ink)
     orb(a,12.105,z-.028,.108,.069,.142,'#352139','#25182c','#54344f')
     const hand=s<0?[x-.385,12.405,z-.126]:[x+.432,12.812,z-.15]
     const b=[x+s*.315,12.528+s*.098,z-.082]
     line([[x+s*.174,12.632,z],b,hand],[.11,.082,.066],['#491d44','#9a2747','#831b4e','#631e4e'])
     // Golden braided shoulder epaulettes & brass cuff rings.
     gem(x+s*.205,12.67,z,.075,.042,.085,'#ffc53c')
     rod(addScaled(hand,sub(b,hand),.21),addScaled(hand,sub(b,hand),.31),.076,'#f8b32e')
     gem(...hand,.084,.087,.073,'#455abb')
     if(s>0)rod(hand,addScaled(hand,[.118,.06,-.052]),.029,'#7c92f2')
     else{
       const pad=addScaled(hand,[-.098,-.198,-.042])
       rod(hand,pad,.027,gold)
       rod(addScaled(pad,[.024,0,.038]),addScaled(pad,[-.024,0,-.038]),.145,brass,12)
       rod(addScaled(pad,[-.024,0,-.038]),addScaled(pad,[-.031,0,-.05]),.118,'#7cff4a',12)
       gem(...addScaled(pad,[-.046,.028,-.06]),.03,.068,.026,'#dcffa0')
     }
   }
   loft(x,z,[[12.248,.224,.17,'#311631'],[12.283,.236,.174,'#b5394c'],[12.408,.196,.156,'#77173c'],[12.453,.195,.156,gold],[12.63,.234,.154,'#972856'],[12.682,.15,.134,'#ffbe36']],10)
   for(let i=0;i<3;i++)gem(x-.07,12.384+i*.101,z-.154,.024,.024,.018,gold)
   gem(x+.01,12.452,z-.162,.048,.044,.026,'#ffe168')
   rod([x-.182,12.648,z-.115],[x+.17,12.306,z-.162],.024,gold,5)
   orb(x,12.856,z,.268,.215,.206,'#4859b3','#222252','#849eff')
   for(const s of [-1,1])gem(x+s*.252,12.848,z,.114,.064,.086,'#754bcc')
   for(let j=-1;j<=1;j++)eye(x-.047+j*.116,12.888+.04*(1-j*j),z-.172+.03*j*j-.021*j,.065)
   line([[x-.084,12.769,z-.194],[x-.027,12.76,z-.199],[x+.029,12.782,z-.196]],.012,ink,4)
   loft(x,z,[[13.004,.232,.206,ink],[13.049,.265,.258,'#391d3a',0,-.038],[13.063,.26,.254,gold,0,-.041],[13.104,.256,.218,'#b04123'],[13.214,.292,.236,'#ff9f1f'],[13.266,.21,.15,'#ffe166']],12)
   gem(x-.063,13.152,z-.24,.058,.082,.044,'#fff070')
 }
 // 4. Powered-chair cobalt traveler and 5. tall curled-antenna guest alongside the center car pier.
 {
   const x=-.514,z=56.832
   shade(x,12.04,z,.43,.45)
   for(const s of [-1,1]){
     const wheel=(a,b,r,c)=>rod([x+s*a,12.346,z],[x+s*b,12.346,z],r,c,12)
     wheel(.232,.332,.312,ink);wheel(.331,.348,.268,gold);wheel(.348,.364,.236,teal);wheel(.364,.378,.208,aqua);wheel(.378,.384,.186,'#30335f')
     gem(x+s*.39,12.343,z,.038,.086,.086,'#ff8448')
     orb(x+s*.15,12.164,z+.386,.074,.126,.124,ink,ink,'#5e577c')
     box(x+s*.23,12.56,z+.04,.055,.045,.42,'#ffbb3c')
   }
   box(x,12.404,z,.434,.168,.596,mul)
   box(x,12.611,z-.236,.446,.433,.115,'#b34162')
   orb(x,12.706,z,.276,.256,.255,'#174ab3','#161b59','#2594eb')
   // Bright golden travel scarf around the cobalt commuter's neck.
   loft(x,z,[[12.86,.225,.21,'#e67e22'],[12.91,.232,.215,'#ffcf48']],10)
   orb(x,12.976,z+.056,.264,.178,.173,'#1286bf','#232565','#64e4f0')
   for(let j=-1;j<=1;j++)eye(x+j*.126,13.088,z+.036,.06)
   line([[x-.255,12.77,z],[x-.324,12.598,z+.151],[x-.31,12.627,z+.293]],.069,'#1255b0')
   rod([x-.292,12.54,z+.321],[x-.292,12.705,z+.321],.026,gold)
   gem(x-.292,12.725,z+.321,.035,.035,.035,aqua)
 }
 {
   const x=.53,z=57.01
   shade(x,12.04,z,.26,.3)
   for(const s of [-1,1]){
     const a=x+.105*s,b=z+.147*s
     line([[a,12.08,b],[a,12.521,z+.056],[a,12.864,z]],[.046,.061,.043],ink)
     gem(a,12.106,b+.051,.078,.065,.122,gold)
     line([[a,13.386,z],[x+s*.224,13.125,z+.046],[a,13.207,z+.21]],[.065,.05,.045],'#f28791')
     line([[a,13.766,z],[a,13.902,z-.11],[a,13.891,z-.267],[a,13.776,z-.318],[a,13.72,z-.244],[a,13.795,z-.209]],.017,'#ffd5a8',5)
   }
   // Layered petal-hemmed coral & saffron travel robe.
   loft(x,z,[[12.58,.245,.205,'#ffb83d'],[12.654,.246,.215,'#c52663'],[13.18,.116,.112,'#f45e80'],[13.39,.164,.154,'#fabe87']],8)
   rod([x,13.28,z],[x,13.605,z+.036],.058,'#fca4a4')
   orb(x,13.629,z+.059,.158,.188,.164,'#ff8f99','#982065','#ffd8a8')
   eye(x-.111,13.65,z+.131,.05)
   // Small wrapped botanical parcel carried toward the boarding door.
   box(x+.04,13.18,z+.24,.16,.14,.16,'#ffcf66')
   box(x+.04,13.18,z+.24,.17,.03,.17,'#e83f6f')
 }
 // 6. Distant leaf-crested hiker walking east toward the bright sky terrace with a souvenir sprout tucked in their pack.
 {
   const x=8.15,z=55.35
   shade(x,12.04,z,.28,.24)
   for(const s of [-1,1]){
     const lz=z+s*.095,step=s*.11
     line([[x+step,12.08,lz],[x+step*.4,12.44,lz],[x,12.78,lz]],[.052,.058,.055],'#3b2b2e')
     orb(x+step+.04,12.09,lz,.11,.062,.072,'#5e3424','#2c1922','#945430')
     // Arms: left holds a glowing tiny sprout pot; right swings in stride.
     const hand=s>0?[x+.14,12.88,z+.24]:[x-.12,12.72,z-.24]
     line([[x,13.16,z+s*.16],[x+.04*s,12.96,z+s*.24],hand],[.064,.052,.042],'#6b8f38')
     if(s>0){
       rod(hand,addScaled(hand,[.02,.18,.04]),.012,'#a4e64c',4)
       leaf(addScaled(hand,[.02,.12,.03]),addScaled(hand,[.12,.22,.1]),.045,1,.02)
       gem(...addScaled(hand,[.02,.21,.04]),.034,.044,.034,'#e8ff7a')
     }
   }
   // Moss-green explorer tunic & ochre mantle.
   loft(x,z,[[12.66,.21,.22,'#7d5328'],[12.72,.22,.23,'#5c8734'],[13.06,.175,.185,'#89b03c'],[13.25,.14,.15,'#d9952b']],8)
   // Woven terracotta-and-brass explorer backpack with a glowing souvenir sprout tucked inside.
   box(x-.2,12.98,z,.19,.36,.28,'#b55d2c')
   box(x-.22,12.98,z,.21,.05,.29,'#f2b338')
   box(x-.22,13.14,z,.18,.07,.24,'#7a3a22')
   rod([x-.2,13.16,z],[x-.26,13.44,z+.03],.014,'#a9e84a',4)
   for(const s of [-1,1])leaf([x-.23,13.31,z+.015],[x-.3,13.44,z+.03+s*.13],.055,1,.03)
   gem(x-.27,13.46,z+.03,.042,.054,.042,'#fff275')
   // Leaf-crested alien hiker head.
   orb(x+.02,13.42,z,.145,.165,.145,'#98c948','#4a7330','#e9ff8a',8)
   for(let i=0;i<5;i++){
     const t=i*tau/5
     leaf([x+.02,13.52,z],[x+.02+.18*cos(t),13.68+.04*(i%2),z+.18*sin(t)],.062,1,.03)
   }
 }
}
