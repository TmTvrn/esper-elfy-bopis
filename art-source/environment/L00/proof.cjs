// Diagnostic, isolated diffuse-only floor. Screen height 600 px, FOV 60 degrees.
// No shared viewer dependencies. Compare color and spatial repetition only.
const sharp=require('sharp'), fs=require('node:fs'), path=require('node:path')
const dir=process.argv[2], W=720,H=480, {islands}=require(path.join(path.resolve(dir),'uv.json'))
async function run(){
 const maps=[]
 for(const tile of islands){
  const [w,h]=tile.runtimePx
  const file=path.join(dir,tile.name+'-base.png'), levels=[]
  for(let s=1;s<=w;s*=2){
   const a=w/s,b=Math.max(1,h/s)
   const d=await sharp(file).resize(a,b,{fit:'fill',kernel:'linear'}).raw().toBuffer()
   levels.push({d,a,b})
  }
  maps.push(levels)
 }
 const frames=[]
 for(const [eye,tilt] of [[1.62,.86],[1.03,.36],[3.2,.38]]){
  for(const night of [false,true]){
   const data=Buffer.alloc(W*H*3,22)
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const q=(j-H/2)*Math.tan(Math.PI/6)*2/H
    const den=Math.sin(tilt)+q*Math.cos(tilt)
    if(den<=0)continue
    const z=eye*(Math.cos(tilt)-q*Math.sin(tilt))/den
    if(z>30)continue
    const x=eye*(i-W/2)*2*Math.tan(Math.PI/6)/H/den
    const b=Math.abs(x), band=b<1.25?0:b<1.5?1:b<1.625?2:0
    const u=band?z/2:x/2, v=band===1?(1.5-b)*4:band===2?(1.625-b)*8:z/2
    const lod=Math.max(0,Math.min(9,Math.round(Math.log2(256*eye*2*Math.tan(Math.PI/6)/H/(den*den)))))
    const {a,d,b:h}=maps[band][lod]
    const offset=(Math.floor((u-Math.floor(u))*a)+a*(h-1-Math.floor((v-Math.floor(v))*h)))*3
    const pool=Math.exp(-((b-1.3)**2+(z%4-2)**2)*1.1)
    for(let k=0;k<3;k++){
     const light=night?[.18,.31,.40][k]+pool*[1,.58,.22][k]:[1.12,1.04,.98][k]
     data[(j*W+i)*3+k]=Math.min(255,Math.round(d[offset+k]*light**(1/2.2)))
    }
   }
   frames.push({input:data,raw:{width:W,height:H,channels:3},top:Math.floor(frames.length/2)*H,left:night?W:0})
  }
 }
 await sharp({create:{width:W*2,height:H*3,channels:3,background:'black'}}).composite(frames).webp({quality:94}).toFile(path.join(dir,'light-check.webp'))
 const tile=await sharp(path.join(dir,'paving-base.png')).resize(320,320).png().toBuffer()
 await sharp({create:{width:960,height:960,channels:3,background:'black'}}).composite([{input:tile,tile:true}]).webp({quality:96}).toFile(path.join(dir,'repeat.webp'))
}
run().catch(e=>{console.error(e);process.exitCode=1})
