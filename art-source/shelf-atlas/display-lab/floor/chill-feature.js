// Clip onto the inward face of the pillar between the two Star Post
// queues, above its flared foot. All products face the Family lane.
export const cooler={x:-10.46,z:13.425,yaw:Math.PI/2}
const {x,z,yaw}=cooler
const stop={name:'Star Post • Cold Snap',x:-9.19,z:z-.103,y:0,yaw,pitch:-.445}
const view={from:[-9.075,1.415,z-.26],to:[-10.307,1.317,z]}
const ink='#14112c',plum='#472161',gold='#ffb739',mint='#6fffe9',ice='#d4ffff'
const ruby='#ba295e',pink='#ff80e6',teal='#127686',cream='#fff1cd'
const centers=[-.342,.342]
const prints=[{vendor:'chill-sunpogo',x:x+.19,y:1.686,z:z-centers[0],yaw,w:.63,h:.315}]

function build({put,solid}){
  const slab=(u,y,v,w,h,d,c,r=0)=>put('box',x+v,y,z-u,w,h,d,c,0,yaw,r)
  const pin=(u,y,v,w,c)=>put('bulb',x+v,y,z-u,w,w,w,c)
  solid(stop.name,x-.096,x+.293,z-.734,z+.734,0,2.034)
  // Anchor the right stile to the pillar and support the overhang from
  // below. The short end must finish before the Express cart turns.
  slab(0,.349,.04,1.32,.612,.246,ink)
  slab(0,.338,.166,1.221,.468,.013,teal)
  slab(0,.555,.18,1.236,.016,.015,mint)
  slab(0,.103,.087,1.375,.113,.327,plum)
  slab(0,.156,.091,1.373,.024,.327,gold)
  for(const side of [-1,1]){
    slab(side*.626,.38,.131,.048,.453,.078,gold)
    for(let j=0;j<5;j++)slab(side*(.192+.082*j),.349,.178,.019,.247,.01,ice,-side*.32)
  }
  for(const [w,h] of [[.068,.253],[.252,.064]])put('gem',x+.187,.344,z,w,h,.026,cream,0,yaw)
  slab(0,1.247,-.016,1.405,1.226,.143,ink)
  slab(0,.677,.094,1.334,.117,.314,plum)
  slab(0,.722,.114,1.393,.024,.346,gold)
  slab(0,.756,.11,1.433,.046,.346,ink)
  for(let j=-10;j<=10;j++)
    slab(.058*j,.669,.253,.031,.064,.008,ink,-.3)
  for(const u of [-.691,0,.691]){
    slab(u,1.32,.14,.05,1.095,.257,plum)
    slab(u,1.32,.268,.021,1.094,.012,gold)
    for(const y of [.777,1.305,1.863])pin(u,y,.275,.033,cream)
  }
  for(const [i,u] of centers.entries()){
    const accent=i?pink:mint
    slab(u,1.686,.117,.662,.35,.121,i?plum:teal)
    slab(u,1.686,.181,.639,.327,.012,accent)
    for(const h of [.785,1.038,1.291,1.503]){
      slab(u,h,.151,.65,.029,.263,ink)
      slab(u,h+.007,.284,.648,.009,.006,accent)
      if(h<1.2){
        slab(u,h,.281,.649,.032,.012,ink)
        slab(u,h+.016,.286,.648,.002,.006,gold)
        if(i)for(const a of [-.159,0,.159])slab(u+a,h+.026,.16,.002,.022,.205,plum)
      }
      slab(u,h-.014,.222,.607,.005,.021,i?pink:ice)
    }
    for(let k=-1;k<=1;k++){
      const a=u+.208*k
      put('rod',x+.202,1.314,z-a,.136,.017,.135,i?plum:teal)
      put('rod',x+.202,1.325,z-a,.104,.008,.104,accent)
    }
  }
  // Enamel winged stamp from the checkout, with the brass lip and
  // little perforations of a tear-off postage strip at the top.
  slab(0,1.873,.117,1.442,.041,.265,plum)
  slab(0,1.889,.133,1.447,.014,.257,gold)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    slab(s*(.19-i*.027),1.97-i*.033,.128,.226-i*.042,.031,.079,gold,s*.222)
    slab(s*(.19-i*.027),1.97-i*.033,.172,.217-i*.042,.021,.022,cream,s*.222)
  }
  for(const [d,v,c] of [[.207,.15,gold],[.18,.177,ruby]])
    put('rod',x+v,1.936,z,d,.036,d,c,Math.PI/2,yaw)
  for(const [w,h] of [[.04,.14],[.129,.045]])
    put('gem',x+.205,1.936,z,w,h,.036,cream,0,yaw)
}

export default {
  build,stop,view,prints,
  brief:'Choose Explore store. Aim at a pack and press E to take it. Use Backspace to put it back or Q to visit the register. Press E there to pay with play money.'
}
