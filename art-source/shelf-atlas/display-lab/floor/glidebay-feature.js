// Three wheel-free rides under the Orbit League stadium. The board trial
// sits above its carton. The other two samples sit beside their packs.
export const packs=[
  {id:'arc-forge',name:'Arc Forge',price:34,keywords:'carving hoverboard star board',
    source:'gear__arc-forge-hoverboard',color:'#cdff28',u:-1.677,width:1.124,capacity:3,
    base:.232,w:800,h:300,d:280,ox:0,
    left:[8,8,479,513],front:[503,8,1369,513],right:[8,537,479,513],
    back:[503,537,1369,513],top:[8,1066,1369,479],bottom:[8,1561,1369,479]},
  {id:'gloss-garage',name:'Glide Shells',price:13,keywords:'Gloss Garage clip on nose tail guards',
    source:'gear__gloss-garage-shell-kit',color:'#ff8426',u:-.966,width:.267,capacity:5,
    base:.367,w:220,h:300,d:40,slot:[94,6.8,32,11.7],window:[39.6,115.8,147.4,68.3],
    ox:0,oy:1024,front:[8,8,1008,1375],back:[1032,8,1008,1375]},
  {id:'zoomkin',name:'Zoomkin',price:39,keywords:'hover scooter blue rings',
    source:'gear__zoomkin-hover-scooter',color:'#38c1ff',u:.161,width:1.019,capacity:3,
    base:.325,w:1000,h:400,d:300,ox:1024,
    left:[8,8,425,567],front:[449,8,1418,567],right:[8,591,425,567],
    back:[449,591,1418,567],top:[8,1174,1418,425],bottom:[8,1615,1418,425]}
]
for(const p of packs){
  const {u,slot,h,d,base,capacity}=p
  p.copies=Array.from({length:capacity},(_,i)=>[
    u,base,1.493-(d/2+(capacity-i-1)*(d+(slot?32:14)))*.001
  ])
  if(slot){
    p.cols=1
    p.peg=base+(h-slot[1]-slot[3]/2)*.001
  }
}
export const stamps={
  forge:[1035,1034,634,198],gloss:[1041,1256,370,134],zoom:[1037,1420,592,139]
}
export const trials=[
  {label:'Bank the hoverboard',u:-1.677,w:1.124,h:.691,height:.272},
  {label:'Clip on the shells',u:-.591,w:.449,h:.532,height:.593},
  // A single action reaches from the physical scooter to the turn
  // overhead. The guide aims between them to show the complete run.
  {label:'Lift the scooter · Kickturn',u:1.083,w:.791,h:1.583,height:2.695}
]
const goods=packs.map(({id,u,width},i)=>({id,u,w:width,
  h:i?.532:.384,height:i?.593:.306}))
export const bank={x:6.4,y:0,z:45.98,yaw:Math.PI,front:1.516,reach:2.50,
  slots:[...trials,...goods]}
const stop={name:'Orbit League • Glide bay',x:6.926,y:0,z:43.18,yaw:Math.PI,
  pitch:Math.atan2(.532-1.65,bank.z-43.18-bank.front)}
const view={from:[6.771,.704,42.655],to:[6.773,.527,44.565]}
export default {stop,view,brief:'Choose Explore store. E banks the board, clips on the shells or lifts the scooter. Press E again on the raised scooter to ride. Take the packs and use Q for Star Post.'}

export function glideRail({box,label}){
  const ink='#131230',deck='#282655',paper='#fff5cf'
  for(const [i,p] of packs.entries()){
    const {u,base,color,name,price,width:w,peg}=p
    const t=trials[i]
    const title=['BANK','CLIP','LIFT'][i]
    for(const [x,a,y,text,c] of [
      [u,w,.11,name.toUpperCase()+'  $'+price,paper],
      [t.u,t.w,i?.11:.923,title,color]
    ]){
      const top=y>.7
      box(x,y,1.557,a,top?.056:.139,.029,ink)
      box(x,y+(top?.029:.066),1.573,a,.008,.008,color)
      if(peg&&c===paper)label('GLIDE\nSHELLS  $'+price,x,y,1.578,0,a-.008,.121,ink,c)
      else label(text,x,y,1.578,0,c===paper?Math.min(a-.009,.48):.245,top?.051:.076,ink,c)
    }
    box(u,base-.012,.968,w,.024,1.108,deck)
    box(u,base-.011,1.525,w,.023,.012,ink)
    if(i){
      box(u,(.224+base-.022)/2,.865,w,base-.246,1.134,deck)
      box(t.u,.247,.944,t.w,.047,1.176,deck)
      box(t.u,.534,1.134,t.w,.624,.032,ink)
      for(const s of [-1,1]){
        const x=t.u+s*(t.w/2-.005)
        box(x,.535,1.325,.01,.623,.378,deck)
        box(x,.535,1.517,.007,.607,.008,color)
      }
    }else{
      box(u,.544,.965,w,.024,1.127,deck)
      box(u,.699,1.237,w,.292,.019,ink)
      for(const s of [-1,1]){
        const x=u+s*.491
        box(x,.384,.978,.129,.312,1.051,ink)
        for(let j=0;j<5;j++)box(x,.283+j*.051,1.508,.049,.016,.009,color,0,0,-.349)
      }
    }
    if(peg)box(u,peg,.995,w,.052,.039,deck)
  }
}
