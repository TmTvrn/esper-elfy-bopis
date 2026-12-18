import {buildToy,writeToy} from '../build-toy.mjs'
import {files} from '../../../art-source/shelf-atlas/display-lab/floor/riftwick-lock.js'
import {readFileSync} from 'node:fs'

export async function page(){
  const css=new URL('../../../art-source/shelf-atlas/display-lab/floor/riftwick.css',import.meta.url)
  const html=await buildToy({base:import.meta.url,assets:files.map(k=>'prints/vendors/riftwick/'+k+'.webp')})
  return html.replace('/*SKIN*/',()=>readFileSync(css,'utf8'))
}
await writeToy(import.meta.url,page)
