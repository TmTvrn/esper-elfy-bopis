import {buildToy,writeToy} from '../build-toy.mjs'
export async function page(){
  return buildToy({base:import.meta.url,tokens:{'@@PRINT@@':'prints/vendors/dipper.webp'}})
}
await writeToy(import.meta.url,page)
