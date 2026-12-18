import test from 'node:test'
import assert from 'node:assert/strict'
import {
  demos,duplicate,hit,keys,lanes,phaseAt,phrase,rewire,rotate,stepAt,steps,timing,toggle,voices
} from '../floor/patchbay-notes.js'
import {deck} from '../floor/patchbay-audio.js'
import {rate,render,sound,waveFile} from '../floor/patchbay-wave.js'

const rms=s=>Math.sqrt(s.reduce((v,n)=>v+n*n,0)/s.length)
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' should be near '+b)
const blank=()=>phrase(3)

test('three examples use every sound and stay inside one pentatonic bar',()=>{
  const heard=new Set()
  assert.deepEqual(keys,[0,2,4,7,9,12,14,16])
  for(let i=0;i<demos.length;i++){
    const s=phrase(i)
    assert.equal(s.rows.length,lanes.length)
    assert.equal(new Set(s.route).size,lanes.length)
    for(const [k,row] of s.rows.entries()){
      assert.equal(row.length,steps)
      assert.ok(row.every(n=>Number.isInteger(n)&&Math.abs(n)<=keys.length))
      if(i!==3){
        assert.ok(row.some(n=>n!==0))
        heard.add(voices[s.route[k]])
      }else assert.ok(row.every(n=>n===0))
    }
    const {left,right}=render(s)
    for(const ch of [left,right]){
      const power=rms(ch)
      if(i!==3)assert.ok(power>.07&&power<.26,power)
      else assert.equal(power,0)
    }
  }
  assert.deepEqual(heard,new Set(voices))
})
test('moving a lead swaps occupied sockets and keeps the painted notes and lane mute intact',()=>{
  const s=toggle(phrase(),2)
  assert.deepEqual(rewire(s,0,2).route,[2,1,0,3])
  assert.deepEqual(rewire(s,0,5).route,[5,1,2,3])
  assert.deepEqual(rewire(s,0,5).mute,[false,false,true,false])
  assert.equal(rewire(s,0,2).rows,s.rows)
  for(const [i,n] of [[0,0],[1,6],[5,2]])assert.equal(rewire(s,i,n),s)
  assert.deepEqual(s.route,[0,1,2,3])
})
test('copy and nudge cross the bar line in both directions without touching history',()=>{
  const s=hit(blank(),2,0,-8)
  const d=duplicate(s,2,0)
  assert.equal(d.rows[2][8],-8)
  const left=rotate(d,2,-1)
  assert.equal(left.rows[2][15],-8)
  assert.equal(left.rows[2][7],-8)
  assert.deepEqual(rotate(left,2,1),d)
  assert.deepEqual(duplicate(hit(blank(),2,8,-8),2,8),d)
  assert.equal(s.rows[2][8],0)
  assert.equal(s.rows[2][0],-8)
  assert.deepEqual(s.rows[1],left.rows[1])
  assert.equal(phrase(3).rows[2][0],0)
})
test('swing pushes the offbeat in sample and playhead time. The transport stays within its range',()=>{
  const s=timing(blank(),'swing',90)
  assert.equal(s.swing,48)
  assert.equal(timing(s,'tempo',1000).tempo,164)
  assert.equal(timing(s,'tempo',4).tempo,64)
  assert.equal(timing(s,'tempo',NaN),s)
  for(let i=0;i<steps;i++){
    const f=phaseAt(s,i)
    near(f,(i+(i%2)*.48)/16)
    assert.equal(stepAt(s,f),i)
    assert.equal(stepAt(s,phaseAt(s,i+1)-1e-8),i)
  }
  const pat=hit(s,0,3,2),w=render(pat)
  assert.equal(w.left.findIndex(n=>n!==0),Math.round(w.length*phaseAt(pat,3))+1)
  assert.ok(rms(render(hit(s,0,3,-2)).left)>rms(w.left))
  assert.equal(rms(render(toggle(pat,0)).left),0)
  assert.ok(rms(render(hit(s,0,15,1)).left.slice(0,1000))>.001)
})
test('all six voices release cleanly and the downloaded stereo PCM matches the loop engine exactly',()=>{
  for(let voice=0;voice<voices.length;voice++){
    const s=sound(voice,1)
    assert.equal(Math.abs(s[0]),0)
    assert.equal(Math.abs(s.at(-1)),0)
    assert.ok(rms(s)>.015)
    assert.notDeepEqual(s.slice(0,80),sound(voice,2).slice(0,80))
  }
  const mix=render(phrase(2)),file=waveFile(mix),v=new DataView(file)
  const text=(k,n)=>Buffer.from(file,k,n).toString('ascii')
  assert.equal(text(0,4),'RIFF')
  assert.equal(text(8,8),'WAVEfmt ')
  assert.equal(text(36,4),'data')
  assert.equal(mix.length,Math.round(240*44100/82))
  assert.equal(v.getUint32(4,true),file.byteLength-8)
  assert.equal(v.getUint16(20,true),1)
  assert.equal(v.getUint16(22,true),2)
  assert.equal(v.getUint16(34,true),16)
  assert.equal(v.getUint32(24,true),rate)
  assert.equal(v.getUint32(40,true),4*mix.length)
  assert.notDeepEqual(mix.left.slice(0,512),mix.right.slice(0,512))
  for(let i=0;i<mix.length;i+=71){
    assert.equal(v.getInt16(44+4*i,true),Math.round(mix.left[i]*32767)||0)
    assert.equal(v.getInt16(46+4*i,true),Math.round(mix.right[i]*32767)||0)
  }
  assert.deepEqual(waveFile(render(phrase(2))),file)
})

