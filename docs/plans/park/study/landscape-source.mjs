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
const three='game/node_modules/three/'
const path=name=>fileURLToPath(new URL(name,root))
const revision='8029539fa56d9bd58aef74bbbc0990b23b4e508a'

function valley(exportPath){
  const source=exportPath?readFileSync(exportPath,'utf8')
    :execFileSync('git',['show',revision+':'+floor+'surroundings.js'],{cwd:root,encoding:'utf8'})
  assert.equal(createHash('sha256').update(source).digest('hex'),
    'b310bee6eab7d8910fb4fea8c47fa8870060b4c813dc85489b0012d6ab17962e',
    'Pass the original surroundings.js from '+revision+' to landscapeSource()')
  return source.replace('const orbit={x:80,z:-22,r:30}','const orbit={x:34,z:-68,r:18}')
    // Close the lowest cone. Looking uphill reveals the open underside
    // even after the study-only trunk extension in landscape.mjs.
    .replace('new ConeGeometry(1,1.1,7,1,true)','new ConeGeometry(1,1.1,7,1,false)')
    .replace("['pop',8.4*k,-38.8,.95,-.06]","['pop',k===1?14.4:-8.4,-38.8,.95,-.06]")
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
