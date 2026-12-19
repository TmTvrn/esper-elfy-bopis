import fs from 'node:fs'
import {createRequire} from 'node:module'
const require=createRequire('/opt/node-tools/')
const acorn=require('/opt/node-tools/node_modules/acorn'),walk=require('/opt/node-tools/node_modules/acorn-walk')
for(const f of process.argv.slice(2)){const src=fs.readFileSync(f,'utf8');const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module',locations:true})
 walk.full(ast,n=>{if(n.type==='AssignmentExpression'&&n.left.property?.name==='onBeforeCompile'){
   const fn=n.right;let interp=[];walk.full(fn,t=>{if(t.type==='TemplateLiteral'&&t.expressions.length)interp.push(...t.expressions.map(e=>src.slice(e.start,e.end)))})
   const ident=fn.type==='Identifier'?fn.name:null
   console.log(f+':'+n.loc.start.line,ident?'fn='+ident:'',interp.length?'INTERP '+[...new Set(interp)].slice(0,6).join(' , '):'')}})}
