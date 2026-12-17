import { fashionEnd } from './atomizers-feature.js'
import { buildWindow } from './show-windows.js'
import { mountEnd } from './endcaps.js'
import { rearShelf } from './rear-shelves.js'
import { mineralCase } from './mineral-case.js'
import { buildIslands } from './islands.js'
import { buildWalls, walls } from './walls.js'
import { buildPlayTables } from './play-tables.js'
import { boltCrew } from './bolt.js'
import { address, endSign, mast, palette } from './department-signs.js'
export { palette }
// Put the same products at cart height, on endcaps and around the demos.
// Each facing retains its source key and cropping, even on the reverse side.
import { STEP } from './levels.js'
const pi=Math.PI
const ink='#201d42', milk='#fff2c8', gold='#ffb73c'
const partners=[35,36,37,38,39,46,47,46,33,34,33,34,27,28,29,27,33,40,43,38,35,25,38,34]
const byType={
  peg:[1,4,8,11,25,35,37,38], open:[3,5,17,22,26,30,31,39],
  soft:[18,40,41,42,43], jewel:[6,7,19,23,46,47], game:[9,10,12,24,33,34],
  stack:[13,14,27,28,44,45]
}
export const styleFor = n=>Object.keys(byType).find(k=>byType[k].includes(+n))||'kit'
const img=p=>p.img && !p.img.endsWith('039-02.png')

