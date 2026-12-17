import test from 'node:test'
import assert from 'node:assert/strict'
import {STOCK} from '../catalog/catalog.js'
import {ORIGINAL_ITEMS} from '../floor/originals.js'
import {miniatures} from '../floor/miniatures.js'
import {addGamePreview,gameSheet} from '../floor/game-shelf.js'
import {counterCards} from '../floor/counter-cards.js'
import {buildFloor} from '../floor/plan.js'
import {readFileSync} from 'node:fs'
import {assetUrl} from '../lab/api.js'
import {presentStock,addStampPreviews} from '../floor/presentation.js'
import {inspectionTarget,describePrint} from '../floor/inspect.js'
import {goal,items,scan} from '../floor/pickup-route.js'
import {address} from '../floor/department-signs.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'

const archive=buildFloor()
const source=structuredClone([archive.bays,archive.extras])
const store=presentStock(archive)
const indexed=new Map(STOCK.map(p=>[p.id,p]))
const plates=miniatures(archive.bays)
addGamePreview(plates)
addStampPreviews(plates)
const prints=new Map(archive.bays.flatMap(b=>b.prims.filter(p=>p.source).map(p=>[p.source,p])))
const changed=store.bays.filter((b,i)=>b!==archive.bays[i])
const street=changed.find(b=>b.id==='07')

test('the archive retains every price, facing and tile while live play uses the same footprint',()=>{
  assert.deepEqual([archive.bays,archive.extras],source)
  assert.deepEqual([...prints.keys()].sort(),[...indexed.keys()].sort())
  assert.deepEqual(changed.map(b=>b.id).sort(),[
    '01','02','04','05','06','07','08','09','10','11','15','17','18','19','20','22','23',
    '25','26','27','28','29','30','31','32','33','34','35','36','37','38','39',
    '40','41','42','43','44','45','46','47',
  ])
  for(const key of ['world','job','poses','accents','stations'])assert.equal(store[key],archive[key])
  assert.ok(archive.bays.find(b=>b.id==='07').prims.some(p=>p.text?.includes('Gymkhana')))
  for(const [i,e] of store.extras.entries())if(e!==archive.extras[i]){
    const original=archive.extras[i]
    if(e.title==='Little Wild'){
      for(const frame of original.prims.filter(p=>p.img&&p.z>1)){
        const parts=e.prims.filter(p=>p.z>1&&p.y>=frame.y&&p.y<frame.y+frame.h&&Math.abs(p.x-frame.x)<frame.w/2)
        assert.equal(parts.filter(p=>p.kind==='box').length,1)
        assert.equal(parts.filter(p=>p.kind==='label').length,1)
        const cards=parts.filter(p=>p.img)
        assert.equal(cards.length,frame.w>1?4:frame.source==='005-06'?2:1)
        for(const p of parts){
          assert.ok(Math.abs(p.x-frame.x)+p.w/2<=frame.w/2+1e-6)
          assert.ok(p.y+p.h<=frame.y+frame.h+1e-6&&p.z+(p.d||0)/2<1.47)
        }
      }
      continue
    }
    assert.equal(e.prims.length,original.prims.length)
    for(const [j,p] of e.prims.entries()){
      const old=original.prims[j]
      if(old===p)continue
      if(e.title==='Abyss Club'&&old.text==='CORAL HABITAT'){
        assert.deepEqual(p,{...old,text:'REEF RESEARCH'})
        continue
      }
      assert.ok(old.img&&p.img&&old.source,e.title)
      assert.ok(p.w<=old.w+1e-6&&p.h<=old.h+1e-6&&p.y>=old.y-1e-6&&p.y+p.h<=old.y+old.h+1e-6)
      for(const k of ['x','z','d','ry','rx','rz'])assert.equal(p[k],old[k])
    }
  }
  // Dropping even one collector image from the source sheet shifts the
  // sorted indices of every later photo, including other departments.
  // The live thumbnails occupy unused cells, including one below the
  // regular shelf grid. Never repack the sheets from the live list.
  const inUse=new Set(store.bays.flatMap(b=>b.prims.filter(p=>p.img).map(p=>p.img)))
  assert.ok(plates.size>inUse.size)
  for(const b of [...store.bays,...store.extras])for(const p of b.prims)if(p.img)
    assert.ok(plates.has(p.img),p.img)
})

