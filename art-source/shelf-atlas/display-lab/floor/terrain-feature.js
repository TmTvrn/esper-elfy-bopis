import {STEP} from './levels.js'

// The Attic front wall between Cuddle Corner and the Little Wild canopy.
export const terrainSite={x:23.88,y:2*STEP}
const {x,y}=terrainSite
const stop={name:'Archways • Camp or grove?',x,y,z:3.69,yaw:0,pitch:-.194}
const view={from:[x-.105,y+1.851,3.844],to:[x,y+1.139,1.129]}
const brief='Choose Explore store. Sidestep to steer the orange scout. Press E to pitch the tent, snap tiles, work the cart or light the terrace. Aim below for kits. Q visits Star Post.'
const navy='#17234a',denim='#22497b',rust='#c24725',gold='#ffae36'
const pine='#114e50',ivory='#fff1b0'
export const stockY=.179
export const kits=[
  ['camp','zipzap-camp-goods-foldout','ZipZap Camp',25,600,400,300,-1.323,1.257,2,
    'Packable campsite map compass tent quilt',['Spin the compass','Pitch the tent','Unroll the quilt','Pack up camp']],
  ['arch','abes-habitat-tiles','Archways Tiles',12,300,300,80,-.354,.67,4,
    'Habitat paving gateway stone A',['Snap the trail tiles','Release the tiles']],
  ['cart','hanson-field-cart','Field Cart',19,400,300,250,.462,.936,3,
    'Stillgrove garden roller tongs mesh ramp',['Lower the cart gate','Plant the seeds','Stow the tools']],
  ['grove','elk-and-bear-garden-kit','Lantern Terrace',24,400,400,300,1.442,.995,2,
    'Stillgrove garden kit bowl root arch lamps',['Seat the bowl','Light the four lamps','Lift the bowl']]
].map(([plate,id,name,price,w,h,d,u,width,rows,keywords,actions])=>{
  const copies=[]
  for(let row=rows-1;row>=0;row--)for(const side of [-1,1])
    copies.push([u+side*(w+12)/2000,stockY,1.738-(d/2+row*(d+9))/1000])
  return {id,plate,name,price,u,w,h,d,width,keywords,actions,copies,capacity:copies.length,label:actions[0]}
})
const demos=kits.map(({label},i)=>{
  const [u,w,h]=[[-1.342,1.239,1.522],[-.259,.886,1.572],[.594,.785,1.237],[1.47,.947,1.674]][i]
  return {label,u,w,h,height:i===2?.686:1.367}
})
const sale=kits.map(({id,u,width,h})=>({id,u,w:width,h:stockY+h/2000,height:h/1000+.111}))
export const bank={...terrainSite,z:0,yaw:0,front:1.757,reach:2.67,slots:[...demos,...sale]}
// Mounted swatches identify each empty lane behind the removable cartons.
const prints=kits.map(({plate,u})=>({
  vendor:'terrain-'+plate,x:x+u,y:y+.349,z:.866,w:plate==='grove'?.183:.276,h:.183
}))

function build({box,solid,label}){
  solid(stop.name,x-2.08,x+2.08,.12,1.775,y,y+3)
  const board=(u,h,v,w,H,d,c)=>box(x+u,y+h,v,w,H,d,c)
  board(0,.074,.884,4,.148,1.512,navy)
  board(0,.153,.943,4.14,.045,1.621,gold)
  board(0,.39,.505,4.089,.464,.691,pine)
  for(const s of [-1,1])board(s*2.029,.399,.927,.073,.467,1.55,denim)
  for(const [i,{u,width,name,price}] of kits.entries()){
    const tone=[rust,denim,pine,denim][i]
    board(u,.391,.854,width-.008,.447,.014,tone)
    board(u,.176,1.307,width,.006,.883,navy)
    board(u,.119,1.761,width,.102,.019,tone)
    label(name.toUpperCase()+'  $'+price,x+u,y+.119,1.773,0,width-.017,.082,navy,ivory)
  }
  board(0,.704,.937,4.16,.158,1.635,navy)
  board(0,.63,.943,4.143,.023,1.631,gold)
  board(0,.794,.937,4.121,.05,1.655,rust)
  label('SIDESTEP TO STEER',x,y+.704,1.758,0,1.454,.125,navy,ivory)
  for(const s of [-1,1]){
    label(s<0?'‹   CAMP':'GROVE   ›',x+s*1.42,y+.704,1.758,0,.771,.125,navy,gold)
    for(const u of [.813,.904,.995,1.868,1.959])board(u*s,.704,1.757,.057,.017,.005,gold)
  }
}
export default {prints,stop,view,brief,build}
