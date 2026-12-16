// node tools/gauntlet.mjs NEW_PRIVATE_DIR [--smoke | --pickup | --views | --bays]
// Uses an installed Playwright and a temporary headless Chrome profile.
// The packet includes private art. Keep it outside the repo.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'

const [dest,mode='all']=process.argv.slice(2)
if(!dest||!['all','--smoke','--pickup','--views','--bays'].includes(mode))throw Error('Specify a new output directory and optionally --smoke, --pickup, --views or --bays')
const out=resolve(dest), require=createRequire(import.meta.url)
async function installed(){
  try{return require('playwright')}catch{}
  const cache=join(process.env.npm_config_cache||join(homedir(),'.npm'),'_npx')
  for(const dir of await readdir(cache).catch(()=>[])){
    const pkg=join(cache,dir,'node_modules/playwright')
    if(/^[a-f0-9]+$/.test(dir)&&existsSync(join(pkg,'package.json')))return require(pkg)
  }
  throw Error('Playwright unavailable. Set NODE_PATH to an installed copy.')
}
const {chromium}=await installed()
const base='http://127.0.0.1:5198/art-source/shelf-atlas/display-lab/floor/?qa=1'
const views=['gate','bolt','frost','sports','splash','geode','loop','arcadewall','prism','abyss',
  'attic','plush','studio','kitchen','garden','circus','gate']
const frames=[],actions=[],errors=[],warnings=[]
const report={mode,viewport:{width:1280,height:800},deviceScaleFactor:1,frames,actions,errors,warnings,
  method:'Native headless viewport PNGs. Fixed named cameras freeze store animation. Pickup uses live keys, F assisted movement with additional game fixed steps, and no state overrides. Pacing is sampled separately in the live game.'}
await mkdir(out)
const server=spawn(process.execPath,[fileURLToPath(new URL('./serve.mjs',import.meta.url)),'5198'],{stdio:['ignore','pipe','inherit']})
let browser
async function open(fixed){
  const page=await browser.newPage({viewport:report.viewport,deviceScaleFactor:1})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{
    if(m.type()==='error')errors.push(m.text())
    if(m.type()==='warning')warnings.push(m.text())
  })
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  page.on('requestfailed',r=>errors.push(r.failure()?.errorText+' '+r.url()))
  await page.goto(base+(fixed?'&shot=gate':''),{waitUntil:'load',timeout:60000})
  await page.waitForFunction(()=>window.floorQA!==undefined,null,{timeout:30000})
  return page
}
async function capture(page,name,fixed=false){
  const data=await page.evaluate(key=>window.floorQA.settle(key),fixed?name:null)
  if(data.stock.failed.length)errors.push(name+' failed textures '+data.stock.failed.join(', '))
  const file=String(frames.length+1).padStart(2,'0')+'-'+name+'.png'
  const png=await page.screenshot({path:join(out,file)})
  const sha256=createHash('sha256').update(png).digest('hex')
  frames.push({file,fixed,...data,sha256})
  console.log(file,data.calls,'draws',data.triangles,'triangles')
}
async function review(){
  const page=await open(true)
  const bays=Array.from({length:47},(_,i)=>'bay'+String(i+1).padStart(2,'0'))
  for(const shot of mode==='--smoke'?['gate']:mode==='--bays'?bays:views)await capture(page,shot,true)
  if(frames.length>1&&mode!=='--bays')report.repeatGateIdentical=frames.at(-1).sha256===frames[0].sha256
  await page.close()
}
async function pickup(){
  const page=await open(false)
  const state=()=>page.evaluate(()=>window.floorQA.state())
  async function key(input,expected){
    const start=performance.now()
    await page.keyboard.press(input)
    if(expected)await page.waitForFunction(phase=>window.floorQA.state()?.phase===phase,expected,{timeout:5000})
    actions.push({input,state:await state(),runnerElapsedMs:Math.round(performance.now()-start)})
  }
  async function approach(name){
    await page.keyboard.press('f')
    const steps=await page.evaluate(()=>window.floorQA.walk())
    actions.push({input:'f',extraFixedSteps:steps,state:await state()})
    await capture(page,name)
  }
  async function retry(name){
    const before=await state()
    await key('e')
    await page.waitForFunction(({phase,mistakes})=>{
      const now=window.floorQA.state()
      return now.phase===phase && now.mistakes===mistakes+1
    },before,{timeout:5000})
    await capture(page,name)
  }
  await page.locator('#pickup-start').click()
  await capture(page,'cart')
  report.liveFrameMs=await page.evaluate(()=>window.floorQA.pacing())
  const sorted=report.liveFrameMs.toSorted((a,b)=>a-b)
  report.liveCart={samples:sorted.length,medianMs:sorted[22],p95Ms:sorted[42],slowestMs:sorted.at(-1)}
  await key('e','item')
  await retry('wrong-scan')
  for(let i=1;i<=3;i++){
    if(i===2){
      await key('Tab')
      await capture(page,'route-map')
      await key('Tab')
    }
    await approach('item-'+i)
    await key('e','tote')
    await capture(page,'tote-'+i)
    await key('e',i===3?'count':'item')
  }
  await capture(page,'count')
  await key('1')
  await key('e','tag')
  await capture(page,'tag')
  await key('e','stage')
  await approach('stage')
  await key('e','retrieve')
  await approach('retrieve')
  await key('e','verify')
  await approach('verify')
  for(const digit of '0000')await key(digit)
  await retry('wrong-code')
  for(const digit of '7316')await key(digit)
  await capture(page,'code-entered')
  await key('e','handoff')
  await capture(page,'handoff')
  await key('e','complete')
  await capture(page,'complete')
  await page.close()
}

try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Private lab did not start on port 5198')})])
  browser=await chromium.launch({channel:'chrome',headless:true})
  report.browser=browser.version()
  if(mode!=='--pickup')await review()
  if(mode==='all'||mode==='--pickup')await pickup()
}catch(e){
  errors.push(e.message)
}finally{
  await browser?.close()
  server.kill()
  await writeFile(join(out,'telemetry.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'})
  console.log(out,frames.length,'frames',errors.length,'errors')
  if(errors.length){console.error(errors);process.exitCode=1}
}
