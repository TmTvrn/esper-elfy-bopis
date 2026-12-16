// The walk around a gondola should reveal a different toy. The back
// display slots into the same 68 cm recess as the stock it replaces.
import {treasureGame,retroShow} from './quest-shelves.js'
import {orchestra,robotShop} from './showtime-shelves.js'
import {heroHall} from './hero-shelf.js'
import {signalClub} from './signal-shelf.js'
import {icebox} from './icebox-shelf.js'
import {shadowShow} from './shadow-shelf.js'
import {tinyBatch,dressCircle} from './studio-shelves.js'
import {curios} from './curios-shelf.js'
import {railRally} from './rail-shelf.js'
import {bathBrigade} from './bath-shelf.js'
import {wreckDivers} from './divers-shelf.js'
import {rampart} from './rampart-shelf.js'
import {marbleGuild} from './marble-shelf.js'
import {prismScope} from './optics-shelf.js'
import {gooCrew} from './goo-shelf.js'
import {vinylRing} from './ring-shelf.js'
import {paperWorks} from './paper-shelf.js'
import {midnightMarket} from './market-shelf.js'
import {timeTrial,pocketCircus} from './prestige-shelves.js'
import {liftCrew,foldCity} from './construction-shelves.js'
import {featureKit} from './feature-kit.js'
import {starclock} from './starclock.js'

export const rearDisplays=[
  // Department, key, toy line, source scene, floor, camera X/Z, aim X/Z, builder
  [44,'vaultgame','Vault Quest',47,2,14,42.79,14,38.66,treasureGame],
  [33,'replay','Replay Royale',30,1,-25.36,6,-21.15,6,retroShow],
  [17,'orchestraKits','Noise Parade • Orchestra Kits',3,0,-25.4,14.55,-22.02,14.55,orchestra],
  [5,'robotShop','Robot Commander • Workshop',133,1,0,42.17,0,37.4,robotShop],
  [35,'heroes','Hero Hall • Champions',79,1,24.97,6.44,20.75,6.4,heroHall],
  [9,'signal','Signal Club',58,1,-26.82,35.1,-22.92,35.1,signalClub],
  [30,'icebox','Icebox',10,0,-25.84,6.5,-21.5,6.5,icebox],
  [18,'marionettes','Shadow Show',4,2,26.5,16,22.2,16,shadowShow],
  [47,'bake','Tiny Batch • Glazed edition',10,2,-20.42,30.96,-20,26.42,tinyBatch],
  [6,'runway','Dress Circle • Jewel runway',36,2,-27.19,15.5,-23.44,15.5,dressCircle],
  [20,'curios','Curio Club',9,1,-14.5,42.62,-14,37.81,curios],
  [27,'rally','Rail Rally',16,0,14.68,42.1,14.68,37.7,railRally],
  [3,'bath','Bath Brigade',27,0,26.22,36.31,21.89,36,bathBrigade],
  [2,'divers','Wreck Divers',33,1,21.23,42.42,21.2,38.12,wreckDivers],
  [1,'rampart','Rampart',28,1,26.52,16.81,21.61,16.5,rampart],
  [29,'guild','Marble Guild',7,0,-14.28,41.46,-14,37.38,marbleGuild],
  [16,'optics','Color Lab',38,0,-20.5,41.38,-20.5,36.7,prismScope],
  [31,'goo','Goo Crew',20,0,-20.3,30.73,-20.5,26.32,gooCrew],
  [4,'ring','Ring Kings',20,1,14.17,42.08,14,37.74,vinylRing],
  [15,'paper','Paper Works',22,0,-6.9,43.44,-6.9,39,paperWorks],
  [8,'market','Midnight Market',44,2,-27.06,36,-22.82,36,midnightMarket],
  [10,'trial','Time Trial',28,1,-25.46,15.5,-21.18,15.5,timeTrial],
  [19,'tricks','Pocket Circus • Mirror act',4,2,7,43.19,7,39.37,pocketCircus],
  [22,'lift','Lift Crew',34,0,26.46,14.23,22.57,15.54,liftCrew],
  [14,'fold','Fold City',21,0,5.099,43.91,6.932,39.8,foldCity],
  [45,'starclock','Starclock',11,2,-7,43.48,-7,39.54,starclock],
]
export function rearShelf(ctx,bay){
  const item=rearDisplays.find(([id])=>id===+bay.id)
  if(!item)return false
  const [dept,,name,,,,,,,build]=item
  const offset=bay.rear+.087
  const x=bay.x-Math.sin(bay.ry)*offset,z=bay.z-Math.cos(bay.ry)*offset
  build(featureKit(ctx,{x,z,level:bay.level,ry:bay.ry+Math.PI,dept,name,width:6}))
  return true
}
