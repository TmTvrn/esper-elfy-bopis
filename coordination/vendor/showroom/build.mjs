// Rebuild each toy from its own source and keep each in a separate
// document. Only the chosen toy gets a WebGL context or an audio graph.
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath,pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const here=new URL('.',import.meta.url)
const lab=new URL('../../../art-source/shelf-atlas/display-lab/',here)
const read=name=>readFileSync(new URL(name,here),'utf8')
const uri=(bytes,type)=>'data:'+type+';base64,'+bytes.toString('base64')
const machine=async id=>import(new URL('../'+id+'/build.mjs',here))

export const program=[
  ['marquee','rainfilm','SipZip','The rain catcher','Meet SipZip','Follow the drops through a glass visor. Turn the blue creature and compare three bottles with the drawings that started it all.','#78f7ee'],
  ['boatyard','boatyard','Blueberry Current','Five sails','Set sail','Unbox the split-hull racer or go straight to the pool. Release the bulb at just the right moment to land in the yellow ring.','#ffa7b7'],
  ['moonmilk','moonmilk','Moonmilk','Little Dipper','Pour a shake','A one-eyed pitcher turns a night shake into a pocket sky. Pour a cup, unfold its sleeve and follow three tunes through five stars.','#ffbab1'],
  ['spoons','jarbar','Six Spoons','The tasting game','Play a round','Turn Sipfruit and try the six jeweled spoons. Watch the crest, listen to the notes and repeat a tasting order from memory.','#ffc670'],
  ['zoomkin','zoomkin','Zoomkin','Kickturn Circuit','Ride the course','Steer a hover scooter through eight gates on the banked oval. Boost on the straights and switch to a chase camera.','#8aeafd'],
  ['finders','finders','Finders & Keepers','Puzzle Palace','Open the book','Drag the brass lens over nine paintings. Each missing detail belongs on a token. Put the letters together to meet the keeper of the key.','#ffd490'],
  ['patchbay','patchloop','Patchbay Loop','Noise Parade','Make a loop','Patch four cables, tap a beat and turn the silver dials. Take a stereo loop home as a WAV file.','#c9ff51'],
  ['riftwick','riftwick','Riftwick','The four catches','Turn the lock','Wind the spring under the stone brow. A turn of each brass tool nudges the next one back. Four lit diamonds unlock a fifth illustration.','#ffbe68'],
  ['calyx','cradle','Calyx Orbit','The listening ring','Open the flower','Choose a flower. Turn three jewels toward their moons to hear its secret, then fold the copper petals into a ring.','#f6d49e'],
  ['reelroom','reelroom','Rooms on a Reel','Pillow Forts','Wake a resident','Choose a seat, then turn the second wheel to change the view outside. Find a pattern they share to meet the one who lives there.','#ffb5bb'],
  ['keepsakes','keepsake','Nine Worlds','Enamel collection','Fill the tray','A curled seed, an uphill river, a pearl made of midnight. Find the right enamel piece for each painting to play a tune.','#64eccd'],
  ['postcards','shuttle','The Luna Line','Postcard album','Board the airship','Travel by postcard through nine stops. Flip each print to read its back, write a note or stamp your ticket.','#eac0ff'],
  ['deepglow','deepglow','Deep Glow','Cave creatures','Crack the geode','Open the rock to unfurl a 26-blade fan. Pick a case to look inside, then flip it for the original Save Sparky painting.','#88efd7'],
  ['gunkworks','gunkworks','Gunkworks','Goo Crew','Meet Bubblepox','Open the window carton and take the tray out. A small squeeze and a stir bring a fresh batch of bubbles to life.','#d2f883'],
  ['goowells','goowells','Sludge Wink','Twin wells','Try the wells','Turn the little take-home kit. Pop the lime well and tip the pink one to see what comes out.','#ffadce'],
  ['monster-maker','monstermaker','Monster Maker','Swamp Club','Build a rider','Snap on the blue crest, press a spiral and catch a drop. All three unlock the Hitchhiker. Pick a rider and a pair of wings for the trip.','#c5f178'],
  ['canal','canal','Canal Races','At the lock','Start a race','Pull the red lever and watch the boats. Pick a color before the second gate opens to back your favorite.','#88ddff'],
  ['pour','pour','The Daily Pour','The folding room','Fold the carton','Follow the ring cup from the printed sheet to the finished carton. Look for the artwork that wraps around each corner.','#ffcf94'],
  ['turntable','pondpals','Save Sparky','Sculpt studio','Turn the toys','Start with Dewdrop Minnow. Spin the figures, compare with the old toys or match each detail to the original square paintings.','#ccb0ff']
].map(([id,shot,title,subtitle,button,detail,accent])=>({id,shot,title,subtitle,button,detail,accent}))
function art(shot){
  assert(/^[a-z]+$/.test(shot))
  const bytes=readFileSync(new URL('studies/astra/production/store/'+shot+'.webp',lab))
  assert(bytes.toString('ascii',8,12)==='WEBP','Check the floor capture for '+shot)
  return uri(bytes,'image/webp')
}
async function build(id){
  if(id==='pour'){
    const file=fileURLToPath(new URL('studies/astra/finishing/pour/build.mjs',lab))
    return execFileSync(process.execPath,[file],{encoding:'utf8',maxBuffer:6*1024*1024})
  }
  const tool=await machine(id)
  if(id==='postcards')return tool.album()
  if(id==='turntable'){
    const casts=['dewdrop_minnow','bubblepox','gazestone','quakebelly','corona','sulkstone','fangvial','keybrat','gloaming_daub']
    return tool.page(await tool.collection(casts))
  }
  return tool.page()
}
export async function catalog(){
  const result=[]
  for(const entry of program){
    const app=await build(entry.id)
    assert(app.toLowerCase().includes('<!doctype html>'),entry.id)
    if(entry.id!=='postcards')assert(app.includes('Permission is hereby granted'),entry.id+' needs the Three.js license')
    assert(!/<(?:iframe|script|link) [^>]*(?:src|href)=["']https?:/i.test(app),entry.id)
    assert(!/shelf-atlas\/(?:research\/photos|media\/scenes)\//.test(app))
    result.push({...entry,photo:art(entry.shot),app})
  }
  return result
}
export async function page(){
  const toys=await catalog()
  const films={}
  for(const [id,file] of [['marquee','sipzip'],['boatyard','blueberry'],['moonmilk','moonmilk']]){
    const clip=readFileSync(new URL('prints/motion/'+file+'.webm',lab))
    assert.equal(clip.readUInt32BE(),0x1a45dfa3)
    films[id]=uri(clip,'video/webm')
  }
  const data=JSON.stringify({toys,films}).replaceAll('<','\\u003c')
  return read('index.html').replace('/*SKIN*/',()=>read('wheel.css'))
    .replace('/*SHOW*/',()=>read('wheel.js')).replace('/*DATA*/',()=>data)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const out=process.argv[2]
  if(!out?.endsWith('.html')||pathToFileURL(out).href===new URL('index.html',here).href)
    throw Error('Choose a separate destination HTML for the private edition.')
  const html=await page()
  writeFileSync(out,html)
  console.log(out+' · '+program.length+' toys · '+Buffer.byteLength(html)+' bytes')
}
