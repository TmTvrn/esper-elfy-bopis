// The Attic, on the walk from Palace Charms to the fitting counter.
// Local +Z faces the island. Look on the reverse to see the clasp in use.
export const loomSite={x:-13.4,y:10.8,z:31.76,axis:1.552}
const {x,y,z,axis}=loomSite
const stop={name:'Orbit Loom • Bead patterns',x,y,z:z-2.21,yaw:Math.PI,pitch:-.16}
const view={from:[x-.14,y+1.48,z-2.16],to:[x,y+1.24,z]}
const brief='Choose Explore store. Watch the beads slide down the threads. Press E at the loom to change the weave, then step around the back to see the finished clasp.'

const ink='#151333',blue='#253677',violet='#57469e',rust='#a43822'
const copper='#f07a37',brass='#ffbc55',ivory='#fff0c7',jade='#116573',aqua='#68f4dd'
const packs=['cape','cape','kit','kit','kit','clasp','clasp']
const prints=[]
function print(id,u,h,v,w){
  prints.push({vendor:'orbitloom-'+id,x:x-u,y:y+h,z:z-v,w,h:id==='kit'?w:w*1.25,yaw:v>0?Math.PI:0})
}
for(const s of [-1,1]){
  packs.forEach((id,i)=>print(id,(i-3)*.408,.361,s*.57,id==='kit'?.339:.285))
  print('clasp',1.137,1.506,s*.148,.532)
}
print('kit',-1.137,1.513,.148,.532)
print('cape',-1.137,1.506,-.148,.532)
print('kit',0,axis,-.149,.984)

function build({put,label,solid}){
  const form=(kind,u,h,v,w,H,d,c,rx=0,rz=0)=>put(kind,x-u,y+h,z-v,w,H,d,c,rx,Math.PI,rz)
  const block=(u,h,v,w,H,d,c,a=0)=>form('box',u,h,v,w,H,d,c,0,a)
  const disc=(u,h,v,w,d,c)=>form('rod',u,h,v,w,d,w,c,Math.PI/2)
  const dot=(u,h,v,d,c)=>form('bead',u,h,v,d,d,d,c)
  const title=(text,u,h,v,w,H,bg,fg)=>label(text,x-u,y+h,z-v,v>0?Math.PI:0,w,H,bg,fg)
  solid(stop.name,x-1.505,x+1.505,z-.626,z+.626,y,y+2.61)

  // Two stock faces with cord ties and brass snaps on the individual boxes.
  block(0,.056,0,2.81,.112,1.08,ink)
  block(0,.114,0,2.962,.037,1.187,brass)
  block(0,.36,0,2.934,.464,.317,blue)
  for(const s of [-1,1]){
    block(1.453*s,.361,0,.052,.465,1.168,jade)
    packs.forEach((id,i)=>{
      const u=(i-3)*.408
      block(u,.362,s*.354,.386,.446,.415,id==='kit'?rust:id==='cape'?blue:jade)
      block(u,.361,s*.564,.372,.389,.007,id==='kit'?ivory:ink)
      block(u,.561,s*.563,.106,.049,.009,brass)
      dot(u,.56,s*.571,.028,ink)
    })
    block(0,.648,s*.601,2.933,.127,.024,ink)
    for(let i=0;i<6;i++){
      const u=(.774+.111*i)*s
      for(const f of [-1,1])block(u,.648,f*.616,.028,.077,.012,i%2?aqua:copper,-.56*s)
    }
  }
  block(0,.646,0,2.963,.121,1.187,blue)
  block(0,.719,0,3,.033,1.232,brass)
  block(0,.748,0,2.944,.027,1.205,jade)
  title('E   •   CHANGE PATTERN',0,.649,.616,1.387,.123,ink,ivory)
  title('ORBIT LOOM',0,.649,-.616,1.011,.124,ink,ivory)

  // The round back plate carries the full-scale pattern sheet.
  disc(0,axis,0,1.642,.205,blue)
  disc(0,axis,-.102,1.577,.031,brass)
  disc(0,axis,-.122,1.516,.014,ink)
  block(0,axis,-.136,1.025,1.025,.02,brass)
  for(const s of [-1,1]){
    const u=s*1.137
    // Each arch holds a card and a pair of enamel bobbins.
    disc(u,1.834,0,.674,.226,copper)
    block(u,1.295,0,.674,1.078,.225,copper)
    for(const f of [-1,1]){
      disc(u,1.834,.114*f,.644,.025,ink)
      block(u,1.295,.114*f,.644,1.078,.024,ink)
      dot(u,1.996,.129*f,.099,brass)
      form('gem',u,1.996,.183*f,.067,.093,.059,aqua)
      for(const k of [-1,1])dot(u+k*.125,1.978,.126*f,.041,ivory)
      const kit=s<0&&f>0
      block(u,kit?1.513:1.506,.135*f,.563,kit?.564:.697,.018,kit?copper:brass)
      for(const k of [-1,1]){
        const p=u+k*.139,h=k===s?.318:.25
        const bobbin=(dy,r,H,c)=>form('rod',p,.762+dy,.329*f,r,H,r,c)
        bobbin(h/2,.192,h,k===1?blue:rust)
        for(let i=1;i<=8;i++)bobbin(i*h/9,.206,h/10,k===1?violet:copper)
        for(const end of [.018,h-.018])bobbin(end,.248,.035,brass)
        bobbin(h+.016,.112,.032,ink)
        dot(p,.794+h,.329*f,.067,k===s?aqua:ivory)
      }
    }
    block(.54*s,.829,0,.262,.135,.39,ink)
    block(.482*s,.954,0,.097,.332,.162,brass,-s*.448)
  }
  const crown=2.49
  block(0,2.348,0,.459,.177,.179,ink)
  block(0,crown,0,1.234,.209,.193,copper)
  for(const s of [-1,1]){
    block(0,crown,.104*s,1.19,.174,.02,ink)
    title('ORBIT LOOM',0,crown,s*.118,.994,.169,ink,ivory)
    for(const k of [-1,1])form('gem',k*.544,crown,.116*s,.083,.123,.053,aqua)
  }
}

export default {prints,build,stop,view,brief}
