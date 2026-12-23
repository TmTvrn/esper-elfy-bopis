// Vite-only adapter for the scene from the orbit survey. No runtime fetches.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {STEP} from '../../../../art-source/shelf-atlas/display-lab/floor/curve.js'
import {FLOOR_HALF_X} from '../../../../art-source/shelf-atlas/display-lab/floor/envelope.js'

const root=new URL('../../../../',import.meta.url)
const floor='art-source/shelf-atlas/display-lab/floor/'
const three='archive/gray-store/node_modules/three/'
const path=name=>fileURLToPath(new URL(name,root))
const revision='43e81bbe3a1ecba80241f8c546f58673c09062c7'
const digest='3d60e7df4b66b99bef75329b077dfcf4dd43781e9d5744b7fcfacc54d7d71101'
const hash=source=>createHash('sha256').update(source).digest('hex')

function valley(exportPath){
  // The mountain now carries the south bend, curb shift and joined firs.
  // Use it directly in a fresh clone, and keep the review reproducible
  // if subsequent Explore work changes the terrain.
  const file=floor+'surroundings.js'
  let source=readFileSync(exportPath||path(file),'utf8')
  if(!exportPath&&hash(source)!==digest)
    source=execFileSync('git',['show',revision+':'+file],{cwd:root,encoding:'utf8'})
  assert.equal(hash(source),digest,'Pass the original surroundings.js from '+revision+' to landscapeSource()')
  return source
}

export function landscapeSource(exportPath){
  return {
    name:'park-landscape',enforce:'pre',
    resolveId(id){
      if(id==='three')return path(three+'build/three.module.js')
      if(id.startsWith('three/addons/'))return path(three+'examples/jsm/'+id.slice('three/addons/'.length))
      if(id==='virtual:park-valley')return '\0park-valley'
      if(id==='virtual:park-kit')return path(floor+'hall.js')+'?park-kit'
    },
    load(id){
      if(id==='\0park-valley')return valley(exportPath)
      if(id!==path(floor+'hall.js')+'?park-kit')return
      // Keep the hall's original instance colours and geometry. Larger cells
      // reduce draw calls for the wider exterior view without moving parts.
      const source=readFileSync(path(floor+'hall.js'),'utf8')
      const kit=source.match(/^function kit\(scene\) \{[\s\S]*?^\}/m)?.[0]
      assert(kit?.includes('const cellSize=6'),'Review the updated hall kit before bundling')
      return `import * as T from 'three'
        const STEP=${STEP},FLOOR_HALF_X=${FLOOR_HALF_X}
        export ${kit.replace('const cellSize=6','const cellSize=24')}`
    }
  }
}
