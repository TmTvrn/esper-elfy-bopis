// Canvas plates of the lagoon water toys: emblem, Slime Division logo, headers and tank decals.
import * as T from 'three'
import {requestRedraw} from '../../core/redraw.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {roundedRectPath} from '../../core/canvas.mjs'
import {tau} from '../../core/math.mjs'

// ---- canvas plates ------------------------------------------------------------------------------------------------
const mats=new Map()
const imgLoader=new T.TextureLoader()
export function canvasMat(key,cw,ch,draw,alpha=true){
 if(typeof draw==='string'&&!mats.has(key)){                 // preview: a flat image print instead of the drawn plate
  const t=imgLoader.load(draw,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  mats.set(key,new T.MeshBasicMaterial({map:t,transparent:alpha,alphaTest:alpha?.04:0,side:T.DoubleSide}))
 }
 if(!mats.has(key)){
  const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
  draw(cv.getContext('2d'),cw,ch)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  mats.set(key,new T.MeshBasicMaterial({map:t,transparent:alpha,alphaTest:alpha?.04:0,side:T.DoubleSide}))
 }
 return mats.get(key)
}
const FONT='"Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif'
const BLACK='"Arial Black","Trebuchet MS",Verdana,sans-serif'
// Alien droplet: a rounded drop with one big slit-pupil eye. Replaces the three ace-of-spades marks.
function drop(a,cx,cy,r,c,tilt=0){
 a.save();a.translate(cx,cy);a.rotate(tilt)
 a.beginPath();a.moveTo(0,-r*1.55);a.bezierCurveTo(r*.5,-r*.8,r*1.05,-r*.35,r*1.0,r*.35);a.bezierCurveTo(r*.95,r*1.0,r*.5,r*1.25,0,r*1.25)
 a.bezierCurveTo(-r*.5,r*1.25,-r*.95,r*1.0,-r,r*.35);a.bezierCurveTo(-r*1.05,-r*.35,-r*.5,-r*.8,0,-r*1.55);a.closePath()
 a.fillStyle=c;a.fill();a.lineWidth=r*.16;a.strokeStyle='#ffffff';a.stroke()
 a.fillStyle='rgba(255,255,255,.35)';a.beginPath();a.ellipse(-r*.45,-r*.15,r*.16,r*.42,.35,0,tau);a.fill()
 a.fillStyle='#ffffff';a.beginPath();a.ellipse(0,r*.28,r*.55,r*.42,0,0,tau);a.fill()
 a.fillStyle='#0b1a40';a.beginPath();a.ellipse(r*.04,r*.3,r*.13,r*.34,0,0,tau);a.fill()
 a.fillStyle='#ffffff';a.beginPath();a.arc(r*.0,r*.18,r*.05,0,tau);a.fill()
 a.restore()
}
// #192-derived emblem. Keeps the deep blue vignette, the wet grass line, the white bevel, the lime and blue palette and the
// glossy water ribbons. New: three alien droplets instead of aces, no sprinkler head, name "Drop Trio" over a lime "Splash" banner.
export function emblem(a,W,H){
 const g=a.createRadialGradient(W/2,H*.42,W*.06,W/2,H*.5,W*.78);g.addColorStop(0,'#2358b8');g.addColorStop(.5,'#0b2a6b');g.addColorStop(1,'#020822')
 a.fillStyle=g;a.fillRect(0,0,W,H)
 const shield=inset=>{a.beginPath();a.moveTo(70+inset,112+inset);a.lineTo(140+inset,66+inset);a.lineTo(372-inset,66+inset);a.lineTo(442-inset,112+inset);a.lineTo(442-inset,332-inset);a.lineTo(256,478-inset*1.4);a.lineTo(70+inset,332-inset);a.closePath()}
 shield(0);a.lineJoin='round';a.lineWidth=20;a.strokeStyle='#ffffff';a.stroke();a.fillStyle='#0d2d72';a.fill()
 shield(14);a.lineWidth=7;a.strokeStyle='#58d83a';a.stroke()
 // water ribbons fanning out behind the drops
 a.lineCap='round'
 for(const [sx,c1x,c1y,ex,ey,w] of [[256,190,240,96,222,12],[256,170,200,118,160,9],[256,322,240,416,222,12],[256,342,200,394,160,9],[256,256,180,256,92,8]]){
  a.strokeStyle='#bff0ff';a.lineWidth=w;a.beginPath();a.moveTo(sx,312);a.quadraticCurveTo(c1x,c1y,ex,ey);a.stroke()
  a.strokeStyle='#ffffff';a.lineWidth=w*.3;a.beginPath();a.moveTo(sx,312);a.quadraticCurveTo(c1x,c1y-4,ex,ey-4);a.stroke()
 }
 for(const [x,y,r] of [[100,205,6],[84,178,4],[412,205,6],[430,176,4],[200,112,5],[318,112,5],[128,140,4],[386,140,4]]){a.fillStyle='#d8f6ff';a.beginPath();a.arc(x,y,r,0,tau);a.fill()}
 // the three droplets, centre one raised and bigger
 drop(a,188,206,40,'#58d83a',-.22);drop(a,324,206,40,'#ff4a3a',.22);drop(a,256,176,52,'#2a7bff',0)
 // wet grass line
 for(let i=0;i<40;i++){
  const x=104+i*7.2, h=26+((i*37)%18), lean=((i*53)%11-5)
  a.fillStyle=i%3?'#2fae35':'#7be34a';a.beginPath();a.moveTo(x-5,330);a.lineTo(x+lean,330-h);a.lineTo(x+5,330);a.closePath();a.fill()
 }
 // name: chunky white, navy outline, then a lime banner
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 a.font=`900 74px ${BLACK}`;a.lineWidth=16;a.strokeStyle='#0a1d52';a.strokeText('DROP TRIO',256,372,320);a.fillStyle='#ffffff';a.fillText('DROP TRIO',256,372,320)
 a.fillStyle='#0a1d52';a.beginPath();a.moveTo(112,412);a.lineTo(400,412);a.lineTo(376,452);a.lineTo(136,452);a.closePath();a.fill();a.strokeStyle='#ffffff';a.lineWidth=5;a.stroke()
 a.font=`900 44px ${BLACK}`;a.fillStyle='#9cf03a';a.fillText('SPLASH',256,433,210)
 drop(a,256,468,9,'#2a7bff',0)
}
// Slime Division logo (#183): keep the lime dripping SLIME, the riveted steel DIVISION with the slime-filled O, SPECIMEN 07
// tag and hazard strip. The radiation trefoil is replaced by a spiral gauge.
export function slimeDivision(a,W,H,flavour='',fc='#ff9a1f'){
 a.fillStyle='#1b1030';roundedRectPath(a,0,0,W,H,H*.07);a.fill()
 const pipe=(x0,y0,x1,y1,c,w)=>{a.strokeStyle=c;a.lineWidth=w;a.lineCap='round';a.beginPath();a.moveTo(x0,y0);a.quadraticCurveTo((x0+x1)/2-H*.05,(y0+y1)/2,x1,y1);a.stroke()}
 pipe(W*.06,H*.55,W*.1,H*.2,'#ff8a1f',H*.05);pipe(W*.04,H*.62,W*.08,H*.34,'#2a6cf0',H*.04);pipe(W*.94,H*.4,W*.9,H*.7,'#ff8a1f',H*.05);pipe(W*.96,H*.3,W*.93,H*.6,'#2a6cf0',H*.04)
 // spiral gauge
 const gx=W*.14, gy=H*.17, gr=H*.1
 a.fillStyle='#c8ced6';a.beginPath();a.arc(gx,gy,gr*1.2,0,tau);a.fill();a.fillStyle='#ffd21a';a.beginPath();a.arc(gx,gy,gr,0,tau);a.fill()
 a.strokeStyle='#1b1030';a.lineWidth=gr*.2;a.beginPath();for(let t=0;t<=1;t+=.02){const rr2=gr*.15+gr*.7*t, an=t*tau*1.6;t?a.lineTo(gx+rr2*cos(an),gy+rr2*sin(an)):a.moveTo(gx+rr2*cos(an),gy+rr2*sin(an))};a.stroke()
 // SLIME
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 a.font=`900 ${H*.4}px ${FONT}`
 a.strokeStyle='#3a1560';a.lineWidth=H*.07;a.strokeText('SLIME',W*.5,H*.35,W*.72)
 a.fillStyle='#a4f01c';a.fillText('SLIME',W*.5,H*.35,W*.72)
 a.fillStyle='rgba(255,255,255,.45)';a.fillRect(W*.2,H*.2,W*.6,H*.018)
 for(const [dx,dl] of [[.2,.12],[.31,.08],[.43,.16],[.55,.09],[.66,.13],[.78,.1]]){
  a.fillStyle='#a4f01c';roundedRectPath(a,W*dx,H*.4,W*.022,H*dl,W*.011);a.fill();a.beginPath();a.arc(W*dx+W*.011,H*(.4+dl),W*.018,0,tau);a.fill()
 }
 // DIVISION on riveted steel
 const pg=a.createLinearGradient(0,H*.5,0,H*.72);pg.addColorStop(0,'#eef1f4');pg.addColorStop(1,'#9aa2ad')
 a.fillStyle=pg;roundedRectPath(a,W*.1,H*.5,W*.8,H*.2,H*.025);a.fill();a.strokeStyle='#2b2f38';a.lineWidth=5;a.stroke()
 a.fillStyle='#ff8a1f'
 for(const k of [.2,.38,.62,.8]){a.save();a.translate(W*k,H*.6);a.rotate(.5);a.fillRect(-W*.006,-H*.07,W*.012,H*.14);a.fillRect(W*.014,-H*.07,W*.01,H*.14);a.restore()}
 a.fillStyle='#2a2f3a';a.font=`900 ${H*.17}px ${BLACK}`;a.fillText('DIVISION',W*.5,H*.6,W*.74)
 a.fillStyle='#8b94a0'
 for(const [x,y] of [[.12,.52],[.88,.52],[.12,.68],[.88,.68]]){a.beginPath();a.arc(W*x,H*y,H*.012,0,tau);a.fill()}
 // SPECIMEN 07 tag
 a.fillStyle='#ff8a1f';roundedRectPath(a,W*.68,H*.06,W*.22,H*.14,H*.02);a.fill();a.fillStyle='#1b1030';a.font=`900 ${H*.04}px ${BLACK}`;a.fillText('SPECIMEN',W*.77,H*.1)
 a.font=`900 ${H*.075}px ${BLACK}`;a.fillText('07',W*.77,H*.16)
 // hazard strip
 a.fillStyle='#ffd21a';roundedRectPath(a,W*.2,H*.76,W*.6,H*.1,H*.015);a.fill()
 a.save();roundedRectPath(a,W*.2,H*.76,W*.6,H*.1,H*.015);a.clip();a.fillStyle='#1b1030'
 for(let i=-4;i<18;i++){a.beginPath();a.moveTo(W*.2+i*W*.03,H*.86);a.lineTo(W*.2+i*W*.03+W*.015,H*.86);a.lineTo(W*.2+i*W*.03+W*.04,H*.76);a.lineTo(W*.2+i*W*.03+W*.025,H*.76);a.fill()}
 a.restore()
 a.fillStyle='#ffd21a';a.fillRect(W*.29,H*.77,W*.42,H*.08);a.fillStyle='#1b1030';a.font=`900 ${H*.04}px ${BLACK}`;a.fillText('NON-HAZARDOUS COMPOUND.',W*.5,H*.81,W*.4)
 if(flavour){a.fillStyle=fc;roundedRectPath(a,W*.3,H*.89,W*.4,H*.08,H*.02);a.fill();a.fillStyle='#1b1030';a.font=`900 ${H*.055}px ${BLACK}`;a.fillText(flavour,W*.5,H*.93,W*.36)}
}
// Sludge Wink drip lettering (#185): pink dripping SLUDGE over a toxic lime splash, punk-black outline.
export function sludgeWord(a,W,H){
 a.fillStyle='#b8f01c';a.beginPath();a.moveTo(0,H*.55)
 for(let i=0;i<=12;i++)a.lineTo(W*i/12,H*(.35+((i*37)%5)*.04))
 a.lineTo(W,H*.9);for(let i=12;i>=0;i--)a.lineTo(W*i/12,H*(.82+((i*19)%4)*.05));a.closePath();a.fill()
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 a.font=`900 ${H*.62}px ${FONT}`;a.strokeStyle='#14101e';a.lineWidth=H*.12;a.strokeText('Sludge',W*.5,H*.46,W*.92);a.fillStyle='#ff4f9c';a.fillText('Sludge',W*.5,H*.46,W*.92)
 a.fillStyle='rgba(255,255,255,.5)';a.fillRect(W*.12,H*.24,W*.7,H*.025)
 for(const x of [.2,.36,.52,.7,.82]){a.fillStyle='#ff4f9c';roundedRectPath(a,W*x,H*.62,W*.03,H*.2,W*.015);a.fill();a.beginPath();a.arc(W*x+W*.015,H*.84,W*.022,0,tau);a.fill()}
}
// Small plates: header strips and labels.
export function header(a,W,H,txt,fg,bg,rim,sub){
 a.fillStyle=bg;roundedRectPath(a,0,0,W,H,H*.18);a.fill();a.lineWidth=H*.07;a.strokeStyle=rim;a.stroke()
 a.fillStyle=fg;a.textAlign='center';a.textBaseline='middle';a.font=`900 ${H*(sub?.5:.62)}px ${BLACK}`
 a.fillText(txt,W*.5,H*(sub?.38:.52),W*.9)
 if(sub){a.font=`700 ${H*.22}px ${FONT}`;a.fillStyle=rim;a.fillText(sub,W*.5,H*.76,W*.9)}
}
export function tankDecal(a,W,H){drop(a,W*.2,H*.5,H*.22,'#58d83a',-.2);drop(a,W*.5,H*.46,H*.27,'#2a7bff',0);drop(a,W*.8,H*.5,H*.22,'#ff4a3a',.2)}
