// Front walk: the travellers heading for the doors.
import {cos,sin,ctx} from '../core/scene-context.mjs'
import {addScaled} from '../core/points.mjs'
import {pi,gold,honey,light,bronze,ink,teal,mint,pearl,mid,up,seams} from './front-walk-palette.mjs'

export function buildArrivingTravellers({shade,pipe,oval,lathe,tone,blade,jewel,cutBox,eye,engine,parcel,tri,flush,softShadows}){
 // Shopbound travellers. A common articulated boot and flared tunic block gets a different cut, face and crest for each guest.
 function coat(x,z,r,c,hem,dir=-1){
   const p=(a,b,v=0)=>[x+a*r,.018+b*r,z+r*v]
   shade(x,z,.51*r,.38*r,.018,.65)
   shade(x-.41*r,z-.088*r,1.03*r,.28*r,.016,.53)
   for(const s of seams){
     const a=s*.128,v=s*.088
     pipe([p(a,.32),p(a,.16,v),p(a,.069,v)],.053*r,ink)
     oval(p(a+dir*.037,.059,v),.124*r,.064*r,.077*r,'#332136','#532c45',7)
     shade(x+a*r,z+v*r,.16*r,.113*r,.018,.78)
   }
   lathe(p(0,0),[[.175*r,0,0,ink],[.195*r,.334*r,.268*r,hem],[.235*r,.335*r,.27*r,c],[.59*r,.2*r,.193*r,c],[.8*r,.234*r,.217*r,tone(c,1.3)],[.9*r,0,0,hem]],10)
   return p
 }
 function cape(p,r,n,c,l,dir=-1){
   // Overlapping, individually folded mantle petals curl back behind the shoulders.
   for(let i=0;i<n;i++){
     const a=-1.26+i*2.53/(n-1),u=-dir*cos(a),v=sin(a)
     const root=p(.108*u,.86,.114*v),end=p(.615*u,.29+.15*cos(a*2)-.075*(i%2),.46*v)
     const w=[-.147*r*v,0,.15*r*u],bend=[u*.079*r,.057*r,v*.093*r]
     blade(root,end,w,c,l,bend)
     pipe([addScaled(mid(root,end,.42),addScaled(bend,w)),end,addScaled(mid(root,end,.42),addScaled(bend,w,-1))],.0088*r,l,3)
   }
 }
 // Violet companion with a long split crest, gold-dipped saffron capelet, magenta notched cloak and ticket satchel.
 {
   const r=1.38,p=coat(4.91,-31.06,r,'#9c245d','#ff9a4e')
   cape(p,r,7,'#a6225c','#ffbe47')
   // Gold diamond hem embroidery along the trailing magenta cloak panels.
   for(let i=0;i<5;i++){
     const a=-1.1+i*.55,u=cos(a),v=sin(a)
     jewel(p(.46*u,.36+.04*(i%2),.36*v),.032,honey)
   }
   // Layered saffron-orange scalloped shoulder capelet with bright gold edging.
   for(let i=0;i<7;i++){
     const a=-1.61+i*.52,u=cos(a),v=sin(a)
     blade(p(.047*u,.875,.082*v),p(.49*u,.532+.06*sin(i*9),.38*v),[-.15*r*v,0,.15*r*u],'#f48622','#ffe66a',[u*.06,.138,v*.095])
   }
   // Left & right arms, cross-body brass strap and ticket satchel with turquoise clasp & peeking ticket.
   const arms=[p(-.118,.774,-.124),p(-.214,.53,-.211),p(-.255,.43,-.22)]
   pipe(arms,.062*r,'#db485e',7)
   oval(arms[2],.091,.132,.079,'#9760bb','#ff9cb1')
   pipe([p(.11,.76,.14),p(.17,.54,.19),p(.19,.44,.18)],.054*r,'#b32f62',6)
   oval(p(.19,.42,.18),.08,.11,.075,'#9760bb','#e8a3f0')
   pipe([p(-.116,.801,-.18),p(-.1,.612,-.213),p(-.052,.493,-.26)],.013*r,honey)
   cutBox(p(-.047,.41,-.279),.245,.265,.098,gold)
   cutBox(p(-.047,.446,-.294),.234,.092,.11,'#7d3752')
   cutBox(p(-.02,.485,-.26),.11,.08,.025,pearl)
   jewel(p(-.047,.428,-.35),.044,mint)
   oval(p(-.057,1,0),.385,.355,.315,'#ac6ccc','#ea9ef8',12)
   // Sculptural 6-blade swept-back lavender leaf crest with orchid highlights.
   for(let j=0;j<6;j++){
     const tip=p(.54+.09*sin(j*1.8),1.32-.085*j,.12-.045*j)
     blade(p(-.216,1.09-.02*j,-.032*j),tip,[.012,.088,-.084],j%2?'#b45cd9':'#d47ad8','#ffd0f6',[.042,.108,-.085])
   }
   oval(p(-.302,1.031,-.053),.103,.143,.11,'#ffb552',light)
   eye(p(-.328,1.043,-.086),.094)
   pipe([p(-.32,.963,-.099),p(-.29,.948,-.137),p(-.267,.966,-.158)],.009,ink)
   for(let j=0;j<3;j++)jewel(p(-.192+j*.031,.98,-.209),.017,'#ffdaad')
 }
 // Excited mint-green companion pointing up at the express while holding the matching turquoise finned toy.
 {
   const r=.869,p=coat(4.014,-30.88,r,'#902657','#ef4c66')
   // Teal collar scarf & brass tunic buttons.
   lathe(p(0,0),[[.76*r,.24*r,.22*r,teal],[.85*r,.25*r,.23*r,mint],[.9*r,.18*r,.17*r,teal]],9)
   for(let k=0;k<2;k++)jewel(p(-.14,.62-.12*k,-.21),.022,honey)
   oval(p(-.034,1.013),.317,.251,.243,'#55d4a4','#c4ff94',11)
   for(const s of seams){
     const stalk=[p(.158*s,1.18),p(.206*s,1.31),p(.222*s,1.45),p(.295*s,1.53)]
     pipe(stalk,.02,honey)
     jewel(stalk[3],.056,'#ffaa3e')
   }
   eye(p(-.322,1.105,-.127),.074)
   oval(p(-.298,.963,-.143),.039,.031,.028,'#ad3543','#fb6678',6)
   const arm=[p(-.14,.763,.05),p(-.413,.899,.052),p(-.595,1.095,.026)]
   pipe(arm,.05,teal,6)
   oval(arm[2],.064,.052,.056,'#39d198','#cdff91',7)
   pipe([arm[2],p(-.705,1.22,.023)],.025,'#91ed8e')
   jewel(p(-.705,1.22,.023),.028,mint)
   pipe([p(.169,.754,-.035),p(.31,.594,-.179),p(.26,.528,-.295)],.047,teal)
   engine(...p(-.086,.558,-.275),.54,teal)
   oval(p(.208,.49,-.351),.072,.046,.058,'#57ceb1',mint)
 }
 // Coral alien courier in an embroidered royal-blue bell coat pushing a glowing brass hover basket of parcels.
 {
   const r=1.138,p=coat(-1.135,-28.89,r,'#3848bc','#fecc49',1)
   cape(p,r,6,'#2d42ad',honey,1)
   // Bold gold scallop-and-dot hem medallions along the blue bell cloak (signature motif from 01.png).
   for(let i=0;i<5;i++){
     const a=-1.05+i*.52,u=-cos(a),v=sin(a)
     const hemPt=p(.52*u,.36,.38*v)
     jewel(hemPt,.042,honey)
     pipe([addScaled(hemPt,[-.06,-.03,0]),addScaled(hemPt,[0,.05,0]),addScaled(hemPt,[.06,-.03,0])],.012,light,3)
   }
   oval(p(.054,1),.297,.283,.271,'#ff6967','#ffc085',10)
   for(let j=0;j<3;j++)
     blade(p(.083,1.08-.047*j,-.094),p(-.57+.062*j,1.225-.112*j,-.036),[0,.108,.012],'#ed535c','#ffc48a',[0,.07,-.065])
   eye(p(.27,1.025,-.099),.086)
   // Both arms gripping the brass hover-basket push bar.
   for(const dz of [-.103,.08]){
     pipe([p(.133,.747,dz),p(.28,.577,dz*1.2),p(.37,.664,dz*.9)],.048,'#89467b')
     oval(p(.375,.66,dz*.9),.072,.062,.058,'#e65c6b','#ffac74')
   }
   pipe([p(.33,.67,-.113),p(.469,.67,-.109),p(.483,.257,-.09)],.024,honey)
   pipe([p(.33,.67,.075),p(.469,.67,.075),p(.483,.257,.065)],.022,honey)
   const q=p(.753,0)
   shade(q[0],q[2],.6,.31,.018,.78)
   // Luminous cyan-white hover repulsor glow pool beneath the floating brass basket.
   shade(q[0],q[2],.4,.22,.02,.65,mint)
   lathe(q,[[.05,0,0,pearl],[.085,.19,.14,mint],[.125,.24,.17,teal],[.172,.29,.185,bronze],[.307,.37,.24,gold],[.372,.375,.238,honey],[.385,0,0,ink]],11)
   // Lower turquoise chevron-wrapped parcel & upper lavender star-emblem parcel.
   parcel(addScaled(q,up,.49),.445,teal)
   const topBox=addScaled(q,up,.765)
   parcel(topBox,.31,'#ab56bf')
   // Crisp 4-point golden star emblem on the upper lavender parcel face.
   for(const [dx,dy] of [[0,.09],[0,-.09],[.09,0],[-.09,0]])
     tri(addScaled(topBox,[0,0,-.125]),addScaled(topBox,[dx,dy,-.128]),addScaled(topBox,[dy*.35,-dx*.35,-.128]),light,honey,pearl)
   for(let i=0;i<5;i++)jewel(addScaled(q,[.352*cos(pi*i/4),.302,-.225*sin(pi*i/4)]),.026,honey)
 }
 // Right pickup kiosk shopper (plum cloak + conical saffron hat) & small companion receiving a parcel.
 {
   const r=1.06,p=coat(8.42,-19.15,r,'#96367a','#f49a4e',1)
   cape(p,r,5,'#872e71',honey,1)
   oval(p(.02,.98),.25,.23,.23,'#efb1d8','#ffe4f5',8)
   lathe(p(.02,1.12),[[0,.44,.44,gold],[.06,.38,.38,honey],[.22,0,0,light]],9)
   pipe([p(.12,.72,.08),p(.28,.65,.22),p(.36,.72,.34)],.046,'#b3458b')
   // Small straw-hatted traveler pausing right beside the pickup shopper.
   const r2=.76,p2=coat(7.52,-19.45,r2,'#3c609c','#f8c254',1)
   oval(p2(0,.98),.21,.19,.19,'#7ef2d4','#d4ffef',7)
   lathe(p2(0,1.08),[[0,.46,.46,honey],[.05,.39,.39,light],[.19,0,0,gold]],9)
 }
 // Plump teal-green dome-shelled alien & varied promenade walkers heading into the glowing arch.
 {
   const r=1.25,p=coat(-4.39,-14,r,'#1e8c7f','#f6ca4e',-1)
   oval(p(0,.54),.46*r,.44*r,.38*r,'#238f82','#52e3c8',10)
   for(let k=-1;k<=1;k++)jewel(p(k*.16,.54+.08*(k===0?1:0),-.34),.062,honey)
   oval(p(0,1.02),.24*r,.22*r,.21*r,'#4cf2c6','#beffeb',8)
   for(const s of seams){
     pipe([p(s*.26,.62),p(s*.36,.44,-.04)],.052*r,'#229182')
     jewel(p(s*.36,.41,-.04),.065*r,'#5bf7ce')
   }
 }
 for(const [i,[x,z,r,c,face]] of [
   [3.2,-16.78,1.07,'#7f3b9c','#edafeb'],
   [4.26,-16.1,1.29,'#265486','#ef805c'],[-2,-9.63,.92,'#d25363','#baf560'],
   [1.38,-10.54,1.21,'#334789','#f69276'],[2.35,-9.82,.83,'#3c9b99','#8ffadb'],
   [6.18,-19.79,.86,'#ad4271','#c4f29e'],[-5.42,-19.45,1.13,'#713888','#ffcc94'],
   [-1.15,-12.8,.95,'#6443a6','#7ef5dc']
 ].entries()){
   const p=coat(x,z,r,c,honey,i%2?1:-1)
   const w=(.207+.049*cos(i*7))*r
   oval(p(0,.979),w,.223*r,.208*r,face,tone(face,1.34),7)
   for(const s of seams){
     pipe([p(s*.16,.716),p(s*.26,.545),p(s*.282,.45,.034)],.044*r,c)
     jewel(p(s*.282,.421,.034),.062*r,face)
     if(i%3===0)blade(p(.055*s,1.11),p(.32*s,1.42),[0,.08,0],c,honey)
     else if(i%3===1)jewel(p(.142*s,1.161),.084*r,honey)
     else blade(p(0,1.097),p(.46*s,1.129,-.041),[0,0,.3*r],honey,light,[0,.104,-.02])
   }
   if(i%2===0)for(let k=0;k<3;k++)jewel(p((k-1)*.113,.484+.073*(k%2),-.232),.037*r,honey)
   else cape(p,r,4,c,honey,i%2?1:-1)
   if(i===1)parcel(p(.35,.48,-.08),.28,'#f2638a')
 }
 const people=ctx.group('peopleSite')
 flush(people,'Under the express · travellers')
 softShadows(people)
}
