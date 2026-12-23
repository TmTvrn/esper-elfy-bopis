import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

// A dollhouse the size of a travelling case, viewed head-on across the lagoon.
// Both faces open. Keep the stepped approach and the loose red couch on the 2.1 × .7 m table.
export function bubbleVilla(x,y,z){
 const {box,put}=ctx
 const rose='#ff6091',pink='#ff9ca1',plum='#632666',sea='#178488',gold='#ffbc61'
 const disc=(h,w,r,d,c)=>put('post',x,y+h,z,w,r,d,c)
 disc(.23,1.01,.46,.325,'#29315a')
 for(let i=0;i<26;i++){
    const t=tau*i/26
    put('post',x+cos(t),y+.232,z+.318*sin(t),.027,.407,.021,'#4c4b86')
 }
 disc(.034,1.04,.067,.346,gold)
 disc(.474,1.047,.066,.348,gold)
 disc(.514,1.021,.025,.333,sea)
 const u=x-.13
 put('seed',u,y+.977,z,.505,.467,.279,rose)
 for(const s of [-1,1]){
    // Portholes with a rolled lip and a stripe of reflected sky.
    const window=(dx,h,v,w,r)=>{
       put('seed',u+dx,y+h,z+s*v,w,r,.042,pink)
       put('seed',u+dx,y+h,z+s*(v+.02),w*.82,r*.83,.037,plum)
       put('round',u+dx-w*.28,y+h+r*.32,z+s*(v+.053),w*.28,r*.2,.008,'#94ffea',0,0,0,true)
    }
    // A bay window above an open arch differentiates the home from a face.
    window(0,1.15,.258,.207,.137)
    for(let i=-1;i<=1;i++)box(u+.077*i,y+1.15,z+s*.315,.012,.216-.036*Math.abs(i),.014,gold)
    put('half',u,y+.812,z+s*.285,.314,.142,.063,pink)
    put('half',u,y+.812,z+s*.304,.252,.117,.035,plum)
    box(u,y+.748,z+s*.3,.252,.131,.043,plum)
    for(const k of [-1,1])box(u+.139*k,y+.749,z+s*.301,.027,.128,.032,pink)
    box(u,y+.714,z+s*.327,.235,.047,.012,'#ffbd6a',0,0,0,true)
    for(const k of [-1,1]){
       window(k*.311,.941,.203,.106,.103)
       window(k*.268,1.191,.187,.064,.078)
       put('round',u+k*.43,y+.619,z+s*.112,.16,.132,.13,k*s>0?'#66ddc3':'#ff9164')
    }
    for(let i=0;i<5;i++)box(u,y+.55+i*.035,z+s*(.328-i*.025),.351-i*.026,.047,.043,i%2?rose:pink)
 }
 for(let j=-1;j<=1;j++)put('round',u+.132*j,y+1.413-.024*Math.abs(j),z,.045,.034,.042,gold)
 const red='#dc244c',a=x+.634
 box(a,y+.591,z,.365,.098,.182,red)
 box(a,y+.67,z+.063,.348,.138,.063,'#fa3b53')
 for(const s of [-1,1]){
    box(a+s*.165,y+.649,z-.014,.053,.098,.156,red)
    box(a+s*.126,y+.543,z,.037,.034,.098,gold)
    box(a+s*.065,y+.641,z-.033,.12,.023,.115,'#ff5963')
 }
}
