// The turnout on the right of the Tide Way gallery: numbered lightboxes, bay lighting and the supply cubbies with their
// domed sail impellers.
import {cos,sin} from '../../core/scene-context.mjs'
import {addScaled} from '../../core/points.mjs'
import {tau} from '../../core/math.mjs'

export function buildTideBays(gallery){
 const {ink,navy,petrol,teal,aqua,foam,sun,amber,lemon,white,bronze,red,silver,pink,ice,sides,glassBase,tri,quad,gTri,gQuad,box,rod,disk,gDisk,shade,gem,cbox,port}=gallery
 // ============================================================================
 // 6. RIGHT TURNOUT LIGHTBOXES (01, 02, 03), BAY LIGHTING & SUPPLY CUBBIES
 // ============================================================================
 const digits=['abcedf','bc','abged','abgcd']
 const edges={a:[0,1],b:[.64,.5],c:[.64,-.5],d:[0,-1],e:[-.64,-.5],f:[-.64,.5],g:[0,0]}
 for(const [a,b,n] of [[-31,-26,1],[-21,-14,2],[-9,-4,3]]){
   const x=a+.89,h=2.684,z=9.363
   box(x,2.90,9.242,.13,.28,.32,navy)
   box(x,2.98,9.242,.16,.05,.35,bronze)
   rod([x-.072,h,z],[x+.072,h,z],.294,bronze)
   for(const s of sides){
     for(const [d,r,A,B] of [[.073,.290,sun,amber],[.075,.242,white,lemon]])disk([x+s*d,h,z],[0,r,0],[0,0,r],A,B,16)
     for(let j=0;j<2;j++)for(const seg of digits[j?n:0]){
       const [u,v]=edges[seg],X=x+s*.079,Y=h+v*.092,Z=z+s*((j-.5)*.158+u*.078)
       const w=u?.015:.061,H=u?.051:.014
       quad([X,Y-H,Z-w],[X,Y+H,Z-w],[X,Y+H,Z+w],[X,Y-H,Z+w],ink)
     }
   }
   // Status beacon jewel (bright emerald green for open 01/03, coral pink for busy 02) + glow halo.
   const stCol=n===2?pink:'#24ffaa'
   box(x,2.669,9.166,.105,.142,.325,navy)
   gem(x,2.703,9.712,.064,.076,.068,petrol,stCol,white,10)
   box(x,2.703,9.627,.082,.066,.16,navy)
   gDisk(glassBase,[x-.01,2.703,9.715],[0,.145,0],[0,0,.145],white,stCol,10)
   // Warm amber jamb sconces & recessed yellow pullout guide strips.
   for(const t of [a+.23,b-.23]){
     box(t,2.31,8.96,.098,.43,.122,bronze)
     box(t,2.31,9.025,.068,.32,.024,white,true)
     box(t,2.52,9.01,.112,.038,.09,navy)
     box(t,2.10,9.01,.112,.038,.09,navy)
     box(t,.034,8.34,.065,.006,1.31,sun,true)
   }
   // Warm overhead turnout light troffer & floor light pool.
   box((a+b)/2,2.83,8.476,b-a-.20,.122,.46,navy)
   box((a+b)/2,2.76,8.47,b-a-.46,.028,.25,'#fff4ba',true)
   shade((a+b)/2,.031,8.12,(b-a)*.48,.82,'#eeaa6c','#77607b',12)
 }

 // Marked left-island tote stacks + upgraded rotary tide-flow meter.
 for(const [x,z,m] of [[-25.2,13.8,3],[-23.6,14.5,2],[-21.8,13.9,3]]){
   shade(x,.246,z,.61,.40)
   for(let i=0;i<m;i++){
     for(const s of sides){
       box(x+s*.426,.45+i*.3,z,.050,.145,.125,navy)
       box(x+s*.450,.47+i*.3,z,.036,.11,.064,sun,true)
       box(x+s*.235,.445+i*.3,z-.32,.048,.13,.038,sun,true)
       box(x+s*.23,.48+i*.3,z-.32,.122,.045,.038,lemon)
     }
     // Crisp miniature pink/gold sail emblem tag on the camera-facing west face of each chest.
     tri([x-.412,.34+i*.3,z-.08],[x-.412,.49+i*.3,z],[x-.412,.34+i*.3,z+.08],i%2?pink:sun,white,i%2?red:amber)
   }
 }
 // Bolted brass-and-navy pedestal carrying the rotary Tide-flow dial (normal to the lane).
 box(-25.62,.31,15.04,.44,.14,.38,navy)
 box(-25.62,1.166,15.04,.31,1.85,.265,navy)
 box(-25.59,1.87,15.05,.42,.27,.345,sun)
 for(const sz of sides)rod([-25.62,.42,15.04+sz*.18],[-25.62,1.82,15.04+sz*.18],.032,bronze)
 const dial=[-25.8,2.13,15.05]
 rod(dial,[-25.55,2.13,15.05],.438,navy)
 for(const [d,r,C,D] of [[.01,.425,bronze,sun],[.018,.375,sun,lemon],[.024,.338,teal,navy],[.032,.292,ice,petrol]]){
   disk(addScaled(dial,[-d,0,0]),[0,r,0],[0,0,r],C,D,20)
 }
 for(let i=0;i<15;i++){
   const p=(f,r)=>addScaled(dial,[-.038,r*sin(f*tau/15),r*cos(f*tau/15)])
   tri(p(i,.27),p(i,.33),p(i+.24,.315),ice,white,lemon)
   if(i%3===0)disk(addScaled(dial,[-.020,.398*sin(i*tau/15),.398*cos(i*tau/15)]),[0,.022,0],[0,0,.022],white,silver,6)
 }
 tri([-25.86,2.04,15.20],[-25.86,2.37,15.03],[-25.89,2.04,15.03],red,white,pink)
 tri([-25.86,2.04,14.88],[-25.86,2.37,15.02],[-25.89,2.04,15.02],pink,lemon,'#e31d72')

 // ============================================================================
 // 7. RIGHT BAY 01 COLOR-CODED SUPPLY CUBBIES & CLEAR-DOMED SAIL IMPELLERS
 // ============================================================================
 // Latched onto the T-1 cargo niche (z=7.99, cleanly recessed behind z=9.0!).
 const cx=-28.5
 shade(cx,.04,7.633,1.48,.62,'#11162d',navy)
 // Heavy navy/orange service plinth with glowing amber work-strips and corner lift pads.
 box(cx,.218,7.99,2.48,.148,.21,ink)
 box(cx,.387,7.99,2.38,.245,.19,'#f88924')
 box(cx,.517,7.994,2.46,.042,.19,lemon,true)
 for(const s of sides){
   const x=cx+s*.973
   box(x,.37,8.096,.235,.165,.055,bronze)
   box(x,.38,8.132,.176,.106,.032,white,true)
   box(x,.175,8.034,.288,.038,.078,ice,true)
   shade(x,.043,8.047,.30,.24,ice,petrol)
   gDisk(glassBase,[x,.052,8.047],[.36,0,0],[0,0,.28],aqua,teal,10)
   for(const t of sides){
     const X=cx+s*(.52+.28*t)
     box(X,.281,8.11,.086,.202,.068,navy)
     box(X,.345,8.138,.104,.070,.042,sun,true)
   }
 }
 port(cx,8.098,.375,.176,1,true)
 // Three brightly lit color-coded vertical supply cubbies (coral-pink, sea-teal, royal-lavender)
 // topped by a padded display shelf holding 3 luminous triangular sail impellers in clear dome covers!
 const cubbyCols=[
   ['#f04c7e','#ff8ab0','#a0204d'],
   ['#0db5b8','#64f2ec','#096472'],
   ['#9460e2','#cfa8ff','#4f2d8c']
 ]
 const sailCols=[pink,amber,lemon]
 for(let i=-1;i<=1;i++){
   const x=cx+i*.59,y=1.01,z=8.045
   const [cMid,cHi,cLo]=cubbyCols[i+1],sCol=sailCols[i+1]
   // Crisp color-coded vertical storage locker with top rim, recessed front trim & yellow handle bar.
   cbox(x,y-.03,z+.02,.52,.78,.20,.025,cHi,cMid,cLo,cMid)
   box(x,y+.35,z+.05,.545,.065,.22,cHi)
   box(x,y-.39,z+.06,.54,.082,.18,navy)
   box(x,y-.355,z+.155,.15,.102,.048,sun,true)
   box(x,y+.02,z+.145,.26,.042,.042,lemon,true)
   // Upper padded display shelf & luminous faceted triangular sail-impeller under a clear dome guard!
   box(x,y+.45,z+.04,.55,.046,.24,navy)
   box(x,y+.48,z+.06,.48,.025,.19,silver)
   const sy=y+.50,sz=z+.07
   for(const s of sides){
     tri([x+s*.195,sy+.02,sz],[x+.012,sy+.42,sz+.01],[x,sy+.01,sz+.095],sCol,white,s<0?sCol:amber)
     tri([x+s*.18,sy+.01,sz],[x,sy+.01,sz-.075],[x+.012,sy+.42,sz+.01],cLo,sCol,white)
   }
   // Faceted clear translucent dome cover framing each sail impeller (glassBase).
   const dPts=(h,r)=>Array.from({length:6},(_,k)=>[x+r*cos(k*tau/6),sy+h,sz+r*.62*sin(k*tau/6)])
   const d0=dPts(.01,.235),d1=dPts(.35,.225),d2=dPts(.48,.125)
   for(let k=0;k<6;k++){
     const n=(k+1)%6
     gQuad(glassBase,d0[k],d0[n],d1[n],d1[k],foam,ice,white,foam)
     gQuad(glassBase,d1[k],d1[n],d2[n],d2[k],white,foam,foam,ice)
     gTri(glassBase,d2[k],d2[n],[x,sy+.51,sz],white,foam,foam)
   }
   // Slim chrome dome-frame ribs catching the bay light.
   for(const s of sides)rod([x+s*.23,sy+.01,sz+.06],[x+s*.18,sy+.44,sz+.06],.010,foam,true)
 }
 // Yellow cargo latch lever (where the lavender crew member's hand rests) + curved magnetic charging cord.
 box(-27.82,.388,8.166,.21,.31,.122,navy)
 rod([-27.83,.379,8.25],[-27.83,.755,8.25],.034,sun,true)
 rod([-27.95,.75,8.25],[-27.58,.75,8.25],.038,sun,true)
 box(-29.49,.33,8.17,.24,.20,.14,navy)
 const cord=[[-29.485,.329,8.228],[-29.565,.25,8.292],[-29.776,.083,8.288],[-30.17,.091,8.08],[-30.57,.32,7.66],[-30.807,.694,7.62]]
 for(let i=1;i<cord.length;i++)rod(cord[i-1],cord[i],.038,i===1?ice:sun)
 box(-30.813,.695,7.62,.15,.40,.36,petrol)
 box(-30.724,.695,7.62,.045,.22,.225,ice,true)
}
