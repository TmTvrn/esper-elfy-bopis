// Oddbean Learning Goods letter-slider panel (product 315) in Understone, on the east face of the west screen.
import {tau} from '../../core/scene-context.mjs'
import {roundedRectPath} from '../../core/canvas.mjs'
import {F0,FONT,header} from '../../props/wall-display-kit.mjs'

// ---- Oddbean Learning Goods (#315): cream tray, each letter a different tactile slider ------------------------------
function obPanel(a,W,H){
 a.fillStyle='#efe6d0';roundedRectPath(a,0,0,W,H,H*.05);a.fill();a.strokeStyle='#d8cdb0';a.lineWidth=H*.02;a.stroke()
 a.fillStyle='#f6efdc';roundedRectPath(a,W*.04,H*.2,W*.92,H*.44,H*.04);a.fill()
 const L=[['O','#7a2f84'],['d','#1a9c8c'],['d','#f26a1f'],['b','#2a5ad6'],['e','#f5c21a'],['a','#d83a62'],['n','#1a9c8c']]
 a.textAlign='center';a.textBaseline='alphabetic';a.lineJoin='round';a.font=`900 ${H*.4}px ${FONT}`
 L.forEach(([c,col],i)=>{const x=W*(.13+i*.123);a.strokeStyle='rgba(0,0,0,.25)';a.lineWidth=H*.04;a.strokeText(c,x+3,H*.6+3);a.fillStyle=col;a.fillText(c,x,H*.6);a.strokeStyle='rgba(255,255,255,.4)';a.lineWidth=H*.01;a.strokeText(c,x-2,H*.585)})
 // slider slots and beads
 for(const [x,c] of [[.1,'#f5c21a'],[.23,'#f26a1f'],[.36,'#d83a62'],[.49,'#2a5ad6'],[.62,'#d83a62'],[.75,'#f26a1f'],[.88,'#f5c21a']]){a.fillStyle='rgba(0,0,0,.18)';roundedRectPath(a,W*x-4,H*.26,8,H*.3,4);a.fill();a.fillStyle=c;a.beginPath();a.arc(W*x,H*(.32+((x*13)%.1)*2),H*.04,0,tau);a.fill()}
 a.fillStyle='#f6efdc';roundedRectPath(a,W*.05,H*.72,W*.9,H*.2,H*.1);a.fill();a.strokeStyle='#d8cdb0';a.stroke()
 const cols=['#7a2f84','#1a9c8c','#f26a1f','#2a5ad6','#f5c21a','#d83a62']
 a.font=`900 ${H*.11}px ${FONT}`;a.textBaseline='middle';a.textAlign='left'
 const str='LEARNING GOODS';let tw=0;const ws=[...str].map(c=>a.measureText(c).width+H*.012);tw=ws.reduce((u,v)=>u+v,0);let x=W*.5-tw/2+W*.03;[...str].forEach((c,k)=>{a.fillStyle=cols[k%6];a.fillText(c,x,H*.82);x+=ws[k]})
 a.fillStyle='#1a9c8c';a.beginPath();a.arc(W*.1,H*.82,H*.05,0,tau);a.fill();a.fillStyle='#f26a1f';a.beginPath();a.arc(W*.1,H*.82,H*.028,0,tau);a.fill()
 a.fillStyle='#7a2f84';a.beginPath();a.arc(W*.9,H*.82,H*.045,0,tau);a.fill();a.fillStyle='#f5c21a';a.beginPath();a.arc(W*.9,H*.82,H*.022,0,tau);a.fill()
}

export function buildOddbeanPanel(kit){
 const {disp}=kit
 const ODD={x:-3.83,z:66.7,face:'E',y:2.0}
 {
  const d=disp(ODD.x,ODD.z,ODD.face,F0)
  d.b(0,.02,ODD.y,1.28,.04,.74,'#efe6d0');d.b(0,.0,ODD.y-.02,1.34,.02,.78,'#d8cdb0')
  d.pl('obpanel',1024,576,obPanel,0,.045,ODD.y+.37,1.2,.675)
  // tactile sliders standing proud of the tray: a bead on each letter slot
  for(const [a,y,c] of [[-.45,.45,'#f5c21a'],[-.27,.52,'#f26a1f'],[-.09,.43,'#d83a62'],[.1,.5,'#2a5ad6'],[.28,.44,'#d83a62'],[.46,.52,'#f26a1f']]){
   d.s('seed',a,.07,ODD.y+y,.028,.028,.02,c);d.s('seed',a-.002,.08,ODD.y+y+.005,.01,.01,.006,'#ffffff')}
  d.s('seed',-.52,.075,ODD.y+.38,.045,.045,.03,'#f26a1f')                                  // the spinner bead in the first O
  d.pl('obplate',640,100,(a,w,h)=>header(a,w,h,'LETTER SLIDERS','#7a2f84','#efe6d0','#1a9c8c','ODDBEAN LEARNING GOODS'),0,.05,ODD.y-.14,.7,.11)
 }
}
