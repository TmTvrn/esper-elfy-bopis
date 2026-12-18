// With tools/serve.mjs running, use an installed Playwright and Chrome.
// node tools/touch-visit-check.mjs NEW_PRIVATE_DIR [port]
// Set CHROME_BIN to use another local Chromium executable.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {join} from 'node:path'
import {sitePlaces,stops} from '../floor/site.js'
const {chromium}=createRequire(import.meta.url)('playwright')
const [out,port='5199']=process.argv.slice(2)
if(!out||!/^\d+$/.test(port))throw Error('Specify a new private output directory and optionally the local server port')
await mkdir(out)
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
try{
  const portrait={width:375,height:667},wide={width:667,height:375}
  const page=await browser.newPage({viewport:portrait,hasTouch:true,isMobile:true})
  page.setDefaultTimeout(180000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(!r.ok()&&r.status()>=400)errors.push(r.status()+' '+r.url())})
  const cdp=await page.context().newCDPSession(page)
  const touch=(action,...points)=>cdp.send('Input.dispatchTouchEvent',{
    type:'touch'+action,touchPoints:points.map(([x,y],i)=>({x,y,id:i+1}))
  })
  const frame=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  // Shelf uploads can take longer than one QA interval on a software GPU.
  // Retry only that timeout and retain the stock and WebGL checks.
  async function loaded(){
    for(let attempt=1;;attempt++){
      try{
        const result=await page.evaluate(()=>window.floorQA.settle())
        assert.deepEqual(result.stock.failed,[])
        return result
      }catch(e){
        if(!e.message.includes('Shelf loading timed out')||attempt===3)throw e
      }
    }
  }
  // Sampling a moving lift must not wait for a background shelf upload.
  async function cameraPose(){
    await frame()
    return page.evaluate(()=>{
      const camera=window.bopis.cameras.active
      return {eye:camera.getWorldPosition(camera.position.clone()).toArray(),
        orientation:camera.getWorldQuaternion(camera.quaternion.clone()).toArray()}
    })
  }
  async function pan(dx,dy){
    await touch('Start',[174,290])
    await touch('Move',[174+dx,290+dy])
    await touch('End')
    await frame()
  }
  const route=key=>page.locator('#touch-visit [data-route="Key'+key+'"]').tap()
  const basket=page.locator('#post-basket'),hand=page.locator('#study.open')
  const scan=page.locator('#study .touch-scan')
  async function take(name){
    await scan.waitFor({state:'visible'})
    assert.ok((await scan.textContent()).includes(name),name)
    await scan.tap()
  }
  async function capture(name){
    await frame()
    const issues=await page.evaluate(()=>{
      const errors=[]
      const seen=[]
      for(const el of document.querySelectorAll('button,.stick,.floor-browse,#study .prompt,#post-basket')){
        const r=el.getBoundingClientRect()
        if(!r.width||getComputedStyle(el).visibility==='hidden')continue
        const label=el.innerText||el.className
        if(r.left<0||r.top<0||r.bottom>innerHeight||r.right>innerWidth)errors.push(label+' outside viewport')
        if(el.tagName==='BUTTON'){
          if(r.width<44||r.height<44)errors.push(label+' too small')
          if(!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))errors.push(label+' covered')
        }
        for(const [other,b] of seen){
          if(other.contains(el)||el.contains(other))continue
          if(r.right>b.left&&b.right>r.left&&r.bottom>b.top&&b.bottom>r.top)errors.push(label+' overlaps '+other.innerText)
        }
        seen.push([el,r])
      }
      return errors
    })
    await page.screenshot({path:join(out,name+'.png')})
    assert.deepEqual(issues,[],name)
    console.log(name)
  }

  await page.goto('http://127.0.0.1:'+port+'/art-source/shelf-atlas/display-lab/floor/?qa=1&visit=moonport&toy=orbitot')
  await page.waitForFunction(()=>window.floorQA!==undefined)
  assert.equal(await page.locator('#browse').getAttribute('aria-describedby'),'touch-guide')
  assert.ok((await page.locator('#touch-guide').innerText()).includes('touch'))
  await capture('menu')
  await page.locator('#browse').tap()
  await page.locator('#touch-visit').waitFor()
  await loaded()
  assert.equal(await page.evaluate(()=>document.pointerLockElement===null),true)
  await capture('orbitot')
  await take('Orbitot')
  const pose=()=>hand.locator('canvas').evaluate(c=>c.toDataURL())
  const before=await pose()
  await hand.getByRole('button',{name:'Turn right'}).tap()
  assert.ok(before!==await pose())
  await hand.getByRole('button',{name:'Turn left'}).tap()
  assert.ok(before===await pose())
  await capture('hand')
  await page.setViewportSize(wide)
  await capture('hand-wide')
  await hand.getByRole('button',{name:'Put back'}).tap()
  await page.setViewportSize(portrait)
  await route('Q')
  await route('Q')
  const counter=await loaded()
  await capture('snacks')
  await take('Quantum Cookies')
  await basket.getByRole('button',{name:'Put last item back'}).tap()
  assert.equal(await basket.isVisible(),false)
  await take('Quantum Cookies')
  await route('C')
  const cart=await loaded()
  assert.ok(Math.abs(counter.eye[1]-cart.eye[1]-.7)<.001)
  await capture('cart')
  await route('C')

  // Pan along the upper shelf, then back one column and down to the mints.
  for(const [dx,dy,name] of [[31,0,'Licoria'],[29,0,'Rings'],[27,-8,'Solarchew'],[-27,44,'Mintkind']]){
    await pan(dx,dy)
    await take(name)
  }
  assert.ok((await basket.locator('header').textContent()).includes('5'))
  assert.equal(await basket.locator('strong span').textContent(),'$11')
  const nextPage=basket.getByRole('button',{name:/Next page/})
  await nextPage.tap()
  await capture('basket')

  // Follow the live tour through the other coolers to SipZip. The
  // drinkware is for sale but playing the rain song is free.
  const distance=(stops.indexOf(sitePlaces.sipzip)-stops.indexOf(sitePlaces.chill)+stops.length)%stops.length
  assert.ok(distance>0)
  for(let i=0;i<distance;i++)await route('N')
  await pan(-90,0)
  await capture('sipzip')
  await page.evaluate(()=>{
    window.rainNotes=[]
    window.bopis.bus.on('sound',notes=>{if(Array.isArray(notes))window.rainNotes.push(notes)})
  })
  await take('Play the rain song')
  assert.ok(await page.evaluate(()=>window.rainNotes.some(notes=>notes.length===7)))
  assert.equal(await basket.locator('strong span').textContent(),'$11')
  await route('Q')
  await capture('register')
  await take('Pay $11')
  assert.ok((await basket.textContent()).includes('PAID'))
  await capture('receipt')
  await page.setViewportSize(wide)
  await capture('receipt-wide')
  await nextPage.tap()
  assert.ok((await basket.textContent()).includes('Mintkind'))
  await take('Keep shopping')
  assert.equal(await basket.isVisible(),false)
  await route('N')
  await capture('tour')

  const pad=await page.locator('#touch-visit .stick').boundingBox()
  const x=pad.x+pad.width/2,y=pad.y+pad.height/2
  const start=await cameraPose()
  await touch('Start',[x,y])
  await touch('Start',[x,y],[425,130])
  await touch('Move',[x,y-27],[458,115])
  await frame()
  await touch('End')
  const end=await cameraPose()
  assert.notDeepEqual(end.eye,start.eye)
  assert.notDeepEqual(end.orientation,start.orientation)
  assert.equal(await page.evaluate(()=>window.bopis.controls.intent().z),0)
  await page.getByRole('button',{name:'Pause'}).tap()
  await page.getByRole('button',{name:'Resume'}).tap()
  await route('G')
  await page.setViewportSize({width:320,height:568})
  await capture('display-320')

  // Walk through the doors using the stick. Advance the normal collision
  // and lift systems at their fixed rate, without repositioning the player.
  await route('O')
  const street=await cameraPose()
  const stick=await page.locator('#touch-visit .stick').boundingBox()
  const sx=stick.x+stick.width/2,sy=stick.y+stick.height/2
  await touch('Start',[sx,sy])
  await touch('Move',[sx,sy-27])
  await page.waitForFunction(()=>window.bopis.controls.intent().z<-.9)
  await page.evaluate(()=>window.floorQA.stepSim(.52))
  await touch('End')
  await page.locator('#touch-visit .floors').waitFor()
  await capture('lift')
  await page.locator('[data-route="Digit3"]').tap()
  await page.evaluate(()=>window.floorQA.stepSim(2.45))
  const rising=await cameraPose()
  assert.ok(rising.eye[1]>street.eye[1]&&rising.eye[1]<street.eye[1]+10.8)
  await capture('lift-moving')
  await page.evaluate(()=>window.floorQA.stepSim(5))
  const attic=await cameraPose()
  assert.ok(Math.abs(attic.eye[1]-street.eye[1]-10.8)<.001)
  assert.equal(await page.locator('[data-route="Digit3"]').getAttribute('aria-pressed'),'true')
  await loaded()
  await capture('attic')
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
}
