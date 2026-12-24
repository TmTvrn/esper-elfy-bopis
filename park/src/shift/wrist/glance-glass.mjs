// The glass that hangs over the park: thick, with rounded ends, lit along its edge. Outside is a band in the color of the hour, inside it
// a white line, and light spills over the edge into the park. How much light spills says how urgent a thing is: --lit, from 0% to 100%.
// All of it lies still. The spill is a box-shadow, so nothing here is a filter that a moving piece would have to draw again.
import {skinOf} from './skin.mjs'

const unit = () => Math.max(0.62, Math.min(innerWidth / 1280, innerHeight / 720)),
  END = 46 // the roundest an end gets, in the kit's pixels; --round says the same to the light around it
/** Round at both ends however wide it is. Tall glass keeps ends of 46, so that words fit into its corners. */
export const PILL = {
  get r() {
    const p = Math.max(3, END * unit())
    return [p, p, p, p]
  },
  bow: 1,
}
/** What other parts of the game hang into this place takes the same shape. Returns what stops it. */
export function sameGlass(...spots) {
  const all = spot => {
      for (const e of spot.children) skinOf(e)?.shape(PILL)
    },
    seen = new MutationObserver(list => list.forEach(m => all(m.target)))
  for (const s of spots) {
    all(s)
    seen.observe(s, {childList: true})
  }
  return () => seen.disconnect()
}

