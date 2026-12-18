// With tools/serve.mjs running, use an installed Playwright and Chrome.
// node tools/product-guide-check.mjs NEW_PRIVATE_DIR [port] [phone|desktop|express]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {join} from 'node:path'
const {chromium}=createRequire(import.meta.url)('playwright')
const [out,port='5199',only]=process.argv.slice(2)
if(!out||!/^\d+$/.test(port)||only&&!['phone','desktop','express'].includes(only))throw Error('Specify a new private directory, local server port and optionally phone, desktop or express')
await mkdir(out)
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
try{
  for(const device of only?[only]:['phone','desktop']){
    const phone=device!=='desktop'
    const small={width:320,height:568},wide={width:667,height:375}
    const viewport=phone?small:{width:900,height:600}
    const page=await browser.newPage({viewport,hasTouch:phone,isMobile:phone})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(device,e.message)})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    const tap=button=>phone?button.tap():button.click()
    const guide=page.locator('#product-guide'),search=guide.locator('input'),filter=guide.locator('select')
    const basket=page.locator('#post-basket'),scan=page.locator('#study '+(phone?'.touch-scan':'.prompt'))
    const active=()=>page.waitForFunction(()=>window.bopis.controls.active)
    const control=code=>phone?page.locator('#touch-visit [data-route="'+code+'"]').tap():page.keyboard.press(code)
    const pose=()=>page.evaluate(()=>{
      const {x,y,z,yaw,pitch}=window.bopis.player
      return [x,y,z,yaw,pitch].map(n=>n.toFixed(4))
    })
    async function shot(name){
      const tag=device+'-'+name
      await page.screenshot({path:join(out,tag+'.png')})
      const issues=await guide.evaluate(dialog=>{
        if(!dialog.open)return []
        const errors=[]
        for(const item of dialog.querySelectorAll('input,button,select,.guide-list')){
          const r=item.getBoundingClientRect()
          if(!r.width)continue
          if(r.left<0||r.right>innerWidth||r.width<44||r.height<44)errors.push(item.innerText+' dimensions')
          if(!item.closest('section')&&!item.closest('.guide-list')&&
             !item.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))errors.push(item.innerText+' covered')
        }
        const results=dialog.querySelector('.guide-list')
        if(results.scrollWidth>results.clientWidth+1)errors.push('horizontal scroll')
        return errors
      })
      assert.deepEqual(issues,[],tag)
      console.log(tag)
    }
    async function open(){
      if(phone)await control('Guide')
      else await page.keyboard.press('Shift+Q')
      await guide.waitFor()
      assert.equal(await page.evaluate(()=>window.bopis.controls.active),false)
      assert.equal(await page.evaluate(()=>document.pointerLockElement),null)
      assert.equal(await search.inputValue(),'')
    }
    async function choose(name){
      await search.fill(name)
      const row=guide.locator('section button').first()
      assert.ok((await row.textContent()).includes(name))
      if(phone)await tap(row)
      else await search.press('Enter')
      await active()
    }
    async function take(name){
      await scan.filter({hasText:name}).waitFor()
      if(phone)await scan.tap()
      else await page.keyboard.press('e')
    }
    async function buyDrink(){
      await open()
      assert.equal(await guide.locator('.guide-tills').isVisible(),false)
      await choose('Tideglass Ripple')
      await scan.filter({hasText:'Tideglass Ripple'}).waitFor()
      await shot('cooler')
      await take('Tideglass Ripple')
      assert.equal(await basket.locator('strong span').textContent(),'$2')
      await open()
      await filter.selectOption('held')
      assert.ok((await guide.locator('button.stock').textContent()).includes('1 in basket'))
      await shot('registers')
      await tap(guide.getByRole('button',{name:'Snack Express',exact:true}))
      await active()
      await scan.filter({hasText:'Pay $2 at Snack Express'}).waitFor()
      await shot('frostbox')
      await take('Pay $2 at Snack Express')
      await basket.locator('b').waitFor()
      assert.equal(await basket.locator('header').textContent(),'Snack Express')
      assert.ok((await basket.textContent()).includes('Tideglass Ripple'))
      await shot('express-receipt')
      await take('Keep shopping')
    }
    await page.goto('http://127.0.0.1:'+port+'/art-source/shelf-atlas/display-lab/floor/?qa=1&visit=moonport&toy=orbitot')
    await page.waitForFunction(()=>window.floorQA!==undefined)
    console.log(device+'-ready')
    await tap(page.locator('#browse'))
    await active()
    await scan.filter({hasText:'Orbitot'}).waitFor()
    if(device==='express'){
      await buyDrink()
      assert.deepEqual(errors,[])
      await page.close()
      continue
    }
    const initial=await pose()
    await open()
    assert.ok(await guide.locator('section').count()>=15)
    assert.ok(await guide.locator('button.stock').count()>=68)
    assert.ok(await guide.locator('button.demo').count()>=22)
    await shot('guide')
    const topics=guide.locator('.guide-topics')
    const stars=guide.locator('.guide-stars')
    const saveFirst=async type=>tap(guide.locator('button.'+type+' + .guide-star').first())
    if(phone)await tap(topics.getByRole('button',{name:'Toys'}))
    else{
      await search.press('ArrowDown')
      assert.equal(await guide.locator(':focus').textContent(),'Toys')
      await page.keyboard.press('Enter')
    }
    assert.equal(await search.inputValue(),'Toys')
    assert.equal(await basket.isVisible(),false)
    await saveFirst('stock')
    await saveFirst('demo')
    await tap(stars)
    assert.equal(await guide.locator('button.stock').count(),1)
    assert.equal(await guide.locator('button.demo').count(),1)
    await shot('favorites')
    await tap(stars)
    await tap(topics.getByRole('button',{name:'Stamps'}))
    assert.equal(await guide.locator('button.demo').count(),9)
    assert.equal(await guide.locator('button.stock').count(),0)
    await tap(guide.locator('.guide-reset'))
    await search.fill('$2')
    const prices=await guide.locator('section em').allTextContents()
    assert.ok(prices.length>0&&prices.every(price=>price==='$2'))
    await search.fill('nothing matches this')
    assert.equal(await guide.locator('section').count(),0)
    await tap(guide.getByRole('button',{name:'Show all aisles'}))
    if(phone)await tap(guide.locator('.guide-close'))
    else{
      await search.fill('Cookies')
      await page.keyboard.press('Escape')
    }
    await active()
    assert.deepEqual(await pose(),initial)
    await control('KeyC')
    await open()
    await tap(stars)
    assert.equal(await guide.locator('button.guide-star[aria-pressed=true]').count(),2)
    await tap(stars)
    await choose('Quantum Cookies')
    assert.equal(await basket.isVisible(),false)
    for(let i=0;i<3;i++)await take('Quantum Cookies')
    assert.equal(await basket.locator('strong span').textContent(),'$9')
    await shot('shelf')
    await open()
    await filter.selectOption('held')
    assert.equal(await guide.locator('button.sold').count(),1)
    assert.ok((await guide.locator('button.sold').textContent()).includes('3 in basket'))
    await shot('sold')
    if(phone)await page.setViewportSize(wide)
    await filter.selectOption('demo')
    await shot('demos')
    await choose('Play the rain song')
    await take('Play the rain song')
    assert.equal(await basket.locator('strong span').textContent(),'$9')
    await open()
    await tap(guide.locator('.guide-back'))
    await active()
    assert.deepEqual(await pose(),initial)
    if(phone)await page.setViewportSize(small)
    await open()
    await tap(guide.locator('.guide-pay'))
    await active()
    await take('Pay $9')
    await basket.locator('b').waitFor()
    assert.ok((await basket.textContent()).includes('PAID'))
    await shot('paid')
    await take('Keep shopping')
    await open()
    await search.fill('Quantum Cookies')
    assert.ok((await guide.locator('button.stock').textContent()).includes('3 left'))
    await tap(guide.locator('.guide-close'))
    await active()
    if(phone)await buyDrink()
    assert.deepEqual(errors,[])
    await page.close()
  }
}finally{
  await browser.close()
}
