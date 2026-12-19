import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
const require=createRequire('/opt/node-tools/')
const acorn=require('/opt/node-tools/node_modules/acorn')
const walk=require('/opt/node-tools/node_modules/acorn-walk')
const root=process.argv[2]
const E=JSON.parse(fs.readFileSync('edges.json'))
const files=Object.keys(E).filter(f=>/^(game\/src|art-source\/shelf-atlas\/display-lab\/(floor|lab)\/)/.test(f))
let total=0
for(const f of files){
  const src=fs.readFileSync(path.join(root,f),'utf8')
  const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module',locations:true})
  const decl=new Map()
  const exported=new Set()
  for(const n of ast.body){
    let d=n
    if(n.type==='ExportNamedDeclaration'){for(const s of n.specifiers)exported.add(s.local.name);if(!n.declaration)continue;d=n.declaration;var isExp=true}else isExp=false
    if(n.type==='ExportDefaultDeclaration')continue
    if(d.type==='FunctionDeclaration'||d.type==='ClassDeclaration'){if(!isExp)decl.set(d.id.name,d.loc.start.line)}
    if(d.type==='VariableDeclaration'&&!isExp)for(const v of d.declarations)if(v.id.type==='Identifier')decl.set(v.id.name,v.loc.start.line)
  }
  const refs={}
  walk.fullAncestor(ast,(n,_s,anc)=>{if(n.type!=='Identifier')return;const p=anc[anc.length-2]
    if(p&&p.type==='MemberExpression'&&p.property===n&&!p.computed)return
    if(p&&p.type==='Property'&&p.key===n&&!p.computed&&!p.shorthand)return
    if(p&&(p.type==='MethodDefinition'||p.type==='PropertyDefinition')&&p.key===n)return
    refs[n.name]=(refs[n.name]||0)+1})
  for(const [name,line] of decl){if(exported.has(name))continue;if((refs[name]||0)<=1){total++;console.log(f.replace('art-source/shelf-atlas/display-lab/','DL/')+':'+line,name)}}
}
console.error('total',total)
