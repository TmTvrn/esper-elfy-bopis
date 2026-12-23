// The all-lands board: one lever for every land, laid out under a painted mountain. The opening shift starts here and
// wakes the park from the ground up. Built from the same parts as the switch each land has on its own wall.
import {fit} from '../style/walls.mjs'
import {LANDS} from '../style/lands.mjs'
import {crest} from '../props/guest-amenities.mjs'
import {board} from '../style/signage.mjs'
import {mix,PI} from '../core/prop-kit.mjs'
const NAVY='#2c4560',BLUE='#5d7f9a',INK='#1c1826',ORANGE='#ff9a52',POP='#ffd54a',PALE='#c9dde0',STEEL='#b7bfc7',WARM='#fff0c8'
export const ROWS=[['under','crew','star','tide','pipe'],['dig','yard','orchard','market','clock'],['collect','midway','paper','cloud']]
const NAMES={under:'Tunnels',crew:'Crew',star:'Star Post',tide:'Lagoon',pipe:'Sluice',dig:'Dig',yard:'Yard',orchard:'Orchard',market:'Market',clock:'Clocks',collect:'Vault',midway:'Midway',paper:'Paper',cloud:'Cloud'}
const at=(r,i)=>[(i-(ROWS[r].length-1)/2)*.72,.98+r*.66]
export function powerBoard({level='0',x,z,y=0,ang=0}){
 fit('power|all',b=>{
   // a stepped mountain of steel plate on a fat plinth
   b.box(4.3,.34,.5,0,.17,-.22,{c:INK,bevel:.05});b.box(4.36,.1,.56,0,.38,-.22,{c:ORANGE,bevel:.03})
   for(let r=0;r<3;r++){const w=[4.1,3.75,3.1][r];b.box(w,.62,.24-.03*r,0,.98+r*.66,-.13,{c:[mix(NAVY,INK,.2*r),BLUE],bevel:.05});b.box(w+.1,.05,.3-.03*r,0,.98+r*.66+.33,-.14,{c:r===1?POP:ORANGE,bevel:.015})}
   b.slab([[-1.62,2.64],[1.62,2.64],[.72,3.28],[.36,3.12],[0,3.5],[-.42,3.06],[-.8,3.2]],.16,0,0,-.1,{c:[NAVY,'#6f94a8']})
   b.slab([[-.24,3.27],[.2,3.33],[0,3.5]],.05,0,0,-.2,{c:'#ffffff'});b.ball(.1,1.15,3.32,-.14,{c:WARM,glow:true,detail:0})
   for(const s of[-1,1]){b.cyl(.05,2.5,s*2.2,1.55,-.1,{c:STEEL,n:6});b.cyl(.05,2.6,s*1.9,4.2,-.1,{c:STEEL,n:6});for(const h of[.8,2.2])b.box(.16,.08,.14,s*2.2,h,-.1,{c:INK})}
   ROWS.forEach((row,r)=>row.forEach((k,i)=>{const L=LANDS[k],[u,h]=at(r,i)
     b.box(.62,.52,.06,u,h,-.27+.03*r/2,{c:[mix(L.wall[0],INK,.2),L.wall[1]],bevel:.02});b.box(.62,.04,.05,u,h+.24,-.29,{c:L.metal[0]})
     b.box(.13,.34,.03,u-.16,h+.02,-.305,{c:INK});b.box(.05,.28,.02,u-.16,h+.02,-.322,{c:L.glow,glow:true})
     b.cyl(.05,.06,u-.16,h-.04,-.33,{c:L.metal[0],rx:PI/2,n:8});b.bar([[u-.16,h-.04,-.34],[u-.16,h+.13,-.42]],.018,{c:STEEL,n:5});b.ball(.052,u-.16,h+.15,-.43,{c:L.pop,detail:0})
     b.ball(.022,u+.26,h+.16,-.31,{c:L.glow,glow:true,gem:1});crest(b,k,u+.12,h-.02,-.3,.5)
   }))
   // the master lever, in reach at the right end
   b.box(.3,.9,.2,2.0,1.3,-.2,{c:[INK,NAVY],bevel:.04});b.bar([[2.0,1.2,-.32],[2.0,1.62,-.5]],.035,{c:STEEL,n:6});b.box(.26,.09,.09,2.0,1.65,-.51,{c:'#e2483a',bevel:.03})
 },'crew',level,x,y,z,ang)
 ROWS.forEach((row,r)=>row.forEach((k,i)=>{const [u,h]=at(r,i);board({key:'power|'+k,level,x,y,z,ang,p:{x:u+.1,y:h-.18,z:-.302,w:.38,h:.1},bg:'#16182a',px:420,draw:(g,W,H,L)=>L(g,NAMES[k],W/2,H/2,H*.56,W*.92,'#fff4da','#16182a','#16182a')})}))
}
