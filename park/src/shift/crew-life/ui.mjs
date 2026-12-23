// The few glass pieces the crew's screens are made of: speech bubbles, the loudspeaker banner, panels and buttons.
const CSS = `
.cl{font:600 15px/1.35 system-ui,sans-serif;color:#1d1440;box-sizing:border-box}
.cl *{box-sizing:border-box}
.cl-glass{background:linear-gradient(170deg,rgba(255,253,244,.97),rgba(232,224,255,.95));border-radius:22px;
  box-shadow:0 12px 34px rgba(20,8,50,.42),inset 0 2px 0 #fff,inset 0 -8px 18px rgba(130,100,220,.14);border:1.5px solid rgba(255,255,255,.85)}
.cl-bubble{position:fixed;z-index:21;left:0;top:0;max-width:250px;padding:9px 15px 11px;border-radius:20px 20px 20px 6px;pointer-events:none;
  transform-origin:12% 100%;animation:cl-pop .32s cubic-bezier(.3,1.7,.5,1) both}
.cl-bubble b{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--who,#7c5cc9)}
.cl-bubble.out{transition:opacity .25s,translate .25s;opacity:0;translate:0 -8px}
.cl-pa{position:fixed;z-index:20;left:50%;top:14px;translate:-50% 0;width:min(520px,calc(100vw - 330px));min-width:280px;display:flex;gap:12px;
  align-items:center;padding:9px 18px 9px 10px;border-radius:40px;pointer-events:none;animation:cl-drop .45s cubic-bezier(.3,1.5,.5,1) both}
.cl-pa.out{transition:opacity .4s,translate .4s;opacity:0;translate:-50% -20px}
.cl-pa i{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#fff3b0,#ffb02e)}
.cl-pa i svg{width:30px;height:30px}
.cl-pa b{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#b5641a}
.cl-note{position:fixed;z-index:20;left:50%;bottom:118px;translate:-50% 0;padding:10px 18px;border-radius:18px;pointer-events:none;
  animation:cl-rise .4s cubic-bezier(.3,1.5,.5,1) both;max-width:min(440px,90vw);text-align:center}
@keyframes cl-pop{from{opacity:0;scale:.4}to{opacity:1;scale:1}}
@keyframes cl-drop{from{opacity:0;translate:-50% -30px}to{opacity:1;translate:-50% 0}}
@keyframes cl-rise{from{opacity:0;translate:-50% 18px}to{opacity:1;translate:-50% 0}}
@media(prefers-reduced-motion:reduce){.cl *,.cl{animation:none!important;transition:none!important}}
`
let styled = false
export function style(extra, id) {
  if (!styled) add('cl-css', CSS)
  styled = true
  if (extra) add(id, extra)
}
function add(id, css) {
  if (document.getElementById(id)) return
  const s = document.createElement('style')
  s.id = id
  s.textContent = css
  document.head.append(s)
}

/** el('div.a.b', {onclick}, ...children): strings are text, never HTML. */
export function el(spec, props, ...kids) {
  const [tag, ...cls] = spec.split('.'),
    e = document.createElement(tag || 'div')
  if (cls.length) e.className = cls.join(' ')
  for (const [k, v] of Object.entries(props || {}))
    if (k === 'style') Object.assign(e.style, v)
    else if (k === 'vars') for (const [n, x] of Object.entries(v)) e.style.setProperty(n, x)
    else if (k === 'html') e.innerHTML = v
    else e[k] = v
  e.append(...kids.flat().filter(x => x != null && x !== false))
  return e
}

export const HORN =
  '<svg viewBox="0 0 32 32" fill="none" stroke="#4a2308" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M5 13h5l12-7v20l-12-7H5z" fill="#fff8e8"/><path d="M10 20l2 7h4l-2-6M26 11c2 3 2 7 0 10"/></svg>'