test('each live facing points to the right crop or a separately painted package',()=>{
  const refills=store.extras.flatMap((e,i)=>e.prims.filter(p=>!archive.extras[i].prims.includes(p)))
  const original=new Set(archive.bays.flatMap(b=>b.prims))
  for(const p of [...changed.flatMap(b=>b.prims),...refills]){
    if(!p.img)continue
    if(p.gallery){
      assert.ok([44,47].includes(p.gallery))
      assert.equal(p.source,'022-08')
      assert.equal(p.w,p.h)
      assert.deepEqual(p.uv,[0,0,1,1])
      assert.equal(p.crop,undefined)
      continue
    }
    if(p.edition){
      assert.equal(p.edition,counterCards.get(p.edition.key))
      assert.equal(p.title,p.edition.title)
      assert.deepEqual(p.crop,p.edition.crop)
      assert.deepEqual(p.uv,p.edition.uv)
      continue
    }
    if(p.game){
      assert.equal(p.img,gameSheet)
      assert.equal(p.title,p.game.title)
      const panel=p.isSpine?p.game.spine:p.game.cover
      assert.deepEqual(p.uv,panel.uv)
      assert.deepEqual(p.crop,panel.crop)
      continue
    }
    // Unmodified collector photos and the untouched parts of the original
    // package shelves resolve their metadata from the original image key.
    if(!p.source&&original.has(p))continue
    const item=p.source?indexed.get(p.source):ORIGINAL_ITEMS[p.img]
    assert.ok(item,p.img)
    assert.equal(p.title,item.title)
    const [w,h]=item.crop?item.crop.slice(2):[item.w,item.h]
    assert.ok(Math.abs(p.w/(p.face==='top'?p.d:p.h)-w/h)<1e-6,p.title)
    if(p.source){
      const src=prints.get(p.source)
      assert.equal(p.img,src.img)
      assert.deepEqual(p.uv,src.uv)
      assert.deepEqual(p.crop,src.crop)
    }else{
      assert.deepEqual(p.uv,[0,0,1,1])
      assert.equal(p.crop,undefined)
    }
  }
})

test('the four plush lots have distinct products and matching shelf tickets',()=>{
  const homes=new Map()
  for(const b of changed.filter(b=>+b.id>=40&&+b.id<=43)){
    const faces=b.prims.filter(p=>p.img&&!p.duplicate),tickets=b.prims.filter(p=>p.kind==='label')
    assert.equal(faces.length,tickets.length)
    for(const [i,p] of faces.entries()){
      const id=p.source||p.img,ticket=tickets[i]
      assert.equal(homes.get(id)??b.id,b.id,p.title)
      homes.set(id,b.id)
      assert.ok(Math.abs(ticket.x-p.x)<ticket.w/2&&ticket.y<p.y)
      const short={'134-05':'Moon Buddies trio','088-13':'Space figure capsule'}
      const expected=short[p.source]??p.title.split(' · ').at(-1)
      assert.equal(ticket.text.replace('\n',' ').toLowerCase(),expected.toLowerCase())
    }
  }
  assert.ok(homes.size>=24)
  for(const f of [...store.bays,...store.extras].filter(b=>
    ['Cuddle Corner','Fluff Parade','Soft Friends','Pocket Pals'].includes(b.title))){
    for(const p of f.prims.filter(p=>p.img))assert.equal(homes.get(p.source||p.img),f.id)
  }
})

test('both reticle modes reach the repacked stock without intruding on the show windows',()=>{
  for(const b of changed.filter(b=>b.opening)){
    const {opening:o}=b,c=Math.cos(b.ry),s=Math.sin(b.ry)
    for(const p of b.prims.filter(p=>p.img)){
      assert.ok(Math.abs(p.x-o.x)>=(p.w+o.w)/2-1e-6||
        p.y>=o.y+o.h-1e-6||p.y+p.h<=o.y+1e-6,p.title)
      const aim={x:b.x+c*p.x+s*2.5,y:b.y,z:b.z-s*p.x+c*2.5,yaw:b.ry,pitch:0}
      for(const turn of [false,true])assert.equal(inspectionTarget([b],aim,p.y+p.h/2,turn)?.p,p)
    }
  }
})

