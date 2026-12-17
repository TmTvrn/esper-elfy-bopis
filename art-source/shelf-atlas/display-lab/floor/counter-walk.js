// The pedestrian route runs beside the moving carts and crosses once,
// square to their travel, east of the pickup counter. The walk is level.
export const crossX=-4
export const cartZ=2.62
export const counterWalk=[[0,1.6],[0,3.9],[crossX,3.9],[crossX,1.54],[-8.85,1.54]]

export function markCounterWalk({box,put}){
  const paper='#fff4cc',bronze='#bf661e',gold='#ffbe49',navy='#23173e',pool='#06787f'
  function disc(x,z,y,r,c){put('rod',x,y,z,2*r,.004,2*r,c)}
  // A trail of brass stitches joins two parcel seals. Keep the centre
  // of the door clear of the dotted guide used on timed orders.
  for(const i of [1,3]){
    const [a,v]=counterWalk[i],[b]=counterWalk[i+1]
    const x=(a+b)*.5,w=a-b
    box(x,.003,v,w,.005,.39,bronze)
    box(x,.006,v,w,.004,.35,gold)
    box(x,.009,v,w,.004,.277,pool)
    for(let j=0;j<9;j++){
      const u=a-(j+1)*w/10
      box(u,.013,v,.239,.004,.056,paper)
    }
  }
  box(crossX,.004,cartZ,1.312,.006,1.744,navy)
  for(let j=-3;j<=3;j++)box(crossX,.009,cartZ+j*.238,1.06,.004,.125,paper)
  for(const sign of [-1,1]){
    const x=crossX+sign*.597
    box(x,.011,cartZ,.05,.004,1.684,gold)
    for(let i=-2;i<=2;i++)disc(x,cartZ+i*.323,.016,.036,paper)
  }
  // Star Post's ribbon-bound parcel is legible from either direction.
  for(const [x,v] of counterWalk.slice(1)){
    disc(x,v,.015,.363,bronze)
    disc(x,v,.019,.342,gold)
    disc(x,v,.023,.289,navy)
    box(x,.027,v,.324,.004,.243,paper)
    box(x,.031,v,.066,.004,.25,pool)
    box(x,.035,v,.331,.004,.055,pool)
    box(x,.039,v,.088,.004,.088,gold,0,.7854)
  }
}
