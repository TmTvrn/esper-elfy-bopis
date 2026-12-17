import assert from 'node:assert/strict'
import test from 'node:test'
import { arrival } from '../floor/arrival.js'
import { buildFloor } from '../floor/plan.js'

const {world}=buildFloor()
const ground=world.solids.filter(s=>s.minY<2.1 && s.maxY>.05)

// The whole axis-aligned corridor, including square turning space at
// each bend, must be clear. Use the actual wing and storefront solids too.
function clear(x,X,z,Z){
  const hits=ground.filter(s=>s.minX<X && s.maxX>x && s.minZ<Z && s.maxZ>z)
  assert.deepEqual(hits,[], 'Obstruction at '+[x,X,z,Z]+': '+hits.map(s=>s.area))
}
function walk(radius,...points){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i]
    assert.ok(x===X || z===Z)
    clear(Math.min(x,X)-radius,Math.max(x,X)+radius,Math.min(z,Z)-radius,Math.max(z,Z)+radius)
  }
}

test('Two-way west road opens onto the full central aisle',()=>{
  clear(-83.9,29.6,-19.6,-12.4)
  clear(-77.7,29.6,-21.6,-10)
})
test('Luna Line, accessible stalls and cart return reach the entrance',()=>{
  walk(1.7,[0,-33.6],[0,1.85])
  clear(4,8,-9.7,-4)
  clear(11.2,15.2,-9.7,-4)
  walk(1,[9.6,-8.8],[9.6,-1.62],[0,-1.62],[0,1.5])
  walk(.9,[17.5,-5.6],[17.5,-1.62],[0,-1.62])
})
test('All crew stalls reach the locker hall independently of pickup',()=>{
  walk(.92,[-48,-1.6],[-33.8,-1.6],[-33.8,5.15],[-38.4,5.15])
  walk(1,[-32.8,-9],[-32.8,-1.6],[-34.2,-1.6],[-34.2,5.15])
  walk(.8,[0,1.6],[0,-1.5],[-11,-1.5])
})
test('Rails and portal close both deck extensions',()=>{
  function edge(x,X,z,Z){
    for(let i=0;i<=400;i++){
      const u=x+(X-x)*i/400,v=z+(Z-z)*i/400
      assert.ok(ground.some(s=>s.minX<=u && s.maxX>=u && s.minZ<=v && s.maxZ>=v),'Open edge at '+[u,v])
    }
  }
  const corners=[[-50,0],[-78,0],[-78,-12],[-84,-12],[-84,-20],[-78,-20],[-78,-31],
    [-6,-31],[-6,-41],[6,-41],[6,-31],[30,-31],[30,0]]
  corners.slice(1).forEach((p,i)=>edge(corners[i][0],p[0],corners[i][1],p[1]))
})
test('West annex adds twelve painted visitor spaces and two walkways',()=>{
  const ends=[],noop=()=>{}
  arrival({solid:noop,label:noop,ball:noop,put:noop,box(x,y,z,w,h,d){
    if(w===3.88 && d===.09)ends.push([x,z])
  }})
  assert.equal(ends.length,40) // 36 standard + 4 crew, excludes pickup and access
  const annex=ends.filter(([x])=>x<-50)
  assert.equal(annex.length,12)
  for(const z of [-3.99,-27.4]){
    const row=annex.filter(([,Z])=>Math.abs(Z-z)<.001)
    assert.deepEqual(row.map(([x])=>x),[-76,-72,-68,-64,-60,-56])
  }
  walk(.9,[-76,-28.5],[0,-28.5],[0,1.5])
  walk(.9,[-76,-1.6],[-34.2,-1.6])
  // Turret trim at -28.65 narrows the existing storefront sidewalk.
  walk(.8,[-34.2,-1.6],[-31,-1.6],[-31,-3],[-26,-3],[-26,-1.6],[0,-1.6])
})
