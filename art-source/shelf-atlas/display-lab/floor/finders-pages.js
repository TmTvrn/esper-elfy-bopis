// Targets are center x,y and width,height on the 1344 by 672 cut.
// The finder always refers to the printed object, never its larger token.
const clues=[
  ['night-sweep','bell-wisp','The missing glow','Bell wisp',[1075,155,104,167],
   'Find the small green wisp trapped in glass.','The light bends away from it at the last mirror.','Look above the stack of books on the right.','You caught the light before it slipped down a pipe.'],
  ['coil-tide','coil-stalk','Low tide at the moldworks','Coil stalk',[315,511,105,116],
   'Find a little blue lump with three curling feelers.','It sleeps in a pool beside a pink waterfall.','Try the lower left, near the tube sponges.','When the basin fills, all three feelers start to spin.'],
  ['ember-run','veyr-spoke','The amber switchback','Veyr wheel',[837,414,81,88],
   'Find the loose golden wheel with three spokes.','A merchant propped it up after the race.','Look under the stall just right of center.','The scout can take the night shift again.'],
  ['rain-vault','fork-flask','The rain vault','Rain flask',[424,123,110,99],
   'Find the little blue watering flask.','Someone put it where the rain could fill it.','Look for a branch to the left of the pink blossom.','A single drop will fill the root city’s smallest tower.'],
  ['glass-waltz','ruby-inlay','The glass waltz','Ruby inlay',[191,346,59,46],
   'Find a red spiral set in a white tile.','All the other tiles learned to fly. This one stayed put.','Look halfway up the stairs at far left.','The last tile takes its turn around the kiln.'],
  ['lint-lift','tiny-clasp','Between two blankets','Lift passenger',[410,178,76,77],
   'Find the lime traveler with a silver clip.','Listen for a pulley among the spools of thread.','Look above the big plush on the left.','One tiny fare paid in thread.'],
  ['jelly-parade','parade-prize','The long lunch','Parade prize',[761,172,77,76],
   'Find a pink pudding with three orange eyes.','The best view of the picnic is on the highest table.','Look to the left of the big red parasol.','The judges have each brought a spoon. The pudding is watching all three.'],
  ['basalt-lock','red-girder','The moving mountain','Bridge brace',[1145,603,68,54],
   'Find a red triangle with a round hole.','It is traveling by water to the far end of the bridge.','Search the cargo on the lower right.','The crew can raise the mountain one tooth higher.'],
  ['turn-gate','phase-timer','A minute out of phase','Phase timer',[686,593,47,63],
   'Find an hourglass full of violet sand.','Check the luggage that missed the train.','Look below the portal, between the cases.','The last grain rises. The train leaves a minute ago.']
]
export const hunt=clues.map(([place,token,title,prize,rect,ask,hint,closer,story],i)=>
  ({place,token,title,prize,rect,ask,hint,closer,story,letter:'STARSTONE'[i],i}))
export const width=1344,height=672
export const files=[...hunt.map(p=>p.place),'tokens','riftwick']
export function firstPage(index,found){
  if(Number.isInteger(index)&&hunt[index])return index
  return hunt.find(p=>!found.has(p.i))?.i??0
}
export function hit(page,x,y,widthPx){
  const [cx,cy,w,h]=page.rect
  // Touch-sized target even on a portrait screen. Keep a small tolerance
  // on desktop for corners of printed objects such as the bridge brace.
  const reach=Math.max(24,Math.min(94,20*width/widthPx))
  return Math.abs(x-cx)<=Math.max(reach,w/2+8)&&Math.abs(y-cy)<=Math.max(reach,h/2+8)
}
