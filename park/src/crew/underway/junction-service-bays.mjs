// The two service bays of the Spine Street junction: a parked tugger train with its driver on the left, the floor scrubber,
// its technician, a small helper bot and the charge dock on the right.
import {STEEL,COOL,CREAM} from './sectors-and-lanes.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'

export function buildServiceBays(kit){
 const {dark,iron,blue,cobalt,gold,hot,aqua,milk,shade,tau,local,head}=kit
 // 4) LEFT TUGGER TRAIN, COLORFUL FREIGHT CARTS & CHEERFUL ALIEN DRIVER
 //    Tucked cleanly inside dedicated charging bay x in [-47.4, -45.6], z in [30.6, 36.2] (100% clear of tugger lane!)
 {
   const x=-46.12,z=33.10
   const {box,panel,oct,rod,disc,cyl,front,pool,rect,gem}=local(x,z)
   pool(0,.13,0,.74,1.12,'#0d0d25','#36394c')
   const wheels=(h,v,r)=>{for(const s of [-1,1]){
     rod([s*.34,h,v],[s*.545,h,v],r,dark,10)
     rod([s*.545,h,v],[s*.56,h,v],r*.66,STEEL,8)
     rod([s*.56,h,v],[s*.572,h,v],r*.38,cobalt,8)
   }}
   for(const v of [-.57,.52])wheels(.34,v,.22)
   box(0,.44,0,.96,.24,1.62,iron)
   // Sculpted beveled vermilion nose cowl & apron
   panel(oct(0,.74,1.06,.56,.11),.89,.66,'#ff4a26',.10)
   rect(0,.76,.895,.36,.16,cobalt)
   rect(0,.76,.90,.22,.10,gold)
   // Chunky hazard-striped front bumper
   panel(oct(0,.445,1.16,.235,.042),.97,.22,iron,.06)
   for(let i=0;i<4;i++){
     const u=-.51+i*.255
     front([[u,.36],[u+.14,.36],[u+.25,.53],[u+.11,.53]],.976,gold)
   }
   // Bright inset warm rectangular headlamps + side fenders + canopy posts
   for(const s of [-1,1]){
     panel(oct(.32*s,.765,.33,.24,.048),.925,.06,dark)
     front(oct(.32*s,.765,.265,.18,.04),.930,milk)
     front(oct(.32*s,.765,.16,.11,.025),.934,'#fff49e')
     box(.485*s,.70,-.43,.11,.35,.74,'#ff522d')
     box(.495*s,.52,0,.06,.06,1.45,gold)
     for(const v of [-.71,.43]){
       rod([s*.43,.54,v],[s*.43,1.97,v],.030,STEEL,6)
       rod([s*.43,1.80,v],[s*.31,1.94,v],.020,gold,5)
     }
   }
   // Driver seat, glowing cyan dash screen & faceted 10-segment steering wheel
   box(0,.79,-.34,.72,.16,.62,iron);box(0,1.07,-.67,.66,.64,.11,iron)
   rect(0,1.06,.24,.28,.16,aqua)
   rod([0,.86,.38],[0,1.24,.15],.034,dark,6)
   const sw=aroundCircle(10,t=>[.19*cos(t),1.24+.16*sin(t),.15-.06*sin(t)])
   for(let i=0;i<10;i++)rod(sw[i],sw[(i+1)%10],.024,dark,5)
   rod([-.18,1.24,.15],[.18,1.24,.15],.020,STEEL,5)
   // Butter-yellow beveled roof canopy + glowing amber beacon
   panel([[-.62,1.91],[.62,1.91],[.62,1.99],[.42,2.17],[-.42,2.17],[-.62,1.99]],.64,1.56,gold,.08)
   cyl(0,2.18,-.14,.14,.08,dark,10);cyl(0,2.28,-.14,.12,.15,'#ff841d',8,.072)
   gem(0,2.30,-.04,.065,milk,1.1)
   // Two articulated freight wagons with colorful lidded totes, steel grab bars, mustard straps & toy/square decals
   for(let i=0;i<2;i++){
     const v=-1.45-i*1.15
     pool(0,.13,v,.60,.58,dark,'#37384b')
     for(const q of [-.33,.33])wheels(.265,v+q,.142)
     box(0,.425,v,.98,.15,1.02,'#6b458a')
     box(0,.41,v+.58,.10,.09,.31,STEEL)
     for(let j=0;j<=i;j++){
       const h=.705+.435*j,c=[['#19cbb9'],['#eb357c','#ff774b']][i][j]
       box(0,h,v,.84,.38,.94,c);box(0,h+.19,v,.87,.075,.98,shade(c,.24))
       for(const s of [-1,1]){
         box(s*.45,h+.06,v,.055,.045,.42,STEEL)
         box(s*.455,h,v+.28,.05,.415,.075,gold)
         // Destination crate sticker: SPINE blue square + charming smiling green/pink toy icon
         box(s*.43,h-.04,v-.26,.03,.21,.22,CREAM)
         box(s*.45,h-.04,v-.26,.016,.145,.15,j===0&&i===0?'#4fe08c':blue)
         box(s*.458,h-.02,v-.26,.01,.05,.09,j===0&&i===0?dark:COOL)
       }
     }
   }
   // Charging cable tucked cleanly from rear wagon to west charging post
   rod([-.46,.62,-2.87],[-1.05,.74,-2.96],.034,aqua,6)
   // Cheerful Lavender Alien Driver (peopleB) in cobalt jacket, gold patch & saffron lap belt
   const f=local(x,z,0,'peopleB')
   f.oval(.065,1.17,-.33,.295,.42,.22,blue,9)
   f.disc(.20,1.24,-.11,.068,gold,8)
   f.rod([-.15,1.37,-.21],[.26,.98,-.13],.048,gold,6)
   for(const s of [-1,1]){
     f.rod([s*.19+.06,1.27,-.30],[s*.20,1.22,.08],.095,cobalt,6,.070)
     f.oval(s*.19,1.24,.145,.085,.075,.086,'#cf9bff',6)
   }
   head(f,.10,1.60,-.29,.27,'#c486ff',1,0)
 }

 // 5) RIGHT SERVICE BAY: SWEEPVOLT SV-42 FLOOR-SCRUBBER + MINT CREW TECHNICIAN
 //    + CUTE COMPACT YELLOW/NAVY COMPANION SERVICE BOT + WALL CHARGE DOCK
 {
   const x=-36.95,z=24.03,a=-1.27
   const {panel,rod,disc,rect,front,pool,tube,cyl,floor,box,gem}=local(x,z,a,'shellB',.083)
   floor([[-1.32,-.72],[1.04,-.72],[1.04,.70],[-1.32,.70]],.008,'#474663')
   for(const s of [-1,1])floor([[-1.32,s*.73],[1.06,s*.73],[1.06,s*.65],[-1.32,s*.65]],.011,gold)
   // Clean-swept gleaming arc on the floor right in front of the yellow brush deck
   pool(.62,.012,0,.76,.56,'#7a87a8','#474663',14)
   pool(-.14,.014,0,1.18,.67,'#100d22','#474663')
   // Chunky rear wheels with alloy rims
   for(const s of [-1,1]){
     rod([-.214,.226,s*.229],[-.214,.226,s*.408],.215,dark,10)
     rod([-.214,.226,s*.408],[-.214,.226,s*.424],.148,'#8c92a4',10)
     rod([-.214,.226,s*.424],[-.214,.226,s*.448],.096,gold,8)
   }
   // Revolving lemon-yellow bristle deck with 14 angled bristle tufts & steel splash hood
   cyl(.54,.082,0,.47,.132,gold,16,.41)
   for(let i=0;i<14;i++){
     const ang=tau*i/14
     rod([.54+.41*cos(ang),.14,.41*sin(ang)],[.54+.48*cos(ang+.08),.02,.48*sin(ang+.08)],.036,i%2?'#ffe44d':'#e6a818',5)
   }
   cyl(.54,.215,0,.425,.142,'#262c44',14,.395)
   cyl(.54,.295,0,.34,.04,STEEL,12)
   // Deep navy-graphite beveled humpback shell with bold yellow wraparound trim
   panel([[-.425,.39],[.15,.294],[.755,.411],[.765,.625],[.625,.95],[.415,1.10],[-.235,1.175],[-.36,1.085]],.345,.69,'#3a4160',.105)
   tube([[-.25,1.09,.355],[-.13,.66,.355],[.70,.51,.355]],.032,gold,6)
   // Dual push handles, yellow grip sleeves & cyan battery charge bar
   for(const s of [-1,1])tube([[-.25,1.06,s*.22],[-.47,1.24,s*.22],[-.65,1.24,s*.22]],.046,dark,6)
   rod([-.64,1.24,-.25],[-.64,1.24,.25],.046,iron,8)
   rod([-.64,1.24,-.21],[-.64,1.24,-.06],.052,gold,6)
   rod([-.64,1.24,.06],[-.64,1.24,.21],.052,gold,6)
   rect(-.45,1.21,.22,.16,.055,aqua)
   // Ribbed black vacuum hose with collar rings
   tube([[-.33,1.0,.31],[-.53,.82,.31],[-.63,.56,.31],[-.61,.35,.31],[-.43,.31,.31]],.054,dark,7)
   for(let j=0;j<5;j++)disc(-.52-.022*j,.80-.064*j,.368,.040,'#636c82',6,.016)
   // Nested silver & golden enamel SV badge
   const sv=[[.253,.989],[.026,.989],[-.026,.951],[-.034,.857],[.128,.826],[.105,.796],[-.05,.796],[-.078,.739],[.17,.739],[.214,.781],[.22,.864],[.05,.899],[.067,.93],[.225,.93]]
   for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]])front([sv[i],sv[j],sv[13-j],sv[13-i]],.362,COOL)
   front([[.244,.94],[.313,.94],[.348,.811],[.289,.74]],.365,gold)
   front([[.289,.74],[.377,.74],[.558,.94],[.471,.94]],.365,gold)
   // Glowing amber nose headlight & wheel chock
   rect(.68,.58,.358,.15,.07,'#fff37b')
   box(-.505,.091,0,.135,.155,.80,gold)
   // Grounded yellow/navy charging pedestal with lightning badge & coiled aqua lead beside SweepVolt
   box(-.55,.06,-.92,.40,.12,.34,'#242942')
   box(-.55,.64,-.92,.16,1.18,.16,iron)
   box(-.55,1.22,-.92,.36,.46,.18,'#2b3352')
   rect(-.55,1.22,-.82,.22,.28,gold)
   front([[-.52,1.32],[-.61,1.21],[-.54,1.21],[-.58,1.11],[-.48,1.23],[-.55,1.23]],-.81,dark)
   tube([[-.55,.99,-.88],[-.68,.78,-.82],[-.50,.66,-.76],[-.64,.52,-.70],[-.48,.48,-.45]],.026,aqua,6)
   // Mint-Green Crew Technician with coral-tipped head fins, plum overalls & orange safety yoke (peopleB)
   const f=local(x,z,a,'peopleB',.083)
   for(const s of [-1,1]){
     const u=-.965+s*.155
     f.oval(u,.14,s*.172,.225,.142,.125,dark,8)
     f.box(u,.04,s*.172,.38,.045,.20,gold)
     f.rod([u-.046,.215,s*.172],[-.992,.936,s*.145],.130,'#9a4477',7,.156)
     f.cyl(u-.034,.37,s*.172,.148,.098,'#ee7aa4',8)
   }
   f.rod([-.999,.80,0],[-.762,1.405,0],.252,'#96376f',9,.228)
   f.rod([-.822,1.255,0],[-.772,1.396,0],.248,hot,8)
   f.disc(-.77,1.28,.24,.062,gold,7)
   for(const s of [-1,1]){
     f.rod([-.82,1.33,s*.172],[-.659,1.225,s*.23],.104,cobalt,6,.080)
     f.oval(-.624,1.26,s*.23,.090,.074,.076,'#80ffd6',6)
   }
   head(f,-.653,1.615,.017,.284,'#66e7c7',1,1)
 }
 // Cute compact yellow/navy companion floor-care/tool-caddy service bot parked cleanly in the right bay apron
 {
   const {panel,oct,cyl,rod,disc,rect,pool,gem}=local(-34.15,23.25,-.58,'shellB',.083)
   pool(0,.01,0,.58,.48,'#100d22','#474663',10)
   // Stubby wheel pods & navy lower chassis skirt
   for(const s of [-1,1]){
     rod([s*.28,.12,-.04],[s*.38,.12,-.04],.115,dark,8)
     rod([s*.38,.12,-.04],[s*.395,.12,-.04],.065,gold,6)
   }
   cyl(0,.10,.14,.28,.09,gold,12,.25)
   panel(oct(0,.28,.66,.26,.08),.28,.56,'#24325e',.08)
   // Cheerful rounded yellow dome body + dark visor screen with two glowing cyan LED eyes & smile
   panel(oct(0,.56,.62,.36,.12),.26,.50,gold,.10)
   panel(oct(0,.57,.44,.22,.06),.28,.05,dark,.05)
   for(const s of [-1,1])disc(s*.11,.60,.286,.048,aqua,8)
   rect(0,.51,.286,.14,.024,'#7effdf')
   // Top blinking beacon antenna + tidy rear tool pocket with a mini cyan spray bottle
   rod([0,.74,-.04],[0,.92,-.04],.018,STEEL,5)
   gem(0,.95,-.04,.045,'#ff7f38')
   cyl(-.12,.79,-.16,.05,.14,'#39c6cb',6)
   cyl(.11,.80,-.16,.04,.16,hot,6)
 }
}