test('Mini Worlds fills the steps of the tiny street and keeps the lockets and domes',()=>{
  const packs=street.prims.filter(p=>p.img),labels=street.prims.filter(p=>p.text).map(p=>p.text)
  assert.ok(packs.some(p=>p.img==='05-dolls/06-1.webp')&&packs.some(p=>p.img==='05-dolls/08-1.webp'))
  assert.ok(!packs.some(p=>/^05-dolls\/(04|05|18|36)-/.test(p.img)))
  assert.ok(!labels.some(t=>/pony|Oshare|Gymkhana|Dream Castle/i.test(t)))
  for(const s of ['Town Square','Corner Café','Neighborhood Shops','Miniature dining room','Mushroom house  $5.99','Miniature wooden houses  $5.99'])
    assert.ok(labels.some(t=>t.startsWith(s)),s)
  const shops=packs.filter(p=>p.source==='024-05')
  assert.equal(shops.filter(p=>p.kind==='card').length,2)
  assert.equal(shops.filter(p=>p.kind==='pack').length,12)
  const b=street,c=Math.cos(b.ry),s=Math.sin(b.ry)
  for(const p of packs.filter(p=>p.source))for(const eye of [.95,1.62]){
    const aim={x:b.x+c*p.x+s*3.3,y:b.y,z:b.z-s*p.x+c*3.3,yaw:b.ry,
      pitch:Math.atan2(p.y+p.h/2-eye,3.3-p.z-(p.d||0)/2)}
    // Several copies are stocked behind the front carton of each run.
    for(const turn of [false,true])assert.equal(inspectionTarget([b],aim,eye,turn)?.p.source,p.source)
  }
})

test('the theater and the capsule counter offer every advertised product at both heights',()=>{
  for(const b of store.bays.filter(b=>b.id==='18'||b.id==='19')){
    const theater=b.id==='18',original=archive.bays.find(o=>o.id===b.id)
    const packs=b.prims.filter(p=>p.img),old=original.prims.filter(p=>p.img)
    const caption=b.prims.filter(p=>p.text).map(p=>p.text).join(' ')
    assert.doesNotMatch(caption,/Furby|Ruxpin|Elmo|Hatchimals|Softies|Bear|Taggies/i)
    assert.match(caption,theater?/Starring Dusk Dragon/:/CAPSULE EXCHANGE/)
    assert.equal(packs.length,old.length)
    const ids=new Set()
    for(const [i,p] of packs.entries()){
      if(!p.source){
        assert.ok(!theater&&p===old[i]&&/^09-plush\/3[34]-1/.test(p.img))
        continue
      }
      assert.ok(p.source.startsWith(theater?'014-':'020-'))
      ids.add(p.source)
      // The two stars face the audience from separate stage marks. All
      // other fronts keep their original footprint, even tilted clips.
      const star=theater&&p.source==='014-02'&&p.kind==='pack'&&p.z>0
      const prev=star?{...old[i],x:Math.sign(old[i].x)*.21,z:.72}:old[i]
      const dx=p.x-prev.x,dz=p.z-prev.z,s=Math.sin(p.ry),c=Math.cos(p.ry)
      assert.ok(Math.abs(dx*c-dz*s)+p.w/2<=prev.w/2+1e-6)
      assert.ok(Math.abs(dx*s+dz*c)+(p.d||0)/2<=(prev.d||0)/2+1e-6)
      assert.ok(p.y>=prev.y&&p.y+p.h<=prev.y+prev.h+1e-6)
    }
    assert.equal(ids.size,theater?8:12)
    const c=Math.cos(b.ry),s=Math.sin(b.ry)
    for(const eye of [.95,1.62])for(const turn of [false,true]){
      const visible=new Set()
      for(const p of packs.filter(p=>p.source)){
        const aim={x:b.x+c*p.x+s*3.3,y:b.y,z:b.z-s*p.x+c*3.3,yaw:b.ry,
          pitch:Math.atan2(p.y+p.h/2-eye,3.3-p.z-(p.d||0)/2)}
        const hit=inspectionTarget([b],aim,eye,turn)
        if(hit?.p.source===p.source)visible.add(p.source)
      }
      assert.deepEqual(visible,ids)
    }
  }
})

