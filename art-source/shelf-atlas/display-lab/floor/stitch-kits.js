// The maker's sample sits proud of the card. The little side pocket is
// the actual vertical notions packet from 025, at its original aspect.
const plum='#491941',cream='#fff1c8',rose='#fa526c',red='#b51d38',gold='#ffbe34'
const lake='#087679',mint='#67f6e5',violet='#804ba7',toast='#b05936'
const half=Math.PI/2
const colors={zip:lake,tuft:red,loom:violet,curl:'#146990'}

export function stitchKit({put,art},project,x,y,z,a,w,h){
  const c=Math.cos(a),s=Math.sin(a),tint=colors[project]
  function part(shape,u,v,d,W,H,D,color,rx=0,rz=0){
    put(shape,x+c*u+s*d,y+v,z-s*u+c*d,W,H,D,color,rx,a,rz)
  }
  part('box',0,0,.003,w,h,.012,cream)
  part('box',.099*w,0,.012,.736*w,.911*h,.009,tint)
  part('box',-.38*w,0,.012,.186*w,.911*h,.009,plum)
  const packet=Math.min(.156*w,.201*h)
  art('025-13',x-.38*w*c+.025*s,y,z+.38*w*s+.025*c,a,packet,packet*236/78)
  for(const side of [-1,1]){
    part('box',-.38*w,side*.35*h,.021,.12*w,.044*h,.016,gold)
    for(const j of [-1,0,1])part('box',(.099+.2*j)*w,side*.396*h,.021,.113*w,.024*h,.012,cream)
  }

  // Scale the stitched sample uniformly across the end, wall and bobbin.
  const k=Math.min(w*.685,h*.635)
  const cut=(type,u,v,d,W,H,color,rz=0)=>part(type,.099*w+k*u,k*v,.017+d*k,W*k,H*k,.012,color,0,rz)
  const felt=(u,v,d,W,H,color,rz=0)=>cut('box',u,v,d,W,H,color,rz)
  const dot=(u,v,d,D,color)=>part('rod',.099*w+k*u,k*v,.017+d*k,D*k,.014,D*k,color,half)
  function button(u,v,d,size){
    dot(u,v,d,size,plum)
    dot(u,v,d+.026,size*.8,red)
    for(const r of [-.785,.785])felt(u,v,d+.055,.5*size,.106*size,cream,r)
  }
  if(project==='zip'){
    // Patchgrowl (48). Pull the brass tab across two mismatched scraps.
    felt(0,0,.012,.86,.742,plum)
    felt(-.208,.094,.037,.381,.507,gold)
    felt(.189,.094,.037,.414,.507,rose)
    for(const r of [-.67,.67])felt(.19,.134,.058,.297,.058,plum,r)
    button(-.202,.128,.058,.352)
    for(let i=0;i<5;i++)felt(-.313+i*.141,-.238,.045,.107,.104,cream,i%2?.557:-.557)
    felt(.348,-.228,.076,.117,.31,gold,-.264)
    felt(.374,-.313,.102,.063,.073,plum,-.264)
  }else if(project==='tuft'){
    // Strawhollow (90). Three tied straw fans and a sewn-on button.
    for(const side of [-1,0,1]){
      for(const i of [-1,0,1]){
        const a=-side*1.016+i*.257
        felt(-.306*Math.sin(a),.306*Math.cos(a)-.103,.027,.077,.381,i?gold:cream,a)
      }
      felt(.186*side,side?.012:.112,.064,.197,.074,toast,-1.016*side)
    }
    dot(0,-.163,.042,.586,gold)
    button(-.023,-.161,.073,.375)
  }else if(project==='loom'){
    // Loomwife (315). Four corner shuttles carry a crossed blue warp.
    felt(0,0,.011,.657,.721,plum)
    for(const side of [-1,1]){
      felt(0,side*.339,.032,.892,.105,gold)
      felt(side*.289,0,.033,.079,.749,cream)
      felt(0,0,.064,.853,.041,mint,side*.648)
      for(const row of [-1,1])cut('gem',side*.326,row*.246,.087,.241,.212,cream)
    }
    cut('gem',0,0,.091,.271,.361,mint)
  }else if(project==='curl'){
    // Fleece Cumula (552). A loose curl still floats above the shears.
    for(const [u,v,D] of [[-.248,.099,.354],[.242,.099,.389],[-.037,.209,.472]])
      dot(u,v,.031,D,cream)
    for(const side of [-1,1]){
      felt(side*.112,-.098,.072,.108,.566,mint,-side*.671)
      dot(-side*.257,-.268,.089,.249,gold)
      dot(-side*.257,-.268,.118,.133,plum)
    }
    dot(0,-.2,.117,.095,rose)
  }
}
