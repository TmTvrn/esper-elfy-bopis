// From the lower left around the crown to the lower right. Each spoon
// also has a number, a name and a pitch, so color is never the only cue.
export const menu=[
  ['Night jam','Bluebellion','Berry pearls pop on a strip of hot toast.','#bc8bff',-7],
  ['Storm sugar','Bluebellion','Shake the tin to hear the crystals crackle.','#ffc24a',-4],
  ['Curl dip','Rootkind','Fold the pink root chip and scoop up the center.','#ff699f',-2],
  ['Fire ribbons','Fireroot','Heat blooms slowly at the end of the first bite.','#ff5549',0],
  ['Loop peel','Citralore','An entire curl of amber peel springs out at once.','#32d4c7',3],
  ['Amber steep','Sapstone','The rings on your cup keep the last sip warm.','#ff8853',5]
]
export const sizes=[3,4,5,6]

// Every new round carries over the previous order. An early mistake
// keeps the same recipe and gives the player a chance to hear it again.
export function recipe(random=Math.random){
  const deck=menu.map((_,i)=>i)
  const order=[]
  while(deck.length)order.push(...deck.splice(Math.floor(random()*deck.length),1))
  return order
}
export function round(order,level=0){
  const answer=order.slice(0,sizes[level])
  let at=0
  function attempt(n){
    if(at===answer.length||!menu[n])return 'ignore'
    if(n!==answer[at]){at=0;return 'miss'}
    at++
    return at===answer.length?'served':'next'
  }
  return {answer,attempt,get at(){return at},reset(){at=0}}
}
