// Resolve relative refs in tracked text files; report missing targets and case-only mismatches.
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'; import path from 'node:path'
const root=process.argv[2]
const files=execFileSync('git',['ls-files'],{cwd:root,maxBuffer:1<<28}).toString().split('\n').filter(Boolean)
const tracked=new Set(files)
const lower=new Map(); for(const f of files){lower.set(f.toLowerCase(),f)}
const dirs=new Set(); for(const f of files){let d=path.posix.dirname(f);while(d!=='.'){dirs.add(d);d=path.posix.dirname(d)}}
const ldirs=new Map(); for(const d of dirs) ldirs.set(d.toLowerCase(),d)
const code=/\.(m?js|cjs)$/, doc=/\.(md|html)$/
const out={case:[],missing:[]}
const pats=[[code,/(?:from|import\(|require\()\s*['"](\.\.?\/[^'"]+)['"]/g],[code,/new URL\(\s*['"`](\.\.?\/[^'"`$]+)['"`]/g],
 [doc,/\]\((?!https?:|mailto:|#|data:)([^)\s#?]+)/g],[doc,/(?:href|src)=["'](?!https?:|mailto:|#|data:|\/)([^"'#?]+)/g]]
for(const f of files){
  if(!code.test(f)&&!doc.test(f))continue
  let t; try{t=fs.readFileSync(path.join(root,f),'utf8')}catch{continue}
  if(t.startsWith('version https://git-lfs'))continue
  for(const [ft,re] of pats){ if(!ft.test(f))continue
    for(const m of t.matchAll(re)){
      let ref=m[1]; try{ref=decodeURIComponent(ref)}catch{}
      if(ref.includes('${')||ref.includes('*')||ref.includes('{'))continue
      let tgt=path.posix.normalize(path.posix.join(path.posix.dirname(f),ref)).replace(/\/$/,'')
      if(tgt.startsWith('..'))continue
      if(tracked.has(tgt)||dirs.has(tgt))continue
      if(fs.existsSync(path.join(root,tgt)))continue // untracked/ignored local files
      const l=tgt.toLowerCase(); const hit=lower.get(l)||ldirs.get(l)
      if(hit) out.case.push(`${f} -> ${ref} (disk: ${hit})`)
      else out.missing.push(`${f} -> ${ref}`)
    }}
}
console.log('CASE MISMATCHES',out.case.length); out.case.forEach(x=>console.log('  '+x))
console.log('MISSING',out.missing.length)
fs.writeFileSync(process.argv[3],out.missing.join('\n'))
