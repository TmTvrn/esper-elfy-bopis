// The Attic maker table faces the cross aisle. The two cart passages
// flank the table between Orbit Loom and Moon Buddies.
export const site={x:-9.095,y:10.8,z:31.76}
const {x,y,z}=site,front=.614,yaw=Math.PI
export const side=.656,axis=1.49
const dz=2.21-front
const stop={name:'Puzzle Palace • Maker table',x,y,z:z-2.21,
  yaw:yaw+Math.atan2(side,dz),pitch:Math.atan2(axis-1.65,Math.hypot(side,dz))}
const view={from:[x,y+1.337,z-2.391],to:[x,y+1.192,z-.224]}
const brief='Choose Explore store. Use E on a puzzle to open it or get the next move. Aim at the arrows to tilt the ink maze or turn wheels I, II and III. Aim below for kits. Q visits Star Post.'
const ink='#121631',bronze='#bf773e',cyan='#32f2ec',pink='#ff4e94',gold='#ffc15a',cream='#fff2db'
export const kits=[
  {job:'retail/think-drip-makers',name:'Think Drip',price:11,u:-side,d:50,
    keywords:'Think Drip makers ink maze tilt bead eye circuit solution'},
  {job:'retail/tideform-makers',name:'Tideform',price:16,u:side,d:80,
    keywords:'Tideform makers rune wheel transparent vortex three rings'}
].map(kit=>{
  const id=kit.job.split('/')[1],folder=kit.job.replace('/','__'),copies=[]
  for(const row of [1,0])for(let i=0;i<4;i++)
    copies.push([kit.u+(i-1.5)*.317,.201,.598-(kit.d/2+row*(kit.d+8))/1000])
  return {...kit,id,folder,copies,capacity:copies.length,w:300,h:300}
})
const arrows=['Left','Up','Down','Right'],rings=['I','II','III']
export const controls=[...arrows.map((label,i)=>({u:-side+(i-1.5)*.303,w:.29,h:.788,height:.287,key:'arrow',i,label:'Tilt '+label.toLowerCase()})),
  ...rings.map((label,i)=>({u:side+(i-1)*.398,w:.386,h:.788,height:.287,key:'ring',i,label:'Turn wheel '+label}))]
const demos=[
  {u:-side,h:axis,w:1.258,height:.957,key:'maze',label:'Slide off the sleeve'},
  {u:side,h:axis,w:1.258,height:.957,key:'vortex',label:'Align the next rune'},
  ...controls
]
const sales=kits.map(({id,u})=>({id,u,w:1.264,h:.354,height:.396}))
export const bank={...site,front,yaw,reach:2.54,slots:[...demos,...sales]}

function build({box,label,solid}){
  const block=(u,h,v,w,H,d,c)=>box(x-u,y+h,z-v,w,H,d,c)
  const tag=(t,u,h,v,w,H,c)=>label(t,x-u,y+h,z-v,v<0?0:yaw,w,H,ink,c)
  solid(stop.name,x-1.35,x+1.35,z-.63,z+.63,y,y+2.373)
  block(0,.071,0,2.53,.142,1.113,ink)
  block(0,.172,0,2.66,.057,1.207,bronze)
  block(0,.369,-.107,2.627,.351,.913,ink)
  block(0,.579,0,2.698,.102,1.218,bronze)
  block(0,.788,0,2.652,.317,1.179,ink)
  block(0,.961,0,2.655,.033,1.203,gold)
  for(const [i,{name,u,price}] of kits.entries()){
    const tone=i?cyan:pink
    block(u,.138,.601,1.269,.114,.019,tone)
    tag(name.toUpperCase()+'   $'+price,u,.138,.614,1.249,.094,cream)
    block(u,.511,.283,1.277,.029,.193,tone)
    block(u,1.49,-.169,1.242,1.051,.21,ink)
    block(u,1.94,-.172,1.268,.05,.247,tone)
    block(u,.794,-.606,1.29,.169,.017,tone)
    tag(name.toUpperCase(),u,.794,-.618,1.252,.141,cream)
  }
  for(const {key,u,w,h,i} of controls){
    const maze=key==='arrow'
    block(u,h,.596,w,.241,.023,maze?pink:cyan)
    tag(maze?['←','↑','↓','→'][i]:rings[i],u,h,.611,w-.019,.21,maze?cream:cyan)
  }
  tag('TILT TO THE EYE',-side,.58,.612,1.201,.084,cream)
  tag('LINE UP THE RUNES',side,.58,.612,1.201,.084,cream)
}
export default {stop,view,brief,build}
