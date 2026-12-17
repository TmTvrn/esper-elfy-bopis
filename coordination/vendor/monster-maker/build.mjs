import {buildToy,writeToy} from '../build-toy.mjs'

export const page=()=>buildToy({
  base:import.meta.url,
  assets:['prints/vendors/monster-maker.webp']
})

await writeToy(import.meta.url,page)
