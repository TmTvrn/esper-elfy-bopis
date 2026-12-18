import {keepsakes} from './keepsake-items.js'

// The back of each medal carries a short story about the scene opposite.
const notes=[
  ['lantern-delta','A spring in the seed','By morning the branch will be empty. The seed winds itself tight every time the river rises, then hops to another tree.','Check the right gatepost at the greenhouse.'],
  ['saddle-of-glass','Camp on the rising river','Rule one of camping beside an uphill river is to stake down your breakfast. Rule two is to pitch your tent above the stars.','Look between the sample panels at the trail map.'],
  ['porcelain-dusk','Pearl in the bite','Once each year the reef shuts its teeth around a grain of midnight. It spends the next twelve months making a pearl.','Walk around the right end of Cabinet 13.'],
  ['tide-in-a-tin','A pocket tide','The sea in the tin needs stirring at low tide. Three holes let the tiny waves do their own washing up.','Look by the left piston of the Squish Press.'],
  ['quiet-side','Where notes go to sleep','One end of the wand draws a line of light. The other takes it away. Rest the wand over the bell to hear what you erased.','Follow the table to the cloak.'],
  ['skywell','A little rain in reverse','A bright thread leads up through the current. Pull it once to let a drop fall. Pull it twice to send the drop home.','Look beside the singer on the water wall.'],
  ['kickturn','Three laps to sunset','The pennant marks where gravity changes its mind. Clear the first ring in the air and the second with both feet on the ground.','Find the ball rack at Orbit League.'],
  ['quilt-fault','A door as soft as sleep','Stack the cushions in a crescent to make a door. The fort on the far side has room for one more sleeper than you put in.','Try the top of the claim rack at Pogoform.'],
  ['three-chambers','The three nectars','Thrum takes a different path with each chamber full. The last drop changes the color of the whole night garden.','Look for the brass strip at the nectar counter.']
]
export const worlds=notes.map(([scene,title,story,where],i)=>({scene,title,story,where,item:keepsakes[i]}))
export const findWorld=slug=>worlds.find(w=>w.item.slug===slug)
export function collection(input=[]){
  const found=new Set()
  function stamp(slug){
    if(!findWorld(slug)||found.has(slug))return false
    found.add(slug)
    return true
  }
  for(const slug of input)stamp(slug)
  return {stamp,has:slug=>found.has(slug),clear:()=>found.clear(),get count(){return found.size},
    get finished(){return found.size===worlds.length},
    next(slug){
      const i=worlds.findIndex(w=>w.item.slug===slug)
      for(let j=1;j<=worlds.length;j++){
        const w=worlds[(i+j)%worlds.length]
        if(!found.has(w.item.slug))return w
      }
    }}
}
