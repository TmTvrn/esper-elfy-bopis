// The reflecting pool of the sleep garden: coping, water net, stepping stones, reeds, lotus and candles.
import {Y,TAU} from './campus-kit.mjs'
import {sin,cos} from '../core/scene-context.mjs'
import {randomAt} from '../core/random.mjs'

export function buildReflectingPool({rect,disc,block,put,glowPool,quad,o,polar,tri,halo}){
    // ---- Reflecting Pool Oasis (x -65.1..-61.9, z 8.5..12.7) ----
    // Deep indigo basin, warm beveled wood coping, scalloped brass arch skirt + diamond markers,
    // luminous teal gradient water with crisp polygonal caustics, smooth river stones, beveled
    // stepping stones, faceted lily pads, blooming pink/ivory lotuses, and floating candle-lanterns.
    rect(-65.1,8.5,-61.9,12.7,Y,.34,'#1c254b')
    disc(-63.5,.008,10.6,2.04,2.4,'#211a32','#3b2d55')
    for(const s of [-1,1]){
       // Warm beveled timber coping with golden chamfer edge highlight
       for(const [y,h,c] of [[.055,.075,'#874834'],[.312,.062,'#9c4e35'],[.374,.068,'#e89852'],[.414,.02,'#ffd080']]){
          block(-63.5,y,10.6+s*2.02,3.26,h,.184,c)
          block(-63.5+s*1.52,y,10.6,.184,h,3.92,c)
       }
       // Scalloped golden-brass arch filigree + glowing faceted diamond markers along all 4 sides
       for(let i=0;i<5;i++){
          const gx=-63.5+s*1.61, gz=8.92+i*.84
          const qx=-64.81+i*.65, qz=10.6+s*2.11
          // Glowing faceted diamond lantern marker + warm additive floor glow pool
          for(const [x,z,alongX] of [[gx,gz,false],[qx,qz,true]]){
             put('stone',x,Y+.195,z,.066,.094,.066,'#ff9e34',0,0,0,true)
             put('stone',x+(alongX?0:s*.02),Y+.2,z+(alongX?s*.02:0),.044,.058,.044,'#fff5b8',0,0,0,true)
             glowPool(x+(alongX?0:s*.16),.016,z+(alongX?s*.16:0),.28,.28,'#ff9a3e',8)
             // Scalloped brass arch trim beside each marker on the indigo skirt
             const span=alongX?.28:.34
             for(let a=0;a<4;a++){
                const u0=-span+a*(span/2), u1=u0+span/2, archH=.12+.14*sin(Math.PI*(a+.5)/4)
                const p0=alongX?[x+u0,archH,z+s*.006]:[x+s*.006,archH,z+u0]
                const p1=alongX?[x+u1,archH,z+s*.006]:[x+s*.006,archH,z+u1]
                const q0=[p0[0],p0[1]+.026,p0[2]], q1=[p1[0],p1[1]+.026,p1[2]]
                quad(p0,p1,q1,q0,'#d48742','#ffce72','#ffe190','#b86d38')
             }
          }
       }
    }
    // Luminous radial/diagonal teal-to-aquamarine water mesh + crisp polygonal caustic net
    const wnX=14, wnZ=18
    const water=(i,j)=>[-64.96+2.92*(i+.26*sin(3.8*j+i*1.3))/wnX,.36,8.64+3.92*(j+.24*cos(i*2.9+j*1.1))/wnZ]
    const sea=(i,j)=>{
       const dx=(i/wnX-.52)*2, dz=(j/wnZ-.52)*2, dist=Math.hypot(dx,dz)
       if(dist>.88)return ['#0b4661','#0e546e','#126179'][(i+j)%3]
       if(dist>.52)return ['#117389','#158898','#1b999c','#137c8f'][(i*3+j*5)%4]
       return ['#1daaa3','#27bbb0','#18979d','#31c5b6'][(i*2+j*7)%4]
    }
    for(let i=0;i<wnX;i++)for(let j=0;j<wnZ;j++){
       const a=water(i,j),b=water(i+1,j),c=water(i+1,j+1),d=water(i,j+1)
       quad(a,b,c,d,sea(i,j),sea(i+1,j),sea(i+1,j+1),sea(i,j+1))
       // Graphic crystalline mint-cyan caustic net lines along cell edges
       if((i+j)%2===0){
          const mk=(p,dx,dz)=>[p[0]+dx,.363,p[2]+dz]
          quad(mk(a,0,0),mk(b,0,0),mk(b,.015,.018),mk(a,.015,.018),'#52d4cc','#b2fff0','#6ee8d8','#3db3b5')
       }
       if((i*2+j)%3===0){
          const mk=(p,dx,dz)=>[p[0]+dx,.3635,p[2]+dz]
          quad(mk(a,0,0),mk(d,0,0),mk(d,.018,.012),mk(a,.018,.012),'#48c7c4','#9cfbe8','#62e0d4','#349fa8')
       }
    }
    // Five sculpted beveled stepping stones angling across the teal water
    for(let i=0;i<5;i++){
       const x=-64.38+i*.438, z=9.21+i*.69
       disc(x,.367,z,.42,.38,'#0b2c3e','#125a70',10)
       put('post',x,Y+.405,z,.325,.088,.265,'#6f718c')
       put('flute',x,Y+.465,z,.33,.062,.268,'#e4dbce')
       disc(x,.497,z,.22,.18,'#f4eee2','#d6ccc4',8)
    }
    // Smooth faceted river stones clustered along the shallow pool corners
    for(const [rx,rz,rs,rc] of [
       [-64.78,12.35,.15,'#5e637d'],[-64.52,12.44,.12,'#82879e'],[-64.82,11.98,.11,'#4d6678'],
       [-62.18,12.36,.16,'#676b85'],[-62.42,12.42,.12,'#9694a6'],[-62.16,12.02,.10,'#547380'],
       [-64.75,8.92,.14,'#5d647d'],[-64.48,8.78,.11,'#84849a'],
       [-62.22,8.85,.15,'#646a82'],[-62.55,8.76,.11,'#7d8a96']
    ]){
       disc(rx,.365,rz,rs*1.3,rs*1.2,'#0c3448','#115a6e',8)
       o(rx,.385,rz,rs,rs*.55,rs*.86,rc,0,rx*3)
    }
    // Clumps of upright folded jade/chartreuse reeds with pale-mint ripple rings
    for(const [x,z] of [[-64.67,10.41],[-64.58,12.18],[-62.47,9.02],[-62.21,11.25]]){
       disc(x,.365,z,.24,.22,'#194957','#4ec2b8',10)
       for(let i=0;i<7;i++){
          const a=i*2.4, tip=polar(x,.84+.64*randomAt(i+x),z,.19,a)
          for(const s of [-1,1])tri(polar(x,.361,z,.105,a),polar(x,.62,z,.155,a+s*.303),tip,'#0c4052',s<0?'#1f7a68':'#98bd4f','#e0f26b')
       }
    }
    // Notched faceted lily pads + 2-tier blooming pink-to-ivory lotus blossoms
    for(const [x,z,sz,bloom] of [
       [-63.45,11.67,1.08,true],[-64.27,11.2,.96,true],[-62.88,9.61,1.04,true],
       [-62.55,10.08,.92,true],[-63.78,11.95,.68,false],[-62.66,9.28,.64,false]
    ]){
       disc(x,.366,z,.31*sz,.29*sz,'#0b3648','#10566b',10)
       const p=i=>polar(x,.382,z,.275*sz,TAU*i/12+x)
       for(let i=0;i<11;i++)tri([x,.376,z],p(i),p(i+1),'#174d60','#6eb558',i%2?'#88da70':'#3da882')
       if(bloom){
          // Outer rose-pink petals
          for(let i=0;i<8;i++){
             const a=i*TAU/8
             for(const s of [-1,1])tri([x,.392,z],polar(x,.45,z,.128*sz,a+s*.39),polar(x,.52+.03*(i%2),z,.152*sz,a),'#b51d62','#ff6b9e','#ffd4e5')
          }
          // Inner cupped ivory-blush petals
          for(let i=0;i<6;i++){
             const a=i*TAU/6+.3
             for(const s of [-1,1])tri([x,.415,z],polar(x,.485,z,.078*sz,a+s*.42),polar(x,.545,z,.086*sz,a),'#ff8cb4','#ffcadc','#fff8e6')
          }
          put('stone',x,Y+.505,z,.052*sz,.068*sz,.052*sz,'#fff6b0',0,0,0,true)
          halo(x,.51,z,.22*sz,.18*sz,'#ff9ec4',0,0)
       }
    }
    // Floating tiny candle-lanterns: fluted ivory-peach lotus cups + glowing golden flames + ripples
    for(const [x,z] of [[-63.1,11.1],[-64.15,11.95],[-62.55,10.65],[-63.7,9.75]]){
       glowPool(x,.368,z,.32,.28,'#ffaa48',10)
       for(let i=0;i<6;i++){
          const a=TAU*i/6, b=a+TAU/6
          tri([x,.38,z],polar(x,.425,z,.105,a),polar(x,.425,z,.105,b),'#ffb870',i%2?'#fff0cf':'#ffd0a2','#fff6dc')
       }
       put('post',x,Y+.405,z,.042,.042,.042,'#fff3cc',0,0,0,true)
       put('stone',x,Y+.455,z,.024,.048,.024,'#ffffcc',0,0,0,true)
       halo(x,.47,z,.24,.24,'#ffbe55',0,0)
    }
    // Shimmering broken golden-amber vertical lantern reflections on the water
    for(const [x,z] of [[-64.22,11.82],[-62.67,10.89],[-63.54,9.43],[-64.45,12.1]])for(let i=0;i<14;i++){
       const c=i%3===0?'#fff096':'#ff9c5e'
       disc(x+.072*sin(i*2.9),.367,z+.052*i,.022+randomAt(i)*.11,.018,c,'#46968e',5)
    }
}
