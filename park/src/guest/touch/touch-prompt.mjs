// The prompt at the foot of the screen, and the card that says what happened.
const CSS = `#touch{position:fixed;left:50%;bottom:134px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;width:min(92vw,420px);pointer-events:none;z-index:6;font:600 14px system-ui,sans-serif;color:#fff8e8;text-align:center}
#touch button,#touch .say{pointer-events:auto;background:#142039ee;border:1px solid #fff5;border-radius:10px;color:inherit;font:inherit}
#touch button{display:flex;align-items:center;gap:9px;padding:9px 14px;cursor:pointer;touch-action:none;user-select:none}
#touch button:hover{background:#304561}#touch button:focus-visible{outline:3px solid #ffda85;outline-offset:2px}
#touch kbd{background:#ffda85;color:#141e36;border-radius:5px;padding:2px 8px;font:bold 13px system-ui}
#touch .say{padding:8px 14px;font-weight:500}#touch .say b{font:bold 16px Georgia,serif;display:block;letter-spacing:0}#touch [hidden]{display:none}
@media(pointer:coarse){#touch kbd{display:none}}
body:has(#shift.on-the-wrist) #touch button,body:has(#shift.on-the-wrist) #touch .say{background:linear-gradient(170deg,#fffffff2,#d3f1fbf2);color:#0b3350;border:1.5px solid #fff;border-radius:1.5em 1.2em 1.4em 1.1em;box-shadow:0 5px 14px #04203a55;font-family:Fredoka,system-ui,sans-serif}
body:has(#shift.on-the-wrist) #touch kbd{background:#0b3350;color:#eafaff;border-radius:7px}
body.working #touch{bottom:230px}body.clean #touch{bottom:24px}body.paused #touch{display:none}`

export function createTouchPrompt() {
  const style = document.createElement('style')
  style.textContent = CSS
  document.head.append(style)
  const root = document.createElement('div')
  root.id = 'touch'
  root.innerHTML = '<div class="say" role="status" hidden></div><button type="button" hidden><kbd>E</kbd><span></span></button>'
  document.body.append(root)
  const say = root.firstChild,
    btn = root.lastChild,
    text = btn.lastChild
  let sayUntil = 0
  function prompt(label) {
    btn.hidden = !label
    if (label && text.textContent !== label) text.textContent = label
  }
  function card(title, words, secs = 4) {
    say.textContent = ''
    const b = document.createElement('b')
    b.textContent = title
    say.append(b, words)
    say.hidden = false
    sayUntil = performance.now() + secs * 1000
  }
  const hideCard = () => {
    say.hidden = true
  }
  /** Takes the card away once it has been read. */
  const tidy = now => {
    if (sayUntil && now > sayUntil) {
      say.hidden = true
      sayUntil = 0
    }
  }
  return {button: btn, prompt, card, hideCard, tidy}
}
