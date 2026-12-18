import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {snapshot,changes,run,parseMode} from './check-in.mjs'

const heads=['abc\trefs/heads/neon/wonder-pilot','def\trefs/heads/claude/wonder-review']
const before=snapshot(heads,['12\t10:00'])

test('edits and new replies from a shared account count even without a new push',()=>{
  const after=snapshot(heads,['12\t10:01','13\t10:02'])
  assert.match(changes(before,after).join('\n'),/^Updated .*#issuecomment-12 10:01\nNew .*#issuecomment-13 10:02$/)
})
test('a new host-assigned branch, a moved head and a deletion are all visible',()=>{
  const after=snapshot(['xyz\trefs/heads/neon/wonder-pilot','new\trefs/heads/host-assigned'],['12\t10:00'])
  assert.deepEqual(changes(before,after),['Updated neon/wonder-pilot xyz','New host-assigned new','Removed claude/wonder-review'])
})
test('a single check returns immediately, a watch sleeps silently and exits on the first change',async()=>{
  for(const [mode,delay] of [['--once',0],['--waiting',120000],['--building',720000]]){
    let n=0
    const delays=[],out=[]
    await run(mode,()=>++n===3?snapshot(heads,['12\t10:05']):before,t=>delays.push(t),s=>out.push(s))
    assert.deepEqual(delays,delay?[delay,delay]:[])
    assert.equal(out.filter(s=>s.startsWith('Updated')).length,delay?1:0)
    assert.equal(out.length,delay?5:3)
  }
})
test('an unavailable check fails visibly instead of reporting no change',async()=>{
  await assert.rejects(run('--waiting',()=>{throw Error('offline')}),/offline/)
})
test('parseMode and CLI handle --help, invalid modes and extra arguments without blaming GitHub access',()=>{
  assert.deepEqual(parseMode([]),{mode:'--once'})
  assert.deepEqual(parseMode(['--waiting']),{mode:'--waiting'})
  assert.deepEqual(parseMode(['--help']),{help:true})
  assert.deepEqual(parseMode(['-h']),{help:true})
  assert.match(parseMode(['--bogus']).error,/Choose --once, --waiting or --building/)
  assert.match(parseMode(['--once','extra']).error,/Unexpected extra arguments/)

  const script=fileURLToPath(new URL('./check-in.mjs',import.meta.url))
  const help=spawnSync(process.execPath,[script,'--help'],{encoding:'utf8'})
  assert.equal(help.status,0)
  assert.match(help.stdout,/Usage:/)

  const bad=spawnSync(process.execPath,[script,'--bogus'],{encoding:'utf8'})
  assert.equal(bad.status,2)
  assert.match(bad.stderr,/Choose --once, --waiting or --building/)
  assert.doesNotMatch(bad.stderr,/Verify GitHub access/)

  const extra=spawnSync(process.execPath,[script,'--once','extra'],{encoding:'utf8'})
  assert.equal(extra.status,2)
  assert.match(extra.stderr,/Unexpected extra arguments/)
})
