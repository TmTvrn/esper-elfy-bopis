// Loopworks. Atlas 007 groups the tower and boxed kits between a pair of
// marble scoops, with an orange train of gears visible across the aisle.
const pi = Math.PI, { sin,cos } = Math
const ink='#172d57', dark='#102040', white='#fff9eb', steel='#99b9d4'
const orange='#ff7427', honey='#ffbd45', blue='#2064bd'
const glass=[blue,'#ce3848','#11a38a',honey,'#853ebe',orange]

const x=25.74,z=20.15
export function helix(t,edge=0) {
  const r=.41+.603*t+edge,a=pi*(6.5*t-.5)
  return [x+r*cos(a),4.185-2.628*t,z+r*sin(a)]
}
export function addMarbles({box,ball,label,put,solid,art}) {
  const post=(a,y,b,d,h,c)=>put('rod',a,y,b,d,h,d,c)
  function link(p,q,d,c) {
    const [a,y,b]=p, dx=q[0]-a,dy=q[1]-y,dz=q[2]-b
    put('rod',a+dx/2,y+dy/2,b+dz/2,d,Math.hypot(dx,dy,dz)+.01,d,c,
      Math.atan2(Math.hypot(dx,dz),dy),Math.atan2(dx,dz))
  }
  function marble(a,y,b,d,k) {
    put('bead',a,y,b,d,d,d,glass[k%glass.length])
    put('bead',a,y,b,d*1.03,d*.23,d*1.03,k%2?white:honey,0,0,.47+k*.83)
    ball(a-d*.35,y+d*.34,b-d*.12,d*.19,white)
  }
  solid('Loopworks',x-1.33,x+1.33,z-1.33,z+1.33,0,4.59)
  box(x,.691,z,2.54,1.2,2.54,ink)
  for(const y of [.082,.669,1.23]) {
    box(x,y,z,2.65,.092,2.65,dark)
    box(x,y+.04,z,2.66,.028,2.66,steel)
  }
  // Shallow shelves all the way around the island. Stagger the wider sets
  // with the square cartons. Numbers refer to the original isolated crops.
  for(let side=0;side<4;side++) {
    const ry=side*pi/2, u=sin(ry),v=cos(ry)
    for(let row=0;row<2;row++) {
      const ids=row ? [[1,2,1,2],[3,4,3],[6,7,8,9,6],[1,2,1,2]] : [[6,7,8,9,7],[1,2,1,2],[3,4,3],[6,7,8,9,6]]
      const kits=ids[side], spacing=2.49/kits.length
      const y=.138+row*.57
      for(const [i,id] of kits.entries()) {
        const t=(i-(kits.length-1)/2)*spacing
        const a=x+u*1.283+v*t,b=z+v*1.283-u*t
        const h=id===4?.321:id===3?.411:.475
        box(a,y+h/2,b,spacing-.026,h,.069,white,0,ry)
        art?.('007-0'+id,a+u*.037,y+h/2,b+v*.037,ry,spacing-.044,h-.012)
      }
    }
  }
  // Two open rail tracks. Both use the same descending curve so the
  // marbles sit between the rails even as the spiral flares at the bottom.
  post(x,1.329,z,2.647,.121,steel)
  post(x,1.398,z,2.557,.038,ink)
  post(x,2.85,z,.163,2.92,steel)
  for(const edge of [-.063,.063]) {
    const count=78
    for(let i=0;i<count;i++) link(helix(i/count,edge),helix((i+1)/count,edge),.048,orange)
  }
  for(let i=1;i<17;i++) {
    const [a,y,b]=helix(i/17)
    link([x,y-.036,z],[a,y-.036,b],.031,steel)

  }
  const [endX,,endZ]=helix(1)
  post(endX,1.493,endZ,.299,.169,ink)
  post(endX,1.578,endZ,.316,.039,honey)
  post(endX,1.601,endZ,.248,.017,ink)
  for(let i=0;i<8;i++) {
    const angle=(i+.5)*pi/4
    const a=x+1.115*cos(angle),b=z+1.115*sin(angle)
    post(a,2.804,b,.044,2.873,i%2 ? ink : steel)
    for(const y of [1.487,3.961]) post(a,y,b,.083,.091,honey)
  }
  // Faceted hanging halo with a continuous brass lip and two marquees.
  for(let k=0;k<8;k++) {
    const ry=k*pi/4, u=sin(ry),v=cos(ry)
    for(const [y,h,c,r] of [[4.262,.427,white,1.31],[4.033,.049,ink,1.315],[4.493,.057,honey,1.315]]) {
      box(x+r*u,y,z+r*v,1.116,h,.093,c,0,ry)
    }
    if(k%2===0) label('LOOPWORKS',x+1.36*u,4.259,z+1.36*v,ry,1.078,.31,white,ink)
    else for(let j=-1;j<=1;j++) {
      ball(x+1.36*u+.208*j*v,4.26,z+1.36*v-.208*j*u,.13,j?orange:blue)
    }
  }
  for(let k=0;k<4;k++) {
    const a=k*pi/2
    link([x,4.25,z],[x+1.31*cos(a),4.25,z+1.31*sin(a)],.051,steel)
  }
  post(x,4.36,z,.253,.32,blue)
  marble(x,4.504,z,.29,1)

  // Axles, ring gears with through holes, and warm enamel teeth.
  function gear(a,y,b,r,n,c) {
    const disk=(xx,d,h,tint)=>put('rod',xx,y,b,d,h,d,tint,0,0,pi/2)
    const rim=t=>[a,y+r*cos(t),b+r*sin(t)]
    for(let i=0;i<n;i++) {
      const t=2*pi*i/n
      link(rim(t),rim(t+2*pi/n),r*.25,c)
      box(a,y+1.127*r*cos(t),b+1.127*r*sin(t),r*.205,r*.271,r*.188,c,t)
    }
    for(let i=0;i<3;i++) box(a,y,b,r*.173,2*r,r*.142,c,i*pi/3)
    disk(a,r*.69,.175,ink)
    disk(a-.085,r*.396,.063,honey)
    disk(a-.118,r*.206,.024,dark)
    link([a+.075,y,b],[x,y,b],.074,steel)
  }
  for(const s of [-1,1]) post(x,2.791,z+s*1.136,.078,2.75,steel)
  gear(x-.929,3.302,z+1.136,.477,18,orange)
  gear(x-.956,2.478,z+1.136,.303,14,ink)
  gear(x-.983,1.862,z+1.136,.251,12,orange)
  gear(x-.943,2.689,z-1.136,.369,16,blue)
  gear(x-.973,3.468,z-1.136,.322,14,orange)

  for(const s of [-1,1]) {
    const a=24.167,b=z+s*1.587
    solid('Marble scoop',a-.402,a+.402,b-.402,b+.402,0,1.15)
    for(const [y,d,h,c] of [[.081,.798,.161,ink],[.501,.766,.743,white],[.83,.803,.124,steel],[.898,.777,.036,ink]]) {
      post(a,y,b,d,h,c)
    }
    box(a-.354,.498,b,.056,.504,.537,blue)
    label('MARBLES',a-.39,.569,b,-pi/2,.489,.164,blue,white)
    label(s>0?'SWIRL':'CAT EYE',a-.39,.383,b,-pi/2,.473,.154,blue,honey)
    for(let ring=0;ring<3;ring++) {
      const count=[11,6,1][ring],r=[.292,.158,0][ring]
      for(let i=0;i<count;i++) {
        const t=i*2*pi/count+ring*.73
        marble(a+r*cos(t),.944+ring*.058,b+r*sin(t),.153,i+ring+2+s)
      }
    }
  }
}
