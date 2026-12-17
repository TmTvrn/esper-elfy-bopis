// Busling, Gallery 328. The windows *are* the eyes. Each looks in
// the direction of travel, including the ones down the sides.
import {v,ring,sculpt,up} from './cast-loft.js'

const {cos,sin,abs}=Math
const ink=0x251c25,shade=0x352326,wine=0x631c28,brown=0x845036
const red=0xeb3020,light=0xff8753,brake=0xaa2b21,cream=0xf3dda7
const paint=0xd2b581,weather=0xa48455,white=0xffefc5,amber=0xf3c270
const teal=0x51745e,green=0x698e76,edge=0x97a682,deep=0x324d42

export function buslingCast(){
  const {vertex,prism,loft,finish}=sculpt()
  // The long axis points along the race lane. Keep all the construction
  // in coach coordinates until the last step, including the running legs.
  const turn=.922
  const vert=(p,c,t=1,h=0)=>vertex(p.clone().applyAxisAngle(up,turn),c,t,h)
  const corner=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const rect=(at,w,h,z,c)=>corner.map(([u,t])=>vert(at(w*u,h*t,z),c,.93+.25*t-.19*u))
  const block=(at,w,h,d,c,k=c)=>prism(rect(at,w,h,-d,c),rect(at,w,h,d,k))
  const xyz=(x,y,z)=>(a,b,c)=>v(x+a,y+b,z+c)

  // Eight planes wrap the snout and sides. Each window spans one
  // straight segment between uprights in the two green rails.
  const side=[[122,384],[232,341],[262,191],[262,-13],[248,-207],[183,-303]]
  const wall=[[0,396],...side,[0,-325],...side.toReversed().map(([x,z])=>[-x,z])]
  const contour=(p,y,k)=>v(p[0]*k,y-.036*p[1],p[1]*k)
  const rows=[
    [126,.7,deep],[142,.92,teal],[177,1.01,teal],[196,1.02,green],[273,1.04,teal],[277,1.04,green],
    [281,1.04,paint],[314,1.032,cream],[337,1.022,cream],[343,1.03,teal],[355,1.022,teal],
    [362,.966,ink],[444,.887,ink],[449,.931,teal],[462,.931,green],
    [473,.911,weather],[484,.862,paint],[518,.76,cream],[528,.56,white]
  ]
  loft([[vert(v(0,123,0),deep)],...rows.map(([y,k,c],i)=>wall.map((p,j)=>{
    const n=p[0]/263,m=p[1]/396,w=.094*sin(j*5+i*2)
    return vert(contour(p,y,k),c,.85-.145*n+.11*m+w+.09*cos(i*4))
  })),[vert(v(0,536,0),cream)]])
  for(const [i,a] of wall.entries()){
    const b=wall[(i+1)%wall.length]
    const h=v(b[0]-a[0],0,b[1]-a[1]).normalize(),n=h.clone().cross(up)
    const out=v(a[0],0,a[1]).normalize(),across=up.clone().cross(out)
    const pillar=(x,y,z)=>contour(a,402+y,.977-y*.00102).addScaledVector(across,x).addScaledVector(out,z)
    block(pillar,9,57,9,teal,green)
    if(i>4&&i<9)continue
    const p=contour([(a[0]+b[0])/2,(a[1]+b[1])/2],402,.947)
    const look=26*h.z+3*h.x
    const iris=(x,y,z)=>p.clone().addScaledVector(h,x).addScaledVector(up,y)
      .addScaledVector(n,z-.32*y)
    loft([[vert(iris(0,0,-35),ink)],...[
      [53,-2,0,brown],[47,14,.09,weather],[39,24,.37,amber],
      [28,30,.7,cream],[22,32,.91,wine],[18,33,1,wine]
    ].map(([r,z,k,c],j)=>ring(9,(t,l)=>{
      const x=cos(t)*r+look*k,y=sin(t)*r-3
      return vert(iris(x,y,z-.0009*x*x),c,.89+.19*cos(t)-.21*sin(t),
        j===4&&l===3?.12:0)
    })),[vert(iris(look,-3,35),0x431725)]])
  }

  // The grin dips in the middle. A dark seam between each pair of
  // enamel bars and a deep lower lip keep it legible on the small cars.
  const grille=(x,y,t)=>v(x,y+224+.00159*x*x,413-.00106*x*x+t+.11*y)
  const smile=(a,h,d,c)=>ring(24,t=>{
    const x=cos(t),y=sin(t),f=Math.sign(y)*abs(y)**.61
    return vert(grille(a*x,h*f,d),c,1-.18*y-.05*x)
  })
  loft([[vert(grille(0,0,-118),teal)],smile(173,69,-12,paint),smile(164,67,2,cream),
    smile(155,59,7,white),smile(149,57,8,brown),smile(146,52,6,shade),
    [vert(grille(0,0,10),ink)]])
  for(let i=-3.5;i<=3.5;i++){
    const x=i*35,h=44-1.37*i*i
    const bar=(a,b,d)=>grille(x+a+.086*b*i,b,d)
    loft([[vert(bar(0,0,-24),shade)],rect(bar,17,h+2,9,brown),
      rect(bar,13,h,13,paint),rect(bar,11,h*.76,17,cream),
      [vert(bar(0,0,19),white)]])
  }

  // Amber lamps in stepped green bezels. Red booster housings double
  // as the rear lights, with a second stop lamp low on each flank.
  function lamp(at,points,n=9){
    loft(points.map(([d,r,c])=>r?ring(n,t=>vert(at(cos(t)*r,sin(t)*r,d),c,
      .87+.27*sin(t)-.15*cos(t))):[vert(at(0,0,d),c)]))
  }
  for(const s of [-1,1]){
    lamp((x,y,z)=>v(s*210+x+.42*s*z,237+y,371+z-.42*s*x),[
      [-67,0,deep],[-20,55,teal],[13,58,green],[21,51,edge],[25,39,deep],
      [22,37,weather],[28,31,cream],[36,0,white]
    ])
    lamp((x,y,z)=>v(s*157-x,402+y+.36*z,-326-z+.36*y),[
      [-115,0,deep],[-43,82,weather],[27,84,cream],[62,81,paint],
      [69,76,brown],[118,68,brake],[143,53,shade],[144,39,red],[151,0,light]
    ],8)
    const flank=(x,y,z)=>v((219+z)*s,464+y,-421-s*x)
    block(flank,34,31,15,shade,brown)
    block((x,y,z)=>flank(x,y,z+15),23,19,9,brake,red)
    for(const k of [-1,1]){
      const joint=(x,y,z)=>v(s*(173+z),173+y,k*189-s*x)
      block(joint,61,36,44,deep,weather)
    }
    const hatch=(x,y,z)=>v(s*(269+z),241+y,-39-s*x)
    block(hatch,71,61,11,deep,teal)
    block((x,y,z)=>hatch(x,y,z+11),63,55,7,weather,paint)
    for(const u of [-1,1])block((x,y,z)=>hatch(u*21+x,6+y,z+18),5,26,5,brown,deep)
  }
  const plate=(x,y,z)=>v(-x,y+237,-336-z+.123*y)
  block(plate,151,49,22,deep,green)
  for(let i=-1;i<=1;i++)block((x,y,z)=>plate(x,24*i+y,z+23),105,5,5,deep,ink)

  for(const s of [-1,1]){
    lamp((x,y,z)=>plate(x+s*185,y,z-27),[
      [-52,0,deep],[-9,29,teal],[8,28,deep],[8,22,brown],[14,16,red],[15,0,light]
    ],7)
  }

  // Low rack with a swept nose, six feet and five raised crossbars.
  const rail=(x,y,z)=>v(x,y+566-.031*z,z)
  for(const s of [-1,1]){
    const r=(x,y,z)=>rail(s*155+x,y,z)
    block((x,y,z)=>r(x,y,z+14),11,11,234,teal,green)
    for(const h of [-205,18,238]){
      const foot=(x,y,z)=>r(x,-54+y,h+z-(h===238?.37*y:0))
      block(foot,12,58,11,green,teal)
      block((x,y,z)=>foot(x,y-2,z),28,23,26,weather,paint)
    }
  }
  for(let j=0;j<5;j++)block((x,y,z)=>rail(x,y,-209+j*111+z),157,11,10,teal,green)

  // Two hooves land on the lane. The far pair stretch in opposite
  // directions, leaving a clear patch of daylight under the chassis.
  for(const s of [-1,1]){
    const near=s<0
    for(const k of [-1,1]){
      const stretch=(near?k:-k)<0
      const at=(x,y,z,w,d,c)=>corner.map(([a,b])=>
        vert(v(s*x+w*a,y+(stretch?21*b*k:0),z*k+d*b),c,.88-.21*a-.24*b))
      const x=stretch?189:282,z=stretch?432:121,h=stretch?41:0
      loft([[vert(v(160*s,225,165*k),deep)],
        at(185,192,170,42,55,deep),at(215,156,189,40,44,paint),
        at(stretch?211:297,114,stretch?320:222,36,39,cream),
        at(x,h+49,z-15,28,29,weather),[vert(v(x*s,h+27,z*k),paint)]])
      const hoof=(u,y,t)=>v(x*s+u,h+y+(stretch?.56*t*k:0),z*k+t)
      loft([[vert(hoof(0,-9,0),deep)],...[
        [-9,51,54,deep],[12,51,56,teal],[48,44,44,green],[59,31,29,teal]
      ].map(([y,w,d,c])=>corner.map(([a,b])=>vert(hoof(a*w,y,-b*d),c,.93-.13*a-.22*b))),
      [vert(hoof(0,64,0),deep)]])
    }
  }
  return finish(1,.60453,.8394)
}
