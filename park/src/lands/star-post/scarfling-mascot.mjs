// Scarfling, a candidate park mascot on a dais in the north-east corner of the Star Post. Studio sheet #032; no final mascot has
// been chosen. Teal crescent body, ribbon curls, three yellow eyes and a coral knit scarf. The perfume bottle is left out.
import {ctx,cos,sin} from '../../core/scene-context.mjs'

export function buildScarflingMascot(){
 const {put,beam,tube,sign,group}=ctx
 {
   group('mascot0')
   const ox=-9.6,oz=14.7,fa=-.74,fx=cos(fa),fz=sin(fa),rx=sin(fa),rz=-cos(fa),ry=Math.atan2(rz,rx)
   const L=(lx,ly,lz)=>[ox+rx*lx+fx*lz,.08+ly,oz+rz*lx+fz*lz]
   put('post',ox,.14,oz,1.1,.12,1.1,'#2b2160');put('post',ox,.24,oz,1.0,.07,1.0,'#ff6fb5')
   // crescent body: blobs along a U-arc, tapering to the horns
   for(let k=0;k<9;k++){const t=-1+k/4,s=.5-.2*Math.abs(t)*.7+.0;put('round',...L(t*.7,1.0+.72*t*t,0),s*.85,s*1.0,s*.75,k%2?'#7fe0d6':'#6fd6d0')}
   put('round',...L(0,.82,.0),.58,.5,.52,'#a8efe4')
   // eyes: three yellow, pupils black and slightly offset
   for(const dx of [-.3,0,.3])put('seed',...L(dx,1.02,.5),.14,.14,.08,'#f7c21e',0,ry,0),put('seed',...L(dx+.02,1.0,.57),.055,.055,.035,'#1a1020',0,ry,0)
   put('band',...L(0,.78,.56),.07,.07,.07,'#ff7a72',0,ry,0)
   // scarf: coral knit collar with ribs
   put('flute',...L(0,.46,0),.62,.34,.62,'#ff8a80');for(const y of [.35,.46,.57])put('post',...L(0,y,0),.64,.02,.64,'#e65c58')
   // arm nub (no perfume)
   beam(L(.55,.5,.1),L(.85,.7,.2),.05,'#6fd6d0');put('seed',...L(.88,.72,.2),.07,.07,.07,'#6fd6d0')
   // ribbon curls: translucent cyan tubes spiralling from the horns, pink star and an orange hair clip
   tube([L(-.62,1.55,0),L(-.78,1.95,.0),L(-.55,2.3,0),L(-.25,2.1,0),L(-.4,1.85,0)],.05,'#bfe9f2',false,true)
   tube([L(.62,1.55,0),L(.8,1.9,0),L(.55,2.35,0),L(.2,2.2,0),L(.35,1.95,0)],.05,'#bfe9f2',false,true)
   const st=L(-.78,2.1,.04);for(let k=0;k<2;k++)put('box',...st,.2,.06,.04,'#f2559f',0,ry,k*.785+.4);put('round',...L(.82,1.75,.04),.13,.05,.05,'#ff8a2c',0,ry,0)
   // Candidate placard: a clear sign so nobody reads this as the chosen mascot.
   const pl=L(0,.4,1.35);beam([pl[0],.08,pl[2]],[pl[0],.3,pl[2]],.03,'#2b2160')
   sign(ctx.P.streets?'Scarfling':'Scarfling · candidate',...pl,1.6,.3,'#2b2160',Math.atan2(fx,-fz),'#ffe9a8')
 }
}
