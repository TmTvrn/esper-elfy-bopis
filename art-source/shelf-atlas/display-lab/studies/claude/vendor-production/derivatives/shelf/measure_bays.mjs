// Measures shelf levels, pitch, depth and pack sizes for all 47 bays (read-only).
// Usage from the repository root: node art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/measure_bays.mjs > bays.tsv
const L=new URL('../../../../../floor/',import.meta.url).href
const {buildFloor}=await import(L+'plan.js')
const {styleFor}=await import(L+'stock.js')
const {bays,extras,world}=buildFloor()
const out=[]
for(const b of bays.sort((a,b)=>+a.id-+b.id)){
  const packs=b.prims.filter(p=>p.kind==='pack')
  // shelf boards: horizontal thin boxes wide
  const shelves=b.prims.filter(p=>p.kind==='box'&&p.h<=.06&&p.w>=.3&&p.d>=.3&&p.y>.1&&p.y<2.6)
  const ys=[...new Set(shelves.map(s=>+s.y.toFixed(3)))].sort((a,b)=>a-b)
  const pitch=ys.length>1?ys.slice(1).map((y,i)=>+(y-ys[i]).toFixed(3)):[]
  const depth=shelves.length?Math.max(...shelves.map(s=>s.d)):0
  const ws=packs.map(p=>p.w),hs=packs.map(p=>p.h),ds=packs.map(p=>p.d)
  const med=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[s.length>>1]:0}
  out.push({id:b.id,title:b.title,level:b.level,x:b.x,z:b.z,ry:+(b.ry/(Math.PI/2)).toFixed(0),wall:b.wall,style:styleFor(b.id),
    packs:packs.length,uniq:packs.filter(p=>!p.duplicate).length,shelfLevels:ys.length,ys:ys.join('/'),pitch:pitch.join('/'),depth:+depth.toFixed(3),
    packW:[Math.min(...ws),med(ws),Math.max(...ws)].map(v=>Math.round(v*1000)).join('/'),
    packH:[Math.min(...hs),med(hs),Math.max(...hs)].map(v=>Math.round(v*1000)).join('/'),
    packD:[Math.min(...ds),med(ds),Math.max(...ds)].map(v=>Math.round(v*1000)).join('/'),
    rear:+b.rear.toFixed(3),back:+b.back.toFixed(3)})
}
console.log(Object.keys(out[0]).join('\t'))
for(const o of out)console.log(Object.values(o).join('\t'))
