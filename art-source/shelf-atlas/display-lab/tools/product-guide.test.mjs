import test from 'node:test'
import assert from 'node:assert/strict'
import {PLAYER} from '../../../../archive/gray-store/src/game/player-state.js'
import {cartEye} from '../floor/shot-framing.js'
import {featureStops} from '../floor/features.js'
import {assortment,starPost} from '../floor/post-stock.js'
import {bottleBank,catcher,drinkware} from '../floor/sipzip-feature.js'
import {canalBank} from '../floor/canal-feature.js'
import {tideBank,tideStock,raceDemo} from '../floor/tide-feature.js'
import {pondBank,pondEditions} from '../floor/pondpals-feature.js'
import {cradleBank,prisms,sample} from '../floor/cradle-feature.js'
import {deepBank,products,stage} from '../floor/deep-glow-feature.js'
import {grinsBank,figures} from '../floor/grins-feature.js'
import {gooBank,kit as sludge} from '../floor/goowells-feature.js'
import {gunkBank,kit as gunk} from '../floor/gunkworks-feature.js'
import {maker,products as makerKits} from '../floor/monster-feature.js'
import {pocketBank,games,controls} from '../floor/pocket-feature.js'
import cooler,{bottles,coolerBank} from '../floor/cooler-feature.js'
import frostbox,{frostStock,serve,payCar,treats} from '../floor/frostbox-feature.js'
import {curioBank,boxes,puzzles} from '../floor/curio-feature.js'
import {basket,shopTarget} from '../floor/shop.js'
import {shopView} from '../floor/shop-view.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'

function catalogFixture(){
  const catalog=new Map(),cart=basket(),banks=[],stops=new Map()
  function add(bank,items,extra=[]){
    const slots=[...bank.slots,...extra].map(slot=>slot.id||slot.till?slot:{...slot,demo(){}})
    banks.push({...bank,slots})
    for(const item of items){
      cart.stock(item.id,item,()=>{})
      catalog.set(item.id,item)
    }
  }
  add(starPost,assortment)
  add(bottleBank,drinkware,[catcher])
  add(canalBank,[])
  add(tideBank,tideStock,[raceDemo])
  add(pondBank,pondEditions)
  add(cradleBank,prisms,[sample])
  add(deepBank,products,[stage])
  add(grinsBank,figures)
  add(gooBank,[sludge])
  add(gunkBank,[gunk])
  add(maker,makerKits)
  add(pocketBank,games,controls.map((pad,i)=>({...pad,label:'Arcade pad '+i})))
  add(coolerBank,bottles)
  stops.set(banks.at(-1),cooler.stop)
  add(treats,frostStock,[serve,payCar])
  stops.set(banks.at(-1),frostbox.stop)
  add(curioBank,boxes,puzzles.map((pad,i)=>({...pad,label:'Curio trial '+i})))
  return {catalog,cart,banks,stops}
}

test('every product and demo lands on its real shelf from the authored stop at both heights',()=>{
  const stock=catalogFixture()
  const {groups,bill}=guideIndex(stock)
  assert.equal(groups.length,15)
  const offers=groups.flatMap(g=>g.rows)
  assert.equal(offers.filter(r=>r.demo).length,22)
  assert.equal(offers.filter(r=>r.id).length,68)
  assert.deepEqual(new Set(offers.filter(r=>r.id).map(r=>r.id)),new Set(stock.catalog.keys()))
  for(const row of offers){
    for(const eye of [cartEye,PLAYER.eyeHeight]){
      const aim=guideAim(row,eye)
      assert.ok(Math.abs(aim.pitch)<PLAYER.maxPitch,row.name)
      const target=shopTarget(stock.banks,{...row.stop,...aim},eye)
      assert.equal(target?.bank,row.bank,row.name)
      assert.equal(target.id,row.id,row.name)
      assert.equal(target.label,row.slot.label,row.name)
    }
  }
  assert.deepEqual(stock.cart.ticket(),bill)
  assert.equal(bill.count,0)
})

