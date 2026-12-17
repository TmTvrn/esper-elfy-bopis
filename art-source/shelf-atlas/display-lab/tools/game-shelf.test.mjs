import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {assetUrl,BAY,canTurn} from '../lab/api.js'
import {describePrint,inspectionTarget} from '../floor/inspect.js'
import {games,gameSheet,gameSheetSize,publishers,addGamePreview,counterSheet} from '../floor/game-shelf.js'
import {miniatures} from '../floor/miniatures.js'
import {buildFloor} from '../floor/plan.js'
import {presentStock} from '../floor/presentation.js'

const archive=buildFloor()
const bay=plan=>plan.bays.find(b=>b.id==='10')
const before=structuredClone(bay(archive))
const store=presentStock(archive)
const live=bay(store)
const facings=b=>b.prims.filter(p=>p.img)
const faces=facings(live)

test('all 466 boxed games stay in place, including the demo card and flat piles',()=>{
  assert.deepEqual(bay(archive),before)
  assert.deepEqual({...live,prims:[]},{...before,prims:[]})
  assert.equal(faces.length,466)
  const source=facings(before)
  assert.equal(source.length,faces.length)
  for(const [i,p] of faces.entries()){
    const old=source[i]
    assert.match(old.img,/^06-digital\//)
    assert.equal(describePrint(old).kind,'Collector photo')
    for(const key of ['kind','x','y','z','w','h','d','ry','rx','rz','face'])assert.equal(p[key],old[key])
    assert.equal(p.img,gameSheet)
    assert.equal(p.source,undefined)
    assert.equal(p.game.key,old.img.slice(11,13))
    const [,,w,h]=p.crop
    const actual=p.w/(p.face==='top'?p.d:p.h)
    assert.ok(Math.abs((w/h)/actual-1)<.035,p.title)
    if(p.isSpine)assert.equal(canTurn(p),false)
  }
  assert.equal(faces.filter(p=>p.isSpine).length,269)
  assert.equal(faces.filter(p=>p.face==='top'&&!p.isSpine).length,6)
  assert.equal(faces.filter(p=>p.kind==='card'&&!p.bill&&p.title==='Redline').length,1)
})

test('three imprints own eleven Gallery covers and ten individually typeset spines',()=>{
  const roster=readFileSync(new URL('../casting/roster.tsv',import.meta.url),'utf8')
  const models=new Set(roster.split('\n').slice(1).map(line=>line.split('\t')[0]))
  const signs=live.prims.filter(p=>p.text).map(p=>p.text.toUpperCase())
  assert.equal(new Set(games.map(g=>g.title)).size,11)
  assert.equal(new Set(games.map(g=>g.character)).size,11)
  assert.equal(new Set(games.map(g=>g.publisher)).size,3)
  assert.ok(signs.includes('Z-PIX 64'))
  assert.ok(signs.includes('PLAY REDLINE   $59.99'))
  assert.ok(signs.includes('GLASSWAKE   $79.99'))
  const cells=[]
  for(const g of games){
    assert.ok(models.has(g.character),g.character)
    assert.equal(g.publisher,publishers[g.imprint].name)
    assert.ok(signs.includes(g.publisher.toUpperCase()))
    assert.ok(signs.some(s=>s.includes(g.title.toUpperCase())&&s.includes('$')),g.title)
    for(const panel of [g.cover,g.spine].filter(Boolean)){
      const [x,y,w,h]=panel.crop,n=gameSheetSize
      assert.ok(w>0&&h>0&&x>0&&y>0&&x+w<n&&y+h<n)
      assert.deepEqual(panel.uv,[x/n,1-(y+h)/n,(x+w)/n,1-y/n])
      for(const [u,v,a,b] of cells)assert.ok(x>=u+a+12||u>=x+w+12||y>=v+b+12||v>=y+h+12)
      cells.push(panel.crop)
    }
  }
  assert.equal(cells.length,21)
  // All the label text originated on collectors' shelves. Every price
  // still applies, but none of those releases should be advertised now.
  const tickets=signs.join(' ')
  for(const p of before.prims.filter(p=>p.text?.includes('  $')&&p.y>=.5)){
    const [title,price]=p.text.split('  $')
    assert.ok(tickets.includes('$'+price))
    assert.ok(!tickets.includes(title.toUpperCase()),title)
  }
})

test('the illuminated book, eye and demo kiosk stay inside the bay envelope',()=>{
  const start=before.prims.filter(p=>p.kind!=='label'||p.y<2).length
  const added=live.prims.slice(start)
  assert.ok(added.some(p=>p.rz&&p.y>2))
  for(const p of added){
    const c=Math.abs(Math.cos(p.rz)),s=Math.abs(Math.sin(p.rz))
    const dx=(c*p.w+s*p.h)/2,dy=(s*p.w+c*p.h)/2
    assert.ok(p.x-dx>=BAY.minX&&p.x+dx<=BAY.maxX)
    assert.ok(p.y+p.h/2-dy>=0&&p.y+p.h/2+dy<=BAY.maxY)
    assert.ok(p.z-(p.d||0)/2>=BAY.minZ&&p.z+(p.d||0)/2<=BAY.maxZ)
  }
})

test('the live game preview takes a free tile without moving archival prints',()=>{
  const tiles=miniatures(archive.bays),old=new Map(tiles)
  assert.equal(tiles.has(gameSheet),false)
  addGamePreview(tiles)
  assert.equal(tiles.size,old.size+2)
  for(const [key,tile] of old)assert.deepEqual(tiles.get(key),tile)
  const [x,y,w,preview]=tiles.get(gameSheet)
  assert.deepEqual([x,y,w],[1792,512,256])
  assert.deepEqual(tiles.get(counterSheet).slice(0,3),[1520,1888,160])
  assert.throws(()=>addGamePreview(new Map([['other',[1600,1968,80]]])),/collides/)
  assert.throws(()=>addGamePreview(new Map([['other',[x,y,w]]])),/collides/)
  for(const [key,size] of [[gameSheet,gameSheetSize],[preview,w-2]]){
    const bytes=readFileSync(assetUrl(key))
    assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X')
    for(const offset of [24,27])assert.equal(bytes.readUIntLE(offset,3)+1,size)
  }
})

test('the fixed poster and pivoting launch covers clear both frames and the stacks have edge titles',()=>{
  const promos=faces.filter(p=>p.z>.7&&p.face!=='top')
  assert.equal(promos.length,3)
  for(const p of promos){
    const limit=p.bill||(canTurn(p)?35:0)
    if(p.kind==='pack')assert.ok(limit>0,p.title)
    const pivot=p.z+(p.d||0)/2
    const dz=limit?Math.sin(limit*Math.PI/180)*p.w/2:.002
    // The entire sweep must fit, including the corners at maximum yaw.
    for(const q of live.prims.filter(t=>t.kind==='box'||t.kind==='label')){
      const c=Math.abs(Math.cos(q.rz)),s=Math.abs(Math.sin(q.rz))
      const dx=(q.w*c+q.h*s)/2,dy=(q.w*s+q.h*c)/2
      if(Math.abs(p.x-q.x)>=p.w/2+dx)continue
      if(Math.abs(p.y+p.h/2-q.y-q.h/2)>=(p.h/2+dy)-1e-8)continue
      assert.ok(Math.abs(pivot-q.z)>=dz+(q.d||.004)/2,p.title+' vs '+JSON.stringify(q))
    }
  }
  for(const p of faces.filter(t=>t.face==='top')){
    const edge=live.prims.find(t=>t.text===p.title.toUpperCase()&&t.x===p.x&&t.y>=p.y&&t.y+t.h<=p.y+p.h)
    assert.ok(edge&&edge.w<=p.w&&Math.abs(edge.z-p.z-p.d/2-.002)<1e-8)
  }
  for(const p of live.prims.filter(t=>t.text&&t.y<.3)){
    // Nearest inner plinth edge at (1.75, .70). Both stops look
    // straight down the room from 3.89 m and 4.1 m respectively.
    for(const from of [3.89,4.1])
      assert.ok((p.x+p.w/2)*(from-.70)/(from-p.z)<1.75,p.text)
  }
})

test('direct hits at cart and standing height identify all 21 panels by their front covers',()=>{
  const displays=[...store.bays,...store.extras]
  const {x,y,z,ry:yaw}=live
  for(const eye of new Set([.95,1.62,PLAYER.eyeHeight]))for(const turn of [false,true]){
    const seen=new Set()
    for(const p of faces){
      const panel=p.isSpine?p.game.spine:p.game.cover
      if(seen.has(panel))continue
      const top=p.face==='top'
      const depth=2.4-p.z-(top?0:(p.d||0)/2)
      const pitch=Math.atan2(p.y+(top?p.h:p.h/2)-eye,depth)
      const aim={x:x+2.4,y,z:z-p.x,yaw,pitch}
      const hit=inspectionTarget(displays,aim,eye,turn)
      if(hit?.p!==p||hit.miss)continue
      const {title,publisher,cover}=p.game
      assert.deepEqual(describePrint(hit.p),{title,kind:'Z-PIX 64',detail:publisher,uv:cover.uv})
      seen.add(panel)
    }
    assert.equal(seen.size,21)
  }
})
