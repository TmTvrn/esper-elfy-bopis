import {outfitters} from './fieldclub-site.js'

const trailmap=outfitters({
  title:'Trail Map',left:24.5,focus:1,
  brief:'Choose Explore store. Press E to unzip the canyon, unfold a map to Vitreel or search for tracks by lamplight. Aim below for gear. Q visits Star Post.',
  items:[
    {job:'gear/ravine-club-trail-pack',name:'Canyon Daypack',price:29,width:.841,
      mm:[350,450,150],format:'hang',lanes:2,rows:2,tone:'#ff9941',sign:'PULL THE RIVER',
      keywords:'Ravine Club canyon daypack blue zipper orange field guide pocket',
      actions:['Pull the blue river zipper','Tuck the guide away']},
    {job:'studies/field-office-press-pocket-guide',name:'Vitreel Guide',price:8,width:.725,
      mm:[150,220,20],format:'box',lanes:4,rows:2,tone:'#ff8969',sign:'TRACE THE SHARDS',
      keywords:'Field Office Press Vitreel pocket guide cobalt map shards',
      actions:['Unfold the cobalt map','Follow the shards to Vitreel','Close the guide']},
    {job:'studies/nightcrawler-field-lamp',name:'After-dark Lamp',price:17,width:.724,
      mm:[200,315,200],format:'hole',lanes:3,rows:2,tone:'#d0ff54',sign:'SLIDE THE CARD',
      keywords:'Nightcrawler Club after dark field lamp lime tracks double loop',
      actions:['Slide the field card','Retract the card']}
  ]
})

// Step back enough to see the whole lightbox above the price rail.
// Keep the guide under the crosshair at both eye and cart height.
const {bank,stop,kits}=trailmap
const run=2.086
stop.z=bank.front+run
stop.yaw=Math.atan2(-kits[1].u,run)
stop.pitch=.022
trailmap.view={from:[bank.x,bank.y+1.54,3.92],to:[bank.x,bank.y+1.807,.85]}
export default trailmap
