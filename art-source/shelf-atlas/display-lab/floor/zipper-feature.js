// The Attic cross aisle between Pocket Pals and the back of Plush Theater.
// Local +Z faces the player. The zip runs along the front of the play shelf.
export const at={x:25.42,y:10.8,z:12.12}
export const slots=[-.984,-.328,.328,.984]
const {x,y,z}=at
const stop={name:'Soft Apocalypse • Four little squeezes',x,y,z:z+2.19,yaw:0,pitch:-.24}
const view={from:[x-.164,y+1.486,z+1.979],to:[x,y+1.145,z+.18]}
const brief='Choose Explore store. Press E to squeeze the orange S. Keep pressing to hear what happens when all four letters join in.'

const ink='#211633',plum='#50235b',aqua='#00ad97',cream='#ffe6bb',rose='#f04e77',gold='#ffb225'
const print=(side,u,h,v,w,id)=>({
  vendor:id?'zipper-oddsock':'zipper-soft',x:x+u,y:y+h,z:z+v,w,h:w*2/3,yaw:side>0?0:Math.PI
})
const prints=[-1,1].flatMap(s=>[
  print(1,s*.85,1.79,-.126,.885,s>0),
  print(-1,s*.654,1.319,-.58,1.201,s<0),
  ...slots.map((u,i)=>print(s,u,.342,s*.556,.587,i>=2))
])

function build({box,solid,label}){
  solid(stop.name,x-1.41,x+1.41,z-.63,z+.63,y,y+2.35)
  const slab=(u,h,v,w,H,d,c)=>box(x+u,y+h,z+v,w,H,d,c)
  slab(0,.064,0,2.57,.128,1.046,ink)
  slab(0,.119,0,2.754,.039,1.166,plum)
  slab(0,.565,0,2.714,.05,1.176,cream)
  slab(0,.648,0,2.74,.124,1.2,ink)
  slab(0,.726,0,2.752,.041,1.196,gold)
  slab(0,.761,0,2.721,.032,1.154,plum)
  for(const s of [-1,1]){
    slab(s*1.346,.34,0,.061,.411,1.14,plum)
    // Both aisles have take-home boxes on the low rail.
    for(const [i,u] of slots.entries()){
      slab(u,.34,s*.292,.629,.4,.514,i<2?plum:aqua)
      slab(u,.342,s*.55,.61,.404,.008,i<2?gold:rose)
    }
    slab(s*.85,1.79,-.22,.948,.653,.116,cream)
    slab(s*.85,1.79,-.147,.913,.615,.034,ink)
    slab(s*.654,1.319,-.546,1.246,.849,.055,s>0?gold:aqua)
    slab(s*.654,1.319,-.574,1.22,.823,.006,ink)
  }
  label('E   •   SQUEEZE',x,y+.646,z+.604,0,1.098,.122,ink,cream)
}

export default {prints,build,stop,view,brief}
