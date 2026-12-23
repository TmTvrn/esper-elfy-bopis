// The look of what training puts on the screen: the lesson card, the pause and settings pages, the thumb buttons.

const CSS = `
.tr{--ink:#eafcf6;--dim:#a9cbd0;--glass:linear-gradient(165deg,#24506cf2,#14233ff5 60%);--mint:#7ff0d2;--gold:#ffd27a;font-family:ui-rounded,'Trebuchet MS',system-ui,sans-serif;color:var(--ink);font-size:calc(15px*var(--tr-size,1))}
.tr-lesson{position:fixed;z-index:12;left:max(18px,env(safe-area-inset-left));top:42%;width:min(19em,44vw);pointer-events:none;padding:.9em 1.1em 1em;border-radius:1.5em .6em 1.5em .6em;background:var(--glass);border:1px solid #bff5ec66;box-shadow:inset 0 1px 0 #ffffff55,0 .6em 1.8em #06122466;opacity:0;transform:translateX(-1.2em) scale(.96);transition:opacity .22s,transform .34s cubic-bezier(.2,1.5,.4,1)}
.tr-lesson.on{opacity:1;transform:none}
.tr-lesson .who{display:flex;align-items:center;gap:.55em;font-weight:800;font-size:.8em;letter-spacing:.04em;color:var(--mint)}
.tr-lesson .face{width:1.9em;height:1.9em;border-radius:50% 46% 50% 44%;display:grid;place-items:center;color:#10243a;background:radial-gradient(circle at 34% 30%,#fff,var(--mint) 62%,#37b9b4)}
.tr-lesson[data-who=Pim] .face{background:radial-gradient(circle at 34% 30%,#fff,var(--gold) 62%,#e09a47)}
.tr-lesson[data-who=Pim] .who{color:var(--gold)}
.tr-lesson q{display:block;quotes:none;color:var(--dim);margin:.45em 0 .2em;font-size:.9em}
.tr-lesson p{margin:0;font-weight:800;font-size:1.13em;line-height:1.3}
.tr-key{display:flex;align-items:center;gap:.6em;margin-top:.7em}
.tr-lesson kbd,.tr kbd{display:inline-grid;place-items:center;min-width:2.1em;height:2.1em;padding:0 .6em;border-radius:.65em;font:800 .95em ui-rounded,system-ui,sans-serif;color:#0f2339;background:linear-gradient(#fff,#cfeee9);box-shadow:0 .2em 0 #5f9aa3,inset 0 1px 0 #fff}
.tr-lesson kbd{animation:tr-press 1.5s ease-in-out infinite}
.tr-lesson.done{border-color:var(--mint)}
.tr-lesson.done kbd{animation:none;background:var(--mint)}
.tr-lesson.done .tr-key:after{content:'Got it!';font-weight:800;color:var(--mint)}
@keyframes tr-press{0%,70%,100%{transform:none}80%{transform:translateY(.18em);box-shadow:0 .03em 0 #5f9aa3}}
.tr.still,.tr.still *{transition:none!important;animation:none!important}
.tr.contrast{--glass:#000;--ink:#fff;--dim:#fff;--mint:#8effe0}
.tr.contrast .tr-lesson,.tr-lesson.tr.contrast{border:2px solid #fff}
.tr-page h2{margin:0 0 .3em;font-size:1.7em}
.tr-page p{margin:.2em 0 .9em;color:var(--dim)}
.tr-page .row{display:flex;flex-wrap:wrap;gap:.6em;margin-top:.9em}
.tr-page button{font:800 1em ui-rounded,system-ui,sans-serif;color:var(--ink);background:linear-gradient(#ffffff2e,#ffffff12);border:1px solid #bff5ec55;border-radius:1.2em .5em 1.2em .5em;padding:.6em 1.1em;cursor:pointer;min-height:2.6em}
.tr-page button.first{color:#0f2339;background:linear-gradient(#d9fff3,var(--mint))}
.tr-page button:focus-visible,.tr-page input:focus-visible,.tr-page select:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.tr-page fieldset{border:0;border-top:1px solid #bff5ec33;margin:1.1em 0 0;padding:.6em 0 0}
.tr-page legend{font-weight:800;color:var(--mint);padding:0 .6em 0 0}
.tr-page label{display:grid;grid-template-columns:1fr auto;align-items:center;gap:.1em 1em;padding:.42em 0}
.tr-page label small{grid-column:1;color:var(--dim)}
.tr-page input[type=checkbox]{width:1.4em;height:1.4em;accent-color:var(--mint);grid-row:1;grid-column:2}
.tr-page input[type=range]{width:min(11em,34vw);accent-color:var(--mint)}
.tr-page output{display:inline-block;min-width:3.2em;text-align:right;color:var(--dim)}
.tr-page select{font:inherit;background:#10243a;color:var(--ink);border:1px solid #bff5ec55;border-radius:.6em;padding:.35em .6em}
.tr-page .keys{display:grid;grid-template-columns:1fr auto auto;gap:.35em 1em;align-items:center}
.tr-page .keys button{min-width:6em;padding:.25em .8em;min-height:2.2em}
.tr-page .scroll{max-height:56vh;overflow:auto;padding-right:.5em;margin-top:.4em}
#shift .panel>.card:has(.tr-page){border-radius:28px 12px 28px 12px;background:var(--tr-glass,linear-gradient(165deg,#24506cf5,#14233ffa 60%));border-color:#bff5ec66}
.tr-thumbs{position:fixed;inset:0;z-index:11;pointer-events:none;user-select:none;-webkit-user-select:none}
.tr-thumbs button{position:absolute;padding:0;display:grid;place-items:center;pointer-events:auto;touch-action:none;border:1.5px solid #dffcf6aa;border-radius:50%;background:radial-gradient(circle at 35% 28%,#ffffff55,#2a6a80cc 55%,#14233fdd);color:var(--ink);font:800 .95em ui-rounded,system-ui,sans-serif;box-shadow:0 .25em .7em #0006;transition:transform .08s}
.tr-thumbs button.down{transform:scale(.9);background:var(--mint);color:#0f2339}
.tr-thumbs .big{width:4.6em;height:4.6em}
.tr-thumbs .small{width:3.2em;height:3.2em;font-size:.82em}
.tr-note{position:fixed;left:50%;top:12%;transform:translateX(-50%);z-index:13;padding:.6em 1.1em;border-radius:1.4em;background:var(--glass);border:1px solid #bff5ec66;font-weight:800;pointer-events:none;width:max-content;max-width:88vw;text-align:center}
#shift.tr-day .pad .cartb{display:none!important}
@media(max-height:520px){.tr-lesson{top:14%;width:min(17em,34vw);font-size:calc(13px*var(--tr-size,1))}.tr-thumbs{font-size:13px}}
@media(max-width:560px) and (orientation:portrait){.tr-lesson{top:18%;left:10px;width:min(18em,76vw)}}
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
