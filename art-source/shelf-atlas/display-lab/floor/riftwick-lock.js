// The left gears drive the right ones. Turning a dial a quarter to the
// right also turns its neighbour a quarter left. A zero is twelve o'clock.
export const tools=[
  ['hammer-pulse','Hammer','amber-forge','The amber forge','Four panes take their light from one blow of a slate hammer.'],
  ['star-key','Star key','star-cutting','The key mill','The blank rolls beneath a brass wheel. One punch cuts a star through the bow.'],
  ['violet-point','Prism','geode-stair','The geode stair','Hook the quartz over a crack. The new light reveals a staircase inside.'],
  ['spring-compass','Gauge','clock-bath','The clock baths','Cool the spring until the pointer settles. The mountain door is listening.']
].map(([tool,name,scene,place,story],i)=>({tool,name,scene,place,story,i}))
export const panorama='coil-room'
export const files=[...tools.map(x=>x.tool),...tools.map(x=>x.scene),panorama]
export const opening=[2,1,2,1]
export function position(pins){
  if(!Array.isArray(pins)||pins.length!==tools.length||!pins.every(p=>Number.isInteger(p)&&p>=0&&p<4))throw Error('Four quarter-turns required')
  const next=pins.findIndex(p=>p!==0)
  return {pins:[...pins],lights:pins.map(p=>Number(!p)),next,open:next===-1}
}
export function rotate(pins,i){
  const next=position(pins)
  if(next.open||!Number.isInteger(i)||!tools[i])return next
  next.pins[i]=(pins[i]+1)%4
  if(i+1<tools.length)next.pins[i+1]=(pins[i+1]+3)%4
  return position(next.pins)
}
export function advice(pins){
  const {open,next}=position(pins)
  if(open)return 'The four catches are free.'
  const times=4-pins[next],label=tools[next].name.toLowerCase()
  return 'Turn the '+label+' '+['','once','twice','three times'][times]+'. Then work toward the right.'
}
