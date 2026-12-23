// The crew tools and stock-flow props: hover cart, totes, roll cages, pallets, cleaning and office gear.
import {rod,STEEL2,run,STEEL,tub,quad,DARK,rimRect,chamferBox,wheel,caster,box,WHITE,face,carton,CARD2,CARD,WOOD2,TAPE,disc,RED,WOOD,BASE,rear,fan} from '../core/solid-shapes.mjs'
import {BLUE,TEAL,TEAL2,PALE,ORANGE,SLATE,ORANGE2,AMBER,PINK,VIOLET,NAVY,YELLOW,SLATE2} from './crew-colours.mjs'
import {mix,PI,cos,sin} from '../core/prop-kit.mjs'

// ---------- part 2: crew tools and stock flow
// guest hover cart: nose south, handle north. lite leaves off the small parts for the nested row.
export function hoverCart(b,lite){
 // skirted hover pods under a Y-shaped spine, no wheels
 for(const [x,z] of[[-.23,-.3],[.23,-.3],[-.25,.34],[.25,.34]]){
  b.lathe(lite?[[.07,.075],[.11,.095],[.03,.165]]:[[.07,.075],[.11,.095],[.085,.14],[.03,.165]],x,0,z,{c:BLUE,n:lite?6:10})
  b.cyl(.068,.012,x,.07,z,{c:'#7ef3ff',glow:true,n:lite?6:10,open:lite})
  rod(b,[x,.15,z],[x*.79,.26,z*.77],.025,STEEL2,4)}
 for(const s of[-1,1]){run(b,[[s*.17,.25,-.26],[s*.2,.25,.27],[s*.29,.98,.47]],.024,STEEL,lite?4:6)
  if(!lite)rod(b,[s*.17,.25,-.26],[s*.2,.52,-.3],.018,STEEL,4)}
 if(!lite){rod(b,[-.17,.25,-.26],[.17,.25,-.26],.02,STEEL2,4);rod(b,[-.2,.25,.27],[.2,.25,.27],.02,STEEL2,4)}
 // basket
 tub(b,0,.5,.0,.44,.56,.62,.82,.36,TEAL,TEAL2,PALE,.028)
 if(!lite){for(const x of[-.15,0,.15])quad(b,[x-.035,.57,-.308],[x+.035,.57,-.308],[x+.045,.78,-.382],[x-.045,.78,-.382],DARK)
  for(const s of[-1,1])for(const z of[-.18,.03,.24])quad(b,[s*.234,.57,z-s*.06],[s*.234,.57,z+s*.06],[s*.3,.79,z+s*.07],[s*.3,.79,z-s*.07],DARK)
  rimRect(b,.63,.83,0,.865,0,.022,PALE,5)
  chamferBox(b,.5,.035,.18,0,.9,.31,ORANGE,{rx:-.25,r:.012})
  chamferBox(b,.46,.03,.5,0,.29,0,SLATE,{r:.01})}
 rod(b,[-.31,.99,.48],[.31,.99,.48],.022,STEEL,lite?4:6);rod(b,[-.19,.99,.48],[.19,.99,.48],.034,ORANGE,lite?4:7)
 if(!lite)for(const s of[-1,1])chamferBox(b,.06,.075,.075,s*.3,.99,.48,ORANGE,{r:.018})
}
export const TOOLS={
 cart:b=>hoverCart(b),
 cartrow:b=>{for(let i=0;i<6;i++)b.at(0,0,-.75+i*.3,0,()=>hoverCart(b,true))},
 basketstack:b=>{
  chamferBox(b,.56,.06,.42,0,.1,0,SLATE,{r:.02});for(const x of[-.23,.23])for(const z of[-.16,.16])wheel(b,x,z,.035,.03)
  for(let i=0;i<6;i++){const y=.14+i*.085;tub(b,0,y,0,.34,.24,.48,.34,.19,i%2?TEAL:ORANGE,i%2?TEAL2:ORANGE2,PALE,.016)}
  for(const s of[-1,1])run(b,[[-.17,.74,s*.168],[-.12,.9,s*.03],[.12,.9,s*.03],[.17,.74,s*.168]],.015,DARK,5)
 },
 pickcart:b=>{
  for(const x of[-.3,.3])for(const z of[-.42,.42])caster(b,x,z,.065,.17)
  for(const y of[.2,.68]){chamferBox(b,.68,.04,.98,0,y,0,SLATE,{r:.012})}
  for(const x of[-.33,.33])for(const z of[-.47,.47])box(b,.04,.99,.04,x,.66,z,ORANGE)
  for(const x of[-.33,.33]){rod(b,[x,1.14,-.47],[x,1.14,.47],.022,ORANGE,5);rod(b,[x,.45,-.47],[x,.95,.47],.012,STEEL2,4)}
  const cols=[TEAL,AMBER,PINK,VIOLET]
  let i=0;for(const y of[.225,.705])for(const z of[-.23,.23]){const c=cols[i++]
   tub(b,0,y,z,.5,.37,.6,.43,.28,c,mix(c,DARK,.45),mix(c,WHITE,.35),.022)
   // order light on a tab at the open side
   chamferBox(b,.035,.07,.09,.335,y+.3,z,DARK,{r:.01});b.ball(.028,.358,y+.3,z,{c:i%2?'#7dff9a':'#ffd24a',glow:true,gem:true})
   face(b,.2,.09,0,y+.13,z-.212,WHITE)
   if(i===1||i===4)carton(b,.2,.12,.16,-.1,y+.03,z,{label:false})}
  run(b,[[-.33,1.14,.47],[-.31,1.18,.55],[.31,1.18,.55],[.33,1.14,.47]],.022,STEEL,6);rod(b,[-.2,1.18,.55],[.2,1.18,.55],.032,DARK,6)
  rod(b,[.14,1.18,.55],[.14,1.3,.53],.016,STEEL2,5);chamferBox(b,.13,.2,.045,.14,1.38,.52,NAVY,{rx:-.3,r:.014});chamferBox(b,.1,.13,.01,.14,1.392,.551,'#8fe9ff',{rx:-.3,r:.002})
  chamferBox(b,.1,.13,.008,.14,1.372,.49,DARK,{rx:-.3,r:.002})
 },
 tote:b=>{
  tub(b,0,0,0,.48,.34,.6,.42,.3,ORANGE,ORANGE2,PALE,.025);rimRect(b,.615,.435,0,.3,0,.018,mix(ORANGE,WHITE,.3),4)
  for(const x of[-.17,.17])quad(b,[x-.022,.03,-.177],[x+.022,.03,-.177],[x+.022,.26,-.212],[x-.022,.26,-.212],ORANGE2)
  chamferBox(b,.2,.11,.02,0,.15,-.2,WHITE,{rx:-.13,r:.006});for(let i=0;i<5;i++)face(b,.012,.04,-.05+i*.025,.14,-.214,DARK)
  for(const s of[-1,1])chamferBox(b,.02,.06,.16,s*.295,.23,0,DARK,{r:.008})
 },
 totestack:b=>{
  [TEAL,TEAL,ORANGE,TEAL,AMBER].forEach((c,i)=>b.at(i%2*.02-.01,i*.245,0,[0,.03,-.04,.02,.09][i],()=>{
   tub(b,0,0,0,.5,.34,.58,.41,.23,c,mix(c,DARK,.4),mix(c,WHITE,.3),.022)
   chamferBox(b,.61,.035,.44,0,.235,0,i===4?SLATE:mix(c,DARK,.25),{r:.012});face(b,.16,.08,0,.12,-.2,WHITE)
   for(const s of[-1,1])face(b,.09,.03,s*.17,.17,-.205,DARK)}))
 },
 restock:b=>{
  for(const x of[-.64,.64])for(const z of[-.22,.22])caster(b,x,z,.08,.21)
  chamferBox(b,1.6,.08,.62,0,.25,0,BLUE,{r:.025});chamferBox(b,1.52,.012,.54,0,.295,0,SLATE,{r:.004})
  for(const z of[-.31,.31])chamferBox(b,1.62,.05,.05,0,.25,z,DARK,{r:.016})
  run(b,[[-.78,.27,-.27],[-.83,1.05,-.27],[-.83,1.05,.27],[-.78,.27,.27]],.028,ORANGE,6);rod(b,[-.815,.68,-.27],[-.815,.68,.27],.018,ORANGE,5);rod(b,[-.83,1.05,-.17],[-.83,1.05,.17],.042,DARK,6)
  rod(b,[.76,.27,-.27],[.78,.55,-.27],.022,ORANGE,5);rod(b,[.76,.27,.27],[.78,.55,.27],.022,ORANGE,5);rod(b,[.78,.55,-.27],[.78,.55,.27],.022,ORANGE,5)
  carton(b,.56,.38,.5,-.4,.3,0);carton(b,.42,.3,.46,.12,.3,.02,{ry:.05,c:CARD2});carton(b,.36,.24,.4,.54,.3,-.04,{ry:-.1})
  carton(b,.4,.28,.38,-.44,.68,.03,{ry:.12,c:CARD2});carton(b,.34,.2,.34,.1,.6,0,{ry:-.15})
 },
 rollcage:b=>{
  for(const x of[-.35,.35])for(const z of[-.29,.29])caster(b,x,z,.06,.16)
  chamferBox(b,.82,.06,.7,0,.19,0,SLATE,{r:.018})
  for(const x of[-.385,.385]){for(const z of[-.32,.32])rod(b,[x,.2,z],[x,1.7,z],.022,STEEL,6)
   for(const y of[.62,1.14,1.69])rod(b,[x,y,-.32],[x,y,.32],.016,STEEL,4)
   for(const z of[-.11,.11])rod(b,[x,.2,z],[x,1.69,z],.009,STEEL2,4)}
  for(const y of[.62,1.14,1.69])rod(b,[-.385,y,.32],[.385,y,.32],.016,STEEL,4)
  for(const x of[-.2,0,.2])rod(b,[x,.2,.32],[x,1.69,.32],.009,STEEL2,4)
  rod(b,[-.385,1.14,-.32],[.385,.62,-.32],.012,ORANGE,4)
  carton(b,.38,.34,.5,-.18,.22,0);carton(b,.34,.42,.48,.19,.22,.02,{c:CARD2});carton(b,.44,.3,.46,-.12,.56,.02,{ry:.06,c:CARD2});carton(b,.3,.26,.4,.2,.64,.03,{ry:-.12});carton(b,.4,.3,.42,.05,.9,.04,{ry:.09})
  chamferBox(b,.22,.14,.02,.2,1.5,-.34,YELLOW,{r:.01})
 },
 palletempty:b=>pallet(b),
 pallet_a:b=>{pallet(b)
  // tall neat cube, fully wrapped
  for(let j=0;j<3;j++)for(const x of[-.285,.285])carton(b,.55,.4,.9,x,.15+j*.403,0,{c:(j+(x>0))%2?CARD2:CARD,label:j<2})
  wrap(b,1.17,.96,.16,1.33);for(const x of[-.3,.3]){box(b,.05,1.22,.01,x,.76,-.482,BLUE);box(b,.05,.01,.97,x,1.366,0,BLUE);box(b,.05,1.22,.01,x,.76,.482,BLUE)}
  chamferBox(b,.22,.16,.012,.32,1.05,-.49,YELLOW,{r:.004})},
 pallet_b:b=>{pallet(b)
  // two tiers of round drums with a board between
  for(let j=0;j<2;j++){const y=.15+j*.47
   for(const x of[-.37,0,.37])for(const z of[-.23,.23]){if(j&&x===.37)continue
    b.lathe([[.155,0],[.175,.05],[.175,.37],[.15,.42],[.001,.42]],x,y,z,{c:j?TEAL:BLUE,n:8});b.cyl(.182,.035,x,y+.21,z,{c:PALE,n:8,open:true})}
   chamferBox(b,1.16,.03,.94,0,y+.443,0,CARD2,{r:.008})}
  for(const x of[-.555,.555])for(const z of[-.425,.425])chamferBox(b,.05,.95,.05,x,.625,z,PALE,{r:.01})
  for(const y of[.4,.9])run(b,[[-.575,y,-.45],[.575,y,-.45],[.575,y,.45],[-.575,y,.45],[-.575,y,-.45]],.016,YELLOW,4)},
 pallet_c:b=>{pallet(b)
  // stepped mixed load: cartons low at one side, sacks on top
  carton(b,.6,.42,.92,-.27,.15,0);carton(b,.52,.3,.45,.31,.15,-.23,{c:CARD2});carton(b,.52,.3,.45,.31,.15,.23)
  carton(b,.5,.34,.44,.3,.45,.2,{ry:.04,c:CARD2});carton(b,.54,.32,.5,-.28,.57,.06,{ry:-.05,c:CARD2})
  for(const[x,y,z,r]of[[-.3,.99,.02,.15],[.0,.52,-.22,1.5]]){b.at(x,y,z,r,()=>{chamferBox(b,.46,.17,.32,0,0,0,PALE,{r:.07});face(b,.14,.08,0,0,-.162,TEAL)})}
  // two ratchet straps over the top of the load
  for(const x of[-.34,.34]){const h=x<0?1.085:.8;run(b,[[x,.14,-.49],[x,.58,-.475],[x,h,-.24],[x,h,.27],[x,.58,.475],[x,.14,.49]],.018,BLUE,4);chamferBox(b,.08,.1,.035,x,.36,-.49,YELLOW,{r:.01})}},
 pallettruck:b=>{
  // forks run south from the pump head
  for(const x of[-.22,.22]){chamferBox(b,.17,.065,1.15,x,.11,-.2,ORANGE,{r:.022});chamferBox(b,.15,.035,.12,x,.09,-.81,ORANGE2,{r:.012})
   b.cyl(.04,.12,x,.04,-.66,{c:DARK,rz:PI/2,n:8})}
  chamferBox(b,.62,.22,.12,0,.2,.42,ORANGE,{r:.035});chamferBox(b,.62,.05,.14,0,.33,.42,DARK,{r:.015})
  b.cyl(.085,.32,0,.42,.53,{c:ORANGE,n:10});b.cyl(.045,.14,0,.64,.53,{c:STEEL,n:8})
  for(const x of[-.075,.075])b.cyl(.095,.05,x,.095,.56,{c:DARK,rz:PI/2,n:10});b.cyl(.045,.22,0,.095,.56,{c:STEEL2,rz:PI/2,n:8})
  chamferBox(b,.1,.14,.08,0,.2,.54,STEEL2,{r:.02})
  rod(b,[0,.68,.53],[0,1.16,.73],.028,SLATE,8)
  run(b,[[0,1.14,.72],[-.19,1.17,.73],[-.19,1.33,.8],[.19,1.33,.8],[.19,1.17,.73],[0,1.14,.72]],.024,DARK,6)
  rod(b,[-.07,1.22,.755],[.07,1.22,.755],.014,YELLOW,5)},
 cartonstack:b=>{
  carton(b,.6,.4,.46,-.2,0,0,{ry:.04});carton(b,.48,.34,.44,.36,0,.03,{ry:-.08,c:CARD2});carton(b,.5,.34,.42,-.18,.4,.01,{ry:-.1,c:CARD2})
  carton(b,.36,.28,.36,.33,.34,0,{ry:.16});carton(b,.32,.24,.3,-.14,.74,.02,{ry:.22});carton(b,.28,.18,.26,.5,0,-.36,{ry:-.4})},
 bale:b=>{
  for(const x of[-.34,.34])chamferBox(b,.14,.08,.72,x,.04,0,WOOD2,{r:.012})
  // squashed layers, each a little out of line
  for(let i=0;i<6;i++)chamferBox(b,1.02+[.0,.04,-.02,.03,-.01,.01][i],.118,.74+[.02,-.01,.03,0,.02,-.02][i],[0,.015,-.012,.01,-.008,.005][i],.14+i*.117,0,i%2?CARD2:CARD,{r:.03})
  for(const x of[-.28,0,.28])run(b,[[x,.09,-.385],[x,.79,-.385],[x,.79,.385],[x,.09,.385]],.011,DARK,4)
  for(const[x,y]of[[-.4,.3],[.16,.55],[.38,.24]])face(b,.14,.022,x,y,-.392,TAPE)},
 baler:b=>{
  chamferBox(b,1.36,.12,.9,0,.06,0,SLATE2,{r:.03})
  for(const x of[-.6,.6]){chamferBox(b,.16,2.0,.8,x,1.1,.02,BLUE,{r:.035});for(const y of[.35,.9,1.55])face(b,.11,.035,x,y,-.384,PALE)}
  chamferBox(b,1.06,.86,.06,0,1.14-.57,.38,BLUE,{r:.015});chamferBox(b,1.06,.72,.06,0,1.36,.38,SLATE2,{r:.015})
  // lower door with slots over the bale, open mouth above
  chamferBox(b,1.04,.82,.09,0,.55,-.34,ORANGE,{r:.03});for(const x of[-.3,0,.3])face(b,.09,.52,x,.55,-.387,DARK)
  for(const x of[-.3,0,.3])face(b,.07,.14,x,.55,-.39,CARD2)
  chamferBox(b,1.08,.09,.14,0,1.01,-.33,YELLOW,{r:.025});for(let i=0;i<5;i++)quad(b,[-.45+i*.2,.97,-.402],[-.37+i*.2,.97,-.402],[-.31+i*.2,1.05,-.402],[-.39+i*.2,1.05,-.402],DARK)
  chamferBox(b,.7,.05,.5,0,1.18,.0,STEEL2,{r:.012});carton(b,.34,.16,.3,-.12,1.2,-.04,{ry:.3});chamferBox(b,.5,.02,.34,.16,1.23,.08,CARD2,{rz:.14,r:.006})
  chamferBox(b,1.0,.1,.62,0,1.64,.04,STEEL,{r:.025});b.cyl(.075,.34,0,1.86,.04,{c:STEEL2,n:10})
  chamferBox(b,1.42,.2,.88,0,2.14,.02,BLUE,{r:.05});b.cyl(.14,.2,0,2.33,.04,{c:ORANGE,n:10});b.cyl(.09,.05,0,2.45,.04,{c:DARK,n:8})
  run(b,[[.14,2.34,.04],[.44,2.4,.04],[.5,2.22,.1]],.022,DARK,5)
  chamferBox(b,.22,.38,.14,.6,1.35,-.42,YELLOW,{r:.03});disc(b,.045,.04,.6,1.43,-.5,RED,{n:8});b.ball(.025,.56,1.28,-.49,{c:'#7dff9a',glow:true,gem:true});b.ball(.025,.64,1.28,-.49,{c:'#ffd24a',glow:true,gem:true})
  run(b,[[-.52,1.05,-.4],[-.52,1.55,-.4],[.42,1.55,-.4],[.45,1.3,-.4]],.02,STEEL,5)},
 mopset:b=>{
  for(const x of[-.2,.2])for(const z of[-.14,.14])wheel(b,x,z,.035,.03)
  tub(b,0,.075,0,.4,.3,.5,.36,.28,YELLOW,SLATE,mix(YELLOW,WHITE,.3),.025)
  b.tri([-.21,.29,-.14],[.21,.29,-.14],[.21,.29,.14],[-.21,.29,-.14],[.21,.29,.14],[-.21,.29,.14],{c:'#6fc6d8'})
  // wringer on one end
  chamferBox(b,.22,.17,.3,.14,.42,0,SLATE,{r:.03});for(let i=0;i<3;i++)face(b,.14,.018,.14,.38+i*.045,-.152,DARK);run(b,[[.22,.48,.1],[.34,.74,.1]],.016,STEEL,5);rod(b,[.34,.74,.05],[.34,.74,.15],.024,DARK,6)
  const mop=(x0,x1,z,c)=>{rod(b,[x0,.2,z],[x1,1.45,z+.06],.017,WOOD,6);rod(b,[x1*.99,1.38,z+.057],[x1,1.47,z+.062],.024,c,6)
   for(let i=0;i<5;i++)rod(b,[x0,.36,z],[x0-.07+i*.035,.2,z+(i%2?.05:-.05)],.022,PALE,4)
   b.cyl(.04,.07,x0+(x1-x0)*.13,.36,z,{c,n:8})}
  mop(-.1,-.27,-.02,TEAL);mop(.0,-.06,.08,PINK)},
 wetsign:b=>{
  const h=.66,d=.2
  for(const s of[1,-1])b.at(0,0,0,s>0?0:PI,()=>{
   // one leaf: two legs and a panel, leaning in to the hinge
   const P=(x,t,o=0)=>[x,h*t,-d*(1-t)-o]
   const lf=(a,c2,d2,e,col,o=0)=>quad(b,P(a[0],a[1],o),P(c2[0],c2[1],o),P(d2[0],d2[1],o),P(e[0],e[1],o),col)
   lf([-.17,.2],[.17,.2],[.13,.93],[-.13,.93],YELLOW);lf([-.13,.93],[.13,.93],[.17,.2],[-.17,.2],mix(YELLOW,DARK,.35),-.012)
   for(const x of[-1,1]){rod(b,P(x*.2,0),P(x*.13,.97),.024,YELLOW,5);chamferBox(b,.07,.025,.07,x*.198,.013,-d+.008,DARK,{r:.008})}
   // warning triangle with a slipping wave
   b.tri(P(-.11,.45,.004),P(.11,.45,.004),P(0,.82,.004),{c:DARK})
   for(let i=0;i<3;i++){const x=-.055+i*.037,u=i%2?.035:0;lf([x,.51+u],[x+.037,.545-u],[x+.037,.575-u],[x,.54+u],YELLOW,.008)}
   lf([-.11,.29],[.11,.29],[.11,.35],[-.11,.35],DARK,.004)})
  rod(b,[-.13,h*.965,0],[.13,h*.965,0],.022,DARK,6)},
 cleancart:b=>{
  for(const x of[-.34,.34])for(const z of[-.22,.22])caster(b,x,z,.06,.15)
  for(const y of[.17,.55,.93])chamferBox(b,.6,.045,.54,-.1,y,0,SLATE,{r:.014})
  for(const x of[-.38,.18])for(const z of[-.25,.25])box(b,.035,.82,.035,x,.56,z,STEEL)
  chamferBox(b,.22,.06,.56,.36,.17,0,SLATE,{r:.014})
  // refuse sack in a hoop on one side
  b.lathe([[.001,.2],[.12,.22],[.17,.45],[.15,.75],[.19,.9]],.39,0,0,{c:[NAVY,BLUE],n:8});b.ring(.19,.018,.39,.9,0,{c:ORANGE,rx:PI/2,m:4,n:12});rod(b,[.18,.9,0],[.21,.9,0],.018,STEEL,4)
  for(const[x,c,h]of[[-.3,TEAL,.22],[-.17,PINK,.18],[-.05,AMBER,.25]]){b.lathe([[.045,0],[.05,h*.7],[.018,h*.88],[.018,h]],x,.955,-.1,{c,n:7});chamferBox(b,.075,.035,.035,x+.02,.955+h+.01,-.1,DARK,{r:.008})}
  tub(b,-.1,.955,.12,.42,.18,.46,.22,.1,ORANGE,ORANGE2,PALE,.015)
  for(const[x,y,c]of[[-.22,.575,TAPE],[.02,.575,PALE]]){chamferBox(b,.2,.1,.36,x,y+.05,0,c,{r:.03});chamferBox(b,.18,.07,.34,x,y+.135,0,c,{r:.028})}
  chamferBox(b,.26,.26,.36,-.2,.32,0,YELLOW,{r:.04});chamferBox(b,.2,.2,.3,.07,.29,0,TEAL,{r:.04})
  run(b,[[-.38,.93,-.25],[-.48,1.02,-.25],[-.48,1.02,.25],[-.38,.93,.25]],.022,ORANGE,6)
  rod(b,[.16,.2,.29],[.1,1.5,.3],.015,WOOD,5);chamferBox(b,.2,.1,.05,.165,.2,.3,PALE,{r:.025});chamferBox(b,.05,.05,.07,.12,.93,.28,DARK)},
 stepladder:b=>{
  const top=1.0,zf=-.34,zb=.34
  for(const s of[-1,1]){rod(b,[s*.27,.02,zf],[s*.19,top,-.06],.028,ORANGE,6);rod(b,[s*.27,.02,zb],[s*.19,top,.06],.022,STEEL,6)
   chamferBox(b,.085,.045,.1,s*.27,.022,zf,DARK,{r:.012});chamferBox(b,.075,.04,.09,s*.27,.02,zb,DARK,{r:.012})
   run(b,[[s*.19,top,-.06],[s*.17,1.42,.02],[s*.17,1.42,.07]],.022,ORANGE,6)
   rod(b,[s*.232,.5,-.205],[s*.232,.5,.205],.011,STEEL2,4)}
  for(let i=1;i<4;i++){const t=i*.25,y=.02+(top-.02)*t,w=.54-.16*t,z=zf+(-.06-zf)*t;chamferBox(b,w-.01,.038,.15,0,y,z,STEEL,{r:.01});face(b,w-.09,.018,0,y,z-.077,DARK)}
  chamferBox(b,.46,.055,.24,0,top+.02,0,SLATE,{r:.018});rod(b,[-.17,1.42,.07],[.17,1.42,.07],.03,DARK,6)
  for(const y of[.35,.7]){const k=y/top;rod(b,[-.27+.08*k,y,zb-.28*k],[.27-.08*k,y,zb-.28*k],.015,STEEL,4)}},
 scanner:b=>{
  chamferBox(b,.46,.05,.36,0,.025,0,BASE,{r:.015});b.lathe([[.07,.04],[.045,.12],[.04,.9],[.08,.98]],0,0,0,{c:SLATE,n:8})
  chamferBox(b,.62,.05,.3,0,1.0,0,SLATE2,{r:.016})
  // two cradles, a handheld seated in each
  for(const x of[-.15,.15]){chamferBox(b,.17,.09,.18,x,1.065,.01,DARK,{r:.03});b.ball(.017,x,1.065,-.087,{c:x<0?'#7dff9a':'#ffd24a',glow:true,gem:true})
   b.at(x,0,0,0,()=>{chamferBox(b,.065,.15,.045,0,1.16,.03,NAVY,{rx:-.22,r:.014})
    chamferBox(b,.135,.19,.06,0,1.31,0,ORANGE,{rx:-.22,r:.028});chamferBox(b,.1,.11,.012,0,1.318,-.034,'#8fe9ff',{rx:-.22,r:.003})
    chamferBox(b,.11,.055,.075,0,1.425,.026,DARK,{rx:-.22,r:.018});face(b,.07,.018,0,1.235,-.022,DARK)})}
  run(b,[[.2,1.0,.14],[.24,.7,.14],[.05,.3,.05]],.01,DARK,4)},
 radiorack:b=>{
  chamferBox(b,.8,.06,.38,0,.03,0,BASE,{r:.018})
  for(const x of[-.36,.36])chamferBox(b,.06,1.5,.08,x,.8,.08,BLUE,{r:.018})
  chamferBox(b,.78,.95,.04,0,1.04,.1,SLATE,{r:.012});chamferBox(b,.84,.09,.2,0,1.58,.06,ORANGE,{r:.03})
  for(let j=0;j<3;j++){const y=.66+j*.29;chamferBox(b,.72,.07,.15,0,y,0,SLATE2,{r:.018})
   for(let i=0;i<4;i++){const x=-.255+i*.17,gone=(j===1&&i===2)||(j===0&&i===3);b.ball(.014,x,y,-.078,{c:gone?'#ff6a5c':'#7dff9a',glow:true,gem:true})
    if(gone){face(b,.09,.02,x,y+.036,-.02,DARK);continue}
    chamferBox(b,.09,.15,.06,x,y+.11,-.01,DARK,{r:.014});rod(b,[x-.025,y+.18,-.01],[x-.025,y+.25,-.01],.01,DARK,4);face(b,.055,.035,x,y+.14,-.042,j===2?TEAL:PALE)}}
  rear(b,.64,.8,0,1.04,.123,SLATE2);for(const x of[-.18,.18])box(b,.05,.86,.02,x,1.04,.128,DARK)
  chamferBox(b,.6,.3,.2,0,.3,.06,BLUE,{r:.03});for(let i=0;i<3;i++)face(b,.34,.022,0,.24+i*.06,-.042,DARK)},
 noticeboard:b=>{
  for(const x of[-.62,.62]){chamferBox(b,.1,.06,.5,x,.03,0,BASE,{r:.018});chamferBox(b,.07,1.75,.07,x,.92,0,BLUE,{r:.018})}
  chamferBox(b,1.34,1.0,.07,0,1.27,0,ORANGE,{r:.022});face(b,1.24,.9,0,1.27,-.037,'#3d4f63');rear(b,1.22,.88,0,1.27,.037,SLATE);for(const y of[.98,1.56])box(b,1.2,.05,.025,0,y,.045,BLUE)
  chamferBox(b,1.4,.09,.16,0,1.82,-.02,BLUE,{r:.028})
  const sheet=(x,y,w,h,c,a,pin)=>{const P=(u,v)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),-.042];quad(b,P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2),c)
   for(let i=0;i<3;i++){const v=h*.18-i*h*.2,u=w*.34;const Q=(u2,v2)=>{const p=P(u2,v2);p[2]=-.044;return p};quad(b,Q(-u,v),Q(u-(i%2)*w*.2,v),Q(u-(i%2)*w*.2,v+.014),Q(-u,v+.014),'#6c6a78')}
   b.ball(.022,...[P(0,h/2-.03)[0],P(0,h/2-.03)[1],-.05],{c:pin,gem:true})}
  sheet(-.4,1.47,.32,.4,WHITE,.04,RED);sheet(-.02,1.5,.3,.3,TAPE,-.06,TEAL2);sheet(.38,1.4,.34,.44,WHITE,.03,RED);sheet(-.3,1.04,.36,.28,'#bfe6dc',-.03,AMBER);sheet(.08,1.1,.24,.32,'#ffc7cd',.08,TEAL2)
  // rota grid
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)face(b,.06,.05,.28+i*.078,.9+j*.068,-.042,[TEAL,AMBER,PALE,PINK][(i+j*3)%4])
  rod(b,[-.62,.35,0],[.62,.35,0],.022,STEEL2,5)},
 packbench:b=>{
  for(const x of[-1.14,0,1.14])for(const z of[-.34,.34])box(b,.07,.86,.07,x,.43,z,BLUE)
  for(const x of[-1.14,1.14]){chamferBox(b,.12,.03,.82,x,.015,0,DARK,{r:.008});rod(b,[x,.2,-.34],[x,.2,.34],.02,BLUE,5)}
  chamferBox(b,2.4,.07,.84,0,.89,0,WOOD,{r:.02});chamferBox(b,2.3,.08,.04,0,.82,-.37,ORANGE,{r:.012});chamferBox(b,2.3,.03,.66,0,.32,.02,SLATE,{r:.01})
  for(const[x,c]of[[-.8,CARD],[-.35,CARD2],[.12,CARD]]){chamferBox(b,.4,.22,.56,x,.45,0,c,{r:.012});face(b,.18,.06,x,.45,-.285,WHITE)}
  // back uprights, shelf and cushioning roll
  for(const x of[-1.16,1.16])chamferBox(b,.06,.8,.06,x,1.3,.37,BLUE,{r:.015})
  chamferBox(b,2.38,.04,.24,0,1.62,.3,SLATE,{r:.012});for(const[x,w]of[[-.85,.36],[-.45,.28],[.9,.34]])chamferBox(b,w,.07,.2,x,1.675,.3,CARD2,{r:.008})
  rod(b,[-1.16,1.38,.34],[-.34,1.38,.34],.016,STEEL,5);b.cyl(.14,.66,-.75,1.38,.34,{c:'#d8eef2',rz:PI/2,n:12});b.cyl(.045,.7,-.75,1.38,.34,{c:CARD2,rz:PI/2,n:8})
  quad(b,[-1.06,1.3,.23],[-.44,1.3,.23],[-.44,.935,.02],[-1.06,.935,.02],'#eaf8fb');quad(b,[-1.06,.935,.02],[-.44,.935,.02],[-.44,1.3,.23],[-1.06,1.3,.23],'#eaf8fb')
  // carton being packed
  tub(b,-.28,.925,-.08,.42,.34,.42,.34,.22,CARD,CARD2,TAPE,.012);quad(b,[-.49,1.145,-.25],[-.07,1.145,-.25],[-.07,1.1,-.37],[-.49,1.1,-.37],CARD2);quad(b,[-.49,1.1,-.37],[-.07,1.1,-.37],[-.07,1.145,-.25],[-.49,1.145,-.25],CARD)
  // tape dispenser
  chamferBox(b,.24,.05,.1,.16,.95,-.2,DARK,{r:.014});b.cyl(.075,.055,.14,1.05,-.2,{c:TAPE,rx:PI/2,n:12});b.cyl(.03,.065,.14,1.05,-.2,{c:ORANGE,rx:PI/2,n:8});chamferBox(b,.04,.1,.07,.27,1.0,-.2,ORANGE,{r:.012})
  // label printer with a label coming out
  chamferBox(b,.28,.2,.3,.54,1.025,.08,SLATE,{r:.045});face(b,.2,.025,.54,1.04,-.072,DARK);quad(b,[.47,1.035,-.073],[.61,1.035,-.073],[.61,.94,-.13],[.47,.94,-.13],WHITE);b.ball(.016,.63,1.1,-.07,{c:'#7dff9a',glow:true,gem:true})
  // screen on an arm
  chamferBox(b,.18,.025,.16,.95,.937,.14,DARK,{r:.008});rod(b,[.95,.94,.18],[.95,1.2,.2],.024,STEEL2,6)
  chamferBox(b,.46,.32,.05,.95,1.32,.16,DARK,{r:.015});face(b,.41,.27,.95,1.32,.132,'#24566a');for(let i=0;i<3;i++){face(b,.22,.028,.9,1.39-i*.07,.129,'#8fe9ff',{glow:true});face(b,.035,.028,1.08,1.39-i*.07,.129,i<2?'#7dff9a':'#ffd24a',{glow:true})}
  chamferBox(b,.3,.02,.12,.9,.935,-.22,SLATE2,{r:.006})},
 stagerack:b=>{
  for(const x of[-.98,0,.98])for(const z of[-.27,.27]){box(b,.05,1.84,.05,x,.96,z,BLUE);chamferBox(b,.09,.04,.09,x,.02,z,DARK,{r:.01})}
  for(const x of[-.98,.98])for(const y of[.6,1.3])rod(b,[x,y,-.27],[x,y,.27],.016,BLUE,4)
  // room (amber), chilled (teal), frozen (pale violet): bottom to top, band on each shelf lip
  const Z=[[.2,AMBER],[.78,TEAL],[1.36,'#cdd6ff']]
  Z.forEach(([y,c],j)=>{chamferBox(b,2.02,.04,.6,0,y,0,SLATE,{r:.012});chamferBox(b,2.02,.085,.035,0,y-.005,-.315,c,{r:.01})
   // one, two or three notches, so the band reads without colour
   for(let i=0;i<=j;i++)face(b,.03,.05,-.9+i*.06,y-.005,-.335,DARK)
   const xs=[-.74,-.4,.24,.6]
   xs.forEach((x,i)=>{if((i+j)%5===3)return;const h=[.3,.26,.34,.28][(i+j)%4],w=.26,p=j===0?CARD:j===1?PALE:'#dfe4f2'
    chamferBox(b,w,h,.22,x,y+.02+h/2,0,p,{top:[.86,.45],r:.025});face(b,.09,.07,x,y+.02+h*.42,-.114,c)
    run(b,[[x-.06,y+h,0],[x-.035,y+h+.07,0],[x+.035,y+h+.07,0],[x+.06,y+h,0]],.009,j===0?CARD2:STEEL2,3)})})
  chamferBox(b,2.08,.05,.62,0,1.88,0,ORANGE,{r:.016})},
 ticket:b=>{
  b.lathe([[.22,0],[.23,.05],[.09,.1],[.06,.18]],0,0,0,{c:BASE,n:10});b.lathe([[.048,.16],[.042,.98]],0,0,0,{c:STEEL,n:8});b.cyl(.065,.05,0,.6,0,{c:ORANGE,n:8})
  chamferBox(b,.3,.36,.22,0,1.14,0,ORANGE,{r:.07,top:[.9,.85]});chamferBox(b,.22,.2,.02,0,1.19,-.108,SLATE2,{r:.006})
  disc(b,.05,.03,0,1.215,-.125,PALE,{n:10});disc(b,.035,.04,0,1.215,-.13,'#ffd24a',{n:10,glow:true})
  face(b,.14,.022,0,1.06,-.115,DARK);quad(b,[-.05,1.058,-.116],[.05,1.058,-.116],[.05,.955,-.15],[-.05,.955,-.15],WHITE);quad(b,[-.05,.955,-.15],[.05,.955,-.15],[.05,1.058,-.116],[-.05,1.058,-.116],WHITE)
  rod(b,[0,1.3,.02],[0,1.46,.02],.018,STEEL2,6);chamferBox(b,.32,.18,.07,0,1.54,.02,NAVY,{r:.025});face(b,.26,.12,0,1.54,-.017,DARK)
  for(const x of[-.06,.06]){fan(b,[[-.035,-.04],[.035,-.04],[.035,.04],[-.035,.04]],x,1.54,-.02,'#3a3050');for(const y of[-.035,0,.035])face(b,.05,.012,x,1.54+y,-.022,'#ffd24a',{glow:true})}}
}
// wrapped film shell and its top edge
export function wrap(b,w,d,y0,h){b.box(w,h,d,0,y0+h/2,0,{c:'#cfeaff',glass:true});rimRect(b,w,d,0,y0+h,0,.009,'#dff3ff',3)
 for(const s of[-1,1])b.tri([s*w*.42,y0+h*.1,-d/2-.003],[s*w*.34,y0+h*.1,-d/2-.003],[s*w*.2,y0+h*.92,-d/2-.003],{c:WHITE,glass:true})}
export function pallet(b){
 for(const x of[-.53,0,.53])for(const z of[-.43,0,.43])chamferBox(b,.13,.075,.12,x,.062,z,WOOD2,{r:.01})
 for(const z of[-.43,0,.43])chamferBox(b,1.2,.025,.12,0,.0125,z,WOOD,{r:.006})
 for(const x of[-.53,0,.53])box(b,.13,.022,1.0,x,.11,0,WOOD2)
 for(const z of[-.44,-.22,0,.22,.44])chamferBox(b,1.2,.028,.13,0,.135,z,WOOD,{r:.007})
}
