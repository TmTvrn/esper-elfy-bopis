// The central cabinet at Little Inventors. Four working samples on the
// upper tray, an independent stock rail beneath each one. The cart and
// standing controls both use a plane at the front lip in wall coordinates.
export const site={x:-25.6,y:0,z:45.98,yaw:Math.PI,front:1.527,reach:2.61}
export const stockY=.267,demoY=.796
export const columns=[-1.1655,-.3885,.3885,1.1655]
export const kits=[
  ['drop-wall','Drop Wall',19,323,271,370,2,2,'Tip the wall','Break / Form BF excavator breakaway'],
  ['clickle-grabber','Clickle Grabber',14,242,330,227,3,2,'Pinch the ball','Clickle Lab clear C scissors'],
  ['lk-link-kit','Link Kit',11,170,300,110,4,2,'Lift the beam','LK Automotive crank piston'],
  ['mobile-mechanic','Mobile Mechanic',23,400,300,160,1,3,'Unfold the bench','Bolt Crew service bay van Twin Claws']
].map(([id,name,price,w,h,d,n,deep,label,keywords],i)=>{
  const u=columns[i]+(i===3?-.151:0)
  const width=(n*w+(n-1)*13)/1000
  const stacks=Array.from({length:deep},(_,k)=>Array.from({length:n},(_,j)=>[
    u+(.5+j-n/2)*(w+13)/1000,stockY,1.522-(.5*d+k*(d+7))/1000
  ]))
  const copies=stacks.reverse().flat()
  return {id,name,price,w,h,d,n,u,width,copies,capacity:copies.length,label,keywords}
})
export const controls=kits.map(({label},i)=>({label,u:columns[i],w:.753,h:.98,height:.542}))
export const sale=kits.map(({id,u,width})=>({id,u,w:width+.017,h:.425,height:.467}))
export const bank={...site,slots:[...controls,...sale]}
// Aim through the front lip at the pink ball in its cradle.
const x=site.x+.047,z=site.z-3.187,dx=x-site.x+columns[1]+.197,dz=site.z-z-site.front
const stop={name:'Little Inventors • Gear bench',x,y:0,z,
  yaw:site.yaw-Math.atan2(dx,dz),pitch:Math.atan2(.923-1.65,Math.hypot(dx,dz))}
const view={from:[-25.578,.817,43.031],to:[-25.6,.73,44.562]}
const brief='Choose Explore store. Use E on a working toy under the pegboard to tip, pinch, lift or unfold. Aim lower to buy a kit. Q visits Star Post.'
export default {stop,view,brief}

// Each fitted 2048 atlas occupies one quadrant at half scale. Coordinates
// within a quadrant come from the corresponding source atlas.json.
export const panels=[
  [[8,1446,812,594],[8,836,812,594],[8,8,709,812],[733,8,709,812],[836,836,709,594],[836,1446,709,594]],
  [[1331,8,625,909],[8,8,625,909],[690,933,666,625],[1372,933,666,625],[649,8,666,909],[8,933,666,909]],
  [[1032,8,390,1063],[8,8,390,1063],[8,1087,602,390],[626,1087,602,390],[414,8,602,1063],[1438,8,602,1063]],
  [[1451,8,403,756],[8,8,403,756],[1032,780,1008,403],[8,1552,1008,403],[427,8,1008,756],[8,780,1008,756]]
]
export const badges={
  cradle:[1380,798,592,138],bolt:[1538,1798,494,192],
  shield:[12,1774,740,112]
}
export const aperture=[168,57.4,196,131.9]
export const traffic=['#ff8335','#42ffce','#ffb454','#ffe45a']

export function workingShelf({box,label,art}){
  const dark='#0a1c32',teal='#00636b',gold='#ffbe27',copper='#a55c2b'
  const signs=['TIP','PINCH','LIFT','OPEN']
  for(const y of [.214,.759])box(0,y-.032,.957,3.166,.064,1.137,teal)
  box(0,1.263,1.108,3.14,.012,.92,dark)
  for(const [i,{name,price,u,width}] of kits.entries()){
    const x=columns[i],tone=traffic[i]
    // Bright enamel edges frame a dark staging area. The samples do not
    // share their controls or stock with the peg cards and crane above.
    box(x,.769,1.143,.759,.02,.755,dark)
    box(x,.783,1.142,.747,.008,.731,tone)
    box(x,.7915,1.135,.737,.009,.711,dark)
    box(x,1.008,.937,.758,.498,.033,dark)
    for(const side of [-1,1]){
      box(x+side*.345,1.008,.965,.015,.416,.019,teal)
      box(x+side*.345,1.228,.974,.015,.037,.014,tone)
    }
    box(x,1.253,1.099,.592,.008,.051,tone)
    box(x,.728,1.541,.758,.069,.033,tone)
    label(signs[i],x,.728,1.562,0,.627,.054,dark,tone)
    for(const s of [-1,1])box(x+s*.355,.727,1.561,.016,.023,.008,dark,0,0,-.35)
    box(u,.24,1.134,width+.028,.054,.778,copper)
    box(u,.263,1.134,width+.023,.008,.776,gold)
    box(u,.243,1.528,width+.007,.031,.011,dark)
    box(u,.192,1.541,width+.029,.074,.033,gold)
    label(name.toUpperCase()+'  $'+price,u,.192,1.562,0,width+.016,.06,dark,'#fff4df')
  }
  // The van shares the right bin with both original Bolt Crew packs.
  // These are the crane and walking robot that receive its attachments.
  const x=1.385
  for(let i=0;i<2;i++){
    const h=.345+i*.186
    box(x,h,1.332,.298,.18,.36,copper)
    art(i?'023-03':'023-02',x,h,1.518,0,.289,.168)
  }
  box(x,.438,1.333,.298,.006,.359,teal)
  box(x,.234,1.181,.299,.042,.713,teal)
  label('BOLT CREW',x,.193,1.55,0,.3,.057,dark,gold)
}
