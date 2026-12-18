import {readFileSync} from 'node:fs'
import {buildToy,writeToy} from '../build-toy.mjs'

export async function page(){
  const css=readFileSync(new URL('../../../art-source/shelf-atlas/display-lab/floor/calyx.css',import.meta.url),'utf8')
  const html=await buildToy({base:import.meta.url})
  return html.replace('/*CASE*/',()=>css)
}
await writeToy(import.meta.url,page)
