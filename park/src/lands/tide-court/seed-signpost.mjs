// The Seed Court signpost and map totem.
import {cos,sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildSeedSignpost({face,lathe,ink,deepPlum,gold,mint,aqua,jade,quad,tri,bronze,sun,useLift,sides,bevelLeaf,leaf,gem,star,cream,plate,line,wine,rose,berry,plum,disc,skiff,amber,finish}){

 // =========================================================================
 // 1. HERO SEED COURT SIGNPOST & INTERACTIVE MAP TOTEM (signs0)
 // Preserves BOTH faces of signs.mjs: SEED COURT · S0 header, exact order
 // (FOSSIL DIG, TIDEKEEPER, SKIFF WORKS, WC, LIFTS), all 16-way arrows, and
 // the real child-height courtMap canvas at u∈[-.378,.378], y∈[.684,1.566].
 // =========================================================================
 face(4.2,46.2)
 // Fluted blackcurrant pedestal with glowing mint collar & flared brass cradle
 lathe(0,0,[[.015,.57,.47,ink],[.07,.575,.46,deepPlum],[.27,.485,.4,'#692c5d'],[.305,.465,.385,gold],[.34,.42,.355,ink],[.385,.435,.37,mint],[.43,.405,.33,aqua],[.475,.365,.27,jade],[.745,.58,.13,'#1c4e66']],14)
 // 14 sculptural vertical flutes around the blackcurrant pedestal base
 for(let i=0;i<14;i++){
   const a=i*tau/14,rx=cos(a),rz=sin(a)
   const b0=[rx*.56,.05,rz*.455],b1=[rx*.475,.285,rz*.39],b2=[rx*.515,.265,rz*.42]
   const a2=a+tau/28,r2x=cos(a2),r2z=sin(a2)
   const m0=[r2x*.52,.05,r2z*.425],m1=[r2x*.445,.28,r2z*.365]
   quad(b0,m0,m1,b1,ink,deepPlum,'#7c396f','#9a4c84')
   tri(b1,m1,b2,gold,bronze,sun)
 }
 const RAISE=()=>.5,BEND=y=>.5*Math.min(1,Math.max(0,(y-1.25)/.45))
 useLift(RAISE)
 // Radiant sea-glass mint & emerald botanical leaf crown atop the sign
 for(const s of sides){
   bevelLeaf([s*.06,3.63,0],[s*.86,4.34,0],.26,'#095f66','#1bb599','#7affdd',gold,-s*.08)
   leaf([s*.14,3.62,0],[s*.58,4.18,.04],.135,'#0b7e76',mint,s*.04)
   leaf([s*.36,3.66,-.02],[s*.78,3.96,-.04],.115,'#0a6d6e',gold,-s*.05)
 }
 // Hovering faceted golden diamond-seed crystal & petal calyx cup
 lathe(0,0,[[3.69,.22,.14,bronze],[3.77,.28,.18,gold],[3.84,.18,.13,sun]],8)
 gem(0,4.23,0,.175,.31,.175,'#ffbc28',8)
 gem(0,4.27,0,.11,.22,.135,sun,6)
 for(const side of sides){
   face(4.2,46.2,side===1?0:Math.PI);useLift(RAISE)
   star(0,4.23,.178,.135,cream)
   // Crisp brass framing around the header and five direction blades.
   // All original text sits at v=.090 and arrows at v=.093; keep faces clear!
   for(let i=-1;i<5;i++){
     const top=i===-1,y=top?3.42:2.97-i*.3,w=top?2.46:2.1,h=top?.596:.298
     plate(0,y,.083,w,h,.083,gold,.046,bronze)
     if(top){
       // Stepped outer corner rails strictly outside the 2.30 x 0.50 header text plate
       for(const s of sides){
         plate(s*1.21,y,.097,.055,.52,.022,gold,.012,sun)
         gem(s*1.215,y,.112,.024,.065,.018,sun,6)
       }
       plate(0,y+.282,.094,2.38,.024,.018,gold,.006,sun)
       plate(0,y-.282,.094,2.38,.024,.018,bronze,.006,gold)
     }else{
       // Gold column divider between arrow (u=-.84) and text (u=-.55..+.99)
       plate(-.583,y,.101,.02,.226,.018,gold,.004,sun)
       plate(-.661,y,.085,.625,.273,.008,ink,.018)
       // Tiny brass end studs outside u=±1.00 and slim divider strip between rows
       for(const s of sides)plate(s*1.032,y,.096,.042,.24,.018,gold,.008,sun)
       plate(0,y+.146,.093,2.04,.014,.012,bronze,.003,gold)
     }
   }
   // Sweeping pomegranate-red & amber-gold living seed husk wings flanking both sides
   for(const s of sides){
     useLift(BEND);const P=(u,y,v)=>[s*u,y,v]
     const rail=[P(.42,1.21,.018),P(1.19,1.62,.024),P(1.33,2.16,.045),P(1.44,2.71,.032),P(1.34,3.15,.02),P(1.2,3.62,.01)]
     line(rail,.142,wine,.082)
     line(rail.map(([x,y,z])=>[x,y,z+.126]),.038,gold,.016)
     line(rail.map(([x,y,z])=>[x-s*.075,y,z+.055]),.048,ink,.025)
     for(let j=1;j<5;j++){
       const a=rail[j-1],b=rail[j]
       bevelLeaf(a,[b[0]+s*(j===4?-.08:.24),b[1]+.26,.022],.185,wine,j%2?rose:berry,'#ff6e54',gold,-s*.08)
     }
     // Twining emerald botanical vine & luminous faceted amethyst seed kernels
     line([P(.58,1.37,.109),P(1.15,1.58,.125),P(1.22,2.05,.162),P(1.31,2.15,.168),P(1.4,2.08,.168)],.066,jade,.022)
     for(const [x,y,r] of [[1.36,2.04,.112],[1.25,1.81,.098],[1.16,2.46,.082]]){
       gem(s*x,y,.182,r,r*1.14,r*.94,'#c94cf4',7)
       star(s*x-.025*s,y+.02,.182+r*.96,.042,'#fff4fe')
     }
     useLift(y=>0)
     // Almond-shaped golden map cavity bezel framing the real child-height courtMap
     // (strictly keeping u∈[-.382,.382], y∈[.680,1.570] unobstructed!)
     line([P(.18,.505,.027),P(.59,.655,.046),P(.87,1.03,.038),P(.77,1.41,.042),P(.47,1.605,.04),P(0,1.648,.038)],.098,plum,.054)
     line([P(.18,.505,.128),P(.59,.655,.128),P(.87,1.03,.122),P(.77,1.41,.118),P(.47,1.605,.109),P(0,1.615,.098)],.032,gold,.016)
     plate(s*.58,1.115,.077,.46,.69,.075,'#113c60',.16,'#1f6c88')
     // Lower corner luminous amethyst map crystals (safely outside |u|=.382)
     for(const [cx,cy,ch] of [[.49,.76,.085],[.61,.81,.065]]){
       gem(s*cx,cy,.125,.042,ch,.04,'#c060f5',6)
     }
     // 3D miniature relief park islands flanking the real map (geographic side*s>0)
     const fossil=side*s>0 // Plan west is to the right on the north approach.
     const routeCol=fossil?'#ff9438':'#ef7bff'
     // Glowing route tube bends at |u|=.42 below y=.684 so it never clips courtMap
     line([P(.355,.575,.138),P(.42,.665,.144),P(.61,.87,.146),P(.61,1.01,.148)],.02,routeCol)
     if(fossil){
       // Stepped rust-terracotta cliff island + crisp coiled ivory ammonite fossil
       gem(s*.605,1.07,.135,.195,.075,.115,'#a83c24',7)
       gem(s*.605,1.14,.152,.152,.058,.095,'#e06e34',7)
       gem(s*.605,1.19,.165,.105,.04,.07,'#f8a852',6)
       const sp=Array.from({length:18},(_,i)=>[s*.605+.0072*i*cos(i*.64),1.255+.0072*i*sin(i*.64),.192])
       line(sp,.016,cream,.028)
       gem(s*.71,1.17,.165,.028,.065,.028,gold,5)
     }else{
       // Stepped emerald-jade runway island + coral hover-skiff on glowing mint pad
       gem(s*.605,1.07,.135,.195,.075,.115,'#0b6660',7)
       gem(s*.605,1.14,.152,.155,.056,.095,'#1da484',7)
       disc(s*.605,1.185,.17,.095,.055,mint,8,true)
       skiff(s*.605,1.225,.175,.165)
     }
   }
   useLift(y=>0)
   // Lower tactile glowing pushbutton console (strictly below courtMap y=.684)
   plate(0,.562,.192,1.18,.224,.175,plum,.088,gold)
   plate(0,.452,.202,1.06,.024,.065,gold,.008,sun)
   for(const s of [-1,0,1]){
     const isCenter=!s, isFossil=side*s>0
     const c=isCenter?aqua:isFossil?amber:rose
     const hi=isCenter?'#b6ffff':isFossil?sun:'#ffc2da'
     const bx=s*.355
     disc(bx,.565,.206,.148,.098,gold,6,true)
     disc(bx,.565,.213,.126,.084,c,6,true)
     disc(bx,.565,.218,.098,.066,isCenter?'#0999c8':ink,6,true)
     if(isFossil&&!isCenter){
       // Crisp coiled fossil spiral icon on the orange button
       const bp=Array.from({length:10},(_,i)=>[bx+.0055*i*cos(i*.85),.565+.0055*i*sin(i*.85),.224])
       line(bp,.009,hi,.013)
     }else if(!isCenter){
       // Crisp mini skiff wing icon on the rose-magenta button
       leaf([bx-.065,.555,.224],[bx+.068,.578,.224],.028,hi,cream,-.012)
       line([[bx-.042,.536,.224],[bx+.045,.542,.224]],.007,mint)
     }
   }
   // Active center Tidekeeper pushbutton: luminous cyan glow bar + smiling face & crown
   plate(0,.666,.168,.064,.032,.042,aqua,.008,'#c8ffff')
   gem(0,.568,.226,.092,.066,.042,'#2288f5',8)
   for(const s of sides){
     gem(.046*s,.582,.256,.02,.024,.01,sun,5)
     leaf([s*.074,.564,.236],[s*.162,.604,.218],.024,jade,mint)
     gem(.022*s,.632,.222,.028,.026,.02,gold,5)
   }
   gem(0,.639,.224,.022,.028,.02,sun,5)
   line([[-.022,.55,.266],[0,.536,.266],[.022,.55,.266]],.007,sun)
 }
 useLift(y=>0);finish('signs0','Seed Court • twin enamel husks and relief map')
}
