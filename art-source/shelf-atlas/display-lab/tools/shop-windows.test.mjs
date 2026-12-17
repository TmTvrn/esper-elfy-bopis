import test from 'node:test'
import assert from 'node:assert/strict'
import { windows } from '../floor/show-windows.js'
import { tour } from '../floor/tour.js'
import { stacks, cabinet } from '../floor/stacks.js'
import { STOCK } from '../catalog/catalog.js'
import { casting } from './casting.mjs'

test('every department has its own front display, figure and approach',()=>{
  const sites=new Set(casting().flatMap(row=>row.sites.map(site=>site.key)))
  assert.deepEqual(windows.map(([id])=>id),Array.from({length:47},(_,i)=>i+1))
  for(const [id,name,pin] of windows){
    const key='front'+id,shot=tour.find(s=>s.key===key)
    assert.equal(shot.name,name)
    assert.equal(shot.ref,pin)
    assert.ok(sites.has(key),name)
  }
})

test('every catalog package stays on the rack in print order with a ticket and its original aspect',()=>{
  const seen=new Set()
  for(const s of stacks){
    const {prims,opening:o}=cabinet(s)
    const faces=prims.filter(p=>p.source),tickets=prims.filter(p=>p.kind==='label')
    assert.deepEqual(faces.filter(p=>!p.duplicate).map(p=>p.source),s.items.map(p=>p.id),s.title)
    assert.equal(tickets.length,s.items.length,s.title)
    let i=-1
    for(const p of faces){
      if(!p.duplicate)i++
      const ticket=tickets[i],item=s.items[i]
      seen.add(item.id)
      assert.equal(p.source,item.id)
      assert.equal(p.title,item.title)
      assert.ok(ticket.text.length && Math.abs(p.x-ticket.x)<ticket.w/2 && p.y>ticket.y,p.source)
      assert.ok(Math.abs(p.w/p.h-item.crop[2]/item.crop[3])<1e-6,p.source)
      assert.ok(Math.abs(p.x-o.x)>=(p.w+o.w)/2-1e-6 ||
        p.y>=o.y+o.h-1e-6 || p.y+p.h<=o.y+1e-6,'Overlaps display '+p.source)
      assert.deepEqual(p.crop,[192*(i%8)+4,192*Math.floor(i/8)+4,184,184])
    }
  }
  assert.deepEqual(seen,new Set(STOCK.map(p=>p.id)))
})
