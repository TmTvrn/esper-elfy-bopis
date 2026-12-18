import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {files,hunt,width,height,firstPage,hit} from '../floor/finders-pages.js'
import {pages} from '../floor/finders-feature.js'

test('the book, the shelf and the nine letters use the same order',()=>{
  assert.equal(hunt.length,9)
  assert.deepEqual(hunt.map(p=>p.title),pages)
  assert.equal(hunt.map(p=>p.letter).join(''),'STARSTONE')
  for(const field of ['title','place','token','hint','closer','story']){
    assert.equal(new Set(hunt.map(p=>p[field])).size,9)
  }
  const table=readFileSync(new URL('../../../../coordination/vendor/nano/surfaces/briefs.tsv',import.meta.url),'utf8').split('\n')
  for(const p of hunt){
    for(const [wave,name] of [['08-finders',p.place],['09-keepers',p.token]]){
      assert.ok(table.some(t=>t.startsWith([wave,p.i+1,name,''].join('\t'))))
    }
  }
})
test('every clue can be hit by touch or cursor on the central print, including the smallest parts',()=>{
  for(const p of hunt){
    const [x,y,w,h]=p.rect
    assert.ok(x>=w/2&&y>=h/2&&x+w/2<=width&&y+h/2<=height)
    for(const shown of [295,640,1344]){
      assert.ok(hit(p,x,y,shown))
      assert.ok(hit(p,x+w/2,y+h/2,shown))
      assert.ok(hit(p,x-20*width/shown,y,shown))
      assert.ok(!hit(p,x+150,y-150,shown))
    }
  }
})
test('the unmarked page opens on return, and the customer may revisit any prize',()=>{
  const found=new Set([0,2,3])
  assert.equal(firstPage(undefined,found),1)
  assert.equal(firstPage(2,found),2)
  for(const invalid of ['length','7',-1,9,NaN,2.5])assert.equal(firstPage(invalid,found),1)
  assert.equal(firstPage(null,new Set(hunt.map(p=>p.i))),0)
})
test('the floor and private edition read the same eleven local prints',()=>{
  assert.equal(files.length,11)
  const js=readFileSync(new URL('../floor/finders-game.js',import.meta.url),'utf8')
  for(const file of files){
    const path='../prints/vendors/finders/'+file+'.webp'
    const bytes=readFileSync(new URL(path,import.meta.url))
    assert.equal(bytes.toString('ascii',8,12),'WEBP')
    assert.ok(js.includes(path))
  }
})
