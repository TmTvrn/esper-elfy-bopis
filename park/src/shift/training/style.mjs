// The look of what training puts on the screen: the lines of the keys page, the thumb buttons.

const CSS = `
.tr{--ink:#eafcf6;--dim:#a9cbd0;--glass:linear-gradient(165deg,#24506cf2,#14233ff5 60%);--mint:#7ff0d2;--gold:#ffd27a;font-family:ui-rounded,'Trebuchet MS',system-ui,sans-serif;color:var(--ink);font-size:calc(15px*var(--tr-size,1))}
.tr.still,.tr.still *{transition:none!important;animation:none!important}
.tr.contrast{--glass:#000;--ink:#fff;--dim:#fff;--mint:#8effe0}
.tr-keys{display:grid;grid-template-columns:1fr auto auto;gap:.35em 1em;align-items:center;text-align:left}
.tr-keys .dw-button{min-width:6.5em;min-height:2.3em;padding:.3em .9em}
.tr-scroll{max-height:52vh;overflow:auto;padding:.3em .6em;display:flex;flex-direction:column;gap:.7em;align-items:center}
.tr-scroll .tr-keys{align-self:stretch}
.tr-thumbs{position:fixed;inset:0;z-index:11;pointer-events:none;font-size:calc(15px*var(--tr-size,1))!important;--body:.9}
.tr-thumbs .th{position:absolute;padding:0;margin:0;border:0;background:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.05em;pointer-events:auto;touch-action:none;color:var(--ink);font:600 .92em/1 Fredoka,system-ui,sans-serif;filter:drop-shadow(0 .22em .4em #04203a66);transition:transform .08s,filter .08s}
.tr-thumbs .th .dw-icon{font-size:1.75em}
.tr-thumbs .th.down{transform:scale(.88);filter:brightness(1.12) drop-shadow(0 .1em .2em #04203a66)}
.tr-thumbs .main{--a:#fffdf0;--b:#ffe08c;--c:#ffb02e;--rim-b:#c97a10;--ink:#3a2200;--deep:#7a4a00}
.tr-thumbs .big{width:4.7em;height:4.7em}
.tr-thumbs .small{width:3.6em;height:3.6em;font-size:.82em}.tr-thumbs .small .dw-icon{font-size:1.55em}
.tr-note{padding:.6em 1.1em;border-radius:1.4em;background:var(--glass);border:1px solid #bff5ec66;font-weight:800;pointer-events:none;width:max-content;max-width:88vw;text-align:center}
#shift.tr-day .pad .cartb{display:none!important}
@media(max-height:520px){.tr-thumbs{font-size:13px}}
`

export function addStyle() {
  if (document.getElementById('training-css')) return
  const s = document.createElement('style')
  s.id = 'training-css'
  s.textContent = CSS
  document.head.append(s)
}

/** An element of the training layer, wearing the player's choices. */
export function dress(el, settings, still) {
  el.classList.add('tr')
  el.classList.toggle('contrast', !!settings.contrast)
  el.classList.toggle('still', still || settings.motion === 'none')
  el.style.setProperty('--tr-size', settings.textSize)
  return el
}
