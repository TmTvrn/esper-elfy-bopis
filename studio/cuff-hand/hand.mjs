// The wrist device's hand, drawn from distance fields in hand.frag and rendered once to a picture with clear edges.
// node studio/cuff-hand/hand.mjs out.png [width] [samples] ; the game's copy is park/assets/interface/cuff-hand.webp, as WebP
import {createRequire} from 'node:module';import {execSync} from 'node:child_process';import {readFileSync,writeFileSync} from 'node:fs'
const r=createRequire(new URL('../../park/',import.meta.url));let chromium;try{({chromium}=r('playwright'))}catch{({chromium}=r(execSync('npm root -g').toString().trim()+'/playwright'))}
const [out,W=560,SS=2]=process.argv.slice(2),box=[-.6,2.3,10.9,10.8],H=Math.round(W*(box[3]-box[1])/(box[2]-box[0]))
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.setDefaultTimeout(0)
p.on('console',m=>console.log(m.text()))
const url=await p.evaluate(async([src,W,H,SS,box])=>{const T=128,c=document.createElement('canvas');c.width=c.height=T;const g=c.getContext('webgl2',{premultipliedAlpha:true,preserveDrawingBuffer:true});
const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);const l=g.getShaderInfoLog(x);if(l)console.log(l);return x},pr=g.createProgram();
g.attachShader(pr,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}'));g.attachShader(pr,sh(g.FRAGMENT_SHADER,src));g.linkProgram(pr);console.log(g.getProgramInfoLog(pr)||'');g.useProgram(pr);
const u=n=>g.getUniformLocation(pr,n);g.uniform2f(u('uRes'),W,H);g.uniform4f(u('uBox'),...box);g.uniform1f(u('uSS'),SS);
const o=document.createElement('canvas');o.width=W;o.height=H;const k=o.getContext('2d');
for(let y=0;y<H;y+=T)for(let x=0;x<W;x+=T){g.uniform2f(u('uOff'),x,y);g.drawArrays(g.TRIANGLES,0,3);k.drawImage(c,x,H-y-T);await new Promise(r=>setTimeout(r))}
return o.toDataURL('image/png')},[readFileSync(new URL('hand.frag',import.meta.url),'utf8'),+W,H,+SS,box])
writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));await b.close()
