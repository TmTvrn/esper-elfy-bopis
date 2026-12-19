// W0-6 characterization (Neon N7-03, fix row M63). While #visitor-help is
// open, its capture-phase window keydown handler calls preventDefault for
// PageUp/PageDown but never stopPropagation, and other keys (E, Q, Backspace,
// Escape) close the panel and then continue to the floor's own handlers.
// A minimal DOM stub models the capture → target → bubble path that matters.
import test from 'node:test'
import assert from 'node:assert/strict'
import {visitorHelp} from '../floor/visitor-help.js'

function element(){
  const listeners={}
  return {
    hidden:false,scrollTop:0,scrollHeight:400,clientHeight:200,tabIndex:0,attrs:{},
    set innerHTML(v){this.html=v},get innerHTML(){return this.html},
    children:{},
    querySelector(sel){return this.children[sel]??=element()},
    setAttribute(k,v){this.attrs[k]=v},
    addEventListener(type,fn){(listeners[type]??=[]).push(fn)},
    click(){for(const fn of listeners.click??[])fn({})},
    focus(){globalThis.document.activeElement=this},
    contains(){return false},
    append(){}
  }
}

// Window listeners in registration order. Capture listeners run first; a
// stopPropagation there keeps the event from the target and the bubble phase.
function stubWindow(){
  const capture=[],bubble=[]
  return {
    addEventListener(type,fn,opts){
      if(type!=='keydown')return
      const useCapture=opts===true||opts?.capture===true
      ;(useCapture?capture:bubble).push(fn)
    },
    key(init){
      let stopped=false,prevented=false
      const e={ctrlKey:false,metaKey:false,altKey:false,repeat:false,key:'',code:'',...init,
        preventDefault(){prevented=true},stopPropagation(){stopped=true},stopImmediatePropagation(){stopped=true}}
      for(const fn of capture)fn(e)
      if(!stopped)for(const fn of bubble)fn(e)
      return {stopped,prevented}
    }
  }
}

const saved=['document','window','ResizeObserver'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)])
test.after(()=>{
  for(const [k,d] of saved)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k]
})

function setup(){
  const created=[]
  globalThis.document={activeElement:null,fullscreenEnabled:false,documentElement:{},
    createElement:()=>{const el=element();created.push(el);return el},body:{append(){}}}
  globalThis.window=stubWindow()
  globalThis.ResizeObserver=class{observe(){}}
  const browse=element()
  const bus={on(){}}
  const cameras={active:'player',overview:'overview'}
  visitorHelp(browse,bus,cameras)
  const floor=[]
  window.addEventListener('keydown',e=>floor.push(e.code||e.key)) // the floor's bubble-phase handler
  const panel=created[0] // the #visitor-help aside
  return {floor,panel,open:()=>window.key({code:'Slash',key:'/'})}
}

test('W0-6: / opens help and, currently, also reaches the floor',()=>{
  const {floor,open}=setup()
  const r=open()
  assert.equal(r.prevented,true)
  assert.equal(r.stopped,false) // current behaviour: / itself also reaches the floor
  assert.deepEqual(floor,['Slash'])
})

test('W0-6: current behaviour, PageDown, E and Escape reach window listeners while help is open (N7-03)',()=>{
  const {floor,panel,open}=setup()
  open()
  floor.length=0
  const page=window.key({code:'PageDown',key:'PageDown'})
  assert.equal(page.prevented,true)
  assert.equal(page.stopped,false)
  const inspect=window.key({code:'KeyE',key:'e'})
  assert.equal(inspect.stopped,false)
  assert.equal(panel.hidden,true) // E closed help on its way through
  open()
  assert.equal(panel.hidden,false)
  floor.length=0
  const escape=window.key({code:'Escape',key:'Escape'})
  assert.equal(escape.stopped,false)
  assert.equal(panel.hidden,true)
  assert.deepEqual(floor,['Escape'])
})

test('W0-6: help swallows PageDown and dismissal keys; Escape only closes help',{todo:'M63'},()=>{
  const {floor,panel,open}=setup()
  open()
  floor.length=0
  assert.equal(window.key({code:'PageDown',key:'PageDown'}).stopped,true)
  assert.equal(window.key({code:'KeyE',key:'e'}).stopped,true)
  assert.deepEqual(floor,[])
  if(panel.hidden)open() // M63 may keep help open after E
  assert.equal(panel.hidden,false)
  floor.length=0
  const escape=window.key({code:'Escape',key:'Escape'})
  assert.equal(escape.stopped,true)
  assert.deepEqual(floor,[])
  assert.equal(panel.hidden,true)
})
