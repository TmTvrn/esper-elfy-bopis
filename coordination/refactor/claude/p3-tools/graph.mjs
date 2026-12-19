// Import graph + reachability + unused exports. node graph.mjs <repoRoot>
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
const require=createRequire('/opt/node-tools/')
const acorn=require('/opt/node-tools/node_modules/acorn')
const walk=require('/opt/node-tools/node_modules/acorn-walk')
const root=path.resolve(process.argv[2])
const lab='art-source/shelf-atlas/display-lab/'
function list(dir,re){const out=[];if(!fs.existsSync(path.join(root,dir)))return out
  for(const e of fs.readdirSync(path.join(root,dir),{withFileTypes:true,recursive:true})){
    if(!e.isFile())continue;const full=path.join(e.parentPath??e.path,e.name);const rel=path.relative(root,full)
    if(rel.includes('node_modules'))continue;if(re.test(rel))out.push(rel)}return out}
const files=[...list('game/src',/\.js$/),...list('game/data',/\.js$/),...list('game/test',/\.js$/),...list('game/tools',/\.m?js$/),
  ...list(lab+'floor',/\.js$/),...list(lab+'lab',/\.js$/),...list(lab+'displays',/\.js$/),...list(lab+'casting',/\.js$/),
  ...list(lab+'tools',/\.m?js$/).filter(f=>!f.slice(lab.length+6).includes('/')),'tools/check-repo.mjs','game/vite.config.js'].filter(f=>fs.existsSync(path.join(root,f)))
const info={}
for(const f of files){
  const src=fs.readFileSync(path.join(root,f),'utf8');let ast
  try{ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module',allowHashBang:true})}catch(e){info[f]={err:e.message,deps:[],exports:new Set(),imports:[]};continue}
  const deps=[],imports=[],exports=new Set(),dyn=[]
  const add=(spec,kind,names)=>{if(!spec.startsWith('.')&&!spec.startsWith('/'))return
    let r=path.normalize(path.join(path.dirname(f),spec));deps.push({to:r,kind});imports.push({to:r,names,kind})}
  for(const n of ast.body){
    if(n.type==='ImportDeclaration'){const names=n.specifiers.map(s=>s.type==='ImportNamespaceSpecifier'?'*':s.type==='ImportDefaultSpecifier'?'default':s.imported.name??s.imported.value);add(n.source.value,'static',names)}
    if(n.type==='ExportAllDeclaration'){add(n.source.value,'reexport',['*']);if(n.exported)exports.add(n.exported.name)}
    if(n.type==='ExportNamedDeclaration'){
      if(n.source)add(n.source.value,'reexport',n.specifiers.map(s=>s.local.name))
      for(const s of n.specifiers)exports.add(s.exported.name??s.exported.value)
      if(n.declaration){const d=n.declaration;if(d.id)exports.add(d.id.name);if(d.declarations)for(const v of d.declarations){
        if(v.id.type==='Identifier')exports.add(v.id.name);else walk.full(v.id,x=>{if(x.type==='Identifier')exports.add(x.name)})}}}
    if(n.type==='ExportDefaultDeclaration')exports.add('default')
  }
  walk.full(ast,n=>{if(n.type==='ImportExpression'){
    if(n.source.type==='Literal')add(n.source.value,'dynamic',['*'])
    else dyn.push(src.slice(n.start,n.end))}})
  // count local identifier references per exported name (excluding declaration)
  const refs={};walk.full(ast,n=>{if(n.type==='Identifier')refs[n.name]=(refs[n.name]||0)+1})
  info[f]={deps,imports,exports,dyn,refs,lines:src.split('\n').length}
}
const has=f=>info[f]
const entries={
  'browser:game':['game/src/main.js'],
  'browser:floor':[lab+'floor/play.js'],
  'browser:lab':[lab+'lab/main.js'],
  'browser:casting':[lab+'casting/homes.js'],
  tools:files.filter(f=>/(tools\/|vite\.config)/.test(f)&&!/\.test\.m?js$/.test(f)),
  tests:files.filter(f=>/\.test\.m?js$/.test(f)),
}
function reach(starts,opt={}){const seen=new Set(),q=[...starts];while(q.length){const f=q.pop();if(seen.has(f)||!has(f))continue;seen.add(f)
  for(const d of info[f].deps){if(opt.noDynamic&&d.kind==='dynamic')continue;q.push(d.to)}}return seen}
const R={};for(const k in entries)R[k]=reach(entries[k])
const runtime=new Set([...R['browser:game'],...R['browser:floor'],...R['browser:lab'],...R['browser:casting']])
const staticOnly=new Set([...reach(['game/src/main.js'],{noDynamic:true}),...reach([lab+'floor/play.js'],{noDynamic:true})])
const out={}
out.counts=Object.fromEntries(Object.entries(R).map(([k,v])=>[k,v.size]))
out.totalFiles=files.length
out.parseErrors=Object.entries(info).filter(([f,i])=>i.err).map(([f,i])=>f+': '+i.err)
out.unresolved=[];for(const f of files)for(const d of info[f].deps)if(!has(d.to)&&!fs.existsSync(path.join(root,d.to)))out.unresolved.push(f+' -> '+d.to)
out.nonLiteralDynamic=Object.entries(info).filter(([f,i])=>i.dyn?.length).map(([f,i])=>f+': '+i.dyn.join(' | '))
out.dynamicOnly=[...runtime].filter(f=>!staticOnly.has(f)&&(f.startsWith('game/src')||f.startsWith(lab+'floor'))).sort()
const src=f=>f.startsWith('game/src')||f.startsWith(lab+'floor/')||f.startsWith(lab+'lab/')||f.startsWith(lab+'casting/')
out.unreachedRuntimeSrc=files.filter(f=>src(f)&&!runtime.has(f)&&!/\.test\./.test(f)).map(f=>({f,tools:R.tools.has(f),tests:R.tests.has(f),lines:info[f].lines,
  importers:files.filter(g=>info[g].deps.some(d=>d.to===f))})).sort((a,b)=>a.f<b.f?-1:1)
// unused exports
const used={};for(const f of files)for(const im of info[f].imports){(used[im.to]??={});for(const n of im.names){(used[im.to][n]??=new Set()).add(f)}}
// propagate re-export usage: if A re-exports {x} from B and someone imports x from A, it's counted for B already via names list. '*' wildcard handled.
out.unusedExports=[]
for(const f of files){if(!src(f)||!runtime.has(f))continue;const u=used[f]||{};if(u['*'])continue
  for(const e of info[f].exports){const by=u[e];const runtimeUsers=by?[...by].filter(g=>runtime.has(g)):[]
    if(!by||runtimeUsers.length===0)out.unusedExports.push({f,e,localRefs:(info[f].refs[e]||0)-1,onlyUsedBy:by?[...by]:[]})}}
// single-importer modules within runtime
out.singleImporter=files.filter(f=>src(f)&&runtime.has(f)).map(f=>({f,imp:files.filter(g=>runtime.has(g)&&info[g].deps.some(d=>d.to===f)),lines:info[f].lines})).filter(x=>x.imp.length===1)
out.crossSurface=[];for(const f of R['browser:floor'])if(f.startsWith('game/'))out.crossSurface.push(f)
out.gameImportsLab=[...R['browser:game']].filter(f=>f.startsWith('art-source'))
fs.writeFileSync(process.argv[3]||'/dev/stdout',JSON.stringify(out,null,1))
// also edges for later
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname),'edges.json'),JSON.stringify(Object.fromEntries(Object.entries(info).map(([f,i])=>[f,{deps:i.deps,exports:[...i.exports],lines:i.lines}]))))
