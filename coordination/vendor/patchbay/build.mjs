import {readFileSync} from 'node:fs'
import {buildToy,writeToy} from '../build-toy.mjs'

export async function page(){
  const css=readFileSync(new URL('../../../art-source/shelf-atlas/display-lab/floor/patchbay-loop.css',import.meta.url),'utf8')
  const assets=['studies/claude/vendor-production/derivatives/faces/gear__patchbay-mini-synth/mark.png']
  const html=await buildToy({base:import.meta.url,assets})
  return html.replace('/*PANEL*/',()=>css)
}
await writeToy(import.meta.url,page)
