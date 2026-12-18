import {buildToy,writeToy} from '../build-toy.mjs'
export async function page(film=false){
  if(film)return buildToy({base:import.meta.url,entry:'spot.js',template:'spot.html'})
  return buildToy({base:import.meta.url,tokens:{'@@PRINT@@':'prints/vendors/dipper.webp'}})
}
await writeToy(import.meta.url,()=>page(process.argv[3]==='--film'))