export function dressFloor(bays, exhibits, solid, cases, art, accents,fitEnd) {
  const extras=[], details=[], stations=[]
  const find=n=>bays.find(b=>+b.id===n)
  const bank=new Map(bays.map(b=>[+b.id,b.prims.filter(p=>img(p)&&!p.duplicate)]))
  const prints=new Map([...bank.values()].flat().filter(p=>p.source).map(p=>[p.source,p]))
  const source=id=>prints.get(id)
  // Put hands-on sound kits by the Try Me samples and water channels by
  // Discovery Lab. Keep the ordered Canal Lock Set on its marked shelf.
  const related=new Map([
    [17,[33,34].flatMap(n=>bank.get(n).filter(p=>p.source?.startsWith('003-')))],
    [21,bank.get(30).filter(p=>p.source?.startsWith('027-')&&p.source!=='027-03')],
    // Keep the original catalogue intact. Replenish the theatre with the
    // two hatchling sets, Cuddle Corner with cloud toys and blinking stones,
    // and Hero Hall with Frostbound's field teams in place of polar animals.
    [18,bank.get(40).filter(p=>['014-07','014-08'].includes(p.source))],
    [40,bank.get(40).filter(p=>['008-02','008-03','008-04','008-05'].includes(p.source))],
    [35,bank.get(35).map(p=>p.source==='017-06'?source('017-04'):
      ['017-05','017-07'].includes(p.source)?source('017-08'):p)]
  ])
  function fixture(n,x,z,level,ry=0,title=find(n).title){
    const y=STEP*level
    const [base,pop,trim]=palette(n), type=styleFor(n)
    const prims=[]
    const stock=related.get(n)??bank.get(partners[n-1]||n)
    let index=Math.floor((Math.abs(x*31)+z)*11)%stock.length
    const box=(x,y,z,w,h,d,color,ry=0,rz=0)=>prims.push({kind:'box',x,y,z,w,h,d,color,ry,rx:0,rz})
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
    function run(x,z,width,angle,rows,step,kind=type,start=.18,depthScale=1) {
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
        p.z*=depthScale
        p.d*=depthScale
        p.x=x+a*c+p.z*s; p.z=z-a*s+p.z*c; p.ry+=angle
      }
      return ht+.063
    }
    const fixture={id:find(n).id,title,prims,x,y,z,level,ry,wrap:true}
    extras.push(fixture)
    return {box,label,face,run,base,pop,trim,type,stock,fixture}
  }

  boltCrew({fixture,solid,details,source,accents})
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
    for(const [x,y,z,ry,w,h,i,cover] of cases)if(Math.sign(x)===side){
      const p=cover??games[i%games.length]
      face(x-x0,y-STEP-h*.5-.012,z-31,w,h,.01,ry,'kit',{...p,w,h})
    }
  }

  // Appearance and collision are built separately. Collect the exact
  // prints needed by each sculpted display during its collision pass.
  const arrangements=new Map()
  for(const [id,x,y,z,ry,w,h] of art){
    const scene=id.slice(0,3)
    if(!arrangements.has(scene)){
      const [num,title]=({'025':[41,'Soft Studio'],'040':[40,'Pillow Forts'],'035':[31,'Bubbleform'],'007':[28,'Loopworks'],
        '047':[44,'Game Night'],'134':[43,'Starline'],'011':[43,'Starline']})[scene]
      const level=Math.floor(y/STEP)
      const {face}=fixture(num,x,z,level,0,title)
      arrangements.set(scene,{x,z,level,face})
    }
    const b=arrangements.get(scene), p=source(id)
    if(!p)throw Error('No print for '+id)
    b.face(x-b.x,y-b.level*STEP-h*.5-.012,z-b.z,w,h,.012,ry,'kit',{...p,w,h})
  }

  const ctx={fixture,source,solid,details,stations,accents}
  const poses=buildIslands(ctx,exhibits)
  buildWalls(ctx)
  mineralCase(ctx)
  buildPlayTables(ctx)

  // Deep bays back onto shorter stock, carrying flat games in stacks,
  // thin cards on pegs and wide open-front trays. Match each end to its aisle.
  for(const b of bays){
    const n=+b.id, h=b.rear, kit=fixture(n,b.x,b.z,b.level,b.ry,b.title)
    const {box,run,base,pop,trim,type}=kit
    box(0,.12,-h-.04,6.09,2.68,.08,base)
    if(!b.wall&&n!==40&&n!==38&&!rearShelf(ctx,b)){
      const top=run(0,-b.back,5.98,pi,4,.56)
      box(0,top,-b.back+.12,6,.122,.14,base)
      box(0,top+.122,-b.back+.12,6,.043,.139,trim)
    }
    for (const sign of [-1,1]) {
      if(mountEnd(ctx,b,sign,fitEnd,kit))continue
      const width=Math.min(2.02,h+.52), z=-width*.5+.35
      const end=fitEnd(b,sign,width,.27)
      if(!end){
        box(sign*3.057,0,z,.038,2.035,width,base)
        endSign(b,kit,sign,z,width,2.035,3.078)
        continue
      }
      if(n===6&&sign===1){
        const top=fashionEnd(kit,end,z,width)
        endSign(b,kit,sign,z,width,top,end)
        continue
      }
      const high=(n%2?1:-1)===sign
      const [rows,step]=high?(type==='peg'||type==='game'?[4,.504]:[3,.653]):
        (type==='peg'||type==='jewel'?[3,.513]:[2,.708])
      const top=run(sign*(end-.025),z,width,sign*pi/2,rows,step,type,.18,.5)
      endSign(b,kit,sign,z,width,top,end)
    }
    mast(b,kit,accents)
    buildWindow(ctx,b)
  }

  // Long stocked runs at the room edges form the far side of each aisle.
  for (const l of [0,1,2]) {
    for (const side of [-1,1]) {
      const row=bays.filter(b=>b.level===l&&Math.sign(b.x)===side&&Math.abs(b.x)>18)
      const staff=l===0&&side<0
      const end=side<0?38.74:45
      const fixed=[
        ...(staff?[{z:37.29,half:1.42}]:[]),
        ...row.filter(b=>b.wall).map(b=>({z:b.z,half:3.4})),
        ...walls.filter(w=>w.level===l&&w.side===side).map(w=>({z:w.z,half:w.width/2+.036}))
      ].sort((a,b)=>a.z-b.z)
      let start=staff?6.69:.54
      // Cut each run to the space remaining between deep wall fixtures.
      // The two crew doors must stay clear, including their approaches.
      for(const next of [...fixed,{z:end,half:0}]){
        const length=next.z-next.half-start
        if(length>1.2){
          const count=Math.ceil(length/6.54), width=length/count
          for(let j=0;j<count;j++){
            const z=start+(j+.5)*width
            const nearest=row.filter(b=>!b.wall).sort((a,b)=>Math.abs(a.z-z)-Math.abs(b.z-z))[0]
            const n=!l && Math.abs(z-20.15)<width/2 ? side>0?28:31 : +nearest.id
            const {run,base,trim,label}=fixture(n,side*28.84,z,l,-side*pi/2,find(n).title)
            const top=run(0,0,width-.08,0,5,.64)
            label(address(find(n)),0,top,-.22,width-.14,.61,base,trim)
          }
          solid('Backstock',side>0?28.8:-29.87,side>0?29.87:-28.8,start,start+length,l*STEP,l*STEP+3.99)
        }
        start=next.z+next.half
      }
    }
    for(let j=-4;j<=4;j++){
      if((!l&&!j)||walls.some(w=>!w.gallery&&!w.side&&w.level===l&&Math.abs(w.x-j*6.4)<w.width/2+3.12))continue
      const x=j*6.4, n=[[29,29,15,28,27,27,14,3,13],[11,20,20,39,5,4,38,2,37],[8,7,47,45,23,19,44,42,43]][l][j+4]
      const {run,label,base,trim}=fixture(n,x,45.19,l,pi)
      run(0,0,6.24,0,4,.69)
      label(address(find(n)),0,3,-.27,6.18,.57,base,trim)
      solid('Rear shelf',x-3.12,x+3.12,45.15,46,l*STEP,l*STEP+3.6)
    }
  }
  return {extras,stations,poses,decorate:kit=>details.forEach(fn=>fn(kit))}
}
