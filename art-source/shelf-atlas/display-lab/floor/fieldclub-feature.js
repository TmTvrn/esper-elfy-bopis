import {outfitters} from './fieldclub-site.js'

export default outfitters({
  title:'Field Club',left:21.45,focus:1,
  brief:'Choose Explore store. Aim up and press E to unfold the shelter, twist the mug, help the cook or set the beacon. Aim down for kits. Q visits Star Post.',
  items:[
    {job:'gear/arrowhead-ranch-trail-shelter',name:'Fold-out Shelter',price:38,width:.876,
      mm:[700,450,300],format:'window',lanes:1,rows:2,tone:'#ffbe54',sign:'OPEN THE ARCH',
      keywords:'Arrowhead Ranch amber split arch tent carry sleeve',
      actions:['Unfold the amber shelter','Pack the split arch']},
    {job:'gear/campoodle-nesting-flask',name:'Map Flask & Mug',price:15,width:.664,
      mm:[220,315,90],format:'tab',lanes:2,rows:3,tone:'#68ecd9',sign:'TWIST THE MUG',
      keywords:'Campoodle Outdoors cream nesting mug teal flask orange tent trail',
      actions:['Join the orange trail','Twist the mug back']},
    {job:'retail/buck-wild-camp-kitchen',name:'Flipstone Kitchen',price:23,width:.83,
      mm:[279,315,150],format:'box',lanes:2,rows:2,tone:'#ffa164',sign:'PASS THE SPOON',
      keywords:'Flipstone camp kitchen three eyed stone cook spoon jar loaf skillet',
      actions:['Catch the jar','Hug the loaf','Curl up in the skillet','Balance the spoon']},
    {job:'gear/bunker-boy-trail-beacon',name:'Clip-on Beacon',price:14,width:.68,
      mm:[200,300,40],format:'hole',lanes:3,rows:2,tone:'#cbf651',sign:'SET THE ROUTE',
      keywords:'Bunker Boy clip on trail beacon compass dial symbol plates',
      actions:['Line up three symbols','Slide in the orange route','Reset the compass']}
  ]
})
