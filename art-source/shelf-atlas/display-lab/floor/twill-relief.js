// The youngest weavers hold the strings together like a folded fan.
// The port shows the same pattern opened to catch six streams of light.
// Unit drawing space faces the visitor. Positive depth is toward the aisle.
const ink='#151345',deep='#25327a',purple='#78267d',pearl='#fff9d2'
const mint='#a4fff1',teal='#00aaa9',aqua='#37feff',rose='#ff5489',pink='#ffa6ce'
const gold='#ffb927',honey='#ff8230'
const {atan2,hypot}=Math

export function twillRelief(stamp,folded=false){
  const dot=(u,v,z,w,h,c)=>stamp('bulb',u,v,z,w,h,c)
  const kite=(u,v,z,w,h,c,a=0)=>stamp('gem',u,v,z,w,h,c,a)
  function line(a,b,z,w,c){
    const [u,v]=a,du=b[0]-u,dv=b[1]-v
    stamp('box',u+du/2,v+dv/2,z,w,hypot(du,dv)+w*.25,c,atan2(du,dv))
  }
  function arc(points,z,w,c){
    for(let i=1;i<points.length;i++)line(points[i-1],points[i],z,w,c)
  }

  // A coil below the mask, with a sliver of shadow behind the diamond.
  kite(0,-.236,1,.593,.91,deep)
  kite(0,-.228,2,.474,.79,honey)
  kite(0,-.236,3,.314,.696,gold)
  kite(0,-.173,4,.163,.534,pearl)
  for(const s of [-1,1]){
    arc([[s*.22,.12],[s*.303,-.196],[s*.228,-.446],[0,-.638]],4,.048,mint)
    if(!folded){
      arc([[s*.26,.072],[s*.14,-.145],[s*.175,-.35],[0,-.604]],4,.034,teal)
      arc([[0,-.604],[s*.155,-.761],[0,-.901],[s*.116,-1.06]],3,.038,aqua)
      kite(s*.137,-1.107,4,.107,.256,rose,-s*.39)
    }
    const hinges=folded?[[.03,.9,.61],[-.19,.782,-.44]]:
      [[.168,.985,.909],[-.058,1.331,.126],[-.292,1.039,-.574]]
    for(const [row,[h,x,y]] of hinges.entries()){
      const point=(t,d)=>[s*(.21+t*(x-.21)-d*(y-h)),h+t*(y-h)+d*(x-.21)]
      for(const side of [-1,1]){
        const path=[point(0,0),point(.31,.17*side),point(.56,.172*side),point(1,0)]
        arc(path,1,.088,ink)
        arc(path,2,.054,side<0?rose:teal)
        line(path[0],path[1],3,.046,side<0?purple:aqua)
        line(path[2],path[3],3,.032,side<0?pink:mint)
      }
      for(const t of folded?[.54]:[.31,.48,.65]){
        line(point(t-.05,-.146),point(t+.05,.146),1,.02,gold)
        const [u,v]=point(t,0)
        kite(u,v,2,.053,.137,row===1?pearl:gold,s*atan2(h-y,x-.21))
      }
      dot(s*x,y,3,.092,.092,pearl)
    }
    arc([[s*.227,.459],[s*.399,.544],[s*.472,.717],[s*.414,.872]],3,.035,aqua)
    kite(s*.406,.9,4,.14,.244,pink,-.35*s)
  }
  if(!folded){
    kite(0,-.762,4,.116,.209,gold)
    dot(0,-.915,4,.096,.096,mint)
  }
  // Four inset eyes sit above a small crooked smile.
  for(const [z,w,h,c] of [[3,.904,.655,teal],[4,.853,.589,mint],[5,.804,.56,gold],[6,.771,.512,ink]]){
    dot(0,.234,z,w,h,c)
  }
  kite(0,.437,7,.077,.14,gold)
  for(const s of [-1,1]){
    for(const [x,y,r] of [[.124,.258,.211],[.285,.242,.11]]){
      dot(x*s,y,7,r*1.18,r*1.19,gold)
      dot(x*s,y,8,r,r,mint)
      dot(x*s,y-.009,9,r*.65,r*.73,deep)
      dot(x*s-.016,y+.016,10,r*.29,r*.3,pearl)
    }
  }
  arc([[-.158,.136],[-.042,.084],[.058,.087],[.165,.149]],8,.028,pearl)
  kite(-.082,.079,9,.046,.081,pearl)
  kite(.087,.084,9,.046,.101,pearl)
}
