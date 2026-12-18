import test from 'node:test'
import assert from 'node:assert/strict'
import {Script} from 'node:vm'
import {album,cards,press} from './build.mjs'

test('the nine source images, store views and stamped backs are distinct',()=>{
 const rows=cards(true)
 assert.equal(rows.length,10)
 assert.equal(rows.at(-1).slug,'ticket')
 for(const key of ['slug','front','back','scout','store'])assert.equal(new Set(rows.map(q=>q[key])).size,10,key)
 for(const item of rows.slice(0,-1)){
   assert.match(item.front,/0 42 1344 672/)
   assert.match(item.front,/data:image\/jpeg;base64,\/9j/)
   assert.notEqual(item.scout,item.store)
   assert.ok(item.back.includes('DELIVER TO'))
 }
 assert.ok(rows.at(-1).back.includes('One more stop'))
})
test('portrait two-up sheets match fronts to the same stops on the next page',()=>{
 for(const stock of ['letter','a4','single']){
   const doc=press(stock),pages=[...doc.matchAll(/<section>(.*?)<\/section>/gs)].map(m=>m[1])
   const count=stock==='single'?1:2
   assert.equal(pages.length,20/count)
   for(let n=0;n<pages.length;n+=2){
     const names=p=>[...p.matchAll(/<title>(.*?) • /g)].map(m=>m[1])
     assert.equal(names(pages[n]).length,count)
     assert.deepEqual(names(pages[n]),names(pages[n+1]))
   }
 }
})
test('album works offline with no photo dependencies or network listeners',()=>{
 const html=album()
 assert.doesNotMatch(html,/research\/photos|media\/scenes|localStorage|fetch\(|<script\b[^>]*src=/)
 assert.doesNotMatch(html,/\/\*(?:STYLE|CARDS|PLAY)\*\//)
 new Script(html.match(/<script>([\s\S]+?)<\/script>/)[1])
})
