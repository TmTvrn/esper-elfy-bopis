// A shared balcony counter in front of the dining tables. Leave the
// outer curl of Lantern Colony and the opposite lift opening visible.
import {STEP} from './curve.js'
import {center as coffee} from './pour-feature.js'
export const stand={x:11.01,y:STEP,z:0,yaw:0,front:1.36,reach:3.23}
export const board={x:-1.822,z:2.021,tilt:.207}
export const base=.249
export const meals=[
  ['house','House Stack',6,'HOUSE',0x92d328,'burger plant sprouts'],
  ['double','Crunch Double',7,'DOUBLE',0xf05254,'burger plant crunch'],
  ['fries','Twist Fries',3,'FRIES',0xffb644,'spiral sides potato'],
  ['loaded','Loaded Twists',4,'LOADED',0xf86938,'fries spiral sides potato'],
  ['cloud','Cloud Fizz',2,'FIZZ',0x86edfa,'soda drinks cooler'],
  ['pop','Blue Pop',2,'POP',0x175fd1,'soda drinks cooler'],
  ['jelly','Jelly Milk',4,'JELLY',0xe32f74,'jelly milk drink pink'],
  ['heart','Jelly Pudding',3,'PUDDING',0xffbf35,'jelly milk heart dessert']
].map(([key,name,price,short,color,keywords],i)=>{
  const u=(i-3.5)*.398
  return {key,name,short,price,color,keywords,u,id:'riot-'+key,capacity:3,
    job:'retail/'+(i<6?'sprout-riot-menu':'jelly-milk-side-menu'),
    positions:[.545,.858,1.171].map(z=>[u,base,z])}
})
export const buttons=[
  {label:'Stack the plant burger',u:-.972,w:1.026,h:1.37,height:.791,key:'stack'},
  {label:'Turn the Cinderpip spice tin',u:-.062,w:.553,h:1.238,height:.634,key:'spice'},
  {label:'Shake the Jelly Milk cup',u:.735,w:.76,h:1.326,height:.804,key:'shake'}
]
export const till={u:1.398,w:.344,h:1.247,height:.47,till:'Sprout Riot'}
export const bank={...stand,slots:meals.map(({id,u})=>({id,u,w:.385,h:.464,height:.648}))}
const stop={name:'Sprout Riot • Plant burgers',x:stand.x-.32,y:STEP,z:3.72,
  yaw:Math.atan2(.652,2.36),pitch:Math.atan2(-.28,Math.hypot(.652,2.36))}
const view={from:[stand.x+.307,STEP+1.632,4.354],to:[stand.x-.20,STEP+1.724,.785]}
const brief='Press E on the plant burger, seasoning tin or Jelly Milk cup to try it. Take an order from the numbered prices below. Point at PAY for the whole basket.'
// Coordinates in the private menu sheet. The two drink cards have
// different artwork. The A-frame uses the same print on both sides.
export const stamps={
  board:['jelly-milk-queue-board','face',0,0,512],
  side:['jelly-milk-side-menu','face',0,512,512],
  menu:['sprout-riot-menu','face',512,0,1024],
  sprout:['sprout-riot-menu','mark',1536,0,512],
  melt:['melt-house-counter','mark',1536,512,512]
}

