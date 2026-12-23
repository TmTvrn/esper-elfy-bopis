// Room sides of the kit walls: the kit dresses only the street face, so each shop here gets its own inner skin.
import {PI} from '../../core/prop-kit.mjs'
import {hero} from '../../core/lean-builder-flat.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {LANDS} from '../../core/lands.mjs'
import {buildWallLining} from '../../style/shopfronts.mjs'
export function buildShopInteriorLinings(){
 hero('North · wall linings','shell0',b=>{
  const S=['#30203f','#5b3a34','#f2a648'],h=4.6
  buildWallLining(b,[7,57.3],[7,69.9],h,S,.08);buildWallLining(b,[6.9,70],[-3.9,70],h,S,.08)
  // Relay and Game Night north walls, the wall between Games and the freight lift, the west wall Relay gained by moving
  buildWallLining(b,[-4,86.3],[4.8,86.3],4.9,['#2a0f3d','#6c1f7d','#5ff0e0'],.08)
  // the back door of Game Night leaves a gap 1.3 m wide to the passage by the freight lift
  buildWallLining(b,[4.75,86.3],[4.75,85.78],4.9,['#2a0f3d','#6c1f7d','#5ff0e0'],.08);buildWallLining(b,[4.75,84.2],[4.75,78.2],4.9,['#2a0f3d','#6c1f7d','#5ff0e0'],.08)
  b.box(.3,2.5,1.58,4.8,3.7,84.99,{c:['#2a0f3d','#6c1f7d']});for(const z of [84.2,85.78])b.box(.42,2.5,.12,4.86,1.3,z,{c:[LANDS.midway.metal[1],LANDS.midway.metal[0]],bevel:.02});b.box(.42,.14,1.72,4.86,2.5,84.99,{c:[LANDS.midway.metal[1],LANDS.midway.metal[0]],bevel:.02});b.box(.04,.05,1.1,5.09,2.62,84.99,{c:'#ffe39a',glow:true})
  buildWallLining(b,[-19.95,82],[-19.95,86.3],5.2,['#23326a','#3a55a8','#ff8a2e'],.08)
  buildWallLining(b,[-20,86.3],[-4,86.3],5.2,['#23326a','#3a55a8','#ff8a2e'],.08)
  // Ink Arcade east side, shared with Skiff Works
  b.box(.24,5.6,9.8,23,2.9,61.1,{c:['#1c1836','#3a2f6a']})
 })
 hero('Seed Court · planter wall','shell0',planter)
 // The twin husk boards name today's places, one list for each way you walk.
 ctx.group('signs0')
 for(const [ang,list] of [[0,[['↑','Switchyard'],['↑','Understone'],['↑','Diggings'],['↗','Ink Arcade'],['←','Tide Court']]],[PI,[['↗','Tide Court'],['↑','Front doors'],['←','Tumble Yard'],['←','East Gate'],['↓','Switchyard']]]]){
  const s=ang?-1:1,z=46.2-s*.155
  ctx.sign(ang?'To the spring':'To the Yard',4.2,3.92,z,2.1,.44,'#2c1848',ang,'#ffd98a')
  list.forEach(([a,t],i)=>{ctx.sign(a+'  '+t,4.2,3.47-i*.3,z,2.0,.23,'#ffe2b0',ang,'#3a1a4a')})
 }
}
// Tide Court side of the low seat wall: five carved panels under a long planter.
function planter(b){
 for(let i=0;i<5;i++){
  const x=6.6+i*1.2,c=[['#b0305e','#ff7a9a'],['#0f7f8c','#5fe0d0'],['#c8641e','#ffc25a']][i%3]
  b.box(1.0,.96,.05,x,.74,45.21,{c:['#3a1c4e','#5e3478'],bevel:.02});for(const s of [-1,1]){b.box(.05,1.02,.07,x+s*.51,.74,45.2,{c:'#e0a040'});b.box(1.06,.05,.07,x,.74+s*.5,45.2,{c:'#e0a040'})}
  for(let k=0;k<6;k++){const t=k*PI/3;b.bar([[x,.74,45.18],[x+.34*Math.sin(t),.74+.34*Math.cos(t),45.16]],u=>.075*(1-Math.abs(u-.5)*1.5)+.012,{c,n:4,smooth:false})}
  b.ball(.085,x,.74,45.14,{c:'#ffe9a8',glow:true,detail:1})
 }
 b.box(6.1,.12,.12,9,.1,45.28,{c:'#2a1440'})
 for(let i=0;i<26;i++){const r=(i*.618)%1,x=6.15+i*.228,z=45.46+.12*(r-.5),h=.22+.3*r
  for(const s of [-1,0,1])b.bar([[x,1.42,z],[x+s*.1,1.42+h*.7,z-.04*s],[x+s*.24,1.42+h*(s?.8:1.1),z-.08]],t=>.05*(1-t*.8),{c:r>.5?['#1d6a4a','#7fd676']:['#0f5a5e','#4fc7a6'],n:4,seg:3})
  if(i%3===0)b.ball(.07+.03*r,x,1.5+h,z-.03,{c:i%2?['#d8407a','#ffb0c8']:['#e08a1e','#ffe08a'],detail:1})}
}
