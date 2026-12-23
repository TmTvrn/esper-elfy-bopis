// The hover freight tug in the westbound lane of the Tide Way gallery and the two crew members beside it (peopleB).
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildTideTugAndCrew(gallery){
 const {ink,navy,petrol,teal,aqua,foam,sun,amber,lemon,white,bronze,rust,red,pink,ice,sides,staff,glassBase,tri,quad,box,rod,disk,gDisk,shade,lathe,gem,coil,cbox,paintOn}=gallery
 // ============================================================================
 // 8. HERO COMPACT AUTONOMOUS FREIGHT HOVER-TUG (westbound lane, 100% in-lane!)
 // ============================================================================
 // Gliding west (-x) toward camera cleanly inside its westbound lane (z=10.78..11.70,
 // leaving centerline z=10.5, right passing lane z=9..10.5, yellow border z=11.88,
 // foreground -28 chevron, and -24 chevron 100% clear!).
 {
   const tx=-25.85,tz=11.24
   // Grounded dark shadow + twin glowing electric-aqua hover light puddles (below 0.131 chevron height!).
   shade(tx,.1291,tz,.72,.44,'#0d1229','#202a4a',14)
   for(const sx of sides)for(const sz of sides){
     shade(tx+sx*.44,.1294,tz+sz*.27,.20,.15,foam,aqua,10)
     gDisk(glassBase,[tx+sx*.44,.134,tz+sz*.27],[.28,0,0],[0,0,.22],white,aqua,10)
     // Twin stacked glowing aqua hover-skid lift coils suspended cleanly off the asphalt!
     coil(tx+sx*.44,.185,tz+sz*.27,.145,.115,.020,8,aqua,white)
     coil(tx+sx*.44,.232,tz+sz*.27,.130,.102,.018,8,ice,foam)
     // Dark-navy magnetic emitter shroud above each coil.
     lathe(tx+sx*.44,.25,tz+sz*.27,[[0,.12,ink],[.04,.13,navy],[.07,.09,petrol]],8,.82)
   }
   // Thick rubberized navy lower rub-skirt + chamfered tangerine-orange autonomous tug hull.
   cbox(tx,.335,tz,1.34,.11,.92,.028,navy,ink,'#0e1022',navy)
   cbox(tx,.475,tz,1.28,.22,.86,.038,lemon,amber,bronze,'#ff8c20')
   // Crisp sunflower-gold top rub-rail rim wrapping the cargo deck.
   box(tx,.592,tz,1.22,.034,.82,lemon,true)
   // Front prow details (facing camera at x = tx - 0.64): paired glowing square headlamps + round Tide badge!
   for(const sz of sides){
     box(tx-.645,.465,tz+sz*.275,.045,.135,.155,rust)
     box(tx-.665,.465,tz+sz*.275,.022,.092,.112,white,true)
     gDisk(glassBase,[tx-.678,.465,tz+sz*.275],[0,.125,0],[0,0,.135],white,lemon,8)
     // Rear cherry-red tail lamps (x = tx + 0.645).
     box(tx+.645,.465,tz+sz*.26,.040,.105,.125,ink)
     box(tx+.662,.465,tz+sz*.26,.020,.072,.092,red,true)
   }
   // Round Tide-wave emblem centered on the front prow.
   disk([tx-.652,.465,tz],[0,.108,0],[0,0,.108],bronze,sun,14)
   disk([tx-.657,.465,tz],[0,.086,0],[0,0,.086],navy,petrol,12)
   tri([tx-.662,.435,tz-.055],[tx-.662,.515,tz+.008],[tx-.662,.440,tz+.060],aqua,white,foam)
   tri([tx-.664,.420,tz-.045],[tx-.664,.462,tz+.018],[tx-.664,.422,tz+.052],teal,ice,aqua)
   // Two squat strapped sea-teal lockboxes perched side-by-side on the cargo deck.
   for(const sz of sides){
     const cz=tz+sz*.215
     cbox(tx+.02,.815,cz,.82,.42,.38,.026,'#3cccd8','#0f8b9e','#074f68','#149cb0')
     // Stepped lid rim & corner guards
     cbox(tx+.02,1.035,cz,.86,.065,.41,.018,'#6ef2f8','#13a0b2','#0a5d76','#1bb2c4')
     // Contrasting sunflower-yellow over-center clamp latches (front & sides) + dark cinch strap.
     box(tx-.395,.88,cz,.045,.13,.085,sun,true)
     box(tx-.405,.96,cz,.052,.048,.105,lemon,true)
     box(tx+.02,.82,cz+sz*.195,.54,.035,.028,navy)
     for(const sx of [-.22,.22])box(tx+sx,.86,cz+sz*.198,.065,.11,.034,sun,true)
     // Top carry handle
     rod([tx-.12,1.085,cz],[tx+.16,1.085,cz],.020,navy)
     for(const hx of [-.12,.16])rod([tx+hx,1.06,cz],[tx+hx,1.085,cz],.018,sun)
     // Tiny crisp sail stencil decal on the camera-facing front of each teal crate (gold on left, coral-pink on right).
     const sc=sz>0?sun:pink,sc2=sz>0?amber:red
     tri([tx-.396,.71,cz-.075],[tx-.396,.83,cz-.008],[tx-.396,.71,cz+.012],sc,white,sc2)
     tri([tx-.396,.71,cz+.016],[tx-.396,.81,cz+.002],[tx-.396,.71,cz+.072],sc2,lemon,sc)
   }
 }

 // ============================================================================
 // 9. TWO EXPRESSIVE ALIEN CREW MEMBERS (STRICTLY IN peopleB!)
 // ============================================================================
 // Both workers face across the lane, turned slightly toward oncoming traffic.
 // Every figure, tool, wand, tablet, goggle & belt charm lives inside peopleB
 // so the people toggle hides them cleanly!
 ctx.group('peopleB');paintOn(staff)
 function worker(x,y,z,loader){
   const s=loader?-1:1,a=loader?.694:.78,b=Math.sqrt(1-a*a)
   const P=(u,h,v)=>[x+s*b*u-a*v,y+h,z-a*u-s*b*v]
   const U=(u,h=0)=>[s*b*u,h,-a*u],H=h=>[0,h,0]
   const head=loader?'#d89efc':'#ff9863',light=loader?'#ffe8ff':'#ffe888',fin=loader?'#7448d2':'#eb2f38',shadow=loader?'#8b50a0':'#cc4060'
   const suit=loader?'#592e6e':'#1b5c9e',trim=loader?'#b26ec0':'#3692cf',coat=loader?sun:'#2486c2',lo=loader?'#391c4a':'#162d5e'
   const g=(u,h,v,W,R,D,A,B=A,C=B,n=8)=>gem(...P(u,h,v),W,R,D,A,B,C,n)
   const line=(p,q,r,C)=>rod(P(...p),P(...q),r,C,true)
   const mark=(u,h,v,w,r,A,B=A,n=9)=>disk(P(u,h,v),U(w),H(r),A,B,n)
   shade(x,y+.008,z,.54,.34,'#18112e','#614264',12)
   // Legs, knee cuffs & grounded chunky work boots.
   for(const k of sides){
     const boot=k*(loader?.145:.208),knee=[k*.138,.338,.066]
     line([k*.112,.634,-.024],knee,.102,suit)
     line(knee,[boot,.150,0],.090,lo)
     g(...knee,.098,.076,.102,lo,trim,sun,7)
     line([boot,.134,.009],[boot,.208,.018],.096,sun)
     g(boot,.088,.050,.118,.084,.145,ink,lo,'#7d6b8e',8)
     g(boot,.044,.056,.126,.045,.162,ink,'#24223a','#24223a',8)
   }
   // Torso, high-vis safety vest / reflective straps, utility belt & buckle.
   g(.008,.542,-.008,.230,.172,.170,lo,suit,trim,9)
   g(.033,.774,.007,loader?.266:.230,.284,.195,lo,coat,loader?lemon:trim,10)
   for(const k of sides){
     line([.028+k*.138,.928,.138],[.028+k*.104,.664,.164],.028,lemon)
     if(loader)line([.028+k*.16,.80,.15],[.028+k*.15,.68,.158],.024,white)
   }
   line([.032,.678,0],[.035,.728,.002],.218,loader?white:sun)
   line([.03,.578,.004],[.03,.642,.006],.218,ink)
   mark(.022,.612,.226,.062,.039,lemon,sun,6)
   g(.053,.980,.027,.156,.096,.145,lo,navy,suit,8)
   // Sculpted swept-back head fins (3 hot-vermilion axolotl blades for coral tech;
   // 2 long folded periwinkle rabbit-petal ears with pale-lilac inner plane for lavender crew!).
   if(loader){
     for(let i=0;i<2;i++){
       const u=s*(i===1?.10:-.04),h=1.34+i*.042
       const A=P(u,h,.02),B=P(-s*.54-.03*i,1.19+i*.22,-.28),C=P(-s*.30,h+.145,-.12),D=P(-s*.27,h-.075,-.175),E=P(-s*.32,h+.062,.035)
       tri(A,C,E,light,head,light);tri(A,D,E,fin,shadow,head)
       tri(B,E,C,fin,head,light);tri(B,E,D,shadow,fin,head);tri(A,C,D,fin,head,fin);tri(B,C,D,shadow,fin,fin)
     }
   }else{
     for(let i=0;i<3;i++){
       const u=s*(i===1?.10:-.042),h=1.32+i*.048
       const A=P(u,h,.01),B=P(-s*.58-.025*i,1.16+i*.20,-.26),C=P(-s*.31,h+.135,-.115),D=P(-s*.27,h-.068,-.17),E=P(-s*.33,h+.066,.020)
       tri(A,C,E,shadow,light,head);tri(A,D,E,fin,shadow,head)
       tri(B,E,C,fin,head,light);tri(B,E,D,shadow,fin,head);tri(A,C,D,fin,red,fin);tri(B,C,D,shadow,red,fin)
     }
   }
   // Expressive faceted head, glossy dark oval eyes with twin catchlights, rosy cheeks & joyful grin.
   const u=.049
   g(u,1.242,.059,.292,.262,.290,shadow,head,light,12)
   for(const k of sides){
     const e=u+k*.128
     g(e,1.268,.302,.072,.094,.060,navy,ink,'#532d72',9)
     g(e-.016,1.308,.358,.023,.027,.022,white,white,white,6)
     g(e+.019,1.244,.356,.013,.012,.013,ice,foam,white,5)
     mark(u+k*.194,1.176,.256,.050,.020,shadow,pink,8)
   }
   const mouth=(u1,h)=>P(u+u1,1.140+h,.348-.38*Math.abs(u1))
   tri(mouth(-.088,.020),mouth(.086,.034),mouth(.006,-.064),ink,ink,'#691543')
   tri(mouth(-.040,-.012),mouth(.050,-.006),mouth(.006,-.064),pink,'#ff8a79',pink)
   // Iconic smiling golden cog crew patch on the camera-facing shoulder sleeve.
   const patch=(pu,ph,pv)=>{
     for(let i=0;i<8;i++)mark(pu+.068*cos(i*tau/8),ph+.068*sin(i*tau/8),pv,.018,.018,sun,sun,5)
     mark(pu,ph,pv+.002,.066,.066,sun,lemon,10)
     for(const k of sides)mark(pu+k*.021,ph+.016,pv+.006,.008,.014,ink,ink,6)
     tri(P(pu-.035,ph-.009,pv+.006),P(pu+.035,ph-.009,pv+.006),P(pu,ph-.044,pv+.006),ink)
   }
   const arm=(k,elbow,hand)=>{
     line([.03+k*.174,.898,.03],elbow,.096,suit)
     line(elbow,hand,.075,trim)
     g(...elbow,.094,.089,.100,lo,suit,trim,8)
     g(...hand,.084,.084,.082,shadow,head,light,8)
     if(k===-s)patch(elbow[0],elbow[1]+.088,elbow[2]+.092)
   }
   if(loader){
     // Brass-and-amber brow goggles with sparkling turquoise lenses & white glints.
     line([-.128,1.448,.197],[.242,1.448,.197],.044,bronze)
     for(const k of sides){
       g(u+k*.110,1.446,.208,.098,.098,.096,bronze,sun,lemon,9)
       g(u+k*.110,1.448,.258,.078,.072,.070,navy,petrol,ice,8)
       mark(u+k*.110,1.468,.332,.040,.014,white,foam,6)
     }
     // Enthusiastic raised THUMBS-UP arm + cargo-latching hand + matching sail belt charm!
     arm(-1,[-.258,.812,.116],[-.412,1.068,.210])
     line([-.432,1.09,.205],[-.454,1.235,.190],.038,head)
     g(-.455,1.242,.189,.042,.044,.042,shadow,head,light,7)
     arm(1,[.316,.758,.115],[.430,.722,.242])
     tri(P(-.146,.594,.178),P(-.226,.434,.186),P(-.092,.452,.226),white,pink,red)
   }else{
     // Clipped dark-navy earset with golden ring & curved mic boom.
     g(-.206,1.262,-.028,.096,.128,.096,ink,navy,sun,8)
     mark(-.246,1.270,.052,.048,.068,sun,lemon,8)
     line([-.264,1.212,.005],[-.164,1.116,.256],.013,navy)
     g(-.162,1.114,.256,.034,.022,.028,ink,navy,sun,6)
     // Raised glowing emerald-green dispatch baton + handheld turquoise-screen reader tablet.
     arm(1,[.326,.892,.122],[.458,1.052,.278])
     line([.434,.974,.278],[.500,1.196,.278],.037,ink)
     line([.494,1.164,.278],[.586,1.495,.278],.046,'#28ff8c')
     line([.488,1.178,.322],[.580,1.480,.322],.014,white)
     g(.586,1.500,.278,.046,.046,.046,'#28ff8c',white,foam,6)
     arm(-1,[-.206,.704,.118],[-.096,.730,.294])
     const panel=(w,h,v,A,B)=>quad(P(-w,.782-h,v-.042),P(w,.782-h,v-.042),P(w,.782+h,v+.042),P(-w,.782+h,v+.042),A,A,B,B)
     panel(.114,.136,.356,ink,navy);panel(.092,.096,.364,teal,foam)
     // Tiny glowing amber status dot on the tablet corner.
     mark(.072,.682,.368,.014,.014,lemon,sun,6)
   }
 }
 worker(-27.96,.244,13.23,false)
 worker(-27.25,.033,8.421,true)
}