function build({box,label,put,solid}){
  const {x,y}=stand
  const ink='#231233',pool='#062a48',plum='#521938',cream='#fff3d2',gold='#ffb333'
  const berry='#f14e80',leaf='#d5e849',pink='#ffa7c2',mint='#71dece',char='#461a2a'
  const block=(u,h,...args)=>box(x+u,y+h,...args)
  const part=(kind,u,h,...args)=>put(kind,x+u,y+h,...args)
  const sign=(text,u,h,z,w,H,bg,fg=cream)=>label(text,x+u,y+h,z,0,w,H,bg,fg)
  const spot=(u,h,z,r,c)=>part('bulb',u,h,z,r,r,r,c)
  const coin=(u,h,z,r,d,c)=>part('rod',u,h,z,r,d,r,c,Math.PI/2)
  solid(stop.name,x-1.7,x+1.7,.124,1.437,y,y+3.875)
  solid('Jelly Milk • menu',x+board.x-.305,x+board.x+.305,board.z-.306,board.z+.306,y,y+1.475)

  // The serving openings share a worktop, a brass kick and a cold rail.
  block(0,.468,.247,3.361,.936,.199,pool)
  block(0,.104,.779,3.316,.208,1.212,pool)
  for(const [h,w,H,z,d,c] of [
    [.165,3.381,.064,.778,1.257,berry],[.223,3.382,.052,.778,1.252,gold],
    [.797,3.302,.076,.781,1.092,plum],[.836,3.373,.069,.77,1.243,berry],
    [.884,3.398,.047,.77,1.259,gold],[.946,3.386,.076,.77,1.301,cream],
    [.99,3.344,.012,.77,1.269,ink]])block(0,h,z,w,H,d,c)
  for(const s of [-1,1]){
    block(s*1.641,.505,.785,.084,.515,1.128,plum)
    block(s*1.641,.5,1.349,.062,.519,.021,berry)
    for(let i=0;i<4;i++)spot(s*1.641,.332+i*.099,1.362,.03,cream)
  }
  for(let i=-3;i<=3;i++)block(i*.398,.505,.844,.017,.51,1.016,pool)
  for(const [i,m] of meals.entries()){
    const tone=i<2?leaf:i<4?gold:i<6?mint:pink
    block(m.u,.797,1.369,.391,.131,.057,ink)
    sign(m.short+' $'+m.price,m.u,.797,1.399,.369,.103,ink,tone)
    block(m.u,.187,1.409,.341,.036,.009,tone)
  }

  // A clipped menu and two enamel rails make one patchwork crown.
  block(0,2.248,.235,3.324,2.56,.155,plum)
  for(let i=-5;i<=5;i++){
    const k=i+5
    block(i*.303,1.461,.333,.3,.922,.042,i%2?ink:char)
    block(i*.303,3.369,.361,.325,.384,.108,[berry,cream,leaf,mint][k%4],0,0,(i%3)*.035)
    spot(i*.303,3.476,.429,.058,gold)
  }
  block(-.595,2.557,.363,2.059,1.858,.075,gold)
  block(-.595,2.557,.409,2.001,1.802,.048,ink)
  block(1.025,2.593,.361,1.21,1.798,.086,berry)
  block(1.025,2.593,.41,1.146,1.741,.059,ink)
  for(const k of [-1,1]){
    block(k*1.663,2.247,.383,.054,2.54,.173,gold)
    for(let j=0;j<16;j++)spot(k*1.663,1.067+j*.158,.477,.048,j%2?cream:pink)
    for(const u of [-.595,1.025]){
      const w=u<0?.751:.383
      block(u+k*w,(u<0?3.345:3.074),.471,.231,.079,.021,k>0?mint:pink,0,0,k*.31)
    }
  }
  sign('JELLY MILK',1.025,1.89,.453,.998,.212,ink,pink)
  // Three controls are separate from the shelf tickets and the pay pad.
  for(const [i,title] of ['STACK','SPICE','SHAKE'].entries()){
    const {u,w}=buttons[i]
    sign(title,u,.923,1.424,w*.64,.073,cream,plum)
    for(const s of [-1,1])coin(u+s*w*.365,.923,1.425,.047,.017,berry)
  }
  block(till.u,1.02,1.128,.307,.048,.331,ink)
  block(till.u,1.135,1.107,.078,.2,.142,pool)
  block(till.u,1.247,1.199,.331,.257,.199,ink)
  sign('PAY',till.u,1.247,1.301,.289,.213,mint,ink)

  // A hanging scalloped canopy caps the existing Melt House arch. Its
  // chocolate drip repeats in miniature on the six orders below.
  const scoop=coffee-1.507-x
  for(const s of [-1,1])block(scoop+s*.586,3.066,.602,.034,.72,.047,gold)
  block(scoop,3.164,.605,1.762,.317,.43,char)
  block(scoop,3.318,.603,1.82,.057,.468,pink)
  block(scoop,3.245,.823,1.77,.066,.04,mint)
  for(let j=-4;j<=4;j++)coin(scoop+j*.194,3.005,.632,.228,.396,cream)
  part('bead',scoop+.599,2.904,.734,.092,.267,.158,cream)
  spot(scoop+.599,2.761,.739,.093,cream)
}
export default {build,stop,view,brief}
