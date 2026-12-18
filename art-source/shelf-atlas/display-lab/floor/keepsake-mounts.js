// Each press bolts to an existing member of the fixture. All dimensions
// are in the press's local millimetres, before its shelf-specific scale.
import {part} from './wonder.js'
import {box,pin,pip} from './toy-workshop.js'
import {finishes} from './keepsake-crowns.js'

const brass=0xbb5d20,gold=0xffba37
export function mount(g,lane){
  const [base,edge]=finishes[lane-1]
  function boss(x,y,length){
    part(g,pin,brass,x,y,-length/2,17,17,length)
    part(g,pin,gold,x,y,-length+4,25,25,14)
    part(g,pin,base,x,y,-17,24,24,10)
  }
  // Spring Seed, Copper Scoop and Updrop bite the horizontal batten
  // or a narrow upright. Nectar Keeper uses the deep arched backboard.
  if(lane===1)for(const x of [-101,101])boss(x,-42,48)
  if(lane===4)for(const y of [-103,103])boss(-71,y,94)
  if(lane===6)for(const y of [-103,103])boss(-52,y,66)
  if(lane===9)for(const x of [-86,86])for(const y of [-97,97])boss(x,y,148)

  // High Camp hangs from two straps on the lintel between labels.
  if(lane===2)for(const x of [-88,88]){
    part(g,box,brass,x,244,-20,45,231,25)
    part(g,box,edge,x,260,-6,30,186,6)
    part(g,box,base,x,336,-87,49,52,153)
    part(g,pip,gold,x,336,-1,10,10,8)
  }
  // Night Pearl cantilevers off the last upright of the ghost cabinet.
  if(lane===3)for(const y of [-103,103]){
    part(g,box,brass,-184,y,-39,113,40,41)
    part(g,box,edge,-190,y,-17,90,17,6)
    boss(-135,y,58)
  }

  // A single standard at the outer edge of the listening table keeps
  // the entire height and width of the three stepped prism rows clear.
  if(lane===5){
    part(g,box,brass,168,-351,-38,35,504,43)
    part(g,box,edge,168,-351,-14,17,472,7)
    part(g,box,base,131,-126,-27,103,52,31)
    part(g,box,brass,168,-604,-38,68,18,152)
    part(g,box,gold,168,-587,-38,56,19,86)
  }
  // Feet on the ball cage and furniture card rack.
  if(lane===7||lane===8){
    const low=lane===7?-234:-236
    const z=lane===7?-13:26
    for(const x of [-88,81]){
      part(g,box,base,x,-202,z/2,39,63,43)
      part(g,box,edge,x,-202,z/2+22,21,44,5)
    }
    part(g,box,brass,-4,low+7,z,253,14,78)
    part(g,box,gold,-4,low+17,z,222,9,57)
  }
}
