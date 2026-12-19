// Type-2 clone finder: alpha-renamed, literal-normalized function bodies + name census.
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
const require=createRequire('/opt/node-tools/')
const acorn=require('/opt/node-tools/node_modules/acorn')
const walk=require('/opt/node-tools/node_modules/acorn-walk')
const root=process.argv[2]
const E=JSON.parse(fs.readFileSync(new URL('./edges.json',import.meta.url)))
const files=Object.keys(E).filter(f=>/^(game\/src|art-source\/shelf-atlas\/display-lab\/(floor|lab)\/)/.test(f))
const fns=[];const names={}
for(const f of files){
  const src=fs.readFileSync(path.join(root,f),'utf8')
  const toks=[...acorn.tokenizer(src,{ecmaVersion:'latest',sourceType:'module',locations:true})]
  const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module',locations:true})
  walk.ancestor(ast,{Function(n,anc){
    // name
    let name=n.id?.name;const p=anc[anc.length-2]
    if(!name&&p?.type==='VariableDeclarator')name=p.id.name
    if(!name&&p?.type==='Property')name=p.key.name??p.key.value
    if(name&&anc.filter(a=>a.type.includes('Function')).length===1)(names[name]??=[]).push(f+':'+n.loc.start.line)
    const body=toks.filter(t=>t.start>=n.start&&t.end<=n.end)
    if(body.length<40)return
    const map=new Map();const norm=body.map((t,i)=>{const ty=t.type.label
      if(ty==='name'){const prev=body[i-1];if(prev&&prev.type.label==='.')return '.'+t.value // keep property names
        if(!map.has(t.value))map.set(t.value,'v'+map.size);return map.get(t.value)}
      if(ty==='num')return 'N';if(ty==='string'||ty==='template')return 'S';return ty})
    fns.push({f,line:n.loc.start.line,end:n.loc.end.line,name,n:body.length,key:norm.join(' '),norm})
  }})
}
const groups={};for(const x of fns)(groups[x.key]??=[]).push(x)
const exact=Object.values(groups).filter(g=>g.length>1&&new Set(g.map(x=>x.f)).size>1).sort((a,b)=>b[0].n*b.length-a[0].n*a.length)
const s=f=>f.replace('art-source/shelf-atlas/display-lab/','DL/')
console.log('functions>=40 tokens:',fns.length,' type-2 clone groups across files:',exact.length)
for(const g of exact.slice(0,60))console.log(`${g.length}x ${g[0].n}tok`,g.map(x=>`${s(x.f)}:${x.line}${x.name?'('+x.name+')':''}`).join('  '))
// near-dup via 6-gram jaccard with LSH on minhash
const K=6,H=64,B=16,R=H/B
const seeds=[...Array(H)].map((_,i)=>(i*2654435761+97)>>>0)
function hs(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const big=fns.filter(x=>x.n>=80)
for(const x of big){const sh=new Set();for(let i=0;i+K<=x.norm.length;i++)sh.add(hs(x.norm.slice(i,i+K).join(' ')));x.sh=sh
  x.mh=seeds.map(sd=>{let m=4294967295;for(const v of sh){const y=(Math.imul(v^sd,2246822519)>>>0);if(y<m)m=y}return m})}
const pairs=new Map()
for(let b=0;b<B;b++){const bucket={};for(let i=0;i<big.length;i++){const k=big[i].mh.slice(b*R,b*R+R).join(',');(bucket[k]??=[]).push(i)}
  for(const ids of Object.values(bucket))if(ids.length>1&&ids.length<200)for(let a=0;a<ids.length;a++)for(let c=a+1;c<ids.length;c++)pairs.set(ids[a]+','+ids[c],1)}
const near=[];for(const k of pairs.keys()){const [a,c]=k.split(',').map(Number);const A=big[a],C=big[c];if(A.f===C.f||A.key===C.key)continue
  let inter=0;for(const v of A.sh)if(C.sh.has(v))inter++;const j=inter/(A.sh.size+C.sh.size-inter);if(j>=0.6)near.push({j,A,C})}
// union-find clusters
const parent=new Map();const find=x=>{while(parent.get(x)!==x){parent.set(x,parent.get(parent.get(x)));x=parent.get(x)}return x}
const id=x=>x.f+':'+x.line;for(const p of near){for(const x of [p.A,p.C])if(!parent.has(id(x)))parent.set(id(x),id(x));parent.set(find(id(p.A)),find(id(p.C)))}
const cl={};for(const k of parent.keys())(cl[find(k)]??=[]).push(k)
const byId=Object.fromEntries(big.map(x=>[id(x),x]))
const clusters=Object.values(cl).map(m=>m.map(k=>byId[k])).sort((a,b)=>b.length-a.length)
console.log('\nnear-dup (jaccard>=0.6, >=80 tok) pairs:',near.length,'clusters:',clusters.length)
for(const c of clusters.slice(0,45))console.log(`${c.length}x ~${c[0].n}tok`,c.slice(0,8).map(x=>`${s(x.f)}:${x.line}${x.name?'('+x.name+')':''}`).join('  ')+(c.length>8?' ...':''))
// name census
console.log('\nmost re-defined top-level helper names (distinct files):')
const nc=Object.entries(names).map(([k,v])=>[k,new Set(v.map(x=>x.split(':')[0])).size,v]).filter(x=>x[1]>=6).sort((a,b)=>b[1]-a[1])
for(const [k,c,v] of nc.slice(0,50))console.log(c,k,v.slice(0,4).map(s).join(' '))
fs.writeFileSync(new URL('./names.json',import.meta.url),JSON.stringify(names))
