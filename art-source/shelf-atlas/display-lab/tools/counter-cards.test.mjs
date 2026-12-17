import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {assetUrl} from '../lab/api.js'
import {buildFloor} from '../floor/plan.js'
import {presentStock} from '../floor/presentation.js'
import {describePrint,inspectionTarget} from '../floor/inspect.js'
import {miniatures} from '../floor/miniatures.js'
import {addGamePreview,counterSheet,games,gameSheetSize} from '../floor/game-shelf.js'
import {counterCards} from '../floor/counter-cards.js'

const archive=buildFloor()
const store=presentStock(archive)
const displays=[...store.bays,...store.extras]
const sources=[...archive.bays,...archive.extras]
const bay=id=>store.bays.find(b=>b.id===id)
const faces=b=>b.prims.filter(p=>p.edition)
const labels=b=>b.prims.filter(p=>p.text).map(p=>p.text)

test('the complete archive keeps its names while the visitor gets local products',()=>{
  const names=(groups)=>groups.flatMap(b=>b.prims.map(p=>p.text||(p.img&&describePrint(p)?.title))).filter(Boolean)
  const old=names(sources),live=names(displays)
  assert.equal(old.filter(t=>/\bRobin\b|Spider-Man/.test(t)&&t.startsWith('WGSH')).length,82)
  assert.ok(old.includes('PC mouse')&&old.includes('Spider-Man figures'))
  assert.equal(names([archive.bays.find(b=>b.id==='11')]).filter(t=>t.includes('Machine Man Dolphin')).length,14)
  const stale=/\b(Coral|Spider-Man|Robin|Superman|Joker|Husky|John Bull|PC mouse|Machine Man Dolphin)\b/i
  assert.deepEqual(live.filter(t=>stale.test(t)),[])
  assert.equal(live.filter(t=>t==='EMBER').length,8)
  assert.ok(live.some(t=>/Ember hatchling +\$29\.99/.test(t)))
  const totals=displays.map(b=>[b.id,b.title,faces(b).length]).filter(t=>t[2]).sort()
  assert.deepEqual(totals,[
    ['01','Action Figures',155],['11','Handhelds',208],['15','Crafts',30],
    ['25','Motor Pool',1],['34','Pocket Pixels',1],['36','Tiny Titans',1],
    ['05','Robot Commander',1],['10','Pocket Arcade',2],
    ['25','Motor Pool',1],['34','Pocket Pixels',1],['36','Tiny Titans',1],
  ].sort())
})

test('all illustrations occupy separate cells and keep the physical card supports',()=>{
  const tiles=miniatures(archive.bays)
  addGamePreview(tiles)
  const [,,w,thumb]=tiles.get(counterSheet)
  for(const [name,size] of [[thumb,w-2],[counterSheet,gameSheetSize]]){
    const bytes=readFileSync(assetUrl(name))
    assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X')
    for(const offset of [24,27])assert.equal(bytes.readUIntLE(offset,3)+1,size)
  }
  const seen=new Set()
  for(const [i,b] of displays.entries())for(const p of b.prims){
    if(!p.edition)continue
    assert.equal(p.img,counterSheet)
    assert.equal(p.source,undefined)
    // Some regenerated cabinets contain a different number of spacers.
    // Identify the facing by its physical slot in that department.
    const old=sources[i].prims.find(q=>q.img&&q.x===p.x&&q.y===p.y&&q.z===p.z)
    assert.ok(old,p.title)
    for(const k of ['kind','x','y','z','w','h','d','face','rx','ry','rz','bill'])assert.equal(p[k],old[k])
    const [x,y,w,h]=p.crop,s=gameSheetSize
    assert.ok(Math.abs((p.w/p.h)/(w/h)-1)<.005,p.title)
    if(seen.has(p.edition))continue
    assert.equal(counterCards.get(p.edition.key),p.edition)
    assert.deepEqual(p.uv,[x/s,1-(y+h)/s,(x+w)/s,1-y/s])
    assert.ok(x>0&&y>0&&x+w<s&&y+h<s)
    for(const {crop:[u,v,a,d]} of seen)assert.ok(x>=u+a+12||u>=x+w+12||y>=v+d+12||v>=y+h+12)
    seen.add(p.edition)
  }
  assert.equal(seen.size,28)
  assert.deepEqual(seen,new Set(counterCards.values()))
})

