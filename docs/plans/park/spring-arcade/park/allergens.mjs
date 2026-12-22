// Six small characters, one for each thing people need to know about in food. Each has its own outline and its own color, so
// they can be told apart small, in gray and from across a counter. Pure 2D drawing: use them on menu boards, labels and packs.
//   allergen(g,key,x,y,r)          draw one, centered on x,y, about 2r tall, on any 2D context
//   allergenRow(g,keys,x,y,r)      a row from the left, 2.4 r apart
//   ALLERGENS                      {key:{name,says,color}}
const TAU=Math.PI*2,INK='#22103a'
export const ALLERGENS={
 gluten:{name:'Sheaf',says:'Gluten',color:'#f0b63c'},milk:{name:'Drop',says:'Milk',color:'#8fd8ff'},egg:{name:'Sunny',says:'Egg',color:'#fff3d6'},
 nuts:{name:'Cap',says:'Nuts',color:'#c27a45'},soy:{name:'Pod',says:'Soy',color:'#7fcf5a'},sesame:{name:'Speck',says:'Sesame',color:'#ff9ac0'}}
const SHAPE={
 // three pairs of plump leaves on a stalk
 gluten(g){g.moveTo(-.1,1);g.lineTo(-.1,.62);for(const [y,w] of [[.62,.72],[.2,.68],[-.22,.58]]){g.quadraticCurveTo(-w,y+.02,-w,y-.42);g.quadraticCurveTo(-.3,y-.36,-.16,y-.42)}g.quadraticCurveTo(-.3,-.8,0,-1);g.quadraticCurveTo(.3,-.8,.16,-.64);for(const [y,w] of [[-.22,.58],[.2,.68],[.62,.72]]){g.quadraticCurveTo(.3,y-.36,w,y-.42);g.quadraticCurveTo(w,y+.02,.12,y)}g.lineTo(.1,1)},
 // a tall drop that stands in its own splash
 milk(g){g.moveTo(0,-1);g.bezierCurveTo(.16,-.5,.62,-.2,.62,.3);g.quadraticCurveTo(.62,.6,.42,.74);g.quadraticCurveTo(.95,.74,.95,.95);g.lineTo(-.95,.95);g.quadraticCurveTo(-.95,.74,-.42,.74);g.quadraticCurveTo(-.62,.6,-.62,.3);g.bezierCurveTo(-.62,-.2,-.16,-.5,0,-1)},
 // a wobbly puddle; the yolk is the face
 egg(g){for(let i=0;i<=40;i++){const a=i*TAU/40,r=.84+.14*Math.sin(a*5+.6);i?g.lineTo(r*1.06*Math.cos(a),r*Math.sin(a)):g.moveTo(r*1.06*Math.cos(a),r*Math.sin(a))}},
 // a round body with a point, under a wide cap with a stem
 nuts(g){g.moveTo(-.12,-1);g.lineTo(.12,-1);g.lineTo(.12,-.8);g.quadraticCurveTo(.88,-.72,.88,-.2);g.lineTo(.66,-.14);g.quadraticCurveTo(.7,.56,0,1);g.quadraticCurveTo(-.7,.56,-.66,-.14);g.lineTo(-.88,-.2);g.quadraticCurveTo(-.88,-.72,-.12,-.8)},
 // three bumps in a slanting pod
 soy(g){g.moveTo(-.98,.72);g.bezierCurveTo(-1.02,.1,-.5,.02,-.36,.06);g.bezierCurveTo(-.36,-.4,.12,-.46,.2,-.36);g.bezierCurveTo(.26,-.86,.74,-.9,.98,-.94);g.bezierCurveTo(1.02,-.3,.8,.04,.52,.1);g.bezierCurveTo(.46,.56,.1,.62,-.06,.52);g.bezierCurveTo(-.2,.96,-.7,.94,-.98,.72)},
 // a fat seed with three little ones that follow it
 sesame(g){g.moveTo(-.2,-.95);g.bezierCurveTo(.3,-.5,.62,.0,.3,.42);g.bezierCurveTo(.05,.72,-.45,.72,-.7,.42);g.bezierCurveTo(-1.02,.0,-.7,-.5,-.2,-.95);for(const [x,y,r] of [[.72,-.42,.17],[.8,.2,.2],[.5,.78,.19]]){g.moveTo(x+r,y);g.ellipse(x,y,r,r*1.25,0,0,TAU)}}}
