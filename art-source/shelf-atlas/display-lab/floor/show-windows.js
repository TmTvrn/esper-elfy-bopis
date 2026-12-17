// Front display cutouts and the original departments' open wings.
// Keep the camera in the aisle, including the two short approaches.
import { accessories, fashion, miniWorlds } from './jewel-fronts.js'
import { electronics, pocketToys } from './front-demos.js'
import { bitWindow, pixelsWindow, heroesWindow, titansWindow, adventureWindow, vinylWindow, oddWindow } from './loop-windows.js'
import { fluffWindow, friendsWindow, palsWindow, gamesWindow, puzzleWindow, dressWindow, homesWindow } from './attic-windows.js'
import { actions, sets, softVinyl, collectors } from './collector-fronts.js'
import { skyAndWater } from './science-front.js'
import { consoles, videoGames, handhelds } from './electro-fronts.js'
import { modelKits, buildingSets, crafts } from './maker-fronts.js'
import { discovery, rescue, hatchery, arcade } from './original-fronts.js'
import { playsets, robots } from './play-fronts.js'
import { tryMe, plushTheater } from './theater-fronts.js'
import { featureKit } from './feature-kit.js'
import { anchors } from './anchors.js'
import { trackWindow, flightWindow, brickWindow, marbleWindow, boilerWindow,
  tumbleWindow, bubbleWindow, keyWindow, bedtimeWindow } from './station-windows.js'

// Department, title, original concept, builder
export const windows=[
  [1,'Hero Hall • Fire and foam',79,actions],
  [2,'Deep Glow • Crystal couriers',2,sets],
  [3,'Motor Pool • Skyline circuit',46,playsets],
  [4,'Vinyl Vault • Monster capsules',20,softVinyl],
  [5,'Robot Commander • Twin docking bays',133,robots],
  [6,'Dress Circle • Perfume bows',44,fashion],
  [7,'Little Homes • Pocket parlors',44,miniWorlds],
  [8,'Palace Charms • Pearl lockets',36,accessories],
  [9,'Signal Club • Split controller',58,consoles],
  [10,'Spellbound • Living bookends',75,videoGames],
  [11,'Pocket Pixels • Charm pets',60,handhelds],
  [12,'Twin Tabletop Games',70,electronics],
  [13,'Lift Crew & Sky Forge • Airlift kits',34,modelKits],
  [14,'Fold City • Clock towers',21,buildingSets],
  [15,'Ink Parade • Paint palettes',22,crafts],
  [16,'Sky & Water • Science bench',13,skyAndWater],
  [17,'Noise Parade • Sound check',3,tryMe],
  [18,'Plush Theater • The flying act',15,plushTheater],
  [19,'Prize Claw',30,pocketToys],
  [20,'Cabinet 13 • Court of fools',9,collectors],
  [21,'Discovery Lab • Tide and thunder',13,discovery],
  [22,'Build & Rescue • Robot lift',23,rescue],
  [23,'Hatchwood • First hatch',14,hatchery],
  [24,'Studio Arcade • Orbital game',67,arcade],
  [25,'Motor Pool • Photo finish',46,trackWindow],
  [26,'Cloud Racers • Flight school',6,flightWindow],
  [27,'Brickworks • The brick press',24,brickWindow],
  [28,'Marble Falls • The lift',7,marbleWindow],
  [29,'Little Inventors • Steam lab',7,boilerWindow],
  [30,'Tumble Yard • In the pipe',27,tumbleWindow],
  [31,'Bubbleworks • Bubble harp',35,bubbleWindow],
  [32,'Wind-up Wonders • Clock tower',11,keyWindow],
  [33,'Bit Parade • Pocket pet',60,bitWindow],
  [34,'Pocket Pixels • Coin chase',30,pixelsWindow],
  [35,'Hero Hall • Brainstorm',79,heroesWindow],
  [36,'Tiny Titans • Power punch',79,titansWindow],
  [37,'Adventure Club • Explorer’s compass',29,adventureWindow],
  [38,'Vinyl Vault • Monster city',43,vinylWindow],
  [39,'Odd Squad • Bubble trouble',20,oddWindow],
  [40,'Cuddle Corner • Night light',124,bedtimeWindow],
  [41,'Fluff Parade • Lumi’s drum float',15,fluffWindow],
  [42,'Soft Friends • Dozer’s blanket fort',40,friendsWindow],
  [43,'Pocket Pals • Peekaboo pockets',48,palsWindow],
  [44,'Game Night • Roll for a wish',47,gamesWindow],
  [45,'Puzzle Palace • Palmseer’s jewel pairs',4,puzzleWindow],
  [46,'Dress Circle • Snowflake carousel',116,dressWindow],
  [47,'Little Homes • Tea for two',24,homesWindow],
]

export const windowTour=windows.map(([id,name,ref])=>{
  const l=anchors.findIndex(list=>list.some(([n])=>n===id))
  const [,x,z,q]=anchors[l].find(([n])=>n===id)
  const a=q*Math.PI/2,d=({3:3.37,7:4.23,14:3.38,19:3.06,24:4.26})[id]??3.89,u=id===19?.17:0
  return ['front'+id,name,ref,l,x+d*Math.sin(a)+u*Math.cos(a),z+d*Math.cos(a)-u*Math.sin(a),x,z,({7:2.01,21:2.37,24:2.082})[id]??1.76]
})

export function buildWindow(ctx,b){
  const item=windows.find(([id])=>id===+b.id)
  if(!item)throw Error('Missing shop window '+b.id)
  const [dept,name,,build]=item
  const {x:u=0,y:baseY=0,w=6,h=2.8}=b.opening??{}
  const v=b.opening?-.19:0
  const c=Math.cos(b.ry),s=Math.sin(b.ry)
  const x=b.x+u*c+v*s,z=b.z-u*s+v*c
  const kit=featureKit(ctx,{x,z,baseY,level:b.level,ry:b.ry,dept,name,width:w})
  build({...kit,w,h})
}
