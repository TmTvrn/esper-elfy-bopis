import {readFileSync} from 'node:fs'
import {buildToy,writeToy} from '../build-toy.mjs'
import {files} from '../../../art-source/shelf-atlas/display-lab/floor/finders-pages.js'

export async function page(){
  const base=new URL('../../../art-source/shelf-atlas/display-lab/',import.meta.url)
  const skin=readFileSync(new URL('floor/finders.css',base),'utf8')
  const assets=files.map(k=>'prints/vendors/finders/'+k+'.webp')
  const html=await buildToy({base:import.meta.url,assets})
  return html.replace('/*PAPER*/',()=>skin)
}
await writeToy(import.meta.url,page)
