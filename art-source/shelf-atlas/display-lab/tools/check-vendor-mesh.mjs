// Run the receiving team's exact mesh checks before publishing a vendor GLB.
// Read only the given files, never network resources or material URIs.
import {readFileSync} from 'node:fs'
import {basename} from 'node:path'
import {pathToFileURL} from 'node:url'
import {batchMesh,checkMesh} from './batch-mesh.mjs'

// Report all the involved triangle pairs at once. Unique UVs and split
// normals must not disguise a shared geometric edge. The numbers match
// the index buffer before any renderer or artist-side mesh optimization.
export function conflicts({pos,indices}){
  const lookup=new Map()
  const weld=pos.map(p=>{
    const key=p.join(',')
    if(!lookup.has(key))lookup.set(key,lookup.size)
    return lookup.get(key)
  })
  const edges=new Map()
  for(let j=0;j<indices.length;j+=3){
    for(let k=0;k<3;k++){
      const a=indices[j+k],b=indices[j+(k+1)%3]
      const x=weld[a],y=weld[b]
      const key=x<y?x+','+y:y+','+x
      if(!edges.has(key))edges.set(key,[])
      edges.get(key).push({a,b,forward:x<y,face:j/3})
    }
  }
  const issues=[]
  for(const list of edges.values()){
    if(list.length===2&&list[0].forward!==list[1].forward)continue
    const kind=list.length===1?'open':list.length===2?'same direction':'non-manifold'
    const {a,b}=list[0]
    issues.push({kind,faces:list.map(item=>item.face),from:pos[a],to:pos[b]})
  }
  return issues
}

export function report(bytes,name){
  const mesh=batchMesh(bytes,name)
  const errors=conflicts(mesh)
  if(errors.length){
    const rows=errors.slice(0,24).map(({kind,faces,from,to})=>
      '  '+kind+' · triangles '+faces.join(', ')+' · '+from.join(' ')+' → '+to.join(' '))
    if(errors.length>rows.length)rows.push('  … and '+(errors.length-rows.length)+' more edges')
    throw Error(errors.length+' inconsistent edges\n'+rows.join('\n'))
  }
  return checkMesh(mesh)
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const files=process.argv.slice(2)
  if(!files.length){
    console.error('node tools/check-vendor-mesh.mjs model_id.glb [other_model_id.glb ...]')
    process.exitCode=2
  }
  for(const file of files){
    const name=basename(file,'.glb')
    try{
      const info=report(readFileSync(file),name)
      console.log('PASS',name,info.triangles,'triangles',info.shells,'outward shells')
    }catch(error){
      console.error('CHECK',name,error.message)
      process.exitCode=1
    }
  }
}
