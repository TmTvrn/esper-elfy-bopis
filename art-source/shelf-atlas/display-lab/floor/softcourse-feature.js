// The lower Marble Guild bench, viewed from the back aisle. Pairs read
// left to right as a take-home pack followed by its open sample.
export const packs=[
  {id:'asphalt-jelly',name:'Asphalt Jelly',price:12,keywords:'peel gel splat racecourse reusable',
    source:'gear__asphalt-jelly-splat-course',color:'#ff6699',u:-1.28,width:.345,capacity:5,
    w:300,h:280,d:30,base:.224,slot:[134,6.8,32,11.7],ox:0,
    front:[8,8,1081,1008],back:[8,1032,1081,1008]},
  {id:'bramblepop',name:'Bramblepop',price:21,keywords:'stepping stones sensory trail pairs',
    source:'gear__bramblepop-step-trail',color:'#c8ec65',u:-.291,width:.44,capacity:2,
    w:417,h:538,d:227,base:.105,ox:548,
    left:[8,8,363,860],front:[387,8,666,860],right:[1069,8,363,860],
    back:[8,884,666,860],top:[690,884,666,363],bottom:[1372,884,666,363]},
  {id:'foamline',name:'Foamline',price:18,keywords:'roll track ball run snap foam channel cup',
    source:'gear__foamline-foam-track',color:'#ff9845',u:.561,width:.322,capacity:1,
    w:300,h:271,d:370,base:.222,ox:1296,window:[51.9,51.5,194,116.5],
    top:[8,8,658,812],bottom:[682,8,658,812],left:[8,836,812,594],
    front:[836,836,658,594],right:[8,1446,812,594],back:[836,1446,658,594]}
]
for(const p of packs){
  const {u,slot,h,d,base,capacity}=p
  p.copies=Array.from({length:capacity},(_,i)=>[
    u,base,.611-(d/2+(capacity-i-1)*(d+(slot?29:8)))*.001
  ])
  if(slot){
    p.cols=1
    p.peg=base+(h-slot[1]-slot[3]/2)*.001
  }
}
// The underside of the tall green box moves under its own top panel to
// make room for both other runs and their sample marks on one sheet.
export const stamps={
  sole:[893,632,333,182],jelly:[900,820,224,119],
  bramble:[900,943,352,78],foam:[1150,820,109,118]
}
export const trials=[
  {label:'Peel the jelly track',u:-.811,w:.578},
  {label:'Pair the violet stones',u:.163,w:.455},
  {label:'Snap and roll the ball',u:1.092,w:.714}
]
const slots=[...trials,...packs.map(({u,width,id})=>({u,w:width,id}))]
export const bank={x:-14,y:0,z:37.097,yaw:0,front:.631,reach:2.58,
  slots:slots.map(slot=>({...slot,h:.373,height:.555}))}
const stop={name:'Marble Guild • Soft courses',x:-13.93,y:0,z:39.75,yaw:0,
  pitch:Math.atan2(.373-1.65,39.75-bank.z-bank.front)}
const view={from:[-14,.604,39.175],to:[-14,.368,37.622]}
export default {stop,view,brief:'Choose Explore store. E peels the raceway, pairs the stones or starts the ball. Aim at a pack to buy it. Q visits Star Post.'}

export function sampleRail({box,label}){
  const ink='#10162d',paper='#fff8dd',navy='#1e2d49'
  const verbs=['PEEL','PAIR','ROLL']
  for(const [i,p] of packs.entries()){
    const {u,width,color,base,peg,price,name}=p
    const demo=trials[i]
    for(const [x,w,title,c] of [
      [u,width,name.toUpperCase()+'  $'+price,paper],[demo.u,demo.w,verbs[i],color]
    ]){
      box(x,.042,.652,w,.079,.012,ink)
      box(x,.077,.659,w,.008,.005,color)
      label(title,x,.038,.66,0,c===paper?w-.009:.213,.05,ink,c)
      box(x,.374,.049,w,.58,.04,ink)
    }
    box(u,base-.011,.356,width,.022,.552,navy)
    box(u,base-.014,.635,width,.019,.006,ink)
    if(peg)box(u,peg,.102,width,.037,.065,navy)
    if(base>.21){
      box(u,.146,.345,width,.126,.505,navy)
      for(let j=-2;j<=2;j++)box(u+.052*j,.149,.601,.025,.04,.014,ink)
    }
    for(const s of [-1,1]){
      const x=demo.u+s*(demo.w/2-.006)
      box(x,.374,.338,.012,.58,.545,navy)
      box(x,.374,.618,.006,.559,.015,color)
    }
    if(i<2)for(const s of [-1,1])box(demo.u+s*.13,.374,.278,.039,.51,.421,navy)
    box(demo.u,.099,.348,demo.w,.031,.56,navy)
    box(demo.u,.649,.348,demo.w,.031,.56,navy)
  }
}
