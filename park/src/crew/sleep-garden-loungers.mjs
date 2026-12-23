// Off-duty visitors in the sleep garden. They go into people1, so Hide guests removes them.
import {TAU,Y} from './campus-kit.mjs'
import {sin,cos} from '../core/scene-context.mjs'

export function buildLoungers({paintInto,group,couch,o,quad,tri,stem,disc,put}){
    // Off-duty visitors remain switchable with the other crew. The usher's trailing ruff
    // follows the curve of the bed, with four closed drowsy eyelids over an open moon storybook.
    paintInto('people1');group('people1')
    {
       const at=(d,y,r=0)=>couch(1.897+d/3.4,y,3.323+r)
       o(...at(.48,.548),.85,.074,.29,'#2c2142',0,3.62)
       const body=[[.08,.944,.133],[.18,.856,.205],[.45,.799,.232],[.76,.728,.188],[.9,.752,.222],[1.12,.702,.302],[1.35,.628,.322]]
       const skin=(i,k)=>{
          const [x,y,r]=body[i],a=k*TAU/20,t=r*(i>=4&&k%2?.72:1)
          return at(x+(i===6&&k%2?.065:0),Math.max(.515,y+t*sin(a)),t*cos(a))
       }
       for(let i=1;i<body.length;i++)for(let k=0;k<20;k++){
          const A=i<4?'#b3365a':k%2?'#29a6b5':'#84e7d6', B=i<4?'#ff7864':k%2?'#7c8fd1':'#45c4b8'
          quad(skin(i-1,k),skin(i-1,k+1),skin(i,k+1),skin(i,k),A,B,i===6?'#f6c9bc':B,i===6?'#ffe8b8':A)
          if(i===6)tri(skin(i,k),skin(i,k+1),at(1.345,.635),'#b3f0d4','#54b5b6','#1a4966')
       }
       // Smooth turquoise head + rounded crown tuft
       o(...at(-.078,1.104),.33,.292,.286,'#44ddc4')
       o(...at(-.14,1.355),.105,.12,.105,'#57d1c3')
       // Four arched drowsy plum-magenta eyelids with curved sleeping lashes
       for(let i=0;i<4;i++){
          const u=(i-1.5)*.142, dy=1.206-u*u*1.34
          const eye=at(-.024+u,dy,.186-u*u*1.43)
          o(...eye,.092,.108,.078,'#f66b98')
          o(...at(-.024+u,dy+.034,.206-u*u*1.43),.062,.042,.045,'#ffa0be')
          stem([-1,0,1].map(k=>[...at(-.008+u+k*.078,dy-.018+.024*k*k,.258-u*u*1.43),.014]),['#321d46'],4)
       }
       // Ruffled cream-and-coral scalloped collar
       for(let k=0;k<16;k++){
          const collar=t=>at(.12+(t%2?.082:0),.967+.198*sin(t*TAU/16),.276*cos(t*TAU/16))
          tri(at(.115,.957),collar(k),collar(k+1),'#fdd0a0',k%2?'#fff4c4':'#d48a70','#fff6d6')
       }
       // Slender turquoise arms cradling an open indigo-and-gold moon storybook
       for(const s of [-1,1]){
          stem([[...at(.21,.839,s*.162),.044],[...at(.37,.645,s*.231),.055],[...at(.69,.88,s*.216),.052]],['#136d83','#2594a4','#74e0cd'])
          o(...at(.67,.891,s*.201),.088,.066,.074,'#60e6d2')
          for(const [lift,c] of [[0,'#ffae5c'],[.02,'#fff3c2'],[.034,'#533e8c']]){
             const page=(t,u)=>at(.702+s*.21*t,.968+lift+.082*t,u*.195)
             quad(page(0,-1),page(1,-1),page(1,1),page(0,1),c,c,c,c)
          }
          // Glowing golden crescent & star illustrations on open pages
          o(...at(.702+s*.105,1.045,.02),.044,.044,.012,'#ffe378',0,0,0,true)
          for(let k=0;k<3;k++){
             const mark=t=>at(.702+s*.21*t,1.008+.082*t,-.09+k*.042)
             stem([[...mark(.2),.006],[...mark(.82),.006]],['#ffe38a'],3)
          }
       }
       // Iconic 8-spoke gold wheel-and-star uniform chest badge
       const [bx,by,bz]=at(.326,.975,.158)
       o(bx,by,bz,.086,.082,.054,'#ffe46b',0,-.62,0,true)
       o(bx-.018,by+.018,bz+.033,.056,.054,.04,'#4d3668')
       for(let i=0;i<8;i++)o(bx-.034+.045*cos(i*TAU/8),by+.021+.042*sin(i*TAU/8),bz+.068,.012,.012,.012,'#ffd562',0,0,0,true)
    }
    // Saffron pear-shaped crewmate on the central planter bench winding magenta yarn from a woven basket.
    {
       const p=(u,h,v=0)=>[-61.035-u*.52-v*.85,h,12.805-u*.85+v*.52]
       disc(-61.035,.542,12.805,.25,.31,'#5c2c3a','#9b5139')
       // Sculpted faceted pear body + pointy crown finial + cozy cream shoulder shawl
       const pear=[[0,.56,.24],[0,.74,.27],[.015,.94,.23],[.03,1.12,.22],[.038,1.28,.15],[.042,1.43,.045]]
       stem(pear.map(([u,h,r])=>[...p(u,h,.01),r]),['#e59236','#ffbd42','#ffd86b','#f2a33a','#c97334'],10,0)
       // Cozy cream wrap collar
       for(let k=0;k<10;k++){
          const a0=TAU*k/10, a1=a0+TAU/10
          const c0=p(.02+.23*cos(a0),.96,.01+.23*sin(a0)), c1=p(.02+.23*cos(a1),.96,.01+.23*sin(a1))
          const d0=p(.01+.27*cos(a0),.82,.01+.27*sin(a0)), d1=p(.01+.27*cos(a1),.82,.01+.27*sin(a1))
          quad(c0,c1,d1,d0,'#f7e6bf','#fff4d4','#e8c796','#d8b282')
       }
       for(const s of [-1,1]){
          // Folded lavender translucent ear-fins
          o(...p(.02+s*.2,1.26),.095,.21,.095,'#b389d9',s*.72,0,.3)
          o(...p(.02+s*.19,1.24,.03),.06,.14,.05,'#dfc0f7',s*.72,0,.3)
          // Happy closed crescent sleeping eyes + rosy cheeks
          stem([-1,0,1].map(k=>[...p(.03+s*.085+k*.032,1.145-.012*k*k,.218),.011]),['#48213a'],4)
          o(...p(.03+s*.12,1.105,.205),.032,.022,.02,'#f78874')
          // Soft pleated lavender lounge pants + striped coral/gold slippers
          stem([[...p(s*.096,.582,.016),.092],[...p(s*.099,.533,.298),.088],[...p(s*.095,.19,.349),.072]],['#8f74b5','#d0b8e6','#f3e4f9'])
          o(...p(s*.098,.133,.405),.134,.075,.09,'#f2635c',0,-.5)
          o(...p(s*.098,.178,.418),.094,.034,.044,'#ffc052')
       }
       // Three mitten hands winding the vivid berry-magenta yarn skein
       for(const s of [-1,0,1]){
          stem([[...p(.19*s,.88,.032),.044],[...p(.29*s,.749,.174),.043],[...p(.124*s,.836+.072*s,.31),.038]],['#c26624','#ffbe38','#ffe07c'])
          o(...p(.124*s,.836+.072*s,.31),.058,.066,.046,'#ffc43c')
       }
       o(...p(.04,.837,.324),.122,.125,.122,'#d13a75')
       for(let i=0;i<5;i++)o(...p(.04,.78+.028*i,.324),.12,.013,.118,'#ff8fa0',.28,.4,.48)
       // Woven yarn basket with braided rim & colorful wool skeins
       put('flute',-60.75,Y+.653,13.29,.218,.235,.218,'#a85a42',Math.PI)
       put('post',-60.75,Y+.76,13.29,.225,.04,.225,'#e39d5c')
       for(let k=0;k<3;k++)o(-60.75+.09*cos(k*2.1),.785,13.29+.09*sin(k*2.1),.098,.094,.092,['#ff8d68','#b08ede','#e63b78'][k])
       stem([[-60.8,.835,13.34,.009],[-61.18,.599,13.29,.009],[...p(.04,.85,.32),.009]],['#fa588c'],3)
    }
}
