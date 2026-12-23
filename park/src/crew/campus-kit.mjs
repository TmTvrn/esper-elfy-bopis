// Shared by the three rooms of the crew campus: palette, floor level and the lantern-tree, planting and figure builders.
import * as T from 'three'
import {V,ctx,cos,sin} from '../core/scene-context.mjs'
import {randomAt} from '../core/random.mjs'
import {Y,CEIL,TAU,WOOD,BARK,AMBER,AMBERL,PEACH,LEAF,INK,CREAM,IVORY} from './campus-kit.mjs'
export const Y=6.08, CEIL=Y+5.1, TAU=Math.PI*2
// Shared crew-campus palette
export const WOOD=['#b9824f','#d19a62','#9a6a41'], BARK='#6e4630', AMBER='#ff964d', AMBERL='#ffb15c', PEACH='#ffc58a'
export const LEAF=[['#2c5e4f','#3f8561','#69b078','#9bd28a'],['#355f55','#4f8f6a','#86c284','#b8e08f'],['#2a4f5c','#3b7c78','#63b59a','#9ad7a8']]
export const INK='#231d40', CREAM='#f1e6c8', IVORY='#fff2cd'

export function createCampusKit(){
 const {put,box,pad,beam,sign}=ctx
 let cur='crew1'
 const group=k=>{cur=k;ctx.group(k)}
 const rect=(x0,z0,x1,z1,y,h,c,lit=false)=>box((x0+x1)/2,y+h/2,(z0+z1)/2,x1-x0,h,z1-z0,c,0,0,0,lit)
 const up=new T.Vector3(0,1,0)
 // a cone from a to b (leaf, spike, light ray)
 function cone(a,b,r,c,lit=false,kind='spire'){
    const u=V(...b).sub(V(...a)),q=new T.Quaternion().setFromUnitVectors(up,u.clone().normalize())
    put(kind,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,u.length(),r,c,q,0,0,lit)
 }
 // vertical slats along x or z
 function slats(x0,z0,x1,z1,y,h,n,cols,thick=.07,w=.2,lit=false){
    for(let i=0;i<n;i++){
       const t=n>1?i/(n-1):.5, x=x0+(x1-x0)*t, z=z0+(z1-z0)*t
       if(Math.abs(x1-x0)>=Math.abs(z1-z0))box(x,y+h/2,z,w,h,thick,cols[i%cols.length],0,0,0,lit)
       else box(x,y+h/2,z,thick,h,w,cols[i%cols.length],0,0,0,lit)
    }
 }
 const planter=(x0,z0,x1,z1,h,body=WOOD[2],soil='#3a2c2c')=>{rect(x0,z0,x1,z1,Y,h,body);rect(x0+.05,z0+.05,x1-.05,z1-.05,Y+h-.02,.06,soil)}
 // a soft shrub: round clumps, some blooms
 function bush(x,y,z,r,hue=0,bloom=null,k=0){
    const g=LEAF[hue]
    for(let i=0;i<3;i++){
       const a=i*2.3+k*1.7+x
       put('round',x+cos(a)*r*.38,y+r*(.34+.1*i),z+sin(a)*r*.38,r*.62,r*.46,r*.62,g[(i+k)%3],0,a)
    }
    put('round',x,y+r*.72,z,r*.5,r*.34,r*.5,g[3])
    if(bloom)put('seed',x+cos(k)*r*.3,y+r*.9,z+sin(k)*r*.3,r*.1,r*.1,r*.1,bloom,0,0,0,true)
 }
 // fern: radiating blades
 function fern(x,y,z,r,hue=0,k=0){
    const g=LEAF[hue]
    for(let i=0;i<7;i++){
       const a=i*TAU/7+k
       cone([x,y,z],[x+cos(a)*r,y+r*(.55+.35*randomAt(i+k)),z+sin(a)*r],r*.17,g[(i+k)%4])
    }
 }
 // The crew thread: a lantern tree. Timber trunk, a layered canopy of round clumps, amber seed lanterns on cords.
 function tree(x,z,s=1,hue=0,H=2.5,y=Y,k=0){
    const g=LEAF[hue]
    beam([x,y,z],[x+.05*s,y+H,z],.17*s,BARK)
    put('post',x,y+.04,z,.42*s,.08,.42*s,BARK)
    for(let i=0;i<4;i++){
       const a=i*1.6+k*.9+x, r=.95*s, bx=x+cos(a)*r, bz=z+sin(a)*r, by=y+H+.25*s+.35*s*randomAt(i+k+x)
       beam([x,y+H*.78,z],[bx,by,bz],.06*s,BARK)
       put('round',bx,by+.3*s,bz,.92*s,.6*s,.92*s,g[(i+k)%3],0,a)
       if(i%2===k%2){
          const lx=bx+cos(a+1.2)*.45*s,lz=bz+sin(a+1.2)*.45*s
          beam([lx,by+.2,lz],[lx,by-.5*s,lz],.012,BARK)
          put('seed',lx,by-.66*s,lz,.13,.17,.13,AMBER,0,0,0,true)
       }
    }
    put('round',x,y+H+.55*s,z,1.2*s,.78*s,1.2*s,g[2])
    put('round',x+.2*s,y+H+1.05*s,z-.1*s,.8*s,.54*s,.8*s,g[3])
    put('seed',x-.3*s,y+H+.15*s,z+.55*s,.12,.16,.12,AMBER,0,0,0,true)
 }
 // a seed lantern hung from the ceiling
 const lantern=(x,y,z,c=AMBER,r=.16)=>{beam([x,y,z],[x,CEIL,z],.012,BARK);put('seed',x,y,z,r,r*1.3,r,c,0,0,0,true)}
 // skylight well: lit panel flush with the ceiling, a splayed frame, and a daylight patch on the floor
 function well(x,z,w,d,frame='#e9d9b4',patch=true,rays=false){
    box(x,CEIL-.02,z,w,.05,d,'#fff6d6',0,0,0,true)
    for(const s of [-1,1]){
       box(x+s*(w/2+.06),CEIL-.2,z,.12,.4,d+.24,frame)
       box(x,CEIL-.2,z+s*(d/2+.06),w+.24,.4,.12,frame)
    }
    if(patch)box(x,Y+.012,z,w*.8,.02,d*.8,'#e8e3b1',0,0,0,true)
    if(rays)for(const sx of [-1,1])for(const sz of [-1,1])
       cone([x+sx*(w/2-.1),CEIL-.3,z+sz*(d/2-.1)],[x+sx*w*.5,Y+.1,z+sz*d*.5],.05,'#fff0b8',true,'post')
 }
 // alien crew figure (original anatomy: flared body, round head, stalk eyes)
 function fig(x,z,f,c,sit=0,y=Y){
    if(ctx.P?.streets)return // the park's own people take these places (plan_loop.py)
    const back=cur;ctx.group('people1')
    const hx=cos(f),hz=sin(f)
    if(sit){
       for(const s of [-1,1]){
          beam([x-hz*s*.12,y+.46,z+hx*s*.12],[x-hz*s*.12+hx*.38,y+.46,z+hx*s*.12+hz*.38],.07,INK)
          beam([x-hz*s*.12+hx*.38,y+.46,z+hx*s*.12+hz*.38],[x-hz*s*.12+hx*.42,y+.06,z+hx*s*.12+hz*.42],.065,INK)
       }
    }else for(const s of [-1,1])beam([x-hz*s*.12,y+.03,z+hx*s*.12],[x-hz*s*.1,y+.74,z+hx*s*.1],.075,INK)
    const by=y+(sit?.5:.74)
    put('flute',x,by+.28,z,.38,.62,.28,c,Math.PI,-f,0)
    put('round',x,by+.82,z,.3,.28,.26,'#55babb',0,-f,0)
    for(const s of [-1,1]){
       put('seed',x+hx*.22-hz*s*.1,by+.86,z+hz*.22+hx*s*.1,.06,.075,.055,INK)
       cone([x-hz*s*.08,by+1.04,z+hx*s*.08],[x-hz*s*.12,by+1.36,z+hx*s*.12],.035,'#55babb')
       put('seed',x-hz*s*.12,by+1.38,z+hx*s*.12,.05,.05,.05,AMBERL,0,0,0,true)
    }
    ctx.group(back)
 }

 const i0=x=>(Math.round(x)%3+3)%3
 return {put,box,beam,sign,group,rect,cone,slats,planter,bush,fern,tree,lantern,well,fig,i0,pad}
}
