import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {bottles,shelves} from '../floor/cooler-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {coffeePaper,riotPaper,milkTags}=await import('../floor/counter-paper.js')
hooks.deregister()
const coffee=coffeePaper(.859,2.013,.247),liner=riotPaper(),milk=milkTags(bottles)
function near(a,b){assert.ok(Math.abs(a-b)<1e-5,a+' versus '+b)}

test('the three counters share a sheet and all UVs stay in their printed regions',()=>{
  for(const [mesh,left,top,right,bottom] of [[coffee,0,0,512,512],[liner,0,512,1024,1024],[milk,512,0,1024,256]]){
    assert.equal(mesh.material,coffee.material)
    const {uv,position}=mesh.geometry.attributes
    assert.equal(uv.count,position.count)
    for(let i=0;i<uv.count;i++){
      const x=1024*uv.getX(i),y=1024*(1-uv.getY(i))
      assert.ok(x>left&&x<right&&y>top&&y<bottom)
    }
  }
})
test('the outer coaster clears the turned foot and the printed surface follows the pour',()=>{
  const {position:p}=coffee.geometry.attributes
  assert.equal(p.count,8*160)
  for(let i=0;i<160;i++){
    near(p.getY(i),1.0688)
    near(Math.hypot(p.getX(i),p.getZ(i)-.859),[.28,.354,.354,.28][i%4])
    const j=160+i
    near(p.getY(j),2.011+(.859-p.getZ(j))*Math.tan(.247))
  }
  for(let i=0;i<6;i++){
    const j=(2+i)*160
    near(p.getX(j),1.507+.42*(Math.floor(i/2)-1))
    near(p.getY(j),i%2?1.236:1.063)
    near(p.getZ(j),i%2?.576:1.058)
  }
})
test('both tray liners wrap continuously over the front lip',()=>{
  const {position:p,uv}=liner.geometry.attributes
  assert.equal(p.count,16)
  for(const i of [0,8])for(const j of [i,i+1]){
    const k=j===i?i+7:i+6
    for(const v of [p,uv]){
      near(v.getX(j),v.getX(k))
      near(v.getY(j),v.getY(k))
    }
    near(p.getZ(k),1.422)
    near(p.getZ(j),p.getZ(k))
    near(p.getY(k),.997)
  }
})
test('each Prismmilk stop matches its tag and clears the bottles and next shelf',()=>{
  const {position:p,uv}=milk.geometry.attributes
  const flavors=bottles.filter(b=>b.kind==='milk')
  assert.equal(flavors.length,4)
  assert.equal(p.count,32)
  for(const [i,b] of flavors.entries()){
    const j=i*8
    near((p.getX(j+4)+p.getX(j+5))/2,b.u)
    for(let k=j;k<j+4;k++){
      assert.ok(Math.abs(p.getX(k))>.193)
      near(uv.getX(k),uv.getX(k+4))
      near(uv.getY(k),uv.getY(k+4))
      assert.ok(Math.floor((1024*uv.getX(k)-512)/128)===i)
      assert.ok(p.getZ(k+4)<.524-b.w/2)
      assert.ok(p.getY(k+4)>b.base&&p.getY(k+4)<shelves[1])
    }
  }
})
