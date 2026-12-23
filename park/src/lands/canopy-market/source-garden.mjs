// The growing garden on the roof of the kitchen block.
import {cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {plant} from '../../core/planting.mjs'
import {tau} from '../../core/math.mjs'
export function buildSourceGarden(kit){
 const {box,tube,beam,B,S,rod,F,wink,dripmark,Y,INK,INK2,LIME,PINK,CYAN,CREAM,VIOLET,LEAF,TEAL}=kit
 {
  const top=1.97
  // framing: four stepped gables rising to the west so the garden reads above the hood from the dining side
  const towers=[]
  ;[-33.2,-29.6,-26.0].forEach((x,i)=>[3.6,8.2].forEach((z,j)=>towers.push([x,z,3.4+((i+1)*.35)])))
  towers.forEach(([x,z,H],k)=>{
    B(x-.12,x+.12,top,H,z-.12,z+.12,'#d7f7a8',true)            // lit grow column
    for(let s=0;s<4;s++){const hh=top+.55+s*(H-top-.7)/3
      S('post',x,hh,z,.62,.05,.62,TEAL);S('post',x,hh+.04,z,.55,.03,.55,'#5a3b2f')
      for(let q=0;q<5;q++){const t=q*tau/5+s+k;S('stone',x+cos(t)*.38,hh+.18,z+sin(t)*.38,.2,.18+.06*randomAt(k+s+q),.2,[LEAF,'#a6ec6a','#47a67c'][(q+s)%3])}}
    S('seed',x,H+.12,z,.15,.15,.15,PINK,true)
  })
  // canopy frame tying the towers, with a lit lime strip
  for(const z of [3.6,8.2])beam([-33.2,Y+3.8,z],[-26.0,Y+3.15,z],.045,'#3b2a5e')
  for(const x of [-33.2,-29.6,-26.0])beam([x,Y+3.8-(x+33.2)*.09,3.6],[x,Y+3.8-(x+33.2)*.09,8.2],.045,'#3b2a5e')
  // front planter beds along the north edge (facing the Loop) and a low bed on the east edge
  B(-35,-23,top,top+.5,10.2,10.9,'#5a3b2f');B(-35,-23,top+.5,top+.55,10.2,10.9,TEAL)
  for(let i=0;i<9;i++)plant(-34.4+i*1.3,top+.5,10.55,.55+.12*randomAt(i),i%3)
  B(-23.3,-22.5,top,top+.45,1.4,10.0,'#5a3b2f')
  for(let i=0;i<7;i++)plant(-22.9,top+.45,1.8+i*1.2,.4+.1*randomAt(i+4),(i+1)%3)
  // the ingredient chute: lit green glass tube from the east tower into the kitchen hood, with rising bubbles
  tube([[-26.0,Y+3.0,8.2],[-24.0,Y+3.5,8.0],[-22.0,Y+3.4,8.0],[-20.7,Y+3.0,8.0],[-19.9,Y+2.9,8.0]],.07,'#aef27a',true,true)
  for(const [x,h] of [[-23.4,3.5],[-21.3,3.3],[-20.4,3.1]])S('seed',x,h,8.0,.13,.13,.13,'#e8ffc8',true)
  // north face signage: street marquee over the block, reads from the Loop in both directions
  const n=F('n',-28.6,0,11.12)
  for(const x of [-34.3,-22.9])rod(x,11.12,top,4.75,.04,INK2)
  n.q('box',0,3.35,0,11.7,1.25,.1,INK)
  n.q('box',-.15,3.32,-.06,10.9,.95,.04,PINK,false,.0)
  n.q('box',0,3.36,.07,11.0,1.05,.04,'#38206a')
  // wordmark: offset shadow plates, crown, sticker
  // C1: the DRIPBURGER wordmark art at natural aspect (0.96 m tall x 3.13 m) on the ink plate, lime/violet checker flanks either side as on the gantry
  n.q('box',.35,3.4,.1,6.0,.9,.05,LIME,false,.012);n.q('box',0,3.37,.14,5.9,.84,.04,INK)
  for(const [u0,u1] of [[-2.9,-1.85],[1.85,2.9]])for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    n.q('box',u0+(i+.5)*(u1-u0)/6,3.34+(j-1.5)*.17,.165,(u1-u0)/6,.17,.02,(i+j)%2?LIME:VIOLET)
  }
  dripmark('n',-28.6,3.34,11.12,.96,.19)
  for(const [u,c] of [[-2.2,PINK],[-.7,LIME],[.8,PINK],[2.3,LIME]])n.q('box',u,3.98,.16,.5,.28,.03,c,false,.15)   // crown of paper tabs
  n.q('box',-3.85,3.35,.14,1.75,.42,.04,PINK,false,.05);n.text('FIRE ROASTED',-3.85,3.35,.17,1.65,.37,PINK,INK)   // Dripburger palette (ink, lime, pink): cyan sat too close to Pantry Row's teal
  n.q('box',3.85,3.3,.14,1.75,.42,.04,CREAM,false,-.04);n.text('STACKED HIGH',3.85,3.3,.17,1.65,.37,CREAM,INK)
  // alien sticker at the left end and a big burger relief at the right end
  wink('n',-28.6-5.4,3.4,11.3,.95,.0);wink('n',-28.6+5.4,3.4,11.3,.95,.0)
  // green fascia strip on the block face with colour tiles below (no slogan copy: the ethos stays visual, the grow towers above say it)
  const nf=F('n',-28.6,0,11.03)
  nf.q('box',0,.95,0,6.8,.14,.04,'#2f6b4f')
  for(let i=0;i<8;i++)nf.q('box',-3.0+i*.86,.5,.02,.5,.28,.03,i%2?LIME:CYAN,false,randomAt(i)*.2-.1)
 }
 // =========================================================================================================
 // 5. QUEUE, ORDER AND PICKUP, SANDWICH BOARDS, THE FLOATING STACK
}
