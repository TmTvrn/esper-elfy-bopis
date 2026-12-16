import { boltCrew } from './bolt.js'
// Put the same products at cart height, on endcaps and around the demos.
// Each facing retains its source key and cropping, even on the reverse side.
import { STEP } from './levels.js'
const pi=Math.PI, tau=2*pi
const ink='#201d42', milk='#fff2c8', gold='#ffb73c', ruby='#d8334c'
const colors=[
  ['#162865','#ff6731','#5ddbec'], ['#432572','#ff70a4','#ffc051'],
  ['#054864','#20c89e','#ffd948'], ['#7c2043','#ff745f','#ffd984'],
  ['#1a244a','#00bfdf','#fea33b'], ['#362346','#8a50ce','#f3a6de'],
]
const partners=[35,36,37,38,39,46,47,46,33,34,33,34,27,28,29,29,30,40,43,38,31,25,47,34]
const byType={
  peg:[1,4,8,11,25,35,37,38], open:[3,5,17,22,26,30,31,39],
  soft:[18,40,41,42,43], jewel:[6,7,19,23,46,47], game:[9,10,12,24,33,34],
  stack:[13,14,27,28,44,45]
}
export const styleFor = n=>Object.keys(byType).find(k=>byType[k].includes(+n))||'kit'
export const palette = n=>colors[(+n*5+Math.floor(n/4))%colors.length]
const caps=['MOTOR POOL','CLOUD RACERS','BRICKWORKS','LOOPWORKS','LITTLE INVENTORS','TUMBLE YARD','BUBBLEFORM','WIND-UP WONDERS',
  'BIT PARADE','POCKET PIXELS','HERO HALL','TINY TITANS','ADVENTURE CLUB','VINYL VAULT','ODD SQUAD','CUDDLE CORNER',
  'FLUFF PARADE','SOFT FRIENDS','POCKET PALS','GAME NIGHT','PUZZLE PALACE','DRESS CIRCLE','LITTLE HOMES']
const brand=n=>n===22?'BOLT CREW':n===17?'NOISE PARADE':caps[(partners[n-1]||n)-25]
const img=p=>p.img && !p.img.endsWith('039-02.png')