test('search combines aisle and product words and distinguishes free demos from goods',()=>{
  const {groups}=guideIndex(catalogFixture())
  const find=(q,kind)=>guideMatches(groups,q,kind).flatMap(g=>g.rows)
  assert.equal(find('snacks','stock').length,10)
  assert.equal(find('drinks','stock').length,20)
  assert.equal(find('drink checkout','stock').length,3)
  assert.equal(find('chips')[0].name,'Chromabyte')
  assert.equal(find('ice cream')[0].name,'Ghost Cream')
  assert.equal(find('water $12','stock').length,3)
  assert.equal(find('checkout snacks $3','stock').length,2)
  assert.equal(find('tideglass water','stock').length,3)
  assert.equal(find('rain SipZip')[0].stop,featureStops.sipzip)
  assert.equal(find('  miLkTooth  GRINS  ','stock')[0].name,'Mab Milktooth')
  assert.equal(find('Mab Milktooth','demo').length,0)
  assert.equal(find('free demo').length,22)
  assert.equal(find('Snack Express','stock').length,19)
  assert.equal(find('Cabinet 13','stock').length,5)
  assert.equal(find('Blueberry Current','stock').length,6)
  assert.equal(find('Blueberry Current','demo').length,1)
  assert.equal(find('','held').length,0)
})

test('both shopper heights can reach the actual Snack Express terminal with a drink',()=>{
  const stock=catalogFixture()
  assert.deepEqual(guideIndex(stock).tills,[])
  stock.cart.take(bottles[1].id)
  const {bill,tills}=guideIndex(stock)
  assert.equal(bill.total,2)
  assert.equal(tills.length,1)
  const [terminal]=tills
  assert.equal(terminal.stop,frostbox.stop)
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const aim=guideAim(terminal,eye)
    const hit=shopTarget(stock.banks,{...terminal.stop,...aim},eye)
    assert.equal(hit.till,'Snack Express')
  }
})

test('a stock key with multiple facings appears once, following takes, undo and restock',()=>{
  const stock=catalogFixture(),{cart}=stock
  const item=()=>{
    const {groups}=guideIndex(stock)
    const rows=groups.flatMap(g=>g.rows).filter(row=>row.id==='stars')
    assert.equal(rows.length,1)
    return rows[0]
  }
  assert.equal(item().left,4)
  for(let i=0;i<4;i++)assert.equal(cart.take('stars'),true)
  assert.equal(item().left,0)
  assert.equal(item().held,4)
  assert.equal(guideIndex(stock).bill.total,8)
  const held=guideMatches(guideIndex(stock).groups,'','held')
  assert.equal(held[0].rows[0].id,'stars')
  cart.undo()
  assert.equal(item().left,1)
  assert.equal(item().held,3)
  cart.pay()
  assert.equal(item().left,1)
  assert.equal(item().held,0)
  cart.restock()
  assert.equal(item().left,4)
})

test('explicit stops group new shelves and only offer the separate till with items in the basket',t=>{
  const node=()=>({
    children:[],append(child){this.children.push(child)},setAttribute(){},
    replaceChildren(){this.children=[]},classList:{toggle(){}}
  })
  const body=node()
  globalThis.document={body,createElement:node}
  globalThis.window=Object.assign(new EventTarget(),{innerWidth:340,innerHeight:560})
  t.after(()=>{delete globalThis.window;delete globalThis.document})
  const events={},eyes={position:{y:1.65}},player={x:0,y:0,z:1,yaw:0,pitch:0}
  const shop=shopView({
    cameras:{active:eyes,eyes},controls:{active:true},bus:{on(name,fn){events[name]=fn},emit(){}},player
  })
  const stop={...player,name:'Snack Express'}
  const bank={x:0,y:0,z:0,yaw:0,front:0,reach:3}
  const unit={h:1.65,w:.25,height:.25}
  const till={...unit,u:0,till:'Snack Express'}
  for(const [i,id] of ['first','second'].entries()){
    const slot={...unit,u:i?.34:-.34,id}
    shop.register({...bank,slots:i?[slot]:[till,slot]},[{id,name:id,price:3,capacity:1}],()=>{},stop)
  }
  events.start({mode:'browse'})
  const {groups}=shop.guide()
  assert.equal(groups.length,1)
  assert.deepEqual(shop.guide().tills,[])
  assert.deepEqual(groups[0].rows.map(row=>row.id),['first','second'])
  assert.equal(shop.target(),undefined)
  for(const row of groups[0].rows){
    Object.assign(player,guideAim(row,eyes.position.y))
    shop.scan(shop.target())
  }
  assert.equal(shop.count,2)
  const [register]=shop.guide().tills
  assert.equal(register.name,'Snack Express')
  Object.assign(player,register.stop,guideAim(register,eyes.position.y))
  assert.equal(shop.target().label,'Pay $6 at Snack Express')
  shop.scan(shop.target())
  assert.equal(body.children[0].children[0].textContent,'Snack Express')
  assert.equal(shop.target().label,'Keep shopping')
  shop.scan(shop.target())
  assert.equal(shop.count,0)
  assert.deepEqual(shop.guide().tills,[])
  assert.equal(shop.target(),undefined)
  assert.equal(shop.guide().groups[0].rows[0].left,1)
})
