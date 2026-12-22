// Isolated L00 base-color extractor. Node 20+, sharp 0.34.5.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict')
const sharp = require('sharp'), plan = require('./layout.json')
const [input, out] = process.argv.slice(2)
const test = input === '--test'
const pad = plan.padEachSidePx
const raw = (data,w,h) => sharp(data,{raw:{width:w,height:h,channels:3}})
const clamp = (i,n) => Math.max(0,Math.min(n-1,i))
const wrap = (i,n) => ((i%n)+n)%n
function padded(src,w,h,both) {
  const W=w+2*pad, H=h+2*pad, data=Buffer.alloc(W*H*3)
  for(let y=0;y<H;y++){
    const r=(both?wrap:clamp)(y-pad,h)*w*3, d=y*W*3
    src.copy(data,d,r+(w-pad)*3,r+w*3)
    src.copy(data,d+pad*3,r,r+w*3)
    src.copy(data,d+(pad+w)*3,r,r+pad*3)
  }
  return data
}
// Mean absolute colour step across seam versus adjacent steps. Tiny mips
// converge to the whole-tile average. Preserve raw measurements for review.
function step(data,w,h,vertical) {
  const n=vertical?h:w, m=vertical?w:h
  if(n===1)return null
  let seam=0, inside=0
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=3*(vertical?i*w+j:j*w+i), b=3*(vertical?((i+1)%n)*w+j:j*w+(i+1)%n)
    for(let k=0;k<3;k++){
      const d=Math.abs(data[a+k]-data[b+k])
      if(i===n-1)seam+=d
      else inside+=d
    }
  }
  return [seam/(3*m),inside/(3*m*(n-1))].map(v=>+v.toFixed(4))
}
async function run(){
  assert(input&&(test||out),'Pass --test or sheet.png output-directory')
  const [W,H]=plan.sheetPx, report=[]
  let sheet
  if(!test){
    sheet=sharp(input).toColourspace('srgb').removeAlpha()
    const meta=await sheet.metadata()
    assert.deepEqual([meta.width,meta.height],[W,H])
    fs.mkdirSync(out,{recursive:true})
  }
  for(const [index,t] of plan.islands.entries()){
    const [x,y,w,h]=t.rect, both=t.wrap[1]==='repeat'
    assert(x>=0&&y>=0&&x+w<=W&&y+h<=H&&w>=pad&&h>=pad)
    for(const other of plan.islands.slice(0,index)){
      const [a,b,c,d]=other.rect
      assert(x+w<=a||a+c<=x||y+h<=b||b+d<=y)
    }
    assert.deepEqual(t.metres.map(m=>m*256),t.runtimePx)
    assert.deepEqual(t.runtimePx.map(n=>4*n),[w,h])
    const src=test?Buffer.alloc(w*h*3):await sheet.clone().extract({left:x,top:y,width:w,height:h}).raw().toBuffer()
    if(test)for(let i=0;i<w*h;i++){
      src[3*i]=i%w%251;src[3*i+1]=Math.floor(i/w)%241;src[3*i+2]=index*90
    }
    // Align paired texels across repeat axes. Retain the original master.
    if(!test)for(const axis of both?[0,1]:[0]){
      const span=t.name==='rail'?96:32
      for(let j=0;j<(axis?w:h);j++)for(let i=0;i<span;i++){
        const a=3*(axis?i*w+j:j*w+i), b=3*(axis?(h-1-i)*w+j:j*w+w-1-i)
        const mix=.25*(1+Math.cos(Math.PI*Math.max(i-3,0)/(span-3)))
        for(let k=0;k<3;k++){
          const u=src[a+k],v=src[b+k]
          src[a+k]=Math.round(u+(v-u)*mix)
          src[b+k]=Math.round(v+(u-v)*mix)
        }
      }
    }
    const pw=w+2*pad,ph=h+2*pad,buf=padded(src,w,h,both)
    if(test)for(let j=0;j<ph;j++)for(let i=0;i<pw;i++){
      const s=((both?wrap:clamp)(j-pad,h)*w+wrap(i-pad,w))*3
      for(let k=0;k<3;k++)assert.equal(buf[(j*pw+i)*3+k],src[s+k])
    }
    const name=t.name+'-padded.png'
    if(!test)await raw(buf,pw,ph).png().toFile(path.join(out,name))
    const mips=[]
    let pixels=src, a=w,b=h
    for(;;){
      mips.push({px:[a,b],U:step(pixels,a,b,false),V:both?step(pixels,a,b,true):null})
      if(a===1&&b===1)break
      const A=Math.max(1,a/2), B=Math.max(1,b/2)
      // Aligned 2x2 box filtering in linear light, no adjacent island samples.
      const next=Buffer.alloc(A*B*3)
      for(let j=0;j<B;j++)for(let i=0;i<A;i++)for(let k=0;k<3;k++){
        const p=(2*j*a+2*i)*3+k, dx=a>1?3:0, dy=b>1?a*3:0
        const v=(lut[pixels[p]]+lut[pixels[p+dx]]+lut[pixels[p+dy]]+lut[pixels[p+dx+dy]])/4
        next[(j*A+i)*3+k]=Math.round(255*(v<=0.0031308?12.92*v:1.055*v**(1/2.4)-0.055))
      }
      pixels=next;a=A;b=B
      if(test)for(let k=2;k<pixels.length;k+=3)assert.equal(pixels[k],index*90)
      if(!test&&a===t.runtimePx[0])await raw(pixels,a,b).png().toFile(path.join(out,t.name+'-base.png'))
    }
    report.push({...t,file:name,paddedPx:[pw,ph],innerPx:[pad,pad,w,h],innerUV:[pad/pw,pad/ph,1-pad/pw,1-pad/ph],mips})
    console.log(t.name,pw,ph,mips.length,'levels')
  }
  if(!test)fs.writeFileSync(path.join(out,'uv.json'),JSON.stringify({...plan,source:path.basename(input),stepUnits:'[seam, interior] mean RGB step in 8-bit values',islands:report},null,2))
}
const lut=Array.from({length:256},(_,i)=>{let c=i/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4})
run().catch(e=>{console.error(e);process.exitCode=1})
