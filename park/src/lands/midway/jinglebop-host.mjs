// Jinglebop, the costumed Midway host, in a lit meeting ring with a cordon and an escort.
import {cos,sin} from '../../core/scene-context.mjs'
import {mixPoints} from '../../core/points.mjs'
export function buildGreetingPocket(kit){
 const {put,tube,beam,frame,FL,LIME,TAN,PINK,YEL,AQUA,CORAL,BRASS,BRASS2,PLUM,CREAM,facePlate,marquee,band,PI,tau}=kit
 // GREETING POCKET: "Jinglebop", the Midway host, stands in a lit ring at (30.4, 26.9) facing the lifts, inside a stanchion cordon; the wrangler (escort) stands at the east gate.
 // Costume read: neck ring seam, back zip with a pull tab, wrist cuffs with straps, a mesh smile panel, ventilation grille, boot tops, and a lanyard staff badge.
 // =====================================================================================================
 {
  const HX=30.4,HZ=26.9
  put('post',HX,FL+.01,HZ,1.1,.02,1.1,'#12586a')
  put('post',HX,FL+.022,HZ,.82,.012,.82,'#1c3a6e')
  put('band',HX,FL+.03,HZ,1.12,1.12,1.0,'#ffcf4a',PI/2,0,0,true)
  put('band',HX,FL+.03,HZ,1.3,1.3,1.0,PINK,PI/2,0,0,true)
  for(let k=0;k<8;k++){const a=k*tau/8;put('box',HX+.46*cos(a),FL+.03,HZ+.46*sin(a),.5,.012,.07,[YEL,AQUA][k%2],0,-a,0,true)}
  // cordon: eight stanchions, ropes between them, a gap on the west (lift) side where the guests come in
  const SR=1.38,posts=[]
  for(let k=0;k<8;k++){const a=k*tau/8+PI/8;posts.push([HX+SR*cos(a),HZ+SR*sin(a),a])}
  posts.forEach(([x,z],k)=>{if(k===4)return;put('post',x,FL+.004,z,.14,.008,.14,'#140a24');put('post',x,FL+.45,z,.03,.9,.03,BRASS);put('post',x,FL+.02,z,.09,.04,.09,BRASS2);put('seed',x,FL+.93,z,.06,.06,.06,k%2?PINK:YEL,0,0,0,true)})
  for(let k=0;k<8;k++){const a1=posts[k],a2=posts[(k+1)%8];if(k===3||k===4)continue;beam([a1[0],FL+.82,a1[1]],[a2[0],FL+.82,a2[1]],.014,k%2?CORAL:'#8a2a4a')}
  // the host: frame at ring centre, facing the lifts (west, a little south of north: toward (26,28.5))
  const th=Math.atan2(28.5-HZ,26-HX),f=frame(HX,FL,HZ,th)
  const TEAL2='#22b8aa',LIL='#c9a8ff'
  // Grounded contrapposto mascot stance: thick dark-plum soles flush on the ring disc (h 0.028) with forward-pointing toe domes and striped bell boots.
  f.part('post',0,.032,.02,.46,.006,.38,'#0f1c3a')                                  // contact shadow under Jinglebop
  for(const [s,fu,fv] of [[-1,-.19,.08],[1,.18,-.04]]){
   f.part('post',fu,.055,fv+.04,.185,.054,.23,'#241438')                           // rubber mascot sole seated on ring
   f.part('dome',fu,.075,fv+.12,.165,.13,.17,s>0?CORAL:'#fff1c4')                  // forward toe cap
   f.part('flute',fu,.23,fv,.16,.32,.16,s>0?CORAL:'#fff1c4')                       // striped bell boots
   f.part('post',fu,.25,fv,.165,.05,.165,s>0?'#fff1c4':CORAL)
   f.part('post',fu,.39,fv,.16,.032,.16,'#3a2850')                                 // boot-top seam
   f.part('round',s*.16,.65,fv*.5,.17,.3,.17,TEAL2)                                // puffy legs
  }
  f.part('round',.01,1.0,0,.4,.46,.36,TEAL2)                                       // big belly suit body
  f.part('post',.01,.82,0,.35,.04,.35,'#3a2850')                                   // belt seam
  f.part('post',.01,1.34,0,.2,.06,.2,'#3a2850')
  f.part('band',.01,1.4,0,.26,.26,3.0,CORAL,0,PI/2)                                // neck ruffle ring: the neck seam
  f.part('box',.01,1.05,.355,.015,.62,.02,TAN)                                     // front zip line
  for(let i=0;i<10;i++)f.part('box',.01,.78+i*.055,.36,.09,.012,.02,'#fff1c4')
  f.part('box',.32,1.02,.2,.012,.5,.12,'#ffb02e')                                  // side seam stitched panel (right)
  f.part('box',-.3,1.02,.2,.012,.5,.12,'#ffb02e')
  f.part('box',.01,1.12,-.35,.02,.7,.02,TAN)                                       // back zip
  f.part('box',.01,1.0,-.37,.05,.09,.02,YEL)                                       // pull tab
  f.part('box',-.13,1.2,.325,.16,.12,.03,'#1c1230')                                // ventilation grille on the chest
  for(let i=0;i<4;i++)f.part('box',-.13,1.16+i*.03,.34,.14,.01,.01,TEAL2)
  // head: playfully tilted big pale dome, two big eyes, mesh smile panel, a chin seam, three springy bobbles
  const ht=-.085,hcs=cos(ht),hsn=sin(ht)
  const hp=(lu,lh,lv)=>[.01+lu*hcs-(lh-1.52)*hsn,1.52+lu*hsn+(lh-1.52)*hcs,lv]
  f.part('round',...hp(0,1.78,0),.38,.4,.36,LIL,ht)
  f.part('post',.01,1.52,0,.3,.03,.3,'#3a2850')                                    // chin seam
  for(const s of [-1,1]){
   f.part('seed',...hp(s*.16,1.95,.3),.1,.1,.06,'#ffffff',ht);f.part('seed',...hp(s*.16,1.95,.345),.05,.05,.03,'#1c1230',ht)
   tube([f.at(...hp(s*.14,2.11,0)),f.at(...hp(s*.26,2.28,.02)),f.at(...hp(s*.36,2.42,.04))],.015,CORAL,false,true)
   put('seed',...f.at(...hp(s*.37,2.45,.04)),.062,.062,.062,s>0?PINK:YEL,0,0,0,true)
  }
  tube([f.at(...hp(0,2.14,0)),f.at(...hp(.04,2.31,.02)),f.at(...hp(.06,2.47,.03))],.015,CORAL,false,true)
  put('seed',...f.at(...hp(.06,2.51,.03)),.062,.062,.062,AQUA,0,0,0,true)
  for(let i=0;i<9;i++){
   const x=-.17+i*.0425,yy=1.68+.07*((x/.17)**2)
   f.part('box',...hp(x,yy,.37),.05,.06,.03,'#1c1230',ht)
   f.part('box',...hp(x,yy,.386),.03,.04,.01,'#8a7ab0',ht)                         // curved mesh smile panel
  }
  for(const s of [-1,1])f.part('seed',...hp(s*.2,1.76,.34),.045,.045,.02,PINK,ht)  // cheek dots
  // lively asymmetrical greeting arms: high joyful wave on +u side, open inviting gesture on -u side, forearm-aligned wrist cuffs and splayed coral mitts
  const v3=(a,b)=>[b[0]-a[0],b[1]-a[1],b[2]-a[2]]
  const unit3=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]}
  const add3=(a,b,sc=1)=>[a[0]+b[0]*sc,a[1]+b[1]*sc,a[2]+b[2]*sc]
  const uAxis=unit3(v3(f.at(0,0,0),f.at(1,0,0)))
  function jArm(sh,el,hd,spread,thumbDir){
   beam(sh,el,.095,TEAL2);beam(el,hd,.088,TEAL2)
   put('seed',...sh,.13,.13,.13,TEAL2);put('seed',...el,.105,.105,.105,TEAL2)
   beam(mixPoints(el,hd,.7),mixPoints(el,hd,.86),.098,'#3a2850')                           // forearm-aligned wrist cuff
   beam(mixPoints(el,hd,.75),mixPoints(el,hd,.82),.106,YEL)                                // yellow wrist strap
   put('seed',...hd,.105,.105,.09,CORAL)
   const d=unit3(v3(el,hd))
   for(const k of [-1,0,1])put('seed',...add3(add3(hd,d,.105+(k?0:.022)),spread,k*.052),.044,.048,.044,CORAL)
   put('seed',...add3(add3(hd,d,.03),thumbDir,.095),.044,.044,.044,CORAL)
  }
  jArm(f.at(.39,1.24,.02),f.at(.74,1.44,.1),f.at(.86,1.94,.2),uAxis,[-uAxis[0],-uAxis[1],-uAxis[2]])
  jArm(f.at(-.39,1.22,.02),f.at(-.68,1.06,.14),f.at(-.64,1.32,.48),uAxis,[0,1,0])
  // lanyard and staff badge on the chest: lime strap, white badge with a tick and a red edge
  beam(f.at(-.09,1.3,.31),f.at(.01,.95,.37),.012,LIME);beam(f.at(.11,1.3,.31),f.at(.01,.95,.37),.012,LIME)
  f.part('box',.01,.88,.385,.2,.14,.02,'#ffffff')
  f.part('box',.01,.93,.395,.2,.035,.012,'#e53b4f')
  facePlate(f,.01,.86,.398,.17,.08,'badge',(a,w,h)=>{a.fillStyle='#fff';a.fillRect(0,0,w,h);a.fillStyle='#1c1230';a.font=`900 ${Math.round(h*.7)}px sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText('STAFF',w/2,h/2,w*.9)})

  // meet-here sign west of the ring: a round lit disc on a post, with a "costumed staff" plaque
  {
   const sx=28.3,sz=27.2,fs=frame(sx,FL,sz,PI)
   fs.part('post',0,.004,0,.28,.008,.28,'#140a24')
   fs.part('post',0,.7,0,.03,1.4,.03,BRASS)
   fs.part('post',0,.05,0,.2,.1,.2,BRASS2)
   fs.part('post',0,1.65,-.02,.5,.06,.5,PLUM,0,PI/2)
   facePlate(fs,0,1.65,.02,.95,.95,'meet',(a,w,h)=>{a.fillStyle='#2e1747';a.beginPath();a.arc(w/2,h/2,w/2-4,0,7);a.fill();a.strokeStyle='#ffb845';a.lineWidth=16;a.stroke();a.fillStyle='#ffd43a';a.font=`900 ${Math.round(h*.22)}px sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText('MEET',w/2,h*.38,w*.7);a.fillText('HERE',w/2,h*.6,w*.7);a.fillStyle='#ff5fb8';a.beginPath();for(let i=0;i<10;i++){const r=i%2?9:20,an=-Math.PI/2+i*Math.PI/5;a.lineTo(w/2+r*Math.cos(an),h*.8+r*Math.sin(an))}a.fill()})
   for(let i=0;i<14;i++){const a=i*tau/14;fs.part('seed',.5*cos(a),1.65+.5*sin(a),.03,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true)}
   fs.part('box',0,1.05,.07,.62,.16,.04,CREAM)
   facePlate(fs,0,1.05,.095,.58,.13,'costumed',marquee('COSTUMED STAFF','#f6ead0','#2e1747','#2e1747'))
  }
  // the wrangler (escort): a slim 1.6 m alien in a lime vest with a visor cap, lanyard, clipboard and ESCORT badge, standing at the east gate
  {
   const WX=32.3,WZ=27.2,w=frame(WX,FL,WZ,Math.atan2(28.5-WZ,26-WX))
   w.part('post',0,.004,.04,.28,.008,.24,'#140a24')
   for(const s of [-1,1]){w.part('post',s*.09,.3,0,.055,.6,.055,'#2b2a4a');w.part('box',s*.09,.03,.05,.12,.06,.22,'#1c1230')}
   w.part('round',0,.95,0,.24,.38,.17,'#3a3a6a')
   w.part('box',0,.95,.01,.42,.44,.3,'#b6ff1f')                                       // hi-vis vest
   w.part('box',0,.95,.17,.42,.05,.02,'#fff1c4');w.part('box',0,.82,.17,.42,.05,.02,'#fff1c4')
   w.part('round',0,1.4,0,.17,.2,.16,'#8fe4d8')
   w.part('post',0,1.5,.0,.185,.07,.185,'#2e1747')                                    // cap band
   w.part('box',0,1.5,.2,.2,.03,.14,'#2e1747')                                       // visor
   for(const s of [-1,1])w.part('seed',s*.07,1.4,.15,.04,.04,.03,'#1c1230')
   beam(w.at(-.1,1.22,.1),w.at(0,.95,.19),.01,'#fff');beam(w.at(.1,1.22,.1),w.at(0,.95,.19),.01,'#fff')
   w.part('box',0,.9,.215,.12,.08,.015,'#fff');w.part('box',0,.93,.225,.12,.025,.01,'#e53b4f')
   // articulated arms: right arm gestures politely toward Jinglebop's ring entrance; left arm holds the clipboard with schedule sheet
   beam(w.at(-.24,1.12,0),w.at(-.34,.96,.08),.04,'#3a3a6a');beam(w.at(-.34,.96,.08),w.at(-.42,1.08,.28),.036,'#3a3a6a')
   put('seed',...w.at(-.42,1.08,.28),.046,.046,.046,'#8fe4d8')
   beam(w.at(.24,1.12,0),w.at(.3,.94,.12),.04,'#3a3a6a');beam(w.at(.3,.94,.12),w.at(.28,1.02,.32),.036,'#3a3a6a')
   put('seed',...w.at(.28,1.02,.32),.046,.046,.046,'#8fe4d8')
   w.part('box',.28,1.05,.37,.21,.28,.02,'#ffd43a',0,-.15)
   w.part('box',.28,1.04,.385,.17,.22,.008,'#ffffff',0,-.15)
   w.part('box',.28,1.165,.366,.08,.03,.024,BRASS2,0,-.15)
   for(const s of [-1,1]){beam(w.at(s*.08,1.55,0),w.at(s*.18,1.8,0),.012,'#2e1747');put('seed',...w.at(s*.18,1.82,0),.045,.045,.045,s>0?PINK:YEL,0,0,0,true);w.part('box',s*.19,1.42,0,.04,.16,.12,'#8fe4d8')}
   w.part('seed',0,1.42,.16,.05,.05,.03,'#ffffff')
  }
 }
 // =====================================================================================================
}
