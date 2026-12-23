// Front walk: the two open shop windows in the rock beside the arch.
import {addScaled} from '../core/points.mjs'
import {cos,sin} from '../core/scene-context.mjs'
import {pi,gold,honey,light,bronze,ink,deep,teal,mint,pearl,up,seams} from './front-walk-palette.mjs'
import {tau} from '../core/math.mjs'

export function buildFrontWalkWindows({oval,blade,pipe,cutBox,quad,lantern,tone,tri,boxSet,jewel,rocketToy,eye,lathe}){
 // Finned, brass-shod express used both in the window demonstration and in the child's arms.
 function engine(x,y,z,r,body=teal){
   const p=(a,b,c=0)=>[x+r*a,y+r*b,z+r*c]
   oval(p(0,0),.54*r,.19*r,.205*r,body,mint,9)
   oval(p(0,-.14),.54*r,.056*r,.2*r,ink,bronze,7)
   for(const s of seams){
     for(let i=-1;i<2;i++){
       oval(p(.15+.14*i,.02,s*.183),.088*r,.092*r,.037*r,gold,light,6)
       oval(p(.15+.14*i,.024,s*.206),.053*r,.072*r,.024*r,'#ff5965',light,6)
     }
     blade(p(-.28,.13,s*.09),p(.42,.34,s*.24),[.076*r,-.084*r,s*.028*r],teal,mint,[0,.033*r,-.045*r])
     pipe([p(-.47,-.065,s*.11),p(-.19,-.11,s*.2),p(.42,-.11,s*.18)],.018*r,honey,4)
   }
   oval(p(-.25,.069),.196*r,.121*r,.201*r,ink,'#206799',7)
   oval(p(-.49,.01),.1*r,.135*r,.132*r,gold,honey)
   oval(p(-.535,.018,-.052),.084*r,.094*r,.093*r,light,pearl)
 }
 function parcel(p,w,c){
   const [x,y,z]=p
   cutBox(p,w,w*.73,w*.76,c)
   cutBox(p,w*.16,w*.746,w*.78,honey)
   cutBox(p,w*1.014,w*.113,w*.785,gold)
   for(const s of seams)blade([x,y,z-w*.406],[x+s*w*.27,y,z-w*.41],[0,w*.12,0],honey,pearl,[0,0,-w*.025])
 }
 // Two open shop windows nested in the existing rock line. Neither counter projects onto the crossing to parking.
 for(const s of seams){
   const X=s*9.83,Z=-17.98
   const at=(u,h,v=0)=>[X+u,h,Z+v]
   // Warm sunlit amber interior back-panel + dark frame recess.
   cutBox(at(0,1.78,1.07),5.72,3.58,.24,'#652d46')
   quad(at(-2.68,1.04,.86),at(2.68,1.04,.86),at(2.68,3.16,.86),at(-2.68,3.16,.86),'#9b4338','#9b4338','#f8aa4c','#f8aa4c')
   for(const e of seams){
     cutBox(at(e*2.82,1.75,.25),.26,3.52,1.94,bronze)
     cutBox(at(e*2.82,1.5,-.74),.135,3.04,.14,honey)
     // Wrought-brass angled awning brackets & hanging warm amber corner lanterns under each awning.
     pipe([at(e*2.78,2.55,-.72),at(e*2.78,3.15,-1.04)],.042,gold,4)
     pipe([at(e*2.62,3.34,-1.02),at(e*2.62,2.98,-1.02)],.018,bronze,3)
     lantern(at(e*2.62,2.78,-1.02),.34)
   }
   // Crisp cream-butter & coral-red striped awning with dark underside soffit and brass valance.
   quad(at(-2.98,3.92,.96),at(2.98,3.92,.96),at(2.98,3.32,-1.04),at(-2.98,3.32,-1.04),'#3f1f3e')
   for(let i=0;i<11;i++){
     const u=(i-5)*.548,c=i%2?'#ffdf9e':'#eb4d4b'
     const corners=[at(u-.27,4.01,1),at(u+.27,4.01,1),at(u+.27,3.38,-1.08),at(u-.27,3.38,-1.08)]
     quad(...corners,c,c,tone(c,1.18),tone(c,1.18))
     const [,,a,b]=corners, m=at(u,3.1,-1.08)
     quad(a,b,addScaled(b,up,-.18),addScaled(a,up,-.18),c)
     tri(addScaled(a,up,-.18),addScaled(b,up,-.18),m,c,c,honey)
     pipe([addScaled(b,up,-.18),m,addScaled(a,up,-.18)],.024,honey,4)
   }
   pipe([at(-3.02,3.4,-1.08),at(3.02,3.4,-1.08)],.052,honey)
   cutBox(at(0,.52,.18),5.68,1.04,1.24,bronze)
   for(let y of [.09,.98,2.98])cutBox(at(0,y,-.47),5.64,.105,.25,honey)
   for(let j=0;j<4;j++){
     const u=(j-1.5)*1.36
     // Framed recessed shadowbox display bays along the lower counter plinth.
     cutBox(at(u,.52,-.46),1.28,.75,.11,gold)
     cutBox(at(u,.52,-.485),1.16,.63,.1,j%2?'#421a6e':'#144a62')
     if(s<0){
       boxSet(at(u,.52,-.54),.98,.5,.08,j%2?'#322866':'#205468',j%2?'#ff7c4c':mint)
       engine(...at(u,.49,-.64),.82,j%2?'#e3485a':teal)
     }else{
       parcel(at(u,.54,-.58),.58,j%2?teal:'#b347a0')
       jewel(at(u,.54,-.82),.055,light)
     }
   }
   if(s<0){
     // Illuminated upper back shelves stocked with tiny readable rockets, boxes and star globes.
     for(const sy of [1.85,2.42]){
       cutBox(at(.92,sy,.64),3.05,.07,.38,gold)
       for(let k=0;k<5;k++){
         const ux=-.28+k*.58
         if(k%3===0)rocketToy(at(ux,sy+.04,.58),.48,k%2?teal:'#ff5872',honey)
         else if(k%3===1)boxSet(at(ux,sy+.22,.6),.42,.34,.22,'#8235a8',honey)
         else oval(at(ux,sy+.2,.58),.15,.19,.15,'#35dfcb',light,6)
       }
     }
     // Giant grinning turquoise 3-eyed windup conductor with brass shoulder windup key & uniform coat.
     const head=at(-1.15,2.26,-.26)
     oval(at(-1.16,1.42),.56,.74,.52,'#7c296b','#d94668')
     // Brass uniform belt, lapels, collar and twin shoulder epaulets.
     cutBox(at(-1.16,1.38,-.52),.14,.58,.08,honey)
     for(const e of seams){
       oval(at(-1.16+e*.48,1.74,-.16),.2,.1,.16,gold,light,6)
       jewel(at(-1.16+e*.18,1.52,-.54),.048,light)
       jewel(at(-1.16+e*.18,1.28,-.54),.048,honey)
     }
     // Iconic giant gleaming brass windup key jutting out to the conductor's left.
     pipe([at(-1.62,1.72,-.22),at(-2.22,1.84,-.28)],.072,gold,6)
     for(const e of seams){
       const kLoop=Array.from({length:11},(_,i)=>at(-2.26-.22*cos(i*tau/10),1.84+e*.24+.22*sin(i*tau/10),-.28))
       pipe(kLoop,.054,honey,5)
     }
     oval(head,.95,.6,.62,'#11a8ac',mint,12)
     for(const j of [-1,0,1]){
       const p=addScaled(head,[j*.46,.1-j*j*.07,-.55+.11*j*j])
       oval(p,.228,.246,.115,light,pearl);eye(addScaled(p,[.023,0,-.088]),.128)
     }
     // Wide cheerful grinning mouth with bright cream tooth strip.
     pipe([at(-1.68,2.01,-.69),at(-1.39,1.88,-.75),at(-1.08,1.86,-.76),at(-.74,2.03,-.69)],.058,ink)
     pipe([at(-1.58,1.98,-.72),at(-1.36,1.9,-.77),at(-1.09,1.89,-.78),at(-.82,2,-.72)],.03,pearl)
     lathe(head,[[.45,.68,.52,deep],[.54,.76,.62,honey],[.79,.85,.6,'#a73878'],[.93,0,0,'#f4326c']])
     jewel(at(-1.15,2.96,-.84),.128,mint)
     for(const e of seams){
       pipe([at(-1.13+e*.37,1.55),at(-1.09+e*.74,1.33,-.4),at(-.8+e*.62,1.56,-.8)],.126,teal)
       oval(at(-.8+e*.62,1.56,-.8),.19,.16,.162,honey,light)
     }
     // Gleaming brass hand crank & miniature curved track supporting a 3-car colorful express display.
     pipe([at(-.18,1.56,-.8),at(.13,1.56,-.8),at(.13,1.28,-.8),at(.44,1.28,-.8)],.076,gold)
     jewel(at(.44,1.28,-.8),.1,light)
     pipe([at(.18,1.12,-.36),at(1.3,1.12,-.52),at(2.58,1.12,-.32)],.045,honey,5)
     engine(...at(.96,1.44,-.44),1.48,teal)
     engine(...at(2.14,1.42,-.34),1.18,'#e5456f')
     oval(at(1.62,1.4,-.39),.3,.17,.17,'#ffae34',light,7)
   }else{
     // Illuminated dark-navy oval mascot/parcel seal sign above the right pickup clerk.
     cutBox(at(-1.15,2.58,.32),1.72,.84,.12,gold)
     cutBox(at(-1.15,2.58,.26),1.54,.68,.12,deep)
     oval(at(-1.15,2.58,.18),.28,.22,.06,honey,light,8)
     for(const e of seams)blade(at(-1.15+e*.22,2.58,.18),at(-1.15+e*.66,2.66,.16),[0,.09,0],gold,light)
     jewel(at(-1.15,2.58,.14),.08,mint)
     // Cheerful pickup clerk handing a star-ribboned gift parcel across the counter.
     oval(at(-1,1.41,.01),.46,.64,.38,'#2c558e','#65c7d6')
     oval(at(-1,2.05,-.13),.56,.5,.44,'#c55ba0','#ffa890')
     for(const e of seams){
       eye(at(-1+e*.21,2.11,-.55),.108)
       pipe([at(-1+e*.18,2.45,-.12),at(-1+e*.34,2.66,-.16)],.032,honey,4)
       jewel(at(-1+e*.34,2.66,-.16),.062,mint)
       pipe([at(-1+e*.34,1.59),at(-.68+.49*e,1.54,-.68)],.084,'#df68aa')
     }
     parcel(at(-.67,1.56,-.69),.68,teal)
     // Three-tier slatted wooden gift-basket shelf unit brimming with nested ring-handled baskets.
     for(const [row,sy] of [1.14,1.84,2.48].entries()){
       cutBox(at(1.22,sy-.04,.24),2.62,.07,.68,bronze)
       for(let j=0;j<3;j++){
         const u=.28+j*.86
         const stacks=row===0?3:2
         for(let i=0;i<stacks;i++){
           const y=sy+.04+i*.125
           lathe(at(u,y,.18),[[0,.21,.19,bronze],[.22,.31,.24,honey],[.25,.33,.27,light]],7)
         }
         pipe(Array.from({length:9},(_,i)=>at(u+.27*cos(i*pi/8),sy+.38+.31*sin(i*pi/8),.18)),.03,honey,4)
       }
     }
   }
 }
 return {engine,parcel}
}
