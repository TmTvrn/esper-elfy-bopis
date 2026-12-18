// The Loop • along the dining balcony toward Hero Hall. Leave both the
// tiled promenade and the wayfinding mural opposite the lift clear.
import {STEP} from './curve.js'

export const center=15.15
const stop={name:'The Daily Pour • Blue coffee',x:center,z:3.59,y:STEP,yaw:0,pitch:-.045}
const view={from:[center+.31,STEP+1.999,3.65],to:[center,STEP+1.531,.899]}
const brief='Choose Explore store and press E to pour. Watch the blue coffee ripple, then look for a tiny cup with the same hollow handle.'
const sign=(id,u,h,z,w,H=w)=>({vendor:'pour-'+id,x:center+u,y:STEP+h,z,w,h:H,yaw:0})
const menus=[sign('coffee',1.507,2.246,.455,1.364,.682),sign('melt',-1.507,2.22,.455,.958)]
const boxes=[-1,1].flatMap(s=>[-1,0,1].map(k=>
  sign(s>0?'cup':'pudding',1.488*s+.467*k,.455,1.312,.39,s>0?.357:.39)))
const prints=[...menus,...boxes]
// Order on the display rail. The lower facings are menu art, the two
// different heights of each flavored cup are real stock above the ticket.
export const cafeItems=[-1,1].flatMap(s=>[-1,0,1].map((i,j)=>{
  const ice=s<0
  const flavor=(ice?['Cloud','Vanilla','Berry']:['Mint','Cobalt','Pearl'])[j]
  return {id:(ice?'melt-':'ring-')+flavor.toLowerCase(),name:(ice?'Melt Cup ':'Ring Cup ')+flavor,
    keywords:ice?'Melt House ice cream dessert':"The Daily Pour blue coffee cup",u:s*(1.507+.42*i),price:ice?4:5,
    job:ice?'retail/melt-house-counter':'retail/daily-pour-blue-coffee',capacity:2}
}))
export const bellControl={label:'Pour blue coffee',u:0,h:1.58,w:1.255,height:2.34}
export const cafeBank={x:center,y:STEP,z:0,yaw:0,front:1.315,reach:3.08,
  slots:cafeItems.map(({id,u})=>({id,u,h:1.227,w:.402,height:.917}))}
const ink='#102038',sea='#075351',pine='#063538',mint='#65e2c9',cream='#fff2cf'
const jam='#9e2945',plum='#521f3c',coral='#fa525a'
const gold='#ffbe46',copper='#b55b28',sky='#a9ddff',blue='#173d8a'
const sides=[-1,1]

