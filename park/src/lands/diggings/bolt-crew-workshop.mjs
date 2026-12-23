// Bolt Crew workshop display (product group S5) in Understone, level 0, along the east face of the west screen (x -3.9,
// z 60 to 69). Seven demo tables face east into the geology wing beside the Gear Bench island. Coordinates: x, height,
// north (plan metres). Built in order: tables and wordmark banner, rock and overhead automaton, young builders, showcases.
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {C,FLOOR,TOP,gold,sun,ink,steel,openSheets,closeSheets,frame} from './bolt-crew-kit.mjs'
import {boltCrewLogo,mechanicLogo} from './bolt-crew-signs.mjs'
import {table,scrapSnap,twinClaws,salvageTruck,mobileMechanic,linkKit,clickle,bedrock} from './bolt-crew-playsets.mjs'
import {foundry} from './bolt-crew-foundry.mjs'
import {crew} from './bolt-crew-builders.mjs'
import {shopFinish} from './bolt-crew-showcase.mjs'
// ---- the display -----------------------------------------------------------------------------------------------------------
export default function buildBoltCrewWorkshop(){
 const {group,box}=ctx
 group('workshop0')
 openSheets()
 const TX=-3.38, Z0=60.95, DZ=1.15
 const defs=[
  [scrapSnap,'Scrap Snap',C.bl,.03],
  [twinClaws,'Twin Claws',C.yel,.02],
  [salvageTruck,'Salvage Truck',C.lime,.05],
  [mobileMechanic,'Mobile Mechanic',C.teal,.0],
  [linkKit,'Link Kit',C.brz,.0],
  [clickle,'Clickle Lab',C.pink,.0],
  [bedrock,'Bedrock Lift Bridge',C.olive,.0]
 ]
 defs.forEach(([fn,name,accent,dz],i)=>{
  const z=Z0+i*DZ
  const T0=frame(TX,FLOOR+TOP,z)
  table(T0,accent,i)
  if(fn===mobileMechanic)T0.plate('mm-logo',1024,340,mechanicLogo,0,.747,-.437,.94,.284)
  else T0.sign(name,0,.76,-.443,.966,.218,C.navy,'#ffce32')
  fn(frame(TX+.04+dz,FLOOR+TOP+.009,z))
 })
 // wordmark banner over the run
 // Cant the sign toward arriving guests. Both suspension rods land on
 // the slotted gantry, keeping the rock and labels behind the sign.
 const zc=Z0+2.23*DZ, B=frame(-2.78,FLOOR+TOP,zc,-.296)
 for(const d of [-1,1]){
  const x=d*1.45
  B.beam([x,2.61,-.48],[x,3.63,-.48+(-.76-x*sin(.296)+.46)/cos(.296)],.042,ink)
  B.cyl(x,2.661,-.48,.078,.075,'y',gold)
  B.box(0,2.07+d*.596,-.43,3.37,.026,.035,sun,0,0,0,true)
 }
 B.plate('bolt-crew',1024,340,boltCrewLogo,0,2.07,-.45,3.3,1.095)
 B.box(0,2.07,-.481,3.36,1.15,.046,C.bd)
 for(const d of [-1,1]){
  B.box(0,2.07+d*.572,-.45,3.34,.038,.054,'#4276ef')
  B.box(d*1.666,2.07,-.449,.046,1.146,.06,C.bl)
  for(const k of [-1,1])B.cyl(d*1.576,2.07+k*.462,-.424,.045,.034,'z',steel)
 }
 // hazard strip on the deck in front of the tables
 for(let i=0;i<19;i++)box(-2.72,FLOOR+.004,60.5+i*.43,.1,.006,.2,i%2?'#17181c':C.yel)
 foundry();crew();shopFinish()
 closeSheets()
}
