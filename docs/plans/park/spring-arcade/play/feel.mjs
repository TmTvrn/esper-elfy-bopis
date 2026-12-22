// The sounds of the work that the park's own cues do not have: a lift, tape, a label, a stamp, a land waking up. Made on the spot, played once.
export class Feel{
 constructor(){this.muted=false;this.ctx=null}
 unlock(){try{this.ctx??=new (window.AudioContext||window.webkitAudioContext)();this.ctx.resume?.()}catch{this.ctx=null}}
 get now(){return this.muted||!this.ctx||this.ctx.state!=='running'?null:this.ctx.currentTime+.01}
 env(g,a,h,d,out){const c=this.ctx,n=c.createGain(),t=this.now;n.gain.setValueAtTime(0,t);n.gain.linearRampToValueAtTime(g,t+a);n.gain.setValueAtTime(g,t+a+h);n.gain.exponentialRampToValueAtTime(.0004,t+a+h+d);n.connect(out||c.destination);return n}
 tone(f,g,a,h,d,{to,type='sine',late=0}={}){const t=this.now;if(t==null)return;const o=this.ctx.createOscillator(),n=this.ctx.createGain(),s=t+late;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+a+h+d)
   n.gain.setValueAtTime(0,s);n.gain.linearRampToValueAtTime(g,s+a);n.gain.setValueAtTime(g,s+a+h);n.gain.exponentialRampToValueAtTime(.0004,s+a+h+d);o.connect(n);n.connect(this.ctx.destination);o.start(s);o.stop(s+a+h+d+.05);return o}
 noise(f,g,a,h,d,{q=1,to,type='bandpass',late=0}={}){const t=this.now;if(t==null)return;const c=this.ctx,s=t+late;if(!this.buf){this.buf=c.createBuffer(1,c.sampleRate,c.sampleRate);const D=this.buf.getChannelData(0);for(let i=0;i<D.length;i++)D[i]=Math.random()*2-1}
   const b=c.createBufferSource(),k=c.createBiquadFilter(),n=c.createGain();b.buffer=this.buf;b.loop=true;k.type=type;k.frequency.setValueAtTime(f,s);if(to)k.frequency.exponentialRampToValueAtTime(to,s+a+h+d);k.Q.value=q;n.gain.setValueAtTime(0,s);n.gain.linearRampToValueAtTime(g,s+a);n.gain.setValueAtTime(g,s+a+h);n.gain.exponentialRampToValueAtTime(.0004,s+a+h+d);b.connect(k);k.connect(n);n.connect(c.destination);b.start(s);b.stop(s+a+h+d+.05)}
 lift(seconds){this.noise(500,.05,.05,.12,.18,{to:240});this.noise(180,.05,.03,0,.12,{late:.34,type:'lowpass'});this.tone(74,.05,.35,Math.max(.1,seconds-1.1),.4,{to:82,type:'triangle',late:.35});this.tone(148,.014,.35,Math.max(.1,seconds-1.1),.4,{to:164,late:.35})}
 arrive(){this.tone(880,.05,.005,.02,.5);this.tone(1108,.04,.005,.02,.6,{late:.12});this.noise(260,.045,.05,.12,.18,{to:520,late:.05})}
 tape(){this.noise(2600,.07,.02,.3,.08,{q:.8,to:4200})}
 label(){this.noise(900,.09,.004,.01,.07,{type:'lowpass'})}
 tap(){this.noise(1500,.05,.004,.02,.08,{to:900});this.tone(520,.03,.004,.01,.09,{to:640})}
 stamp(){this.tone(130,.16,.004,.02,.14,{to:62});this.noise(700,.08,.003,.01,.06,{type:'lowpass'})}
 wake(){this.tone(196,.05,.5,.2,1.2,{to:392,type:'triangle'});this.tone(294,.035,.7,.2,1.2,{to:588,late:.15});this.noise(400,.02,.6,.2,.8,{to:2400})}
 down(){this.tone(330,.045,.05,.1,1.1,{to:110,type:'triangle'})}
}
