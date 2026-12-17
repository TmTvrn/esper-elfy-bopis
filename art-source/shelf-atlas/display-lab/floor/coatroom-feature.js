import {atelier} from './coatroom-site.js'
export default atelier({
  title:'Painted Rooms',x:5.52,lining:'#193446',edge:'#db682a',
  brief:'Choose Explore store. Press E to change a wall finish, airbrush a resonator or cross two bands of light. Take a boxed kit below with E. Q visits Star Post.',
  items:[
    {job:'gear/coat-field-folding-room',name:'Folding Paint Room',price:29,width:1.024,lanes:1,rows:4,
      mm:[500,400,120],window:[290,73.3,180,196.7],tone:'#ffc956',sign:'SWAP THE WALL',
      keywords:'Coat Field folding paint room arch stripe finish navy ivory ochre rust teal',
      actions:['Fit the ivory wall','Compare ochre ridges','Slide in rust plaster','Try the teal glaze','Restore navy grain']},
    {job:'gear/precision-finish-craft-paints',name:'Model Paints',price:21,width:.956,lanes:2,rows:2,
      mm:[360,200,197],window:[51,136,258,48],tone:'#75e4ff',sign:'PRESS THE AIRBRUSH',
      keywords:'Precision Finish silver airbrush model paints resin resonator sound loops',
      actions:['Airbrush the resonator','Show the resin shell']},
    {job:'toys/kiln-and-line-light-tiles',name:'Turning Light Tiles',price:18,width:.98,lanes:3,rows:2,
      mm:[300,300,80],window:[85.1,33,206.9,231],tone:'#ffb951',sign:'CROSS THE LIGHT',
      keywords:'Kiln and Line amber cobalt swirls turning light tiles lantern frame',
      actions:['Slot the amber swirl','Slot the cobalt wave','Turn the light tiles','Remove both tiles']}
  ]
})