function build({box,put,label,solid}){
  const slab=(u,h,...p)=>box(center+u,STEP+h,...p)
  const part=(kind,u,h,...p)=>put(kind,center+u,STEP+h,...p)
  const coin=(u,h,z,w,d,c)=>part('rod',u,h,z,w,d,w,c,Math.PI/2)
  const stud=(u,h,z,w,c)=>part('bulb',u,h,z,w,w,w,c)
  const words=(t,u,h,z,w,H,bg,fg)=>label(t,center+u,STEP+h,z,0,w,H,bg,fg)
  solid(stop.name,center-2.35,center+2.35,.125,1.46,STEP,STEP+3.48)

  // A low, double-ended biscuit tin. Keep both rows of take-home sets
  // accessible beneath the demonstration, with a finger gap per box.
  slab(0,.41,.592,4.562,.814,.86,ink)
  for(const [y,w,H,d,c] of [[.078,4.54,.14,1.157,pine],[.165,4.633,.055,1.21,gold],
    [.793,4.59,.168,1.195,sea],[.898,4.68,.059,1.246,gold],[.956,4.671,.065,1.233,cream],
    [.994,4.622,.017,1.192,pine]])slab(0,y,.766,w,H,d,c)
  for(const s of sides){
    const panel=s>0?blue:jam
    slab(2.271*s,.453,.754,.067,.524,1.18,copper)
    slab(1.505*s,.8,1.364,1.504,.16,.037,panel)
    words(s>0?'RING CUP   $5':'MELT CUP   $4',s*1.488,.8,1.388,1.265,.127,panel,cream)
    for(const k of sides)stud(s*1.497+.676*k,.8,1.388,.047,gold)
  }
  for(const {x,w,h,vendor} of boxes){
    const u=x-center,c=vendor==='pour-cup'?blue:jam
    slab(u,.448,1.166,.439,.509,.277,c)
    slab(u,.455,1.303,w+.024,h+.022,.01,cream)
    slab(u,.662,1.309,.159,.032,.021,gold)
    slab(u,.232,1.308,.365,.017,.012,c===blue?sky:coral)
  }
  // A ribbed plinth joins the large toy valve to its gilded release.
  slab(0,.546,1.164,1.496,.719,.409,pine)
  for(let k=-7;k<=7;k++)slab(k*.093,.536,1.359,.029,.63,.035,sea)
  for(const s of sides)for(let j=-1;j<=1;j++)
    slab(s*(.494-.03*Math.abs(j)),.451+j*.071,1.383,.294-.08*Math.abs(j),.029,.027,gold)
  coin(0,.456,1.385,.417,.04,gold)
  coin(0,.456,1.407,.346,.018,ink)
  part('bead',0,.456,1.41,.31,.31,.089,coral)
  words('E   •   POUR',0,.793,1.398,1.09,.178,pine,cream)

  // Three copper carriage arches. The illustrated cards step forward
  // of their frames, so the same edge is visible from the lift doorway.
  function arch(u,h,r,z,c){
    slab(u,(h+.947)/2,z,r*2,h-.947,.062,c)
    coin(u,h,z,r*2,.063,c)
  }
  for(const s of sides){
    const u=s*1.507, ground=s>0?pine:plum
    for(const [r,z,c] of [[.83,.178,copper],[.804,.218,gold],[.77,.259,ground]])
      arch(u,2.318,r,z,c)
    // Fan of rays behind each crest.
    for(let i=-3;i<=3;i++){
      const a=i*.222
      slab(u+.666*Math.sin(a),2.318+.666*Math.cos(a),.312,.027,i%2?.089:.135,.035,gold,0,0,-a)
    }
    for(const k of sides){
      const v=u+k*.758
      part('rod',v,1.656,.346,.073,1.36,.073,copper)
      for(const y of [1.046,1.811,2.31])part('rod',v,y,.346,.099,.071,.099,gold)
      stud(v,2.382,.346,.104,cream)
    }
    // Two stepped tasting trays under the framed menu.
    for(const [y,z,w,H,d,c] of [[1.102,.568,1.338,.2,.423,ground],[1.215,.568,1.377,.041,.446,gold],
      [1.023,1.052,1.434,.041,.461,s>0?sea:jam],[1.052,1.052,1.444,.021,.469,cream]])
      slab(u,y,z,w,H,d,c)
    for(let i=-3;i<=3;i++)stud(u+.163*i,1.111,.786,.04,i%2?mint:cream)
  }
  for(const {x,y,w,h} of menus){
    slab(x-center,y-STEP,.348,w+.091,h+.091,.084,gold)
    slab(x-center,y-STEP,.411,w+.033,h+.033,.065,ink)
  }

  for(const [r,z,c] of [[.847,.212,copper],[.816,.255,gold],[.772,.299,sea],[.722,.342,pine]])
    arch(0,2.543,r,z,c)
  for(let i=-8;i<=8;i++){
    const a=i*Math.PI/16
    stud(.749*Math.sin(a),2.543+.749*Math.cos(a),.372,i%2?.041:.062,cream)
  }
  for(const s of sides){
    for(const [x,y,w] of [[.617,1.85,.069],[.471,2.175,.097],[.566,2.266,.04],[.223,2.019,.046]])
      part('gem',x*s,y,.394,w,w*1.8,.047,gold)
    for(let j=0;j<6;j++)stud(.708*s,1.205+.212*j,.392,.04,j%2?mint:cream)
  }
}
export default {stop,view,brief,build,prints}
