import {atelier} from './coatroom-site.js'
export default atelier({
  title:'Waxworks',x:8.48,lining:'#392058',edge:'#e43877',
  brief:'Choose Explore store. Press E to draw three strokes, roll a ribbed line or stamp nested wax stars. Take the matching kit below with E. Q visits Star Post.',
  items:[
    {job:'toys/doodlevolt-stroke-kit',name:'Three Stroke Kit',price:11,width:1.012,lanes:3,rows:2,
      mm:[300,300,60],tone:'#ffe336',sign:'MATCH THE STROKE',second:true,
      keywords:'Doodlevolt Art Supplies yellow crown crayon marker chisel tip dry brush drawing kit',
      actions:['Draw the crown','Slash the lightning V','Dry brush the blue D','Hang up the tools']},
    {job:'toys/paintpuddle-studio-roller-pods',name:'Roller Paint Pods',price:13,width:.974,lanes:4,rows:2,
      mm:[200,200,60],tone:'#76edda',sign:'ROLL A TEAL SWIRL',
      keywords:'Paintpuddle Studio washable paint pods ribbed teal lid roller',
      actions:['Lift the teal pod','Roll the ribbed stripe','Nest all five colors']},
    {job:'toys/scribblepop-star-stamps',name:'Wax Star Stamps',price:9,width:.974,lanes:4,rows:2,
      mm:[200,200,60],tone:'#ffa7ce',sign:'STAMP • HATCH',second:true,
      keywords:'Scribblepop rainbow nested wax star stamps scalloped bands hatching',
      actions:['Lift the orange star','Stamp inside the star','Drag the wax edge','Nest the rainbow']}
  ]
})
