import {colors,demos,lanes,pitch,ranges,steps,voices} from './patchbay-notes.js'

const paths={
  play:'M6 3L21 12 6 21Z',
  pause:'M5 4H10V20H5ZM14 4H19V20H14Z',
  stop:'M5 5H19V19H5Z',
  undo:'M8 4 2 10 8 16M3 10H14Q22 10 22 16Q22 20 17 20H12',
  save:'M12 3V16M6 10 12 16 18 10M3 15V21H21V15',
  back:'M11 4 3 12 11 20M4 12H21',
  sound:'M3 9H7L12 4V20L7 15H3ZM15 9Q18 12 15 15M18 5Q25 12 18 19',
  silent:'M3 9H7L12 4V20L7 15H3ZM16 9 22 15M22 9 16 15',
  step:'M4 18 12 6 20 18',
  shift:'M17 5 10 12 17 19M9 5 2 12 9 19',
  copy:'M7 7H21V21H7ZM3 16V3H16'
}
export function icon(which){
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(['play','pause','stop'].includes(which)?'currentColor':'none')+
    '" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="'+paths[which]+'"/></svg>'
}
const span=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const tint=i=>'style="--led:'+colors[i]+'"'
function knob(type,label){
  const [min,max]=ranges[type]
  return `<label class="pb-knob pb-${type}">
    <span class="pb-nut"><i></i></span>
    <span class="pb-value"><span>${label}</span><b></b></span>
    <input type="range" min="${min}" max="${max}" step="1" aria-label="${type==='tempo'?'Tempo in beats per minute':'Swing in percent'}"/>
  </label>`
}
function sequence(){
  const bar=span(steps,i=>`<span class="pb-number" data-page="${i>>3}">${i+1}</span>`)
  return `<div class="pb-sequencer">
    <div class="pb-row"><div class="pb-legend">Lane</div>${bar}</div>
    ${lanes.map((name,i)=>`
      <div class="pb-row pb-track" role="group" aria-label="Lane ${name}" ${tint(i)}>
        <button class="pb-lane" data-select="${i}" title="Select lane ${name}"><b>${name}</b><span></span></button>
        ${span(steps,j=>`<button class="pb-pad" data-page="${j>>3}" data-step="${j}" data-track="${i}"><span></span></button>`)}
      </div>`).join('')}
  </div>`
}
function patch(){
  return `<div class="pb-routing" role="group" aria-label="Touch a lane and a voice or drag a plug between them">
    <div class="pb-voices">
      ${voices.map((name,i)=>`<button data-tone="${i}" class="pb-voice"><span>${name}</span><i class="pb-jack"></i></button>`).join('')}
    </div>
    <div class="pb-outputs">${lanes.map((name,i)=>`<button class="pb-plug" data-select="${i}" ${tint(i)}
        aria-label="Patch lane ${name}" title="Drag to a new voice"><i class="pb-jack"></i><span>${name}</span></button>`).join('')}</div>
    <svg class="pb-cords" aria-hidden="true">
      ${lanes.map((_,i)=>`<g ${tint(i)}><path/><path/><path/><circle r="5"/></g>`).join('')}
    </svg>
  </div>`
}

export function panel(){
  const root=document.createElement('div')
  root.className='pb'
  root.tabIndex=-1
  root.setAttribute('role','group')
  root.setAttribute('aria-label','Patchbay Loop sequencer')
  root.innerHTML=`
    <div class="pb-frame">
      <div class="pb-badge" role="heading" aria-level="1" aria-label="Patchbay Loop">
        <div class="pb-logo"></div><b>LOOP</b>
      </div>
      <div class="pb-file">
        <label class="pb-load"><span>Demo</span><select aria-label="Load a demo phrase">
          <option value="custom" disabled>My loop</option>
          ${demos.map(({name},i)=>'<option value="'+i+'">'+name+'</option>').join('')}
        </select></label>
        <button class="pb-undo" aria-label="Undo" title="Undo · Ctrl Z">${icon('undo')}<span>Undo</span></button>
        <button class="pb-download" aria-label="Save loop as WAV" title="Download one bar of stereo audio">${icon('save')}<span>WAV</span></button>
      </div>
      <div class="pb-actions">
        <button class="pb-speaker" title="Mute the monitor · M"></button>
        <button class="pb-back">${icon('back')}<span></span></button>
      </div>
      <div class="pb-transport">
        <div class="pb-tape">
          <button class="pb-run" title="Play or pause · Space"></button>
          <button class="pb-stop" aria-label="Stop and rewind" title="Stop and rewind">${icon('stop')}</button>
        </div>
        <div class="pb-scope" aria-hidden="true">
          <canvas width="650" height="88"></canvas><i></i>
        </div>
        <div class="pb-knobs">${knob('tempo','BPM')}${knob('swing','Swing')}</div>
      </div>
      <div class="pb-board">
        ${patch()}
        <div class="pb-pages"><button data-bank="0">Steps 1–8</button><button data-bank="8">Steps 9–16</button></div>
        ${sequence()}
      </div>
      <div class="pb-tools">
        <div class="pb-choices">
          <button class="pb-solo" title="Silence the selected lane"></button>
          <button class="pb-clear">Clear lane</button>
        </div>
        <div class="pb-pitches" role="group" aria-label="Choose the pitch to paint">
          ${pitch.map((note,i)=>'<button data-note="'+(i+1)+'">'+note+'</button>').join('')}
        </div>
        <button class="pb-accent" title="Paint a louder note">${icon('step')} Accent</button>
      </div>
      <div class="pb-strip">
        <span class="pb-hint" aria-live="polite"></span>
        <div class="pb-shifts">
          <button class="pb-prev" aria-label="Shift lane left" title="Shift lane left">${icon('shift')}</button>
          <button class="pb-next" aria-label="Shift lane right" title="Shift lane right">${icon('shift')}</button>
          <button class="pb-copy" title="Copy this half bar to the other half">${icon('copy')} <span></span></button>
        </div>
      </div>
    </div>`
  return root
}