export const glassCss = `
.dw-glance{--round:calc(${END}*var(--u))}
.dw-glance,.dw-glance :is(.dw-dressed,.due){--edge:color-mix(in srgb,var(--rim-b) 78%,var(--rim-a));--spill:var(--edge)}
@supports (color:hsl(from red h s l)){.dw-glance,.dw-glance :is(.dw-dressed,.due):not([class*=t-]){--edge:hsl(from var(--rim-b) h calc(s + 22) calc(l + 9))}}
.dw-glance .dw-dressed{--body:.985;--lit:52%;--band:1.9;--line:1.9}
.dw-glance .t-alarm{--edge:color-mix(in srgb,var(--alarm) 88%,#ff2d3c);--lit:78%;--band:2.8;--line:1.5}.dw-glance .t-alarm.bold{--lit:95%;--band:3.4}
.dw-glance .t-good{--edge:var(--good)}.dw-glance .t-frost{--b:#dbf2ff;--c:#a9def9;--edge:#58c9ff}
/* The body is a plain background with soft light in it: from the edge inward, along the top, and a glint at the lower right. The drawing adds the two lines. */
.dw-glance:not(.dw-strong) .offers.dw-dressed{--edge:color-mix(in srgb,var(--frost) 70%,#3fd8ff)} /* new, not an emergency: the glass of the hour with an edge of frost */
.dw-glance .dw-skin{filter:none;border-radius:var(--round);background:radial-gradient(46% 30% at 40% 4%,rgb(255 255 255/var(--sheen,.95)),transparent),radial-gradient(30% 7% at 62% 93%,rgb(255 255 255/var(--sheen,.9)),transparent),radial-gradient(20% 12% at 76% 97%,rgb(255 255 255/var(--sheen,.8)),transparent),linear-gradient(var(--a),color-mix(in srgb,var(--b) var(--mid,46%),var(--c)) 48%,color-mix(in srgb,var(--deepen,var(--c)) 42%,color-mix(in srgb,var(--b) var(--low,6%),var(--c))));box-shadow:inset 0 0 calc(8*var(--u)) color-mix(in srgb,var(--edge) 50%,transparent),inset 0 0 calc(26*var(--u)) color-mix(in srgb,var(--edge) var(--soak,26%),transparent)}
.dw-glance:not(.dw-night,.dw-strong) .dw-dressed:not([class*=t-]){--deepen:color-mix(in srgb,var(--edge) 62%,var(--c));--ink:#0a1034} /* own: the darkest ink in play, read in passing */
@supports (color:hsl(from red h s l)){.dw-glance:not(.dw-night,.dw-strong) .dw-dressed:not([class*=t-]){--deepen:color-mix(in srgb,hsl(from var(--edge) calc(h + 9) s l) 64%,var(--c))}}
.dw-glance .dw-skin :is(.body,.floor,.depth,.gleam,.caustic){display:none}
.dw-glance .dw-dressed:after{content:"";position:absolute;inset:calc(2*var(--u));z-index:-2;border-radius:var(--round);pointer-events:none;box-shadow:0 0 0 calc(3*var(--u)) color-mix(in srgb,var(--spill) 24%,#fff),0 0 calc(6*var(--u)) calc(3.5*var(--u)) color-mix(in srgb,var(--spill) calc(var(--lit) + 12%),transparent),0 0 calc(24*var(--u)) calc(5*var(--u)) color-mix(in srgb,var(--spill) calc(var(--lit)*.78),transparent),calc(2*var(--u)) calc(8*var(--u)) calc(12*var(--u)) color-mix(in srgb,var(--deep) 42%,transparent)}
.dw-glance .dw-skin .rim{stroke-width:calc((2*var(--band) - 1.2)*var(--u))}
.dw-glance .dw-skin .ra{stop-color:color-mix(in srgb,var(--edge) 52%,#fff)}.dw-glance .dw-skin .rm{stop-color:color-mix(in srgb,var(--edge) 82%,#fff);stop-opacity:1}.dw-glance .dw-skin .rb{stop-color:var(--edge)}
.dw-glance .dw-skin .wall{stroke-width:calc(2*(var(--band) + var(--line))*var(--u));stroke-opacity:var(--wall,.96)}
/* what can wait: a thinner, paler edge */
.dw-glance :is(.car:not([class*=t-]),.offers,.pinger,.note.dot)>.dw-skin :is(.rim,.wall){stroke-opacity:.7}
.dw-glance.dw-night{--wall:.42;--sheen:.1;--mid:82%;--low:50%;--soak:12%} /* dark glass, so that quiet words keep 4.5 to 1 */
.dw-glance.dw-night .dw-dressed[class*=t-]{--wall:.96;--sheen:.9;--mid:46%;--low:6%;--soak:26%}
.dw-glance.dw-strong,.dw-glance.dw-strong .dw-dressed{--lit:0%;--edge:var(--rim-b)}
.dw-glance.dw-strong .dw-dressed:after{box-shadow:0 0 0 calc(3*var(--u)) var(--deep)}
.dw-glance.dw-strong .dw-dressed>.dw-skin .rim{stroke-opacity:1}
.dw-glance.dw-strong .dw-skin{background:linear-gradient(var(--a),var(--b));box-shadow:none}

/* key caps: a small pane with a thick lower edge */
.dw-glance .dw-key{flex:none;font:var(--f-small);line-height:1;padding:.36em .6em .4em;min-width:2em;border-radius:.72em;background:linear-gradient(#ffffffb0,#ffffff40),color-mix(in srgb,var(--well) 70%,transparent);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--edge) 72%,var(--deep)),inset 0 0 0 3px #ffffffa0,0 calc(1.5*var(--u)) 0 color-mix(in srgb,var(--edge) 45%,var(--deep))}
.dw-glance.dw-night .dw-dressed:not([class*=t-],.prompt,.pinger) .dw-key{background:var(--well);box-shadow:inset 0 0 0 1.5px var(--rim-b),0 calc(1.5*var(--u)) 0 var(--deep)}
/* the loudspeaker and the lesson come from other parts of the game and sit in the same glass */
.dw-glance :is(.lesson,.cl-pa).dw-dressed{padding-block:var(--s-8) calc(var(--s-8) + var(--sink))}.dw-glance .cl-pa p{line-height:1.25}
/* portraits: round, in a white setting */
.dw-glance .dw-who{border-radius:50%;box-shadow:0 0 0 calc(2*var(--u)) #fff,0 0 0 calc(3*var(--u)) color-mix(in srgb,var(--edge) 80%,var(--deep)),0 calc(2*var(--u)) calc(5*var(--u)) color-mix(in srgb,var(--deep) 40%,transparent)}
`
