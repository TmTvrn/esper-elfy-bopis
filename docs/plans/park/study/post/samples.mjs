import {T,V,Facets,sin,cos,PI,warm,gold,cream,mix} from '../facets.mjs'

// Non-stocked appearance studies. The brief number is the design ledger's
// placeholder, deliberately never a purchasable product ID.
export const samples={
 '04':{name:'Fanfold',art:0,kind:'Accordion wafers',note:'The fan opens along the concertina fold. Pull one caramel leaf at a time.'},
 '05':{name:'Cratercake',art:1,kind:'Violet lava cake',note:'Lift the little crater on the lid to find a pool of violet sugar.'},
 '14':{name:'Glimmerglass',art:2,kind:'Window chocolates',note:'Snap the dark shell along the gold seams to release one jewel.'},
 '15':{name:'Bonk!',art:3,kind:'Twin bonbons',note:'Tap the two bells together to break the blue centre open.'},
 '19':{name:'Whistlemint',art:4,kind:'Hollow mints',note:'Three wind holes in the lid echo the opening in a mint.'},
 '20':{name:'Knotpop',art:5,kind:'Braided fruit rope',note:'Open the crimped pouch and untie one continuous sugared knot.'},
}

export function makeSample({art}){
  // Millimetres. Every shape has its own closure and silhouette.
  const b=new Facets(),uv=[]
  // Negative u leaves the solid inks alone. The second sheet starts at
  // u = 2, so one indexed draw covers both sides of all six packages.
  function label(fn,cols=1,rows=1,stamp=false){
    while(uv.length<b.pos.length*2/3)uv.push(-1,-1)
    const point=(x,y)=>{
      const u=x/cols,v=y/rows
      uv.push((stamp?2:0)+(418*(art%3)+4+410*u)/1254,1-(627*Math.floor(art/3)+4+619*(1-v))/1254)
      return fn(u,v)
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      b.tri(point(i,j),point(i+1,j),point(i+1,j+1),'#ffffff',0)
      b.tri(point(i,j),point(i+1,j+1),point(i,j+1),'#ffffff',0)
    }
  }
  const front=(w,h,d,y)=>label((u,v)=>V((u-.5)*w,y+v*h,d))
  const back=(w,d,y)=>label((u,v)=>V((.5-u)*w,y+v*w*1.5,-d),1,1,true)
  const band=(w,d,y,t,c)=>b.box(0,y,0,w,t,d,c)
  if(art===0){
    band(126,62,99,198,'#ed5048')
    front(124,186,31.5,5)
    back(114,31.25,11)
    for(const s of [-1,1])for(let i=0;i<6;i++)
      b.box(63*s,99,i*9-22.5,3,194,2,i%2?cream:gold)
    for(let i=-4;i<=4;i++){
      const a=.268*i
      const edge=(t,v)=>V(64*sin(a+.26*t)*v,193+57*cos(a+.26*t)*v,5-7*Math.abs(1-2*t))
      b.skin(2,1,edge,(u,v)=>mix('#ee5025',warm,u))
    }
    band(131,66,195,6,'#f4b348')
  }
  if(art===1){
    b.drum(0,0,0,55,57,188,'#2f1e78',28)
    for(const y of [0,183])b.drum(0,y,0,58,58,5,gold,28)
    b.drum(0,188,0,58,49,12,'#ff8841',28)
    b.drum(0,200,0,49,29,16,'#f4ac3b',18)
    b.drum(0,216,0,26,20,2,'#b575ee',18)
    label((u,v)=>V(57.4*sin((u-.5)*2.25),8+170*v,57.4*cos((u-.5)*2.25)),22)
    label((u,v)=>V(-57.4*sin((u-.5)*1.89),12+163*v,-57.4*cos((u-.5)*1.89)),22,1,true)
  }
  if(art===2){
    band(139,29,108,216,'#023e38')
    for(const y of [6,210])band(141,31,y,8,gold)
    for(const x of [-68,68])b.box(x,108,15,3,212,3,'#e3aa44')
    front(132,198,15.7,9)
    back(121,14.8,17)
    b.ball(0,217,0,18,13,11,'#68ffd8',6,2)
  }
  if(art===3){
    band(128,74,96,192,'#a00b2d')
    front(126,189,37.5,1)
    back(111,37.25,13)
    const brick='#e62537'
    for(const s of [-1,1]){
      b.quad(V(-64,192,s*37),V(64,192,s*37),V(64,226,0),V(-64,226,0),brick)
      b.tri(V(s*64,192,37),V(s*64,192,-37),V(s*64,226,0),gold)
      b.ball(s*14,230,0,15,8,8,'#52eddf',9,5,.46*s)
    }
    band(132,6,228,9,gold)
  }
  if(art===4){
    band(99,39,78,156,'#b8f1de')
    for(const x of [-49,49])b.drum(x,0,0,19,19,156,'#9ddbd6',16)
    band(102,42,157,11,'#2842aa')
    for(const x of [-49,49])b.drum(x,151.5,0,21,21,11,'#345fba',16)
    for(const x of [-25,0,25])b.drum(x,162.5,0,8,8,1,'#13204e',12)
    front(98,147,20,2)
    back(92,19.8,6)
  }
  if(art===5){
    const curve=(u,v,s)=>V((u-.5)*(142-16*sin(v*PI)),201*v+12,s*(4+33*sin(PI*u)**.44*sin(v*PI)**.65))
    label((u,v)=>curve(1-u,v,-1),14,12,true)
    label((u,v)=>curve(u,v,1),14,12)
    for(const u of [0,1])b.skin(2,12,(k,v)=>curve(u,v,k*2-1),'#981049')
    for(const y of [6,219]){
      band(142,9,y,12,'#eb1565')
      for(let j=-14;j<=14;j++)b.box(j*4.8,y,5,1.2,10,1.5,'#ff68a0')
    }
  }
  while(uv.length<b.pos.length*2/3)uv.push(-1,-1)
  const m=b.mesh('Sample'),g=m.geometry
  m.material.dispose()
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  return g.scale(.001,.001,.001)
}
