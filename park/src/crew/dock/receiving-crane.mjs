// The overhead gantry crane of the receiving bay, its light bars and the mezzanine above.
import {cos,sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildGantryCrane({block,ink,plum,steel,ocean,aqua,both,orange,drum,navy,sun,gold,cream,glowDisc,bar,rose,overlay,pipe,lightCone,orb,chain,mint,sign,badge,cap,join,tri,quad,badgeZ}){
 // ======================================================================================================
 // 1. HERO OVERHEAD GANTRY CRANE, CEILING LIGHT BARS & UPPER-LEFT MEZZANINE
 //    Bridge crane parks outside the rectangular roof opening (east limit x -60.5).
 //    Both tackle points and the light cans stay well above the open berth lintels.
 // ======================================================================================================
 const X=-62.04,Z=74.85
 block(-63.55,10.75,73.6,.7,.56,19.6,ink,'#485088')
 block(-63.28,10.46,73.6,.3,.09,19.65,plum,steel)
 block(-62.95,10.3,Z,1.46,1.15,3.4,ocean,aqua,.22)
 for(const s of both){
   block(-63.05,11.05,Z+s*1.25,.54,.72,.58,plum,orange)
   drum(-62.71,11.06,Z+s*1.25,.32,.22,navy,0)
   drum(-62.58,11.06,Z+s*1.25,.17,.07,sun,0)
 }
 // Warm industrial ceiling light bars: continuous west hatch-edge bar & runway soffit bars + portal rib strips.
 block(-60.62,12.02,73.5,.34,.18,19.4,navy,'#4c5690')
 block(-60.62,11.89,73.5,.2,.08,19.1,gold,cream)
 for(let z=65.2;z<=81.8;z+=4.15)glowDisc(-60.56,11.83,z,.65,1.8,1,'#ffe98c',.22)
 for(const z of [67.8,73.6,79.4]){
   block(-62.52,11.34,z,.24,.14,4.4,ink,navy)
   block(-62.52,11.24,z,.14,.06,4.15,gold,cream)
 }
 // Runway supports: wall-braced balcony stanchions carry the runway girder, roof hanger rods tie it up, and trolley pylons join the crane to its carriage.
 for(const z of [64.4,67.6,70.8,74.0,77.2,80.4,83.0]){
   block(-63.55,10.25,z,.3,.44,.34,navy,steel,.04)                     // stanchion from the balcony deck to the girder soffit
   block(-63.55,10.07,z,.62,.08,.5,plum,orange,.03)                    // base plate
   bar([-64.7,9.55,z],[-63.7,10.2,z],.07,navy)                          // knee brace back to the wall
   for(const s of both)drum(-63.2,10.1,z+s*.17,.045,.04,gold,1,6)       // anchor bolts
 }
 for(const z of [64.5,73.6,82.5]){
   for(const s of both)bar([-63.55+s*.2,12.1,z],[-63.55+s*.2,11.06,z],.045,steel)
   block(-63.55,11.06,z,.62,.07,.26,plum,orange)
 }
 for(const s of both){
   block(X-.5,9.24,Z+s*1.22,.5,1.02,.5,plum,orange,.08)                // trolley pylon between crane housing and carriage
   block(X-.5,9.74,Z+s*1.22,.62,.1,.62,navy,gold,.04)
   block(X-.5,8.76,Z+s*1.22,.62,.1,.62,navy,gold,.04)
   bar([X-.1,8.8,Z+s*.7],[X-.45,9.7,Z+s*1.1],.06,gold)
 }
 for(const z of [63.8,83.4]){                                          // runway end stops with bumpers
   block(-63.55,10.9,z,.5,.8,.22,orange,gold,.05)
   drum(-63.55,10.9,z+(z<70?.17:-.17),.14,.14,rose,2,8)
 }
 for(const [z,xa,xb] of [[64.5,-64.4,-51.2],[82.5,-64.4,-54.6]]){
   const xm=(xa+xb)/2,w=xb-xa
   block(xm,12.14,z,w,.16,.28,ink,navy)
   block(xm,12.02,z,w-.4,.06,.16,gold,cream)
 }
 // Upper-left stepped indigo mezzanine girder, warm under-beam light bars, amber-railed catwalk & skylight struts.
 block(-55.2,5.42,63.76,18.6,.68,.56,ink,'#434b86')
 block(-55.2,5.82,63.78,18.6,.12,.68,'#3a3e78',steel)
 block(-55.2,5.04,63.78,18.6,.1,.62,'#282252','#575c96')
 for(const x of [-46.3,-51.4,-58.0,-64.2]){
   block(x,4.45,63.58,.32,2.45,.34,ink,'#484f86')
   bar([x,4.18,63.65],[x+.55,5.02,63.82],.06,navy)
   bar([x,5.78,63.65],[x,7.78,63.58],.11,'#3b427a')
 }
 for(const x of [-48.5,-55.1,-61.7]){
   block(x,4.93,63.94,3.5,.11,.24,ink,navy)
   block(x,4.85,63.95,3.26,.055,.15,gold,cream)
   glowDisc(x,4.8,63.98,1.5,.45,1,'#ffe480',.24)
 }
 block(-56.8,6.12,63.36,14.8,.16,1.12,ink,'#473c7a')
 for(let x=-64.0;x<=-49.6;x+=1.44)block(x,6.65,63.88,.055,1.02,.055,orange,gold)
 for(const y of [6.65,7.14])block(-56.8,y,63.88,14.6,.055,.065,gold,sun)
 block(-56.8,7.78,63.58,15.0,.46,.42,ink,'#4c5492')
 for(let x=-63.5;x<=-50.5;x+=2.6){
   bar([x,7.95,63.52],[x+1.3,9.65,63.48],.075,'#355078')
   bar([x+1.3,9.65,63.48],[x+2.6,7.95,63.52],.075,'#4776a8')
 }
 // Soft honey-gold diagonal daylight shafts slanting from the upper-left clerestory across the hall.
 for(const [x0,z0,w] of [[-58.6,64.2,1.9],[-53.6,64.2,2.2]]){
   overlay([[x0,10.2,z0],[x0+w,10.2,z0],[x0+w+3.2,.18,z0+5.8],[x0+3.2,.18,z0+5.8]],'#ffe685',[.11,.08,0,0])
 }
 // Gradient west-wall panels, high service balcony, three supply risers and clerestory lights.
 for(let i=0;i<9;i++){
   const z=64.75+2.25*i
   block(-64.96,9.16,z,.06,6.73,2.235,i%2?'#135160':'#104355','#21204c')
   block(-64.83,9.2,z-1.09,.23,6.72,.1,'#284b69',navy)
   block(-64.8,11.54,z,.15,.67,1.95,'#4a83cd','#93f4ff')
   bar([-64.67,11.92,z-.96],[-64.67,11.16,z-.46],.055,navy)
   if(i<8)bar([-64.72,9.2,z],[-63.76,9.94,z],.08,navy)
 }
 block(-64.32,9.98,73.6,1.25,.19,19.78,ink,plum)
 for(let i=0;i<=16;i++)block(-63.76,10.45,63.8+1.22*i,.055,1,.055,orange,gold)
 for(const y of [10.49,10.94])block(-63.76,y,73.56,.07,.055,19.57,gold)
 for(let i=0;i<3;i++){
   const z=69.1+i*.46
   pipe([[-64.55,2.7,z],[-64.55,7.4,z],[-64.55,8.15,z+.48],[-64.55,9.96,z+.48]],.15,[plum,'#9d3883','#5b4c92'][i])
   for(const y of [4.34,5.12,7.21])drum(-64.55,y,z,.235,.14,y===5.12?gold:plum)
 }
 // Two parallel tapered yellow steel trusses, bolted gussets, twin winches, chains & spotlight cones.
 for(const s of both){
   const end=s<0?65.46:81.69,H=s<0?8.88:9.25
   const point=(t,top,dx)=>[X+dx,(top?8.42:7.18)*(1-t)+(H+(top?.2:-.26))*t,Z+s*1.93+(end-Z-s*1.93)*t]
   for(const dx of [-.38,.38]){
     for(const top of [0,1]){
       bar(point(0,top,dx),point(1,top,dx),.12,top?gold:orange,.135)
       if(dx>0)bar(point(0,top,dx+.136),point(1,top,dx+.136),.062,top?sun:gold,.016)
     }
     for(let i=0;i<7;i++)bar(point(i/7,i%2,dx),point((i+1)/7,1-i%2,dx),.108,dx>0?gold:plum,.092)
   }
   for(let i=0;i<7;i++){
     const a=point(i/7,i%2,-.45),b=point(i/7,i%2,.45),m=point(i/7,i%2,.48)
     bar(a,b,.055,navy)
     // Bolted steel gusset plate + sun-gold rivet head at every outer truss node.
     block(m[0]+.02,m[1],m[2],.055,.26,.28,navy,plum,.04)
     drum(m[0]+.075,m[1],m[2],.07,.065,gold,0,6)
     if(i===3||i===5){
       const [,h,z]=point(i/7,0,0)
       drum(X,h-.27,z,.38,.3,navy);drum(X,h-.45,z,.33,.075,sun)
       glowDisc(X+.04,h-.49,z,.52,.52,1,sun,.36)
       lightCone(X,h-.49,z,.32,1.15,2.45,'#ffe894',.13)
     }
   }
   // Hydraulic pivot knuckle & angled rose-gold damper bracing boom shoulder to armor collar.
   const z=Z+2.03*s
   drum(X,7.94,z,.71,1.38,plum,0);drum(X+.72,7.94,z,.5,.17,rose,0)
   drum(X+.85,7.94,z,.26,.15,gold,0);drum(X+.94,7.94,z,.115,.065,sun,0,6)
   bar([X+.56,8.56,Z+s*1.82],[X+.48,8.12,Z+s*2.95],.075,rose)
   bar([X+.58,8.58,Z+s*1.76],[X+.52,8.32,Z+s*2.42],.095,gold)
   // End capstan winch drum with layered crimson-rose webbing coils & warm warning lamp.
   drum(X,H,end,.57,1.98,ink,2)
   for(let i=-5;i<=5;i++)drum(X,H,end+i*.14,.66,.118,i%2?rose:plum,2)
   for(const side of both){
     drum(X,H,end+.84*side,.81,.26,navy,2)
     drum(X,H,end+1.05*side,.73,.2,gold,2)
     drum(X,H,end+1.16*side,.42,.095,orange,2)
     drum(X,H,end+1.25*side,.19,.11,ink,2,6)
   }
   orb(X+.56,H+.58,end,.11,.13,.11,gold,cream,6)
   glowDisc(X+.62,H+.58,end,.24,.24,0,sun,.4)
   block(X,H-.72,end,1.02,.46,1.18,orange,gold,.1)
   drum(X,H-.93,end,.25,1.1,plum,0);drum(X+.6,H-.93,end,.14,.14,sun,0)
   // Left hoist: twin-sheave hook block, twin cables + segmented steel chain lifting 5 ribbed brass counterweight discs.
   if(s<0){
     block(X,8.02,end,.66,.44,.74,navy,gold,.08)
     for(const dz of [-.2,.2]){
       bar([X,H-.85,end+dz],[X,7.95,end+dz],.034,steel)
       drum(X,8.0,end+dz,.21,.12,gold,0,8)
     }
     chain([X,7.8,end],[X,7.1,end],5,.062,steel,cream)
     drum(X,7.06,end,.3,.22,navy,0,8)
     for(const y of [7.62,7.14,6.74,6.12,5.50]){
       drum(X,y,end,y>7?.26:.88,.36,'#b45422')
       drum(X,y+.12,end,y>7?.28:.91,.16,gold)
       if(y<7)drum(X,y-.15,end,.82,.06,sun)
     }
     drum(X,6.05,end,.44,1.62,orange)
   }
 }
 // Central enamel housing, scalloped teal shoulder pauldrons, armored backlit RECEIVING nameplate & winged crest.
 block(X,7.82,Z,1.44,1.62,3.95,orange,gold,.24)
 block(X,8.49,Z,1.6,.54,4.96,ocean,aqua,.26)
 for(const s of both){
   block(X+.22,8.62,Z+s*1.86,1.2,.44,1.06,ocean,mint,.16)
   drum(X+.84,8.62,Z+s*1.82,.14,.1,gold,0,6)
 }
 block(X,7.04,Z,1.6,.94,4.66,'#c24a24',gold,.26)
 // Armored gold frame + corner hex bolts + glowing cyan backlit rim around RECEIVING nameplate.
 block(X+.78,7.05,Z,.16,.84,4.34,orange,gold,.06)
 block(X+.835,7.05,Z,.06,.78,4.2,'#46f4f0',mint)
 block(X+.845,7.05,Z,.06,.73,4.12,navy,ocean)
 for(const sy of both)for(const sz of both)drum(X+.895,7.05+sy*.35,Z+sz*2.08,.065,.07,gold,0,6)
 sign('Receiving',X+.892,7.05,Z,4.04,.68,'#09546c',Math.PI/2,cream)
 glowDisc(X+.908,7.05,Z,2.25,.55,0,'#54f4ff',.16)
 for(const s of [-1,0,1]){
   drum(X,6.5,Z+s*1.81,.32,.32,navy);drum(X,6.32,Z+s*1.81,.28,.07,sun)
   glowDisc(X+.05,6.28,Z+s*1.81,.52,.52,1,sun,.4)
   lightCone(X,6.28,Z+s*1.81,.3,1.25,2.7,'#ffe892',.15)
 }
 block(X+.82,7.97,Z,.22,.92,2.45,orange,gold,.1)
 badge(X+.955,7.97,Z,.57)
 // Charming smiling navy-and-gold robot trolley face with rotary ear-pods, gold crown crest & glowing expression.
 const head=(u,v,t=0)=>[X+.87+.32*v+.09*u+t,9.19+v,Z+u]
 const bezel=(w,h,t)=>Array.from({length:16},(_,i)=>head(w*cos(i*tau/16),h*sin(i*tau/16),t))
 const a=bezel(1.58,.89,-1.43),b=bezel(1.82,1.01,-.16),d=bezel(1.66,.88,.04),g=bezel(1.49,.76,.085)
 cap(a,navy);join(a,b,plum,orange);join(b,d,gold,sun);join(d,g,orange,gold)
 for(let i=0;i<16;i++)tri(head(0,0,.087),g[i],g[(i+1)%16],'#0b122a','#1e1c4e','#1d2666')
 // Crown fin & glowing mint brow jewel on top of robot head.
 block(X+.98,10.24,Z,.44,.22,.94,orange,gold,.06)
 orb(X+1.22,10.28,Z,.08,.11,.14,mint,cream,6)
 // Rotary temple ear-pods, glowing oval eyes + halos, rosy cheek pips & luminous curved mint smile.
 for(const s of both){
   drum(...head(s*1.85,0,-.45),.38,.28,plum,2,8)
   drum(...head(s*1.99,0,-.45),.26,.14,gold,2,8)
   drum(...head(s*2.07,0,-.45),.13,.08,aqua,2,6)
   const ep=head(s*.68,.04,.12)
   orb(...ep,.12,.26,.23,cream,'#ffffff',9)
   glowDisc(ep[0]+.04,ep[1],ep[2],.38,.36,0,'#fff8c4',.35)
   orb(...head(s*1.02,-.2,.105),.04,.08,.11,rose,'#ff9ec2',6)
   for(const t of [-1,1])drum(...head(s*1.32,t*.57,.02),.065,.07,plum,0,6)
 }
 for(let i=-4;i<4;i++)bar(head(i*.12,-.42+i*i*.012,.145),head((i+1)*.12,-.42+(i+1)**2*.012,.145),.058,mint,.058)
 glowDisc(...head(0,-.34,.15),.62,.24,0,mint,.28)
 quad(head(0,.68,.115),head(.24,.44,.115),head(0,.19,.115),head(-.24,.44,.115),cream,mint,aqua,mint)

 // Right hoist: twin-sheave pulley block, twin cables + segmented center chain, spreader bar & banded teal freight crate.
 const Q=81.69
 block(X,8.32,Q,.68,.46,.92,navy,gold,.09)
 for(const dz of [-.28,.28]){
   bar([X,9.25-.85,Q+dz],[X,8.35,Q+dz],.034,steel)
   drum(X,8.32,Q+dz,.21,.12,gold,0,8)
 }
 chain([X,8.12,Q],[X,7.52,Q],5,.06,steel,cream)
 block(X,7.48,Q,.34,.18,1.94,orange,gold,.04)
 for(const s of both)drum(X,7.48,Q+s*.88,.14,.22,navy,0,6)
 for(let i=-3;i<=3;i++)block(X,5.09,Q+.429*i,1.98,.13,.35,navy,steel)
 for(const side of both){
   block(X+.96*side,5.11,Q,.13,.28,3.18,orange,gold)
   block(X,5.11,Q+1.49*side,2,.28,.16,orange,sun)
   for(const s of both){
     const stud=[X+.91*side,5.25,Q+1.38*s],corner=[X+.76*side,6.44,Q+1.22*s],sp=[X+side*.14,7.45,Q+s*.86]
     bar(stud,corner,.056,rose);bar(corner,sp,.054,rose)
     orb(...corner,.125,.12,.12,rose,cream)
     // Chamfered gold corner bumper on the hoisted freight crate.
     block(X+.84*side,6.32,Q+1.32*s,.22,.26,.22,orange,sun,.04)
     drum(X+.6*side,4.97,Q+.91*s,.21,.06,sun)
     glowDisc(X+.6*side,4.92,Q+.91*s,.38,.38,1,sun,.28)
   }
 }
 block(X,5.8,Q,1.78,1.1,2.8,ocean,'#20e4cf',.25)
 block(X,6.4,Q,1.59,.21,2.62,aqua,mint,.24)
 block(X,6.55,Q,1.14,.16,2.23,orange,gold,.18)
 for(const s of both){
   block(X+s*.91,5.56,Q,.07,.09,2.7,rose)
   block(X+s*.91,6.08,Q,.06,.075,2.7,gold)
   for(const z of [-.96,-.51,.51,.96])bar([X+s*.935,5.22,Q+z*1.15],[X+s*.935,6.42,Q+z],.046,rose)
   bar([X+s*.935,5.28,Q-.98],[X+s*.935,6.34,Q-.05],.032,rose)
   bar([X+s*.935,5.28,Q+.98],[X+s*.935,6.34,Q+.05],.032,rose)
   block(X,5.56,Q+1.41*s,1.46,.09,.05,rose)
 }
 badge(X+.962,5.96,Q,.38)
 badgeZ(X,5.96,Q-1.425,.32,-1)
 return {X,Q}
}
