// The short walk between Bubbleworks and Little Inventors. Leave a
// 2.51 m aisle to the listening table and 3.55 m behind to the toys.
export const nook={x:-16.45,z:31.76}
const {x,z}=nook
export const solweftStop={name:'Solweft',x,z:z-2.56,yaw:Math.PI,pitch:-.135}
export const solweftView={from:[x+.27,1.46,z-2.36],to:[x,1.13,z]}

const ink='#2c1831',cedar='#884335',brass='#ef9f57',clay='#c54526'
const linen='#fff1ca',leaf='#198275',honey='#ffbc39',pine='#104445'
// The opposite aisle gets a pair of framed room photographs.
export const solweftPrints=['sun','grove'].map((id,i)=>({
  vendor:'solweft-'+id,x:x+.56+(i-.5)*.965,y:1.382,z:z+.668,size:.845
}))
export const returnView={from:[x+.42,1.56,z+2.88],to:[x+.21,1.245,z]}

export function solweft({solid,put,label}){
  const block=(u,h,v,w,H,d,c,angle=0)=>put('box',x-u,h,z-v,w,H,d,c,0,Math.PI,angle)
  const disc=(u,h,v,w,d,c)=>put('rod',x-u,h,z-v,w,d,w,c,Math.PI/2)
  solid(solweftStop.name,x-1.72,x+1.72,z-.73,z+.73,0,2.68)

  // Shop both sides of the platform. Each flat-pack shows the finished
  // motif, with pairs, folded blankets and boxed puzzles grouped below.
  block(0,.064,0,3.29,.128,1.27,ink)
  block(0,.123,0,3.37,.04,1.33,brass)
  block(0,.302,0,3.32,.334,.36,ink)
  for(const u of [-1.65,-.69,.43,1.65])block(u,.302,0,.047,.33,1.29,cedar)
  block(0,.497,0,3.38,.089,1.346,cedar)
  block(0,.537,0,3.4,.025,1.358,brass)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const u=.64+i*.39
      block(u,.303,s*.425,.357,.303,.416,pine)
      disc(u,.303,s*.644,.266,.032,brass)
      disc(u,.303,s*.664,.232,.014,leaf)
      disc(u,.303,s*.675,.13,.014,pine)
      disc(u,.303,s*.685,.065,.012,honey)
    }
    for(const u of [-1.394,-.952]){
      block(u,.3,s*.417,.41,.29,.414,linen)
      disc(u,.318,s*.63,.141,.02,honey)
      block(u,.3,s*.646,.025,.29,.014,cedar)
      block(u+.053,.255,s*.666,.258,.047,.016,clay,.28*s)
    }
    for(const u of [-.393,.133])for(let i=0;i<3;i++){
      const y=.194+i*.105
      block(u,y,s*.421,.498,.094,.45,i===1?'#e26335':clay)
      for(let k=0;k<6;k++)block(u+(k-2.5)*.05,y,s*.647,.019,.086,.016,linen)
    }
  }
  // An amber double arch. The outer surface also frames the title on
  // the return approach from Little Inventors.
  for(const [u,w,y,c] of [[-.56,2.17,1.55,clay],[1,1.34,1.51,pine]]){
    for(const [r,v,d,tint] of [[w,-.563,.121,cedar],[w-.042,-.521,.096,brass],[w-.095,-.493,.079,c]]){
      disc(u,y,v,r,d,tint)
      block(u,(y+.54)/2,v,r,y-.54,d-.004,tint)
    }
  }
  for(const photo of solweftPrints){
    const u=x-photo.x
    block(u,photo.y,-.63,.927,.927,.036,brass)
    block(u,photo.y,-.654,.88,.88,.022,pine)
  }
  // A gilt seed on the blind side of the game shows the matching pattern
  // to look for on the other side. The plinth stays inside the shelf line.
  disc(1,1.575,-.63,1.141,.03,brass)
  disc(1,1.575,-.65,1.084,.026,pine)
  for(let k=0;k<3;k++){
    const d=1.023-.227*k
    disc(1,1.575,-.665-.008*k,d,.01,leaf)
    disc(1,1.575,-.669-.008*k,d-.047,.01,pine)
  }
  for(let k=0;k<18;k++){
    const a=k*.399,r=.118+.022*k
    disc(1-r*Math.sin(a),1.575+r*Math.cos(a),-.694,.035+.0018*k,.013,k%3?linen:brass)
  }
  disc(1,1.575,-.698,.181,.022,honey)
  label('GLOWCURL',x-1,.863,z+.641,0,1.055,.188,pine,linen)
  label('PLAY ON REVERSE',x-1,.691,z+.641,0,1.055,.143,cedar,linen)
  for(const s of [-1,1]){
    const v=s>0?-.432:-.647
    block(-.56,2.14,v,1.38,.279,.049,brass)
    label('SOLWEFT',x+.56,2.14,z-v-.026*s,s>0?Math.PI:0,1.345,.243,pine,linen)
    label('GLOWCURL',x-1,.958,z-.503*s,s>0?Math.PI:0,.89,.157,pine,linen)
    block(1,.958,s*.471,.93,.192,.059,brass)
  }
  // A reading table with a low rack of storybooks. The tall badge
  // projects from its upper lip just below the garden wheel.
  for(const u of [.56,1.44])block(u,.744,0,.057,.389,.895,cedar)
  block(1,.935,0,.96,.115,.959,cedar)
  for(let i=0;i<8;i++){
    const h=.23+.047*(i%3)
    block(.674+i*.093,.549+h/2,0,.082,h,.837,[clay,pine,leaf,brass][i%4])
    for(const s of [-1,1])block(.674+i*.093,.604,s*.421,.078,.018,.018,linen)
  }
}
