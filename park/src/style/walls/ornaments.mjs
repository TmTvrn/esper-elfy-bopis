// Flat outlines and small shapes that every land's walls are decorated with.
import {shade as hood,tau,PI,cos,sin,mix} from '../../core/prop-kit.mjs'

// A small shade on a wall or a post: the light falls down, nobody looks into it.
export const cup=(b,c,x,y,z,R=.12,col=c.metal,n=6)=>hood(b,x,y,z,[[R,-R*.8],[R*.8,R*.3],[R*.25,R*.8]],col,c.glow,{n,up:R*.45,r:R*.35})
export const star8=(R,r)=>Array.from({length:16},(_,i)=>{const a=i*tau/16+PI/2,q=i%2?r:(i%4?R*.68:R);return [q*cos(a),q*sin(a)]})
export const star5=(R,r)=>Array.from({length:10},(_,i)=>{const a=i*tau/10+PI/2,q=i%2?r:R;return [q*cos(a),q*sin(a)]})
export const moon=R=>[...Array.from({length:9},(_,i)=>{const a=PI/2+PI*i/8;return [R*cos(a),R*sin(a)]}),...Array.from({length:7},(_,i)=>{const a=PI*1.5-PI*(i+1)/8;return [R*.45*cos(a),R*sin(a)]})]
const gearPts=(R,n,d)=>Array.from({length:n*4},(_,i)=>{const a=i*tau/(n*4),q=(i%4<2)?R:R-d;return [q*cos(a),q*sin(a)]})
export function gear(b,x,y,z,R,n,d,col,hub,th=.06){
 const small=R<.22
 b.slab(gearPts(R,small?6:Math.min(n,9),R*.24),th,x,y,z,{c:col});b.cyl(R*.45,th+.03,x,y,z,{c:hub,rx:PI/2,n:6})
 if(!small)for(let i=0;i<3;i++)b.box(R*.12,R*.9,.02,x,y,z-th/2-.024,{c:col,rz:i*PI/3})
}
// A flat two-faced-to-front leaf from its stalk, `len` long, turned `a` from upright.
export function leaf(b,x,y,z,len,a,col,wid=.12,lift=.05){
 const ux=sin(a),uy=cos(a),px=uy,py=-ux,w=len*wid*2.6
 const p=(t,s,dz=0)=>[x+ux*len*t+px*w*s,y+uy*len*t+py*w*s,z-dz]
 const o=p(0,0),l=p(.45,-.5),r=p(.45,.5),m=p(.5,0,lift),e=p(1,0)
 const L=mix(col,'#ffffff',.16),R=mix(col,'#000000',.14)
 b.tri(o,m,l,{c:L});b.tri(l,m,e,{c:L});b.tri(o,r,m,{c:R});b.tri(m,r,e,{c:R})
}
export function crystal(b,x,y,z,r,len,col,a=0,o={}){
 b.at(x,y,z,0,()=>b.lathe([[r*.7,0],[r,len*.65],[0,len]],0,0,0,{c:col,n:5,rz:a,...o}))
}