const FACE={gluten:[0,-.05,.9],milk:[0,.28,1],egg:[.02,.0,.95],nuts:[0,.2,1],soy:[.06,.06,.85],sesame:[-.2,.12,.95]}
export function allergen(g,key,x,y,r){
 const c=ALLERGENS[key].color,[fx,fy,k]=FACE[key];g.save();g.translate(x,y);g.scale(r,r);g.lineJoin=g.lineCap='round'
 g.beginPath();SHAPE[key](g);g.closePath();g.lineWidth=.3;g.strokeStyle=INK;g.stroke();g.fillStyle=c;g.fill()
 if(key==='egg'){g.beginPath();g.arc(fx,fy,.5,0,TAU);g.fillStyle='#ffb52e';g.fill()}
 if(key==='nuts'){g.beginPath();g.moveTo(-.12,-.94);g.lineTo(.12,-.94);g.lineTo(.12,-.78);g.quadraticCurveTo(.84,-.7,.84,-.2);g.lineTo(-.84,-.2);g.quadraticCurveTo(-.84,-.7,-.12,-.78);g.closePath();g.fillStyle='#7a3f24';g.fill()}
 if(key==='gluten'){g.lineWidth=.07;g.strokeStyle='#b0701c';for(const y0 of [.3,-.12,-.52]){g.beginPath();g.moveTo(-.4,y0-.16);g.lineTo(-.14,y0+.1);g.moveTo(.4,y0-.16);g.lineTo(.14,y0+.1);g.stroke()}}
 // eyes and a small mouth; Cap has one eye, Drop has three
 const eyes=key==='nuts'?[0]:key==='milk'?[-.26,0,.26]:[-.18,.18]
 for(const e of eyes){const q=key==='nuts'?.2:.125;g.beginPath();g.arc(fx+e*k,fy-.05-(key==='milk'&&!e?.1:0),q*k,0,TAU);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(fx+e*k+.02,fy-.04-(key==='milk'&&!e?.1:0),q*.58*k,0,TAU);g.fillStyle=INK;g.fill()}
 g.beginPath();g.arc(fx,fy+.12*k,.14*k,.25,Math.PI-.25);g.lineWidth=.075;g.strokeStyle=INK;g.stroke();g.restore()
}
export const allergenRow=(g,keys,x,y,r)=>keys.forEach((k,i)=>allergen(g,k,x+r+i*r*2.4,y,r))
// The wall card: all six with their names. L is the letter painter of signage.mjs.
export function allergenCard(g,W,H,L){
 g.fillStyle='#fff3dc';g.fillRect(0,0,W,H);g.fillStyle='#3a1766';g.fillRect(0,0,W,H*.2);L(g,'WHO IS IN YOUR FOOD?',W/2,H*.105,H*.125,W*.92,'#ffe9b0','#3a1766','#3a1766')
 Object.keys(ALLERGENS).forEach((k,i)=>{const x=W*(i%3+.5)/3,y=H*(i<3?.36:.71),r=H*.105;g.fillStyle=i%2?'#ffe0bd':'#ffd3df';g.beginPath();g.ellipse(x,y,W*.13,H*.135,0,0,TAU);g.fill();allergen(g,k,x,y,r);L(g,ALLERGENS[k].says,x,y+H*.175,H*.078,W*.3,INK,'#fff3dc','#fff3dc')})
}