test('the two standees, other departments and pocket units advertise the products on their pegs',()=>{
  const figures=faces(bay('01'))
  assert.deepEqual(figures.filter(p=>p.kind==='card').map(p=>p.title),['Cinderling','Spume'])
  for(const p of figures)assert.ok(figures.some(t=>t.kind==='pack'&&t.edition===p.edition))
  for(const id of ['15','25','34','36'])for(const p of faces(bay(id)))
    assert.ok(labels(bay(id)).some(t=>t.includes(p.title)),p.title)
  const island=title=>store.extras.find(e=>e.title===title)
  assert.equal(faces(island('Robot Commander'))[0].title,'Palmscope & Rivet Warden')
  for(const copy of faces(island('Pocket Arcade')))assert.equal(copy.title,'Click puck')
  const pocket=bay('11'),units=faces(pocket)
  assert.equal(pocket.prims.filter(p=>p.img).length,units.length)
  assert.equal(units.filter(p=>p.title==='Arc Gauntlet').length,14)
  for(const p of units)assert.ok(games.includes(p.edition.game))
  const demos=units.filter(p=>p.edition.style==='demo')
  assert.equal(demos.length,6)
  for(const p of demos){
    const g=p.edition.game
    assert.ok(units.some(t=>t.edition.style==='box'&&t.edition.game===g))
    assert.ok(pocket.prims.some(t=>t.x===p.x&&t.text===g.title.toUpperCase()),g.title)
  }
  assert.doesNotMatch(labels(pocket).join(' '),/TRON|MISSILE|HAMBURGER|MACHINE MAN|JAPAN|MICROVISION/)
})

test('the Gem Gobble ticket sits on the poster stem, clear of both demo stands',()=>{
  const b=bay('11')
  const price=b.prims.find(p=>p.text==='GEM GOBBLE  $19.99')
  const stem=b.prims.find(p=>p.kind==='box'&&p.x===0&&p.w===.012&&p.y===.965)
  assert.ok(Math.abs(price.z-.002-stem.z-stem.d/2)<1e-8)
  assert.ok(price.y>=stem.y&&price.y+price.h<=stem.y+stem.h)
  for(const p of b.prims){
    if(!['pack','box'].includes(p.kind)||p===stem||p.z+p.d/2<=price.z-.002)continue
    if(p.y>price.y+price.h||p.y+p.h<price.y)continue
    assert.ok(Math.abs(p.x-price.x)>(price.w+p.w)/2)
  }
})

test('direct cart and standing sights reveal each insert with its own illustration and title',()=>{
  for(const eye of new Set([.95,1.62,PLAYER.eyeHeight]))for(const turn of [false,true]){
    for(const b of displays){
      const items=faces(b),want=new Set(items.map(p=>p.edition))
      const u=Math.cos(b.ry),v=Math.sin(b.ry)
      for(const p of items){
        if(!want.has(p.edition))continue
        // Return racks mount on the far side of the same department.
        const side=Math.cos(p.ry),z=side<0?-3:3,d=(p.d||.004)/2
        const dx=d*Math.sin(p.ry),dz=z-p.z-side*d
        const aim={x:b.x+p.x*u+z*v,y:b.y,z:b.z-p.x*v+z*u,yaw:b.ry-Math.atan2(dx,dz),
          pitch:Math.atan2(p.y+p.h/2-eye,Math.hypot(dx,dz))}
        const hit=inspectionTarget(displays,aim,eye,turn)
        if(hit?.bay!==b||hit.miss||hit.p.edition!==p.edition)continue
        const {kind,detail,title,uv}=p.edition
        assert.deepEqual(describePrint(hit.p),{kind,detail,title,uv})
        want.delete(p.edition)
      }
      assert.deepEqual([...want].map(p=>p.key),[],b.title)
    }
  }
})
