// Along the Build & Rescue aisle, between Ladder Track and Skypost.
// The playing edge faces +X, with the return line along the ramp side.
export const salvageSite={x:12.62,z:15.89}
const {x,z}=salvageSite
const yaw=Math.PI/2
export const salvageStop={name:'Bolt Crew • Salvage Yard',x:x+2.48,z,yaw,pitch:-.2}
export const salvageView={from:[x+2.23,1.505,z-.16],to:[x,1.08,z]}
const covers=[
  'romeos-cut-grade','c-and-b-bolt-crew-claws','recycling-ron-scrap-snap','lift-load-stack-shift',
  'noco-salvage-truck','bedrock-structural-bridge','noco-salvage-truck','men-over-boys-cargo-sling'
]
export const salvagePrints=covers.flatMap((vendor,i)=>[-1,1].map(s=>({
  vendor,x:x+s*.469,y:i<4?.619:.261,z:z-s*((i%4)-1.5)*.608,yaw:s*yaw,w:.432,h:.324
})))

const ink='#191732',slate='#353445',amber='#ffb51b',pearl='#fff6cd'
const violet='#693eba',lemon='#cefd3e',cobalt='#2b5480',silver='#a2b6c7'
export function salvageBench({solid,put,label}){
  const box=(u,y,v,w,h,d,c,r=0)=>put('box',x+v,y,z-u,w,h,d,c,0,yaw,r)
  const disc=(u,y,v,r,c)=>put('rod',x+v,y,z-u,r,.014,r,c,yaw,yaw)
  const tag=(s,word,u,y,v,w,h,bg,fg)=>label(word,x+s*v,y,z-s*u,s*yaw,w,h,bg,fg)
  solid(salvageStop.name,x-.5,x+.5,z-1.341,z+1.341,0,2.23)
  box(0,.045,0,2.56,.09,.87,ink)
  box(0,.419,0,2.625,.681,.095,cobalt)
  for(const y of [.083,.441,.799]){
    box(0,y,0,2.658,.034,.993,ink)
    box(0,y,0,2.67,.015,.998,amber)
  }
  for(const u of [-1.31,0,1.31])box(u,.444,0,.059,.734,.977,ink)
  for(const s of [-1,1]){
    for(const [i,vendor] of covers.entries()){
      const u=s*((i%4)-1.5)*.608,y=i<4?.619:.261
      box(u,y,s*.261,.573,.334,.4,slate)
      box(u,y,s*.462,.56,.327,.008,vendor==='romeos-cut-grade'?cobalt:ink)
      for(const k of [-1,1]){
        box(u+k*.254,y,s*.466,.027,.315,.004,i%2?lemon:amber)
        for(const l of [-1,1])box(u+k*.254,y+l*.104,s*.47,.044,.034,.006,ink,-.4*k)
      }
    }
    // A low scalloped steel apron marks the four stages at hand height.
    const titles=s>0?['DIG','GRIP','PRESS','LIFT']:['LIFT','PRESS','GRIP','DIG']
    titles.forEach((text,i)=>{
      tag(s,text,(i-1.5)*.607,.869,.496,.398,.094,ink,pearl)
      if(i<3)for(const k of [-1,1])box((i-1)*.607,.869+k*.016,.496*s,.061,.019,.006,lemon,-k*.55)
    })
    for(const k of [-1,1]){
      box(k*1.277,.862,.495*s,.09,.099,.006,amber)
      disc(k*1.277,.862,.496*s,.053,ink)
    }
  }
  box(0,.864,0,2.665,.112,.988,ink)
  box(0,.923,0,2.68,.023,.998,amber)
  box(0,.943,0,2.634,.015,.974,slate)
  // Bridge gantry with a high, two-sided enamel nameplate.
  for(const k of [-1,1]){
    const u=1.247*k
    box(u,1.476,-.399,.089,1.05,.117,ink)
    box(u,1.49,-.334,.044,1.066,.022,amber)
    box(u,1.009,-.398,.16,.112,.173,silver)
    box(u,1.967,-.082,.098,.076,.706,amber)
    box(u,1.806,-.168,.055,.456,.067,silver)
    box(k*1.075,1.897,.219,.11,.517,.057,amber,-k*.81)
  }
  box(0,1.993,.231,2.576,.14,.112,ink)
  for(const s of [-1,1]){
    const v=.231+s*.062
    box(0,1.957,v,2.49,.028,.017,silver)
    for(let k=-10;k<=10;k++)box(k*.111,2.011,v,.044,.051,.02,amber,-.435)
  }
  box(0,2.078,.231,1.875,.284,.137,amber)
  for(const s of [-1,1]){
    const v=.231+s*.076
    box(0,2.078,v,1.813,.249,.027,ink)
    label('BOLT CREW',x+.231+s*.096,2.078,z+.431*s,s*yaw,.856,.217,ink,amber)
    label('SALVAGE YARD',x+.231+s*.096,2.078,z-.446*s,s*yaw,.857,.161,ink,pearl)
    box(0,2.078,v+s*.016,.039,.165,.01,violet,-.36)
  }
}
