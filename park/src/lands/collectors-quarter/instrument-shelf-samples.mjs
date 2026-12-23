// Miniature instruments and wearable samples on the island shelf of the Listening Room.
import {cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
export function buildInstrumentShelfSamples(kit){
 const {put,frame,FL,tau,LIME,AMETH,COB,TAN,PINK,YEL,AQUA,CORAL,pt,join,turned,wire,gold,silver,inkPulse,brassPulse,ivoryPulse,sequence,press,phones,headSet,PI}=kit
 // on the rear pick side and fit the wearable samples to the pack fronts.
 {
  const f=frame(-13,FL,70,-PI/2)
  f.part('box',0,.134,0,2.8,.066,.74,'#5b3457')
  f.part('box',0,.165,0,2.78,.014,.731,'#ad7393')
  f.part('box',0,.925,.38,2.7,.014,.022,'#ffdf98',0,0,true)
  const packs=['#e84653','#392998','#ec7549','#117673','#a62868','#51327c','#fd8f2e']
  const stripe=(u,y,z,w,c,t)=>{
   const path=[[-.49,.03],[-.23,.026],[.12,.068],[.3,.083],[.49,.076]]
   const edge=d=>path.map(([a,b])=>pt(f.at(u+a*w,y+b+d,z),c))
   join(edge(t),edge(t+.015),false)
  }
  // Alternating graphic spines and moulded fronts below the rail.
  for(let i=0;i<7;i++){
   const u=(i-3)*.375,h=.357+.075*randomAt(i),id=i>>1
   const c=packs[i],trim=phones[id][0]
   f.part('box',u,.172+.5*h,0,.339,h,.493,c)
   f.part('box',u,.172+h,0,.34,.025,.497,trim)
   for(const side of [-1,1]){
    const B=frame(...f.at(u,.172,side*.25),side===1?-PI/2:PI/2)
    if(i%2===0){
     headSet((x,y,z)=>B.at(x,y+.117,z+.009),id,.762,true)
     B.part('box',0,.027,.008,.29,.026,.008,trim)
    }else{
     for(let j=0;j<5;j++){
      const height=[.089,.154,.119,.175,.097][j]
      B.part('box',(j-2)*.049,.164+height/2,0,.026,height,.009,ivoryPulse,0,0,true)
     }
    }
   }
   if(i%2){stripe(u,.174,.253,.338,trim,0);stripe(u,.174,.253,.338,'#ffdb81',.03)}
  }
  for(const side of [-1,1]){
   f.part('box',0,.948,side*.44,2.97,.084,.026,'#57264d')
   f.part('box',0,.986,side*.445,2.97,.013,.025,'#ffb66d')
   f.part('box',0,.131,side*.396,2.85,.084,.06,'#4c214a')
   for(let i=0;i<4;i++)f.part('box',side*(1.336-.046*i),.135,.431,.024,.048,.008,brassPulse,0,0,true)
  }
  // Original pitch centres and heights of the scheduled front packs.
  for(const [i,u] of [-1.2875,-.9725,-.62,-.25,.15,.55,.95].entries()){
   const id=Math.max(0,i-3),w=i<3?.288:.341,h=i<2?.28:i===2?.512:.435
   const [band,cup,shine,pad]=phones[id]
   const bg=i<3?packs[i]:pad
   f.part('box',u,1.012+h/2,.449,w,h,.013,bg)
   f.part('box',u,1.011+h,.453,w,.012,.012,band,0,0,true)
   f.part('box',u-w*.47,1.01+h/2,.456,.016,h,.008,shine)
   if(i<3){
    stripe(u,1.023,.46,w,'#fff28d',0);stripe(u,1.023,.46,w,band,.031)
    for(let j=0;j<4;j++)f.part('box',u-.075+j*.044,1+h*.668,.46,.021,h*[.2,.32,.15,.255][j],.008,'#ffec86',0,0,true)
    continue
   }
   const y=id===3?1.133:1.144
   const P=(x,h,v)=>f.at(u+x,y+h,.488+v)
   f.part('box',u,1.021,.451,.275,.034,.117,'#472641')
   f.part('box',u,1.042,.462,.23,.012,.091,brassPulse)
   if(id===3){
    f.part('box',u,1.143,.464,.296,.228,.054,'#663579',0,-.17)
    f.part('box',u,1.071,.497,.305,.063,.145,cup)
   }else wire([P(0,-.098,-.014),P(0,.235,-.014)],.012,gold)
   headSet(P,id,.807)
   const tag=u+.126
   wire([P(.094,-.048,.04),f.at(tag,1.011,.523),f.at(tag+.016,.969,.528)],.005,gold)
   f.part('box',tag,.957,.531,.068,.094,.01,band,.21,0,true)
   for(let j=-1;j<=1;j++)f.part('box',tag+j*.014,.957,.538,.006,j?.024:.049,.005,inkPulse)
  }
  const tie=sequence(22,i=>f.at(-1.213+.186*cos(i*.299),.916+.037*sin(i*.598),.467+.011*sin(i*.299)))
  wire(tie,.009,['#871334','#ff4e80','#fff2bb','#e62f67'])
  f.part('box',-1.208,.914,.471,.037,.088,.032,brassPulse)
  // The harp and globe are visible through the side of the rack.
  // Tiny bowed harp in the free strip behind the rightmost pack (sculpted soundbox + tuning pegs + aqua orb).
  const harp=(u,h)=>f.at(1.19+u,1+h,-.22)
  f.part('box',1.19,1.028,-.22,.36,.058,.28,'#422a4e')
  f.part('box',1.19,1.064,-.22,.31,.03,.23,'#8d4f42')
  wire([harp(-.05,.07),harp(-.228,.388),harp(.02,.475),harp(.165,.524),harp(.06,.07)],.022,gold)
  for(let i=0;i<6;i++){
   const u=-.184+i*.061
   wire([harp(u,.396+i*.023),harp(u*.32,.077)],.006,i%2?silver:gold)
   f.part('stone',1.19+u,1.41+i*.023,-.22,.014,.014,.014,'#ffdf78')
  }
  f.part('round',1.355,1.524,-.22,.044,.044,.044,AQUA,0,0,true)
  // 1) Mini Orbital Chime Astrolabe Globe beside the harp
  {
   const u=.76,v=-.26
   f.part('post',u,1.022,v,.1,.044,.1,'#4d305c')
   f.part('post',u,1.052,v,.068,.018,.068,'#e5a244')
   f.part('post',u,1.115,v,.018,.11,.018,'#c88438')
   turned(...f.at(u,1.21,v),10,[[0,-.085,'#19486a'],[.075,-.04,'#2a7ca6'],[.085,.02,'#48c4d8'],[.05,.075,'#a8f8ff'],[0,.085,'#e0ffff']])
   f.part('band',u,1.21,v,.125,.125,.24,'#f0b84a',.38,.42)
   f.part('band',u,1.21,v,.11,.11,.22,'#ffe184',-.52,.8)
   f.part('stone',u+.105,1.26,v+.03,.024,.024,.024,CORAL,0,0,true)
  }
 }
 // The remaining instruments present their controls to the north aisle.
 {
  const f=frame(-13,FL,70,PI/2)
  // 2) Miniature Candy Desktop Synth Keyboard
  {
   const u=-.18,v=.28
   f.part('box',u,1.045,v,.52,.09,.22,'#472c5e')
   f.part('box',u,1.095,v,.5,.02,.2,'#f2e5d4')
   f.part('box',u,1.155,v-.055,.46,.11,.09,'#6d4588')
   f.part('box',u,1.16,v-.008,.36,.06,.014,'#1a1430')
   for(let i=0;i<6;i++)f.part('box',u-.12+i*.048,1.152,v-.002,.024,.018+.028*(i%3?1:.4),.01,i%2?AQUA:YEL,0,0,true)
   // Miniature sculpted white & plum piano keys along the front step
   for(let i=0;i<9;i++)f.part('box',u-.2+i*.05,1.106,v+.048,.042,.018,.082,'#fff8eb')
   for(const i of [0,1,3,4,5,7])f.part('box',u-.175+i*.05,1.118,v+.026,.024,.022,.048,'#2c1b40')
   // Arched golden harmonic crown & twin candy rotary knobs
   wire([f.at(u-.13,1.205,v-.055),f.at(u-.07,1.285,v-.055),f.at(u,1.315,v-.055),f.at(u+.07,1.285,v-.055),f.at(u+.13,1.205,v-.055)],.014,gold)
   f.part('stone',u,1.315,v-.055,.026,.026,.026,CORAL,0,0,true)
   f.part('post',u-.19,1.16,v-.002,.022,.024,.022,PINK,0,PI/2)
   f.part('post',u+.19,1.16,v-.002,.022,.024,.022,LIME,0,PI/2)
  }
  // 3) Brushed-brass rack of 5 Mini Translucent Sound-Vials
  {
   const u=.38,v=.30
   f.part('box',u,1.022,v,.34,.044,.11,'#4a2f56')
   f.part('box',u,1.046,v,.32,.012,.095,'#e2a046')
   const vCols=[CORAL,YEL,AQUA,AMETH,LIME]
   for(let i=0;i<5;i++){
    const vu=u-.12+i*.06,vh=.085+.025*(i%3)
    f.part('post',vu,1.052+vh/2,v,.022,vh,.022,vCols[i],0,0,true)
    f.part('post',vu,1.052+vh+.01,v,.026,.018,.026,'#f0b84e')
    f.part('stone',vu,1.052+vh+.024,v,.016,.014,.016,'#fff5d2')
   }
  }
  // 4) Pocket Rhythm Pod Duo & Colorful Wave Display Card
  {
   const u=.82,v=.30
   // Coral-mint pocket rhythm pod tilted on a tiny stand
   f.part('box',u-.11,1.02,v,.12,.04,.09,'#3a2548')
   const p1=f.plane(u-.11,1.09,v,-.35)
   p1.p('box',0,0,0,.11,.12,.032,'#ff7e5c')
   p1.p('half',0,.06,0,.11,.045,.032,'#ff9878')
   p1.p('post',0,.03,.02,.032,.012,.032,'#131024',0,false,PI/2)
   press(p1.P,0,.03,9,[[.036,.024,AQUA],[.029,.026,'#302042'],[0,.026,inkPulse]])
   p1.p('box',-.024,-.028,.02,.024,.024,.012,LIME,0,true)
   p1.p('stone',.028,-.028,.02,.016,.016,.012,YEL,0,true)
   // Cobalt-tangerine mini spiral pod beside it
   f.part('box',u+.04,1.02,v,.11,.04,.09,'#3a2548')
   const p2=f.plane(u+.04,1.085,v,-.38)
   p2.p('post',0,0,0,.056,.03,.056,'#eee5f6',0,false,PI/2)
   press(p2.P,0,0,10,[[.044,.023,COB],[.034,.024,ivoryPulse],[.026,.026,TAN],[0,.029,TAN]])
   p2.p('stone',0,0,.026,.014,.014,.014,'#fff4c2',0,true)
   // Colorful geometric wave display card
   const wc=f.plane(u+.17,1.068,v+.02,-.24)
   wc.p('box',0,0,0,.11,.115,.014,'#251b3d')
   wc.p('box',0,.028,.009,.082,.02,.006,PINK,0,true)
   wc.p('box',0,0,.009,.082,.018,.006,YEL,0,true)
   wc.p('box',0,-.026,.009,.082,.016,.006,AQUA,0,true)
  }
  // 5) Playful Alien Acoustic Chime-Sprite Figurine on a brass disc plinth
  {
   const u=1.24,v=.30
   f.part('post',u,1.018,v,.082,.036,.082,'#462a52')
   f.part('post',u,1.04,v,.074,.012,.074,'#e8a846')
   turned(...f.at(u,1.115,v),8,[[.048,-.068,'#1d5e66'],[.068,-.018,'#68ba2e'],[.062,.042,'#d4f03a'],[.024,.074,'#f8ff9e'],[0,.076,'#d4f03a']])
   for(let k=0;k<5;k++){
    const a=k*tau/5
    put('stone',...f.at(u+cos(a)*.058,1.062,v+sin(a)*.058),.038,.014,.02,k%2?'#2cc4b6':'#6ef2d6',0,a,.3)
   }
   f.part('round',u,1.132,v+.062,.02,.023,.016,'#1a0d26')
   f.part('stone',u+.006,1.14,v+.076,.007,.007,.007,'#fffbe4',0,0,true)
   wire([f.at(u,1.185,v),f.at(u,1.23,v)],.007,gold)
   wire([f.at(u-.03,1.28,v),f.at(u-.024,1.236,v),f.at(u,1.224,v),f.at(u+.024,1.236,v),f.at(u+.03,1.28,v)],.007,gold)
   f.part('stone',u+.06,1.095,v+.048,.024,.024,.024,CORAL,0,0,true)
  }
 }
 // =====================================================================================================
 // PASS 3 (s02-02): warmer golden light and hand-made company. Everything here is baked batch geometry or a handful of puts.
}