test('both Dusk cartons and their full titles clear the other acts on the apron',()=>{
  const b=store.bays.find(b=>b.id==='18')
  const scenery=b.prims.filter(p=>p.kind==='box'&&p.z>0&&p.y===.225&&p.h>.3)
  const stars=scenery.filter(p=>p.color==='#462173')
  const letters=b.prims.filter(p=>p.text==='DUSK'&&p.z>0)
  assert.equal(stars.length,2)
  assert.equal(letters.length,2)
  const half=p=>(p.w*Math.abs(Math.cos(p.ry))+(p.d||0)*Math.abs(Math.sin(p.ry)))/2
  for(const p of stars){
    assert.ok(Math.abs(p.x)+half(p)<.475)
    for(const q of scenery)if(p!==q)assert.ok(Math.abs(p.x-q.x)>half(p)+half(q)+.05)
  }
  const [left,right]=letters.sort((a,b)=>a.x-b.x)
  assert.ok(right.x-half(right)-left.x-half(left)>.08)
  assert.ok(Math.abs(right.z-left.z)<.002)
})

test('the mask, garden and puppet sets use the same replacements on all visible runs',()=>{
  const live=[...store.bays,...store.extras].flatMap(b=>b.prims).filter(p=>p.img)
  const retired=/^(005-|008-01|009-08|026-0[3489]|036-(0[45679]|1[023456789]|2[02])|044-|090-04|121-0[67]|research-05-dolls-31-)/
  for(const p of live)assert.ok(!retired.test(p.source),p.source)
  function inventory(title){
    return store.extras.find(b=>b.title===title).prims.filter(p=>p.source).map(p=>p.source)
  }
  const library=inventory('Little Wild')
  assert.equal(new Set(library).size,9)
  for(const id of library)assert.match(id,/^039-(0[3-9]|10|14)$/)
  assert.ok(new Set(inventory('Palace Charms')).size>=6)
  assert.ok(inventory('Cabinet 13 • Split Grins').includes('120-03'))
  assert.ok(inventory('Cabinet 13 • Split Grins').includes('019-08'))
})

test('the live pickup cards, sights and labels agree on all three counters',()=>{
  const displays=[...store.bays,...store.extras]
  const tryMe=store.bays.find(b=>b.id==='17')
  assert.equal(tryMe.prims.filter(p=>p.source==='031-06').length,9)
  assert.equal(items[2].label,'Stadium Set')
  assert.ok(tryMe.prims.every(p=>!p.text?.includes('Dinosaur')))
  const counts={'17':9,'21':10,'30':1}
  assert.deepEqual(items.map(i=>i.key),['30','21','17'])
  for(const {key,label,source,uv,print} of items){
    const b=store.bays.find(b=>b.id===key)
    const same=p=>p.img===source&&p.uv.every((v,i)=>Math.abs(v-uv[i])<1e-6)
    assert.equal(b.prims.filter(same).length,counts[key])
    assert.equal(b.prims.filter(p=>p.text===address(b)).length,1)
    assert.ok(b.prims.some(p=>p.text?.toLowerCase().includes(label.toLowerCase())),label)
    for(const turn of [true,false]){
      const pose=goal(key)
      assert.equal(scan(pose,store.world.solids,displays,turn),key)
      const {bay,p}=inspectionTarget(displays,pose,PLAYER.eyeHeight,turn)
      assert.equal(bay,b)
      assert.ok(same(p))
      assert.ok(Math.abs(b.x+p.z+p.d/2-print.x)<.002)
      assert.ok(Math.abs(p.y+p.h/2-print.y)<.002)
      assert.ok(Math.abs(b.z-p.x-print.z)<.002)
    }
  }
})