function recorder(){
  const sources=[],levels=[]
  const audio={currentTime:0,closed:0,async close(){audio.closed++},
    createBuffer(n,length,hz){
      assert.equal(hz,rate)
      return {duration:length/hz,copyToChannel(s,i){assert.equal(s.length,length);assert.ok(i<n)}}
    },
    createGain(){
      const gain={setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(v){gain.value=v}}
      levels.push(gain)
      return {gain,connect(){}}
    },
    createBufferSource(){
      const item={connect(node){return node},start(t,offset){Object.assign(item,{t,offset})},stop(t){item.end=t}}
      sources.push(item)
      return item
    }
  }
  return {audio,sources,levels}
}
test('no autoplay, one audition at a time, phase-preserving crossfade, pause, rewind and teardown',()=>{
  const {audio,sources,levels}=recorder()
  let count=0
  const d=deck({muted:true,create:()=>{count++;return audio}})
  d.audition(1,2)
  assert.equal(count,0)
  d.mute(false)
  assert.equal(count,0)
  d.audition(1,2)
  assert.equal(count,1)
  assert.ok(!sources[0].loop)
  audio.currentTime=2
  d.run(render(phrase()))
  assert.ok(sources[0].end>2&&sources[1].loop)
  d.audition(2,2)
  assert.equal(sources.length,2)
  audio.currentTime+=.27
  const old=d.phase(audio.currentTime+.009)
  d.run(render(phrase(1)))
  assert.ok(sources[1].end>sources[2].t)
  near(sources[2].offset,old*sources[2].buffer.duration)
  audio.currentTime+=.5
  const held=d.phase()
  d.stop(true)
  assert.equal(d.playing(),false)
  d.mute(true)
  assert.equal(levels[0].value,0)
  audio.currentTime+=8
  d.run(render(phrase(1)))
  near(d.phase(),held)
  d.stop()
  assert.equal(d.phase(),0)
  d.dispose()
  d.dispose()
  assert.equal(audio.closed,1)
  assert.equal(count,1)
  assert.ok(!d.run(render(blank())))
})
test('a device without an audio context can still export the pattern',()=>{
  let warned=0
  const d=deck({create(){throw Error()},fail:()=>warned++})
  assert.ok(!d.run(render(phrase())))
  assert.equal(warned,1)
  assert.ok(waveFile(render(phrase())).byteLength>300000)
  d.dispose()
})
