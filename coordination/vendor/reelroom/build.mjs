import {readFileSync} from 'node:fs'
import {buildToy,writeToy} from '../build-toy.mjs'
export async function page(){
  const skin=readFileSync(new URL('../../../art-source/shelf-atlas/display-lab/floor/reelroom.css',import.meta.url),'utf8')
  const html=await buildToy({base:import.meta.url,assets:[
    'prints/vendors/reelroom/windows.webp','prints/vendors/reelroom/textiles.webp'
  ]})
  return html.replace('/*ROOM*/',()=>skin)
}
await writeToy(import.meta.url,page)