test('Try Me holds the whole Orbit League, with supported stacks and legible price rails',()=>{
  const b=store.bays.find(b=>b.id==='17')
  const faces=b.prims.filter(p=>p.img),tags=b.prims.filter(p=>p.text)
  const league=new Set(STOCK.filter(p=>p.title.startsWith('Orbit League · ')).map(p=>p.id))
  assert.equal(league.size,13)
  assert.deepEqual(new Set(faces.map(p=>p.source)),league)
  assert.equal(faces.length,121)
  assert.doesNotMatch(tags.map(p=>p.text).join(' '),/Nerf|Minecraft|Blaster|Soaker|Crazy Bones/i)
  const stacks=faces.filter(p=>p.kind==='pack'&&Math.abs(p.x)>2)
  for(const p of stacks){
    if(p.y===.12)continue
    assert.ok(stacks.some(q=>q!==p&&Math.abs(p.y-q.y-q.h)<1e-6&&
      Math.abs(p.x-q.x)<q.w/2&&Math.abs(p.z-q.z)<q.d/2),p.title)
  }
  const ends=tags.filter(p=>Math.abs(p.x)>2)
  assert.equal(ends.length,2)
  for(const p of ends){
    assert.ok(p.h>=.08&&p.y+p.h<=.12&&p.w>=.6&&p.w<=.72)
    assert.match(p.text,/\$\d+\.99$/)
  }
  const arena=tags.find(p=>p.text==='Arena game'),price=tags.find(p=>p.text==='$14.99')
  assert.ok(arena.x+arena.w/2+.01<price.x-price.w/2)
  const board=b.prims.find(p=>p.kind==='box'&&p.x===1.4&&p.color==='#261940')
  for(const p of [arena,price]){
    assert.ok(p.h>=.08&&p.w/p.text.length>.048)
    assert.ok(Math.abs(p.x-board.x)+p.w/2<board.w/2)
    assert.ok(p.y>=board.y&&p.y+p.h<=board.y+board.h)
    assert.ok(p.z>board.z+board.d/2)
  }
  // The centre of every distinct product is a direct hit from the aisle
  // at both heights, with all neighbour cases participating in the ray.
  const displays=[...store.bays,...store.extras]
  for(const eye of [.95,PLAYER.eyeHeight])for(const turn of [false,true]){
    const hits=new Set()
    for(const p of faces){
      if(hits.has(p.source))continue
      const top=p.face==='top',d=top?0:(p.d||0)/2
      const dx=Math.sin(p.ry)*d,dz=3.3-p.z-Math.cos(p.ry)*d
      const aim={x:b.x+3.3,y:b.y,z:b.z-p.x,yaw:b.ry-Math.atan2(dx,dz),
        pitch:Math.atan2(p.y+(top?p.h:p.h/2)-eye,Math.hypot(dx,dz))}
      const hit=inspectionTarget(displays,aim,eye,turn)
      if(hit?.bay===b&&!hit.miss&&hit.p.source===p.source)hits.add(p.source)
    }
    assert.deepEqual(hits,league)
  }
})

test('the collector stands keep their cards on the hooks and packs on their supports',()=>{
  const ids=['01','02','04','05','06','08','09','11','15','17','20','22','23']
  for(const b of changed.filter(b=>ids.includes(b.id))){
    const old=archive.bays.find(o=>o.id===b.id)
    assert.equal(b.prims.length,old.prims.length)
    for(const [i,p] of b.prims.entries()){
      const src=old.prims[i]
      if(!src.img||p===src)continue
      assert.ok(p.source||p.edition||p.text==='ORBIT LEAGUE   •   STARTING SIX')
      assert.equal(p.x,src.x)
      assert.ok(p.w<=src.w+1e-6&&p.h<=src.h+1e-6&&(p.d||0)<=(src.d||0)+1e-6)
      if(b.id==='01')assert.ok(Math.abs(p.y+p.h-src.y-src.h)<1e-6)
      else assert.equal(p.y,src.y)
      if(p.img)assert.equal(p.z,src.z)
    }
    const text=b.prims.map(p=>p.text||'').join(' ')
    assert.doesNotMatch(text,/TMNT|TURTLES|Swan Lake|RAPHAEL|Mighty Beanz|Godzilla|Plush moose|Pecking chicken|N\.E\.O|Woodland Friends/i)
  }
  const figures=store.bays.find(b=>b.id==='02').prims.filter(p=>p.source==='076-01')
  assert.equal(figures.length,52)
  for(const lower of figures.filter(p=>p.y<.6||p.y===.98)){
    const upper=figures.find(p=>p.x===lower.x&&p.z===lower.z&&p.y>lower.y)
    assert.ok(Math.abs(lower.y+lower.h-upper.y)<1e-6)
  }
  const robot=store.bays.find(b=>b.id==='22'),egg=store.bays.find(b=>b.id==='23')
  assert.equal(robot.prims.filter(p=>p.source==='090-01').length,16)
  assert.ok(robot.prims.some(p=>p.source==='090-01'&&p.kind==='card'))
  assert.ok(robot.prims.some(p=>p.text===indexed.get('090-01').title))
  assert.equal(egg.prims.filter(p=>p.source==='014-04').length,12)
  assert.ok(egg.prims.some(p=>p.text===indexed.get('014-04').title))
})

