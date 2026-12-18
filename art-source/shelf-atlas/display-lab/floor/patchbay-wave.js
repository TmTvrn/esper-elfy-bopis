// Mix in sample frames so swing, accents, tails, mutes and wiring sound
// the same in the browser and in the downloaded stereo loop.
import {keys,lanes,phaseAt} from './patchbay-notes.js'
export const rate=44100
const {PI,exp,pow,sin,tanh}=Math,tau=2*PI
const notes=new Map(),lengths=[1.11,.69,.48,.415,.253,.14]
export function sound(voice,pitch){
  const id=voice*8+pitch
  if(notes.has(id))return notes.get(id)
  const f=261.625565*pow(2,keys[pitch-1]/12)
  const n=Math.round(rate*lengths[voice])
  const data=new Float32Array(n)
  // Reusing the same noise grain avoids a new random click on every edit.
  let seed=19+id,prev=0,blur=0
  for(let i=0;i<n;i++){
    const t=i/rate,p=t*tau*f
    let a
    if(voice===0){
      // A high clear strike over four longer, slightly inharmonic modes.
      a=.58*sin(p)*exp(-4.9*t)+.26*sin(p*2.01)*exp(-8*t)
        +.16*sin(3.014*p)*exp(-11*t)+.078*sin(p*5.43)*exp(-26*t)
    }else if(voice===1){
      // Pitch slides down from a fifth. A second oscillator narrows
      // the vowel from a hollow wobble into a single singing pitch.
      const glide=tau*f*.012*(1-exp(-39*t))
      const phase=.5*(p+glide)+.17*sin(32*t)
      a=(.53*sin(phase+2.13*exp(-6*t)*sin(2.013*phase))
        +.18*sin(phase*2.006)+.087*sin(phase*3.003))*exp(-7.2*t)
    }else if(voice===2){
      const q=p*.25
      a=.88*(.75*sin(q)+.26*sin(2*q)+.15*sin(3*q)*exp(-12*t))*exp(-10*t)
    }else if(voice===3){
      const drop=tau*3.93*(1-exp(-42*t))
      a=.96*sin(p*.188+drop)*exp(-11.3*t)+.13*sin(1.7*p)*exp(-98*t)
    }else{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const noise=seed/2147483648-1
      blur=.71*blur+.29*noise
      if(voice===4){
        const flam=t<.014?1:t<.026?.81:.68
        a=(.61*(noise-blur)+.24*sin(.63*p))*flam*exp(-25*(t<.026?t%.014:t-.026))
      }else{
        const metal=.36*sin(p*6.3)+.28*sin(p*8.31)+.18*sin(p*11.33)
        a=(.31*(noise-prev)+.38*metal)*exp(-t*43)
      }
      prev=noise
    }
    const fade=Math.min(1,i/(voice<3?118:26),(n-i-1)/314)
    data[i]=a*fade
  }
  notes.set(id,data)
  return data
}

const pan=[-.32,.31,-.11,.095]
export function render(song){
  const length=Math.round(rate*240/song.tempo)
  const left=new Float32Array(length),right=new Float32Array(length)
  for(let lane=0;lane<lanes.length;lane++){
    if(song.mute[lane])continue
    const voice=song.route[lane]
    for(const [step,note] of song.rows[lane].entries()){
      if(!note)continue
      const data=sound(voice,Math.abs(note))
      const gain=note<0?.637:.423
      const gL=gain*(1-pan[lane]),gR=gain*(1+pan[lane])
      let frame=Math.round(phaseAt(song,step)*length)
      for(const y of data){
        // Ring into the beginning of the next bar without a tail of silence.
        left[frame]+=gL*y
        right[frame]+=gR*y
        if(++frame===length)frame=0
      }
    }
  }
  for(let i=0;i<length;i++){
    left[i]=.95*tanh(left[i])
    right[i]=.95*tanh(right[i])
  }
  return {rate,left,right,length}
}

// Little-endian PCM, two channels and exactly one bar, with no encoder,
// metadata, network request or platform-dependent recording permission.
export function waveFile({left,right,length,rate}){
  const bytes=length*4
  const result=new ArrayBuffer(44+bytes),out=new DataView(result)
  function label(offset,text){
    for(let i=0;i<text.length;i++)out.setUint8(offset+i,text.charCodeAt(i))
  }
  const word=(at,n)=>out.setUint16(at,n,true)
  const long=(at,n)=>out.setUint32(at,n,true)
  label(0,'RIFF');long(4,36+bytes);label(8,'WAVEfmt ');long(16,16)
  word(20,1);word(22,2);long(24,rate);long(28,rate*4);word(32,4);word(34,16)
  label(36,'data');long(40,bytes)
  for(let i=0;i<length;i++){
    out.setInt16(44+4*i,Math.round(32767*left[i]),true)
    out.setInt16(46+4*i,Math.round(32767*right[i]),true)
  }
  return result
}
