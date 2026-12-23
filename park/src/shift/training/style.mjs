// The look of what training puts on the screen: the lines of the keys page, the thumb buttons.

const CSS = `
.tr{--ink:#eafcf6;--dim:#a9cbd0;--glass:linear-gradient(165deg,#24506cf2,#14233ff5 60%);--mint:#7ff0d2;--gold:#ffd27a;font-family:ui-rounded,'Trebuchet MS',system-ui,sans-serif;color:var(--ink);font-size:calc(15px*var(--tr-size,1))}
.tr.still,.tr.still *{transition:none!important;animation:none!important}
.tr.contrast{--glass:#000;--ink:#fff;--dim:#fff;--mint:#8effe0}
.tr-keys{display:grid;grid-template-columns:1fr auto auto;gap:.35em 1em;align-items:center;text-align:left}
.tr-keys .dw-button{min-width:6.5em;min-height:2.3em;padding:.3em .9em}
.tr-scroll{max-height:52vh;overflow:auto;padding:.3em .6em;display:flex;flex-direction:column;gap:.7em;align-items:center}
.tr-scroll .tr-keys{align-self:stretch}
.tr-thumbs{position:fixed;inset:0;z-index:11;pointer-events:none;user-select:none;-webkit-user-select:none}
.tr-thumbs button{position:absolute;padding:0;display:grid;place-items:center;pointer-events:auto;touch-action:none;border:1.5px solid #dffcf6aa;border-radius:50%;background:radial-gradient(circle at 35% 28%,#ffffff55,#2a6a80cc 55%,#14233fdd);color:var(--ink);font:800 .95em ui-rounded,system-ui,sans-serif;box-shadow:0 .25em .7em #0006;transition:transform .08s}
.tr-thumbs button.down{transform:scale(.9);background:var(--mint);color:#0f2339}
.tr-thumbs .big{width:4.6em;height:4.6em}
.tr-thumbs .small{width:3.2em;height:3.2em;font-size:.82em}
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
