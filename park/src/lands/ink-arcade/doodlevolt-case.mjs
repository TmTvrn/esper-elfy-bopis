// The open Doodlevolt case of drawing tools (products 298-300) in the print shop, level 0.
import dvLid from '../../../assets/logos/doodlevolt-lid.jpg?inline'           // 2.44:1
import {F0,bolt,header} from '../../props/wall-display-kit.mjs'

const PI=Math.PI
function dvSwatch(a,W,H,kind){
 a.fillStyle='#0f0f14';a.fillRect(0,0,W,H)
 if(kind==='crown'){a.strokeStyle='#ffcf1a';a.lineWidth=H*.07;a.lineCap='round';a.lineJoin='round';a.beginPath();a.moveTo(W*.3,H*.7);a.lineTo(W*.3,H*.3);a.lineTo(W*.4,H*.5);a.lineTo(W*.5,H*.2);a.lineTo(W*.6,H*.5);a.lineTo(W*.7,H*.3);a.lineTo(W*.7,H*.7);a.closePath();a.stroke()}
 else if(kind==='check'){bolt(a,W*.5,H*.5,H*.9,'#ff8a1a',null);a.strokeStyle='#ff8a1a';a.lineWidth=H*.06;a.lineCap='round';a.beginPath();a.moveTo(W*.2,H*.5);a.lineTo(W*.35,H*.72);a.lineTo(W*.8,H*.25);a.stroke()}
 else{a.fillStyle='#1d3fd0';a.fillRect(0,H*.1,W,H*.8);a.strokeStyle='#f0f0f0';a.lineWidth=H*.07;a.lineCap='round';for(let i=0;i<5;i++){a.beginPath();a.moveTo(W*.1,H*(.3+i*.1));a.quadraticCurveTo(W*.5,H*(.2+i*.12),W*.92,H*(.35+i*.09));a.stroke()}}
}

export function buildDoodlevoltCase(kit){
 const {disp,lvl}=kit
 const DOODLE={x:-12.05,z:54.56,face:'S'}
 lvl('toys30')
 {
  const d=disp(DOODLE.x,DOODLE.z,DOODLE.face,F0-.16)
  const BK='#121218', GOLD='#d4a21a'
  d.b(0,.4,0,1.34,.8,.62,'#2c2c36');d.b(0,.4,.62,1.4,.86,.05,'#1b1b24')                 // counter plinth
  d.b(0,.81,.2,1.4,.02,.04,'#ffcf1a',true)
  // open case: tray flat on the counter, lid standing up behind with the logo inside
  d.b(0,.4,.67,1.28,.6,.1,BK);d.b(0,.4,.77,1.2,.5,.02,'#22222c')
  d.b(0,.12,.77,1.28,.04,.62,BK);d.pl2(dvLid,0,.145,1.08,1.22,.5)
  for(const a of [-.45,.45])d.b(a,.13,.77,.1,.05,.03,GOLD)                                  // hinges
  for(const [a,c] of [[-.58,'#ec3f9a'],[.58,'#2e6af0']]){d.b(a,.16,1.32,.1,.05,.08,c)}         // torn paper corners
  d.b(-.6,.7,.78,.07,.07,.01,'#25a2f4');d.b(.6,.7,.78,.07,.07,.01,'#2cbf4a')
  // slots in the tray, one per tool
  for(const y of [.2,.4,.6])d.b(-.22,y+.1,.78,.74,.14,.012,'#0a0a0e')
  // crayon: paper wrap, cone tip, volt inlay
  d.bm(-.55,.3,.82,-.12,.3,.82,.034,GOLD);d.bm(-.12,.3,.82,-.03,.3,.82,.034,'#c98f12');d.s('spire',-.0,.3,.82,.034,.09,.034,'#b07a10',false,[0,0,-PI/2])
  d.bm(-.5,.3,.857,-.2,.3,.857,.01,'#ff8a1a',true)
  // marker: gold barrel, black grip, orange chisel tip, cap clip
  d.bm(-.55,.5,.82,-.12,.5,.82,.032,GOLD);d.bm(-.12,.5,.82,-.02,.5,.82,.032,'#14101e');d.b(.04,.5,.8,.08,.05,.04,'#ff8a1a');d.b(-.4,.5,.855,.2,.012,.012,'#ffcf1a',true)
  d.bm(-.55,.5,.82,-.5,.5,.82,.037,'#9a6f10')
  // brush: wooden handle with a hole, silver ferrule, white bristles
  d.bm(-.55,.7,.82,-.2,.7,.82,.026,'#c68b4a');d.bm(-.2,.7,.82,-.1,.7,.82,.03,'#c8ced6');d.b(-.04,.7,.795,.1,.05,.05,'#f4f4f0');d.s('seed',-.5,.7,.82,.018,.018,.018,'#14101e')
  // torn swatches on the right (flush on inner tray top 0.79)
  for(const [i,k] of [[0,'crown'],[1,'check'],[2,'wash']])d.fl('dvsw'+k,256,128,(a,w,h)=>dvSwatch(a,w,h,k),.48,.2+i*.2+.1,.794,.34,.14,0)
  // three strokes rise out of the tool tips, like a drawing taking off
  d.tb([[-.02,.3,.85],[.05,.3,1.02],[-.1,.28,1.16],[.08,.25,1.3],[.0,.22,1.44]],.024,'#ffcf1a',true,true)
  d.tb([[.02,.5,.85],[.08,.46,1.0],[.0,.4,1.08],[.1,.34,1.18],[.02,.3,1.28],[.12,.26,1.36]],.024,'#ff8a1a',true,false)
  d.tb([[.1,.7,.85],[.2,.6,.98],[.34,.52,1.08],[.3,.4,1.22],[.18,.34,1.34]],.03,'#2e6af0',true,true)
  d.pl('dvplate',640,110,(a,w,h)=>header(a,w,h,'THREE STROKE KIT','#ffcf1a','#121218','#ec3f9a','CRAYON  MARKER  BRUSH'),0,.812,.45,.9,.15)
 }
}