export function dressFloor(bays, exhibits, solid, cases, art) {
  const extras=[], details=[], stations=[]
  const find=n=>bays.find(b=>+b.id===n)
  const bank=new Map(bays.map(b=>[+b.id,b.prims.filter(img)]))
  function fixture(n,x,z,level,ry=0,title=brand(n)){
    const y=STEP*level
    const [base,pop,trim]=palette(n), type=styleFor(n)
    const prims=[]
    const stock=bank.get(partners[n-1]||n)
    let index=Math.floor((Math.abs(x*31)+z)*11)%stock.length
    const box=(x,y,z,w,h,d,color,ry=0)=>prims.push({kind:'box',x,y,z,w,h,d,color,ry,rx:0,rz:0})
    const label=(text,x,y,z,w,h,bg,fg=milk,ry=0)=>prims.push({kind:'label',text,x,y,z,w,h,bg,fg,ry,rx:0,rz:0})
    const face=(x,y,z,w,h,d,angle=0,kind='kit',source=stock[index++%stock.length])=>{
      const aspect=source.w/source.h
      const W=Math.min(w,(kind==='peg'?h-.083:h)*aspect), H=W/aspect
      const peg=kind==='peg', dark=n===22?ink:index%3===0?pop:base
      const behind=(off,bot,wid,ht,depth,color)=>box(x-off*Math.sin(angle),bot,z-off*Math.cos(angle),wid,ht,depth,color,angle)
      if (peg) {
        behind(.055,y+h-.055,.028,.023,.23,gold)
        behind(-.02,y+h-.07,.044,.044,.03,milk)
        behind(.064,y+h-H-.1,W+.036,H+.098,.035,dark)
      } else if (kind==='open'||kind==='jewel') {
        behind(d*.8,y,w,h-.014,d*.4,dark)
        behind(-.015,y,w,.056,.06,trim)
        const off=(w-.034)*.5
        for (const sign of [-1,1]) box(x+Math.cos(angle)*off*sign-.5*d*Math.sin(angle),y,z-Math.sin(angle)*off*sign-.5*d*Math.cos(angle),.034,kind==='open'?h*.51:h,d,pop,angle)
      }
      const depth=peg?.025:d
      prims.push({...source,kind:'pack',x:x-depth/2*Math.sin(angle),y:peg?y+h-H-.094:y+.012,
        z:z-depth/2*Math.cos(angle),w:W,h:H,d:depth,ry:angle,rx:0,rz:0,face:'front',back:false,bill:0,mounted:true,side:dark})
    }
    // Reorient a short retail run to become a flank or an endcap.
    function run(x,z,width,angle,rows,step,kind=type,start=.18) {
      const at=prims.length
      const ht=rows*step+start
      box(0,0,-.24,width,start,.52,base)
      box(0,start,-.465,width,ht-start,.075,base)
      for(let i=0;i<rows;i++) {
        const bottom=start+i*step
        const mode=i===0&&rows>2?'stack':kind
        const columns=Math.max(1,Math.floor(width/(mode==='stack'?1.08:mode==='peg'?.36:mode==='jewel'?.54:.71)))
        const dx=(width-.07)/columns
        box(0,bottom,-.215,width,.052,.49,milk)
        box(0,bottom,.034,width,.05,.021,i%2?pop:trim)
        for(let j=0;j<columns;j++) {
          const u=(j+.5-columns*.5)*dx
          if(mode==='stack' && j%3===0){
            for(let k=0;k<3;k++) box(u,bottom+.054+.072*k,-.22,dx*.92,.068,.41,[pop,milk,base][k])
            face(u,bottom+.267,-.02,dx*.95,step-.301,.22)
          } else face(u,bottom+.05,-.015,dx*.92,step-(mode==='peg'?.16:.08),.27,0,mode)
        }
      }
      box(0,ht,-.22,width+.035,.063,.54,pop)
      const c=Math.cos(angle),s=Math.sin(angle)
      for(let i=at;i<prims.length;i++){
        const p=prims[i],a=p.x
        p.x=x+a*c+p.z*s; p.z=z-a*s+p.z*c; p.ry+=angle
      }
      return ht+.063
    }
    extras.push({id:find(n).id,title,prims,x,y,z,level,ry,wrap:true})
    return {box,label,face,run,base,pop,trim,type,stock}
  }

  const prints=new Map([...bank.values()].flat().filter(p=>p.source).map(p=>[p.source,p]))
  const source=id=>prints.get(id)
  boltCrew({fixture,solid,details,source})
  // From 003, keep synths with the keyboard and the mechanical orchestra
  // with the glass case. Repeat the front-facing packs at hand height.
  for(const sign of [-1,1]) {
    const {face}=fixture(17,sign*5.3,31.2,0,pi,'Noise Parade')
    const rows=sign>0?[[1,2,3,1,2],[4,5,6,4],[7,1,3,7,1]]:[[8,8,9,8]]
    rows.forEach((row,j)=>row.forEach((id,i)=>{
      const dx=3.08/row.length
      face((i+.5-row.length/2)*dx,.263+j*.66,0,dx-.02,sign>0?.54:.667,.24,0,'kit',source('003-0'+id))
    }))
  }
  const games=['045-02','045-03','045-04','058-09','050-07','050-06','045-01','045-11','045-09','050-05','058-03','045-10'].map(source)
  for(const side of [-1,1]){
    const x0=side*5
    const {face}=fixture(10,x0,31,1,0,'Video Games')
    for(const [x,y,z,ry,w,h,i] of cases)if(Math.sign(x)===side){
      const p=games[i%games.length]
      face(x-x0,y-STEP-h*.5-.012,z-31,w,h,.01,ry,'kit',{...p,w,h})
    }
  }

  // Appearance and collision are built separately. Collect the exact
  // prints needed by each sculpted display during its collision pass.
  const arrangements=new Map()
  for(const [id,x,y,z,ry,w,h] of art){
    const scene=id.slice(0,3)
    if(!arrangements.has(scene)){
      const [num,title]=({'025':[41,'Soft Studio'],'035':[31,'Bubbleform'],'007':[28,'Loopworks'],'047':[44,'Game Night']})[scene]
      const level=Math.floor(y/STEP)
      const {face}=fixture(num,x,z,level,0,title)
      arrangements.set(scene,{x,z,level,face})
    }
    const b=arrangements.get(scene), p=source(id)
    if(!p)throw Error('No print for '+id)
    b.face(x-b.x,y-b.level*STEP-h*.5-.012,z-b.z,w,h,.012,ry,'kit',{...p,w,h})
  }

  // Deep bays back onto shorter stock, carrying flat games in stacks,
  // thin cards on pegs and wide open-front trays. Match each end to its aisle.
  for(const b of bays){
    const n=+b.id, h=b.rear, {box,label,run,base,pop,trim,type}=fixture(n,b.x,b.z,b.level,b.ry,b.title)
    box(0,.12,-h-.04,6.09,2.68,.08,base)
    if(!b.wall){
      const top=run(0,-b.back,5.98,pi,4,.56)
      label(brand(n),0,top+.015,-b.back+.04,5.91,.33,base,trim,pi)
      box(0,top,-b.back+.12,6,.37,.14,base)
    }
    for (const sign of [-1,1]) {
      const width=Math.min(2.02,h+.52), z=-width*.5+.35
      const top=run(sign*3.28,z,width,sign*pi/2,3,.58,type)
      for(const p of [0,1]){
        const text=p?brand(n):b.id+'  ✦'
        const y=top+.035+p*.4
        box(sign*3.1,y,z,.33,.4,width,p?base:pop)
        label(text,sign*3.27,y+.02,z,width-.04,.35,p?base:pop,p?milk:ink,sign*pi/2)
      }
    }
    if(n===25){
      box(0,2.85,.035,5.97,.44,.36,base)
      label('25     ✦     MOTOR POOL',0,2.875,.226,3.88,.381,base,milk)
      for(const k of [-1,1])for(let j=0;j<5;j++)for(let i=0;i<2;i++)
        box(k*(2.035+.19*j),2.868+i*.199,.223,.19,.199,.024,(j+i)%2?ink:milk)
      continue
    }
    // Offset aisle pennants, deliberately leaving the air between displays open.
    const sign=n%2?1:-1, sx=sign*2.28
    const high=b.level===2?4.4:3.95
    box(sx,2.6,-.18,.066,high-2.53,.066,gold)
    for(const dir of [0,pi]) {
      label(b.id,sx,high-.75,-.18+.066*Math.cos(dir),.89,.74,pop,milk,dir)
      label(b.title.toUpperCase(),0,2.96,-.12+.069*Math.cos(dir),3.54,.44,base,milk,dir)
    }
    box(sx,high-.79,-.18,.97,.87,.12,gold)
    box(0,2.89,-.12,3.61,.53,.124,pop)
    for (const x of [-1.5,1.5]) box(x,2.48,-.12,.057,.51,.052,trim)
  }

  // Eight-sided islands. The enlarged wind-up demo turns on top of the
  // actual product, with larger packs on the bottom tier and small ones above.
  for(const e of exhibits) {
    const {x,y,z,level,department:n}=e
    const lobby=Math.abs(x)<7
    const r=lobby?1.39:1.53, rows=lobby?2:3, step=lobby?.52:.475
    const {face,base,pop,trim,label}=fixture(n,x,z,level)
    const deck=.18+rows*step
    e.deck=deck+.095; e.size=lobby?1.74:2.04
    const curated={
      claw:['023-01','023-02','023-03','023-04','023-05'],
      drums:['003-01','003-04','003-08','003-10','003-11'],
      compact:['044-05','044-06','044-10','044-11','044-12'],
      rail:['046-01','046-02','046-03','046-04','046-05'],
      hatch:['014-01','014-02','014-03','014-04','014-05'],
      crayons:['022-01','022-02','022-03','022-04','022-05'],
    }[e.name]?.map(source).filter(Boolean)
    const pool=curated?.length?curated:bank.get(n)
    const sign=({rail:'CLOUD RACERS',hatch:'HATCHWOOD',crayons:'PRINT STUDIO',claw:'BOLT CREW',drums:'NOISE PARADE'})[e.name]||brand(n)
    for(let j=0;j<8;j++){
      const a=j*pi/4, sn=Math.sin(a),cs=Math.cos(a)
      for(let row=0;row<rows;row++){
        const count=row===0?2:3
        const width=2*r*Math.tan(pi/8)/count
        for(let t=0;t<count;t++) {
          const X=(t+.5-count/2)*width
          face(X*cs+(r-.062)*sn,.24+row*step,(r-.062)*cs-X*sn,width*.92,step-.072,.2,a,'kit',pool[(j*3+row*7+t)%pool.length])
        }
      }
      if(!(j%2))label(sign,r*sn,deck-.045,r*cs,r*.78,.18,base,milk,a)
    }
    // Approximate a circular collision hull with three overlapping rectangles.
    for(const [u,v] of [[1,.45],[.8,.8],[.45,1]])solid(e.name,x-u*r,x+u*r,z-v*r,z+v*r,y,y+deck)
    stations.push({x,y,z,r,level})
    details.push(({put,ball})=>{
      const disk=(a,w,h,c)=>put('rod',x,y+a,z,w*2,h,w*2,c)
      disk(.11,r,.21,base)
      disk(deck/2,r-.35,deck,base)
      for(let j=0;j<=rows;j++){
        disk(.18+j*step,r+.04,.092,j%2?pop:trim)
        disk(.217+j*step,r+.053,.023,milk)
      }
      disk(deck+.057,r-.06,.079,base)
      for(let k=0;k<24;k++)ball(x+(r-.105)*Math.cos(k*tau/24),y+deck+.11,z+(r-.105)*Math.sin(k*tau/24),.064,'#fff6aa')
    })
  }

  // Long stocked runs at the room edges form the far side of each aisle.
  for (const l of [0,1,2]) {
    for (const side of [-1,1]) {
      const row=bays.filter(b=>b.level===l&&Math.sign(b.x)===side&&Math.abs(b.x)>18)
      const staff=l===0&&side<0
      const end=staff?38.74:45
      const fixed=row.filter(b=>b.wall).sort((a,b)=>a.z-b.z)
      let start=staff?6.69:.54
      // Cut each run to the space remaining between deep wall fixtures.
      // The two crew doors must stay clear, including their approaches.
      for(const next of [...fixed,{z:end+3.4}]){
        const length=next.z-3.4-start
        if(length>1.2){
          const count=Math.ceil(length/6.54), width=length/count
          for(let j=0;j<count;j++){
            const z=start+(j+.5)*width
            const nearest=row.filter(b=>!b.wall).sort((a,b)=>Math.abs(a.z-z)-Math.abs(b.z-z))[0]
            const n=!l && Math.abs(z-20.15)<width/2 ? side>0?28:31 : +nearest.id
            const {run,base,trim,label}=fixture(n,side*28.84,z,l,-side*pi/2,find(n).title)
            const top=run(0,0,width-.08,0,5,.64)
            label(brand(n),0,top,-.22,width-.14,.61,base,trim)
          }
          solid('Backstock',side>0?28.8:-29.87,side>0?29.87:-28.8,start,start+length,l*STEP,l*STEP+3.99)
        }
        start=next.z+3.4
      }
    }
    for(let j=-4;j<=4;j++){
      if(!l&&!j)continue
      const x=j*6.4, n=[[29,29,15,28,27,27,14,3,13],[11,20,20,39,5,4,38,2,37],[8,7,47,45,23,19,44,42,43]][l][j+4]
      const {run,label,base,trim}=fixture(n,x,45.19,l,pi)
      run(0,0,6.24,0,4,.69)
      label(brand(n),0,3,-.27,6.18,.57,base,trim)
      solid('Rear shelf',x-3.12,x+3.12,45.15,46,l*STEP,l*STEP+3.6)
    }
  }
  return {extras,stations,decorate:kit=>details.forEach(fn=>fn(kit))}
}
