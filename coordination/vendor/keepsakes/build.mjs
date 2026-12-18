import {buildToy,writeToy} from '../build-toy.mjs'
import {readFileSync} from 'node:fs'

export async function page(){
  const css=new URL('../../../art-source/shelf-atlas/display-lab/floor/keepsake-book.css',import.meta.url)
  const html=await buildToy({base:import.meta.url,assets:['prints/vendors/keepsake-scenes.webp','prints/vendors/keepsakes.webp']})
  return html.replace('/*SKIN*/',()=>readFileSync(css,'utf8'))
}
await writeToy(import.meta.url,page)