test('old stock stays off the live walls, return shelves and collector plates',()=>{
  const displays=[...store.bays,...store.extras]
  const retired=/^(002-0[5-8]|003-0[257]|008-05|011-01|012-0[1-9]|015-0[37]|021-(0[6-9]|1[89])|027-07|035-1[1-6]|043-0[1-4]|050-07|060-(0[126]|10)|105-01|121-01)$/
  const photos=/^(02-figures\/0(30|36|37|39|40|43|45)|03-sofubi\/0(25|29)|05-dolls\/(35-2|02-1|32-1)|06-digital\/12-0[134]|09-plush\/(22-1|36-1|45-1)|10-archives\/32-01|pack-study\/(cutouts\/121-01|study-02\/07\/026-03))\./
  for(const b of displays)for(const p of b.prims)if(p.img){
    assert.ok(!retired.test(p.source)&&!photos.test(p.img),p.source??p.img)
    if(p.img==='03-sofubi/014.webp')assert.notEqual(p.crop[0],288)
    assert.notEqual(p.img,'08-touch/003.webp')
    if(b.title==='Fluff Parade')assert.notEqual(p.source,'025-13')
  }
  for(const d of displays)for(const p of d.prims)if(p.text)
    assert.doesNotMatch(p.text,/Coral Habitat|Machine Man Dolphin|Star and animal gift boxes/i)
  const runs=title=>displays.filter(d=>d.title===title).flatMap(b=>b.prims.filter(p=>p.source).map(p=>p.source))
  for(const id of ['031-11','031-12','031-13','031-14']){
    assert.ok(runs('Tiny Titans').includes(id))
    for(const title of ['Vinyl Vault','Robot Commander'])assert.ok(!runs(title).includes(id))
  }
  assert.ok(runs('Deep Glow').includes('002-09'))
  assert.ok(runs('Abyss Club').includes('001-04'))
  assert.ok(runs('Wreck Divers').includes('001-08'))
  assert.ok(!runs('Sky Forge').includes('002-09'))
})

test('Stamp Bar shows the two complete square Gallery portraits while preserving other source uses',()=>{
  const displays=[...store.bays,...store.extras]
  const sheets=display=>display.prims.filter(p=>p.source==='022-08')
  const wall=store.extras.find(b=>b.title==='Ink Parade'&&sheets(b).length)
  const previous=sheets(archive.extras[store.extras.indexOf(wall)])
  assert.equal(previous.length,2)
  assert.ok(previous.every(p=>p.img==='display-lab/prints/28.webp'&&!p.gallery))
  assert.equal(displays.filter(b=>b!==wall).flatMap(sheets).length,3)
  assert.ok(displays.filter(b=>b!==wall).flatMap(sheets).every(p=>p.img===previous[0].img))
  const expected=[['Thumbsquish',44],['Vitreel',47]]
  const prints=sheets(wall).sort((a,b)=>a.x-b.x)
  assert.equal(prints.length,2)
  for(const [i,p] of prints.entries()){
    const [title,number]=expected[i]
    const img='display-lab/casting/refs/'+title.toLowerCase()+'.jpg'
    assert.equal(p.img,img)
    assert.equal(readFileSync(assetUrl(img)).readUInt16BE(0),0xffd8)
    assert.equal(plates.get(img)[3],img)
    assert.deepEqual(describePrint(p),{title,kind:'Save Sparky',detail:'Gallery '+number,uv:[0,0,1,1]})
    assert.equal(p.w,.796)
    assert.equal(p.h,p.w)
    assert.ok(p.mounted&&Math.abs(p.y+p.h/2-3.228)<1e-6)
    for(const eye of [.95,PLAYER.eyeHeight])for(const turning of [false,true]){
      const aim={x:wall.x-p.x,y:wall.y,z:wall.z-3.8,yaw:wall.ry,
        pitch:Math.atan2(p.y+p.h/2-eye,3.8-p.z-p.d/2)}
      const hit=inspectionTarget(displays,aim,eye,turning)
      assert.equal(hit?.p,p)
      assert.equal(hit.miss,0)
    }
  }
})
