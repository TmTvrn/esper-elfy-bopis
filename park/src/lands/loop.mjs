// Level 1, the Loop, and the Grin hall: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {LANDS} from '../style/lands.mjs'
import {loopGate} from './collectors-quarter/sky-gate.mjs'
import {loopParade} from './collectors-quarter/cast-parade.mjs'
import {loopShow} from './midway/showground.mjs'
import {loopRooms} from './loop/small-rooms.mjs'
import {loopGrin} from './grin/theatre-house.mjs'
import {loopTessel} from './grin/tessel-morrow.mjs'
import {loopLived} from './loop/signs-of-use.mjs'
import {loopCove} from './clockwork-garden/hushed-cove.mjs'
import {frieze,lining,TOP} from '../core/hero-models.mjs'
import {hero,finishLoop} from '../motion/merged-models.mjs'
import {loopHour} from './loop/hour-show.mjs'
import {loopMovement} from './clockwork-garden/glass-movement.mjs'
import {loopKitchen} from './canopy-market/open-oven.mjs'
import {loopTour} from './midway/grin-tour-canvas.mjs'
import {loopFront} from './collectors-quarter/listening-room-front.mjs'
import {loopAloft} from './loop/overhead-wonders.mjs'
import {loopMemory} from './grin/backstage-walls.mjs'
import {loopFoyer} from './grin/foyer.mjs'
import {loopPuppets} from './midway/puppet-stage.mjs'
import {stairChain} from '../building/stair-openings.mjs'
import {bigTick} from './clockwork-garden/big-tick-pendulum.mjs'
import {loopEar} from './collectors-quarter/listening-ceiling.mjs'
export * from '../core/hero-models.mjs'
export function landLoop(){
 loopGate();loopParade();loopShow();loopRooms();loopGrin();loopTessel();loopLived();loopCove();loopHour();loopMovement();loopKitchen();loopFoyer();loopPuppets();stairChain();bigTick();loopEar()
 hero('Loop · wall linings','props1',b=>{
  const Q=['#3b2a58','#7a2340',LANDS.collect.metal[0]],M=['#2c4560','#5d7f9a','#ff9a52'],h=3.4
  for(const [p,q] of [[[-7,60.2],[-7,69.4]],[[-7,72.6],[-7,80]],[[-7,80],[-19,80]]])lining(b,p,q,h,['#2b3759','#4a3c78',LANDS.clock.metal[0]])
  for(const [p,q] of [[[-2.4,76.1],[-2.4,71.5]],[[-2.4,67.5],[-2.4,63]],[[-2.4,63],[7,63]],[[7,63],[7,71.2]],[[7,74.2],[7,76.1]]])lining(b,p,q,h,Q)
  lining(b,[5,60],[5,56],h,Q)
  for(const [p,q] of [[[7,76.2],[2.2,76.2]],[[.6,76.2],[-2.4,76.2]]])lining(b,q,p,h,Q)
  for(const [p,q] of [[[-2.4,78.25],[-2.4,76.1]],[[4.75,78.25],[-2.4,78.25]]])lining(b,p,q,h,M)
  for(const [p,q] of [[[26,51.95],[26,51.05]],[[26,47.95],[26,46.7]],[[26,44.6],[26,43.05]],[[35.4,51.95],[26,51.95]],[[35.4,43.05],[35.4,51.95]]])lining(b,p,q,5.5,M)
  // the metre behind the Listening Room's screen leads nowhere: one panel carries the screen on to the north wall, one shuts the south end
  b.box(.14,3.3,2.06,-18.95,TOP+1.65,79,{c:['#4b2f74','#6d4a9a']});b.box(.2,.14,2.06,-18.92,TOP+.1,79,{c:'#2b3759'});b.box(.17,.05,2.06,-18.93,TOP+2.9,79,{c:'#ff9a52'})
  b.box(1.06,3.3,.14,-19.5,TOP+1.65,60.08,{c:['#3b2a58','#5e4379']})
  lining(b,[-40,20.6],[-37.1,20.6],5.5,M);lining(b,[-37.1,38.6],[-40,38.6],5.5,M)
 })
 // The Attic floor ends at z 55.5 and the lower north roof starts at 56: one beam closes the slot, a frieze faces it on the street.
 hero('Loop · step in the ceiling','props1',b=>{
  b.box(80,2.4,1,0,10.98,56.05,{c:'#241d38'})
  frieze(b,'clock',[-40,55.5],[-7,55.5],9.42,11.62);
  for(const [p,q] of [[-7,6.2],[14.8,16.3]])frieze(b,'collect',[p,55.5],[q,55.5],9.42,11.62)   // open between: the seven bays of the Figure Vault stand here, the beam closes the slot above them
 })
 hero('Loop · shopfront friezes','props1',b=>{
  const Z=11.62
  frieze(b,'clock',[-35.5,39],[-26,39],10.72,Z)
  frieze(b,'market',[20.5,7.55],[-13.5,7.55],10,Z);frieze(b,'market',[-13.55,7.5],[-13.55,12.1],10.8,Z)
  frieze(b,'market',[20.55,0],[20.55,7.5],10,Z)
  frieze(b,'collect',[5,48],[16,48],10.8,Z)
  frieze(b,'clock',[-24.75,25],[-24.75,35],9.8,Z);frieze(b,'clock',[-24.8,35.05],[-28.1,35.05],9.8,Z);frieze(b,'clock',[-30.8,24.95],[-24.8,24.95],9.8,Z)
  frieze(b,'midway',[35.5,11.55],[26.5,11.55],10,Z);frieze(b,'clock',[-16.3,52.05],[-18.7,52.05],10,Z,false)   // Reed Baths stands here: nothing hangs before its name
 })
 loopFront();loopTour();loopAloft();loopMemory();finishLoop()
}
