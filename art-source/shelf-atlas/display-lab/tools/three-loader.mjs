// Lets Node tests import lab modules that use the bare 'three' specifier,
// which the browser resolves through the floor page importmap.
//   const hook=hookThree()
//   const T=await import('three')
//   hook.deregister()
import {registerHooks} from 'node:module'

export const repo=new URL('../../../../',import.meta.url)
export const threeDir=new URL('archive/gray-store/node_modules/three/',repo)
export const threeUrl=new URL('build/three.module.js',threeDir).href

export function hookThree(){
  return registerHooks({resolve:(id,ctx,next)=>id==='three'?{url:threeUrl,shortCircuit:true}:next(id,ctx)})
}
