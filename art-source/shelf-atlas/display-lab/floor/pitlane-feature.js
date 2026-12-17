// The blank front wall between the Motor Pool's magnetic loop and Pit Lane.
// +Z looks out toward the aisle. The two lanes are the Veyr's headlights.
export const pitX=24.8
const stop={name:'Motor Pool • Veyr Twin Circuit',x:pitX,y:0,z:3.55,yaw:0,pitch:.026}
const view={from:[pitX-.18,1.6,3.54],to:[pitX,1.72,.64]}
const ink='#11142a',blue='#254a8e',gold='#ffb421',chrome='#9ebcd6'
const orange='#ff5c18',aqua='#56ffea',cream='#fff8d5'
const stock=[
  ...[-2.015,-1.565,-1.115,-.665].map(x=>['puff',x,.43,orange]),
  ['veyr',0,.816,gold],['radbug',.871,.816,aqua],['radbug',1.734,.816,aqua]
]
const prints=stock.map(([name,u,w])=>({
  vendor:'pitlane-'+name,x:pitX+u,y:.455,z:.959,w,h:.54,yaw:0
}))

function build({box,put,solid,label,logo}){
  const slab=(x,...args)=>box(pitX+x,...args)
  solid(stop.name,pitX-2.32,pitX+2.32,.12,1.055,0,3.4)
  slab(0,.087,.541,4.46,.174,.917,ink)
  slab(0,.15,.56,4.57,.037,.953,gold)
  slab(0,.453,.302,4.56,.578,.402,blue)
  for(const [name,u,w,tint] of stock){
    slab(u,.456,.689,w+.01,.563,.518,ink)
    slab(u,.455,.948,w+.008,.55,.013,tint)
    if(name==='puff')put('rod',pitX+u,.7,.965,.019,.043,.019,chrome,Math.PI/2)
    slab(u,.09,1.003,.127,.033,.012,cream)
  }
  // The checker strip marks the split between the two foot controls.
  slab(0,.863,.563,4.6,.233,.957,ink)
  for(const y of [.764,.982])slab(0,y,.573,4.627,.025,.959,chrome)
  for(let i=-2;i<=2;i++)for(const k of [-1,1])
    slab(.081*i,.87+.04*k,1.044,.081,.08,.012,(i+(k+1)/2)%2?ink:cream)
  for(const s of [-1,1]){
    const c=s<0?orange:aqua
    slab(2.272*s,.454,.548,.063,.588,.936,blue)
    slab(2.272*s,.454,1.014,.03,.523,.014,c)
    label(s<0?'STEP LEFT TO BOOST':'STEP RIGHT TO BOOST',
      pitX+s*1.064,.87,1.044,0,1.43,.153,ink,cream)
    for(let i=0;i<3;i++)for(const k of [-1,1])
      slab(s*(1.914+.12*i),.869+k*.03,1.045,.096,.034,.012,c,0,0,-s*k*.74)
    slab(s*1.012,1.704,.191,.268,1.45,.199,blue)
  }
  logo('motor',pitX,3.16,.559,0,1.922,.578)
}

export default {
  build,stop,view,prints,
  brief:'Choose Explore store. Step left to boost Turbo Puff or right to boost RADBUG. Watch where the Veyr looks.'
}
