// Top-origin source rectangles for the same discs on the presses and
// inside the keepsake book. Lanes match the nine scenic illustrations.
export const W=1200,H=1200
const notes=[2,5,7,9,12,14,17,19,21]
export const keepsakes=[
  ['spring-seed','Spring Seed','canopy','Little Wild','A coiled spring inside a hanging seed'],
  ['high-camp','High Camp','trailmap','Ravine Club','A tent beside an uphill river'],
  ['night-pearl','Night Pearl','milktooth','Split Grins','A black pearl between the jaws'],
  ['copper-scoop','Copper Scoop','gunkworks','Gunkworks','Three holes in a copper paddle'],
  ['aftertone','Aftertone','listening','Core Pulse','A bell on a double-ended baton'],
  ['updrop','Updrop','sipzip','SipZip','A coral thread in the current'],
  ['track-flare','Track Flare','glidebay','Glide Bay','Two field rings and a flying pennant'],
  ['soft-portal','Soft Portal','pogoform','Pogoform','A tiny arch inside the cushion fort'],
  ['nectar-keeper','Nectar Keeper','tasting','Thrum','A pollinator with three hanging flasks']
].map(([slug,name,visit,place,hint],i)=>({
  slug,name,visit,place,hint,note:notes[i],lane:i+1,x:8+i%3*400,y:8+Math.floor(i/3)*400,size:384
}))
