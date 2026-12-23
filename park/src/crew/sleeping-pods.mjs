// The three sleeping pods of the sleep garden, each in its alcove with a reading shelf.
import {WOOD,Y,PEACH,TAU} from './campus-kit.mjs'
import {cos,sin} from '../core/scene-context.mjs'

export function buildSleepingPods({planter,spray,tree,i0,pc,block,quad,tri,halo,o,drop,put,disc,rosette}){
    planter(-65.4,.35,-52.9,1.15,.42,WOOD[0])
    for(let i=0;i<8;i++)spray(-65+i*1.6,.43,.75,.58,i,true)
    for(const x of [-61.5,-57.32])tree(x,1.0,.95,i0(x),3.0,Y,x)
    pc.forEach((cx,i)=>{
       for(let k=0;k<9;k++)block(cx-1.65+k*.4125,1.35,1.68,.34,2.7,.08,WOOD[k%2])
       for(const s of [-1,1])for(let j=0;j<6;j++)block(cx+s*1.78,.24+j*.45,3.3,.07,.4,3.1,WOOD[(j+i)%3])
       // Segmented sage-green ribbed seed-husk barrel roof
       const roof=(j,r,z)=>[cx+1.94*r*cos(j*Math.PI/16),2.67+1.14*r*sin(j*Math.PI/16),z]
       for(let j=0;j<16;j++){
          const pal=j%2?'#7cc09b':'#5c9984'
          quad(roof(j,1,1.37),roof(j+1,1,1.37),roof(j+1,1,5.37),roof(j,1,5.37),'#234452','#214848',pal,'#b4d599')
          tri([cx,2.67,5.37],roof(j,1,5.37),roof(j+1,1,5.37),'#26535b',pal,'#96c99e')
          tri([cx,2.67,1.37],roof(j,1,1.37),roof(j+1,1,1.37),'#204452','#569485','#73a886')
          for(const z of [1.37,3.09,5.24])quad(roof(j,1.016,z),roof(j+1,1.016,z),roof(j+1,1.016,z+.12),roof(j,1.016,z+.12),'#355b65','#4a7568','#a4c485','#5d8968')
       }
       block(cx,2.66,3.35,3.88,.13,4.03,'#884431')
       block(cx,2.6,5.38,3.75,.05,.05,PEACH,0,true)
       block(cx,1.33,4.977,3.52,2.63,.065,'#4f2936')
       const arch=(k,r,z)=>[cx+cos(k*TAU/28)*1.64*r,1.34+1.24*sin(k*TAU/28)*r,z]
       for(let j=0;j<28;j++){
          for(const [a,b,c,d] of [[1.09,1,'#8f4230','#f29e58'],[1,.935,'#ff8d48','#ffe594'],[.935,.855,'#c4683b','#592e36']]){
             quad(arch(j,a,5.4),arch(j+1,a,5.4),arch(j+1,b,5.4),arch(j,b,5.4),c,c,d,d)
          }
          quad(arch(j,.855,5.4),arch(j+1,.855,5.4),arch(j+1,.855,5.025),arch(j,.855,5.025),'#b86747','#7b3336','#572740','#4e1f36')
          tri([cx,1.3,5.025],arch(j,.855,5.025),arch(j+1,.855,5.025),'#c76b48','#3f1e38','#552738')
       }
       // Warm sunlit alcove interior glow spilling gently out of the open cocoons
       if(i!==1)halo(cx,1.38,5.48,1.25,.95,'#ff9a52',0,0)
       block(cx,.39,5.34,2.48,.29,.7,'#633139')
       o(cx,.6,5.37,1.37,.215,.52,'#ffe3ae')
       // The east cove is seen obliquely through the gap between returns.
       const pillow=cx+(i===2?.22:-.65)
       o(pillow,.99,5.29,.48,.34,.22,'#fff3c7',.24,0,.14)
       // Tiny embroidered golden sprout icon on the alcove pillow
       for(let k=-1;k<=1;k++)o(pillow+k*.075,1.02-.02*Math.abs(k),5.41,.025,.052,.014,'#eb9d56',0,0,-.55*k,true)
       for(let k=0;k<7;k++){
          const x=i===2?cx+.05-.208*k:cx-.32+.208*k
          block(x,.734,5.44,.206,.194,.66,k%2?'#f0735d':'#de5a5c')
          block(x,.621,5.745,.206,.16,.062,'#c74852')
          block(x,.57,5.78,.205,.026,.015,'#ffc27e',0,true)
       }
       // Cozy recessed reading nook bookshelf inside the visible open alcove (i===2)
       if(i===2){
          block(cx+1.06,1.22,5.16,.52,.82,.26,'#5a2f39')
          for(let s=0;s<3;s++){
             block(cx+1.06,.92+s*.28,5.18,.48,.035,.22,'#c87d4a')
             for(let b=0;b<4;b++)block(cx+.88+b*.11,1.03+s*.28,5.18,.075,.18,.15,['#ff8a66','#6cc4b4','#ffd06e','#a68ad4'][(s+b)%4])
          }
       }
       drop(pillow+.04,1.81,5.31,.58,[pillow+.12,2.4,5.22],.38,false)
       const drawn=[.43,.9,.31][i], folds=16
       for(let j=0;j<folds;j++){
          const drape=(k,t)=>{
             const a=k/folds,w=[drawn,drawn*.93,drawn*(i===1?.94:.34),drawn*(i===1?.99:.52)][t]
             return [cx+1.64-w*3.26*a,[2.59,2.21,.99,.16][t]+.04*(k%2),5.83+(k%2?.06:-.025)]
          }
          for(let k=0;k<3;k++){
             const c=j%2?'#a63056':'#ff8b6b',d=j%2?'#ff9c73':'#963250'
             quad(drape(j,k),drape(j+1,k),drape(j+1,k+1),drape(j,k+1),c,d,d,c)
          }
       }
       block(cx,2.6,5.8,3.55,.07,.11,'#cf7946')
       if(i!==1){
          block(cx+1.39,1,5.895,.57,.08,.07,'#ffd577')
          put('flute',cx+1.13,Y+.78,5.95,.077,.34,.07,'#ffb258')
       }
       block(pillow+.06,.23,5.69,.8,.36,.2,'#47233a')
       for(const s of [-1,1])o(pillow+.06+s*.18,.132,5.79,.137,.1,.19,i===2?'#ff9765':'#83c2bc')
       disc(cx,.017,6.51,1.35,.72,'#b88796','#8c687e')
       disc(cx,.02,6.51,1.23,.63,'#b8868a','#72507a')
       const sx=i%2?cx-1.7:cx-.1
       block(sx+.9,1.34,7.49,1.92,1.54,.045,'#35335c')
       for(let k=0;k<9;k++){
          const h=2.18+.62*Math.pow(Math.abs(k-4)/4,1.6)
          block(sx+k*.225,h/2,7.55,.17,h,.115,['#bc6d43','#d88d56','#ee9f62'][k%3])
          block(sx+k*.225-.055,h/2,7.617,.021,h,.012,'#ffc67a')
       }
       planter(sx-.15,7.4,sx+1.95,7.75,.35,WOOD[2])
       for(let j=0;j<5;j++)spray(sx+.1+j*.405,.37,7.68,.295,j+i,j%3===1)
       // Chunky agave rosettes in each alcove screen planter trough
       for(let j=0;j<3;j++)rosette(sx+.28+j*.62,.36,7.72,.26,j+i,j*1.7+i)
       const moon=sx+(i===1?1.56:.235)
       block(moon,1.92,7.71,.62,.6,.14,'#3e2744')
       block(moon,1.92,7.77,.54,.52,.03,'#d9954c')
       block(moon,1.92,7.785,.46,.44,.03,'#2f1f3e')
       put('post',moon,Y+1.92,7.81,.186,.042,.186,'#ffd36d',Math.PI/2,0,0,true)
       if(i>0)put('post',moon-.072,Y+1.95,7.845,i===2?.153:.106,.024,.16,'#3a2144',Math.PI/2)
       halo(moon,1.92,7.86,.32,.32,'#ffbe5c',0,0)
    })
    for(const fx of [-65.62,-61.48,-57.33,-53.2]){
       block(fx,1.2,6.2,.12,2.4,3,'#54425b')
       for(let k=0;k<12;k++)block(fx,1.2,4.83+k*.249,.15,2.4,.21,WOOD[k%3])
       block(fx,1.15,6.2,.157,.041,3,PEACH,0,true)
       block(fx,2.42,6.2,.17,.07,3,'#773f36')
    }
}
