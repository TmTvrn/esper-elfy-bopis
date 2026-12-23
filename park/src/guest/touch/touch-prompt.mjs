// The prompt at the foot of the screen, and the card that says what happened.
const CSS = `#touch{position:fixed;left:50%;bottom:134px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:var(--pg-8);width:min(92vw,420px);pointer-events:none;z-index:6;font:var(--pg-small);color:var(--pg-ink);text-align:center}
#touch button,#touch .say{pointer-events:auto;background:var(--pg-glass);border:1.5px solid var(--pg-brass);border-radius:var(--pg-pod);box-shadow:var(--pg-thick),var(--pg-floating);color:inherit;font:inherit}
#touch button{display:flex;align-items:center;gap:var(--pg-8);min-height:44px;padding:var(--pg-6) var(--pg-20) var(--pg-8);cursor:pointer;touch-action:none;user-select:none}
#touch .say{padding:var(--pg-12) var(--pg-20);border-radius:var(--pg-slab);font:var(--pg-body);text-wrap:balance}#touch .say b{font:var(--pg-label);display:block;margin-bottom:var(--pg-2)}#touch [hidden]{display:none}
@media(pointer:coarse){#touch kbd{display:none}}
/* beside the cuff it is a piece of the cuff's water */
body:has(#shift.on-the-wrist) #touch button,body:has(#shift.on-the-wrist) #touch .say{background:var(--pg-water);color:var(--pg-w-ink);border-color:var(--pg-w-a);box-shadow:var(--pg-thick-water),var(--pg-floating)}
body:has(#shift.on-the-wrist) #touch kbd{background:var(--pg-w-well);color:inherit;box-shadow:inset 0 0 0 1px var(--pg-w-rim)}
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
