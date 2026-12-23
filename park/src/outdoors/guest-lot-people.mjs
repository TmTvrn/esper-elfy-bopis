// The families, commuters, travellers and luggage in the guest lot.
import {bronze,sides,gold,cream,tau,shift,dark,ink,violet,steel,pewter,gun,rig} from './guest-car-models.mjs'
import {cos,sin} from '../core/scene-context.mjs'

export function suitcase(f,x,y,z,s=1){
 const {hull,rod,line,jewel}=f,P=(u,h,d)=>[x+u*s,y+h*s,z+d*s]
 hull([[y,x,.184*s,.334*s,'#8d2040',z],[y+.049*s,x,.222*s,.372*s,'#d6454d',z],
   [y+.394*s,x,.222*s,.372*s,'#ff7652',z],[y+.448*s,x,.166*s,.322*s,'#ffb280',z]])
 line([P(0,.435,-.125),P(0,.538,-.102),P(0,.538,.102),P(0,.435,.125)],.023*s,bronze,5)
 for(const t of sides){
   // Leather luggage straps + golden buckles + chamfered brass corner bumpers.
   line([P(-.194,.026,t*.236),P(-.182,.448,t*.236),P(.182,.448,t*.236),P(.218,.032,t*.236)],.02*s,'#7e2436',4)
   jewel(P(.212,.22,t*.236),.022*s,.034*s,.028*s,gold,cream,4)
   jewel(P(0,.325,t*.374),.044*s,.072*s,.024*s,gold,cream,5)
   for(const h of [.06,.41])jewel(P(.19,h,t*.34),.034*s,.038*s,.038*s,bronze,gold,4)
 }
 // Blue-and-gold wheel-and-star luggage medallion.
 jewel(P(.224,.278,0),.022*s,.116*s,.112*s,'#195e82','#3792d6',8)
 jewel(P(.236,.278,0),.016*s,.084*s,.082*s,gold,cream,8)
 for(let i=0;i<8;i++){
   const a=i*tau/8,len=(i%2?.068:.104)*s
   rod(P(.246,.278,0),P(.246,.278+len*cos(a),len*sin(a)),.024*s,i%2?gold:cream,.002*s,4)
 }
}
// Fin tips, cheek spots and the little forehead gem run in the family.
export function traveller(f,p,s,a,magenta=false,joy=false){
 const {turn,jewel,rod,line}=f,sea=magenta?'#dc489c':'#38dcd0',mint=magenta?'#ff9ce4':'#a6fff3',deep=magenta?'#8a2368':'#20788c'
 const P=(u,y,v)=>shift(p,(u*cos(a)+v*sin(a))*s,y*s,(u*sin(a)-v*cos(a))*s)
 turn(p,[[-.268,0,deep],[-.212,.192,sea],[-.069,.298,sea],[.092,.268,mint],[.234,.152,mint],[.252,0,'#e8fffb']].map(([h,r,c])=>[h*s,r*s,c]),10)
 for(const t of sides){
   const q=P(.244,-.028,t*.126)
   turn(q,[[-.098*s,0,dark],[0,.08*s,ink],[.088*s,0,'#2b1236']],8)
   // Bright double specular catchlights for lively GameCube character eyes.
   jewel(P(.306,.008,t*.122),.021*s,.024*s,.023*s,'#ffffff','#ffffff',5)
   jewel(P(.296,-.042,t*.148),.011*s,.012*s,.012*s,'#aef8ff','#ffffff',4)
   jewel(P(.211,-.112,t*.174),.028*s,.022*s,.026*s,'#ff8d96','#ffc4ca',5)
 }
 jewel(P(.256,.108,0),.032*s,.032*s,.032*s,deep,'#7efaf0',5)
 for(const i of [-1,0,1]){
   const b=P(-.055,.136-.048*Math.abs(i),i*.146),q=P(-.242,.406-.138*Math.abs(i),i*.314),r=P(-.382,.494-.152*Math.abs(i),i*.38)
   rod(b,q,.11*s,sea,.076*s,7);rod(q,r,.076*s,'#ff7f24',.008*s,7)
   jewel(q,.052*s,.052*s,.052*s,'#ffa93a','#ffe58f',5)
 }
 if(joy){
   jewel(P(.236,-.156,0),.032*s,.048*s,.056*s,'#2b0d24','#59183e',6)
   jewel(P(.246,-.174,0),.018*s,.022*s,.034*s,'#ff7688','#ffb2ba',5)
 }
 line([P(.239,-.134,-.064),P(.22,-.174,0),P(.239,-.134,.064)],.013*s,dark,4)
}
export function family(f){
 const {rod,line,hull,jewel,turn,pool}=f
 const robe='#75225e',silk='#c94c8a',mint='#42e0d2'
 // Parent leans into the back tray. The outside hand holds the latch and the other takes the handle.
 pool(-2.238,-.941,.44,.38,dark,'#50425a')
 for(const t of sides){
   rod([-2.199,.155,-.94+t*.157],[-2.18,.901,-.94+t*.14],.096,violet,.125)
   jewel([-2.137,.173,-.94+t*.157],.189,.108,.125,dark,robe)
 }
 // Cropped plum travel mantle with gold hem, flared collar, golden clasp and leather satchel.
 hull([[.618,-2.225,.29,.308,'#391536',-.941],[.68,-2.22,.298,.314,gold,-.941],[1.158,-2.191,.208,.216,robe,-.944],[1.527,-2.129,.226,.24,silk,-.941]])
 hull([[1.378,-2.124,.272,.334,robe,-.942],[1.42,-2.122,.278,.34,gold,-.942],[1.628,-2.112,.178,.194,'#c24476',-.94]])
 jewel([-1.955,1.53,-.94],.042,.058,.052,gold,cream,6)
 line([[-2.299,.967,-1.172],[-2.014,1.193,-1.131],[-1.887,1.403,-1.099],[-1.916,1.57,-.942]],.031,gold)
 hull([[.786,-2.297,.16,.096,'#8d421e',-1.215],[1.032,-2.297,.165,.102,'#de9634',-1.215],[1.088,-2.297,.152,.094,'#ffcf60',-1.215]])
 jewel([-2.297,.955,-1.318],.032,.038,.02,gold,cream,5)
 traveller(f,[-2.043,1.847,-.944],1.06,-.35)
 suitcase(f,-1.517,1.205,-.641)
 for(const t of sides){
   const elbow=t<0?[-1.959,1.217,-1.209]:[-1.915,1.626,-.568]
   const hand=t<0?[-1.517,1.542,-1.021]:[-1.517,1.745,-.641]
   rod([-2.136,1.45,-.942+t*.197],elbow,.13,robe,.116)
   rod(elbow,hand,.116,silk,.064)
   // Gold sleeve cuff + sculpted turquoise scout hand.
   rod(shift(hand,(elbow[0]-hand[0])*.2,(elbow[1]-hand[1])*.2,(elbow[2]-hand[2])*.2),shift(hand,(elbow[0]-hand[0])*.08,(elbow[1]-hand[1])*.08,(elbow[2]-hand[2])*.08),.074,gold,.072,6)
   jewel(hand,.092,.076,.078,mint,'#b4fff4')
   const a=t<0?-1.033:.696
   line([[-1.626,1.198,a],[-1.626,1.394,a],[-1.049,1.394,a],[-1.049,1.198,a]],.023,'#b6c8e0',5)
   for(const x of [-1.626,-1.049])rod([x,1.198,a],[x,1.198,.53*t],.022,steel)
   rod([-1.346,1.199,a],[-1.346,1.394,a],.019,steel)
 }
 // Complete rear tailgate chrome gallery rail + slatted deck bars enclosing the cargo tray.
 line([[-1.626,1.394,-1.033],[-1.626,1.394,.696]],.022,'#b6c8e0',5)
 line([[-1.626,1.296,-1.033],[-1.626,1.296,.696]],.016,steel,4)
 for(const z of [-.52,0,.38])rod([-1.626,1.198,z],[-1.626,1.394,z],.018,steel,0.018,4)
 // Child is buckled in the raised outboard seat, playing joyfully with a palm-sized Scout.
 hull([[1.252,-.45,.222,.18,violet,-.364],[1.566,-.47,.146,.146,silk,-.364],[1.592,-.47,.132,.132,gold,-.364]])
 for(const t of sides){
   line([[-.471,1.558,-.364+t*.119],[-.319,1.418,-.364+t*.061],[-.265,1.341,-.364+t*.137]],.031,robe)
   rod([-.438,1.477,-.364+t*.156],[-.321,1.431,-.537+t*.123],.059,silk,.056)
   jewel([-.285,1.478,-.555+t*.116],.055,.058,.044,mint,'#b4fff4')
 }
 traveller(f,[-.438,1.741,-.344],.734,-1.394,false,true)
 // Miniature matching graphite-and-gold VEYR Scout held in the child's hands.
 hull([[1.424,-.248,.118,.122,ink,-.542],[1.528,-.241,.13,.134,pewter,-.542]])
 for(const t of sides){
   turn([-.193+t*.062,1.491,-.674],[[0,.06,gun],[-.018,.048,gold],[-.025,.034,cream],[-.03,.024,ink],[-.036,0,dark]],8,2)
   jewel([-.219+t*.118,1.422,-.609],.046,.024,.038,gold,gun)
 }
 line([[-.249,1.534,-.705],[-.245,1.584,-.556],[-.117,1.584,-.556],[-.117,1.522,-.606]],.011,'#b8d0ec',4)
 line([[-.246,1.448,-.7],[-.193,1.422,-.7],[-.14,1.448,-.7]],.011,gold,4)
}
// Far-row storytelling vignette: a magenta alien traveler lifts a star-marked saffron bag into a hovering brass basket behind G09.
export function farTraveler(art){
 const f=rig(art,-40.25,-34.35,Math.PI*.22,1)
 const {rod,line,hull,jewel,turn,pool}=f
 pool(0,0,.38,.34,dark,'#50425a')
 for(const t of sides)rod([0,.14,t*.11],[0,.78,t*.1],.075,'#4a1f58',.095,5)
 hull([[.58,0,.22,.24,'#5c2068'],[1.06,0,.18,.19,'#a83b84'],[1.36,0,.19,.2,'#df6cb2']])
 traveller(f,[.04,1.62,0],.86,.26,true,true)
 // Raised arms holding a bright saffron souvenir bag with a golden star over a brass hover basket.
 for(const t of sides){
   const hand=[.34,1.38,t*.18]
   rod([0,1.28,t*.18],[.18,1.22,t*.24],.082,'#a83b84',.068,5)
   rod([.18,1.22,t*.24],hand,.068,'#df6cb2',.048,5)
   jewel(hand,.062,.054,.054,'#f074bc','#ffb8e8',5)
 }
 hull([[1.12,.38,.12,.19,'#c86d1c'],[1.46,.38,.13,.21,'#ffbe3b'],[1.5,.38,.11,.19,'#ffe68a']])
 line([[.38,1.48,-.09],[.38,1.58,-.07],[.38,1.58,.07],[.38,1.48,.09]],.014,bronze,4)
 jewel([.51,1.31,0],.014,.065,.065,cream,'#ffffff',4)
 // Hovering brass parcel basket beside the traveler, clear of G09 and G10.
 const bp=[.56,.78,-.32]
 pool(bp[0],bp[2],.32,.32,'#4cf2df','#4b3a5c',.072)
 turn(bp,[[-.18,0,'#4cf2df'],[-.14,.18,bronze],[.18,.27,'#b0692c'],[.24,.30,gold],[.24,.23,'#5c2d1e'],[.04,0,'#2b161c']],8)
}
// Three distinct commuters between the Scouts. A cut-glass blister, a divided coupe and an open goods hauler.
export function commuter(f,id){
 const {hull,turn,pool,rod,jewel,line,face,tri}=f
 const pod=id===6,truck=id===9
 const base=pod?'#963c12':truck?'#541d55':'#2e1336'
 const paint=pod?'#f69312':truck?'#a84a84':'#682f56',lip=pod?'#ffe24c':truck?'#f088ac':'#ffd2c2'
 pool(0,0,2.16,1.2,dark,'#4b456b')
 hull([[.181,-.072,1.453,.765,base],[.8,-.04,2.148,1.236,paint],[1.047,-.154,1.78,1.148,lip],[1.14,-.209,1.428,.89,paint]],.45)
 for(const t of sides){
   for(const x of [-1,1])turn([x,.282,t*.67],[[-.1,0,cream],[-.042,.362,pod?'#6bfce8':'#ff9869'],[.081,.392,dark]],8)
   const p=(x,y,z)=>[x,y,z*t]
   // Chamfered dark vent housing + glowing segmented intake cells (turquoise on pod, fiery amber on coupe/truck).
   face(p(2.126,.794,.038),p(2.128,.794,.6),p(1.936,.984,.548),p(1.936,.984,.19),dark,base)
   if(pod){
     for(let k=0;k<3;k++){
       const z0=.155+k*.125,z1=z0+.102
       face(p(2.114,.834,z0),p(2.114,.834,z1),p(2.02,.922,z1-.015),p(2.02,.922,z0+.01),'#0cd8cc','#c4fff8')
     }
     // Crisp golden-amber faceted hull ribs dividing the folded prow.
     line([p(2.14,.808,0),p(1.77,1.052,.56),p(1.24,1.14,.74)],.016,'#fff196',4)
     line([p(2.14,.804,0),p(1.44,.18,.48)],.016,'#7a2c0c',4)
     line([p(1.13,.808,1.236),p(.96,1.05,1.15),p(.84,1.14,.89)],.015,'#ffda42',4)
   }else{
     face(p(2.112,.834,.14),p(2.112,.834,.54),p(2.018,.92,.48),p(2.018,.92,.2),'#ff5838','#ffe89a')
   }
   line([p(2.11,.809,.094),p(2.11,.809,.664),p(1.134,.809,1.236),p(-1.214,.809,1.236)],.017,lip,4)
   line([p(-2.196,.767,.146),p(-2.196,.767,.61)],.04,'#ff7673')
 }
 if(truck){
   line([[-.502,1.134,-.821],[-.767,2.04,-.551],[-.767,2.126,-.408],[-.767,2.126,.408],[-.767,2.04,.551],[-.502,1.134,.821]],.074,'#7cfcd0',6)
   suitcase(f,.057,1.135,0,1.051);suitcase(f,.083,1.603,-.035,.819)
   hull([[1.06,.965,.324,.841,gun],[1.355,.817,.324,.712,'#5e8cd4']])
   return
 }
 // Geodesic faceted cut-glass canopy blister with alternating sapphire, indigo and sunlit cloud reflections.
 const N=14, dc=[-.159,1.217,0]
 const tiers=[[-.11,1.394,.914],[.136,1.216,.846],[.354,.874,.696],[.484,.484,.338],[.532,0,0]]
 const ringPts=tiers.map(([h,rx,rz])=>Array.from({length:rx?N:1},(_,i)=>{
   const a=i*tau/N
   return shift(dc,cos(a)*rx,h,sin(a)*rz)
 }))
 const glassPal=pod
   ?[['#10193a','#1a2c62','#284488'],['#182a5c','#2d5096','#4c78bf'],['#2b4a8c','#5a88cf','#9dcbf5'],['#70a2e0','#f2c29c','#fff0d6']]
   :[['#18122b','#2a1e48','#3c2e66'],['#241c42','#3b356b','#585694'],['#3e3c72','#6f74ad','#a6b4db'],['#7d89bf','#e3b8bc','#fae6dd']]
 for(let j=1;j<ringPts.length;j++){
   const P=ringPts[j-1],Q=ringPts[j],pal=glassPal[j-1]
   for(let i=0;i<N;i++){
     const h=(i+1)%N,hi=(i+j)%3,glint=j>=2&&(i===1||i===2||i===12||i===13)
     const cA=glint?'#9cd0fa':pal[hi], cB=glint?(i%2?'#ffdfba':'#c8e8ff'):pal[(hi+1)%3], cC=pal[(hi+2)%3]
     if(Q.length>1){
       tri(P[i],P[h],Q[h],cA,cB,cC)
       tri(P[i],Q[h],Q[i],cC,cB,cA)
     }else{
       tri(P[i],P[h],Q[0],cA,cB,'#fff1dc')
     }
   }
 }
 // Golden base collar trim and dorsal split ridge (crisp ivory spine on G08 coupe, slim gold seam on G06 pod).
 line(ringPts[0].concat([ringPts[0][0]]),pod?.015:.012,pod?gold:'#8a5078',4)
 for(const t of sides){
   const q=(x,y,z)=>[x,y,t*z]
   if(t<0)line([q(1.24,1.11,0),q(1.055,1.356,0),q(.715,1.576,0),q(.325,1.708,0),q(-.16,1.752,0),q(-.644,1.708,0),q(-1.035,1.576,0),q(-1.375,1.356,0),q(-1.555,1.11,0)],pod?.012:.034,pod?lip:'#fff0dc',4)
   tri(q(1.01,1.388,.171),q(.855,1.45,.314),q(.708,1.59,.128),'#ffc184','#a8d6ff','#ffffff')
   tri(q(.289,1.508,.66),q(.59,1.574,.352),q(.111,1.676,.393),'#8aa4dc','#e6f2ff','#6690de')
 }
 if(pod){
   // Suspended radiant 4-point golden star souvenir with chain and crystal bead on the near pane.
   rod([1.075,1.365,-.192],[.705,1.575,-.12],.007,gold,0.007,4)
   jewel([.96,1.43,-.168],.018,.018,.018,gold,cream,5)
   const p=[1.094,1.308,-.194]
   jewel(p,.032,.032,.032,'#fff8c8','#ffffff',6)
   for(let i=0;i<4;i++){
     const a=i*tau/4
     rod(p,shift(p,.036*cos(a),.116*cos(a),.094*sin(a)),.042,'#ffcf48',.002,5)
     rod(p,shift(p,.028*cos(a),.096*cos(a),.078*sin(a)),.024,'#fffbe0',.002,4)
   }
 }
}
